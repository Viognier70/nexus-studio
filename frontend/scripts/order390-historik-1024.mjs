// ORDER 390 k5 §5 — historik köksprocent 1024×600 (bild 08).
// Rewritten using the exact pattern that works in diag2.
import { setTimeout as delay } from 'node:timers/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(HERE, '..', 'reports/order390');
mkdirSync(OUT_DIR, { recursive: true });
const OUT = resolve(OUT_DIR, '390-08-historik-kitchen-1024x600.png');
const PORT = process.env.PORT ?? '5173';
const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1024, height: 600 } });
await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); } catch {} });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));

console.log('1. goto');
await page.goto(`http://localhost:${PORT}/?prov=1#playtest=1`, { waitUntil: 'load' });
await delay(2500);

console.log('2. prov-begin');
const btn = await page.$('[data-testid="prov-begin"]');
if (btn) await btn.click();

console.log('3. wait simDispatch');
await page.waitForFunction(() => typeof window.__nxSimDispatch === 'function', { timeout: 10000 });

console.log('4. set cuisine');
await page.evaluate(() => { window.__nxSimDispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' }); });
await delay(500);

console.log('5. seed eveningResults');
await page.evaluate(() => {
  const s = window.__nxSimState;
  if (!s) return;
  const start = Math.max(1, s.day.dayNumber - 13);
  const results = Array.from({ length: 14 }, (_, i) => {
    const d = start + i;
    const kp = 0.28 + (i % 6) * 0.04 + (i === 9 ? 0.08 : 0);
    return {
      dayNumber: d,
      resultSek: Math.round(1000 + Math.sin(i) * 500),
      revenueSek: 4000,
      wasteFeeSek: i === 5 ? 140 : 0,
      kitchenPercent: kp,
      shortDatePurchasedPortions: i === 3 || i === 8 ? 20 : i === 5 ? 20 : 0,
      shortDateSoldPortions: i === 3 || i === 8 ? 20 : 0,
      shortDateWastedPortions: i === 5 ? 8 : 0,
      staleBreadServed: i === 10 ? 3 : 0
    };
  });
  window.__nxSimDispatch({ type: 'DEV_SEED_EVENING_RESULTS', results });
});
await delay(500);

console.log('6. open menu');
const menu = await page.$('[data-testid="menu-button"]');
if (menu) await menu.click();
await delay(400);

console.log('7. click history');
const hist = await page.$('[data-testid="menu-history"]');
if (hist) await hist.click();
await delay(500);

console.log('8. kitchen tab');
const kpTab = await page.$('[data-testid="history-tab-kitchen"]');
if (kpTab) await kpTab.click();
await delay(400);

console.log('9. screenshot');
await page.screenshot({ path: OUT });
console.log('10. done ->', OUT);
await browser.close();
