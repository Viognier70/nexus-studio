// ORDER 398 Del 3 (Anders 2026-12-18) — kritisk kvot per vara.
// Mät kritiska kvoten ur balance.ts och jämför kunnigs Slut/Få kvar/svinnandel
// före (prognos × 1,0) och efter (kvantil av efterfrågan motsvarande kritiska
// kvoten).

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
import {
  DISTRICTS, FOODTRUCK, TRUCK_ITEM_PACKS, TRUCK_INVENTORY, TRUCK_WASTE, WEEK
} from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

type Item = 'korv' | 'bread' | 'extras';
const ITEM_COST_SHARE: Record<Item, number> = { korv: 0.55, bread: 0.30, extras: 0.15 };

// ORDER 398 Del 3 — kritisk kvot per vara ur balance.ts.
// Marginalen = billSek − per-portion-kostnaden (goods).
// Overage (slängt) = per-portion-kostnad × (1 + feeShareOfGoods).
// Kritisk kvot = marginal / (marginal + overage).
function criticalRatio(item: Item): number {
  const costPerPortion = FOODTRUCK.billSek * FOODTRUCK.goodsShare;
  const itemCostShare = ITEM_COST_SHARE[item];
  // Allt räknat per vara (share av portion-kostnad + share av marginal):
  const costItem = costPerPortion * itemCostShare;
  const marginItem = (FOODTRUCK.billSek - costPerPortion) * itemCostShare;
  const overageItem = costItem * (1 + TRUCK_WASTE.feeShareOfGoods);
  return marginItem / (marginItem + overageItem);
}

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

// ORDER 398 Del 3 — kvantilen av efterfrågan (seated+walked) för samma
// veckodag de 4 senaste kvällarna, motsvarande den kritiska kvoten.
// Färre än 4 kvällar: använd de som finns och snitt × 1,1 första veckan.
function criticalRatioForecast(s: SimulationState, item: Item): number {
  const cal = calendarFor(s.day.dayNumber);
  const weather = truckWeatherForecast(s.seed ?? 0, s.day.dayNumber);
  const k = DISTRICTS.list.torget.weatherK?.[weather] ?? 1;
  const history = (s.economy.eveningHistory ?? [])
    .filter((h) => h.weekday === cal.weekday)
    .slice(-4);
  const demands = history.map((h) => h.demanded).sort((a, b) => a - b);
  if (demands.length === 0) {
    // Första veckan: prognos × 1,1 (som ORDER 396 Del 3).
    return plannedPlayerDemand(s) * k * 1.1;
  }
  const ratio = criticalRatio(item);
  // Linjär interpolation av kvantilen:
  const idx = ratio * (demands.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  const t = idx - lo;
  const quantile = demands[lo] + (demands[hi] - demands[lo]) * t;
  return quantile * k;
}

type Strategy = 'kunnigBefore' | 'kunnigAfter';
function morningBuys(s: SimulationState, strategy: Strategy): SimAction[] {
  if (strategy === 'kunnigBefore') {
    // ORDER 396 Del 3 — bröd × 1,0, korv × 1,15, extras × 1,1.
    const cal = calendarFor(s.day.dayNumber);
    const history = (s.economy.eveningHistory ?? []).filter((h) => h.weekday === cal.weekday);
    const base = history.length > 0
      ? history.reduce((a, h) => a + h.demanded, 0) / history.length
      : plannedPlayerDemand(s);
    const weather = truckWeatherForecast(s.seed ?? 0, s.day.dayNumber);
    const k = DISTRICTS.list.torget.weatherK?.[weather] ?? 1;
    const f = base * k * 1.1;
    return [
      ...fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv')),
      ...fillItemToTarget('bread', Math.ceil(f * 1.0), existingOf(s, 'bread')),
      ...fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))
    ];
  }
  // kunnigAfter: kritisk kvot per vara, kvantil av efterfrågan.
  return [
    ...fillItemToTarget('korv', Math.ceil(criticalRatioForecast(s, 'korv')), existingOf(s, 'korv')),
    ...fillItemToTarget('bread', Math.ceil(criticalRatioForecast(s, 'bread')), existingOf(s, 'bread')),
    ...fillItemToTarget('extras', Math.ceil(criticalRatioForecast(s, 'extras')), existingOf(s, 'extras'))
  ];
}

