// ORDER 399 Del 1 (Anders 2026-12-18) — kritisk kvot PER VARA med hänsyn
// till hållbarhet. Korv (shelf 3) och tillbehör (shelf 7) blir över men
// säljs nästa kväll; bröd (shelf 1) slängs eller säljs som gårdagens bröd.
//
// Mät andelen av det inköpta som till slut slängs per vara med kunnig
// (prognos × 1,0 bröd från ORDER 396 Del 3) i 390-harnessen. Räkna sedan:
//   kritisk kvot per vara = (för lite) / (för lite + för mycket)
//   där "för lite" = marginal per portion
//   och "för mycket" = per-vara-kostnad × shareSlängs × (1 + feeShareOfGoods)
//                     + nöjdhetsförlust-proxy när sålt som gårdagens.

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
  DISTRICTS, FOODTRUCK, REPUTATION, TRUCK_ITEM_PACKS, TRUCK_INVENTORY, TRUCK_WASTE, WEEK
} from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

type Item = 'korv' | 'bread' | 'extras';
const ITEM_COST_SHARE: Record<Item, number> = { korv: 0.55, bread: 0.30, extras: 0.15 };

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

// ORDER 399 Del 1 §1-3 — kritisk kvot per vara (uppdaterad för stale-kostnad).
// För lite = marginal per portion.
// För mycket per vara:
//   per-vara-cost × shareSlängs × (1 + feeShareOfGoods)
//   + nöjdhets- och rykt-förlust per portion som säljs som gårdagens (bara bröd).
//
// Stale-kostnad per portion (bröd):
//   satCostKr = billSek × (1 − staleBreadSatisfaction)  — spelaren tappar
//     notans del som gäst-goodwill (gästen nöjer sig med stale bröd till 0,85).
//   repCostKr = (happyGain + unhappyCost) × REP_TO_KR — gästen både missar
//     happy-signalen OCH triggar unhappy. REP_TO_KR är en grov proxy
//     (1 rep-punkt ≈ 1000 kr i framtida intäkt, en veckas körning).
const REP_TO_KR = 1000;
const staleCostPerPortionKr = () =>
  FOODTRUCK.billSek * (1 - TRUCK_INVENTORY.staleBreadSatisfaction)
  + (REPUTATION.happyGain + REPUTATION.unhappyCost) * REP_TO_KR;

function criticalRatioPerItem(
  shareSlängs: Record<Item, number>,
  shareStaleSold: Record<Item, number>
): Record<Item, number> {
  const costPerPortion = FOODTRUCK.billSek * FOODTRUCK.goodsShare;
  const marginItem = (item: Item) => (FOODTRUCK.billSek - costPerPortion) * ITEM_COST_SHARE[item];
  const materialOverageItem = (item: Item) =>
    costPerPortion * ITEM_COST_SHARE[item] * shareSlängs[item] * (1 + TRUCK_WASTE.feeShareOfGoods);
  const staleOverageItem = (item: Item) =>
    item === 'bread' ? shareStaleSold[item] * staleCostPerPortionKr() : 0;
  const kvot = (item: Item) => {
    const under = marginItem(item);
    const over = materialOverageItem(item) + staleOverageItem(item);
    return under / (under + Math.max(1e-9, over));
  };
  return { korv: kvot('korv'), bread: kvot('bread'), extras: kvot('extras') };
}

// Del 1 §4 — kunnig fyller enligt kvantilen av efterfrågan motsvarande kvoten.
function kvantilFromHistory(s: SimulationState, kvot: number): number {
  const cal = calendarFor(s.day.dayNumber);
  const weather = truckWeatherForecast(s.seed ?? 0, s.day.dayNumber);
  const k = DISTRICTS.list.torget.weatherK?.[weather] ?? 1;
  const history = (s.economy.eveningHistory ?? [])
    .filter((h) => h.weekday === cal.weekday).slice(-4);
  const demands = history.map((h) => h.demanded).sort((a, b) => a - b);
  if (demands.length === 0) return plannedPlayerDemand(s) * k * 1.1;
  const idx = kvot * (demands.length - 1);
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  const t = idx - lo;
  return (demands[lo] + (demands[hi] - demands[lo]) * t) * k;
}

type Strategy = 'kunnigBefore' | 'kunnigAfter';
function morningBuys(s: SimulationState, strategy: Strategy, kvoter?: Record<Item, number>): SimAction[] {
  if (strategy === 'kunnigBefore') {
    const f = kunnigForecast(s);
    return [
      ...fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv')),
      ...fillItemToTarget('bread', Math.ceil(f * 1.0), existingOf(s, 'bread')),
      ...fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))
    ];
  }
  if (!kvoter) throw new Error('Kvoter saknas');
  return [
    ...fillItemToTarget('korv', Math.ceil(kvantilFromHistory(s, kvoter.korv)), existingOf(s, 'korv')),
    ...fillItemToTarget('bread', Math.ceil(kvantilFromHistory(s, kvoter.bread)), existingOf(s, 'bread')),
    ...fillItemToTarget('extras', Math.ceil(kvantilFromHistory(s, kvoter.extras)), existingOf(s, 'extras'))
  ];
}

