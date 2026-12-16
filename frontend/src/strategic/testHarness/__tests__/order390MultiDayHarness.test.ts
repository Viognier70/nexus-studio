// ORDER 390 k5 §4 (Anders 2026-12-17) — flerdags-harness som kör samma
// spelartyp 4 veckor i följd. Lagret carriar över, gårdagens bröd straffas,
// alltid-max tappar nöjdhet, och klokt-regeln blir meningsfull eftersom
// förra kvällens brödparti faktiskt går ut i kväll.
//
// Jämfört med order390Harness.test.ts (fresh-per-day): denna visar
// dynamiker som bara uppstår över tid — svinn, stale-bread, och att
// över-inköp sänker ekonomiskt och ekologiskt kapital kväll efter kväll.
//
// Fyra strategier (se k5 §3 + §4):
//   kunnig           — standardinköp (en storpack = 20 portioner, 2 på
//                      hög-dagar), köper kort datum bara om prognosen >
//                      befintliga + offerSize och inget bröd går ut i kväll.
//   alltidMax        — tre storpack per morgon (60 portioner).
//   alltidKortDatum  — standardinköp + alltid kort datum.
//   ignorerande      — fem storpack per morgon (100 portioner, över taket),
//                      aldrig kort datum.
//
// Mäter per kväll: revenue, result, wasteFeeSek, shortDateSoldPortions,
// shortDateWastedPortions, staleBreadServed, kitchenPercent, ecological.

import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { totalTruckPortions } from '../../../sim/truckInventory';
import type { SimulationState, SimAction } from '../../types';

type Strategy = 'kunnig' | 'alltidMax' | 'alltidKortDatum' | 'ignorerande';

interface EveningMetric {
  seed: number;
  strategy: Strategy;
  dayNumber: number;
  weekday: string;
  weekNumber: number;
  startPortions: number;
  purchasedToday: number;      // portioner inköpta denna morgon (storpack × 20 + småpack × 5)
  offered: boolean;
  bought: boolean;
  shortDatePurchased: number;
  shortDateSold: number;
  shortDateWasted: number;
  staleBreadServed: number;
  revenueSek: number;
  wasteFeeSek: number;
  resultSek: number;
  ecologicalEnd: number;
  leftAtClose: number;
  wastedPortionsTotal: number;
}

function kloktDecision(s: SimulationState): boolean {
  if (!s.day.shortDateOffer) return false;
  const day = s.day.dayNumber;
  const inv = s.day.truckInventory;
  const breadExpiring = (inv?.lots ?? []).filter((l) => l.item === 'bread' && l.lastEvening === day).reduce((a, l) => a + l.portions, 0);
  if (breadExpiring > 0) return false;
  const weekday = calendarFor(day).weekday;
  const history = (s.economy.eveningHistory ?? []).filter((h) => h.weekday === weekday);
  const forecast = history.length > 0
    ? history.reduce((a, h) => a + h.demanded, 0) / history.length
    : plannedPlayerDemand(s);
  const totalExisting = totalTruckPortions(inv);
  const offerSize = s.day.shortDateOffer.portions ?? 20;
  return forecast > totalExisting + offerSize;
}

function morningBuys(strategy: Strategy): SimAction[] {
  if (strategy === 'alltidMax') return [
    { type: 'BUY_TRUCK_PACK', pack: 'large' },
    { type: 'BUY_TRUCK_PACK', pack: 'large' },
    { type: 'BUY_TRUCK_PACK', pack: 'large' }
  ];
  if (strategy === 'ignorerande') return [
    { type: 'BUY_TRUCK_PACK', pack: 'large' },
    { type: 'BUY_TRUCK_PACK', pack: 'large' },
    { type: 'BUY_TRUCK_PACK', pack: 'large' },
    { type: 'BUY_TRUCK_PACK', pack: 'large' },
    { type: 'BUY_TRUCK_PACK', pack: 'large' }
  ];
  // kunnig + alltidKortDatum: en storpack på svaga dagar, två på helg-fredagar.
  return [{ type: 'BUY_TRUCK_PACK', pack: 'large' }];
}

function wantsShortDate(strategy: Strategy, s: SimulationState): boolean {
  if (strategy === 'ignorerande') return false;
  if (strategy === 'alltidMax' || strategy === 'alltidKortDatum') return true;
  return kloktDecision(s);
}

function portionsFromBuys(buys: SimAction[]): number {
  let n = 0;
  for (const b of buys) {
    if (b.type === 'BUY_TRUCK_PACK') {
      n += b.pack === 'large' ? 20 : 5;
    }
  }
  return n;
}

