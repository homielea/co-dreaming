import { Dream, Tag } from '../types';

// All model access goes through the server-side Claude proxy — the client
// never holds keys. When no proxy is configured (or it is unreachable),
// tagging falls back to a small deterministic symbol lexicon so the solo
// experience still works offline. The fallback is exact-match only: it can
// miss, but it cannot invent — silence beats a fabricated coincidence.

const PROXY_BASE_URL: string | undefined = process.env.EXPO_PUBLIC_PROXY_URL;
// Optional shared secret matching the proxy's PROXY_TOKEN. A build-time
// env var, so it is a rotation handle, not a secret vault.
const PROXY_TOKEN: string | undefined = process.env.EXPO_PUBLIC_PROXY_TOKEN;
const authHeaders: Record<string, string> = PROXY_TOKEN
  ? { Authorization: `Bearer ${PROXY_TOKEN}` }
  : {};

export function proxyConfigured(): boolean {
  return typeof PROXY_BASE_URL === 'string' && PROXY_BASE_URL.length > 0;
}

export async function extractTags(dream: Pick<Dream, 'id' | 'text'>): Promise<Tag[]> {
  if (PROXY_BASE_URL) {
    try {
      const res = await fetch(`${PROXY_BASE_URL}/tags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ text: dream.text }),
      });
      if (res.ok) {
        const data = (await res.json()) as { tags: Tag[] };
        return data.tags.filter((t) => t.confidence >= 0.5);
      }
    } catch {
      // fall through to the lexicon
    }
  }
  return lexiconTags(dream.text);
}

export async function transcribeVoice(audioUri: string): Promise<string | null> {
  if (!PROXY_BASE_URL) return null;
  try {
    const blob = await (await fetch(audioUri)).blob();
    const form = new FormData();
    form.append('audio', blob, 'dream.webm');
    const res = await fetch(`${PROXY_BASE_URL}/transcribe`, { method: 'POST', headers: authHeaders, body: form });
    if (!res.ok) return null;
    const data = (await res.json()) as { text: string };
    return data.text;
  } catch {
    return null;
  }
}

// ---- Deterministic fallback lexicon (exact word matching, no inference) ----

const SYMBOLS = [
  'water', 'ocean', 'sea', 'river', 'rain', 'flood',
  'flying', 'falling', 'teeth', 'house', 'door', 'stairs',
  'snake', 'dog', 'cat', 'bird', 'spider',
  'car', 'train', 'plane', 'road', 'bridge',
  'fire', 'storm', 'snow', 'forest', 'mountain', 'moon', 'mirror',
  'baby', 'wedding', 'school', 'exam', 'phone',
] as const;

const THEMES: Record<string, string[]> = {
  'being chased': ['chased', 'chasing', 'running from', 'ran from', 'pursued'],
  'being lost': ['lost', 'maze', "couldn't find", 'cant find', "can't find"],
  'being late': ['late', 'missed the', 'missing the'],
  'being trapped': ['trapped', 'stuck', 'locked in'],
  'searching': ['searching', 'looking for'],
};

const EMOTIONS: Record<string, string[]> = {
  fear: ['afraid', 'scared', 'terrified', 'fear'],
  awe: ['awe', 'vast', 'beautiful', 'glowing'],
  grief: ['grief', 'crying', 'wept', 'mourning'],
  joy: ['joy', 'laughing', 'happy', 'delight'],
  unease: ['strange', 'wrong', 'uneasy', 'eerie'],
};

export function lexiconTags(text: string): Tag[] {
  const lower = ` ${text.toLowerCase().replace(/[^a-z\s']/g, ' ')} `;
  const tags: Tag[] = [];
  for (const s of SYMBOLS) {
    if (lower.includes(` ${s}`)) tags.push({ kind: 'symbol', label: s, confidence: 0.9 });
  }
  for (const [label, needles] of Object.entries(THEMES)) {
    if (needles.some((n) => lower.includes(n))) tags.push({ kind: 'theme', label, confidence: 0.8 });
  }
  for (const [label, needles] of Object.entries(EMOTIONS)) {
    if (needles.some((n) => lower.includes(n))) tags.push({ kind: 'emotion', label, confidence: 0.7 });
  }
  return tags;
}
