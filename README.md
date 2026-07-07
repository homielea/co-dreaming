# Co-Dreaming

**One-liner:** A shared dream journal for two people — you and the person you dream about — that surfaces the eerie overlaps between your dreams and turns them into intimacy and conversation.

---

## The insight (the wedge)

Solo dream journaling has **no network effect**, and that loneliness is exactly why dream apps die: you log a dream into a void, get nothing back, and churn inside two weeks.

Co-Dreaming makes dreams **shareable between two trusted people**. That single change installs the retention loop every solo dream app lacks: **you come back to see what _they_ dreamed, and to find the uncanny connections between you.** The product isn't a diary — it's a **relationship ritual** with a built-in reason to return.

The signature payoff is **overlap detection**: both partners log dreams, and the app highlights shared symbols, themes, emotions, or timing ("you both dreamed about water this week"). Overlaps are the magic moment, the reason to invite, and the reason to pay.

## Positioning

- **Not** a solo dream diary. **Not** a clinical sleep tool. **Not** a public social feed.
- A **private, two-person shared space** where dreaming becomes something you do _together_ — even while asleep apart.
- Relationship/intimacy angle **first**; dream-hobbyist angle second.
- Voice: **intimate, a little uncanny, playful** — never clinical, never woo-woo salesy.

## Target user

**Couples and pairs of close friends** who are into dreams, astrology-adjacent curiosity, or honestly just into each other. High-trust, two-person relationships where "guess what I dreamed" is already a thing they say.

**Anti-persona:** the solo quantified-self dream analyst who wants charts, sleep-stage data, and clinical interpretation with no one else involved. Serving them dilutes the two-person magic.

## Signature mechanic — Overlap detection

1. Both partners **capture dreams** fast, in the fog of morning (voice or text).
2. The app **detects overlaps** across both journals — shared symbols, themes, emotions, or timing.
3. Overlaps surface as **little moments of intimacy** ("you both dreamed about your old house") and roll up into a **weekly shared digest**.
4. Gentle **conversation prompts** turn an overlap into an actual conversation.

Overlap detection is the heart of the product. Everything else exists to feed it or surface it.

## MVP (5 features)

1. **Private shared space for two + invite** — create a space, invite one partner, join securely.
2. **Fast dream capture** — voice or text, morning-friendly, low-friction.
3. **Overlap / theme detection** — shared symbols, themes, emotions, timing across both journals.
4. **Weekly shared digest** — a small, warm recap of your patterns and overlaps.
5. **Conversation prompts** — gentle nudges that turn overlaps into conversation.

See [`docs/PRD.md`](docs/PRD.md) for the full scope table.

## The hard rule: single-player first

The **top risk is two-sided activation** — the product needs both partners to feel magical, but you never have both on day one. So the **non-negotiable design rule** is: **the single-player experience must be genuinely valuable _before_ the partner joins.** A solo user gets a fast, lovely private dream journal with self-overlaps ("you keep dreaming about water") from day one; overlap-with-a-partner is the **upgrade that pulls the second person in**, not the price of entry.

## Monetization

- **Freemium.** Core capture + basic overlaps + a limited digest are free.
- **Paid unlock:** deeper overlap analysis, longer history, richer digests. The **couples framing supports higher willingness to pay** — people spend on the relationship, not on a utility.
- Natural unit is a **shared/couples plan** covering the space, not per-seat.

## Go-to-market — the viral loop is the mechanic

The invite _is_ the growth engine: **you invite the person you dream about.** The single most emotionally loaded invite in consumer software.

- Lead with the overlap magic ("find out what you both dreamed"), not "journal your dreams."
- Every strong self-overlap and every digest is a natural **prompt to invite** the other person.
- Communities and search around **couples, dreams, astrology-adjacent curiosity, shared rituals.**
- Content: real (anonymized) overlap moments — they are inherently shareable and uncanny.

## Risks (top-line)

| Risk | Mitigation |
|---|---|
| **Two-sided activation** (needs both partners) | Single-player-first is a hard rule; self-overlaps deliver value solo; overlap is the upgrade that pulls the partner in. |
| Privacy of the most private data humans have | A shared space is **private-by-default between exactly two people**; clear consent on what the partner sees; no public feed. |
| Overlap detection feels like noise / forced coincidence | Tune for **rare, high-confidence** overlaps; better to say nothing than to fake magic. |
| Empty-space / cold-start (partner logs nothing) | Solo value + gentle re-invite; the digest works one-sided. |
| Creepy-uncanny tips into invasive | "A little uncanny" is a feature; hard limits on tone; never surface a partner's raw dream without their capture being intentional. |

## Tech stack (default)

- **Expo SDK 56** + **React Native** + **TypeScript**
- **expo-router** (navigation), **Zustand** (state)
- **Supabase** (assumed) for the **shared two-person space, sync, auth, and invites** — Co-Dreaming is inherently multi-device and needs a backend.
- Any **AI / overlap + theme detection** goes through the **Anthropic Claude proxy** — **no API keys in the client.**

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Run instructions

```bash
# install
npm install

# start the Expo dev server
npx expo start

# typecheck (must pass with zero errors)
npx tsc --noEmit
```

> This is a **documentation package**. No app code ships here yet — a build agent implements against these docs. Start with [`AGENTS.md`](AGENTS.md).

## Doc map

- [`AGENTS.md`](AGENTS.md) — build-agent instructions and hard rules (read first).
- [`docs/PRD.md`](docs/PRD.md) — product requirements.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — stack, data model, sync contract, conventions.
- [`docs/DESIGN.md`](docs/DESIGN.md) — visual system, voice, banned words.
- [`docs/BACKLOG.md`](docs/BACKLOG.md) — ordered tickets + definition of done.
- [`docs/specs/`](docs/specs/) — one spec per MVP feature.

## End-to-end verification

The browser journey that verified this app during development is committed,
not ephemeral. With the app running on web:

```bash
npx expo start --web --port 8093   # terminal 1
npm run e2e                          # terminal 2
```

`e2e/verify.mjs` drives the full first-run journey in a real browser and
asserts the product's promises, not just that screens render. `PORT`
overrides the port; `PW_CHROMIUM` points at a chromium binary when
playwright's own download isn't available.
