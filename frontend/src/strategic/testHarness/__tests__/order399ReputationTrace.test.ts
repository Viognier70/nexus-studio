// ORDER 399 Del 2 (Anders 2026-12-18) — rykte-trace per kväll frö 200 v1-6.
// Rapportera rykteändring per signal (happy/unhappy/giveUp/queue/team/
// ceilingDrift/walkout/substitute/collapse/other + incidents), och om
// kvällstaket slog till.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, REPUTATION, TRUCK_INVENTORY, TRUCK_ITEM_PACKS, WEEK } from '../../../sim/balance';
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

function emptyBreakdown() {
  return { queueStrain: 0, teamStrain: 0, giveUp: 0, happy: 0, unhappy: 0, walkout: 0, substitute: 0, collapse: 0, ceilingDrift: 0, other: 0 };
}

describe('ORDER 399 Del 2 — rykte-trace kunnig frö 200 v1-6', () => {
  it('skriver reports/order399/reputation-trace.json', { timeout: 300000 }, () => {
    let s = startInFoodtruck(200, 1);
    if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    const rows: Array<Record<string, unknown>> = [];
    let prev = emptyBreakdown();
    let prevRep = s.reputation;
    for (let d = 0; d < 6 * WEEK.daysPerWeek; d++) {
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
      const repBeforeService = s.reputation;
      s = reducer(s, { type: 'START_SERVICE' });
      s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
      // Snapshot EFTER service-close men FÖRE END_EVENING + dag-rollover (som nollar day.seated).
      const seatedTonight = s.day.seatedTonight ?? 0;
      const walkedCount = s.day.walkedCount ?? 0;
      const staleTonight = s.day.staleBreadServed ?? 0;
      // ORDER 399 Del 2 — bd nollas vid OPEN_SERVICE (reducer 2524), så
      // bd ÄR per-kväll-signalen direkt (inte derivata).
      const bd = s.metrics.reputationBreakdown ?? emptyBreakdown();
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
      // bd är per-kväll (nollas vid OPEN_SERVICE).
      const delta = {
        happy: Math.round(1000 * bd.happy) / 1000,
        unhappy: Math.round(1000 * bd.unhappy) / 1000,
        giveUp: Math.round(1000 * bd.giveUp) / 1000,
        queueStrain: Math.round(1000 * bd.queueStrain) / 1000,
        teamStrain: Math.round(1000 * bd.teamStrain) / 1000,
        walkout: Math.round(1000 * bd.walkout) / 1000,
        substitute: Math.round(1000 * bd.substitute) / 1000,
        collapse: Math.round(1000 * bd.collapse) / 1000,
        ceilingDrift: Math.round(1000 * bd.ceilingDrift) / 1000,
        other: Math.round(1000 * bd.other) / 1000
      };
      void prev;
      const rawSum = Object.values(delta).reduce((a, v) => a + v, 0);
      const actualDelta = Math.round(1000 * (s.reputation - repBeforeService)) / 1000;
      // Kvällstaket slog till om |rawSum| > eveningCap OCH actualDelta ≈ ±eveningCap.
      const opSignals = delta.happy + delta.unhappy + delta.queueStrain + delta.teamStrain;
      const capHit = Math.abs(opSignals) > REPUTATION.eveningCap;
      rows.push({
        day, week: cal.week, weekday: cal.weekday,
        repBefore: Math.round(1000 * prevRep) / 1000,
        repAfter: Math.round(1000 * s.reputation) / 1000,
        actualDelta,
        rawSignalSum: Math.round(1000 * rawSum) / 1000,
        capHit,
        ceiling: Math.round(1000 * s.reputationCeiling) / 1000,
        ...delta,
        seated: seatedTonight,
        walked: walkedCount,
        staleBread: staleTonight
      });
      prev = bd;
      prevRep = s.reputation;
    }
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order399');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'reputation-trace.json'), JSON.stringify({ seed: 200, rows }, null, 2));
  });
});
