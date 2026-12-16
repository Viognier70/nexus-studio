// ORDER 389F kalibreringsbeslut 4 punkt 1 (Anders 2026-12-16) — förklara
// varför alltid-max vinner. Dela upp resultatet för alltid-max vs kunnig i
// intäkt, varukostnad, svinn (dras den från kassan?), antal gäster, ryktets
// utveckling över de fyra veckorna.

import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { SITTING, INCIDENTS, CLOCK } from '../../../sim/balance';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { totalTruckPortions, truckPackDetails } from '../../../sim/truckInventory';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { calendarFor } from '../../../sim/calendar';
import { DISTRICTS } from '../../../sim/balance';
import { SAUSAGE } from '../../../sim/balance';
import type { SimulationState } from '../../types';

type PlayerType = 'kunnig' | 'alltid-max';

function largePack(): { type: 'BUY_TRUCK_PACK'; pack: 'large' } { return { type: 'BUY_TRUCK_PACK', pack: 'large' }; }
function smallPack(): { type: 'BUY_TRUCK_PACK'; pack: 'small' } { return { type: 'BUY_TRUCK_PACK', pack: 'small' }; }

function fillToTarget(target: number): Array<ReturnType<typeof largePack | typeof smallPack>> {
  const large = truckPackDetails('large').portions;
  const small = truckPackDetails('small').portions;
  const actions: Array<ReturnType<typeof largePack | typeof smallPack>> = [];
  let have = 0;
  while (have + large <= target + Math.floor(small / 2)) { actions.push(largePack()); have += large; }
  while (have < target) { actions.push(smallPack()); have += small; }
  return actions;
}

function buyFor(state: SimulationState, type: PlayerType, history: Array<{ guestsWanted: number; dayNumber: number; weekday: string }>): Array<ReturnType<typeof largePack | typeof smallPack>> {
  const large = truckPackDetails('large').portions;
  if (type === 'alltid-max') {
    const maxTarget = Math.ceil(90 / large) * large;
    return fillToTarget(maxTarget);
  }
  // kunnig
  const weekday = calendarFor(state.day.dayNumber).weekday;
  const sameWeekday = history.filter((h) => h.weekday === weekday);
  let baseForecast: number;
  if (sameWeekday.length > 0) {
    baseForecast = sameWeekday.reduce((a, h) => a + h.guestsWanted, 0) / sameWeekday.length;
  } else {
    baseForecast = plannedPlayerDemand(state);
  }
  const weatherKey = truckWeatherForecast(state.seed ?? 0, state.day.dayNumber);
  const weatherKMap = DISTRICTS.list.torget.weatherK;
  const weatherFactor = weatherKMap ? weatherKMap[weatherKey] : 1;
  const target = Math.ceil(baseForecast * weatherFactor * 1.1);
  return fillToTarget(target);
}

interface DiagRow {
  seed: number;
  dayNumber: number;
  weekday: string;
  weekNumber: number;
  type: PlayerType;
  cashMorning: number;
  cashEvening: number;
  resultSek: number;
  revenueSek: number;
  variableSek: number;
  wasteFeeSek: number;
  wastedPortions: number;
  wastedSek: number;
  startPortions: number;
  servedTonight: number;
  walkedCount: number;
  guestsWanted: number;
  reputationBefore: number;
  reputationAfter: number;
  poolArrivalsToday: number;
  truckByVillageLife: boolean;
}

function runEvening(seed: number, type: PlayerType, dayNumber: number, history: Array<{ guestsWanted: number; dayNumber: number; weekday: string }>): { row: DiagRow } {
  let s = startInFoodtruck(seed, dayNumber);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  const guestsWanted = plannedPlayerDemand(s);
  const cashMorning = s.cash;
  const reputationBefore = s.reputation;
  const actions = buyFor(s, type, history);
  for (const a of actions) s = reducer(s, a);
  const startPortions = totalTruckPortions(s.day.truckInventory);
  const opened = reducer(s, { type: 'START_SERVICE' });
  const result = tickUntil(opened, (x) => x.day.period === 'evening' || x.day.period === 'morning');
  const er = (result.economy.eveningResults ?? []).find((e) => e.dayNumber === dayNumber);
  const transfer = result.day.transfer;
  const row: DiagRow = {
    seed,
    dayNumber,
    weekday: calendarFor(dayNumber).weekday,
    weekNumber: calendarFor(dayNumber).week,
    type,
    cashMorning: Math.round(cashMorning),
    cashEvening: Math.round(result.cash),
    resultSek: er?.resultSek ?? 0,
    revenueSek: transfer?.revenueSek ?? 0,
    variableSek: transfer?.variableSek ?? 0,
    wasteFeeSek: transfer?.wasteFeeSek ?? 0,
    wastedPortions: result.lastTruckWaste?.wastedPortions ?? 0,
    wastedSek: result.lastTruckWaste?.wastedSek ?? 0,
    startPortions,
    servedTonight: result.day.seatedTonight ?? 0,
    walkedCount: result.day.walkedCount ?? 0,
    guestsWanted: Math.round(guestsWanted),
    reputationBefore,
    reputationAfter: result.reputation,
    poolArrivalsToday: result.day.arrivalsToday ?? 0,
    truckByVillageLife: !!result.day.truckByVillageLife
  };
  return { row };
}

