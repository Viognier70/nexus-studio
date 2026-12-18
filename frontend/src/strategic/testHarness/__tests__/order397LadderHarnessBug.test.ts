// ORDER 397 Del 1 (Anders 2026-12-18) — kunnig och ignorerande måste skilja
// sig i ladder-harnessen. Beviset: samma frö + vecka 1 ger olika kassa.
// Del 1 bevisar också att genvägen startar på Magasinsgatan (388B §4).

import { describe, expect, it } from 'vitest';
import { startInFoodtruck, startInFoodtruckShortcut, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, FOODTRUCK, TRUCK_ITEM_PACKS, TRUCK_INVENTORY } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

type Item = 'korv' | 'bread' | 'extras';
type Strategy = 'kunnig' | 'ignorerande';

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
  const f = kunnigForecast(s);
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
  return [
    ...fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv')),
    ...fillItemToTarget('bread', Math.ceil(f * 1.0), existingOf(s, 'bread')),
    ...fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))
  ];
}

function runWeek(seed: number, strategy: Strategy, startFn: (seed: number, day?: number) => SimulationState): SimulationState {
  let s = startFn(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  for (let i = 0; i < 7; i++) {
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
    s = reducer(s, { type: 'END_EVENING' });
    s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
  }
  return s;
}

describe('ORDER 397 Del 1 — ladder-harnessen tillämpar spelartyperna', () => {
  it('kunnig och ignorerande får OLIKA kassa efter vecka 1 (samma frö)', { timeout: 60000 }, () => {
    void FOODTRUCK;
    const kunnig = runWeek(42, 'kunnig', startInFoodtruck);
    const ignore = runWeek(42, 'ignorerande', startInFoodtruck);
    // Bara bevisa att strategierna skiljer sig åt (tecken varierar — ignorerande
    // kan tjäna mer vecka 1 på Torget trots sämre i längden pga. fullt lager).
    expect(Math.round(kunnig.cash)).not.toBe(Math.round(ignore.cash));
  });

  it('genvägen startar på Magasinsgatan (388B §4)', () => {
    const genvag = startInFoodtruckShortcut(100, 1);
    expect(genvag.economy.truckSpot).toBe('magasinsgatan');
    expect(genvag.economy.tookShortcut).toBe(true);
  });

  it('kunnig (medalj) startar på Torget', () => {
    const kunnig = startInFoodtruck(100, 1);
    expect(kunnig.economy.truckSpot).toBe('torget');
    expect(kunnig.economy.tookShortcut).toBeFalsy();
  });

  it('genvägen står KVAR på Magasinsgatan efter en vecka (truckSpot flipp-bugg)', () => {
    const genvag = runWeek(100, 'kunnig', startInFoodtruckShortcut);
    expect(genvag.economy.truckSpot).toBe('magasinsgatan');
  });
});
