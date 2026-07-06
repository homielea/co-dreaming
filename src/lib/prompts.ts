import { newId, nowISO } from './dates';
import { ConversationPrompt, Overlap } from '../types';

// Warm, non-clinical prompt templates. Solo prompts reflect; pair prompts
// start a conversation. Never authoritative about what a dream "means."

const SOLO_TEMPLATES = [
  (label: string) => `${cap(label)} again. Where do you think it's coming from?`,
  (label: string) => `Three nights of ${label}. What does it feel like while you're there?`,
  (label: string) => `If the ${label} could say one thing to you, what would it be?`,
];

const PAIR_TEMPLATES = [
  (label: string) => `Ask each other: what did the ${label} look like in yours?`,
  (label: string) => `You were both with ${label} this week. Trade versions over coffee.`,
  (label: string) => `Whose ${label} was stranger? Compare notes tonight.`,
];

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function pick<T>(arr: T[], seed: string): T {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return arr[h % arr.length];
}

export function promptFor(overlap: Overlap): ConversationPrompt {
  const template = overlap.isPairOverlap
    ? pick(PAIR_TEMPLATES, overlap.id)
    : pick(SOLO_TEMPLATES, overlap.id);
  return {
    id: newId(),
    spaceId: overlap.spaceId,
    overlapId: overlap.id,
    text: template(overlap.label),
    createdAt: nowISO(),
  };
}
