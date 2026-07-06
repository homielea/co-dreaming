# Spec — Private shared space + invite

**Tickets:** T-020 (space model + RLS), T-021 (invite & join), T-022 (pair sync). Related: T-030/T-031 (invite prompts / re-invite).

## User story

> As someone who dreams about a specific person, I want a private space that is just the two of us, so I can invite them to dream alongside me — and know for certain that no one else can ever see our dreams.

## The single-player-first rule (non-negotiable)

The space exists and is **fully usable with one member.** `Space.memberB` is `null` until a partner activates. Nothing in the app blocks, breaks, or nags because the second seat is empty. The invite is **offered**, never required.

## Flow

1. On first run, a `Space` is created with the user as `memberA`, `memberB = null`.
2. The user lives happily solo (capture, journal, self-overlaps, digest).
3. At a warm moment (or from the invite surface) the user chooses **"Invite the person you dream about."**
4. App creates an `Invite` with a **single-use, expiring token**; user shares a link.
5. Invitee opens the link, authenticates, and **accepts** → they become `memberB`; `pairedAt` is set; `Invite.status = 'accepted'`.
6. Both members now sync each other's `sharedWithPartner` dreams (T-022). Pair-overlaps begin (T-023).

## Privacy model

- A space has **at most two members**. No third seat, ever. No public surface, no discovery.
- **Row-Level Security** on the backend: only the two members can read the space's rows. Enforced server-side; the client is never trusted.
- **Per-dream `sharedWithPartner`** toggle: a member can keep an individual dream private even inside a shared space. Default follows the space setting; a private dream **never** syncs to the partner.
- Consent is **explicit and warm** at the moment something becomes visible to the partner (per `DESIGN.md`).

## Acceptance criteria

- [ ] A new user gets a working solo space with `memberB === null`; every solo feature functions.
- [ ] An invite creates a **single-use** token with an expiry; used/expired/revoked tokens are rejected.
- [ ] Accepting an invite sets `memberB` and `pairedAt` on the correct space.
- [ ] A space can never gain a third member.
- [ ] RLS: a non-member cannot read any of a space's dreams/overlaps/digests (verified test).
- [ ] A partner reads only dreams where `sharedWithPartner === true`; private dreams never sync.
- [ ] Invite copy is warm and passes the banned-words check.
- [ ] No screen blocks or nags due to an empty partner slot.

## Notes for later

- Re-invite / quiet-partner nudge (T-031), frequency-capped.
- What happens to shared history if a pair "unpairs"? (open question in PRD).
- Multiple spaces per user (e.g., partner _and_ a best friend) — post-MVP.
