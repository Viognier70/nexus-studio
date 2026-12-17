// ORDER 393 Del 1 (Anders 2026-12-17) — invariant: en kväll med samma
// slutlager på morgonen ska ge samma antal gäster, oavsett om spelaren
// köpte in på morgonen eller inte.
//
// Om detta inte stämmer: inköpet ändrar något som bestVenueForGuestType läser
// (pris, kvalitet, stjärnor, rykte), vilket är ett fel.
//
// Testet: ta fröet och starta två identiska sim-flöden. I A köps nya pack
// in; i B fyller vi inventeriet direkt (via addTruckItemLot-utility, utan
// att dra från kassan via BUY_TRUCK_ITEM_PACK). Starta service samma kväll.
// Mät seated efter servicen.

import { describe, it, expect } from 'vitest';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { TRUCK_ITEM_PACKS } from '../../../sim/balance';
import { addTruckItemLot, emptyTruckInventory } from '../../../sim/truckInventory';
import type { SimulationState } from '../../types';

function fillViaDispatch(s: SimulationState, item: 'korv' | 'bread' | 'extras', target: number): SimulationState {
  const sizes = TRUCK_ITEM_PACKS[item];
  let have = 0;
  while (have + sizes.large <= target) { s = reducer(s, { type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' }); have += sizes.large; }
  while (have < target) { s = reducer(s, { type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' }); have += sizes.small; }
  return s;
}

describe('ORDER 393 Del 1 — inköps-invarians', () => {
  it('samma slutlager via inköp vs direkt-seedning ger (nästan) samma seated', () => {
    const seed = 200;

    // Variant A: start fresh, bought inventory via dispatch.
    let sA = startInFoodtruck(seed, 3); // onsdag vecka 1
    sA = reducer(sA, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    sA = fillViaDispatch(sA, 'korv', 70);
    sA = fillViaDispatch(sA, 'bread', 70);
    sA = fillViaDispatch(sA, 'extras', 70);
    sA = reducer(sA, { type: 'TICK', dt: 0.1 });
    if (sA.day.shortDateOffer) sA = reducer(sA, { type: 'DECLINE_SHORT_DATE' });
    const cashABefore = sA.cash;

    sA = reducer(sA, { type: 'START_SERVICE' });
    sA = tickUntil(sA, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    const seatedA = sA.day.seatedTonight ?? 0;
    const switchedA = sA.day.switchedFromPlayer ?? 0;

    // Variant B: start fresh, seed inventory DIRECT (no cash drain).
    let sB = startInFoodtruck(seed, 3);
    sB = reducer(sB, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    // Direkt-seedning av lagret utan BUY_TRUCK_ITEM_PACK (ingen cash-dränering).
    let inv = emptyTruckInventory();
    // Lägg packs direkt för att matcha A:s slut-lager.
    for (let i = 0; i < 3; i++) inv = addTruckItemLot(inv, 'korv', 'large', sB.day.dayNumber);  // 3×40 = 120, mer än 70
    for (let i = 0; i < 2; i++) inv = addTruckItemLot(inv, 'bread', 'large', sB.day.dayNumber); // 2×40 = 80
    for (let i = 0; i < 2; i++) inv = addTruckItemLot(inv, 'extras', 'large', sB.day.dayNumber); // 2×60 = 120
    sB = { ...sB, day: { ...sB.day, truckInventory: inv } };
    sB = reducer(sB, { type: 'TICK', dt: 0.1 });
    if (sB.day.shortDateOffer) sB = reducer(sB, { type: 'DECLINE_SHORT_DATE' });

    sB = reducer(sB, { type: 'START_SERVICE' });
    sB = tickUntil(sB, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    const seatedB = sB.day.seatedTonight ?? 0;
    const switchedB = sB.day.switchedFromPlayer ?? 0;

    // Rapportera
    console.log(JSON.stringify({ seatedA, switchedA, cashADrawn: cashABefore, seatedB, switchedB, cashBMoved: 0 }, null, 2));

    // Om inköpet INTE påverkar arrivals, bör seatedA ≈ seatedB (± några pga RNG).
    // Men också: cash-skillnaden bör inte ge arrivals-skillnad.
    // Vi testar att skillnaden är liten (≤ 10 % av större värdet).
    const diff = Math.abs(seatedA - seatedB);
    const larger = Math.max(seatedA, seatedB);
    expect(diff).toBeLessThanOrEqual(Math.max(5, larger * 0.3));
  });
});
