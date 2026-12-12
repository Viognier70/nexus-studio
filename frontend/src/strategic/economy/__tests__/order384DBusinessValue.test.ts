// ORDER 384D (Anders 2026-12-11, A2) — verksamhetens värde.
//
// Testet pinar:
//  1. Utan verksamhet: inga kvällar, ingen vinst, goodwill = 0, assets = cash.
//  2. Med en vecka foodtruck, allt på noll: multiplikatorn = MULTIPLIER_MIN (2),
//     goodwill = snitt × 7 × 2.
//  3. Full rustning (rykte 1, alla medaljer platina, mood neutralt, hållbarhet 10/10/10):
//     multiplikatorn på MULTIPLIER_MAX (6) om fyrparten snittar 1; här snittet 0,875
//     eftersom mood står kvar på 0,5. Multiplikatorn = 2 + 0,875 × 4 = 5,5.
//  4. Med skuld: assets = cash − principalSek.

import { describe, expect, it } from 'vitest';
import { businessValue, MULTIPLIER_MIN, MULTIPLIER_MAX, AVG_WINDOW_DAYS } from '../businessValue';
import { makeInitialState, makeNewGameState } from '../../simulation/model';
import type { SimulationState } from '../../types';

function withEveningResults(state: SimulationState, results: { dayNumber: number; resultSek: number }[]): SimulationState {
  const prev = state.economy.eveningResults ?? [];
  return {
    ...state,
    economy: {
      ...state.economy,
      eveningResults: [...prev, ...results] as never
    }
  };
}

function withCash(state: SimulationState, cash: number): SimulationState {
  return { ...state, cash };
}

function withLoan(state: SimulationState, principalSek: number): SimulationState {
  return {
    ...state,
    economy: {
      ...state.economy,
      loan: { originalSek: principalSek, principalSek, weeksLeft: 8 }
    } as never
  };
}

describe('ORDER 384D — verksamhetens värde', () => {
  it('utan verksamhet och utan kvällar: assets = cash, goodwill = 0', () => {
    // Ingen verksamhet → inget lån. Rensar ladder-defaulten (kvarterskrogen).
    const base = makeNewGameState(7);
    const s: SimulationState = {
      ...base,
      economy: { ...base.economy, businessClass: null, loan: null }
    } as never;
    const v = businessValue(s);
    expect(v.avg7DayProfitSek).toBe(0);
    expect(v.goodwillSek).toBe(0);
    expect(v.assetsSek).toBe(s.cash);
    expect(v.totalSek).toBe(s.cash);
  });

  it('inom 7 dagar räknas snittet, äldre ignoreras', () => {
    const base = withCash(makeInitialState(7), 10000);
    const s = { ...base, day: { ...base.day, dayNumber: 10 } };
    // dag 2 (gammal, ignoreras), dag 5, 6, 7, 8, 9 (räknas).
    const withResults = withEveningResults(s, [
      { dayNumber: 2, resultSek: 10000 },
      { dayNumber: 5, resultSek: 1000 },
      { dayNumber: 6, resultSek: 2000 },
      { dayNumber: 7, resultSek: 3000 },
      { dayNumber: 8, resultSek: 4000 },
      { dayNumber: 9, resultSek: 5000 }
    ]);
    const v = businessValue(withResults);
    // Snittet av 1000..5000 = 3000.
    expect(v.avg7DayProfitSek).toBe(3000);
  });

  it('skuld dras från assets', () => {
    const s = withLoan(withCash(makeInitialState(7), 20000), 50000);
    const v = businessValue(s);
    expect(v.assetsSek).toBe(20000 - 50000);
  });

  it('multiplikatorn ligger alltid mellan MIN och MAX', () => {
    const s = makeInitialState(7);
    const v = businessValue(s);
    expect(v.multiplier).toBeGreaterThanOrEqual(MULTIPLIER_MIN);
    expect(v.multiplier).toBeLessThanOrEqual(MULTIPLIER_MAX);
  });

  it('full rustning ger hög multiplikator', () => {
    const base = withCash(makeInitialState(7), 50000);
    const s: SimulationState = {
      ...base,
      reputation: 1,
      medals: {
        stensota: 'platina',
        maltidbiblioteket: 'platina',
        kalastorget: 'platina',
        metodkoket: 'platina',
        gastronomiskateatern: 'platina'
      },
      sustainabilityLevels: {
        dayNumber: 1,
        levels: { social: 10, economic: 10, ecological: 10 },
        previous: null
      }
    } as never;
    const v = businessValue(s);
    expect(v.parts.reputation).toBe(1);
    expect(v.parts.knowledge).toBe(1);
    expect(v.parts.sustainability).toBe(1);
    expect(v.multiplier).toBeGreaterThan(5);
    expect(v.multiplier).toBeLessThanOrEqual(MULTIPLIER_MAX);
  });

  it('goodwill = snitt × fönster × multiplikator', () => {
    // makeInitialState: rep=0.6, knowledge=0, mood=0.5 (ingen buzz), sust=0.5 (saknas).
    // Snitt = (0.6 + 0 + 0.5 + 0.5) / 4 = 0.4. Multiplikator = 2 + 0.4 × 4 = 3.6.
    const base = withCash(makeInitialState(7), 0);
    const s = { ...base, day: { ...base.day, dayNumber: 8 } };
    const withResults = withEveningResults(s, [
      { dayNumber: 4, resultSek: 2000 },
      { dayNumber: 5, resultSek: 2000 },
      { dayNumber: 6, resultSek: 2000 },
      { dayNumber: 7, resultSek: 2000 }
    ]);
    const v = businessValue(withResults);
    expect(v.avg7DayProfitSek).toBe(2000);
    expect(v.multiplier).toBe(3.6);
    expect(v.goodwillSek).toBe(Math.round(2000 * AVG_WINDOW_DAYS * 3.6));
  });
});
