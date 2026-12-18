// ORDER 397 Del 4 (Anders 2026-12-18) — kalibrera studentTasteK per plats.
// Mäter: kunnig med/utan studentkorv-raden vald, per plats (Torget,
// Prästgatan, Campus, Gästgivaregården). 10 frön × 7 dagar per cell.
// Rapporterar resultat + andel studenter som väljer vagnen.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, TRUCK_INVENTORY, TRUCK_ITEM_PACKS } from '../../../sim/balance';
import { bestVenueForGuestType, PLAYER_VENUE } from '../../../sim/village';
import type { SimulationState, SimAction } from '../../types';
import type { TruckSpotId } from '../../../sim/districts';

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

function runWeek(seed: number, spot: TruckSpotId, withStudentkorv: boolean): { result: number; studentWins: number; days: number } {
  let s = startInFoodtruck(seed, 1);
  // Behöver kalastorget brons för gastgivaregarden silver? Ignorera, bara stensota brons.
  // För att nå gastgivaregarden/campus/sjon krävs brons i stensota — redan satt.
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  // Välj menyrad: studentkorv eller en jämförbar baseline (allergenrad).
  const row = withStudentkorv ? 'vagnen-studentkorv' : 'vagnen-allergener';
  s = reducer(s, { type: 'SET_MENU_ROWS', kind: 'vagnen', rowIds: [row] });
  // Flytta vagnen till önskad plats (Torget är default).
  if (spot !== 'torget') {
    // For Gästgivaregården krävs silver; för den testen använder vi silver
    // i stensota direkt.
    if (spot === 'gastgivaregarden') s = { ...s, medals: { ...s.medals, stensota: 'silver' } };
    const r = reducer(s, { type: 'SET_TRUCK_SPOT', spot });
    // If set failed (locked), stay on current spot and note it.
    if (r.economy.truckSpot === spot) s = r;
  }
  let total = 0, days = 0, studentWins = 0;
  for (let d = 0; d < 7; d++) {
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
    const w = bestVenueForGuestType(s, 'student', 'torget');
    if (w === PLAYER_VENUE) studentWins++;
    days++;
    s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === day);
    total += er?.resultSek ?? 0;
    s = reducer(s, { type: 'END_EVENING' });
    s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
  }
  return { result: Math.round(total / Math.max(1, days)), studentWins, days };
}

describe('ORDER 397 Del 4 — Studentkorven per plats', () => {
  it('skriver reports/order397/studentkorv-per-plats.json (10 frön × 7 dagar × 4 platser × 2)', { timeout: 1800000 }, () => {
    const seeds = Array.from({ length: 10 }, (_, i) => 700 + i);
    const spots: TruckSpotId[] = ['torget', 'prastgatan', 'campus', 'gastgivaregarden'];
    const summary: Record<string, { withResult: number; withoutResult: number; withWinRate: string; withoutWinRate: string }> = {};
    for (const spot of spots) {
      let withR = 0, withoutR = 0, withW = 0, withoutW = 0, nW = 0, nWo = 0;
      for (const seed of seeds) {
        const w = runWeek(seed, spot, true);
        const wo = runWeek(seed, spot, false);
        withR += w.result; withW += w.studentWins; nW += w.days;
        withoutR += wo.result; withoutW += wo.studentWins; nWo += wo.days;
      }
      summary[spot] = {
        withResult: Math.round(withR / seeds.length),
        withoutResult: Math.round(withoutR / seeds.length),
        withWinRate: Math.round(100 * withW / Math.max(1, nW)) + '%',
        withoutWinRate: Math.round(100 * withoutW / Math.max(1, nWo)) + '%'
      };
    }
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order397');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'studentkorv-per-plats.json'), JSON.stringify({ perSpot: summary }, null, 2));
    console.log(JSON.stringify(summary, null, 2));
  });
});
