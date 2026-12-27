// ORDER 412 Del 1 Punkt 1 (Anders 2026-12-27) — spelartest: klick på varje
// distrikt öppnar RÄTT distrikt (inte alltid Bourgogne). Tidigare bugg:
// Crumbs/zoomTitle hårdkodade "Bourgogne/Côte de Nuits/Gevrey-Chambertin"
// oavsett val, och levelCap gjorde att brons gick till level='dist' (som
// alltid visade Bourgogne-datan). Fix i JordglobView.tsx:
//   - levelCap('brons') = 'land' (frågan är om distriktet direkt, inget
//     hårdkodat djupzoom);
//   - Crumbs/zoomTitle läser zoom.regionNameSv/En.
//
// Testet använder #playtest=1 för att slippa hela introflödet och klickar
// sedan direkt i jordgloben. Kontrollerar att questions-kortet visar
// RÄTT platsnamn efter klick på varje distrikt.

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order412');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 4173;
const URL_BASE = `http://localhost:${PORT}/#playtest=1&practice=1&panel=jordglob`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

// Förväntade namn per distrikt-key (ur public/assets/jordglob/globdata.json).
const FR_DISTRICTS = [
  { key: 'bourgogne', nameSv: 'Bourgogne' },
  { key: 'bordeaux', nameSv: 'Bordeaux' },
  { key: 'champagne', nameSv: 'Champagne' },
  { key: 'alsace', nameSv: 'Alsace' },
  { key: 'loire', nameSv: 'Loire' },
  { key: 'rhone', nameSv: 'Rhône' },
  { key: 'languedoc', nameSv: 'Languedoc-Roussillon' },
  { key: 'provence', nameSv: 'Provence' }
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
  const districtResults = [];
  function step(key, label, ok, detail) {
    steps.push({ key, label, ok, detail: detail ?? null });
    console.log(`  ${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
  }
  try {
    console.log(`\n=== ${vp.name} ===`);
    // #playtest=1&business=foodtrucken startar StrategicApp direkt (slipper
    // namnregistrering) — då är __nxOpenJordglob tillgänglig.
    await page.goto(`http://localhost:${PORT}/#playtest=1&business=foodtrucken`, { waitUntil: 'networkidle' });
    await delay(3500);
    step('load', 'Startsidan laddad med playtest+business', true);

    // Skippa opening om den finns.
    for (let i = 0; i < 20; i++) {
      const o = page.locator('[data-testid="opening"]');
      if (await o.count() === 0) break;
      await page.keyboard.press('Escape');
      await delay(300);
    }

    // Stäng rules-card.
    try {
      const rulesClose = page.locator('[data-testid="rules-close"]');
      await rulesClose.waitFor({ state: 'visible', timeout: 4000 });
      await rulesClose.click({ force: true });
      await delay(400);
    } catch {}

    // Stäng prep-overlay om den dyker upp.
    try {
      const prepOverlay = page.locator('[data-testid="prep-overlay"]');
      await prepOverlay.waitFor({ state: 'attached', timeout: 3000 });
      await page.keyboard.press('Escape');
      await delay(400);
    } catch {}

    // Direkt-öppna jordgloben via dev-hook (tillgänglig när StrategicApp monterats).
    const opened = await page.evaluate(() => {
      const w = /** @type {any} */ (window);
      if (typeof w.__nxOpenPractice === 'function') { w.__nxOpenPractice('stensota'); }
      if (typeof w.__nxOpenJordglob === 'function') { w.__nxOpenJordglob(true); return 'hook'; }
      return 'none';
    });
    step('open-globe', `Försökte öppna jordgloben: ${opened}`, opened !== 'none');
    await delay(2000);

    // Vänta tills jordglob-dialogen är monterad; om inte, misslyckas med tydligt
    // felmeddelande så vi kan köra via riktig spelarväg nästa iteration.
    const dlg = page.locator('[data-testid="jordglob"]');
    try {
      await dlg.waitFor({ state: 'attached', timeout: 10_000 });
      step('globe-dialog', 'Jordglob-dialogen är monterad', true);
    } catch {
      step('globe-dialog-fail', 'Kunde inte öppna jordgloben via dev-hook; spelartestet kräver manuell väg', false);
      await page.screenshot({ path: resolve(OUT, `${vp.name}-globe-not-open.png`) });
      return { viewport: vp.name, ok: false, steps, districtResults };
    }

    // Klicka "Välj plats själv" > Frankrike.
    const picks = page.locator('[data-testid="jordglob-picks"] button');
    const franceBtn = picks.locator('text=Frankrike').first();
    await franceBtn.waitFor({ state: 'visible', timeout: 5000 });
    await franceBtn.click();
    await delay(1500);
    step('pick-france', 'Klickade Frankrike i "Välj plats själv"', true);

    // Nu borde vi vara i zoom-vyn med alla distrikt synliga. På brons ska
    // ett klick på ett distrikt → questions-vyn med distriktets namn.
    for (const d of FR_DISTRICTS) {
      // Hitta distrikt-regionen.
      const region = page.locator(`[data-testid="jordglob-zoom-region-${d.key}"]`);
      const count = await region.count();
      if (count === 0) {
        districtResults.push({ key: d.key, expected: d.nameSv, actual: '(region ej funnen)', ok: false });
        step(`click-${d.key}`, `Distrikt ${d.key} fanns inte i zoom-vyn`, false);
        continue;
      }
      await region.first().click({ force: true });
      await delay(1000);
      // Läs questions-kortets titel.
      const title = await page.locator('[data-testid="jordglob-questions"] .nx-practice-exam-title').first().textContent({ timeout: 5000 }).catch(() => null);
      const ok = title?.trim() === d.nameSv;
      districtResults.push({ key: d.key, expected: d.nameSv, actual: title?.trim() ?? null, ok });
      step(`click-${d.key}`, `Klick på ${d.nameSv} → titel "${title?.trim() ?? '(saknas)'}"`, ok);
      // Stäng frågorna och tillbaka till globe-zoom-vyn.
      const closeBtn = page.locator('[data-testid="jordglob-questions-close"]');
      if (await closeBtn.count() > 0) {
        await closeBtn.click({ force: true });
        await delay(600);
      }
      // Återvänd till Frankrike igen om nödvändigt.
      const back = page.locator('[data-testid="jordglob-crumb-land"]');
      if (await back.count() > 0) {
        await back.click({ force: true });
        await delay(500);
      }
    }

    await page.screenshot({ path: resolve(OUT, `${vp.name}-del1-districts-done.png`) });
    const allOk = districtResults.every((r) => r.ok);
    return { viewport: vp.name, ok: allOk && steps.every((s) => s.ok), steps, districtResults };
  } catch (e) {
    step('crash', `Fel: ${e.message.slice(0, 180)}`, false);
    try { await page.screenshot({ path: resolve(OUT, `${vp.name}-crash.png`) }); } catch {}
    return { viewport: vp.name, ok: false, steps, districtResults, error: e.message };
  } finally {
    await ctx.close();
  }
}

const results = [];
for (const vp of VIEWPORTS) results.push(await runOne(vp));

const allOk = results.every((r) => r.ok);
writeFileSync(resolve(OUT, 'del-1-district-clicks.json'), JSON.stringify(results, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} viewports passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
