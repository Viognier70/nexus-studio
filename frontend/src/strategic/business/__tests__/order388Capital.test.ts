// ORDER 388 E — kvarterens kapital-effekter.

import { describe, expect, it } from 'vitest';
import { makeInitialState } from '../../simulation/model';
import { applyReputationDelta } from '../../simulation/reputation';
import { truckSpotPoolK } from '../../../sim/districts';
import { DISTRICTS } from '../../../sim/balance';
import type { SimulationState } from '../../types';

function truckAt(spot: 'prastgatan' | 'gastgivaregarden' | 'sjon' | 'torget' | 'magasinsgatan' | 'campus'): SimulationState {
  const s = makeInitialState(1);
  s.economy = { ...s.economy, businessClass: 'foodtruck', truckSpot: spot };
  s.day = { ...s.day, period: 'dinner', eveningRepOpDelta: 0 };
  return s;
}

describe('ORDER 388 C — Prästgatan: reputationSpreadK × 1,5', () => {
  it('rykteändring multipliceras med 1,5 åt båda hållen', () => {
    const s = truckAt('prastgatan');
    const start = s.reputation;
    applyReputationDelta(s, +0.01);
    expect(s.reputation - start).toBeCloseTo(0.01 * 1.5, 5);
    const start2 = s.reputation;
    applyReputationDelta(s, -0.01);
    expect(start2 - s.reputation).toBeCloseTo(0.01 * 1.5, 5);
  });
  it('utan Prästgatan: ingen multiplikator', () => {
    const s = truckAt('torget');
    const start = s.reputation;
    applyReputationDelta(s, +0.01);
    expect(s.reputation - start).toBeCloseTo(0.01, 5);
  });
});

describe('ORDER 388 C — Sjön: ecoGuestK (0,9–1,2)', () => {
  it('utan tidigare svinnandel ger faktor nära övre gränsen (bra start)', () => {
    const s = truckAt('sjon');
    const k = truckSpotPoolK(s);
    // Ingen eveningResult → wasteShare = 0 → raw = 1 + 0,2 × (1 − 0/0,15) = 1,2
    // clampat till [0,9; 1,2] → 1,2.
    expect(k).toBeCloseTo(1.2, 3);
  });
  it('hög svinnandel ger nedre gränsen', () => {
    const s = truckAt('sjon');
    s.economy = { ...s.economy, eveningResults: [{ dayNumber: 1, resultSek: 0, wasteShare: 0.30 }] };
    const k = truckSpotPoolK(s);
    // wasteShare 0,30 / 0,15 = 2 → raw = 1 + 0,2 × (1 − 2) = 0,8 → clampat 0,9.
    expect(k).toBeCloseTo(0.9, 3);
  });
  it('inom bandet', () => {
    const s = truckAt('sjon');
    s.economy = { ...s.economy, eveningResults: [{ dayNumber: 1, resultSek: 0, wasteShare: 0.15 }] };
    // wasteShare 0,15 / 0,15 = 1 → raw = 1 + 0,2 × 0 = 1,0.
    expect(truckSpotPoolK(s)).toBeCloseTo(1.0, 3);
  });
});

describe('ORDER 388 C — capital-blocket finns i balance', () => {
  it('alla sex platser har kapital-poster', () => {
    expect(DISTRICTS.capital.torget.kind).toBe('economic');
    expect(DISTRICTS.capital.magasinsgatan.kind).toBe('social');
    expect(DISTRICTS.capital.prastgatan.kind).toBe('social');
    expect(DISTRICTS.capital.campus.kind).toBe('scientific');
    expect(DISTRICTS.capital.gastgivaregarden.kind).toBe('cultural');
    expect(DISTRICTS.capital.sjon.kind).toBe('ecological');
  });
});
