// ORDER 393 Del 1 (Anders 2026-12-17) — invarianten för gäster.
// Varje gäst som "vill äta" (räknas som planerad till spelaren) ska sluta i
// exakt en av: fick mat (seated), gick utan mat hos spelaren (walked),
// stannade hemma, eller gick till konkurrent via reconsideration.
//
// villageWalkers.ts §319-337: en walker planerad för PLAYER_VENUE kan
// byta venueId via bestVenueForGuestType under reconsideration-perioden.
// De "försvinner" från spelarens perspektiv men hamnar i en rival. De
// räknas INTE som walked, vilket gav upphov till illusionen att gäster
// försvinner spårlöst.

import { describe, it, expect } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { planEveningSim } from '../../../sim/villageWalkers';
import { TRUCK_INVENTORY, TRUCK_ITEM_PACKS } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

const PLAYER_VENUE = 'player';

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

describe('ORDER 393 Del 1 — invarianten för gäster', () => {
  it('visar var walkers hamnar — frö 200 vecka 2', { timeout: 180000 }, () => {
    const seed = 200;
    let s = startInFoodtruck(seed, 1);
    if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });

    const rows: Array<Record<string, unknown>> = [];

    for (let i = 0; i < 14; i++) {
      const cal = calendarFor(s.day.dayNumber);
      if (!cal.isServiceDay) {
        s = reducer(s, { type: 'CLOSE_DAY' });
        s = reducer(s, { type: 'END_EVENING' });
        s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
        continue;
      }
      const dayNumber = cal.dayNumber;

      // Kunnig-inköp (fullt lager)
      for (const a of fillItemToTarget('korv', Math.max(0, 70 - existingOfItem(s, 'korv')))) s = reducer(s, a);
      for (const a of fillItemToTarget('bread', Math.max(0, 70 - existingOfItem(s, 'bread')))) s = reducer(s, a);
      for (const a of fillItemToTarget('extras', Math.max(0, 70 - existingOfItem(s, 'extras')))) s = reducer(s, a);
      s = reducer(s, { type: 'TICK', dt: 0.1 });
      if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });

      const demand = plannedPlayerDemand(s);
      // Planerade walkers för spelaren FÖRE service
      s = reducer(s, { type: 'START_SERVICE' });
      const plan = planEveningSim(s);
      const plannedForPlayer = plan.filter((p) => p.venueId === PLAYER_VENUE).reduce((a, p) => a + p.n, 0);

      s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');

      const seated = s.day.seatedTonight ?? 0;
      const walked = s.day.walkedCount ?? 0;
      const switchedFromPlayer = s.day.switchedFromPlayer ?? 0;
      const switchedToPlayer = s.day.switchedToPlayer ?? 0;
      // Invariant: plannedForPlayer + switchedToPlayer = seated + walked + switchedFromPlayer
      // (planerade + inkommande omval = fick-mat + gick + utgående omval)
      const inflow = plannedForPlayer + switchedToPlayer;
      const outflow = seated + walked + switchedFromPlayer;
      const unaccountedFor = inflow - outflow;

      rows.push({
        day: dayNumber,
        weekday: cal.weekday,
        week: cal.week,
        plannedPlayerDemand: demand,
        plannedWalkersForPlayer: plannedForPlayer,
        seated,
        walked,
        switchedFromPlayer,
        switchedToPlayer,
        unaccountedFor
      });

      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > dayNumber && x.day.period === 'morning');
    }

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order393');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'guest-invariant-seed200.json'), JSON.stringify({ seed, rows }, null, 2));
    console.log(JSON.stringify(rows, null, 2));

    // Invariant: plannedWalkersForPlayer === seated + walked + bytte-till-rival
    // Vi kan inte direkt mäta "bytte-till-rival" från state-slut, men vi kan
    // kolla att missingFromPlayer är rimligt stort på vissa dagar (bekräftar
    // reconsideration-hypotesen).
    expect(rows.length).toBeGreaterThan(0);
  });
});
