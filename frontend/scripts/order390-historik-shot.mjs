// ORDER 390 k5 §5 (Anders 2026-12-16) — skärmbild av historikens köksprocent
// (D16 bild 08) i båda storlekar. Injicerar eveningResults med köksprocent,
// kort-datum-portioner och svinn-dagar, så fliken visar staplar + mållinje.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order390');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? '5173'}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const report = { startedAt: new Date().toISOString(), shots: [] };

async function shot(page, name) {
  try {
    await page.screenshot({ path: resolve(OUT, `${name}.png`), fullPage: false, timeout: 15000 });
    report.shots.push({ name, ok: true });
    console.log(`  ✓ ${name}.png`);
  } catch (e) {
    report.shots.push({ name, ok: false, err: e.message?.slice(0, 120) });
    console.warn(`  ✗ ${name}: ${e.message?.slice(0, 120)}`);
  }
}

const SIZES = [
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1024x600', width: 1024, height: 600 }
];

try {
  for (const size of SIZES) {
    console.log(`\n== ${size.name} ==`);
    const ctx = await browser.newContext({ viewport: size });
    await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); } catch {} });
    const page = await ctx.newPage();
    console.log('  1. goto');
    await page.goto(`${URL_BASE}/?prov=1#playtest=1`, { waitUntil: 'domcontentloaded' });
    await delay(2500);
    console.log('  2. prov-begin');
    const pb = await page.$('[data-testid="prov-begin"]');
    if (pb) { await pb.click(); await delay(1500); }
    console.log('  3. set cuisine');
    await page.evaluate(() => {
      const w = window;
      if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    });
    await delay(500);
    console.log('  4. inject eveningResults');
    await page.evaluate(() => {
      const w = window;
      if (!w.__nxSetSim || !w.__nxSimState) return;
      const s = w.__nxSimState;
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
      w.__nxSetSim({ ...s, economy: { ...s.economy, eveningResults: results } });
    });
    await delay(800);
    console.log('  5. open menu');
    const menu = await page.$('[data-testid="menu-button"]');
    if (menu) { await menu.click(); await delay(400); }
    console.log('  6. click menu-history');
    const hist = await page.$('[data-testid="menu-history"]');
    if (hist) { await hist.click(); await delay(500); }
    console.log('  7. click Köksprocent-tab');
    const kpTab = await page.$('[data-testid="history-tab-kitchen"]');
    if (kpTab) { await kpTab.click(); await delay(400); }
    await shot(page, `390-08-historik-kitchen-${size.name}`);
    await ctx.close();
  }
} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'historik-shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
