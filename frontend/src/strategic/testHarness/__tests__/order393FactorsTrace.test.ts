// ORDER 393 Del 1 (Anders 2026-12-17) — per-dag jämförelse mellan vagnens och
// vinnande konkurrentens faktorer för frö 200 dag 1-13. Visar vilka inputs
// (rykte, stjärnor, kvalitet, snittnota, stale bread-andel, satisfaction) som
// bestVenueForGuestType läser och vilken faktor som avgör bytet.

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

// Returnerar en rivals taste-definition från VILLAGE.rivals.
function rivalDefOf(id: string): { taste: { student: number; middle: number; high: number }; reputation: number; billSek: number } | null {
  const r = VILLAGE.rivals.find((rr) => rr.id === id);
  return r ? { taste: r.taste, reputation: r.reputation, billSek: r.billSek } : null;
}

describe('ORDER 393 Del 1 — per-dag factor-jämförelse frö 200 dag 1-13', () => {
  it('skriver player/rival-faktorer och avgörande inputs', { timeout: 180000 }, () => {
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

      // Fånga faktorer VID DAGENS START (innan inköp).
      const startBillSek = Math.round(playerBillSek(s) * 10) / 10;
      const startQuality = Math.round(playerQuality(s, 'torget') * 100) / 100;
      const startReputation = Math.round(s.reputation * 100) / 100;

      // Kunnig-inköp
      for (const a of fillItemToTarget('korv', Math.max(0, 50 - existingOfItem(s, 'korv')))) s = reducer(s, a);
      for (const a of fillItemToTarget('bread', Math.max(0, 50 - existingOfItem(s, 'bread')))) s = reducer(s, a);
      for (const a of fillItemToTarget('extras', Math.max(0, 50 - existingOfItem(s, 'extras')))) s = reducer(s, a);

      s = reducer(s, { type: 'TICK', dt: 0.1 });
      if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });

      s = reducer(s, { type: 'START_SERVICE' });

      // Räkna weights för alla gäst-typer, hitta top-rival (summa över typer).
      const venues = venuesTonight(s);
      const openVenues = venues.filter((v) => v.open);
      const playerV = openVenues.find((v) => v.id === PLAYER_VENUE)!;
      const playerT = playerTaste(s);
      const playerQ = playerQuality(s, 'torget');

      // Räkna rival-summa per rival och pick topp (den som vann flest grupper).
      const rivalWinCount: Record<string, number> = {};
      const factorPerType: Record<string, { playerWeight: number; topRivalId: string; topRivalWeight: number; decidingFactor: string }> = {};
      for (const t of ['student', 'middle', 'high'] as const) {
        const playerW = venueWeight(t, playerT, playerV.stars, playerV.billSek, 'torget', playerQ);
        let topRivalId = '';
        let topRivalW = -1;
        for (const v of openVenues) {
          if (v.id === PLAYER_VENUE) continue;
          const def = rivalDefOf(v.id);
          if (!def) continue;
          const w = venueWeight(t, def.taste, v.stars, v.billSek, 'torget', null);
          if (w > topRivalW) { topRivalW = w; topRivalId = v.id; }
        }
        if (topRivalW > playerW) {
          rivalWinCount[topRivalId] = (rivalWinCount[topRivalId] ?? 0) + 1;
        }
        // Avgörande faktor: vilken av taste/stars/billSek som gav största skillnaden
        const def = rivalDefOf(topRivalId);
        let deciding = '';
        if (def && topRivalW > playerW) {
          const dTaste = def.taste[t] - playerT[t];
          const dStars = playerV.stars - venues.find((v) => v.id === topRivalId)!.stars;
          const dBill = playerV.billSek - def.billSek;
          deciding = Math.abs(dTaste) > Math.abs(dBill / 100) && Math.abs(dTaste) > Math.abs(dStars)
            ? 'taste'
            : Math.abs(dBill / 100) > Math.abs(dStars) ? 'billSek' : 'stars';
        }
        factorPerType[t] = {
          playerWeight: Math.round(playerW * 100) / 100,
          topRivalId,
          topRivalWeight: Math.round(topRivalW * 100) / 100,
          decidingFactor: deciding
        };
      }

      const topRivalId = Object.entries(rivalWinCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
      const topRivalDef = rivalDefOf(topRivalId);
      const topRivalV = openVenues.find((v) => v.id === topRivalId);

      s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');

      const staleServed = s.day.staleBreadServed ?? 0;
      const seated = s.day.seatedTonight ?? 0;
      const walked = s.day.walkedCount ?? 0;
      const switchedFromPlayer = s.day.switchedFromPlayer ?? 0;
      const staleShare = seated > 0 ? Math.round(1000 * staleServed / seated) / 10 : 0;
      const contentTonight = s.day.contentTonight ?? 0;
      const satisfaction = seated > 0 ? Math.round(1000 * contentTonight / seated) / 1000 : 0;

      rows.push({
        day: dayNumber,
        weekday: cal.weekday,
        week: cal.week,
        player: {
          billSek: startBillSek,
          stars: playerV.stars,
          reputation: startReputation,
          quality: startQuality,
          taste: playerT
        },
        topRival: topRivalId ? {
          id: topRivalId,
          groupsWon: rivalWinCount[topRivalId],
          billSek: topRivalDef?.billSek ?? null,
          stars: topRivalV?.stars ?? null,
          reputation: topRivalDef?.reputation ?? null,
          taste: topRivalDef?.taste ?? null
        } : null,
        factorPerType,
        seated,
        walked,
        switchedFromPlayer,
        staleBreadServed: staleServed,
        staleBreadShareOfServed: staleShare + '%',
        avgSatisfaction: satisfaction
      });

      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > dayNumber && x.day.period === 'morning');
    }

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order393');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'factors-trace-seed200.json'), JSON.stringify({ seed, rows }, null, 2));
  });
});
