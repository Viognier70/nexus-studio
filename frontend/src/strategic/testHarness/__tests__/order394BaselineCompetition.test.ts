// ORDER 394 Del 3 (Anders 2026-12-17) — konkurrensens grundnivå.
// Dag 1 (rykte 0,60, inget gammalt bröd) hade 20 byten. Rapportera för alla
// 20 frön dag 1-3: andel gäster som väljer konkurrent, per gästtyp och per
// konkurrent. Ändra inget — mätdata till Anders.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { venuesTonight, playerBillSek, playerTaste, PLAYER_VENUE, venueWeight } from '../../../sim/village';
import { playerQuality } from '../../../sim/districts';
import { TRUCK_INVENTORY, TRUCK_ITEM_PACKS, VILLAGE } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

function fillToTarget(item: 'korv' | 'bread' | 'extras', target: number, have: number): SimAction[] {
  const actions: SimAction[] = [];
  const sizes = TRUCK_ITEM_PACKS[item];
  let cur = have;
  while (cur + sizes.large <= target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' }); cur += sizes.large; }
  while (cur < target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' }); cur += sizes.small; }
  return actions;
}

function existingOf(s: SimulationState, item: 'korv' | 'bread' | 'extras'): number {
  const lots = s.day.truckInventory?.lots ?? [];
  const sum = lots.filter((l) => l.item === item).reduce((a, l) => a + l.portions, 0);
  return item === 'extras' ? sum / TRUCK_INVENTORY.extrasPerPortion : sum;
}

interface SeedRow {
  seed: number;
  byDay: Array<{
    day: number;
    weekday: string;
    switchedFromPlayer: number;
    seated: number;
    walked: number;
    playerRep: number;
    // Predicterade byten per gästgrupp (student/middle/high) genom att räkna
    // weights och se om rival > player → den gruppen "väljer konkurrent".
    predictedPerGroup: { student: string; middle: string; high: string };
  }>;
}

function predictWinnerFor(s: SimulationState, t: 'student' | 'middle' | 'high'): string {
  const venues = venuesTonight(s);
  const openVenues = venues.filter((v) => v.open);
  const playerV = openVenues.find((v) => v.id === PLAYER_VENUE);
  if (!playerV) return '—';
  const playerT = playerTaste(s);
  const playerQ = playerQuality(s, 'torget');
  const playerW = venueWeight(t, playerT, playerV.stars, playerV.billSek, 'torget', playerQ);
  let topId = 'player';
  let topW = playerW;
  for (const v of openVenues) {
    if (v.id === PLAYER_VENUE) continue;
    const def = VILLAGE.rivals.find((r) => r.id === v.id);
    if (!def) continue;
    const w = venueWeight(t, def.taste, v.stars, v.billSek, 'torget', null);
    if (w > topW) { topW = w; topId = v.id; }
  }
  return topId;
}

describe('ORDER 394 Del 3 — konkurrensens grundnivå (20 frön, dag 1-3)', () => {
  it('skriver per-frö-tabell till reports/order394/baseline-competition.json', { timeout: 300000 }, () => {
    const rows: SeedRow[] = [];
    const seeds = Array.from({ length: 20 }, (_, i) => 100 + i);
    for (const seed of seeds) {
      let s = startInFoodtruck(seed, 1);
      if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
      const byDay: SeedRow['byDay'] = [];
      for (let d = 0; d < 4; d++) {
        const cal = calendarFor(s.day.dayNumber);
        if (!cal.isServiceDay) {
          s = reducer(s, { type: 'CLOSE_DAY' });
          s = reducer(s, { type: 'END_EVENING' });
          s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
          continue;
        }
        const day = cal.dayNumber;
        const playerRep = Math.round(s.reputation * 100) / 100;
        // Kunnig-inköp
        for (const a of fillToTarget('korv', 50, existingOf(s, 'korv'))) s = reducer(s, a);
        for (const a of fillToTarget('bread', 50, existingOf(s, 'bread'))) s = reducer(s, a);
        for (const a of fillToTarget('extras', 50, existingOf(s, 'extras'))) s = reducer(s, a);
        s = reducer(s, { type: 'TICK', dt: 0.1 });
        if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
        s = reducer(s, { type: 'START_SERVICE' });
        // Predicterade vinnare per gästtyp
        const predictedPerGroup = {
          student: predictWinnerFor(s, 'student'),
          middle: predictWinnerFor(s, 'middle'),
          high: predictWinnerFor(s, 'high')
        };
        s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
        byDay.push({
          day,
          weekday: cal.weekday,
          switchedFromPlayer: s.day.switchedFromPlayer ?? 0,
          seated: s.day.seatedTonight ?? 0,
          walked: s.day.walkedCount ?? 0,
          playerRep,
          predictedPerGroup
        });
        s = reducer(s, { type: 'END_EVENING' });
        s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
        if (byDay.length >= 3) break;
      }
      rows.push({ seed, byDay });
    }

    // Aggregat
    const agg = { student: {} as Record<string, number>, middle: {} as Record<string, number>, high: {} as Record<string, number> };
    const switchStats = { day1: [] as number[], day2: [] as number[], day3: [] as number[] };
    for (const row of rows) {
      for (let i = 0; i < row.byDay.length; i++) {
        const d = row.byDay[i];
        const key = i === 0 ? 'day1' : i === 1 ? 'day2' : 'day3';
        switchStats[key].push(d.switchedFromPlayer);
        agg.student[d.predictedPerGroup.student] = (agg.student[d.predictedPerGroup.student] ?? 0) + 1;
        agg.middle[d.predictedPerGroup.middle] = (agg.middle[d.predictedPerGroup.middle] ?? 0) + 1;
        agg.high[d.predictedPerGroup.high] = (agg.high[d.predictedPerGroup.high] ?? 0) + 1;
      }
    }
    const mean = (xs: number[]) => xs.length === 0 ? 0 : Math.round(10 * xs.reduce((a, x) => a + x, 0) / xs.length) / 10;
    const summary = {
      seeds: seeds.length,
      meanSwitchedFromPlayer: {
        day1: mean(switchStats.day1),
        day2: mean(switchStats.day2),
        day3: mean(switchStats.day3)
      },
      winnersByGroup: agg
    };

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order394');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'baseline-competition.json'), JSON.stringify({ summary, rows }, null, 2));
  });
});
