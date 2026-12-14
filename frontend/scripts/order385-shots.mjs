// ORDER 385 (Anders 2026-12-14) — skärmbilder för D14a-delarna som är inkopplade.
// Mot port 5180 i synlig Chrome.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order385');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--enable-webgl', '--enable-gpu', '--use-gl=angle', '--window-size=1440,900']
}).catch(() => chromium.launch({ headless: false, channel: 'chrome', args: ['--window-size=1440,900'] }));
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => {
  try { localStorage.setItem('nexus.lang', 'sv'); localStorage.removeItem('nexus.openingSeen'); } catch { }
});
const page = await ctx.newPage();
const report = { startedAt: new Date().toISOString(), shots: [] };

async function shot(name) {
  const p = resolve(OUT, `${name}.png`);
  try {
    await page.screenshot({ path: p, fullPage: false, timeout: 15000, animations: 'disabled' });
    report.shots.push({ name, ok: true });
    console.log(`  ✓ ${name}.png`);
  } catch (e) {
    report.shots.push({ name, ok: false });
    console.warn(`  ✗ ${name}: ${e.message?.slice(0, 120)}`);
  }
}

async function setup() {
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(2500);
  await page.evaluate(() => { const w = window; if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan'); });
  await delay(1000);
}

async function closeOverlays() {
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape').catch(() => { }); await delay(150); }
}

try {
  // 01 — Målraden (GoalRow) på morgonen vid foodtruck
  console.log('\n== 01 GoalRow foodtruck ==');
  await setup();
  const goalText = await page.getByTestId('goal-row').textContent().catch(() => null);
  console.log('  goal-row:', goalText);
  await shot('01-goal-row-foodtruck');

  // 02 — Kartan över vägen öppen
  console.log('\n== 02 RoadMap öppen ==');
  await closeOverlays();
  await page.getByTestId('road-map-button').click({ timeout: 5000 }).catch((e) => console.warn('knapp fail', e.message));
  await delay(800);
  await shot('02-road-map');

  // 03 — Kartan vid ny spelare (ingen verksamhet)
  console.log('\n== 03 RoadMap vid startsida ==');
  await closeOverlays();
  await page.evaluate(() => { try { localStorage.clear(); } catch { } });
  await page.goto(URL_BASE);
  await delay(2500);
  await shot('03-start-page');

} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
