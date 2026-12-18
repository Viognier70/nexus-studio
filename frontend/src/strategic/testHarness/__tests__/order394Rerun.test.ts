// ORDER 394 Del 4 (Anders 2026-12-17) — kör om 390 + 391F med:
// - nya rykte-kalibreringen (REPUTATION.eveningCap, happyGain, unhappyCost)
// - kunnig slänger gårdagens bröd när den köper färskt (Del 2 regel 4)
// - alltidMax och ignorerande slänger aldrig (Del 2 regel 5)
// - snittrykte vid veckans slut (vecka 1–4) läggs till i båda tabellerna.
//
// Minimal rerun: 20 frön × 4 veckor, 4 strategier (kunnig, alltidMax,
// alltidKortDatum, ignorerande). Mätning per kväll: result, slut, få kvar,
// svinn, gårdagens bröd, kitchen%, wasteShare, eco, rep. Rep samplas vid
// veckans sista tjänstedag.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { totalTruckPortions } from '../../../sim/truckInventory';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, FOODTRUCK, WEEK, TRUCK_ITEM_PACKS, TRUCK_INVENTORY } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

type Strategy = 'kunnig' | 'alltidMax' | 'alltidKortDatum' | 'ignorerande';
type Item = 'korv' | 'bread' | 'extras';

