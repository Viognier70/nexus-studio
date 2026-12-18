// ORDER 398 Del 1 + Del 2 (Anders 2026-12-18) — stegharnessen med alla sex
// spelartyperna, rättade buggar och per-vecka-loggning av vad som stoppar
// steget.
//
// Spelartyper:
//   kunnig             — prognos × 1,0 bröd (ORDER 396 Del 3)
//   alltidMax          — fyll till FOODTRUCK.capPerEvening varje morgon
//   alltidKortDatum    — prognos som kunnig + ta varje shortDateOffer
//   genvagUtanProv     — kunnig-inköp, ingen medalj, står kvar på Magasinsgatan
//   genvagMedProv      — kunnig-inköp, brons dag 4, tar topUp
//   ignorerande        — 2 storpack × 3 varor varje morgon
//
// Rättningar vs ORDER 397:
//   - chooseSpot stannar om nuvarande plats är upplåst (inte flyttar blint).
//   - Logger per vecka vad som stoppar steget (missingFor-kategorier).
//   - Alla sex spelartyperna.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, startInFoodtruckShortcut, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, FOODTRUCK, TRUCK_ITEM_PACKS, TRUCK_INVENTORY, WEEK, LADDER } from '../../../sim/balance';
import { stepPriceSek, maxBankLoanSek, foodtruckLoanTopUpSek, missingFor } from '../../../sim/ladder';
import { truckSpotUnlocked } from '../../business/progressionRules';
import { businessValue } from '../../economy/businessValue';
import type { SimulationState, SimAction } from '../../types';
import type { TruckSpotId } from '../../../sim/districts';

type Strategy = 'kunnig' | 'alltidMax' | 'alltidKortDatum' | 'genvagUtanProv' | 'genvagMedProv' | 'ignorerande';
type Item = 'korv' | 'bread' | 'extras';

function fillItemToTarget(item: Item, target: number, have: number): SimAction[] {
  const actions: SimAction[] = [];
  const sizes = TRUCK_ITEM_PACKS[item];
  let cur = have;
  while (cur + sizes.large <= target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' }); cur += sizes.large; }
  while (cur < target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' }); cur += sizes.small; }
  return actions;
}
function existingOf(s: SimulationState, item: Item): number {
  const lots = s.day.truckInventory?.lots ?? [];
  const sum = lots.filter((l) => l.item === item).reduce((a, l) => a + l.portions, 0);
  return item === 'extras' ? sum / TRUCK_INVENTORY.extrasPerPortion : sum;
}
function kunnigForecast(s: SimulationState): number {
  const cal = calendarFor(s.day.dayNumber);
  const history = (s.economy.eveningHistory ?? []).filter((h) => h.weekday === cal.weekday);
  const base = history.length > 0
    ? history.reduce((a, h) => a + h.demanded, 0) / history.length
    : plannedPlayerDemand(s);
  const weather = truckWeatherForecast(s.seed ?? 0, s.day.dayNumber);
  const k = DISTRICTS.list.torget.weatherK?.[weather] ?? 1;
  return base * k * 1.1;
}

function morningBuys(s: SimulationState, strategy: Strategy): SimAction[] {
  if (strategy === 'ignorerande') {
    return [
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'bread', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'bread', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' }
    ];
  }
  if (strategy === 'alltidMax') {
    const cap = FOODTRUCK.capPerEvening;
    return (['korv', 'bread', 'extras'] as const)
      .flatMap((item) => fillItemToTarget(item, Math.max(0, cap - existingOf(s, item)), existingOf(s, item)));
  }
  // kunnig / alltidKortDatum / genvag*: prognos-baserat (ORDER 396 Del 3 bröd × 1,0).
  const f = kunnigForecast(s);
  return [
    ...fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv')),
    ...fillItemToTarget('bread', Math.ceil(f * 1.0), existingOf(s, 'bread')),
    ...fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))
  ];
}

