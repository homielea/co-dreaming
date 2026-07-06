# AGENTS.md — Co-Dreaming build-agent instructions

You are a build agent implementing **Co-Dreaming**: a private, two-person shared dream journal whose signature payoff is **overlap detection** between two people's dreams. Read this file first, then build against the docs.

## Read these first, in order

1. [`README.md`](README.md) — what this is and why (insight, wedge, positioning).
2. [`docs/PRD.md`](docs/PRD.md) — problem, target user, principles, MVP scope, metrics.
3. [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — stack, data model, sync contract, conventions.
4. [`docs/DESIGN.md`](docs/DESIGN.md) — visual system, voice, banned words.
5. [`docs/BACKLOG.md`](docs/BACKLOG.md) — ordered tickets; pick the lowest open ticket that is unblocked.
6. [`docs/specs/`](docs/specs/) — the spec for the feature your ticket belongs to.

## HARD RULES (do not violate)

1. **Single-player must be valuable BEFORE the partner joins.** Every screen and flow must work, and feel good, for a solo user with **no partner in the space**. A solo user gets fast capture, a real journal, and **self-overlaps** ("you keep dreaming about water"). Overlap-with-a-partner is an **upgrade**, never a precondition. If a feature is dead until a second person joins, you built it wrong.
2. **The shared space is private-by-default, between exactly two people.** No public feed, no discovery, no third member. Dreams are the most private data humans have. A partner sees your dreams only through the deliberate, consented shared-space model in the specs — never scrape, never expose raw content by accident, never surface a dream the author didn't intentionally capture into the shared space.
3. **Overlap detection is the product.** Keep it central. Tune for **rare, high-confidence** overlaps — it is always better to surface nothing than to fabricate a coincidence. A noisy overlap engine kills the magic.
4. **No API keys in the client.** All AI / overlap + theme detection goes through the **Anthropic Claude proxy** described in `ARCHITECTURE.md`. Never embed provider keys, never call a model API directly from the app.
5. **Voice is intimate, a little uncanny, playful — never clinical.** Respect `DESIGN.md` copy rules and the BANNED words list.
6. **Strict TypeScript.** No `any` without a written justification. `npx tsc --noEmit` must pass with zero errors before a ticket is done.

## Workflow per ticket

1. **Pick** the lowest-numbered open, unblocked ticket in [`docs/BACKLOG.md`](docs/BACKLOG.md).
2. **Read** the linked spec in `docs/specs/` and the acceptance criteria.
3. **Confirm** your plan against the HARD RULES above before writing code — especially single-player-first and privacy.
4. **Implement** the smallest change that satisfies the acceptance criteria. Follow the folder structure and data model in `ARCHITECTURE.md`. Reuse `types.ts`.
5. **Verify** the acceptance-criteria checklist item by item.
6. **Typecheck:** run `npx tsc --noEmit` — zero errors.
7. **Self-review** against the ticket's Definition of Done in `BACKLOG.md`.
8. **Stop and surface** any decision that would weaken a HARD RULE — do not silently trade it away.

## Run commands

```bash
npm install          # install deps
npx expo start       # run the dev server
npx tsc --noEmit     # typecheck — MUST pass with zero errors
```

## Definition of done (summary — full list in BACKLOG.md)

- Acceptance criteria for the ticket all pass.
- `npx tsc --noEmit` is clean.
- Single-player-first and privacy rules verified for the touched surface.
- Copy obeys `DESIGN.md` (no banned words, correct voice).
- No secrets in the client; AI calls go through the Claude proxy.
