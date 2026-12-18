// ORDER 395 Del 3 (Anders 2026-12-18) — mät studenternas val i tre varianter.
// Frö 200-219, dag 1-7. Rapportera andel studenter som väljer vagnen.
// Ändra inget.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { venuesTonight, playerTaste, PLAYER_VENUE, venueWeight } from '../../../sim/village';
import { playerQuality } from '../../../sim/districts';
import { TRUCK_INVENTORY, TRUCK_ITEM_PACKS, VILLAGE, MENU_ROWS } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

type Item = 'korv' | 'bread' | 'extras';
type Variant = 'today' | 'studentkvall' | 'cheapestMenu';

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

// Hitta den rad på vagnens meny med lägst billFactor (billigast).
function cheapestVagnMenu(): string {
  const rows = MENU_ROWS.vagnen as readonly { id: string; billFactor: number }[];
  return rows.reduce((best, r) => r.billFactor < best.billFactor ? r : best, rows[0]).id;
}

function predictedStudentsPickPlayer(s: SimulationState): boolean {
  const venues = venuesTonight(s);
  const openVenues = venues.filter((v) => v.open);
  const playerV = openVenues.find((v) => v.id === PLAYER_VENUE);
  if (!playerV) return false;
  const playerT = playerTaste(s);
  const playerQ = playerQuality(s, 'torget');
  const playerW = venueWeight('student', playerT, playerV.stars, playerV.billSek, 'torget', playerQ);
  let maxRivalW = -1;
  for (const v of openVenues) {
    if (v.id === PLAYER_VENUE) continue;
    const def = VILLAGE.rivals.find((r) => r.id === v.id);
    if (!def) continue;
    const w = venueWeight('student', def.taste, v.stars, v.billSek, 'torget', null);
    if (w > maxRivalW) maxRivalW = w;
  }
  return playerW > maxRivalW;
}

describe('ORDER 395 Del 3 — studenterna i tre varianter', () => {
  it('skriver reports/order395/students.json', { timeout: 1800000 }, () => {
    const seeds = Array.from({ length: 20 }, (_, i) => 200 + i);
    const variants: Variant[] = ['today', 'studentkvall', 'cheapestMenu'];
    const cheapest = cheapestVagnMenu();
    const perVariant: Record<Variant, { playerPickWins: number; total: number }> = {
      today: { playerPickWins: 0, total: 0 },
      studentkvall: { playerPickWins: 0, total: 0 },
      cheapestMenu: { playerPickWins: 0, total: 0 }
    };

    for (const variant of variants) {
      for (const seed of seeds) {
        let s = startInFoodtruck(seed, 1);
        if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
        // cheapestMenu-varianten: sätt vagnens meny till den billigaste raden.
        if (variant === 'cheapestMenu') {
          s = reducer(s, { type: 'SET_MENU_ROWS', kind: 'vagnen', rowIds: [cheapest] });
        }
        for (let d = 0; d < 7; d++) {
          const cal = calendarFor(s.day.dayNumber);
          if (!cal.isServiceDay) {
            s = reducer(s, { type: 'CLOSE_DAY' });
            s = reducer(s, { type: 'END_EVENING' });
            s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
            continue;
          }
          const day = s.day.dayNumber;
          // Kunnig-inköp
          for (const a of fillItemToTarget('korv', 50, existingOf(s, 'korv'))) s = reducer(s, a);
          for (const a of fillItemToTarget('bread', 50, existingOf(s, 'bread'))) s = reducer(s, a);
          for (const a of fillItemToTarget('extras', 50, existingOf(s, 'extras'))) s = reducer(s, a);
          s = reducer(s, { type: 'TICK', dt: 0.1 });
          if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
          // Studentkväll
          if (variant === 'studentkvall') {
            s = reducer(s, { type: 'PICK_ACTIVITY', id: 'student-evening' });
          }
          s = reducer(s, { type: 'START_SERVICE' });
          // Mät studenter-pick innan ticks (weight-check)
          if (predictedStudentsPickPlayer(s)) perVariant[variant].playerPickWins += 1;
          perVariant[variant].total += 1;
          s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
          s = reducer(s, { type: 'END_EVENING' });
          s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
        }
      }
    }

    const summary = {
      seeds: seeds.length,
      daysPerSeed: 7,
      perVariant: {
        today: {
          wins: perVariant.today.playerPickWins,
          total: perVariant.today.total,
          winRate: Math.round(100 * perVariant.today.playerPickWins / perVariant.today.total) + '%'
        },
        studentkvall: {
          wins: perVariant.studentkvall.playerPickWins,
          total: perVariant.studentkvall.total,
          winRate: Math.round(100 * perVariant.studentkvall.playerPickWins / perVariant.studentkvall.total) + '%'
        },
        cheapestMenu: {
          wins: perVariant.cheapestMenu.playerPickWins,
          total: perVariant.cheapestMenu.total,
          winRate: Math.round(100 * perVariant.cheapestMenu.playerPickWins / perVariant.cheapestMenu.total) + '%',
          cheapestRowId: cheapest
        }
      }
    };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order395');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'students.json'), JSON.stringify(summary, null, 2));
    console.log(JSON.stringify(summary.perVariant, null, 2));
  });
});
