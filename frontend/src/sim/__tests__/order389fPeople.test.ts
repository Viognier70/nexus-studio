// ORDER 389F del 2 §9–11 (Anders 2026-12-16) — gästerna är personer i byn.
// Verifierar grundinvarianten:
//   §9: plannedPlayerDemand är "efterfrågan efter konkurrens" (0 < demand ≤ cap).
//   §11: playerChoiceShare ändras när en konkurrents pris eller rykte ändras,
//        dvs. spelets gästval (vikter per gästgrupp och kvarter) är i bruk.

import { describe, expect, it } from 'vitest';
import { plannedPlayerDemand } from '../villageLive';
import { playerChoiceShare } from '../village';
import { dailyGuestCap } from '../economy';
import { startInFoodtruck } from '../../strategic/testHarness/weekHarness';
import { reducer } from '../../strategic/simulation/reducer';

describe('ORDER 389F.9 — kvällens efterfrågan är de personer som faktiskt väljer spelaren', () => {
  it('plannedPlayerDemand är positiv och lägre än cap-taket när konkurrenter finns', () => {
    const s = reducer(startInFoodtruck(42), { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    const demand = plannedPlayerDemand(s);
    const cap = dailyGuestCap(s);
    expect(demand).toBeGreaterThan(0);
    expect(demand).toBeLessThanOrEqual(cap);
    // Med konkurrenterna i spelet ska spelaren inte få 100 % av kvällens gäster.
    expect(demand).toBeLessThan(cap);
  });
});

describe('ORDER 389F.11 — personerna väljer krog (viktat efter smak, pris, rykte)', () => {
  it('spelarens andel ändras när en konkurrent "sänker priset" via human plan', () => {
    const s = reducer(startInFoodtruck(42), { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    // Grillvagnen: ta över som människa och sätt billigt pris.
    let s2 = reducer(s, { type: 'SET_RIVAL_CONTROL', rivalId: 'grillvagnen', control: 'human' });
    s2 = reducer(s2, { type: 'SET_RIVAL_PLAN', rivalId: 'grillvagnen', plan: { open: true, billSek: 150, spot: null } });
    const shareHigh = playerChoiceShare(s2);
    // Sänk Grillvagnens pris drastiskt.
    const s3 = reducer(s2, { type: 'SET_RIVAL_PLAN', rivalId: 'grillvagnen', plan: { open: true, billSek: 30, spot: null } });
    const shareLow = playerChoiceShare(s3);
    // När Grillvagnen blir billigare sjunker spelarens andel.
    expect(shareLow).toBeLessThan(shareHigh);
  });
});
