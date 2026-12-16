// ORDER 390 k5 §5 (Anders 2026-12-16) — skärmbilder i 1280×720 och 1024×600.
// D16 bildserien (reviderad):
//   01 Förberedelsen — något går ut i kväll
//   03 Kylen och förrådet — vecka 2, färskt + går ut i morgon + går ut i kväll + kort datum
//   04 Kylen och förrådet — första veckan, "Fyll på som i går" låst
//   05 Erbjudandet med kort datum
//   06 Bokslutet med kort datum sålt
//   07 Bokslutet med kort datum slängt
//
// Playwright headless mot port 5174 (vite väljer 5174 när 5173 är upptagen).

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order390');
mkdirSync(OUT, { recursive: true });
const PORT = process.env.PORT ?? '5174';
const URL_BASE = `http://localhost:${PORT}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-gpu-sandbox']
});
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
    try {
      localStorage.clear();
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  return ctx;
}

async function openFoodtruckMorning(page, day = 1) {
  await page.goto(`${URL_BASE}/?prov=1#playtest=1`);
  await delay(2500);
  const pb = await page.$('[data-testid="prov-begin"]');
  if (pb) { await pb.click(); await delay(1500); }
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan');
  });
  if (day > 1) {
    await page.evaluate((d) => {
      const w = window;
      if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'DEV_SET_DAY', day: d });
    }, day);
  }
  await delay(600);
}

async function forceShortDateOffer(page) {
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimState && w.__nxSetSim) {
      const s = w.__nxSimState;
      w.__nxSetSim({ ...s, day: { ...s.day, shortDateOffer: { pack: 'large', portions: 20, discount: 0.4 } } });
    }
  });
  await delay(500);
}

// Fyll på för att få ett par lots i lagret så kylen har något att visa.
async function stockTheTruck(page, options = {}) {
  await page.evaluate((opts) => {
    const w = window;
    if (!w.__nxSimDispatch) return;
    w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'large' });
    if (opts.second) w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'small' });
  }, options);
  await delay(300);
}

// Lägg till ett parti med boughtOn = day - 1 så kylen visar "går ut i morgon".
async function stockWithMix(page) {
  await page.evaluate(() => {
    const w = window;
    if (!w.__nxSimState || !w.__nxSetSim) return;
    const s = w.__nxSimState;
    const day = s.day.dayNumber;
    const inv = s.day.truckInventory ?? { lots: [], startPortions: 0, servedTonight: 0 };
    const lots = [...(inv.lots ?? [])];
    // Lägg ett färskt parti från i dag, ett som går ut i morgon, ett som går ut i kväll.
    const addLot = (item, portions, boughtOn, lastEvening, shortDate) => {
      lots.push({ item, portions, boughtOn, lastEvening, perPortionSek: 7, ...(shortDate ? { shortDate: true } : {}) });
    };
    // Korv: färsk (shelf 3 → lastEvening = day + 3), går ut i morgon (day + 1), kort datum (day).
    addLot('korv', 20, day, day + 3, false);
    addLot('korv', 10, day - 1, day + 1, false);
    addLot('korv', 20, day, day, true);
    // Bröd: shelf 1, färsk = lastEvening day + 1, går ut i kväll = day.
    addLot('bread', 20, day, day + 1, false);
    addLot('bread', 10, day, day, false);
    // Tillbehör: långvariga.
    addLot('extras', 2, day, day + 7, false);
    w.__nxSetSim({ ...s, day: { ...s.day, truckInventory: { ...inv, lots } } });
  });
  await delay(400);
}

async function clickButton(page, selector) {
  const el = await page.$(selector);
  if (el) { await el.click(); await delay(500); return true; }
  return false;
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

    // 01 — Förberedelsen med något som går ut i kväll
    console.log(`-- 01 Förberedelsen (${size.name})`);
    await openFoodtruckMorning(page, 10);
    await stockTheTruck(page, { second: true });
    await shot(page, `390-01-prep-${size.name}`);

    // 05 — Erbjudandet
    console.log(`-- 05 Erbjudandet (${size.name})`);
    await forceShortDateOffer(page);
    await shot(page, `390-05-offer-${size.name}`);

    // 03 — Kylen (vecka 2) öppnas från ForberedKvallen om det syns, annars DayActionBar
    console.log(`-- 03 Kylen (${size.name})`);
    await stockWithMix(page);
    // Försök klicka på prep-fliken Lagret om den finns, annars direkt kyl-knappen.
    await clickButton(page, '[data-testid="prep-tab-lager"]');
    const opened = await clickButton(page, '[data-testid="prep-open-kyl"]') ||
      await clickButton(page, '[data-testid="truck-open-kyl"]');
    if (opened) {
      await delay(500);
      await shot(page, `390-03-kyl-${size.name}`);
      await clickButton(page, '[data-testid="kyl-back"]');
    } else {
      console.warn('  kyl-button not found');
    }

    // 04 — Första veckan: Fyll på som i går LÅST
    console.log(`-- 04 Kylen första veckan (${size.name})`);
    await openFoodtruckMorning(page, 1);
    await stockWithMix(page);
    await clickButton(page, '[data-testid="prep-tab-lager"]');
    const opened4 = await clickButton(page, '[data-testid="prep-open-kyl"]') ||
      await clickButton(page, '[data-testid="truck-open-kyl"]');
    if (opened4) {
      await delay(500);
      await shot(page, `390-04-kyl-first-week-${size.name}`);
    } else {
      console.warn('  kyl-button (first week) not found');
    }

    // 06 Bokslut med kort datum sålt. Kräver full service — hoppas över i
    // headless-körning, skapas med egen fixture (kan läggas till som eget
    // script eller tas med manuell dev-preview via StrategicApp screenshot).

    await ctx.close();
  }
} catch (e) {
  console.error('FATAL:', e.message, e.stack);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'shots-report.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
