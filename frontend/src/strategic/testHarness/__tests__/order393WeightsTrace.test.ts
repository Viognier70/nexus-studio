// ORDER 393 Del 1 (Anders 2026-12-17) — detaljerat spår av bestVenueForGuestType
// per kväll och gästtyp för frö 200 vecka 1–2. Rapporterar vagnens och
// konkurrentens pris, stjärnor, rykte, taste och quality-weight, samt vilken
// faktor som avgör.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { venuesTonight, bestVenueForGuestType, venueWeight, playerTaste, playerBillSek, PLAYER_VENUE } from '../../../sim/village';
import { playerQuality } from '../../../sim/districts';
import { TRUCK_INVENTORY, TRUCK_ITEM_PACKS } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

function fillItemToTarget(item: 'korv' | 'bread' | 'extras', target: number): SimAction[] {
  const actions: SimAction[] = [];
  const sizes = TRUCK_ITEM_PACKS[item];
  let have = 0;
  while (have + sizes.large <= target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' }); have += sizes.large; }
  while (have < target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' }); have += sizes.small; }
  return actions;
}

function existingOfItem(s: SimulationState, item: 'korv' | 'bread' | 'extras'): number {
  const lots = s.day.truckInventory?.lots ?? [];
  const sum = lots.filter((l) => l.item === item).reduce((a, l) => a + l.portions, 0);
  return item === 'extras' ? sum / TRUCK_INVENTORY.extrasPerPortion : sum;
}

describe('ORDER 393 Del 1 — bestVenueForGuestType per kväll', () => {
  it('skriver vagnens och konkurrentens faktorer per gästtyp', { timeout: 120000 }, () => {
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

      // Kunnig-inköp (baseline)
      for (const a of fillItemToTarget('korv', Math.max(0, 50 - existingOfItem(s, 'korv')))) s = reducer(s, a);
      for (const a of fillItemToTarget('bread', Math.max(0, 50 - existingOfItem(s, 'bread')))) s = reducer(s, a);
      for (const a of fillItemToTarget('extras', Math.max(0, 50 - existingOfItem(s, 'extras')))) s = reducer(s, a);

      s = reducer(s, { type: 'TICK', dt: 0.1 });
      if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });

      s = reducer(s, { type: 'START_SERVICE' });

      // Mät bestVenueForGuestType per typ ännu INNAN tickUntil
      const venues = venuesTonight(s);
      const openVenues = venues.filter((v) => v.open);
      const playerV = openVenues.find((v) => v.id === PLAYER_VENUE)!;
      const playerFactors = {
        billSek: Math.round(playerBillSek(s) * 10) / 10,
        stars: playerV.stars,
        reputation: Math.round(playerV.reputation * 100) / 100,
        quality: Math.round(playerQuality(s, 'torget') * 100) / 100,
        taste: playerTaste(s)
      };
      const perType: Record<string, unknown> = {};
      for (const t of ['student', 'middle', 'high'] as const) {
        const weights = openVenues.map((v) => {
          const t2 = v.kind === 'player' ? playerTaste(s) : (v as unknown as { taste: { student: number; middle: number; high: number } }).taste ?? { student: 0, middle: 0, high: 0 };
          const q = v.kind === 'player' ? playerQuality(s, 'torget') : null;
          const w = venueWeight(t, t2, v.stars, v.billSek, 'torget', q);
          return { id: v.id, weight: Math.round(w * 1000) / 1000, billSek: v.billSek, stars: v.stars };
        });
        weights.sort((a, b) => b.weight - a.weight);
        perType[t] = {
          best: bestVenueForGuestType(s, t, 'torget'),
          top3: weights.slice(0, 3)
        };
      }

      s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');

      const seated = s.day.seatedTonight ?? 0;
      const walked = s.day.walkedCount ?? 0;
      const switched = s.day.switchedFromPlayer ?? 0;

      rows.push({
        day: cal.dayNumber,
        weekday: cal.weekday,
        week: cal.week,
        playerFactors,
        perType,
        seated,
        walked,
        switchedFromPlayer: switched
      });

      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
    }

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order393');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'weights-trace-seed200.json'), JSON.stringify({ seed, rows }, null, 2));
  });
});