function runSeed(seed: number, strategy: Strategy, days: number): {
  avgResult: number; pctSlut: number; pctFaKvar: number; avgWasteShare: number;
} {
  let s = startInFoodtruck(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  let totalResult = 0, sluts = 0, faKvars = 0, wasteSum = 0, serviceDays = 0;
  for (let d = 0; d < days; d++) {
    const cal = calendarFor(s.day.dayNumber);
    if (!cal.isServiceDay) {
      s = reducer(s, { type: 'CLOSE_DAY' });
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
      continue;
    }
    const day = cal.dayNumber;
    for (const a of morningBuys(s, strategy)) s = reducer(s, a);
    s = reducer(s, { type: 'TICK', dt: 0.1 });
    if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
    s = reducer(s, { type: 'START_SERVICE' });
    s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === day);
    totalResult += er?.resultSek ?? 0;
    wasteSum += er?.wasteShare ?? s.day.wasteShare ?? 0;
    const leftAtClose = totalTruckPortions(s.day.truckInventory);
    if (s.day.truckSoldOutAt) sluts++;
    if (leftAtClose > 10) faKvars++;
    serviceDays++;
    s = reducer(s, { type: 'END_EVENING' });
    s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
  }
  return {
    avgResult: Math.round(totalResult / Math.max(1, serviceDays)),
    pctSlut: Math.round(100 * sluts / Math.max(1, serviceDays)),
    pctFaKvar: Math.round(100 * faKvars / Math.max(1, serviceDays)),
    avgWasteShare: Math.round(1000 * wasteSum / Math.max(1, serviceDays)) / 1000
  };
}

describe('ORDER 398 Del 3 — kunnig med kritisk kvot', () => {
  it('skriver reports/order398/critical-ratio.json (20 frön × 4v före/efter)', { timeout: 1800000 }, () => {
    const seeds = Array.from({ length: 20 }, (_, i) => 600 + i);
    const DAYS = 4 * WEEK.daysPerWeek;
    const before = seeds.map((seed) => runSeed(seed, 'kunnigBefore', DAYS));
    const after = seeds.map((seed) => runSeed(seed, 'kunnigAfter', DAYS));
    const mean = (xs: number[]) => Math.round(xs.reduce((a, x) => a + x, 0) / xs.length);
    const meanDec = (xs: number[]) => Math.round(1000 * xs.reduce((a, x) => a + x, 0) / xs.length) / 1000;
    const summary = {
      criticalRatios: {
        korv: Math.round(1000 * criticalRatio('korv')) / 1000,
        bread: Math.round(1000 * criticalRatio('bread')) / 1000,
        extras: Math.round(1000 * criticalRatio('extras')) / 1000
      },
      before: {
        avgResult: mean(before.map((b) => b.avgResult)),
        pctSlut: mean(before.map((b) => b.pctSlut)),
        pctFaKvar: mean(before.map((b) => b.pctFaKvar)),
        avgWasteShare: meanDec(before.map((b) => b.avgWasteShare))
      },
      after: {
        avgResult: mean(after.map((a) => a.avgResult)),
        pctSlut: mean(after.map((a) => a.pctSlut)),
        pctFaKvar: mean(after.map((a) => a.pctFaKvar)),
        avgWasteShare: meanDec(after.map((a) => a.avgWasteShare))
      }
    };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order398');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'critical-ratio.json'), JSON.stringify(summary, null, 2));
    console.log(JSON.stringify(summary, null, 2));
  });
});
