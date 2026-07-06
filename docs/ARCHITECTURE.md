# Co-Dreaming — Architecture

Co-Dreaming is **inherently multi-device and two-person**: a shared space, invites, auth, and cross-journal overlap detection all require a backend and sync. This is a deliberate departure from a local-only dream diary.

## Stack

| Concern | Choice | Notes |
|---------|--------|-------|
| App framework | **Expo SDK 56** | Default. Managed workflow. |
| UI | **React Native** | |
| Language | **TypeScript (strict)** | `any` requires written justification; `npx tsc --noEmit` must be clean. |
| Navigation | **expo-router** | File-based routing. |
| Client state | **Zustand** | Single source of truth in the client; hydrated from sync. |
| Backend / space / sync / auth / invites | **Supabase (assumed)** | Postgres + Row-Level Security, Auth, and Realtime for the shared two-person space and cross-device sync. Enables invites and the pair relationship. |
| Local persistence / offline capture | **AsyncStorage** (+ Supabase local cache) | Morning capture must work with flaky connectivity; queue and sync. |
| AI (overlap + theme detection) | **Anthropic Claude proxy** | All model calls go through a server-side proxy. **No API keys in the client.** |
| Audio (voice capture) | **Expo audio + transcription via proxy** | Voice note recorded on device; transcription/analysis server-side. |

**Why a backend (not local-only):** the two-person shared space, invite/join, auth, and overlap detection **across both journals** cannot exist client-only. Supabase is the assumed default; the app talks to it through a thin data layer so the provider is swappable.

### Backend responsibilities

- **Auth & identity** — accounts, sessions.
- **Space & membership** — a `space` with exactly two possible members; invite tokens; join/accept.
- **Sync** — dreams and derived data replicated to both members' devices, gated by Row-Level Security so **only the two members of a space** can read its contents.
- **Overlap + theme detection** — a server-side job calls the **Anthropic Claude proxy** to extract symbols/themes/emotions from dreams and compute overlaps. Never runs in the client; never ships keys.
- **Digest generation** — weekly rollup per space.

## Folder structure

```
co-dreaming/
├── app/                       # expo-router routes
│   ├── (onboarding)/          # welcome, solo-first setup
│   ├── (space)/               # authed shared-space surfaces
│   │   ├── capture.tsx        # fast dream capture (voice/text)
│   │   ├── journal.tsx        # your dreams + partner's (if joined)
│   │   ├── overlaps.tsx       # surfaced overlaps
│   │   ├── digest.tsx         # weekly shared digest
│   │   └── invite.tsx         # invite / join a partner
│   └── _layout.tsx
├── src/
│   ├── types.ts               # single source of truth for data model (below)
│   ├── state/                 # Zustand stores (capture, space, overlaps, digest)
│   ├── data/                  # data layer / Supabase client wrapper (swappable)
│   ├── sync/                  # sync engine, offline queue, RLS-aware fetch
│   ├── ai/                    # client stubs that call the Claude PROXY (no keys)
│   ├── components/            # shared UI (see DESIGN.md)
│   └── lib/                   # helpers (dates/timezones, formatting)
├── docs/                      # this documentation package
├── app.json                  # Expo config
├── tsconfig.json             # strict: true
└── package.json
```

## TypeScript data model (`src/types.ts`)

The build agent implements these types verbatim as the shared vocabulary. Every store and data call uses them.