function runOneDay(state: SimulationState, strategy: Strategy, seed: number): { next: SimulationState; metric: EveningMetric } {
  let s = state;
  const dayNumber = s.day.dayNumber;
  const weekday = calendarFor(dayNumber).weekday;
  const weekNumber = calendarFor(dayNumber).week;

  // Morgonens inköp.
  const buys = morningBuys(strategy);
  for (const a of buys) s = reducer(s, a);
  const purchasedToday = portionsFromBuys(buys);

  // En tick triggar morgon-rollen av shortDateOffer.
  s = reducer(s, { type: 'TICK', dt: 0.1 });
  const offered = !!s.day.shortDateOffer;

  let bought = false;
  if (offered && wantsShortDate(strategy, s)) {
    s = reducer(s, { type: 'BUY_SHORT_DATE' });
    bought = true;
  } else if (offered) {
    s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
  }
  const shortDatePurchased = s.day.shortDatePurchasedPortions ?? 0;

  const startPortions = totalTruckPortions(s.day.truckInventory);

  // Kör kvällen.
  s = reducer(s, { type: 'START_SERVICE' });
  s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');

  // Mät utfallet.
  const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === dayNumber);
  const transfer = s.day.transfer;
  const wasteFeeSek = transfer?.wasteFeeSek ?? 0;
  const shortDateSold = s.day.shortDateSoldPortions ?? 0;
  const shortDateWasted = s.day.shortDateWastedPortions ?? 0;
  const staleBreadServed = s.day.staleBreadServed ?? 0;
  const resultSek = er?.resultSek ?? 0;
  const revenueSek = transfer?.revenueSek ?? 0;
  const leftAtClose = totalTruckPortions(s.day.truckInventory);
  const wastedPortionsTotal = s.lastTruckWaste?.dayNumber === dayNumber
    ? s.lastTruckWaste.wastedPortions
    : 0;
  const ecologicalEnd = s.capitals.values.ecological;

  const metric: EveningMetric = {
    seed,
    strategy,
    dayNumber,
    weekday,
    weekNumber,
    startPortions,
    purchasedToday,
    offered,
    bought,
    shortDatePurchased,
    shortDateSold,
    shortDateWasted,
    staleBreadServed,
    revenueSek,
    wasteFeeSek,
    resultSek,
    ecologicalEnd,
    leftAtClose,
    wastedPortionsTotal
  };

  // Rolla fram till nästa morgon.
  s = reducer(s, { type: 'END_EVENING' });
  s = tickUntil(s, (x) => x.day.dayNumber > dayNumber && x.day.period === 'morning');

  return { next: s, metric };
}

