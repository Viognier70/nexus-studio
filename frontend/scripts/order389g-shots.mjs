// ORDER 389G.7 (Anders 2026-12-16) — nya skärmbilder efter rättelserna.
// - Nästan räcker i båda storlekar (1280×720 och 1024×600)
// - Radarn mellan 19.30 och 21.00 med prickar
// - Nivån Gatan med figurer mot vagnen
//
// Playwright headless:false Chrome mot port 5180.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order389');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--window-size=1280,720']
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); } catch {} });
const page = await ctx.newPage();
const report = { startedAt: new Date().toISOString(), shots: [] };

async function shot(name) {
  try {
    await page.screenshot({ path: resolve(OUT, `${name}.png`), fullPage: false, timeout: 15000 });
    report.shots.push({ name, ok: true });
    console.log(`  ✓ ${name}.png`);
  } catch (e) {
    report.shots.push({ name, ok: false });
    console.warn(`  ✗ ${name}: ${e.message?.slice(0, 120)}`);
  }
}

async function setupNastanRacker() {
  await page.goto(`${URL_BASE}/?prov=1#playtest=1`);
  await delay(2500);
  const pb = await page.$('[data-testid="prov-begin"]');
  if (pb) { await pb.click(); await delay(1500); }
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan');
  });
  await delay(400);
  await page.evaluate(() => { const w = window; if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'small' }); });
  await delay(300);
  await page.evaluate(() => { const w = window; if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_SIM_SPEED', speed: 'slow' }); });
  await delay(300);
  const ob = await page.$('[data-testid="prep-open"]');
  if (ob) { await ob.click(); await delay(1500); }
  // Sätt lager 4 + injicera 8 waiters så "nästan räcker"
  await page.evaluate(() => {
    const w = window;
    if (!w.__nxSimDispatch) return;
    w.__nxSimDispatch({ type: 'DEV_INJECT_WAITERS', count: 8 });
    w.__nxSimDispatch({ type: 'DEV_SET_TRUCK_PORTIONS', portions: 4 });
  });
  await delay(1500);
}

try {
  // 1. Nästan räcker, 1280×720
  console.log('\n== 389G.7 Nästan räcker — 1280×720 ==');
  await page.setViewportSize({ width: 1280, height: 720 });
  await setupNastanRacker();
  await shot('389g-almost-1280x720');

  // 2. Nästan räcker, 1024×600
  console.log('\n== 389G.7 Nästan räcker — 1024×600 ==');
  await page.setViewportSize({ width: 1024, height: 600 });
  await delay(300);
  await setupNastanRacker();
  await shot('389g-almost-1024x600');

  // 3. Radarn mellan 19.30 och 21.00 — kräver att servicen hunnit till den tiden.
  console.log('\n== 389G.7 Radarn 19.30-21.00 — 1280×720 ==');
  await page.setViewportSize({ width: 1280, height: 720 });
  await delay(400);
  await page.goto(`${URL_BASE}/?prov=1#playtest=1`);
  await delay(2500);
  {
    const pb = await page.$('[data-testid="prov-begin"]');
    if (pb) { await pb.click(); await delay(1500); }
  }
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan');
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'large' });
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'large' });
  });
  await delay(500);
  {
    const ob = await page.$('[data-testid="prep-open"]');
    if (ob) { await ob.click(); await delay(1500); }
  }
  // Snabba på simuleringen för att hinna till 19.30-21.00
  await page.evaluate(() => { const w = window; if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_SIM_SPEED', speed: 'fast' }); });
  await delay(15000);
  const info = await page.evaluate(() => {
    const w = window;
    const s = w.__nxSimState;
    const dots = document.querySelectorAll('[data-testid^="radar-dot-"]').length;
    return s ? `period=${s.day?.period} dots=${dots} walkers=${(s.day?.dayNumber || 0)}` : 'no-state';
  });
  console.log(`   ${info}`);
  await shot('389g-radar-rush');

  // 4. Gatan-nivå
  console.log('\n== 389G.7 Gatan-nivå med figurer mot vagnen ==');
  await page.keyboard.press('x');
  await delay(1500);
  await shot('389g-gatan-nivan');
} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'g-shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
