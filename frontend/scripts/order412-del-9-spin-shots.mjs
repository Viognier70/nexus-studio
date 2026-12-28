// ORDER 412 Del 9 (Anders 2026-12-28) — snurrets fyra bilder, nu med
// klock-tajming i stället för phase-hook.
//
// Del 2:s skript pollade `document.body.dataset.jgPhase` var 60 ms men faserna
// `continent` och `country` glider förbi snabbare än så och missades. Vi vet
// faserna och tiderna ur `JORDGLOB_SPIN` i balance.ts, så wall-clock-tajming
// (klickar spin vid t=0, tar shot vid förutbestämda tider) är deterministisk.

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order412/snurr-v2');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const URL_BASE = `http://localhost:${PORT}/#playtest=1&business=foodtrucken`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

// Tiderna matchar JORDGLOB_SPIN i balance.ts (hålls i synk via rapport).
const T = {
  spinMs: 2200,
  decelMs: 3800,
  continentZoomMs: 1500,
  continentShowMs: 1800,
  countryZoomMs: 2000,
  countryNameDelayMs: 1200
};

// När vi tar varje bild, från t=0 (spin-click).
const SHOT_TIMES = {
  snurret:       Math.round(T.spinMs * 0.7),                              // 1540 ms — halvvägs genom snurret, globen snurrar fort
  inbromsningen: T.spinMs + Math.round(T.decelMs * 0.6),                  // 4480 ms — majoriteten av inbromsningen passerad
  varldsdelen:   T.spinMs + T.decelMs + T.continentZoomMs + Math.round(T.continentShowMs * 0.5), // 8400 ms — mitt i continent-show
  landet:        T.spinMs + T.decelMs + T.continentZoomMs + T.continentShowMs + Math.round(T.countryZoomMs * 0.85) // 11000 ms — nära slutet av country-zoomen
};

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
    try {
      const prepOverlay = page.locator('[data-testid="prep-overlay"]');
      await prepOverlay.waitFor({ state: 'attached', timeout: 3000 });
      await page.keyboard.press('Escape');
      await delay(400);
    } catch {}

    const opened = await page.evaluate(() => {
      const w = /** @type {any} */ (window);
      if (typeof w.__nxOpenPractice === 'function') { w.__nxOpenPractice('stensota'); }
      if (typeof w.__nxOpenJordglob === 'function') { w.__nxOpenJordglob(true); return 'hook'; }
      return 'none';
    });
    step('open', `Öppnade jordgloben: ${opened}`, opened === 'hook');
    await delay(2000);

    const spinBtn = page.locator('[data-testid="jordglob-spin-btn"]');
    // Playwright:s auto-wait på click() räcker — globen hinner rendera klart.
    await delay(2000);

    const takeAt = async (shotName, atMs, filename) => {
      const elapsed = Date.now() - t0;
      if (atMs > elapsed) await delay(atMs - elapsed);
      await page.screenshot({ path: resolve(OUT, filename) });
      // Läs ut aktuell fas (från dataset) för att dokumentera, inte driva.
      const phase = await page.evaluate(() => document.body?.dataset?.jgPhase ?? 'idle');
      step(`shot-${shotName}`, `${filename} @ ${atMs} ms, phase=${phase}`, true);
    };

    const t0 = Date.now();
    await spinBtn.click();
    step('spin-click', 'Klickade "Tryck för att snurra"', true);

    await takeAt('snurret',       SHOT_TIMES.snurret,       `${vp.name}-G02a-snurret.png`);
    await takeAt('inbromsningen', SHOT_TIMES.inbromsningen, `${vp.name}-G02b-inbromsningen.png`);
    await takeAt('varldsdelen',   SHOT_TIMES.varldsdelen,   `${vp.name}-G02c-varldsdelen.png`);
    await takeAt('landet',        SHOT_TIMES.landet,        `${vp.name}-G02d-landet.png`);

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
writeFileSync(resolve(OUT, 'del-9-spin-shots.json'), JSON.stringify({ definition: 'Snurrets fyra steg, wall-clock-tajmade utan att polla phase.', shotTimes: SHOT_TIMES, results }, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} viewports passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