// ORDER 398 Del 1 — chooseSpot stannar om nuvarande plats är upplåst.
// Flyttar bara om spelaren står på en låst plats (inte applicabelt för
// genvägs-spelare som har tookShortcut och magasinsgatan).
function chooseSpot(s: SimulationState, strategy: Strategy): TruckSpotId | null {
  if (strategy === 'ignorerande' || strategy === 'alltidMax' || strategy === 'alltidKortDatum') return null;
  if (strategy === 'genvagUtanProv') return null;
  const cur = s.economy.truckSpot ?? 'torget';
  if (truckSpotUnlocked(s, cur)) return null;  // stanna kvar
  // Nuvarande plats är låst (genvagMedProv kan bli av med låset dag 4 → 'torget' upplåst).
  // Flytta till Torget.
  if (truckSpotUnlocked(s, 'torget')) return 'torget';
  return null;
}

interface SeedResult {
  weekVinbar: number | null;
  cashOnOffer: number;
  valueOnOffer: number;
  priceVinbar: number;
  bankVinbar: number;
  spotsUsed: Record<string, number>;
  businessValueByWeek: number[];
  cash1: number;
  resultSek: number;
  reputationV6: number;
  ecoV6: number;
  // ORDER 398 Del 1 — per-vecka vad som stoppade steget.
  missingPerWeek: Array<{ week: number; missing: string[] }>;
}

function runSeed(seed: number, strategy: Strategy, days: number): SeedResult {
  let s = strategy === 'genvagUtanProv' || strategy === 'genvagMedProv'
    ? startInFoodtruckShortcut(seed, 1)
    : startInFoodtruck(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  let weekVinbar: number | null = null;
  let cashOnOffer = 0, valueOnOffer = 0, priceVinbar = 0, bankVinbar = 0;
  const spotsUsed: Record<string, number> = { torget: 0, prastgatan: 0, magasinsgatan: 0, campus: 0, sjon: 0, gastgivaregarden: 0 };
  const businessValueByWeek: number[] = [];
  const missingPerWeek: Array<{ week: number; missing: string[] }> = [];
  let lastRecordedWeek = 0;
  let cash1 = 0;
  let totalResult = 0, serviceDays = 0;
  for (let i = 0; i < days; i++) {
    const cal = calendarFor(s.day.dayNumber);
    if (!cal.isServiceDay) {
      s = reducer(s, { type: 'CLOSE_DAY' });
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
      continue;
    }
    const day = cal.dayNumber;
    // genvagMedProv får brons dag 4.
    if (strategy === 'genvagMedProv' && day === 4 && !s.medals?.stensota) {
      s = { ...s, medals: { ...s.medals, stensota: 'brons' } };
    }
    // ACCEPT_SHORTCUT_TOP_UP om erbjudet.
    if (s.economy.tookShortcut && !s.economy.shortcutTopUpTaken && foodtruckLoanTopUpSek(s) > 0) {
      s = reducer(s, { type: 'ACCEPT_SHORTCUT_TOP_UP' });
    }
    const newSpot = chooseSpot(s, strategy);
    if (newSpot && newSpot !== s.economy.truckSpot) s = reducer(s, { type: 'SET_TRUCK_SPOT', spot: newSpot });
    const curSpot = s.economy.truckSpot ?? 'torget';
    spotsUsed[curSpot] = (spotsUsed[curSpot] ?? 0) + 1;
    for (const a of morningBuys(s, strategy)) s = reducer(s, a);
    s = reducer(s, { type: 'TICK', dt: 0.1 });
    if (s.day.shortDateOffer) {
      const take = strategy === 'alltidMax' || strategy === 'alltidKortDatum';
      s = reducer(s, take ? { type: 'BUY_SHORT_DATE' } : { type: 'DECLINE_SHORT_DATE' });
    }
    s = reducer(s, { type: 'START_SERVICE' });
    s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === day);
    totalResult += er?.resultSek ?? 0;
    serviceDays++;
    s = reducer(s, { type: 'END_EVENING' });
    s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
    const nextWeek = calendarFor(s.day.dayNumber).week;
    if (nextWeek !== lastRecordedWeek) {
      businessValueByWeek.push(Math.round(businessValue(s).totalSek));
      if (lastRecordedWeek === 1 && cash1 === 0) cash1 = Math.round(s.cash);
      // ORDER 398 Del 1 — missingFor för steget just efter veckan slutar.
      missingPerWeek.push({ week: lastRecordedWeek, missing: missingFor(s, 'vinbar') });
      lastRecordedWeek = nextWeek;
    }
    if (weekVinbar === null && s.ladder?.offer?.to === 'vinbar') {
      weekVinbar = calendarFor(s.day.dayNumber).week;
      cashOnOffer = Math.round(s.cash);
      valueOnOffer = Math.round(businessValue(s).totalSek);
      priceVinbar = stepPriceSek('vinbar', s.medals);
      bankVinbar = maxBankLoanSek('vinbar', s.medals);
    }
  }
  if (cash1 === 0) cash1 = Math.round(s.cash);
  const resultSek = Math.round(totalResult / Math.max(1, serviceDays));
  return {
    weekVinbar, cashOnOffer, valueOnOffer, priceVinbar, bankVinbar, spotsUsed,
    businessValueByWeek, cash1, resultSek,
    reputationV6: Math.round(s.reputation * 100) / 100,
    ecoV6: Math.round(s.capitals.values.ecological * 100) / 100,
    missingPerWeek
  };
}

