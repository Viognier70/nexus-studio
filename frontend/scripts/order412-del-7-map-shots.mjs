// ORDER 412 Del 7 (Anders 2026-12-27) — ta skärmbilder av kartan (D15 C2,
// tills D22-porten är klar) i 1280×720 och 1200×650. Verifierar att
// vinbaren INTE visar 84 180 kr (ska vara 30 000 kr enligt LADDER-reglerna)
// och att "Till dagens val"-knappen inte syns bakom panelen.

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order412/karta');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 4173;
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
    // Stäng prep-overlayen via dess Stäng-knapp om den finns; Escape räcker
    // inte eftersom overlay-maskinen inte lyssnar på Esc.
    try {
      const prepClose = page.locator('[data-testid="prep-close"]');
      await prepClose.waitFor({ state: 'visible', timeout: 3000 });
      await prepClose.click({ force: true });
      await delay(500);
    } catch {}
    step('load', 'Startsidan laddad', true);

    // Öppna kartan via MenuRail-knappen (force om nödvändigt).
    try {
      const kartanBtn = page.locator('[data-testid="menu-rail-karta"]').first();
      await kartanBtn.waitFor({ state: 'attached', timeout: 10000 });
      await kartanBtn.click({ force: true });
      await delay(1500);
      step('open-map', 'Kartan öppnad', true);
    } catch (e) {
      step('open-map-fail', `Kunde inte öppna kartan: ${e.message.slice(0,80)}`, false);
    }

    // Verifiera: Till dagens val-knappen (back-to-day) finns INTE bakom kartan.
    const backToDay = await page.locator('[data-testid="back-to-day"]').count();
    step('back-to-day-hidden', `back-to-day-knappen: ${backToDay} st (ska vara 0 bakom kartan)`, backToDay === 0);

    // Skärmbild.
    await page.screenshot({ path: resolve(OUT, `${vp.name}-karta.png`) });
    step('screenshot', `Skärmbild sparad: ${vp.name}-karta.png`, true);

    // Leta efter 84 180 i texten (gammal bugg).
    const bodyText = await page.evaluate(() => document.body.innerText);
    const has84180 = /84\s?180/.test(bodyText);
    step('vinbar-fixed', `"84 180" i texten: ${has84180 ? 'JA (BUG kvarstår)' : 'nej (rättat)'}`, !has84180);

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
writeFileSync(resolve(OUT, 'del-7-map-shots.json'), JSON.stringify(results, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} viewports passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