```ts
// ---- Users ----
export type UserId = string;

export interface User {
  id: UserId;
  displayName: string;
  avatarColor: string;      // from the DESIGN.md palette
  createdAt: string;        // ISO 8601
}

// ---- Pair / Space ----
export type SpaceId = string;

/** A private space for at most two people. Single-player valid: memberB may be null. */
export interface Space {
  id: SpaceId;
  memberA: UserId;          // creator; always present (single-player-first)
  memberB: UserId | null;   // partner; null until invite is accepted
  createdAt: string;
  pairedAt: string | null;  // when the second partner activated
}

export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export interface Invite {
  id: string;
  spaceId: SpaceId;
  invitedBy: UserId;
  token: string;            // single-use join token; never a raw guessable id
  status: InviteStatus;
  createdAt: string;
  expiresAt: string;
}

// ---- Dreams ----
export type DreamId = string;
export type CaptureMode = 'voice' | 'text';

export interface Dream {
  id: DreamId;
  spaceId: SpaceId;
  authorId: UserId;
  capturedAt: string;       // ISO 8601, the morning it was logged
  dreamDate: string;        // the night the dream belongs to (YYYY-MM-DD)
  mode: CaptureMode;
  text: string;             // typed text or transcription
  audioUri?: string;        // local/remote uri if voice
  sharedWithPartner: boolean; // per-dream privacy toggle (default follows space setting)
  tags: Tag[];              // derived by the overlap engine (symbols/themes/emotions)
}

export type TagKind = 'symbol' | 'theme' | 'emotion';

export interface Tag {
  kind: TagKind;
  label: string;            // e.g. "water", "being chased", "awe"
  confidence: number;       // 0..1, from the Claude proxy extraction
}

// ---- Overlaps ----
export type OverlapId = string;
export type OverlapKind = 'symbol' | 'theme' | 'emotion' | 'timing';

/**
 * An overlap connects dreams that share something.
 * Self-overlap: all dreamIds authored by the same user (single-player value).
 * Pair-overlap: dreamIds span both members of the space.
 */
export interface Overlap {
  id: OverlapId;
  spaceId: SpaceId;
  kind: OverlapKind;
  label: string;            // "water", "same night", ...
  confidence: number;       // 0..1; only surface above threshold
  isPairOverlap: boolean;   // false = self-overlap
  dreamIds: DreamId[];
  windowStart: string;      // ISO date range the overlap spans
  windowEnd: string;
  createdAt: string;
}

// ---- Digests ----
export interface Digest {
  id: string;
  spaceId: SpaceId;
  weekStart: string;        // YYYY-MM-DD (Monday)
  weekEnd: string;
  dreamCount: number;
  overlaps: OverlapId[];
  headline: string;         // warm, per DESIGN.md voice
  promptIds: string[];      // conversation prompts tied to this digest
  createdAt: string;
}

// ---- Conversation prompts ----
export interface ConversationPrompt {
  id: string;
  spaceId: SpaceId;
  overlapId: OverlapId | null; // null = reflective solo prompt
  text: string;
  createdAt: string;
}
```

## State + sync contract

**Client state (Zustand)** holds the hydrated, RLS-scoped view of the current space: the user's dreams, the partner's shared dreams (if any), overlaps, the latest digest, and prompts. Stores are the read model; all writes go through the data layer.

**Sync contract:**

1. **Capture is local-first.** A new `Dream` is written to the local queue and rendered immediately, then synced. Morning capture never blocks on the network.
2. **RLS is the privacy boundary.** A device may only read rows whose `spaceId` it is a member of, and only the partner's dreams where `sharedWithPartner === true`. Enforced server-side (Supabase RLS), never trusted from the client.
3. **Overlap detection is server-side and eventual.** After sync, a server job (via the Claude proxy) extracts `Tag`s and computes `Overlap`s. The client subscribes and renders overlaps when they arrive. Self-overlaps compute with one member present.
4. **Single-player is a valid state, not an error.** `memberB === null` is fully supported end-to-end. No screen may crash, block, or nag because the partner slot is empty.
5. **Idempotent writes.** Client-generated ids (`DreamId`) so retries don't duplicate.
6. **Digests are derived, read-only** on the client.

**Claude proxy contract:** the client's `src/ai/` never holds keys. It calls the proxy endpoint; the proxy calls Anthropic Claude server-side for tag extraction and overlap/prompt/digest generation, applies rate limiting, and returns typed results matching `types.ts`.

## Agent conventions

- **Strict TypeScript.** `tsconfig.json` has `strict: true`. No `any` without a written justification comment. `npx tsc --noEmit` must pass with **zero errors** before a ticket is done.
- **`types.ts` is the single source of truth** for the data model — extend it, don't fork shadow types.
- **Data provider is swappable** — feature code talks to `src/data/`, not Supabase directly.
- **No secrets in the client.** All model access via the Claude proxy.
- **Every surface handles the single-player (`memberB === null`) state** as a first-class case.
- Follow `DESIGN.md` for all user-facing copy (voice + banned words).
