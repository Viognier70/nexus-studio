// ORDER 396 Del 5 (Anders 2026-12-18) — Studentkorven + kunnig med studentkorv.
// Två mätningar:
// 1) Studentmätningen från ORDER 395 Del 3 med vagnen-studentkorv vald:
//    andelen studenter som väljer vagnen.
// 2) 390-harness med spelartyp "kunnig med studentkorv" — resultat per kväll.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { bestVenueForGuestType, PLAYER_VENUE } from '../../../sim/village';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, TRUCK_INVENTORY, TRUCK_ITEM_PACKS, WEEK } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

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

function predictedStudentsPickPlayer(s: SimulationState): boolean {
  const winner = bestVenueForGuestType(s, 'student', 'torget');
  return winner === PLAYER_VENUE;
}

describe('ORDER 396 Del 5 — Studentkorven', () => {
  it('studentmätningen med vagnen-studentkorv (20 frön × 7 dagar)', { timeout: 600000 }, () => {
    const seeds = Array.from({ length: 20 }, (_, i) => 200 + i);
    let wins = 0, total = 0;
    for (const seed of seeds) {
      let s = startInFoodtruck(seed, 1);
      if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
      // Välj studentkorv som enda menyrad.
      s = reducer(s, { type: 'SET_MENU_ROWS', kind: 'vagnen', rowIds: ['vagnen-studentkorv'] });
      for (let d = 0; d < 7; d++) {
        const cal = calendarFor(s.day.dayNumber);
        if (!cal.isServiceDay) {
          s = reducer(s, { type: 'CLOSE_DAY' });
          s = reducer(s, { type: 'END_EVENING' });
          s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
          continue;
        }
        const day = cal.dayNumber;
        for (const a of fillItemToTarget('korv', 50, existingOf(s, 'korv'))) s = reducer(s, a);
        for (const a of fillItemToTarget('bread', 50, existingOf(s, 'bread'))) s = reducer(s, a);
        for (const a of fillItemToTarget('extras', 50, existingOf(s, 'extras'))) s = reducer(s, a);
        s = reducer(s, { type: 'TICK', dt: 0.1 });
        if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
        s = reducer(s, { type: 'START_SERVICE' });
        if (predictedStudentsPickPlayer(s)) wins++;
        total++;
        s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
        s = reducer(s, { type: 'END_EVENING' });
        s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
      }
    }
    const result = { wins, total, winRate: Math.round(100 * wins / total) + '%' };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order396');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'studentkorv-pick.json'), JSON.stringify(result, null, 2));
    console.log('studentkorv-pick:', result);
  });

  it('kunnig med studentkorv (20 frön × 2v)', { timeout: 1800000 }, () => {
    const seeds = Array.from({ length: 20 }, (_, i) => 200 + i);
    const DAYS = 2 * WEEK.daysPerWeek;
    const results: Array<{ seed: number; avgResultSek: number; avgStudents: number }> = [];
    for (const seed of seeds) {
      let s = startInFoodtruck(seed, 1);
      if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
      s = reducer(s, { type: 'SET_MENU_ROWS', kind: 'vagnen', rowIds: ['vagnen-studentkorv'] });
      let totalResult = 0, totalDays = 0, totalStudents = 0;
      for (let d = 0; d < DAYS; d++) {
        const cal = calendarFor(s.day.dayNumber);
        if (!cal.isServiceDay) {
          s = reducer(s, { type: 'CLOSE_DAY' });
          s = reducer(s, { type: 'END_EVENING' });
          s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
          continue;
        }
        const day = cal.dayNumber;
        const f = kunnigForecast(s);
        for (const a of fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv'))) s = reducer(s, a);
        for (const a of fillItemToTarget('bread', Math.ceil(f * 1.0), existingOf(s, 'bread'))) s = reducer(s, a);
        for (const a of fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))) s = reducer(s, a);
        s = reducer(s, { type: 'TICK', dt: 0.1 });
        if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
        s = reducer(s, { type: 'START_SERVICE' });
        s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
        const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === day);
        totalResult += er?.resultSek ?? 0;
        totalDays++;
        totalStudents += s.day.seatedTonight ?? 0;  // approx — seated includes all types
        s = reducer(s, { type: 'END_EVENING' });
        s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
      }
      results.push({ seed, avgResultSek: Math.round(totalResult / Math.max(1, totalDays)), avgStudents: Math.round(totalStudents / Math.max(1, totalDays)) });
    }
    const mean = (xs: number[]) => Math.round(xs.reduce((a, x) => a + x, 0) / xs.length);
    const summary = {
      n: seeds.length,
      meanResult: mean(results.map((r) => r.avgResultSek)),
      meanStudentsApprox: mean(results.map((r) => r.avgStudents))
    };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order396');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'kunnig-studentkorv.json'), JSON.stringify({ summary, results }, null, 2));
    console.log('kunnig-studentkorv:', summary);
  });
});
