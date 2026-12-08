// ORDER 360J — snap av prissättaren, storpack-knappen och lagret under servicen.
// Går via ?prov=foodtruck som startpunkt (snabbare än den fulla introduktionen).

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order360j');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => { try { localStorage.setItem('nexus.lang', 'sv'); localStorage.setItem('nexus.openingSeen', '1'); } catch { } });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('PAGE:', e.message));

try {
  await page.goto(`${URL}/?prov#playtest=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid=prov-begin]', { timeout: 20000 });
  // Välj vinbar — den har en meny med priser.
  await page.click('[data-testid=prov-place-vinbar]').catch(() => {});
  await page.click('[data-testid=prov-begin]');
  await delay(3000);
  // Dismissa mentor / regelkort
  for (let i = 0; i < 5; i++) {
    const r = await page.$('[data-testid=rules-close], [data-testid=mentor-skip]');
    if (!r) break;
    await r.click().catch(() => {});
    await delay(300);
  }
  await page.waitForSelector('[data-testid=day-action-bar]', { timeout: 20000 });
  await delay(1000);
  // Klicka Förbered kvällen (open-buy-foot eller open-buy)
  const openBuy = await page.$('[data-testid=open-buy-foot], [data-testid=open-buy]');
  if (openBuy) { await openBuy.click(); await delay(1000); }
  await page.screenshot({ path: resolve(OUT, '01-forbered-kvallen.png'), fullPage: true });
  console.log('01 saved');

  // Köp en rätt så att priser dyker upp
  const firstBuy = await page.$('[data-testid^=buy-more-]');
  if (firstBuy) { await firstBuy.click(); await delay(500); }
  const firstLarge = await page.$('[data-testid^=buy-large-]');
  if (firstLarge) { await firstLarge.click(); await delay(500); }
  const firstPrice = await page.$('[data-testid^=price-more-]');
  if (firstPrice) { await firstPrice.click(); await firstPrice.click(); await delay(500); }
  await page.screenshot({ path: resolve(OUT, '02-pris-storpack.png'), fullPage: true });
  console.log('02 saved');
} catch (e) {
  console.error('ERROR:', e.message);
  await page.screenshot({ path: resolve(OUT, 'error.png') }).catch(() => {});
}

await browser.close();
process.exit(0);
