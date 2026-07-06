# Co-Dreaming — Product Requirements (PRD)

## 1. Problem & insight

**Problem.** Dream journaling is one of the churniest categories in consumer apps. People log a dream or two, get nothing back from the void, and quit inside two weeks. The category has **no network effect** — nothing pulls you back tomorrow.

**Insight (the wedge).** Dreams are the most private experience humans have, but "guess what I dreamed about you last night" is one of the most intimate things two close people say to each other. If you make dreams **shareable between exactly two trusted people**, you install the retention loop solo apps lack: **you come back to see what _they_ dreamed, and to find the uncanny overlaps between you.** A diary becomes a **relationship ritual**.

**Signature payoff.** **Overlap detection** — the app surfaces shared symbols, themes, emotions, or timing across two journals ("you both dreamed about water this week") and turns them into intimacy and conversation. This is the magic moment, the reason to invite, and the reason to pay.

## 2. Target user

**Primary.** Couples and pairs of close friends who are into dreams, astrology-adjacent curiosity, or just into each other. High-trust two-person relationships. Relationship/intimacy motivation first, hobbyist second.

**Anti-persona (do not design for).** The **solo quantified-self dream analyst** who wants sleep-stage graphs, clinical dream interpretation, and dashboards, with no other person involved. Serving them pulls the product toward a lonely utility and dilutes the two-person magic that is the entire wedge.

## 3. Non-negotiable principles

1. **Single-player is valuable before the partner joins.** A solo user gets a fast, lovely journal and **self-overlaps** from day one. Overlap-with-a-partner is the upgrade that pulls the second person in — never the price of entry. _This is the answer to the top risk (§8) and is a HARD RULE in `AGENTS.md`._
2. **A shared, but private, space.** The space is private-by-default, between exactly two people. No public feed, no discovery, no third seat. Consent is explicit about what a partner can see.
3. **Overlap detection is the product.** Keep it central. Optimize for **rare, high-confidence** overlaps; silence beats a fake coincidence.
4. **Intimate, a little uncanny, playful — never clinical.** Tone is a product surface, not decoration.
5. **The invite is the growth loop.** You invite the person you dream about. Design every strong moment (self-overlap, digest) as a natural prompt to invite.

## 4. MVP scope

| # | Feature | What it does | Single-player value | Spec |
|---|---------|--------------|---------------------|------|
| 1 | **Private shared space + invite** | Create a two-person space; invite one partner; join securely. | Solo user has their own private space immediately; invite is offered, never required. | [`specs/shared-space-and-invite.md`](specs/shared-space-and-invite.md) |
| 2 | **Fast dream capture** | Voice or text capture, morning-friendly, minimal friction. | Fully usable solo — this is the core daily habit. | [`specs/fast-dream-capture.md`](specs/fast-dream-capture.md) |
| 3 | **Overlap / theme detection** | Detect shared symbols, themes, emotions, timing across journals. | Runs on one journal as **self-overlaps** ("you keep dreaming about water"). | [`specs/overlap-detection.md`](specs/overlap-detection.md) |
| 4 | **Weekly shared digest** | Warm weekly recap of patterns and overlaps. | Works one-sided; recaps a solo user's own week. | [`specs/weekly-digest.md`](specs/weekly-digest.md) |
| 5 | **Conversation prompts** | Gentle nudges that turn overlaps into conversation. | Solo: reflective prompts on your own patterns; unlock partner prompts on overlap. | [`specs/conversation-prompts.md`](specs/conversation-prompts.md) |

## 5. Fast-follow (next, not MVP)

- **Deeper overlap analysis** (the paid unlock): richer symbol clustering, longer look-back windows, timing correlations.
- **Extended history** beyond the free window.
- **Shareable overlap cards** (privacy-safe, opt-in) for the viral loop.
- **Re-invite / nudge flows** when a partner goes quiet.
- **Push notifications** tuned to morning capture and digest day.

## 6. Out of scope (MVP)

- Public feeds, following, discovery, or any third person in a space.
- Groups larger than two.
- Clinical dream interpretation, sleep-stage tracking, or medical claims.
- Cross-space or global "matching" of strangers by dream content.
- Monetized deep analysis (spec'd, gated off in MVP; free tier only).

## 7. Success metrics

**Habit (single-player health):**
- **D1 / D7 capture retention** of solo users (proves single-player-first works before any partner).
- **Dreams captured per active user per week.**
- **Self-overlaps surfaced per solo user** (leading indicator of the invite prompt firing).

**Two-sided activation (the core loop):**
- **Invite send rate** — % of active solo users who send a partner invite.
- **Invite acceptance rate** — % of invites where the **second partner activates** (accepts + captures ≥1 dream).
- **Time-to-second-partner** — median days from space creation to partner's first capture.
- **% of spaces that reach "two-active"** (both partners captured in the last 7 days).

**The payoff:**
- **First cross-partner overlap surfaced** per activated pair (the aha moment).
- **Weekly digest open rate** and **conversation-prompt engagement.**

**Retention / monetization:**
- **W4 pair retention** (both partners still capturing at week 4) vs solo baseline.
- **Free → paid conversion**, measured at the space (couples-plan) level.

## 8. Risks → mitigations

| Risk | Mitigation |
|------|------------|
| **Two-sided activation** — magic needs both partners, you never have both on day one. | **Single-player-first is a hard rule.** Self-overlaps deliver value solo; the invite is offered at high-emotion moments; digest works one-sided; time-to-second-partner is a tracked metric with re-invite fast-follows. |
| **Cold second-partner** — partner accepts but never logs. | Solo value keeps player 1 retained regardless; gentle, non-nagging re-invite; overlap engine degrades gracefully to self-overlaps. |
| **Privacy breach of the most sensitive data humans have.** | Private-by-default two-person space; explicit consent on shared visibility; no public surface; raw dreams never exposed except through intentional capture into the space. |
| **Overlap feels like noise / forced coincidence.** | Tune for rare, high-confidence overlaps; prefer silence; never fabricate. |
| **Uncanny tips into creepy/invasive.** | "A little uncanny" is bounded by `DESIGN.md`; hard tone limits; overlaps framed as shared wonder, not surveillance. |
| **Provider keys / AI cost leakage.** | All AI via the Anthropic Claude proxy; no keys in client; server-side rate limiting. |

## 9. Open questions

- **Overlap threshold:** what confidence bar makes an overlap feel magical vs. noisy? Needs tuning with real data.
- **Symbol taxonomy:** fixed lexicon of dream symbols/themes, model-derived, or hybrid?
- **Capture-into-space granularity:** is every captured dream automatically in the shared space, or does each dream get a per-dream "share with partner" choice? (Leaning: space-level default, per-dream private toggle.)
- **Digest cadence:** always weekly, or adaptive to how much the pair captured?
- **Timing overlaps:** how tight a window counts as "same night" given timezones and travel?
- **Couples-plan billing:** who pays, and what happens to shared history if a pair splits?
- **Solo-forever users:** how much do we invest in never-invites vs. treating them as pre-activation?
