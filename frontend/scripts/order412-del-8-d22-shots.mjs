// ORDER 412 Del 8 (Anders 2026-12-27, D22) — Kartan "Vägen mot stjärnan" v2.
// Tar skärmbilder av kartans fyra lägen (fore, foodtruck, vinbar, bistro)
// i både 1280×720 och 1200×650 bredvid Designs kontrollbilder. Verifierar
// att vinbaren inte visar 84 180 kr (ska vara 30 000 kr) och att "Till
// dagens val"-knappen inte syns bakom kartan.

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order412/karta-d22');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

// De fyra lägena från briefen. "business=foodtrucken" ger simulation en
// foodtruck som default-steg; d22state-overriden styr själva vyn.
const STATES = [
  { id: 'fore',      file: '01-fore-provet' },
  { id: 'foodtruck', file: '02-med-foodtruck' },
  { id: 'vinbar',    file: '03-med-vinbar' },
  { id: 'bistro',    file: '04-med-bistro' }
];

async function openMap(page) {
  // Hoppa över opening + rules + prep-overlayen.
  for (let i = 0; i < 30; i++) {
    const o = page.locator('[data-testid="opening"]');
    if (await o.count() === 0) break;
    await page.keyboard.press('Escape');
    await delay(300);
  }
  try {
    const rulesClose = page.locator('[data-testid="rules-close"]');
    await rulesClose.waitFor({ state: 'visible', timeout: 5000 });
    await rulesClose.click({ force: true });
    await delay(500);
  } catch {}
  // Prep-overlayn: försök stänga flera gånger, den öppnas igen om spelet går in i kvällen.
  for (let i = 0; i < 3; i++) {
    const prepClose = page.locator('[data-testid="prep-close"]');
    if (await prepClose.count() === 0) break;
    try { await prepClose.first().click({ force: true }); } catch {}
    await delay(500);
  }
  // Vänta tills menyraden finns i DOM:en.
  const kartanBtn = page.locator('[data-testid="menu-rail-karta"]').first();
  try {
    await kartanBtn.waitFor({ state: 'attached', timeout: 15000 });
  } catch (e) {
    const testids = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-testid]')).map((n) => n.getAttribute('data-testid')).slice(0, 40)
    );
    throw new Error(`menu-rail-karta saknas; synliga testids: ${testids.join(', ')}`);
  }
  await kartanBtn.click({ force: true });
  await delay(1200);
}

async function runOne(vp, state) {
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
    console.log(`\n=== ${vp.name} / ${state.id} ===`);
    const url = `http://localhost:${PORT}/#playtest=1&business=foodtrucken&d22state=${state.id}`;
    await page.goto(url, { waitUntil: 'networkidle' });
    await delay(3000);
    step('load', `Laddad: ${url}`, true);

    await openMap(page);

    // Verifiera: back-to-day-knappen är dold bakom kartan.
    const backToDay = await page.locator('[data-testid="back-to-day"]').count();
    step('back-to-day-hidden', `back-to-day: ${backToDay} st (ska vara 0)`, backToDay === 0);

    // Verifiera: panelen är monterad.
    const panelCount = await page.locator('[data-testid="road-map-d22"]').count();
    step('panel-open', `panel: ${panelCount} st (ska vara 1)`, panelCount === 1);

    // Skärmbild.
    const file = `${vp.name}-${state.file}.png`;
    await page.screenshot({ path: resolve(OUT, file) });
    step('screenshot', `Sparad: ${file}`, true);

    // Leta efter 84 180 i KARTANS text (gammal bugg). Innertexten i hela document.body
    // inkluderar osynliga element bakom backdropen (GoalRow visar 84 180 från
    // stepPriceSek), så mätningen måste begränsas till kartans panel.
    const panelText = await page.locator('[data-testid="road-map-d22"]').first().innerText();
    const has84180 = /84\s?180/.test(panelText);
    step('vinbar-fixed', `"84 180" i kartan: ${has84180 ? 'JA (BUG)' : 'nej'}`, !has84180);

    // Verifiera: vinbarens 30 000 kr finns när vinbaren syns med krav.
    if (state.id === 'fore' || state.id === 'foodtruck') {
      const has30k = /30\s?000\s*kr/.test(panelText);
      step('vinbar-amount', `vinbarens 30 000 kr: ${has30k ? 'ja' : 'nej'}`, has30k);
    }

    // Verifiera: stjärnkrogen och högra berget inte klipps — SVG:n fyller panelen
    // utan att klippa (preserveAspectRatio=meet, viewBox 0 0 1100 430).
    const svgBox = await page.locator('.nx-d22-map svg').first().boundingBox();
    step('svg-visible', `SVG box: ${svgBox ? `${Math.round(svgBox.width)}×${Math.round(svgBox.height)}` : 'ingen'}`, !!svgBox && svgBox.width > 400 && svgBox.height > 200);

    return { viewport: vp.name, state: state.id, ok: steps.every((s) => s.ok), steps };
  } catch (e) {
    step('crash', `Fel: ${e.message.slice(0, 180)}`, false);
    try { await page.screenshot({ path: resolve(OUT, `${vp.name}-${state.id}-crash.png`) }); } catch {}
    return { viewport: vp.name, state: state.id, ok: false, steps, error: e.message };
  } finally {
    await ctx.close();
  }
}

const results = [];
for (const vp of VIEWPORTS) {
  for (const st of STATES) {
    results.push(await runOne(vp, st));
  }
}

const allOk = results.every((r) => r.ok);
writeFileSync(resolve(OUT, 'del-8-d22-shots.json'), JSON.stringify(results, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} körningar passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
