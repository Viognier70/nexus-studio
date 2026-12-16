// ORDER 390E (Anders 2026-12-16) — harness för kort datum per spelartyp.
// Tre strategier: klokt (köper när prognosen är stark), alltid (köper alltid),
// aldrig (köper aldrig). Rapporterar partiet-såld-%, svinn och miljöavgift
// från korta datum, ekologiska poäng, resultatet per vecka.

import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { calendarFor } from '../../../sim/calendar';
type SDStrategy = 'klokt' | 'alltid' | 'aldrig';

interface SDEvening {
  seed: number;
  dayNumber: number;
  weekNumber: number;
  strategy: SDStrategy;
  offered: boolean;
  bought: boolean;
  shortDateSold: number;
  shortDateWasted: number;
  shortDateFullSell: boolean;  // sold == purchased (helt sålt)
  ecoEnd: number;
  resultSek: number;
  wasteFeeSek: number;
}

function runEvening(seed: number, strategy: SDStrategy, dayNumber: number): SDEvening {
  let s = startInFoodtruck(seed, dayNumber);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  // Standardinköp (2 storpack = 40 portioner, baslinje för demand ~50).
  s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'large' });
  s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'large' });

  // En tick i morgon-period triggar morgon-rollen av shortDateOffer.
  s = reducer(s, { type: 'TICK', dt: 0.1 });
  const offered = !!s.day.shortDateOffer;

  // ORDER 390 k5 §3 — den kunniga testspelaren köper kort datum bara när
  // prognosen för kvällen är STÖRRE än partiet plus det ordinarie lagret som
  // går ut. Regular bread shelf 1 = allt bröd kommer säljas idag eller imorgon;
  // för foodtruck ordinarie lager = 40. Erbjudandets storlek är 20 eller 40.
  let bought = false;
  if (offered) {
    const offerSize = s.day.shortDateOffer?.portions ?? 20;
    if (strategy === 'alltid') {
      s = reducer(s, { type: 'BUY_SHORT_DATE' });
      bought = true;
    } else if (strategy === 'klokt') {
      // k5 §3 — prognos ur history (samma veckodag, inkl walked) eller fallback.
      const weekday = calendarFor(dayNumber).weekday;
      const sameWeekday = (s.economy.eveningHistory ?? []).filter((h) => h.weekday === weekday);
      const forecast = sameWeekday.length > 0
        ? sameWeekday.reduce((a, h) => a + h.demanded, 0) / sameWeekday.length
        : plannedPlayerDemand(s);
      // Ordinarie lager som går ut i kväll = brödet från dag igår som nu är sista kvällen.
      // Med en-dags-fresh-sim finns inget gammalt; approximera med 0.
      const expiringToday = 0;
      // Köp bara om prognos > partiet + ordinarie-utgående.
      if (forecast > offerSize + expiringToday) {
        s = reducer(s, { type: 'BUY_SHORT_DATE' });
        bought = true;
      } else {
        s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
      }
    } else {
      s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
    }
  }

  // Kör kvällen.
  s = reducer(s, { type: 'START_SERVICE' });
  const result = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
  const er = (result.economy.eveningResults ?? []).find((e) => e.dayNumber === dayNumber);
  const transfer = result.day.transfer;
  const shortDateSold = result.day.shortDateSoldPortions ?? 0;
  const shortDateWasted = result.day.shortDateWastedPortions ?? 0;
  // ORDER 390 k5 §2 — shortDatePurchasedPortions sätts i reducer, använd den.
  // offer-objektet nollställs vid BUY_SHORT_DATE så pack-läsningen är inte säker.
  const purchased = s.day.shortDatePurchasedPortions ?? 0;
  return {
    seed,
    dayNumber,
    weekNumber: calendarFor(dayNumber).week,
    strategy,
    offered,
    bought,
    shortDateSold,
    shortDateWasted,
    shortDateFullSell: bought && purchased > 0 && shortDateSold >= purchased,
    ecoEnd: result.capitals.values.ecological,
    resultSek: er?.resultSek ?? 0,
    wasteFeeSek: transfer?.wasteFeeSek ?? 0
  };
}

function summarize(rows: SDEvening[], strategy: SDStrategy) {
  const n = rows.length;
  const offered = rows.filter((r) => r.offered).length;
  const bought = rows.filter((r) => r.bought).length;
  const fullSell = rows.filter((r) => r.shortDateFullSell).length;
  const avgSold = n === 0 ? 0 : rows.reduce((a, r) => a + r.shortDateSold, 0) / n;
  const avgWasted = n === 0 ? 0 : rows.reduce((a, r) => a + r.shortDateWasted, 0) / n;
  const avgEco = n === 0 ? 0 : rows.reduce((a, r) => a + r.ecoEnd, 0) / n;
  const totalResult = rows.reduce((a, r) => a + r.resultSek, 0);
  const totalWasteFee = rows.reduce((a, r) => a + r.wasteFeeSek, 0);
  const byWeek: Record<number, number> = {};
  for (const r of rows) {
    byWeek[r.weekNumber] = (byWeek[r.weekNumber] ?? 0) + r.resultSek;
  }
  return {
    strategy,
    n,
    offered,
    bought,
    fullSellPct: bought === 0 ? '0%' : Math.round((100 * fullSell) / bought) + '%',
    avgShortDateSold: Math.round(avgSold * 10) / 10,
    avgShortDateWasted: Math.round(avgWasted * 10) / 10,
    avgEcoEnd: Math.round(avgEco * 1000) / 1000,
    totalResultSek: Math.round(totalResult),
    totalWasteFeeSek: Math.round(totalWasteFee),
    weekResults: Object.entries(byWeek).map(([w, sum]) => ({ week: Number(w), sumSek: Math.round(sum) })).sort((a, b) => a.week - b.week)
  };
}

describe('ORDER 390E — harness för kort datum per spelartyp', () => {
  it('kör 20 frön × 4 veckor × 3 strategier och rapporterar tabellen', { timeout: 600000 }, () => {
    const SEEDS = Array.from({ length: 20 }, (_, i) => 200 + i);
    const STRATEGIES: SDStrategy[] = ['klokt', 'alltid', 'aldrig'];
    const SERVICE_DAYS: number[] = [];
    for (let d = 1; d <= 28; d++) if (calendarFor(d).isServiceDay) SERVICE_DAYS.push(d);

    const all: Record<SDStrategy, SDEvening[]> = { klokt: [], alltid: [], aldrig: [] };
    for (const strategy of STRATEGIES) {
      for (const seed of SEEDS) {
        for (const day of SERVICE_DAYS) {
          all[strategy].push(runEvening(seed, strategy, day));
        }
      }
    }

    const rows = STRATEGIES.map((s) => summarize(all[s], s));
    const report = {
      asOf: new Date().toISOString(),
      note: 'ORDER 390E — 20 frön × 4 veckor × 3 strategier för kort datum.',
      seeds: SEEDS,
      serviceDays: SERVICE_DAYS,
      rows,
      // Check: ingen variant vinner på alla mått.
      check: {
        resultLeader: [...rows].sort((a, b) => b.totalResultSek - a.totalResultSek)[0].strategy,
        ecoLeader: [...rows].sort((a, b) => b.avgEcoEnd - a.avgEcoEnd)[0].strategy,
        lowestWasteLeader: [...rows].sort((a, b) => a.totalWasteFeeSek - b.totalWasteFeeSek)[0].strategy
      }
    };

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order390');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'harness-table.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    expect(rows.length).toBe(3);
    expect(rows.every((r) => r.n > 0)).toBe(true);
  });
});