function runSeed(seed: number, strategy: Strategy, days: number): EveningMetric[] {
  let s = startInFoodtruck(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  const metrics: EveningMetric[] = [];
  for (let i = 0; i < days; i++) {
    const cal = calendarFor(s.day.dayNumber);
    if (!cal.isServiceDay) {
      // Rolla förbi vilodag.
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
      continue;
    }
    const { next, metric } = runOneDay(s, strategy, seed);
    s = next;
    metrics.push(metric);
  }
  return metrics;
}

interface StratRow {
  strategy: Strategy;
  n: number;
  avgRevenue: number;
  avgResult: number;
  avgWasteFee: number;
  totalShortDateSold: number;
  totalShortDateWasted: number;
  totalStaleBread: number;
  avgEcologicalEnd: number;
  pctOut: number;        // % dagar vagnen tog slut
  pctLeftover10: number; // % dagar med > 10 portioner kvar
  avgKitchenPct: number;
}

function summarize(metrics: EveningMetric[], strategy: Strategy): StratRow {
  const n = metrics.length;
  const pct = (x: number) => n === 0 ? 0 : Math.round((100 * x) / n);
  const sum = (sel: (m: EveningMetric) => number) => metrics.reduce((a, m) => a + sel(m), 0);
  const kitchenRatio = metrics.map((m) => m.revenueSek > 0 ? (m.revenueSek - m.resultSek) / m.revenueSek : 0);
  const avgKitchen = kitchenRatio.length > 0 ? kitchenRatio.reduce((a, r) => a + r, 0) / kitchenRatio.length : 0;
  return {
    strategy,
    n,
    avgRevenue: Math.round(sum((m) => m.revenueSek) / Math.max(1, n)),
    avgResult: Math.round(sum((m) => m.resultSek) / Math.max(1, n)),
    avgWasteFee: Math.round(sum((m) => m.wasteFeeSek) / Math.max(1, n)),
    totalShortDateSold: sum((m) => m.shortDateSold),
    totalShortDateWasted: sum((m) => m.shortDateWasted),
    totalStaleBread: sum((m) => m.staleBreadServed),
    avgEcologicalEnd: Math.round((metrics.reduce((a, m) => a + m.ecologicalEnd, 0) / Math.max(1, n)) * 1000) / 1000,
    pctOut: pct(metrics.filter((m) => m.leftAtClose === 0 && m.wastedPortionsTotal === 0).length),
    pctLeftover10: pct(metrics.filter((m) => m.wastedPortionsTotal > 10).length),
    avgKitchenPct: Math.round(avgKitchen * 1000) / 1000
  };
}

describe('ORDER 390 k5 §4 — flerdags-harness med inventory-carry', () => {
  it('kör 4 frön × 14 dagar × 4 strategier och rapporterar tabellen', { timeout: 900000 }, () => {
    const SEEDS = Array.from({ length: 4 }, (_, i) => 200 + i);
    const DAYS = 14; // 2 veckor av tjänstdagar inkl vilodagar.
    const STRATEGIES: Strategy[] = ['kunnig', 'alltidMax', 'alltidKortDatum', 'ignorerande'];

    const perStrategy: Record<Strategy, EveningMetric[]> = {
      kunnig: [], alltidMax: [], alltidKortDatum: [], ignorerande: []
    };
    for (const strategy of STRATEGIES) {
      for (const seed of SEEDS) {
        const start = Date.now();
        perStrategy[strategy].push(...runSeed(seed, strategy, DAYS));
        const took = Math.round((Date.now() - start) / 100) / 10;
        console.log(`  ${strategy} seed ${seed}: ${took}s`);
      }
    }

    const rows = STRATEGIES.map((st) => summarize(perStrategy[st], st));
    const kunnig = rows.find((r) => r.strategy === 'kunnig')!;
    const alltidMax = rows.find((r) => r.strategy === 'alltidMax')!;
    const alltidKort = rows.find((r) => r.strategy === 'alltidKortDatum')!;
    const ignorerande = rows.find((r) => r.strategy === 'ignorerande')!;

    const totalResult = (st: StratRow) => st.avgResult * st.n;

    const goals = {
      alltidMax_mindre_an_kunnig: totalResult(alltidMax) < totalResult(kunnig),
      alltidKortDatum_mindre_an_kunnig: totalResult(alltidKort) < totalResult(kunnig),
      ignorerande_mindre_an_kunnig: totalResult(ignorerande) < totalResult(kunnig),
      inte_dominant_pa_alla_mått: !(
        alltidMax.avgResult >= kunnig.avgResult &&
        alltidMax.avgEcologicalEnd >= kunnig.avgEcologicalEnd &&
        alltidMax.avgWasteFee <= kunnig.avgWasteFee
      )
    };

    const report = {
      asOf: new Date().toISOString(),
      note: 'ORDER 390 k5 §4 — flerdags-harness med inventory-carry (runOneDay-loop)',
      seeds: SEEDS,
      days: DAYS,
      rows,
      goals,
      perDayFirstSeed: {
        kunnig: perStrategy.kunnig.filter((m) => m.seed === SEEDS[0]).map((m) => ({
          day: m.dayNumber, weekday: m.weekday, startPortions: m.startPortions,
          purchased: m.purchasedToday, offered: m.offered, bought: m.bought,
          shortDateSold: m.shortDateSold, shortDateWasted: m.shortDateWasted,
          staleBread: m.staleBreadServed, revenue: m.revenueSek,
          result: m.resultSek, wasteFee: m.wasteFeeSek, wasted: m.wastedPortionsTotal
        })),
        alltidMax: perStrategy.alltidMax.filter((m) => m.seed === SEEDS[0]).map((m) => ({
          day: m.dayNumber, weekday: m.weekday, startPortions: m.startPortions,
          purchased: m.purchasedToday, offered: m.offered, bought: m.bought,
          shortDateSold: m.shortDateSold, shortDateWasted: m.shortDateWasted,
          staleBread: m.staleBreadServed, revenue: m.revenueSek,
          result: m.resultSek, wasteFee: m.wasteFeeSek, wasted: m.wastedPortionsTotal
        }))
      }
    };

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order390');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'multiday-harness.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ rows, goals }, null, 2));
    expect(rows.length).toBe(4);
  });
});
