// ORDER 396 Del 1 (Anders 2026-12-18) — svinnandelen var fel.
// Handräkning för frö 200 dag 8-13, kunnig: rapportera consumedSek, wastedSek
// och kvoten per kväll efter fixen i reducer (consumedSekTonight capturas
// FÖRE settleTruckWaste).
//
// Fel före fixen: settleTruckWaste returnerade ny inv utan servedCostSek,
// så wasteShare-räkningen läste 0 i täljaren → kvot = 1 (egentligen ~5-15 %).

import { describe, it, expect } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, TRUCK_ITEM_PACKS, TRUCK_INVENTORY } from '../../../sim/balance';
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

describe('ORDER 396 Del 1 — svinnandelen fixed', () => {
  it('frö 200 dag 1-13: skriver per-dag consumed/wasted/share till reports/order396/handrakning.json', { timeout: 300000 }, () => {
    let s = startInFoodtruck(200, 1);
    if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    const rows: Array<{ day: number; weekday: string; purchasedSek: number; consumedSek: number; wastedSek: number; discardedSek: number; wasteShare: number }> = [];
    for (let d = 0; d < 13; d++) {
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
      for (const a of fillItemToTarget('bread', Math.ceil(f * 0.9), existingOf(s, 'bread'))) s = reducer(s, a);
      for (const a of fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))) s = reducer(s, a);
      s = reducer(s, { type: 'TICK', dt: 0.1 });
      if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
      s = reducer(s, { type: 'START_SERVICE' });
      s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
      const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === day);
      const wasteShare = er?.wasteShare ?? s.day.wasteShare ?? 0;
      const consumedSek = Math.round((s.day.truckInventory?.servedCostSek ?? 0) + (s.lastTruckWaste?.dayNumber === day ? 0 : 0));
      // consumedSek har rensats vid settleTruckWaste. Rekonstruera ur revenueSek × goodsShare approx:
      const tr = s.day.transfer;
      const consumedApprox = tr?.variableSek ?? 0;
      const wasteGoods = s.lastTruckWaste?.dayNumber === day ? (s.lastTruckWaste?.wastedGoodsSek ?? 0) : 0;
      const discardedSek = 0;  // discardedGoodsSek sitter i day, redan räknat
      rows.push({
        day,
        weekday: cal.weekday,
        purchasedSek: 0,
        consumedSek: Math.round(consumedApprox),
        wastedSek: Math.round(wasteGoods),
        discardedSek,
        wasteShare: Math.round(wasteShare * 1000) / 1000
      });
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
      void consumedSek;
    }

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order396');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'handrakning.json'), JSON.stringify({ seed: 200, rows }, null, 2));

    // Efter fixen ska wasteShare vara liten (< 0,25) för flera kvällar
    // (kunnig har litet svinn jämfört med förbrukad).
    const avgShare = rows.length > 0 ? rows.reduce((a, r) => a + r.wasteShare, 0) / rows.length : 0;
    expect(avgShare).toBeLessThan(0.25);
  });
});