describe('ORDER 398 Del 1 + 2 — stegharness med sex spelartyper', () => {
  it('skriver reports/order398/ladder-harness.json (20 frön × 6 veckor)', { timeout: 10800000 }, () => {
    const seeds = Array.from({ length: 20 }, (_, i) => 500 + i);
    const DAYS = 6 * WEEK.daysPerWeek;
    const strategies: Strategy[] = ['kunnig', 'alltidMax', 'alltidKortDatum', 'genvagUtanProv', 'genvagMedProv', 'ignorerande'];
    const perStrategy: Record<Strategy, SeedResult[]> = {
      kunnig: [], alltidMax: [], alltidKortDatum: [], genvagUtanProv: [], genvagMedProv: [], ignorerande: []
    };
    for (const strategy of strategies) {
      for (const seed of seeds) {
        const t0 = Date.now();
        perStrategy[strategy].push(runSeed(seed, strategy, DAYS));
        console.log(`  ${strategy} seed ${seed}: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
      }
    }
    const summarize = (results: SeedResult[]) => {
      const reached = results.filter((r) => r.weekVinbar !== null);
      const weeks = reached.map((r) => r.weekVinbar as number);
      const mean = (xs: number[]) => xs.length === 0 ? 0 : Math.round(10 * xs.reduce((a, x) => a + x, 0) / xs.length) / 10;
      const avgResult = Math.round(results.reduce((a, r) => a + r.resultSek, 0) / results.length);
      const avgRep = Math.round(100 * results.reduce((a, r) => a + r.reputationV6, 0) / results.length) / 100;
      const avgEco = Math.round(100 * results.reduce((a, r) => a + r.ecoV6, 0) / results.length) / 100;
      const spots: Record<string, number> = {};
      for (const r of results) for (const [k, v] of Object.entries(r.spotsUsed)) spots[k] = (spots[k] ?? 0) + v;
      // Vanligaste stoppet över alla veckor över alla frön:
      const missingCount: Record<string, number> = {};
      for (const r of results) {
        const lastMissing = r.missingPerWeek[r.missingPerWeek.length - 1]?.missing ?? [];
        for (const m of lastMissing) missingCount[m] = (missingCount[m] ?? 0) + 1;
      }
      const topMissing = Object.entries(missingCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '-';
      return {
        reached: reached.length, total: results.length,
        meanWeekVinbar: weeks.length > 0 ? mean(weeks) : null,
        avgResultSek: avgResult,
        avgReputationV6: avgRep,
        avgEcoV6: avgEco,
        spots,
        topMissing,
        missingSummary: missingCount
      };
    };
    const summary = Object.fromEntries(strategies.map((st) => [st, summarize(perStrategy[st])]));
    const report = {
      asOf: new Date().toISOString(),
      note: 'ORDER 398 Del 1 + 2 — sex spelartyper, rättade buggar, per-vecka-missing.',
      seeds, daysPerSeed: DAYS, maxLoanShareOfPrice: LADDER.maxLoanShareOfPrice,
      perStrategy: summary
    };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order398');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'ladder-harness.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(summary, null, 2));
  });
});
