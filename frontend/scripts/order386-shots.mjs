// ORDER 386 (Anders 2026-12-14) — D15-skärmbilder. Mot port 5180 strictPort.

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
  const p = resolve(OUT, `${name}.png`);
  try {
    await page.screenshot({ path: p, fullPage: false, timeout: 15000 });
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
  // Flera close-buttons har egen testid
  for (const id of ['forms-close', 'byn-close', 'road-map-close', 'about-back']) {
    try { const b = await page.getByTestId(id).first(); if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 1000 }); await delay(200); } } catch {}
  }
}

async function clickTestId(id) {
  try { await page.getByTestId(id).first().click({ timeout: 5000 }); return true; } catch { return false; }
}

try {
  // C1 menyraden
  console.log('\n== C1 Menyraden ==');
  await setup();
  await shot('c1-menyraden');

  // C2 kartan
  console.log('\n== C2 Kartan (via menyraden) ==');
  await closeOverlays();
  await clickTestId('menu-rail-karta');
  await delay(800);
  await shot('c2-kartan');

  // C6 Byn i kväll
  console.log('\n== C6 Byn i kväll ==');
  await closeOverlays();
  await clickTestId('menu-rail-byn');
  await delay(800);
  await shot('c6-byn-i-kvall');

  // C7 Kunskapsformerna — använd dev-hook __nxOpenForms
  console.log('\n== C7 Kunskapsformerna (tre kort) ==');
  await closeOverlays();
  await page.evaluate(() => { const w = window; if (w.__nxOpenForms) w.__nxOpenForms(true); });
  await delay(800);
  await shot('c7-kunskapsformerna');

  // C7b Om kunskapsgrunden — klicka "Om spelets kunskapsgrund"
  console.log('\n== C7b Om kunskapsgrunden ==');
  await clickTestId('forms-open-about');
  await delay(800);
  await shot('c7b-om-kunskapsgrunden');

  // C3 Bankens tre val — öppna banken, blocket visas när canChange=true (söndag)
  console.log('\n== C3 Bankens tre val + målraden ==');
  await closeOverlays();
  // Hoppa till söndag så canChange blir true och de tre knapparna ritas.
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) {
      // Söndag = dayNumber % 7 === 0. Dag 7 passar.
      // Vi forcerar genom close_day sex gånger — dagen advancerar.
      for (let i = 0; i < 6; i++) w.__nxSimDispatch({ type: 'CLOSE_DAY' });
    }
  });
  await delay(800);
  await clickTestId('open-bank');
  await delay(1500);
  await shot('c3-bank-tre-val');

  // C8 Kvällens prov — kräver service igång med decisive incident.
  // Vi tar en bild av det state som finns — band syns på kort när decisive.
  console.log('\n== C8 Kvällens prov (placeholder) ==');
  await closeOverlays();
  await shot('c8-kvallens-prov-placeholder');

} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
