# Spec — Conversation prompts

**Tickets:** T-016 (reflective solo prompts), T-025 (prompts on pair-overlaps).

## User story

> As two people who just learned we both dreamed about the ocean, I want a gentle nudge that turns that uncanny fact into an actual conversation — so the overlap becomes intimacy, not just a notification.
>
> As a solo user, I want soft reflective prompts on my own recurring dreams, so the app already gives me something to sit with before my partner joins.

## Single-player-first

Prompts exist **solo (T-016)**: reflective self-prompts tied to self-overlaps (`ConversationPrompt.overlapId` set, no partner needed). When paired (T-025), prompts are generated from **pair-overlaps** to spark conversation between the two people. A prompt with `overlapId === null` is a general reflective solo prompt.

## Flow

1. When an overlap is surfaced (self or pair), the backend generates a `ConversationPrompt` via the **Claude proxy**, tied to that `overlapId`.
2. The prompt appears as a **PromptCard** (on the overlap, in the digest, or in the journal).
3. **Solo:** the prompt invites reflection ("you keep returning to water — what were you carrying?").
4. **Paired:** the prompt invites conversation ("ask each other: what does the ocean mean to each of you?").
5. Prompts are gentle, optional, and never demand a response.

## Constraints

- Voice: **intimate, a little uncanny, playful — never clinical, never therapy-speak** (`DESIGN.md`).
- **Rare and earned** — prompts ride real overlaps, not manufactured ones.
- Pair prompts are **consent-clear**: both partners see the same prompt; nothing exposes a private dream.
- Generated via the **proxy**; typed to `types.ts`.

## Acceptance criteria

- [ ] Self-overlaps yield reflective solo prompts (`overlapId` set); works with `memberB === null`.
- [ ] Pair-overlaps yield conversation prompts both partners can see.
- [ ] `overlapId === null` renders a general reflective prompt.
- [ ] All prompt copy passes the banned-words + voice checks (no "therapy", "diagnosis", etc.).
- [ ] Prompts never surface a partner's private (non-shared) dream content.
- [ ] Prompts are optional; ignoring one has no penalty or nag.

## Notes for later

- Let users save / revisit favorite prompts.
- Prompt variety/tuning per pair.
- Prompt packs (e.g., "for new couples") behind the paid plan (fast-follow).