function fillItemToTarget(item: Item, target: number): SimAction[] {
  const actions: SimAction[] = [];
  const sizes = TRUCK_ITEM_PACKS[item];
  let have = 0;
  while (have + sizes.large <= target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' }); have += sizes.large; }
  while (have < target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' }); have += sizes.small; }
  return actions;
}

function existingOfItem(s: SimulationState, item: Item): number {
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

// ORDER 396 Del 3 — kunnig slänger gårdagens bröd BARA när det färska brödet
// räcker för prognosen. Annars serveras gårdagens bröd först (FEFO naturligt).
function discardYesterdayBreadIfFreshCovers(s: SimulationState, forecast: number): SimulationState {
  const day = s.day.dayNumber;
  const lots = s.day.truckInventory?.lots ?? [];
  const freshBread = lots
    .filter((l) => l.item === 'bread' && l.boughtOn === day)
    .reduce((a, l) => a + l.portions, 0);
  if (freshBread < forecast) return s;
  const stale = lots.filter((l) => l.item === 'bread' && l.boughtOn < day);
  let next = s;
  for (const l of stale) {
    next = reducer(next, { type: 'DISCARD_TRUCK_LOT', item: 'bread', boughtOn: l.boughtOn, lastEvening: l.lastEvening });
  }
  return next;
}

function morningBuys(s: SimulationState, strategy: Strategy): { s: SimulationState; purchased: number } {
  let state = s;
  const forecast = kunnigForecast(state);
  // ORDER 396 Del 3 — kunnig: köp färskt FÖRST, slänga sedan bara om färskt räcker.
  // Men eftersom vi ännu inte köpt så tittar vi på det FÖRE-fyllda lagret + prognos.
  // Vi gör slängningen EFTER inköp.
  const boughtByItem: Record<Item, number> = { korv: 0, bread: 0, extras: 0 };

  let buys: SimAction[];
  if (strategy === 'alltidMax') {
    buys = (['korv', 'bread', 'extras'] as const)
      .flatMap((item) => fillItemToTarget(item, Math.max(0, FOODTRUCK.capPerEvening - existingOfItem(state, item))));
  } else if (strategy === 'ignorerande') {
    buys = [
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'bread', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'bread', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' }
    ];
  } else {
    // kunnig / alltidKortDatum: prognos-baserat per vara.
    // ORDER 396 Del 3 — bröd × 1,0 (låst).
    const korvTarget = Math.ceil(forecast * 1.15);
    const breadTarget = Math.ceil(forecast * 1.0);
    const extrasTarget = Math.ceil(forecast * 1.1);
    buys = [
      ...fillItemToTarget('korv', Math.max(0, korvTarget - existingOfItem(state, 'korv'))),
      ...fillItemToTarget('bread', Math.max(0, breadTarget - existingOfItem(state, 'bread'))),
      ...fillItemToTarget('extras', Math.max(0, extrasTarget - existingOfItem(state, 'extras')))
    ];
  }
  for (const b of buys) {
    if (b.type === 'BUY_TRUCK_ITEM_PACK') boughtByItem[b.item] += TRUCK_ITEM_PACKS[b.item][b.pack];
  }
  for (const a of buys) state = reducer(state, a);
  // ORDER 396 Del 3 — efter inköp: kunnig slänger gårdagens bröd BARA om färskt räcker.
  if (strategy === 'kunnig') state = discardYesterdayBreadIfFreshCovers(state, forecast);
  return { s: state, purchased: Math.min(boughtByItem.korv, boughtByItem.bread, boughtByItem.extras) };
}

interface DayRow {
  seed: number;
  strategy: Strategy;
  dayNumber: number;
  weekday: string;
  week: number;
  purchasedPortions: number;
  resultSek: number;
  staleBreadServed: number;
  leftAtClose: number;
  soldOut: boolean;
  farKvar: boolean;
  wasteShare: number;
  ecologicalEnd: number;
  reputationEnd: number;
  isWeekEnd: boolean;  // sista servicedagen i veckan (sön i WEEK.weekdays)
}

function runOneDay(state: SimulationState, strategy: Strategy, seed: number): { next: SimulationState; row: DayRow } {
  const day = state.day.dayNumber;
  const cal = calendarFor(day);
  const { s: afterBuys, purchased } = morningBuys(state, strategy);
  let s = afterBuys;
  s = reducer(s, { type: 'TICK', dt: 0.1 });
  if (s.day.shortDateOffer) {
    const take = strategy === 'alltidMax' || strategy === 'alltidKortDatum';
    s = reducer(s, take ? { type: 'BUY_SHORT_DATE' } : { type: 'DECLINE_SHORT_DATE' });
  }
  s = reducer(s, { type: 'START_SERVICE' });
  s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');

  const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === day);
  const leftAtClose = totalTruckPortions(s.day.truckInventory);
  const soldOut = !!s.day.truckSoldOutAt;
  const isWeekEnd = cal.weekday === 'sun';
  const row: DayRow = {
    seed,
    strategy,
    dayNumber: day,
    weekday: cal.weekday,
    week: cal.week,
    purchasedPortions: purchased,
    resultSek: er?.resultSek ?? 0,
    staleBreadServed: s.day.staleBreadServed ?? 0,
    leftAtClose,
    soldOut,
    farKvar: leftAtClose > 10,
    wasteShare: s.day.wasteShare ?? 0,
    ecologicalEnd: s.capitals.values.ecological,
    reputationEnd: Math.round(s.reputation * 1000) / 1000,
    isWeekEnd
  };
  s = reducer(s, { type: 'END_EVENING' });
  s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
  return { next: s, row };
}

function runSeed(seed: number, strategy: Strategy, days: number): DayRow[] {
  let s = startInFoodtruck(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  const rows: DayRow[] = [];
  for (let i = 0; i < days; i++) {
    const cal = calendarFor(s.day.dayNumber);
    if (!cal.isServiceDay) {
      s = reducer(s, { type: 'CLOSE_DAY' });
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
      continue;
    }
    const { next, row } = runOneDay(s, strategy, seed);
    s = next;
    rows.push(row);
  }
  return rows;
}

interface StratSummary {
  strategy: Strategy;
  n: number;
  avgResultSek: number;
  pctSlut: number;
  pctFaKvar: number;
  avgStaleBread: number;
  avgWasteShare: number;
  avgEcoEnd: number;
  avgRepEnd: number;
  avgPurchased: number;
  repByWeek: { week1: number; week2: number; week3: number; week4: number };
}

function summarize(rows: DayRow[], strategy: Strategy): StratSummary {
  const n = rows.length || 1;
  const pct = (x: number) => Math.round((100 * x) / n);
  const avg = (sel: (r: DayRow) => number) => Math.round((rows.reduce((a, r) => a + sel(r), 0) / n) * 1000) / 1000;
  // ORDER 394 Del 4 — snittrykte vid veckans slut: använd den sista
  // servicedagen per (seed, week) eftersom söndagen är stängd (closedDay).
  const avgRepAtWeek = (w: number) => {
    const wsRows = rows.filter((r) => r.week === w);
    const bySeedLast = new Map<number, DayRow>();
    for (const r of wsRows) {
      const prev = bySeedLast.get(r.seed);
      if (!prev || r.dayNumber > prev.dayNumber) bySeedLast.set(r.seed, r);
    }
    const vals = Array.from(bySeedLast.values()).map((r) => r.reputationEnd);
    return vals.length > 0 ? Math.round((vals.reduce((a, v) => a + v, 0) / vals.length) * 1000) / 1000 : 0;
  };
  return {
    strategy,
    n,
    avgResultSek: Math.round(rows.reduce((a, r) => a + r.resultSek, 0) / n),
    pctSlut: pct(rows.filter((r) => r.soldOut).length),
    pctFaKvar: pct(rows.filter((r) => r.farKvar).length),
    avgStaleBread: avg((r) => r.staleBreadServed),
    avgWasteShare: avg((r) => r.wasteShare),
    avgEcoEnd: avg((r) => r.ecologicalEnd),
    avgRepEnd: avg((r) => r.reputationEnd),
    avgPurchased: avg((r) => r.purchasedPortions),
    repByWeek: { week1: avgRepAtWeek(1), week2: avgRepAtWeek(2), week3: avgRepAtWeek(3), week4: avgRepAtWeek(4) }
  };
}

describe('ORDER 394 Del 4 — kör om 390 + 391F med rep per vecka', () => {
  it('skriver tabellen till reports/order394/rerun.json', { timeout: 4800000 }, () => {
    // ORDER 395 Del 4 — 20 frön per spec.
    const SEEDS = Array.from({ length: 20 }, (_, i) => 300 + i);
    const DAYS = 4 * WEEK.daysPerWeek;
    const STRATEGIES: Strategy[] = ['kunnig', 'alltidMax', 'alltidKortDatum', 'ignorerande'];
    const perStrategy: Record<Strategy, DayRow[]> = {
      kunnig: [], alltidMax: [], alltidKortDatum: [], ignorerande: []
    };
    for (const strategy of STRATEGIES) {
      for (const seed of SEEDS) {
        const t0 = Date.now();
        perStrategy[strategy].push(...runSeed(seed, strategy, DAYS));
        console.log(`  ${strategy} seed ${seed}: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
      }
    }
    const rows = STRATEGIES.map((st) => summarize(perStrategy[st], st));
    const report = {
      asOf: new Date().toISOString(),
      note: 'ORDER 394 Del 4 — kör om 390/391F med nya rykte-kalibreringen + kunnig slänger gårdagens bröd',
      seeds: SEEDS,
      days: DAYS,
      strategies: STRATEGIES,
      rows
    };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order394');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'rerun.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(rows, null, 2));
  });
});
