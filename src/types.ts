// src/types.ts — single source of truth for the data model, verbatim from
// docs/ARCHITECTURE.md. Extend here; never fork shadow types.

// ---- Users ----
export type UserId = string;

export interface User {
  id: UserId;
  displayName: string;
  avatarColor: string; // from the DESIGN.md palette
  createdAt: string; // ISO 8601
}

// ---- Pair / Space ----
export type SpaceId = string;

/** A private space for at most two people. Single-player valid: memberB may be null. */
export interface Space {
  id: SpaceId;
  memberA: UserId; // creator; always present (single-player-first)
  memberB: UserId | null; // partner; null until invite is accepted
  createdAt: string;
  pairedAt: string | null; // when the second partner activated
}

export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export interface Invite {
  id: string;
  spaceId: SpaceId;
  invitedBy: UserId;
  token: string; // single-use join token; never a raw guessable id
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
  capturedAt: string; // ISO 8601, the morning it was logged
  dreamDate: string; // the night the dream belongs to (YYYY-MM-DD)
  mode: CaptureMode;
  text: string; // typed text or transcription
  audioUri?: string; // local/remote uri if voice
  sharedWithPartner: boolean; // per-dream privacy toggle (default follows space setting)
  tags: Tag[]; // derived by the overlap engine (symbols/themes/emotions)
}

export type TagKind = 'symbol' | 'theme' | 'emotion';

export interface Tag {
  kind: TagKind;
  label: string; // e.g. "water", "being chased", "awe"
  confidence: number; // 0..1, from the Claude proxy extraction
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
  label: string; // "water", "same night", ...
  confidence: number; // 0..1; only surface above threshold
  isPairOverlap: boolean; // false = self-overlap
  dreamIds: DreamId[];
  windowStart: string; // ISO date range the overlap spans
  windowEnd: string;
  createdAt: string;
}

// ---- Digests ----
export interface Digest {
  id: string;
  spaceId: SpaceId;
  weekStart: string; // YYYY-MM-DD (Monday)
  weekEnd: string;
  dreamCount: number;
  overlaps: OverlapId[];
  headline: string; // warm, per DESIGN.md voice
  promptIds: string[]; // conversation prompts tied to this digest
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