describe('ORDER 389F kalibreringsbeslut 4 §1 — varför vinner alltid-max?', () => {
  it('kör några frön och dela upp resultatet per spelartyp', { timeout: 300000 }, () => {
    const SEEDS = [100, 101, 102];
    const TYPES: PlayerType[] = ['kunnig', 'alltid-max'];
    const SERVICE_DAYS: number[] = [];
    for (let d = 1; d <= 28; d++) if (calendarFor(d).isServiceDay) SERVICE_DAYS.push(d);
    const rows: DiagRow[] = [];
    for (const seed of SEEDS) {
      for (const type of TYPES) {
        const history: Array<{ guestsWanted: number; dayNumber: number; weekday: string }> = [];
        for (const day of SERVICE_DAYS) {
          const { row } = runEvening(seed, type, day, history);
          rows.push(row);
          history.push({ guestsWanted: row.guestsWanted, dayNumber: day, weekday: row.weekday });
        }
      }
    }

    // Aggregera per typ: totala intäkter, varukost, svinn-avgift (lastTruckWaste.wastedSek), antal gäster, walk, rykte.
    const byType: Record<PlayerType, { n: number; revenue: number; variable: number; wasteSek: number; wastedPortions: number; served: number; walked: number; result: number; repStart: number; repEnd: number; arrivals: number; repByWeek: Record<number, number[]> }> = {
      kunnig: { n: 0, revenue: 0, variable: 0, wasteSek: 0, wastedPortions: 0, served: 0, walked: 0, result: 0, repStart: 0, repEnd: 0, arrivals: 0, repByWeek: {} },
      'alltid-max': { n: 0, revenue: 0, variable: 0, wasteSek: 0, wastedPortions: 0, served: 0, walked: 0, result: 0, repStart: 0, repEnd: 0, arrivals: 0, repByWeek: {} }
    };
    for (const r of rows) {
      const b = byType[r.type];
      b.n += 1;
      b.revenue += r.revenueSek;
      b.variable += r.variableSek;
      b.wasteSek += r.wastedSek;
      b.wastedPortions += r.wastedPortions;
      b.served += r.servedTonight;
      b.walked += r.walkedCount;
      b.result += r.resultSek;
      b.arrivals += r.poolArrivalsToday;
      if (r.dayNumber === SERVICE_DAYS[0]) b.repStart += r.reputationBefore;
      if (r.dayNumber === SERVICE_DAYS[SERVICE_DAYS.length - 1]) b.repEnd += r.reputationAfter;
      if (!b.repByWeek[r.weekNumber]) b.repByWeek[r.weekNumber] = [];
      b.repByWeek[r.weekNumber].push(r.reputationAfter);
    }

    const out: Record<string, unknown> = { asOf: new Date().toISOString() };
    const breakdown: Record<string, unknown> = {};
    for (const t of TYPES) {
      const b = byType[t];
      const repPerWeek: Record<number, number> = {};
      for (const [w, arr] of Object.entries(b.repByWeek)) {
        repPerWeek[Number(w)] = Math.round((arr.reduce((a, x) => a + x, 0) / arr.length) * 1000) / 1000;
      }
      breakdown[t] = {
        n: b.n,
        totalRevenue: Math.round(b.revenue),
        totalVariable: Math.round(b.variable),
        totalWasteFeeSek_perTransfer: Math.round(b.wasteSek),
        totalWastedPortions: b.wastedPortions,
        totalResult: Math.round(b.result),
        avgServedTonight: Math.round(b.served / b.n * 10) / 10,
        avgWalked: Math.round(b.walked / b.n * 10) / 10,
        avgArrivalsToday: Math.round(b.arrivals / b.n * 10) / 10,
        avgReputationStart: Math.round(b.repStart / SEEDS.length * 1000) / 1000,
        avgReputationEnd: Math.round(b.repEnd / SEEDS.length * 1000) / 1000,
        reputationPerWeek: repPerWeek,
        // Intäkt minus varukost: täckningsbidrag per spelartyp
        contribution: Math.round(b.revenue - b.variable),
        // Svinn-kostnaden som räknad: antal svinn × perPortionSek
        wasteCostEstimate: Math.round(b.wastedPortions * (95 * 0.35))
      };
    }
    out.breakdown = breakdown;

    // Vinnar-skillnaden
    const k = byType.kunnig;
    const m = byType['alltid-max'];
    out.delta = {
      resultDiff: Math.round(m.result - k.result),
      revenueDiff: Math.round(m.revenue - k.revenue),
      variableDiff: Math.round(m.variable - k.variable),
      walkedDiff: Math.round((m.walked - k.walked) * 10) / 10,
      servedDiff: Math.round((m.served - k.served) * 10) / 10,
      // Räkna: om alltid-max intäkt − varukost > kunnig intäkt − varukost, då vinner täckningsbidraget.
      contributionDiff: Math.round((m.revenue - m.variable) - (k.revenue - k.variable))
    };

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order389');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'diag-k4-varfor-vinner-max.json'), JSON.stringify(out, null, 2));
    console.log(JSON.stringify(out, null, 2));
    expect(rows.length).toBeGreaterThan(0);
    // Dummy — bara smoketest
    void CLOCK; void INCIDENTS; void SITTING; void SAUSAGE;
  });
});
