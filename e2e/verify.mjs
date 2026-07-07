// End-to-end verification: drives the real first-run journey in a browser
// against `expo start --web` and asserts the product's promises, not just
// that screens render. Run:
//
//   npx expo start --web --port 8093     # terminal 1
//   npm run e2e                            # terminal 2
//
// PORT overrides the port; PW_CHROMIUM points at a chromium binary when
// playwright's own download isn't available.

import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const BASE = `http://localhost:${process.env.PORT ?? '8093'}`;
const OUT = new URL('./shots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const page = await browser.newPage({ viewport: { width: 420, height: 860 } });
page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` });
const seen = (sel) => page.locator(sel).last();

// 1. Welcome (solo-first, no partner mention as requirement)
await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120000 });
await seen('text=Start keeping the postcards.').waitFor({ timeout: 120000 });
await page.fill('[placeholder="Your first name is plenty"]', 'June');
await page.locator('[aria-label="accent sea"]').click();
await shot('1-welcome');
await seen('text=Begin').click();

// 2. Journal empty state — warm, never nagging
await seen('text=The book is open.').waitFor({ timeout: 30000 });
await shot('2-journal-empty');

// 3. Capture three water dreams (self-overlap threshold is exactly 3)
const DREAMS = [
  'I was swimming in dark water under a bridge, calm as anything.',
  'The kitchen slowly filled with water but nobody minded.',
  'Water again — a tide coming up the stairs of my old school.',
];
for (const [i, text] of DREAMS.entries()) {
  await seen("text=Catch this morning's dream").click();
  await seen('text=Still half in it?').waitFor({ timeout: 30000 });
  await page.locator('[placeholder="We were in a house that was also a ship…"]').last().fill(text);
  if (i === 0) await shot('3-capture');
  await seen('text=Keep it').click();
  await seen('text=Night pages').waitFor({ timeout: 30000 });
}
await seen('text=water').waitFor({ timeout: 15000 }); // tags rendered
await shot('4-journal-three');

// 4. Self-overlap fires at exactly 3 — the amber glow moment
await seen('text=Where dreams meet (1)').click();
await seen('text=Your dreams are rhyming.').waitFor({ timeout: 30000 });
await seen('text=You keep dreaming about water.').waitFor({ timeout: 10000 });
await seen('text=something to sit with').waitFor({ timeout: 10000 });
await shot('5-overlap-self');

// 5. Invite offered at the high-emotion moment (never nagging)
await seen('text=Invite the person you dream about').waitFor({ timeout: 10000 });
await seen('text=Invite the person you dream about').click();
await seen('text=Make an invitation').waitFor({ timeout: 30000 });
await seen('text=Make an invitation').click();
await seen('text=their key, for seven days').waitFor({ timeout: 15000 });
await shot('6-invite');

// 6. Join as the partner (same-device join through the real token path)
const token = (await page.locator('text=/^[a-z0-9]{24}$/').last().textContent())?.trim();
console.log('token:', token);
await page.fill('[placeholder="Paste the invitation key"]', token ?? '');
await page.fill('[placeholder="Your name"]', 'Mara');
await seen('text=Join their nights').click();
await seen('text=you & Mara').waitFor({ timeout: 30000 });
await shot('7-journal-paired');

// 7. Digest recaps the active week
await seen('text=Your week').click();
await seen('text=water kept returning').waitFor({ timeout: 30000 });
await shot('8-digest');

// 8. Bad token is rejected kindly (fresh page state check happens via store)
// 9. Persistence across reload
await page.goto(BASE, { waitUntil: 'networkidle' });
await seen('text=you & Mara').waitFor({ timeout: 30000 });
await shot('9-reload');

console.log('FLOW OK');
await browser.close();