function runSeed(seed: number, strategy: Strategy, days: number, kvoter?: Record<Item, number>): {
  avgResult: number; pctSlut: number; pctLagretTogSlut: number; pctHannInte: number;
  pctFaKvar: number; avgWasteShare: number;
  purchased: Record<Item, number>; wasted: Record<Item, number>;
  staleBreadServedPerDay: number;
  avgWalkedCount: number; avgSoldOutGuests: number;
  repV6: number | null;
} {
  let s = startInFoodtruck(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  let totalResult = 0, sluts = 0, faKvars = 0, wasteSum = 0, serviceDays = 0;
  let staleBreadSum = 0;
  let repV6: number | null = null;
  // ORDER 400 — split pctSlut i "lagret tog slut" vs "vagnen hann inte".
  let hannInteDays = 0, walkedSum = 0, soldOutGuestsSum = 0;
  const purchased: Record<Item, number> = { korv: 0, bread: 0, extras: 0 };
  const wasted: Record<Item, number> = { korv: 0, bread: 0, extras: 0 };
  for (let d = 0; d < days; d++) {
    const cal = calendarFor(s.day.dayNumber);
    if (!cal.isServiceDay) {
      s = reducer(s, { type: 'CLOSE_DAY' });
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
      continue;
    }
    const day = cal.dayNumber;
    const buys = morningBuys(s, strategy, kvoter);
    for (const b of buys) {
      if (b.type === 'BUY_TRUCK_ITEM_PACK') purchased[b.item] += TRUCK_ITEM_PACKS[b.item][b.pack];
    }
    for (const a of buys) s = reducer(s, a);
    s = reducer(s, { type: 'TICK', dt: 0.1 });
    if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
    s = reducer(s, { type: 'START_SERVICE' });
    s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === day);
    totalResult += er?.resultSek ?? 0;
    wasteSum += er?.wasteShare ?? s.day.wasteShare ?? 0;
    staleBreadSum += s.day.staleBreadServed ?? 0;
    // ORDER 400 — splitta Slut i "lagret tog slut" (soldOut) vs "vagnen hann
    // inte fler gäster" (walkedCount > soldOutGuests = kö/klock-walkouts).
    const dayWalked = s.day.walkedCount ?? 0;
    const daySoldOutGuests = s.day.soldOutGuests ?? 0;
    walkedSum += dayWalked;
    soldOutGuestsSum += daySoldOutGuests;
    if (dayWalked > daySoldOutGuests) hannInteDays++;
    const leftAtClose = totalTruckPortions(s.day.truckInventory);
    if (s.day.truckSoldOutAt) sluts++;
    if (leftAtClose > 10) faKvars++;
    serviceDays++;
    s = reducer(s, { type: 'END_EVENING' });
    const w = s.lastTruckWaste;
    if (w?.dayNumber === day && w.wastedPortionsByItem) {
      wasted.korv += w.wastedPortionsByItem.korv;
      wasted.bread += w.wastedPortionsByItem.bread;
      wasted.extras += w.wastedPortionsByItem.extras;
    }
    s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
    if (cal.week >= 6 && repV6 === null) repV6 = s.reputation;
  }
  return {
    avgResult: Math.round(totalResult / Math.max(1, serviceDays)),
    pctSlut: Math.round(100 * sluts / Math.max(1, serviceDays)),
    pctLagretTogSlut: Math.round(100 * sluts / Math.max(1, serviceDays)),
    pctHannInte: Math.round(100 * hannInteDays / Math.max(1, serviceDays)),
    pctFaKvar: Math.round(100 * faKvars / Math.max(1, serviceDays)),
    avgWasteShare: Math.round(1000 * wasteSum / Math.max(1, serviceDays)) / 1000,
    purchased, wasted,
    staleBreadServedPerDay: Math.round(10 * staleBreadSum / Math.max(1, serviceDays)) / 10,
    avgWalkedCount: Math.round(10 * walkedSum / Math.max(1, serviceDays)) / 10,
    avgSoldOutGuests: Math.round(10 * soldOutGuestsSum / Math.max(1, serviceDays)) / 10,
    repV6: repV6 !== null ? Math.round(1000 * repV6) / 1000 : s.reputation
  };
}

