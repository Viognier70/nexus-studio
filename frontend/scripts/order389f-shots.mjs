// ORDER 389F (Anders 2026-12-16) — skärmbilder av radarn mitt i rusningen
// och en kväll där lagret nästan räcker. Playwright headless:false Chrome
// mot port 5180.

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

async function setupToService() {
  await page.goto(`${URL_BASE}/?prov=1#playtest=1`);
  await delay(2500);
  const provBegin = await page.$('[data-testid="prov-begin"]');
  if (provBegin) { await provBegin.click(); await delay(1500); }
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  });
  await delay(400);
  await page.evaluate(() => { const w = window; if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan'); });
  await delay(400);
  // Köp lite småpack — så det "nästan räcker"
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) {
      w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'large' });
      w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'large' });
    }
  });
  await delay(400);
  // Sakta ner sim
  await page.evaluate(() => { const w = window; if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_SIM_SPEED', speed: 'slow' }); });
  await delay(400);
  // Öppna kvällen via FirstEveningPrepGate
  const openBtn = await page.$('[data-testid="prep-open"]');
  if (openBtn) { await openBtn.click(); await delay(1500); }
}

try {
  console.log('\n== 389F radarn mitt i rusningen ==');
  await setupToService();
  // Vänta tills radarn är aktiv och gäster vandrar
  await delay(15000);
  const info1 = await page.evaluate(() => {
    const w = window;
    const s = w.__nxSimState;
    const dots = document.querySelectorAll('[data-testid^="radar-dot-"]').length;
    return s ? `period=${s.day?.period} dots=${dots} left=${(s.day?.truckInventory?.lots || []).reduce((a, l) => a + (l.portions || 0), 0)}` : 'no-state';
  });
  console.log(`   state: ${info1}`);
  await shot('389f-radar-mid-rush');
  // Injicera några extra waiting för en tydlig "nästan räcker"
  await page.evaluate(() => { const w = window; if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'DEV_INJECT_WAITERS', count: 6 }); });
  await delay(1500);
  await shot('389f-radar-with-waiters');

  // Vänta lite till och snap "nästan räcker" (lagret lågt)
  console.log('\n== 389F nästan räcker ==');
  await delay(15000);
  const info2 = await page.evaluate(() => {
    const w = window;
    const s = w.__nxSimState;
    return s ? `period=${s.day?.period} left=${(s.day?.truckInventory?.lots || []).reduce((a, l) => a + (l.portions || 0), 0)} soldOutAt=${s.day?.truckSoldOutAt}` : 'no-state';
  });
  console.log(`   state: ${info2}`);
  await shot('389f-almost-enough');
} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'f-shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
