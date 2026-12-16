// ORDER 389G follow-up (Anders 2026-12-16) — bevisa att radarn visar prickar
// i en riktig kväll efter unifieringen (walker.key = sim.guest.id).
//
// - Radarn vid rusningen (19.45) — minst en prick, gärna två färger
// - Gatan-nivå samma tid: figurer mot vagnen och mot konkurrent
// - Vägen mot stjärnan inte skymd av klockpanelen
//
// Playwright headless:false Chrome mot port 5180.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order389');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--window-size=1280,720']
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); } catch {} });
const page = await ctx.newPage();
page.on('console', (msg) => {
  const t = msg.type();
  const text = msg.text();
  if (text.includes('389G')) console.log(`[browser ${t}]`, text.slice(0, 200));
  else if (t === 'error') console.log(`[browser ${t}]`, text.slice(0, 200));
});
const report = { startedAt: new Date().toISOString(), shots: [], info: [] };

async function shot(name) {
  try {
    await page.screenshot({ path: resolve(OUT, `${name}.png`), fullPage: false, timeout: 15000 });
    report.shots.push({ name, ok: true });
    console.log(`  ✓ ${name}.png`);
  } catch (e) {
    report.shots.push({ name, ok: false });
    console.warn(`  ✗ ${name}: ${e.message?.slice(0, 120)}`);
  }
}

async function readRadarInfo() {
  return page.evaluate(() => {
    const w = window;
    const s = w.__nxSimState;
    const dots = Array.from(document.querySelectorAll('[data-testid^="radar-dot-"]'));
    const groups = new Set(dots.map((d) => d.dataset.group));
    const toward = dots.filter((d) => d.dataset.toward === 'true').length;
    const away = dots.filter((d) => d.dataset.toward === 'false').length;
    // clockMinutes(state): spelminuter sedan 18.00 (serviceStartHour × 60)
    const gameMinPerSec = 0.5; // ur balance.ts GAME_MINUTES_PER_SIM_SECOND ≈ 0.5
    const simTime = s?.simTime ?? 0;
    const periodStart = s?.day?.periodStartAt ?? 0;
    const sinceSec = Math.max(0, simTime - periodStart);
    const clockMin = 18 * 60 + Math.floor(sinceSec * gameMinPerSec);
    const hh = Math.floor(clockMin / 60);
    const mm = String(clockMin % 60).padStart(2, '0');
    return {
      period: s?.day?.period ?? 'nostate',
      clock: `${hh}:${mm}`,
      simTime: Math.round(simTime),
      dots: dots.length,
      groups: [...groups],
      toward,
      away,
      guests: s?.guests?.length ?? 0,
      waiting: s?.guests?.filter((g) => g.state === 'waiting').length ?? 0,
      truckByVillageLife: Boolean(s?.day?.truckByVillageLife),
      villageOnWay: Number(document.body.dataset.villageOnWay ?? 0),
      villageGroups: Number(document.body.dataset.villageGroups ?? 0),
      villageArrivedPlayer: Number(document.body.dataset.villageArrivedPlayer ?? 0),
      simWalkers: s?.day?.villageWalkers?.length ?? 0,
      simPlan: s?.day?.villagePlan?.length ?? 0
    };
  });
}

async function openEveningAtRush() {
  await page.goto(`${URL_BASE}/?prov=1#playtest=1`);
  await delay(2500);
  const pb = await page.$('[data-testid="prov-begin"]');
  if (pb) { await pb.click(); await delay(1500); }
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan');
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'large' });
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'large' });
  });
  await delay(500);
  const ob = await page.$('[data-testid="prep-open"]');
  if (ob) { await ob.click(); await delay(2000); }
  // Sätt 4× hastighet (SET_SPEED { speed: 4 })
  await page.evaluate(() => { const w = window; if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_SPEED', speed: 4 }); });
  // service [4,5] × DEFAULT_SIM_SPEED 2 = 10 simMin. GAME_MINUTES_PER_SIM_SECOND = 5h×60 / (10×60) = 0.5 spelmin/simsek
  // Vid speed=4: 1 realsek = 4 simsek = 2 spelmin. 18:00 → 20:30 kräver 150 spelmin = 75 realsek.
  let best = null;
  let flagSeen = false;
  for (let i = 0; i < 110; i++) {
    await delay(1000);
    const info = await readRadarInfo();
    if (info.truckByVillageLife && !flagSeen) {
      flagSeen = true;
      console.log(`  ♦ truckByVillageLife=true @${info.clock} dots=${info.dots} toward=${info.toward} away=${info.away} waiting=${info.waiting}`);
    }
    if (info.period === 'dinner' && /^(19:[3-5]|20:[0-4])/.test(info.clock)) {
      // Spara "bästa" bilden: flest dots mot spelaren, annars flest dots
      if (!best || info.toward > best.toward || (info.toward === best.toward && info.dots > best.dots)) {
        best = info;
      }
      if (info.toward >= 3 && info.dots >= 4 && info.truckByVillageLife) {
        console.log(`  bra bild @${info.clock}: ${JSON.stringify(info)}`);
        break;
      }
    }
    if (i % 5 === 4) console.log(`   t+${i}s period=${info.period} clock=${info.clock} dots=${info.dots} toward=${info.toward} away=${info.away} onWay=${info.villageOnWay} arrived=${info.villageArrivedPlayer} vl=${info.truckByVillageLife}`);
  }
  if (best) report.info.push(best);
}

try {
  console.log('\n== 389G follow-up — rusningen (19:30-19:45) 1280×720 ==');
  await page.setViewportSize({ width: 1280, height: 720 });
  await openEveningAtRush();
  const info1 = await readRadarInfo();
  console.log(`  slutgiltigt: ${JSON.stringify(info1)}`);
  report.info.push(info1);
  await shot('389g-fu-radar-rush-1280x720');

  console.log('\n== 389G follow-up — Gatan-nivå ==');
  await page.keyboard.press('x');
  await delay(2000);
  await shot('389g-fu-gatan-nivan');

  console.log('\n== 389G follow-up — Krog-nivå (för Vägen mot stjärnan) ==');
  await page.keyboard.press('z');
  await delay(2000);
  await shot('389g-fu-krog-nivan');

  console.log('\n== 389G follow-up — Kön i vanligt spel (utan DEV_INJECT) ==');
  // Fortsätt simulera till rusningens peak så kön faktiskt växer.
  for (let i = 0; i < 25; i++) {
    await delay(1000);
    const info = await readRadarInfo();
    if (info.waiting >= 3 && info.truckByVillageLife) {
      console.log(`  @${info.clock} waiting=${info.waiting} dots=${info.dots} toward=${info.toward} arrived=${info.villageArrivedPlayer}`);
      report.info.push({ phase: 'queue', ...info });
      break;
    }
    if (i % 5 === 4) console.log(`   t+${i}s clock=${info.clock} waiting=${info.waiting} arrived=${info.villageArrivedPlayer}`);
  }
  await shot('389g-fu-kon-vanligt-spel');
} catch (e) {
  console.error('FATAL:', e.message);
  report.error = e.message;
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'fu-shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
