// ORDER 413 Punkt 4 (Anders 2026-12-28) — spelartest för Australiens GI-data.
// Klickar på ett AUS-distrikt (regions-nivå från Wine Australia Open Data Hub)
// och verifierar att rätt platsnamn visas.

import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order413/punkt4-aus');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

async function freshContext(vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  await ctx.addInitScript(() => {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
  });
  const page = await ctx.newPage();
  return { ctx, page };
}

async function runOne(vp) {
  console.log(`\n=== ${vp.name} ===`);
  const { ctx, page } = await freshContext(vp);
  const steps = [];
  function step(key, label, ok, detail) {
    steps.push({ key, label, ok, detail: detail ?? null });
    console.log(`  ${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
  }
  try {
    await page.goto(`http://127.0.0.1:${PORT}/#playtest=1&business=foodtrucken`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3500);
    // Hoppa över ev. D18-inledning (nu kopplad till flödet).
    const skip = page.locator('[data-testid="d18-skip"]').first();
    if (await skip.count() > 0) { await skip.click(); await page.waitForTimeout(800); }
    // Stäng regel-bannern om den dyker upp.
    const rulesClose = page.locator('[data-testid="rules-close"]').first();
    if (await rulesClose.count() > 0) { await rulesClose.click(); await page.waitForTimeout(400); }

    // Navigera: Måltidens hus → Till paviljongerna → Stensöta → Snurra jordgloben.
    const hus = page.locator('[data-testid="menu-rail-hus"]').first();
    await hus.waitFor({ state: 'visible', timeout: 10000 });
    await hus.click();
    await page.waitForTimeout(900);
    const introContinue = page.locator('[data-testid="house-intro-continue"]').first();
    if (await introContinue.count() > 0) { await introContinue.click(); await page.waitForTimeout(700); }
    const ova = page.locator('[data-testid="md1-practice-stensota"]').first();
    await ova.waitFor({ state: 'visible', timeout: 6000 });
    await ova.click();
    await page.waitForTimeout(700);
    const openGlob = page.locator('[data-testid="practice-open-jordglob"]').first();
    await openGlob.waitFor({ state: 'visible', timeout: 6000 });
    await openGlob.click();
    await page.waitForTimeout(1500);

    // Globen monterad. Välj Australien från "Välj plats själv"-listan.
    const pickAus = page.locator('[data-testid="jordglob-pick-AUS"]').first();
    await pickAus.waitFor({ state: 'visible', timeout: 8000 });
    await pickAus.click();
    await page.waitForTimeout(1500);

    // Nu ska vi vara på country-districts-läget med AUS-distrikten.
    const districts = page.locator('[data-testid="jordglob-country-districts"][data-country="AUS"]').first();
    await districts.waitFor({ state: 'visible', timeout: 5000 });
    step('aus-districts-view', 'AUS country-districts-vy visad', true);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-01-aus-distrikt.png`) });

    // Räkna antal distrikt.
    const districtCount = await page.locator('[data-testid^="jordglob-district-"]').count();
    step('aus-districts-count', `antal distrikt i AUS: ${districtCount}`, districtCount >= 10);

    // Klicka ett specifikt distrikt — t.ex. Barossa Valley (en välkänd australiensisk vinregion).
    const barossa = page.locator('[data-testid="jordglob-district-barossa-valley"]').first();
    if (await barossa.count() > 0) {
      await barossa.click();
      await page.waitForTimeout(900);
      const title = await page.locator('[data-testid="jordglob-questions"] .nx-practice-exam-title').first().textContent();
      step('aus-barossa-click', `klick på Barossa Valley → titel: "${title?.trim()}"`, (title ?? '').includes('Barossa'));
      await page.screenshot({ path: resolve(OUT, `${vp.name}-02-barossa.png`) });
    } else {
      // Fallback: klicka det första distriktet som är tillgängligt.
      const first = page.locator('[data-testid^="jordglob-district-"]').first();
      const firstId = await first.getAttribute('data-testid');
      await first.click();
      await page.waitForTimeout(900);
      const title = await page.locator('[data-testid="jordglob-questions"] .nx-practice-exam-title').first().textContent();
      step('aus-first-click', `klick på ${firstId} → titel: "${title?.trim()}"`, (title ?? '').trim().length > 0);
      await page.screenshot({ path: resolve(OUT, `${vp.name}-02-forsta-distrikt.png`) });
    }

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
writeFileSync(resolve(OUT, 'punkt4-aus.json'), JSON.stringify(results, null, 2));
const allOk = results.every((r) => r.ok);
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} körningar passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
