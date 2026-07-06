// Night-intimacy visual system per docs/DESIGN.md: deep indigo surfaces,
// warm off-white text, per-member accent colors, and an amber glow reserved
// for overlaps only. Dream text is set in a literary serif (Newsreader);
// UI chrome stays in the system sans.

import { TextStyle } from 'react-native';

export const colors = {
  bg: '#0D0E1C', // deep indigo night
  bgRaised: '#151732',
  card: '#191B38',
  border: '#2A2D55',
  text: '#F2EDE3', // warm off-white, never clinical white
  soft: '#9C9BB5',
  amber: '#E8B36A', // the overlap glow — reserved for overlaps ONLY
  amberDeep: '#8F6A33',
};

// The two-person accent palette. Member A picks one, member B another; an
// overlap is rendered where the two meet and blend.
export const ACCENTS = [
  { name: 'lilac', value: '#B9A3E3' },
  { name: 'sea', value: '#7FB8C4' },
  { name: 'rose', value: '#D98BA3' },
  { name: 'moss', value: '#9BBB8F' },
  { name: 'gold', value: '#CBB279' },
] as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { md: 14, lg: 20, pill: 999 } as const;

export const serif = 'Newsreader_400Regular';
export const serifItalic = 'Newsreader_400Regular_Italic';
export const serifMedium = 'Newsreader_500Medium';

export const type: Record<
  'display' | 'title' | 'dream' | 'body' | 'caption',
  TextStyle
> = {
  // Display in the literary serif — the personality of the page.
  display: { fontFamily: serifMedium, fontSize: 30, lineHeight: 38 },
  title: { fontSize: 17, fontWeight: '600', lineHeight: 24 },
  // Dream entries read like handwriting-in-spirit, not log lines.
  dream: { fontFamily: serif, fontSize: 18, lineHeight: 29 },
  body: { fontSize: 15, fontWeight: '400', lineHeight: 23 },
  caption: { fontSize: 13, fontWeight: '400', lineHeight: 18, letterSpacing: 0.2 },
};
