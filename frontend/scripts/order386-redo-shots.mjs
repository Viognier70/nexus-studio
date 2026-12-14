// ORDER 386 forts. (Anders 2026-12-14) — nya skärmbilder på Designs form.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order386');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--window-size=1280,720']
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  try { localStorage.setItem('nexus.lang', 'sv'); localStorage.removeItem('nexus.openingSeen'); } catch { }
});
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
  // C2 kartan i 1280x720 (Designs storlek)
  console.log('\n== C2 Kartan 1280x720 ==');
  await setup();
  await page.getByTestId('menu-rail-karta').click({ timeout: 5000 }).catch(() => {});
  await delay(1200);
  await shot('v3-c2-kartan-1280x720');

  // C2 kartan i 1024x600
  console.log('\n== C2 Kartan 1024x600 ==');
  await closeOverlays();
  await page.setViewportSize({ width: 1024, height: 600 });
  await delay(600);
  await page.getByTestId('menu-rail-karta').click({ timeout: 5000 }).catch(() => {});
  await delay(1000);
  await shot('v3-c2-kartan-1024x600');

  // Tillbaka till 1280x720
  await page.setViewportSize({ width: 1280, height: 720 });
  await delay(400);

  // C3 Din verksamhet · Värde-fliken
  console.log('\n== C3 Din verksamhet · Värde ==');
  await closeOverlays();
  await page.evaluate(() => { const w = window; if (w.__nxOpenVerk) w.__nxOpenVerk(true); });
  await delay(1000);
  await shot('v3-c3-verk-value-tab');

  // C3 i 1024x600
  console.log('\n== C3 Din verksamhet 1024x600 ==');
  await closeOverlays();
  await page.setViewportSize({ width: 1024, height: 600 });
  await delay(400);
  await page.evaluate(() => { const w = window; if (w.__nxOpenVerk) w.__nxOpenVerk(true); });
  await delay(1000);
  await shot('v3-c3-verk-1024x600');
  await page.setViewportSize({ width: 1280, height: 720 });
  await delay(400);

  // C4 Lyckohjulet 1 (decide)
  console.log('\n== C4 Hjulet avgör (choices=1) ==');
  await closeOverlays();
  await page.evaluate(() => { const w = window; if (w.__nxShowWheel) w.__nxShowWheel(true); });
  await delay(1500);
  await shot('v3-c4-hjulet-avgor');

} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'redo-shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
