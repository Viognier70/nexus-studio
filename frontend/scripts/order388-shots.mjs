// ORDER 398 Del 4 (Anders 2026-12-18) — skärmbilder för 388A-F.
// Skriver till reports/order388/{1280x720,1024x600}/.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT_1280 = resolve(FRONTEND, 'reports/order388/1280x720');
const OUT_1024 = resolve(FRONTEND, 'reports/order388/1024x600');
mkdirSync(OUT_1280, { recursive: true });
mkdirSync(OUT_1024, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });

async function captureAll(viewport, outDir) {
  const ctx = await browser.newContext({ viewport });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('nexus.lang', 'sv'); localStorage.removeItem('nexus.openingSeen'); } catch {}
  });
  const page = await ctx.newPage();
  async function shot(name) {
    const p = resolve(outDir, `${name}.png`);
    try {
      await page.screenshot({ path: p, fullPage: false, timeout: 15000 });
      console.log(`  ✓ ${viewport.width}×${viewport.height} ${name}.png`);
    } catch (e) {
      console.warn(`  ✗ ${name}: ${e.message?.slice(0, 120)}`);
    }
  }
  async function closeOverlays() {
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape').catch(() => {}); await delay(120); }
    try { await page.evaluate(() => { const w = window; if (w.__nxShowPrep) w.__nxShowPrep(null); }); } catch {}
  }

  // === KUNSKAPSVÄGEN (default: stensota brons) ===
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(3000);
  await page.evaluate(() => { const w = window; if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan'); });
  await delay(800);

  // 388F: målraden.
  await shot('388F-malraden-med-steget');

  // 388B: platsvalet i ForberedKvallen plats-flik.
  await page.evaluate(() => { const w = window; if (w.__nxShowPrep) w.__nxShowPrep('plats'); });
  await delay(900);
  await shot('388B-platsvalet-med-silhuetter');
  await closeOverlays();

  // 388D: Genvägens sida — tookShortcut=true + ingen cuisine triggar WheelGate → GenvagsSida.
  // ORDER 399 Del 4 §2 — business=foodtruck URL-overriden sätter cuisine och
  // tar genvag-ack automatiskt; rensa dem här så sidan återuppstår.
  // Denna tas FÖRE 388A/C för att undvika att WebGL-kontexten tappas av
  // RESET_TO_EXAM-skenens remount.
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(5000);
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSetSim && w.__nxSimState) {
      const s = w.__nxSimState;
      w.__nxSetSim({
        ...s,
        economy: { ...s.economy, foodtruckCuisine: null, tookShortcut: true, genvagAcknowledged: false }
      });
    }
  });
  await delay(1500);
  await shot('388D-genvagens-sida');
  await closeOverlays();

  // 388A: Bankens besked — needMedal. ORDER 399 Del 4 §2: använd RESET_TO_EXAM
  // (ORDER 396 Del 4) som rullar tillbaka foodtruck-öppningen. economy.business-
  // Class=null → progression.bankState='needMedal' → BankBeskedPanel visar
  // behövet-medalj-meddelandet. Top-level state.businessClass hålls kvar så
  // PlayerBusiness/RestaurantScene inte kraschar på hasSeats.
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(5000);
  await page.evaluate(() => {
    const w = window;
    const d = w.__nxSimDispatch;
    if (d) d({ type: 'RESET_TO_EXAM' });
  });
  await delay(1500);
  await shot('388A-banken-needmedal');
  await closeOverlays();

  // 388C: bokslutet med platsens kapital-rad. Seed eveningResults + rulla
  // till söndag morgon (bokslutsvy).
  // ORDER 399 Del 4 §2 — använd DEV_SEED_EVENING_RESULTS (ORDER 390 k5 §5).
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(5000);
  await page.evaluate(() => {
    const w = window;
    const d = w.__nxSimDispatch;
    if (d) d({ type: 'DEV_SEED_EVENING_RESULTS', results: [
      { dayNumber: 1, revenueSek: 3800, costsSek: 2300, resultSek: 1500, seated: 42, walked: 0, staleBreadServed: 0, period: 'evening' },
      { dayNumber: 2, revenueSek: 4100, costsSek: 2500, resultSek: 1600, seated: 45, walked: 2, staleBreadServed: 4, period: 'evening' },
      { dayNumber: 3, revenueSek: 3200, costsSek: 2100, resultSek: 1100, seated: 36, walked: 0, staleBreadServed: 0, period: 'evening' }
    ] });
  });
  await delay(1500);
  await shot('388C-bokslutet-kapitalrad');

  await ctx.close();
}

try {
  await captureAll({ width: 1280, height: 720 }, OUT_1280);
  await captureAll({ width: 1024, height: 600 }, OUT_1024);
} finally {
  await browser.close();
}
