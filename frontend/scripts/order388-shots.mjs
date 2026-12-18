// ORDER 396 Del 4 (Anders 2026-12-18) — skärmbilder för 388A-F.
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

  // 388D: Genvägens sida — spelaren väljer utan medalj.
  // Simplest: just load intro with no exam passed; GenvagsSida won't show
  // automatically. Flagged — needs manual sim state. Skip for now and use
  // D14c kontrollbild as reference.

  // 388B: platsval + kapital-rader + låsta siluetter — via prep-overlay plats-flik.
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(3000);
  await page.evaluate(() => { const w = window; if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan'); });
  await delay(800);
  await page.evaluate(() => { const w = window; if (w.__nxShowPrep) w.__nxShowPrep('plats'); });
  await delay(900);
  await shot('388B-platsvalet-med-silhuetter');

  // 388F: målraden med stegets pris.
  await page.keyboard.press('Escape'); await delay(200); await page.keyboard.press('Escape'); await delay(200);
  await shot('388F-malraden-med-steget');

  // 388C: bokslutet med platsens bidrag-rad.
  // Kan inte triggas från en fresh state; flagga som senare.

  await ctx.close();
}

try {
  await captureAll({ width: 1280, height: 720 }, OUT_1280);
  await captureAll({ width: 1024, height: 600 }, OUT_1024);
} finally {
  await browser.close();
}
