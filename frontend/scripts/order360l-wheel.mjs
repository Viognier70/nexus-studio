// ORDER 360L — snap av hjulet via ?prov=foodtruck (snabb väg).
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order360l');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); localStorage.setItem('nexus.openingSeen', '1'); } catch { } });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('PAGE:', e.message));

try {
  await page.goto(`${URL}/?prov#playtest=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid=prov-begin]', { timeout: 20000 });
  await page.click('[data-testid=prov-place-foodtruck]').catch(() => {});
  // Skicka in tomt namn så lyckohjulet kör utan att provState sätter cuisine.
  await page.click('[data-testid=prov-begin]');
  await delay(1500);
  // Wheel bör nu rendera
  const w = await page.waitForSelector('[data-testid=wheel-of-cuisine]', { timeout: 6000 }).catch(() => null);
  console.log('wheel element:', !!w);
  await delay(1500);
  await page.screenshot({ path: resolve(OUT, '02-lyckohjulet-snurrar.png'), fullPage: true });
  await delay(2500);
  await page.screenshot({ path: resolve(OUT, '03-lyckohjulet-stannat.png'), fullPage: true });
  const accept = await page.$('[data-testid=wheel-accept]');
  if (accept) { await accept.click(); await delay(800); }
  await page.screenshot({ path: resolve(OUT, '04-efter-hjulet.png'), fullPage: true });
  console.log('all saved');
} catch (e) {
  console.error('ERROR:', e.message);
}

await browser.close();
process.exit(0);
