// ORDER 386 (Anders 2026-12-14) — C2 kartan + C4 lyckohjulet.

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
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--window-size=1440,900']
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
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
  // C2 — tecknad karta i stor form
  console.log('\n== C2 Kartan (tecknad SVG) ==');
  await setup();
  await page.getByTestId('menu-rail-karta').click({ timeout: 5000 }).catch(() => {});
  await delay(1200);
  await shot('c2v2-kartan-svg');

  // Sedan 1024x600
  console.log('\n== C2 Kartan 1024x600 ==');
  await closeOverlays();
  await page.setViewportSize({ width: 1024, height: 600 });
  await delay(600);
  await page.getByTestId('menu-rail-karta').click({ timeout: 5000 }).catch(() => {});
  await delay(1000);
  await shot('c2v2-kartan-1024x600');
  await page.setViewportSize({ width: 1440, height: 900 });
  await delay(400);

  // C4 — lyckohjulet via dev-hook __nxShowWheel.
  console.log('\n== C4 Lyckohjulet ==');
  await closeOverlays();
  await page.evaluate(() => { const w = window; if (w.__nxShowWheel) w.__nxShowWheel(true); });
  await delay(500);
  const seen = await page.getByTestId('wheel-of-cuisine').isVisible().catch(() => false);
  if (seen) {
    await delay(4000); // vänta på landningsanimationen
    await shot('c4-lyckohjulet');
  } else {
    await shot('c4-lyckohjulet-notfound');
  }

} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'c2c4-shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
