// ORDER 390 k5 §5 (Anders 2026-12-16) — bokslutets kort-datum-rader i båda
// storlekar. Vi injicerar sim.day.transfer + shortDatePurchasedPortions +
// shortDateSoldPortions direkt i staten så bokslutsvyn renderas utan att
// behöva köra en hel service. Två fall: allt sålt och allt slängt.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order390');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? '5173'}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const report = { startedAt: new Date().toISOString(), shots: [] };

async function shot(page, name) {
  try {
    await page.screenshot({ path: resolve(OUT, `${name}.png`), fullPage: false, timeout: 15000 });
    report.shots.push({ name, ok: true });
    console.log(`  ✓ ${name}.png`);
  } catch (e) {
    report.shots.push({ name, ok: false, err: e.message?.slice(0, 120) });
    console.warn(`  ✗ ${name}: ${e.message?.slice(0, 120)}`);
  }
}

async function makeContext(size) {
  const ctx = await browser.newContext({ viewport: size });
  await ctx.addInitScript(() => {
    try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); } catch {}
  });
  return ctx;
}

async function openAndInject(page, sold /* bool */) {
  await page.goto(`${URL_BASE}/?prov=1#playtest=1`);
  await delay(2500);
  const pb = await page.$('[data-testid="prov-begin"]');
  if (pb) { await pb.click(); await delay(1200); }
  await page.evaluate(({ sold }) => {
    const w = window;
    if (!w.__nxSimState || !w.__nxSetSim) return 'no-sim-handle';
    const s = w.__nxSimState;
    // En transfer-struktur som renderas av TransferScreen.
    const transfer = {
      dayNumber: s.day.dayNumber,
      revenueSek: 4200,
      bills: 42,
      variableSek: 1400,
      contributionSek: 2800,
      contributionRatio: 2800 / 4200,
      fixedSek: 1600,
      rest: { staff: 800, agency: 0, dj: 0, investments: 300, incidents: 0, waste: sold ? 0 : 500 },
      coursesSek: 0,
      staffOnShift: 1,
      resultSek: 1200,
      wasteFeeSek: sold ? 0 : 140,
      breakEvenSek: 3000,
      passedAt: '20:14',
      accountMorningSek: 12000,
      accountBeforeSek: 13200,
      accountAfterSek: sold ? 13200 : 13060,
      transferSek: sold ? 1200 : 1060
    };
    const next = {
      ...s,
      economy: { ...s.economy, businessClass: 'foodtruck', foodtruckCuisine: 'svensk-grill' },
      day: {
        ...s.day,
        period: 'evening',
        eveningStep: 'transfer',
        eveningEndRequested: false,
        transfer,
        shortDatePurchasedPortions: 20,
        shortDateSoldPortions: sold ? 20 : 12,
        shortDateWastedPortions: sold ? 0 : 8,
        staleBreadServed: sold ? 0 : 3,
        truckInventory: {
          lots: [],
          startPortions: 0,
          servedTonight: 42,
          servedCostSek: 1400
        }
      },
      lastTruckWaste: {
        dayNumber: s.day.dayNumber,
        wastedPortions: sold ? 0 : 8,
        wastedGoodsSek: sold ? 0 : 240,
        wasteFeeSek: sold ? 0 : 140,
        wastedSek: sold ? 0 : 380,
        carriedPortions: 0,
        shortDateWastedPortions: sold ? 0 : 8
      }
    };
    w.__nxSetSim(next);
    return 'ok';
  }, { sold });
  await delay(1500);
}

const SIZES = [
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1024x600', width: 1024, height: 600 }
];

try {
  for (const size of SIZES) {
    console.log(`\n== ${size.name} ==`);
    const ctx = await makeContext(size);
    const page = await ctx.newPage();
    console.log(`-- 06 Bokslut sålt (${size.name})`);
    await openAndInject(page, true);
    const rowsSold = await page.$('[data-testid="transfer-rows"]');
    if (rowsSold) await shot(page, `390-06-bokslut-sold-${size.name}`);
    else console.warn('  transfer-rows not visible (sold)');

    const page2 = await ctx.newPage();
    console.log(`-- 07 Bokslut svinn (${size.name})`);
    await openAndInject(page2, false);
    const rowsWaste = await page2.$('[data-testid="transfer-rows"]');
    if (rowsWaste) await shot(page2, `390-07-bokslut-waste-${size.name}`);
    else console.warn('  transfer-rows not visible (waste)');

    await ctx.close();
  }
} catch (e) {
  console.error('FATAL:', e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'bokslut-shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
