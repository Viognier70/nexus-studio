// ORDER 387 (Anders 2026-12-14) — skärmbilder av D14b-flödena (medalj, namn,
// hjulet redan i D15 C4, förbered kvällen) bredvid Designs kontrollbilder.
// Playwright headless:false Chrome mot port 5180. 1280x720 och 1024x600 per bild.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order387');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--window-size=1280,720']
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  try { localStorage.setItem('nexus.lang', 'sv'); localStorage.removeItem('nexus.openingSeen'); } catch {}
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
  await delay(800);
}

async function clearAll() {
  await page.evaluate(() => {
    const w = window;
    if (w.__nxShowMedal) w.__nxShowMedal(null);
    if (w.__nxShowNamn) w.__nxShowNamn(false);
    if (w.__nxShowPrep) w.__nxShowPrep(null);
    if (w.__nxShowWheel) w.__nxShowWheel(false);
  });
  await delay(300);
}

try {
  await setup();

  // 1280x720
  for (const size of [{ w: 1280, h: 720, suf: '1280x720' }, { w: 1024, h: 600, suf: '1024x600' }]) {
    await page.setViewportSize({ width: size.w, height: size.h });
    await delay(400);

    // 01–03: Medaljsidan, 6/7/8 rätt
    for (const score of [6, 7, 8]) {
      console.log(`\n== Medaljsidan ${score}/8 (${size.suf}) ==`);
      await clearAll();
      await page.evaluate((s) => { const w = window; if (w.__nxShowMedal) w.__nxShowMedal(s); }, score);
      await delay(800);
      await shot(`${['01', '02', '03'][score - 6]}-medalj-${score}-ratt-${size.suf}`);
    }

    // 04–06: Hjulet i tre lägen (via WheelOfCuisine choices=1/2/3).
    // D15 C4-hjulet är redan byggt i ORDER 386; här visas det via __nxShowWheel
    // + __nxWheelChoices som styr "Hjulet avgör" / "Snurra igen eller välj mellan två"
    // / "Välj fritt".
    for (const [num, mode, choices] of [['04', 'avgor', 1], ['05', 'tva', 2], ['06', 'fritt', 3]]) {
      console.log(`\n== Hjulet ${mode} (${size.suf}) ==`);
      await clearAll();
      await page.evaluate((c) => { const w = window; if (w.__nxWheelChoices) w.__nxWheelChoices(c); if (w.__nxShowWheel) w.__nxShowWheel(true); }, choices);
      await delay(800);
      await shot(`${num}-hjulet-${mode}-${size.suf}`);
    }

    // 07: Namnsidan
    console.log(`\n== Namnsidan (${size.suf}) ==`);
    await clearAll();
    await page.evaluate(() => { const w = window; if (w.__nxShowNamn) w.__nxShowNamn(true); });
    await delay(500);
    // React-controlled input: skriv in via Playwright-API som triggar riktiga keystrokes.
    try {
      const input = await page.$('[data-testid="namn-input"]');
      if (input) { await input.click({ clickCount: 3 }); await input.type('Grillstugan'); }
    } catch {}
    await delay(400);
    await shot(`07-namnsidan-${size.suf}`);

    // 08–12: Förbered kvällen, fem flikar
    const tabs = [['08', 'lagret', 'lager'], ['09', 'inkop', 'inkop'], ['10', 'priset', 'pris'], ['11', 'meny-och-satsningar', 'meny'], ['12', 'platsen', 'plats']];
    for (const [num, label, tabKey] of tabs) {
      console.log(`\n== Förbered ${label} (${size.suf}) ==`);
      await clearAll();
      await page.evaluate((t) => { const w = window; if (w.__nxShowPrep) w.__nxShowPrep(t); }, tabKey);
      await delay(800);
      await shot(`${num}-forbered-${label}-${size.suf}`);
    }
  }
} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
