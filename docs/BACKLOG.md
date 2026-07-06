# Co-Dreaming — Backlog

Tickets are ordered. Build them in order; each milestone is shippable/testable. Every ticket links to its spec. **Single-player-first and privacy are hard rules on every ticket** (see `AGENTS.md`).

## Milestone M0 — Foundations

### T-001 — Project scaffold & strict TypeScript
- Expo SDK 56 + React Native + TS + expo-router + Zustand initialized.
- `tsconfig.json` has `strict: true`; `npx tsc --noEmit` passes clean.
- Folder structure matches `ARCHITECTURE.md`.
- **AC:** app boots to a placeholder route; typecheck is zero-error.

### T-002 — Data model (`src/types.ts`)
- Implement all types from `ARCHITECTURE.md` verbatim.
- **AC:** `types.ts` compiles; every downstream store imports from it (no shadow types).

### T-003 — Data layer + Supabase wrapper + offline queue
- Swappable data layer in `src/data/`; Supabase client behind it; local-first write queue in `src/sync/`.
- **AC:** a write persists locally, renders immediately, and syncs; single-player (`memberB === null`) is a valid, tested state.

### T-004 — Auth & account
- Sign up / sign in via Supabase Auth.
- **AC:** a user can create an account and land in their own space with no partner required.

## Milestone M1 — Single-player-first (must be valuable ALONE)

> This milestone must produce a genuinely lovely solo app **before** any partner feature. Ships and is usable on its own.

### T-010 — Fast dream capture (text) → spec: [`fast-dream-capture.md`](specs/fast-dream-capture.md)
- One-tap CaptureSheet; text mode; morning-friendly; local-first.
- **AC:** from cold app, capture a dream in ≤2 taps + typing; it appears instantly; survives offline.

### T-011 — Voice capture + transcription (via proxy) → spec: [`fast-dream-capture.md`](specs/fast-dream-capture.md)
- Record audio (Expo audio); transcribe via Claude proxy; store `audioUri` + `text`.
- **AC:** voice note becomes a `Dream` with transcription; no keys in client.

### T-012 — Solo journal view (DreamCard)
- List the user's dreams, tinted with their accent color.
- **AC:** dreams render chronologically; empty state is warm (per `DESIGN.md`), never nagging.

### T-013 — Tag extraction (symbols/themes/emotions) via proxy → spec: [`overlap-detection.md`](specs/overlap-detection.md)
- Server-side extraction of `Tag[]` per dream through the Claude proxy.
- **AC:** dreams get tags with confidence; extraction is server-side only.

### T-014 — Self-overlap detection → spec: [`overlap-detection.md`](specs/overlap-detection.md)
- Compute self-overlaps ("you keep dreaming about water") over one journal; threshold-gated.
- **AC:** recurring symbols/themes surface as OverlapCards with `isPairOverlap === false`; below threshold surfaces nothing.

### T-015 — Solo weekly digest → spec: [`weekly-digest.md`](specs/weekly-digest.md)
- One-sided weekly digest of the solo user's week.
- **AC:** a Digest renders for a solo user; headline follows voice rules.

### T-016 — Reflective solo prompts → spec: [`conversation-prompts.md`](specs/conversation-prompts.md)
- Gentle self-reflection prompts tied to self-overlaps (`overlapId` set, no partner needed).
- **AC:** prompts appear on solo overlaps; copy passes banned-words check.

## Milestone M2 — The partner (two-sided activation)

### T-020 — Private shared space model + RLS → spec: [`shared-space-and-invite.md`](specs/shared-space-and-invite.md)
- `Space` with `memberA`, nullable `memberB`; Row-Level Security so only members read space rows; per-dream `sharedWithPartner`.
- **AC:** RLS verified — a non-member cannot read; a partner reads only `sharedWithPartner === true` dreams.

### T-021 — Invite & join flow → spec: [`shared-space-and-invite.md`](specs/shared-space-and-invite.md)
- Single-use, expiring invite token; warm InviteCard; accept/join.
- **AC:** inviter sends an invite; invitee joins into the same space; `memberB` and `pairedAt` set; expired/revoked tokens rejected.

### T-022 — Pair sync of shared dreams
- Sync partner's `sharedWithPartner` dreams into both devices' read model.
- **AC:** each partner sees the other's shared dreams; private dreams never sync across members.

### T-023 — Pair-overlap detection → spec: [`overlap-detection.md`](specs/overlap-detection.md)
- Extend the engine to cross-journal overlaps (symbol/theme/emotion/timing) with `isPairOverlap === true`; timing window handles timezones.
- **AC:** a genuine shared symbol across both journals surfaces one OverlapCard; noise below threshold is suppressed.

### T-024 — Shared weekly digest → spec: [`weekly-digest.md`](specs/weekly-digest.md)
- Digest becomes a shared per-space recap including pair-overlaps.
- **AC:** both members see the same weekly digest; pair-overlaps featured.

### T-025 — Conversation prompts on pair-overlaps → spec: [`conversation-prompts.md`](specs/conversation-prompts.md)
- Prompts generated from pair-overlaps to spark conversation.
- **AC:** a pair-overlap yields a warm prompt both partners can see; consent-clear.

## Milestone M3 — Loop & polish

### T-030 — Invite prompts at high-emotion moments (viral loop)
- Offer the invite after a strong self-overlap and on digest day; never nag.
- **AC:** invite CTA surfaces contextually; dismissible; frequency-capped.

### T-031 — Re-invite / quiet-partner nudge
- Gentle re-invite if partner hasn't activated / has gone quiet.
- **AC:** at most one gentle nudge per interval; solo value unaffected.

### T-032 — Freemium gating (spec'd, off in MVP)
- Gate deeper overlap analysis / longer history behind a couples plan flag (disabled in MVP build).
- **AC:** gating flag exists at the space level; free tier fully functional.

---

## Definition of Done (every ticket)

1. All acceptance criteria pass.
2. `npx tsc --noEmit` is clean (zero errors); no unjustified `any`.
3. **Single-player-first verified** on any touched surface (`memberB === null` works and feels good).
4. **Privacy verified** — no cross-member leakage; RLS respected; nothing shared without consent.
5. **Overlap quality** — if the ticket touches overlaps, noise is suppressed; silence preferred over fabricated coincidence.
6. Copy passes `DESIGN.md` voice rules and the BANNED words list.
7. No secrets in the client; all AI via the Claude proxy.
8. Uses `types.ts`; talks to `src/data/`, not Supabase directly.
