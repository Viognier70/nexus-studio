// ORDER 403 Del 2 — morgonens layout, diagnos + skärmbild före fix.
// Visar vilka DOM-noder som överlappar: sidomeny, märket "Vägen mot stjärnan",
// "Din väg"-dubblering, paviljongerna-rullning, Hyttebanken-ordradbrott.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE = process.argv[2] || 'before';
const OUT = resolve(HERE, `../reports/order403/del2-${PHASE}`);
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const FORMATS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1024x600', w: 1024, h: 600 },
  { name: '1180x820', w: 1180, h: 820 },
  { name: '390x844', w: 390, h: 844 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const results = [];

for (const fmt of FORMATS) {
  console.log(`\n=== ${fmt.name} ===`);
  const ctx = await browser.newContext({ viewport: { width: fmt.w, height: fmt.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(4000);
  // Hoppa förbi prep-overlayn genom att seed:a en första kväll (DEV_SEED_EVENING_RESULTS)
  // så FirstEveningPrepGate.open blir false → morgonen renderas.
  await page.evaluate(() => {
    const d = window.__nxSimDispatch;
    if (d) d({ type: 'DEV_SEED_EVENING_RESULTS', results: [{ dayNumber: 1, resultSek: 2000, revenueSek: 10000, kitchenPercent: 0.35 }] });
  });
  await delay(1000);
  await page.screenshot({ path: resolve(OUT, `${fmt.name}-morgonen.png`) });

  // Diagnos av DOM-noder
  const diag = await page.evaluate(() => {
    const info = {};
    const nodes = [
      { key: 'menuRail', sel: '[data-testid="menu-rail"]' },
      { key: 'goalRow', sel: '.nx-goal-row, [data-testid="goal-row"]' },
      { key: 'dinVag', sel: '[data-testid="road-strip"], .nx-road-strip' },
      { key: 'noBusiness', sel: '[data-testid="no-business-box"]' },
      { key: 'maltidensHusRef', sel: '[data-testid="menu-rail-hus"]' }
    ];
    for (const { key, sel } of nodes) {
      const el = document.querySelector(sel);
      if (el) {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        info[key] = {
          rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
          z: s.zIndex,
          pos: s.position,
          text: (el.textContent || '').slice(0, 60)
        };
      } else {
        info[key] = null;
      }
    }
    // "Din väg" dubblering — hitta alla text noder som matchar
    const vagMatches = Array.from(document.querySelectorAll('*')).filter((el) => el.children.length === 0 && /^Din väg$/i.test((el.textContent || '').trim()));
    info.dinVagCount = vagMatches.length;
    // Paviljongerna i högerspalten (D14a eller paviljongerna i morgon)
    const pavMatches = Array.from(document.querySelectorAll('[data-testid^="pavilion-"], [data-testid^="d14a-pavilion-"]')).slice(0, 10);
    info.pavCount = pavMatches.length;
    // "Hyttebanke n" radbrott
    const bankMatches = Array.from(document.querySelectorAll('*')).filter((el) => /Hyttebanke\s*n/.test(el.textContent || ''));
    info.bankWrapIssue = bankMatches.length > 0;
    return info;
  });
  results.push({ format: fmt.name, ...diag });
  console.log(`  dinVag="${diag.dinVagCount}" pavCount=${diag.pavCount} bankWrap=${diag.bankWrapIssue}`);
  await ctx.close();
}

writeFileSync(resolve(OUT, 'diagnos.json'), JSON.stringify(results, null, 2));
console.log(`\nSparat i ${OUT}`);
await browser.close();
