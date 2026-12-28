// ORDER 412 Punkt 5 (Anders 2026-12-28) — snurrets fyra bilder via spelarflödet.
//
// Del 9:s skript använde dev-hooks __nxOpenPractice + __nxOpenJordglob. Anders
// vill att skriptet går spelarens egen väg i stället:
//   Måltidens hus → Stensöta → Öva → Snurra jordgloben.
//
// Vi klickar menu-rail-hus → md1-practice-stensota → practice-open-jordglob →
// jordglob-spin-btn, och tar en bild av varje fas (snurr, inbromsning,
// världsdel, land) med wall-clock-tajming som matchar JORDGLOB_SPIN i
// balance.ts.

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order412/snurr-spelarflode');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const URL_BASE = `http://localhost:${PORT}/#playtest=1&business=foodtrucken`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

// Tiderna matchar JORDGLOB_SPIN i balance.ts.
const T = {
  spinMs: 2200,
  decelMs: 3800,
  continentZoomMs: 1500,
  continentShowMs: 1800,
  countryZoomMs: 2000,
  countryNameDelayMs: 1200
};

// Varje bild tas vid en given tid efter spin-click.
const SHOT_TIMES = {
  snurret:       Math.round(T.spinMs * 0.7),                                                       // 1540 ms — mitt i spinning
  inbromsningen: T.spinMs + Math.round(T.decelMs * 0.6),                                          // 4480 ms — majoriteten av inbromsningen
  varldsdelen:   T.spinMs + T.decelMs + T.continentZoomMs + Math.round(T.continentShowMs * 0.5),  // 8400 ms — mitt i continent-show
  landet:        T.spinMs + T.decelMs + T.continentZoomMs + T.continentShowMs + Math.round(T.countryZoomMs * 0.85) // 11000 ms — nära slutet av country-zoomen
};

async function dismissOpeningAndRules(page) {
  for (let i = 0; i < 20; i++) {
    const o = page.locator('[data-testid="opening"]');
    if (await o.count() === 0) break;
    await page.keyboard.press('Escape');
    await delay(300);
  }
  try {
    const rulesClose = page.locator('[data-testid="rules-close"]');
    await rulesClose.waitFor({ state: 'visible', timeout: 4000 });
    await rulesClose.click({ force: true });
    await delay(400);
  } catch {}
  // Prep-overlayn visas när kvällen startar; stäng den om den är framme.
  try {
    const prepClose = page.locator('[data-testid="prep-close"]');
    await prepClose.waitFor({ state: 'visible', timeout: 1500 });
    await prepClose.click({ force: true });
    await delay(400);
  } catch {}
}

