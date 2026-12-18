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

  // 388A: Bankens besked — mounta via sim-state (ingen URL-trigger).
  // Kräver bankState !== 'operational'. Default urlParam ger foodtrucken
  // operational direkt. Vi bygger en snapshot utan verksamhet.
  await page.goto(`${URL_BASE}/#playtest=1`);
  await delay(2500);
  await shot('388A-banken-needmedal');
  await closeOverlays();

  // 388D: Genvägens sida — tookShortcut ger WheelGate som renderar GenvagsSida.
  // Vi har ingen URL-param; använd dev-hook om tillgängligt.
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(2500);
  await page.evaluate(() => {
    const w = window;
    if (w.__nxForceGenvag) w.__nxForceGenvag();
  });
  await delay(800);
  await shot('388D-genvagens-sida');

  // 388C: bokslutet med platsens kapital-rad. Kräver sim-progression — flagga.
  // Tar en bild av bokslutet från dag 1 (om tillgängligt) eller flagga.
  await shot('388C-bokslutet-kapitalrad-placeholder');

  await ctx.close();
}

try {
  await captureAll({ width: 1280, height: 720 }, OUT_1280);
  await captureAll({ width: 1024, height: 600 }, OUT_1024);
} finally {
  await browser.close();
}
