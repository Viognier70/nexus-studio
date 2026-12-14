// ORDER 386 v12 (Anders 2026-12-14) — nya bilder på v12-ändringarna:
// Sälj-knappen conditional, verksamhetskorten med bild, referenserna uppdaterade.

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
  for (const id of ['forms-close', 'byn-close', 'road-map-close', 'about-back', 'cards-close']) {
    try { const b = await page.getByTestId(id).first(); if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 1000 }); await delay(200); } } catch {}
  }
}

try {
  // v12-01 — verksamhetskorten
  console.log('\n== v12-01 Verksamhetskorten ==');
  await setup();
  await page.evaluate(() => { const w = window; if (w.__nxOpenCards) w.__nxOpenCards(true); });
  await delay(1000);
  await shot('v12-01-business-cards');

  // v12-02 — Målraden med Kvar-raden
  console.log('\n== v12-02 Målraden med Kvar ==');
  await closeOverlays();
  await delay(500);
  await shot('v12-02-goal-row-with-left');

  // v12-03 — Om kunskapsgrunden (nya referenser)
  console.log('\n== v12-03 Om kunskapsgrunden (nya referenser) ==');
  await closeOverlays();
  await page.evaluate(() => { const w = window; if (w.__nxOpenForms) w.__nxOpenForms(true); });
  await delay(600);
  await page.getByTestId('forms-open-about').click({ timeout: 5000 }).catch(() => {});
  await delay(1000);
  await shot('v12-03-about-references');

} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'v12-shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
