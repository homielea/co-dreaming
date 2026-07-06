# Co-Dreaming — Design & Voice

The feeling: **intimate, a little uncanny, playful.** Like the moment your partner says "wait — I dreamed that too." Warm, close, a little bit witchy — never clinical, never a dashboard.

## Visual system

**Mood.** Nighttime intimacy. Deep, soft dark surfaces with warm accent light — the glow of a phone in bed at 3am, not a sleep-lab readout. Slightly dreamlike: gentle gradients, soft focus edges, a hint of shimmer where two things overlap.

**Palette (starting point — tune in build):**
- **Surfaces:** deep indigo / near-black night tones.
- **Text:** warm off-white, never pure clinical white.
- **Two-person accents:** each member gets a soft accent color (`User.avatarColor`); an **overlap** is rendered where the two colors _meet and blend_ — the visual signature of the product.
- **Overlap highlight:** a warm, slightly uncanny glow (candle/amber) reserved **only** for overlaps, so the moment feels special and rare.

**Type.** A humanist, slightly literary feel for dream text (readable, personal). Clean sans for UI chrome. Dream entries should read like handwriting-in-spirit, not log lines.

**Motion.** Slow, soft, breathing. Overlaps arrive with a gentle reveal, never a hard toast. Nothing snappy or gamified.

**Light/dark.** Dark-first (it's a bedtime app). A comfortable light mode exists but the identity lives in the dark.

## Core components

- **CaptureSheet** — the fast morning capture surface: big voice button, optional text, near-zero chrome. Opens in one tap.
- **DreamCard** — a single dream, tinted with the author's accent color; shows derived tags subtly.
- **OverlapCard** — the hero component. Two accent colors blending, the shared label ("water"), the connected dreams, and the amber overlap glow. Self-overlaps use one color folding back on itself.
- **DigestView** — a calm weekly recap; a warm headline, the week's overlaps, and prompts.
- **PromptCard** — a single gentle conversation prompt tied to an overlap.
- **InviteCard** — the invite surface; emotionally warm, one clear action ("invite the person you dream about").
- **EmptyPartnerState** — the single-player state: never sad, never nagging; celebrates the solo journal and _offers_ (not demands) the invite.

## Voice & copy rules

1. **Intimate, second-person, warm.** Talk to one person softly. "You both dreamed about the ocean last night." Not "System detected a shared motif."
2. **A little uncanny — as wonder, not surveillance.** Lean into the goosebumps of coincidence ("strange — you were both falling"). Never make it feel like the app watched or judged.
3. **Playful, light touch.** A wink is welcome. Heaviness is not.
4. **Never clinical.** No analysis-report tone, no jargon, no scores shown as scores.
5. **Rare beats loud.** Overlap copy should feel earned. If there's no real overlap, say nothing — don't manufacture one.
6. **Single-player copy is complete on its own.** Solo screens must read as finished and lovely, with the partner as an invitation, never an error or a missing piece.
7. **Consent is warm and clear.** When something becomes visible to a partner, say so plainly and kindly.

**Good:** "You've dreamed about water three mornings running. What's it trying to tell you?"
**Bad:** "Recurring symbol detected: WATER (frequency: 3, confidence: 0.82)."

## BANNED words & phrases

Do not use these in any user-facing copy:

- **clinical / diagnosis / symptom / disorder / therapy / treatment / patient** — this is not a medical product.
- **user / users** — say "you" / "the two of you" / "your partner."
- **data / dataset / analytics / metrics / algorithm / system / detected / processing** — never expose the machinery.
- **optimize / engagement / streak / gamify / points / level up / XP** — no gamification tone.
- **match / matched** in the dating sense — this is not matchmaking.
- **subconscious diagnosis**, or any claim to interpret what a dream "means" as fact.
- **AI / model / LLM** in UI copy — the magic is never named as machinery.
- **"unlock potential" / "manifest" / "vibrations" / "energy"** — no woo-woo sales tone.

When in doubt: would you say it, softly, to someone you love who just woke up? If not, rewrite it.
