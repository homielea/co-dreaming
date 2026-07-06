# Spec — Overlap / theme detection (the signature mechanic)

**Tickets:** T-013 (tag extraction), T-014 (self-overlap), T-023 (pair-overlap). This is the heart of the product.

## User story

> As two people who dream apart, I want the app to notice when our dreams rhyme — the same symbol, theme, feeling, or the same night — and show me the uncanny connection, so it becomes a moment between us.
>
> As a solo user, I want it to notice when _I_ keep dreaming about the same thing, so the app is already magical before my partner joins.

## Two modes (single-player-first)

- **Self-overlap** (`isPairOverlap === false`, T-014): recurring symbols/themes/emotions in **one person's** journal ("you keep dreaming about water"). Delivers the magic **solo**, and is the emotional trigger for the invite.
- **Pair-overlap** (`isPairOverlap === true`, T-023): shared symbols/themes/emotions, or **timing** ("you both dreamed about the ocean, the same night"), across **both** journals.

## Pipeline

1. **Extract (T-013):** after a dream syncs, a **server-side** job calls the **Claude proxy** to derive `Tag[]` (kind: symbol | theme | emotion; each with confidence). No extraction in the client; no keys.
2. **Compute overlaps:** compare tags (and `dreamDate` for timing) within a window.
   - Self-overlap: repeats within one author's journal.
   - Pair-overlap: matches across the two members (only over `sharedWithPartner` dreams).
3. **Threshold-gate:** only surface overlaps **above a confidence threshold.** **Prefer silence over a fabricated coincidence** — a noisy engine kills the magic.
4. **Surface:** produce an `Overlap` → rendered as an **OverlapCard** (the hero component in `DESIGN.md`).

## Overlap kinds

`symbol` · `theme` · `emotion` · `timing` (same/adjacent night, timezone-aware).

## Constraints & quality bar

- **Rare, high-confidence, real.** Better to say nothing than to force it.
- Timing overlaps must handle **timezones and travel** (open question: window width).
- Pair-overlaps only ever use dreams the author **shared** (`sharedWithPartner === true`) — never private dreams.
- All model calls via the **proxy**; results typed to `types.ts`.

## Acceptance criteria

- [ ] Each synced dream gets `Tag[]` with confidence, extracted server-side via the proxy.
- [ ] Self-overlaps surface for a solo user above threshold; below threshold surfaces nothing.
- [ ] Pair-overlaps surface only genuine cross-journal matches over **shared** dreams; private dreams excluded.
- [ ] Timing overlaps respect timezones and the defined night window.
- [ ] Overlaps carry `dreamIds`, `kind`, `confidence`, correct `isPairOverlap`, and window bounds.
- [ ] No fabricated/low-confidence overlaps leak to the UI.
- [ ] Engine degrades gracefully to self-overlaps when `memberB === null`.

## Notes for later

- **Deeper overlap analysis** = the paid unlock (richer clustering, longer windows, timing correlations) — fast-follow.
- Symbol taxonomy: fixed lexicon vs model-derived vs hybrid (open question).
- Let a pair "confirm" or "dismiss" an overlap to tune future sensitivity.
- Shareable (privacy-safe) overlap cards for the viral loop.
