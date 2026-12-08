// ORDER 360K — snap av Din väg på morgonen (karta) och Satsningar-blocket i Förbered kvällen.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order360k');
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
  await page.waitForSelector('[data-testid=prov-begin]');
  await page.click('[data-testid=prov-begin]');
  await delay(3000);
  for (let i = 0; i < 5; i++) {
    const r = await page.$('[data-testid=rules-close], [data-testid=mentor-skip]');
    if (!r) break;
    await r.click().catch(() => {});
    await delay(300);
  }
  await page.waitForSelector('[data-testid=day-action-bar]', { timeout: 20000 });
  await delay(600);
  await page.screenshot({ path: resolve(OUT, '01-morgon-med-karta.png'), fullPage: true });
  console.log('01 saved');

  // Dismissa Åsa om hon står framför
  for (let i = 0; i < 5; i++) {
    const m = await page.$('[data-testid=mentor-close-unlocked], [data-testid=mentor-close], [data-testid=mentor-skip], [data-testid=mentor-next]');
    if (!m) break;
    await m.click().catch(() => {});
    await delay(400);
  }
  const openBuy = await page.$('[data-testid=open-buy-foot], [data-testid=open-buy]');
  if (openBuy) { await openBuy.click({ force: true }); await delay(1500); }
  await page.screenshot({ path: resolve(OUT, '02-satsningar-i-forbered.png'), fullPage: true });
  console.log('02 saved');
} catch (e) {
  console.error('ERROR:', e.message);
}

await browser.close();
process.exit(0);