describe('ORDER 399 Del 1 — kritisk kvot per vara', () => {
  it('skriver reports/order399/critical-ratio-per-item.json', { timeout: 3600000 }, () => {
    const seeds = Array.from({ length: 20 }, (_, i) => 600 + i);
    // 6 veckor för att mäta rep v6 efter rättelsen.
    const DAYS = 6 * WEEK.daysPerWeek;
    // Fas 1: mät andelen slängt OCH andelen sold-as-stale per vara (bröd).
    const before = seeds.map((seed) => runSeed(seed, 'kunnigBefore', DAYS));
    const totals = { korv: 0, bread: 0, extras: 0 };
    const totalsW = { korv: 0, bread: 0, extras: 0 };
    let staleBreadTotal = 0, daysTotal = 0;
    for (const b of before) {
      totals.korv += b.purchased.korv;
      totals.bread += b.purchased.bread;
      totals.extras += b.purchased.extras;
      totalsW.korv += b.wasted.korv;
      totalsW.bread += b.wasted.bread;
      totalsW.extras += b.wasted.extras;
      // staleBreadServedPerDay × antal service-dagar (≈ 6w × 6 service/w = 36).
      staleBreadTotal += b.staleBreadServedPerDay * 36;
      daysTotal += 36;
    }
    const shareSlängs: Record<Item, number> = {
      korv: totalsW.korv / Math.max(1, totals.korv),
      bread: totalsW.bread / Math.max(1, totals.bread),
      extras: totalsW.extras / Math.max(1, totals.extras)
    };
    // shareStaleSold (bread): andelen av inköpt bröd som säljs som gårdagens.
    const shareStaleSold: Record<Item, number> = {
      korv: 0,
      bread: staleBreadTotal / Math.max(1, totals.bread),
      extras: 0
    };
    const kvoter = criticalRatioPerItem(shareSlängs, shareStaleSold);
    // Fas 2: kunnig med de nya kvantiliserade kvoterna.
    const after = seeds.map((seed) => runSeed(seed, 'kunnigAfter', DAYS, kvoter));
    const mean = (xs: number[]) => Math.round(xs.reduce((a, x) => a + x, 0) / xs.length);
    const meanDec = (xs: number[]) => Math.round(1000 * xs.reduce((a, x) => a + x, 0) / xs.length) / 1000;
    const summary = {
      shareSlängsPerVara: {
        korv: Math.round(1000 * shareSlängs.korv) / 1000,
        bread: Math.round(1000 * shareSlängs.bread) / 1000,
        extras: Math.round(1000 * shareSlängs.extras) / 1000
      },
      shareStaleSoldBread: Math.round(1000 * shareStaleSold.bread) / 1000,
      staleCostPerPortionKr: Math.round(10 * staleCostPerPortionKr()) / 10,
      criticalRatios: {
        korv: Math.round(1000 * kvoter.korv) / 1000,
        bread: Math.round(1000 * kvoter.bread) / 1000,
        extras: Math.round(1000 * kvoter.extras) / 1000
      },
      before: {
        avgResult: mean(before.map((b) => b.avgResult)),
        pctSlut: mean(before.map((b) => b.pctSlut)),
        pctLagretTogSlut: mean(before.map((b) => b.pctLagretTogSlut)),
        pctHannInte: mean(before.map((b) => b.pctHannInte)),
        pctFaKvar: mean(before.map((b) => b.pctFaKvar)),
        avgWasteShare: meanDec(before.map((b) => b.avgWasteShare)),
        staleBreadPerDay: meanDec(before.map((b) => b.staleBreadServedPerDay)),
        avgWalkedCount: meanDec(before.map((b) => b.avgWalkedCount)),
        avgSoldOutGuests: meanDec(before.map((b) => b.avgSoldOutGuests)),
        repV6: meanDec(before.map((b) => b.repV6 ?? 0))
      },
      after: {
        avgResult: mean(after.map((a) => a.avgResult)),
        pctSlut: mean(after.map((a) => a.pctSlut)),
        pctLagretTogSlut: mean(after.map((a) => a.pctLagretTogSlut)),
        pctHannInte: mean(after.map((a) => a.pctHannInte)),
        pctFaKvar: mean(after.map((a) => a.pctFaKvar)),
        avgWasteShare: meanDec(after.map((a) => a.avgWasteShare)),
        staleBreadPerDay: meanDec(after.map((a) => a.staleBreadServedPerDay)),
        avgWalkedCount: meanDec(after.map((a) => a.avgWalkedCount)),
        avgSoldOutGuests: meanDec(after.map((a) => a.avgSoldOutGuests)),
        repV6: meanDec(after.map((a) => a.repV6 ?? 0))
      }
    };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order399');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'critical-ratio-per-item.json'), JSON.stringify(summary, null, 2));
    console.log(JSON.stringify(summary, null, 2));
  });
});
