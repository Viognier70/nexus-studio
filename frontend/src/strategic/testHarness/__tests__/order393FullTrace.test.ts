// ORDER 393 Del 1 (Anders 2026-12-17) — utökat spår för frö 200 vecka 2:
// alla tre varor (korv, bröd, tillbehör) + gäster som kom / satte sig / gick
// utan mat, och varför de gick.

import { describe, it } from 'vitest';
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

function existingOfItem(s: SimulationState, item: 'korv' | 'bread' | 'extras'): number {
  const lots = s.day.truckInventory?.lots ?? [];
  const sum = lots.filter((l) => l.item === item).reduce((a, l) => a + l.portions, 0);
  return item === 'extras' ? sum / TRUCK_INVENTORY.extrasPerPortion : sum;
}

function fillItemToTarget(item: 'korv' | 'bread' | 'extras', target: number): SimAction[] {
  const actions: SimAction[] = [];
  const sizes = TRUCK_ITEM_PACKS[item];
  let have = 0;
  while (have + sizes.large <= target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' }); have += sizes.large; }
  while (have < target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' }); have += sizes.small; }
  return actions;
}

describe('ORDER 393 Del 1 — fullt spår frö 200 vecka 2', () => {
  it('skriver per-vara + gäster per kväll', { timeout: 120000 }, () => {
    const seed = 200;
    let s = startInFoodtruck(seed, 1);
    if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    const trace: Array<Record<string, unknown>> = [];

    for (let i = 0; i < 14; i++) {
      const cal = calendarFor(s.day.dayNumber);
      if (!cal.isServiceDay) {
        s = reducer(s, { type: 'CLOSE_DAY' });
        s = reducer(s, { type: 'END_EVENING' });
        s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
        continue;
      }

      const dayNumber = cal.dayNumber;
      const forecast = kunnigForecast(s);
      const korvTarget = Math.ceil(forecast * 1.15);
      const breadTarget = Math.ceil(forecast * 1.0);
      const extrasTarget = Math.ceil(forecast * 1.1);

      const boughtKorvToday = Math.max(0, korvTarget - existingOfItem(s, 'korv'));
      const boughtBreadToday = Math.max(0, breadTarget - existingOfItem(s, 'bread'));
      const boughtExtrasToday = Math.max(0, extrasTarget - existingOfItem(s, 'extras'));

      for (const a of fillItemToTarget('korv', boughtKorvToday)) s = reducer(s, a);
      for (const a of fillItemToTarget('bread', boughtBreadToday)) s = reducer(s, a);
      for (const a of fillItemToTarget('extras', boughtExtrasToday)) s = reducer(s, a);

      // En tick triggar shortDateOffer — vi avslår
      s = reducer(s, { type: 'TICK', dt: 0.1 });
      if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });

      const startKorv = existingOfItem(s, 'korv');
      const startBread = existingOfItem(s, 'bread');
      const startExtras = existingOfItem(s, 'extras');
      const guestsWanted = plannedPlayerDemand(s);

      s = reducer(s, { type: 'START_SERVICE' });
      s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');

      const endKorv = existingOfItem(s, 'korv');
      const endBread = existingOfItem(s, 'bread');
      const endExtras = existingOfItem(s, 'extras');
      const seated = s.day.seatedTonight ?? 0;
      const walked = s.day.walkedCount ?? 0;
      const soldOutAt = s.day.truckSoldOutAt ?? null;
      const transfer = s.day.transfer;
      const revenue = transfer?.revenueSek ?? 0;
      const result = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === dayNumber);

      // Vad begränsade försäljningen?
      const limiting = endKorv === 0 ? 'korv-slut'
        : endBread === 0 ? 'bröd-slut'
        : endExtras === 0 ? 'tillbehör-slut'
        : soldOutAt ? 'allt-slut'
        : walked > 0 ? 'kön/väder (ej slut i lagret)'
        : 'ingen begränsning (sålde slut på efterfrågan)';

      trace.push({
        day: dayNumber,
        weekday: cal.weekday,
        week: cal.week,
        forecast: Math.round(forecast * 10) / 10,
        bought: { korv: boughtKorvToday, bread: boughtBreadToday, extras: boughtExtrasToday },
        start: { korv: Math.round(startKorv), bread: Math.round(startBread), extras: Math.round(startExtras) },
        end: { korv: Math.round(endKorv), bread: Math.round(endBread), extras: Math.round(endExtras) },
        guestsWanted,
        seated,
        walked,
        soldOutAt,
        revenue,
        result: result?.resultSek ?? 0,
        limiting
      });

      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > dayNumber && x.day.period === 'morning');
    }

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order393');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'full-trace-seed200.json'), JSON.stringify({ seed, trace }, null, 2));
    console.log(JSON.stringify(trace.filter((t) => Number(t.week) === 2), null, 2));
  });
});
