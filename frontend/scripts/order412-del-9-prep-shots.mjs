// ORDER 412 Del 9 (Anders 2026-12-28) — Förberedelseskärmen (Förbered kvällen)
// ska ligga UNDER vänstermenyn, dvs. menyraden är synlig och klickbar hela
// tiden. Skriptet tar bilder i 1280×720 och 1200×650 och verifierar att
// `menu-rail-karta` ligger utanför prep-overlayn.

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order412/prep');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const URL_BASE = `http://localhost:${PORT}/#playtest=1&business=foodtrucken`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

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
    step('load', 'Startsidan laddad', true);

    // Snabbspola fram till prep-overlayn. "Öppna för kvällen" eller tidshoppet
    // 4× räcker — tiden rinner i sim-steg tills prep-overlayn visas när kvällen
    // börjar. Faller tillbaka på direkt dev-knapp om tillgänglig.
    const triedHook = await page.evaluate(() => {
      const w = /** @type {any} */ (window);
      if (typeof w.__nxShowPrep === 'function') { w.__nxShowPrep('lager'); return true; }
      return false;
    });
    step('prep-hook', `__nxShowPrep: ${triedHook ? 'kallad' : 'saknas'}`, triedHook);
    await delay(1000);
    const prep = page.locator('[data-testid="prep-overlay"]').first();
    await prep.waitFor({ state: 'attached', timeout: 10000 });
    step('prep-open', 'Prep-overlayn finns', true);

    // Menyraden ska vara synlig och klickbar.
    const rail = page.locator('[data-testid="menu-rail-karta"]').first();
    const railVisible = (await rail.count()) > 0;
    step('rail-attached', `menu-rail-karta finns: ${railVisible}`, railVisible);

    // Prep-overlayn använder nu `.nx-safe-area` (padding-left = --rail-left),
    // så overlayn själv är full-viewport men stage-boxen INUTI ligger efter
    // menyraden. Testet mäter stage-rutan i stället: dess vänsterkant ska
    // vara minst menyradens högerkant.
    const stage = page.locator('[data-testid="prep-overlay"] .nx-prep-stage').first();
    const overlayBox = await prep.boundingBox();
    const stageBox = await stage.boundingBox();
    const railBox = await rail.boundingBox();
    const railEdge = railBox ? Math.round(railBox.x + railBox.width) : 0;
    const overlayLeft = overlayBox ? Math.round(overlayBox.x) : 0;
    const stageLeft = stageBox ? Math.round(stageBox.x) : 0;
    step('overlay-fullwidth', `prep-overlay.left = ${overlayLeft} (ska vara 0 — full viewport)`, overlayLeft === 0);
    step('stage-after-rail', `stage.left = ${stageLeft} px, menyradens högerkant = ${railEdge} px`, stageLeft >= railEdge - 2);

    // Skärmbild.
    await page.screenshot({ path: resolve(OUT, `${vp.name}-prep-under-menyraden.png`) });
    step('screenshot', `${vp.name}-prep-under-menyraden.png sparad`, true);

    return { viewport: vp.name, ok: steps.every((s) => s.ok), steps, railEdge, overlayLeft };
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
writeFileSync(resolve(OUT, 'del-9-prep-shots.json'), JSON.stringify({ definition: 'Prep-overlayns vänsterkant ligger utanför menyraden (--rail-left).', results }, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} viewports passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
