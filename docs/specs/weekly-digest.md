# Spec — Weekly shared digest

**Tickets:** T-015 (solo digest), T-024 (shared digest).

## User story

> As two people (or one, before my partner joins), I want a small warm recap each week of what we dreamed and where our dreams overlapped, so returning feels like a ritual — a reason to come back that isn't a nag.

## Single-player-first

The digest **works one-sided (T-015)**: a solo user gets a recap of their own week with self-overlaps. When paired (T-024) it becomes a **shared per-space** digest featuring pair-overlaps. Same surface, gracefully scaling from one member to two.

## Flow

1. Weekly (default Monday-anchored), the backend rolls up the space's week into a `Digest`.
2. The digest includes `dreamCount`, the week's `overlaps` (self and/or pair), a **warm headline** (voice per `DESIGN.md`), and tied **conversation prompts** (`promptIds`).
3. Rendered in **DigestView** — calm, unhurried; overlaps are the emotional center.
4. Digest day is a natural, **non-nagging** moment to surface the invite (T-030) for solo users.

## Constraints

- **Read-only / derived** on the client.
- Headline and body follow voice rules — **no "streak", no metrics-as-numbers, no clinical tone.**
- Works with zero or few dreams (warm empty/low state, never guilt-tripping).
- Both members of a paired space see the **same** digest.

## Acceptance criteria

- [ ] A solo user receives a weekly digest recapping their own week + self-overlaps.
- [ ] A paired space produces **one shared digest** both members see, featuring pair-overlaps.
- [ ] Digest carries `weekStart`/`weekEnd`, `dreamCount`, `overlaps`, `headline`, `promptIds`.
- [ ] Headline/body pass banned-words + voice checks.
- [ ] Low/empty weeks render warmly, never as a scolding.
- [ ] Digest is read-only on the client.

## Notes for later

- Adaptive cadence based on how much the pair captured (open question).
- Richer digests behind the couples paid plan (fast-follow).
- Shareable digest highlights (privacy-safe) for the viral loop.
- Push notification on digest day (fast-follow).
