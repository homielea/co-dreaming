import { addDays, mondayOf, newId, nowISO, toYMD } from './dates';
import { Digest, Dream, Overlap } from '../types';

// The weekly recap. Works one-sided from day one; becomes shared when the
// pair is active. Headlines are warm and specific — never a report.

export function buildDigest(
  spaceId: string,
  dreams: Dream[],
  overlaps: Overlap[],
  now: Date
): Digest | null {
  const weekStart = mondayOf(now);
  const weekEnd = addDays(weekStart, 6);
  const startYMD = toYMD(weekStart);
  const endYMD = toYMD(weekEnd);

  const weekDreams = dreams.filter(
    (d) => d.dreamDate >= startYMD && d.dreamDate <= endYMD
  );
  if (weekDreams.length === 0) return null;

  const weekOverlaps = overlaps.filter(
    (o) => o.windowEnd >= startYMD && o.windowStart <= endYMD
  );

  return {
    id: newId(),
    spaceId,
    weekStart: startYMD,
    weekEnd: endYMD,
    dreamCount: weekDreams.length,
    overlaps: weekOverlaps.map((o) => o.id),
    headline: headlineFor(weekDreams.length, weekOverlaps),
    promptIds: [],
    createdAt: nowISO(),
  };
}

function headlineFor(count: number, overlaps: Overlap[]): string {
  const nights = count === 1 ? 'One dream this week' : `${countWord(count)} dreams this week`;
  const pair = overlaps.find((o) => o.isPairOverlap);
  if (pair) {
    return `${nights} — and the two of you met at ${pair.label}.`;
  }
  const self = overlaps[0];
  if (self) {
    return `${nights}, and ${self.label} kept returning.`;
  }
  return `${nights}, each one its own little country.`;
}

function countWord(n: number): string {
  const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  return n <= 10 ? words[n] : `${n}`;
}
