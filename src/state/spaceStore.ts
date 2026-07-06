import { create } from 'zustand';
import { extractTags } from '../ai';
import { localAdapter, PersistedState } from '../data';
import { dreamDateFor, newId, nowISO } from '../lib/dates';
import { CaptureMode, Dream, Invite, Space, User } from '../types';

// Client read model + local-first writes. Capture never blocks on a network:
// a Dream is written and rendered immediately; tags arrive when extraction
// completes. Single-player (memberB === null) is a first-class state.

interface SpaceState {
  currentUser: User | null;
  partner: User | null;
  space: Space | null;
  dreams: Dream[];
  invites: Invite[];
  hydrated: boolean;

  hydrate: () => Promise<void>;
  createAccount: (displayName: string, avatarColor: string) => void;
  captureDream: (input: {
    text: string;
    mode: CaptureMode;
    audioUri?: string;
    sharedWithPartner: boolean;
  }) => Dream;
  setDreamShared: (dreamId: string, shared: boolean) => void;
  createInvite: () => Invite;
  revokeInvite: (inviteId: string) => void;
  /** Accept an invite token as a second member. Local adapter: same device. */
  acceptInvite: (token: string, displayName: string, avatarColor: string) => boolean;
}

function persist(get: () => SpaceState): void {
  const { currentUser, partner, space, dreams, invites } = get();
  void localAdapter.saveAll({ currentUser, partner, space, dreams, invites });
}

const INVITE_TTL_MS = 7 * 86_400_000;

export const useSpaceStore = create<SpaceState>()((set, get) => ({
  currentUser: null,
  partner: null,
  space: null,
  dreams: [],
  invites: [],
  hydrated: false,

  hydrate: async () => {
    const loaded: PersistedState | null = await localAdapter.loadAll();
    set({
      currentUser: loaded?.currentUser ?? null,
      partner: loaded?.partner ?? null,
      space: loaded?.space ?? null,
      dreams: loaded?.dreams ?? [],
      invites: loaded?.invites ?? [],
      hydrated: true,
    });
  },

  createAccount: (displayName, avatarColor) => {
    const user: User = {
      id: newId(),
      displayName: displayName.trim(),
      avatarColor,
      createdAt: nowISO(),
    };
    const space: Space = {
      id: newId(),
      memberA: user.id,
      memberB: null, // single-player-first: a full, valid state
      createdAt: nowISO(),
      pairedAt: null,
    };
    set({ currentUser: user, space });
    persist(get);
  },

  captureDream: ({ text, mode, audioUri, sharedWithPartner }) => {
    const { currentUser, space } = get();
    if (!currentUser || !space) throw new Error('no account yet');
    const dream: Dream = {
      id: newId(),
      spaceId: space.id,
      authorId: currentUser.id,
      capturedAt: nowISO(),
      dreamDate: dreamDateFor(new Date()),
      mode,
      text: text.trim(),
      audioUri,
      sharedWithPartner,
      tags: [],
    };
    set((s) => ({ dreams: [...s.dreams, dream] }));
    persist(get);
    // tags arrive eventually; capture never waits on them
    void extractTags(dream).then((tags) => {
      set((s) => ({
        dreams: s.dreams.map((d) => (d.id === dream.id ? { ...d, tags } : d)),
      }));
      persist(get);
    });
    return dream;
  },

  setDreamShared: (dreamId, shared) => {
    set((s) => ({
      dreams: s.dreams.map((d) =>
        d.id === dreamId ? { ...d, sharedWithPartner: shared } : d
      ),
    }));
    persist(get);
  },

  createInvite: () => {
    const { currentUser, space } = get();
    if (!currentUser || !space) throw new Error('no account yet');
    const invite: Invite = {
      id: newId(),
      spaceId: space.id,
      invitedBy: currentUser.id,
      token: `${newId()}${newId()}`.replace(/-/g, '').slice(0, 24),
      status: 'pending',
      createdAt: nowISO(),
      expiresAt: new Date(Date.now() + INVITE_TTL_MS).toISOString(),
    };
    set((s) => ({ invites: [...s.invites, invite] }));
    persist(get);
    return invite;
  },

  revokeInvite: (inviteId) => {
    set((s) => ({
      invites: s.invites.map((i) =>
        i.id === inviteId ? { ...i, status: 'revoked' as const } : i
      ),
    }));
    persist(get);
  },

  acceptInvite: (token, displayName, avatarColor) => {
    const { space, invites } = get();
    if (!space || space.memberB !== null) return false;
    const invite = invites.find((i) => i.token === token);
    if (!invite || invite.status !== 'pending') return false;
    if (new Date(invite.expiresAt).getTime() < Date.now()) {
      set((s) => ({
        invites: s.invites.map((i) =>
          i.id === invite.id ? { ...i, status: 'expired' as const } : i
        ),
      }));
      persist(get);
      return false;
    }
    const partner: User = {
      id: newId(),
      displayName: displayName.trim(),
      avatarColor,
      createdAt: nowISO(),
    };
    set((s) => ({
      partner,
      space: { ...space, memberB: partner.id, pairedAt: nowISO() },
      invites: s.invites.map((i) =>
        i.id === invite.id ? { ...i, status: 'accepted' as const } : i
      ),
    }));
    persist(get);
    return true;
  },
}));
