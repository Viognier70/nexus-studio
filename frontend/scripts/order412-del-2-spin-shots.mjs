// ORDER 412 Del 2 (Anders 2026-12-27) — snurrets fyra steg: snurr, inbromsning,
// världsdel, land. Varje steg fångas i både 1280×720 och 1200×650 bredvid
// Designs G02a–G02d.
//
// Testet använder dev-server (port 5173) eftersom __nxOpenJordglob bara
// finns i DEV-läge.

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order412/snurr');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const URL_BASE = `http://localhost:${PORT}/#playtest=1&business=foodtrucken`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

// Tiderna matchar JORDGLOB_SPIN i balance.ts. Hålls i synk via rapport.
const TIMING = {
  spinMs: 2200,
  decelMs: 3800,
  continentZoomMs: 1500,
  continentShowMs: 1800,
  countryZoomMs: 2000,
  countryNameDelayMs: 1200
};
const T_SPIN_MID = TIMING.spinMs / 2;          // ~800 ms efter klick
const T_DECEL_MID = TIMING.spinMs + TIMING.decelMs / 2; // ~3350 ms
const T_CONTINENT = TIMING.spinMs + TIMING.decelMs + TIMING.continentZoomMs + 300; // ~6600 ms (efter zoom, under continentShow)
const T_COUNTRY = TIMING.spinMs + TIMING.decelMs + TIMING.continentZoomMs + TIMING.continentShowMs + TIMING.countryZoomMs - 200; // nära slutet av country-zoom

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

    // Skippa opening + rules.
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

    // Öppna jordgloben.
    const opened = await page.evaluate(() => {
      const w = /** @type {any} */ (window);
      if (typeof w.__nxOpenPractice === 'function') { w.__nxOpenPractice('stensota'); }
      if (typeof w.__nxOpenJordglob === 'function') { w.__nxOpenJordglob(true); return 'hook'; }
      return 'none';
    });
    step('open', `Öppnade jordgloben: ${opened}`, opened === 'hook');
    await delay(2000);

    // Starta snurret.
    const spinBtn = page.locator('[data-testid="jordglob-spin-btn"]');
    const t0 = Date.now();
    await spinBtn.click();
    step('spin-click', 'Klickade "Tryck för att snurra"', true);

    const readPhase = async () => await page.evaluate(() => ({
      phase: document.body?.dataset?.jgPhase,
      mode: document.body?.dataset?.jgMode,
      lit: document.body?.dataset?.jgLit,
      landed: document.body?.dataset?.jgLanded
    }));

    // Fasdrivet: ta shot när den specifika fasen (body.dataset.jgPhase) är aktiv.
    const takeShotOnPhase = async (expectedPhase, filename, dwellMs = 0, maxWaitMs = 20000) => {
      // Polla tills phase matchar.
      const start = Date.now();
      let seen = null;
      while (Date.now() - start < maxWaitMs) {
        const s = await readPhase();
        if (s.phase === expectedPhase) { seen = s; break; }
        await delay(60);
      }
      if (!seen) {
        const s = await readPhase();
        step(`shot-${expectedPhase}-fail`, `Inte i fas ${expectedPhase}; nuvarande ${s.phase}`, false);
        await page.screenshot({ path: resolve(OUT, filename) });
        return s;
      }
      // Dvälj i fasen för lite rörelse innan shot.
      if (dwellMs > 0) await delay(dwellMs);
      const sFinal = await readPhase();
      await page.screenshot({ path: resolve(OUT, filename) });
      return sFinal;
    };

    const s1 = await takeShotOnPhase('spinning', `${vp.name}-G02a-snurret.png`, TIMING.spinMs / 3);
    step('shot-spin', `Steg 1 (snurret) phase=${s1.phase} mode=${s1.mode}`, s1.phase === 'spinning');

    const s2 = await takeShotOnPhase('decelerating', `${vp.name}-G02b-inbromsningen.png`, TIMING.decelMs / 2);
    step('shot-decel', `Steg 2 (inbromsningen) phase=${s2.phase} mode=${s2.mode}`, s2.phase === 'decelerating');

    const s3 = await takeShotOnPhase('continent', `${vp.name}-G02c-varldsdelen.png`, TIMING.continentZoomMs + 300);
    step('shot-continent', `Steg 3 (världsdelen) phase=${s3.phase} mode=${s3.mode} lit=${s3.lit}`, s3.phase === 'continent');

    const s4 = await takeShotOnPhase('country', `${vp.name}-G02d-landet.png`, TIMING.countryZoomMs / 2);
    step('shot-country', `Steg 4 (landet) phase=${s4.phase} mode=${s4.mode} lit=${s4.lit}`, s4.phase === 'country');

    // Vänta tills auto-pick fyller zoom-vyn.
    await delay(TIMING.countryZoomMs + TIMING.countryNameDelayMs + 500);
    const sFinal = await readPhase();
    const zoomOpen = await page.locator('[data-testid="jordglob-zoom"]').count();
    step('auto-zoom', `Övergång till G03a: phase=${sFinal.phase} mode=${sFinal.mode} zoom-svg=${zoomOpen > 0 ? 'ja' : 'nej'}`, zoomOpen > 0);

    return { viewport: vp.name, ok: steps.every((s) => s.ok), steps };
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
writeFileSync(resolve(OUT, 'del-2-spin-shots.json'), JSON.stringify(results, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} viewports passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
