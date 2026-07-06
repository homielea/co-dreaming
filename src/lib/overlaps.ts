import { newId, nowISO } from './dates';
import { Dream, Overlap, OverlapKind, Tag, TagKind } from '../types';

// The overlap engine. Tuned for rare, high-confidence overlaps: it is always
// better to surface nothing than to fabricate a coincidence.
//
// Self-overlap: the same label recurring across ≥3 of one person's dreams
// inside a 14-night window.
// Pair-overlap: the same label in both partners' dreams inside a 3-night
// window — or two dreams on the same night (timing), which needs the label
// bar too so "same night" alone never fires without shared content.

const SELF_MIN_DREAMS = 3;
const SELF_WINDOW_NIGHTS = 14;
const PAIR_WINDOW_NIGHTS = 3;
const MIN_CONFIDENCE = 0.65;

interface TaggedDream {
  dream: Dream;
  tag: Tag;
}

function nightsBetween(aYMD: string, bYMD: string): number {
  const a = new Date(aYMD).getTime();
  const b = new Date(bYMD).getTime();
  return Math.abs(a - b) / 86_400_000;
}

function byLabel(dreams: Dream[]): Map<string, TaggedDream[]> {
  const map = new Map<string, TaggedDream[]>();
  for (const dream of dreams) {
    for (const tag of dream.tags) {
      if (tag.confidence < MIN_CONFIDENCE) continue;
      const key = `${tag.kind}:${tag.label}`;
      const list = map.get(key);
      if (list) list.push({ dream, tag });
      else map.set(key, [{ dream, tag }]);
    }
  }
  return map;
}

function windowOf(entries: TaggedDream[]): { start: string; end: string } {
  const dates = entries.map((e) => e.dream.dreamDate).sort();
  return { start: dates[0], end: dates[dates.length - 1] };
}

function meanConfidence(entries: TaggedDream[]): number {
  return entries.reduce((a, e) => a + e.tag.confidence, 0) / entries.length;
}

export function selfOverlaps(spaceId: string, dreams: Dream[]): Overlap[] {
  const out: Overlap[] = [];
  for (const [key, entries] of byLabel(dreams)) {
    const [kind, label] = key.split(':') as [TagKind, string];
    // distinct nights only — three mentions in one dream are one night
    const distinct = [...new Map(entries.map((e) => [e.dream.id, e])).values()];
    if (distinct.length < SELF_MIN_DREAMS) continue;
    const { start, end } = windowOf(distinct);
    if (nightsBetween(start, end) > SELF_WINDOW_NIGHTS) continue;
    out.push({
      id: newId(),
      spaceId,
      kind: kind as OverlapKind,
      label,
      confidence: meanConfidence(distinct),
      isPairOverlap: false,
      dreamIds: distinct.map((e) => e.dream.id),
      windowStart: start,
      windowEnd: end,
      createdAt: nowISO(),
    });
  }
  return out.sort((a, b) => b.confidence - a.confidence);
}

export function pairOverlaps(
  spaceId: string,
  memberADreams: Dream[],
  memberBDreams: Dream[]
): Overlap[] {
  const out: Overlap[] = [];
  const aByLabel = byLabel(memberADreams);
  const bByLabel = byLabel(memberBDreams);
  for (const [key, aEntries] of aByLabel) {
    const bEntries = bByLabel.get(key);
    if (!bEntries) continue;
    // closest cross pair inside the window
    let best: { a: TaggedDream; b: TaggedDream; gap: number } | null = null;
    for (const a of aEntries) {
      for (const b of bEntries) {
        const gap = nightsBetween(a.dream.dreamDate, b.dream.dreamDate);
        if (gap <= PAIR_WINDOW_NIGHTS && (!best || gap < best.gap)) best = { a, b, gap };
      }
    }
    if (!best) continue;
    const [kind, label] = key.split(':') as [TagKind, string];
    const entries = [best.a, best.b];
    const { start, end } = windowOf(entries);
    out.push({
      id: newId(),
      spaceId,
      kind: best.gap === 0 ? 'timing' : (kind as OverlapKind),
      label,
      confidence: meanConfidence(entries),
      isPairOverlap: true,
      dreamIds: entries.map((e) => e.dream.id),
      windowStart: start,
      windowEnd: end,
      createdAt: nowISO(),
    });
  }
  return out.sort((a, b) => b.confidence - a.confidence);
}
