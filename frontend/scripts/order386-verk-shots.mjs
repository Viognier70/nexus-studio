// ORDER 386 forts. (Anders 2026-12-14) — Din verksamhet-panel med flikar.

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
  // 01 — Din verksamhet-panelen med Värde-fliken (default)
  console.log('\n== 01 Din verksamhet · Värde ==');
  await setup();
  await page.evaluate(() => { const w = window; if (w.__nxOpenVerk) w.__nxOpenVerk(true); });
  await delay(1000);
  await shot('verk-01-value-tab');

  // 02 — Laget-fliken
  console.log('\n== 02 Din verksamhet · Laget ==');
  await page.getByTestId('verk-tab-team').click({ timeout: 5000 }).catch(() => {});
  await delay(500);
  await shot('verk-02-team-tab');

  // 03 — Testa klick på målraden från huvudvyn
  console.log('\n== 03 Klick på målraden ==');
  await closeOverlays();
  await delay(600);
  await page.getByTestId('goal-row-btn').click({ timeout: 5000 }).catch((e) => console.warn('click fail:', e.message));
  await delay(800);
  await shot('verk-03-opened-via-goal-row');

} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'verk-shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
