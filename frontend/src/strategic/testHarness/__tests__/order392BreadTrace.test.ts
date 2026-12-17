// ORDER 392 del 2 (Anders 2026-12-17) — spåra kunnigs brödköp, prognos och
// sålt bröd per kväll för frö 200, vecka 2. Används för rapportens Del 2.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, TRUCK_ITEM_PACKS } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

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

function fillItemToTarget(item: 'bread', target: number): SimAction[] {
  const actions: SimAction[] = [];
  const sizes = TRUCK_ITEM_PACKS[item];
  let have = 0;
  while (have + sizes.large <= target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' }); have += sizes.large; }
  while (have < target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' }); have += sizes.small; }
  return actions;
}

describe('ORDER 392 del 2 — kunnigs bröd per kväll frö 200 vecka 2', () => {
  it('skriver trace för vecka 2', { timeout: 180000 }, () => {
    const seed = 200;
    let s = startInFoodtruck(seed, 1);
    if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });

    const trace: Array<Record<string, unknown>> = [];
    const maxDays = 14; // 2 veckor

    for (let i = 0; i < maxDays; i++) {
      const cal = calendarFor(s.day.dayNumber);
      if (!cal.isServiceDay) {
        s = reducer(s, { type: 'CLOSE_DAY' });
        s = reducer(s, { type: 'END_EVENING' });
        s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
        continue;
      }

      // Kunnigs morgoninköp för bröd (exakt samma algoritm som harnessen).
      const forecast = kunnigForecast(s);
      const breadTarget = Math.ceil(forecast * 1.0);
      const inv = s.day.truckInventory;
      const existingBread = (inv?.lots ?? [])
        .filter((l) => l.item === 'bread')
        .reduce((a, l) => a + l.portions, 0);
      const needBread = Math.max(0, breadTarget - existingBread);
      const breadBuys = fillItemToTarget('bread', needBread);
      const boughtBreadToday = breadBuys.reduce((a, b) => {
        if (b.type === 'BUY_TRUCK_ITEM_PACK') return a + TRUCK_ITEM_PACKS.bread[b.pack];
        return a;
      }, 0);

      // Köp också korv och tillbehör så sim fungerar
      for (const b of breadBuys) s = reducer(s, b);
      const korvTarget = Math.ceil(forecast * 1.15);
      const korvExisting = (s.day.truckInventory?.lots ?? []).filter((l) => l.item === 'korv').reduce((a, l) => a + l.portions, 0);
      const korvNeed = Math.max(0, korvTarget - korvExisting);
      let have = 0;
      while (have + TRUCK_ITEM_PACKS.korv.large <= korvNeed) { s = reducer(s, { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' }); have += TRUCK_ITEM_PACKS.korv.large; }
      while (have < korvNeed) { s = reducer(s, { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'small' }); have += TRUCK_ITEM_PACKS.korv.small; }
      const extrasTarget = Math.ceil(forecast * 1.1);
      const extrasExisting = (s.day.truckInventory?.lots ?? []).filter((l) => l.item === 'extras').reduce((a, l) => a + l.portions, 0) / (1/20);
      const extrasNeed = Math.max(0, extrasTarget - extrasExisting);
      have = 0;
      while (have + TRUCK_ITEM_PACKS.extras.large <= extrasNeed) { s = reducer(s, { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' }); have += TRUCK_ITEM_PACKS.extras.large; }
      while (have < extrasNeed) { s = reducer(s, { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'small' }); have += TRUCK_ITEM_PACKS.extras.small; }

      // En tick för shortDateOffer och sedan decline/accept (vi struntar här)
      s = reducer(s, { type: 'TICK', dt: 0.1 });
      if (s.day.shortDateOffer) {
        s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
      }

      const startBreadLots = (s.day.truckInventory?.lots ?? []).filter((l) => l.item === 'bread');
      const startBread = startBreadLots.reduce((a, l) => a + l.portions, 0);

      // Kör kvällen
      s = reducer(s, { type: 'START_SERVICE' });
      const dayNumber = cal.dayNumber;
      s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');

      const endBreadLots = (s.day.truckInventory?.lots ?? []).filter((l) => l.item === 'bread');
      const endBread = endBreadLots.reduce((a, l) => a + l.portions, 0);
      const soldBread = startBread - endBread; // approximativt, bröd som försvann under service
      const staleBreadServed = s.day.staleBreadServed ?? 0;
      const wasteFee = s.day.transfer?.wasteFeeSek ?? 0;

      trace.push({
        day: dayNumber,
        weekday: cal.weekday,
        week: cal.week,
        forecast: Math.round(forecast * 10) / 10,
        breadTarget,
        existingBreadBefore: Math.round(existingBread),
        breadBought: boughtBreadToday,
        breadStartOfService: Math.round(startBread),
        breadSoldOrWasted: Math.round(soldBread),
        breadLeftAtClose: Math.round(endBread),
        staleBreadServed,
        wasteFeeSek: wasteFee
      });

      // END_EVENING och rolla till nästa morgon
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > dayNumber && x.day.period === 'morning');
    }

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order390');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'bread-trace-seed200.json'), JSON.stringify({ seed, note: 'ORDER 392 del 2 — kunnigs bröd per kväll frö 200, 2 veckor', trace }, null, 2));
    console.log(JSON.stringify(trace.filter((t) => Number(t.week) === 2), null, 2));
  });
});