async function runOne(vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  const steps = [];
  function step(key, label, ok, detail) {
    steps.push({ key, label, ok, detail: detail ?? null });
    console.log(`  ${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
  }
  try {
    console.log(`\n=== ${vp.name} ===`);
    await page.goto(URL_BASE, { waitUntil: 'networkidle' });
    await delay(3500);
    step('load', 'Startsidan laddad', true);

    await dismissOpeningAndRules(page);

    // 1) Klicka vänstermenyns "Måltidens hus"-knapp.
    const husBtn = page.locator('[data-testid="menu-rail-hus"]').first();
    await husBtn.waitFor({ state: 'attached', timeout: 20000 });
    await husBtn.click({ force: true });
    await delay(1000);
    const houseOpen = await page.locator('[data-testid="maltidens-hus"],[data-testid="house-intro"]').count();
    step('house-open', `Måltidens hus öppnad: ${houseOpen >= 1}`, houseOpen >= 1);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-step1-hus.png`) });
    step('step1-shot', `${vp.name}-step1-hus.png sparad`, true);

    // 1b) Om intro-vyn ("Tre sätt att kunna") visas, klicka "Till paviljongerna".
    const introContinue = page.locator('[data-testid="house-intro-continue"]').first();
    if (await introContinue.count() > 0) {
      await introContinue.click({ force: true });
      await delay(700);
      step('house-intro-continue', 'Klickade "Till paviljongerna"', true);
    }

    // 2) Klicka Öva för Stensöta.
    const ovaStensota = page.locator('[data-testid="md1-practice-stensota"]').first();
    await ovaStensota.waitFor({ state: 'visible', timeout: 6000 });
    await ovaStensota.click({ force: true });
    await delay(800);
    const practiceOpen = await page.locator('[data-testid="practice-room"][data-pavilion="stensota"]').count();
    step('practice-open', `Stensötas övningsrum öppnat: ${practiceOpen === 1}`, practiceOpen === 1);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-step2-ova.png`) });
    step('step2-shot', `${vp.name}-step2-ova.png sparad`, true);

    // 3) Klicka "Snurra jordgloben".
    const openGlob = page.locator('[data-testid="practice-open-jordglob"]').first();
    await openGlob.waitFor({ state: 'visible', timeout: 6000 });
    await openGlob.click({ force: true });
    await delay(1200);
    const globOpen = await page.locator('[data-testid="jordglob"]').count();
    step('glob-open', `Jordgloben öppnad: ${globOpen >= 1}`, globOpen >= 1);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-step3-globen.png`) });
    step('step3-shot', `${vp.name}-step3-globen.png sparad`, true);

    // Vänta tills spin-knappen är redo.
    const spinBtn = page.locator('[data-testid="jordglob-spin-btn"]').first();
    await spinBtn.waitFor({ state: 'visible', timeout: 6000 });
    await delay(800);

    // 4) Klicka spin och ta de fyra fas-bilderna. Tajmingen är deterministisk
    // (sekvensen är setTimeout-driven ur JORDGLOB_SPIN); playwright-screenshot
    // är dyr (ett par sekunder på headless-dev-server), så vi läser fasen FÖRE
    // screenshot så värdet reflekterar vad bilden faktiskt visar.
    async function shootAt(atMs, filename, labelName) {
      const elapsed = Date.now() - t0;
      if (atMs > elapsed) await delay(atMs - elapsed);
      const phase = await page.evaluate(() => document.body?.dataset?.jgPhase ?? '');
      const t1 = Date.now();
      await page.screenshot({ path: resolve(OUT, filename) });
      step(`shot-${labelName}`, `${filename} @ ${t1 - t0} ms, phase=${phase}`, true);
    }

    const t0 = Date.now();
    await spinBtn.click({ force: true });
    step('spin-click', 'Klickade "Tryck för att snurra"', true);

    // Fas-tider enligt JORDGLOB_SPIN:
    //   spinning:     0 → 2200
    //   decelerating: 2200 → 6000
    //   continent:    6000 → 9300 (zoom 1500 + show 1800)
    //   country:      9300 → 11300
    // Vi siktar på mittersta ögonblicket i varje fas för tydliga bilder.
    await shootAt(1100,  `${vp.name}-faser-A-snurret.png`,       'snurret');       // mitt i spinning
    await shootAt(4100,  `${vp.name}-faser-B-inbromsningen.png`, 'inbromsningen'); // mitt i decelerating
    await shootAt(7500,  `${vp.name}-faser-C-varldsdelen.png`,   'varldsdelen');   // mitt i continent (efter zoom)
    await shootAt(10300, `${vp.name}-faser-D-landet.png`,        'landet');        // mitt i country

    return { viewport: vp.name, ok: steps.every((s) => s.ok), steps, shotTimes: SHOT_TIMES };
  } catch (e) {
    step('crash', `Fel: ${e.message.slice(0, 180)}`, false);
    try { await page.screenshot({ path: resolve(OUT, `${vp.name}-crash.png`) }); } catch {}
    return { viewport: vp.name, ok: false, steps, error: e.message };
  } finally {
    await ctx.close();
  }
}

const results = [];
for (const vp of VIEWPORTS) results.push(await runOne(vp));

const allOk = results.every((r) => r.ok);
writeFileSync(resolve(OUT, 'spin-player-shots.json'), JSON.stringify({
  definition: 'Snurret via spelarflödet (Måltidens hus → Stensöta → Öva → Snurra jordgloben); ingen hook.',
  shotTimes: SHOT_TIMES,
  results
}, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} viewports passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
