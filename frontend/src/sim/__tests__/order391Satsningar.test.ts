// ORDER 391 (Anders 2026-12-17) — satsningar: marknadsföring + gästspel.
// Enhetstester för sim-mekaniken (ingen UI).

import { describe, expect, it } from 'vitest';
import { reducer } from '../../strategic/simulation/reducer';
import { startInFoodtruck } from '../../strategic/testHarness/weekHarness';
import { campaignLift } from '../economy';
import { CAMPAIGNS, GUEST_CHEF } from '../balance';

describe('ORDER 391B — marknadsföring', () => {
  it('SPEND_ON_CAMPAIGN drar beloppet från kassan och lägger till i campaignRoll', () => {
    let s = startInFoodtruck(1);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    const cashBefore = s.cash;
    s = reducer(s, { type: 'SPEND_ON_CAMPAIGN', channel: 'posters', amountSek: 400 });
    expect(s.cash).toBe(cashBefore - 400);
    expect(s.economy.campaignRoll).toHaveLength(1);
    expect(s.economy.campaignRoll![0].channel).toBe('posters');
    expect(s.economy.campaignRoll![0].amountSek).toBe(400);
  });

  it('campaignLift följer avtagande-formeln', () => {
    let s = startInFoodtruck(2);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    // 400 kr på posters: maxLyft × (1 − e^(−400/400)) = 0,05 × 0,632 ≈ 0,0316
    s = reducer(s, { type: 'SPEND_ON_CAMPAIGN', channel: 'posters', amountSek: 400 });
    const lift = campaignLift(s);
    const expected = CAMPAIGNS.channels.posters.maxLyft * (1 - Math.exp(-400 / CAMPAIGNS.channels.posters.scale));
    expect(lift).toBeCloseTo(expected, 4);
  });

  it('avvisar SPEND när kassan är för liten', () => {
    let s = startInFoodtruck(3);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    s = { ...s, cash: 100 };
    const next = reducer(s, { type: 'SPEND_ON_CAMPAIGN', channel: 'dagbladet', amountSek: 900 });
    expect(next.cash).toBe(100);
    expect(next.economy.campaignRoll ?? []).toHaveLength(0);
  });
});

describe('ORDER 391D — gästspel', () => {
  it('BOOK_GUEST_CHEF (campus) sätter booking UTAN att dra arvodet (dras på kvällen)', () => {
    let s = startInFoodtruck(4);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    const cashBefore = s.cash;
    const bookDay = s.day.dayNumber + GUEST_CHEF.bookLeadEvenings;
    s = reducer(s, { type: 'BOOK_GUEST_CHEF', kind: 'campus', chefName: 'Saga Lindvret', dayNumber: bookDay });
    // ORDER 393 Del 3 — arvodet dras på gästspelskvällen, inte vid bokning.
    expect(s.cash).toBe(cashBefore);
    expect(s.economy.guestChefBooking?.kind).toBe('campus');
    expect(s.economy.guestChefBooking?.chefName).toBe('Saga Lindvret');
    expect(s.economy.guestChefBooking?.dayNumber).toBe(bookDay);
  });

  it('avvisar BOOK tidigare än bookLeadEvenings', () => {
    let s = startInFoodtruck(5);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    const next = reducer(s, { type: 'BOOK_GUEST_CHEF', kind: 'campus', chefName: 'X', dayNumber: s.day.dayNumber + 1 });
    expect(next.economy.guestChefBooking).toBeUndefined();
  });

  it('CANCEL_GUEST_CHEF tar HALVA arvodet som avbokningsavgift (ORDER 393 Del 3)', () => {
    let s = startInFoodtruck(6);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    const bookDay = s.day.dayNumber + GUEST_CHEF.bookLeadEvenings; // 3 fram
    s = reducer(s, { type: 'BOOK_GUEST_CHEF', kind: 'campus', chefName: 'X', dayNumber: bookDay });
    const cashBefore = s.cash; // ingen debit vid bokning (Del 3)
    const next = reducer(s, { type: 'CANCEL_GUEST_CHEF' });
    // eveningsBefore = 3, cancelUntilEveningsBefore = 2 → avbokning tillåten.
    // Avbokningsavgift = feeSek × cancelFeeShare = 3000 × 0,5 = 1500 (dras).
    expect(next.cash).toBe(cashBefore - Math.round(GUEST_CHEF.campusFeeSek * GUEST_CHEF.cancelFeeShare));
    expect(next.economy.guestChefBooking).toBeNull();
  });

  it('avvisar stjärnkock utan rykte-tröskel', () => {
    let s = startInFoodtruck(7);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    s = { ...s, reputation: 0.5 }; // under threshold 0.75
    const next = reducer(s, { type: 'BOOK_GUEST_CHEF', kind: 'star', chefName: 'Y', dayNumber: s.day.dayNumber + 3 });
    expect(next.economy.guestChefBooking).toBeUndefined();
  });
});
