// ORDER 394 Del 1 (Anders 2026-12-17) — ryktet reagerar i proportion.
// Målen:
//  1. En kväll med snittnöjdhet 0,85–0,90 ändrar ryktet högst ±0,03.
//  2. Snittnöjdhet ≥ 0,95 höjer ryktet; ≤ 0,70 sänker det tydligt.
//  3. Ryktet ändras högst 0,10 per kväll (utom allvarliga händelser).
//  4. Från 0,68 krävs minst 5 kvällar med snittnöjdhet ≤ 0,75 för att
//     nå under 0,30.

import { describe, expect, it } from 'vitest';
import { makeInitialState } from '../model';
import {
  HAPPY_GAIN,
  UNHAPPY_COST,
  HAPPY_THRESHOLD,
  UNHAPPY_THRESHOLD,
  reputationEventDeparture,
  reconcileEveningReputationCap
} from '../reputation';
import { REPUTATION } from '../../../sim/balance';
import type { SimulationState } from '../../types';

function newState(startRep = 0.60): SimulationState {
  const s = makeInitialState(42);
  s.reputation = startRep;
  s.day = { ...s.day, period: 'dinner', eveningRepOpDelta: 0 };
  return s;
}

// Simulera N guester med en given snittnöjdhet; använder en 70/20/10-fördelning
// kring snittet: 70 % vid snitt, 20 % lite över, 10 % lite under — så att
// HAPPY/UNHAPPY-trösklarna aktiveras realistiskt.
function serveEvening(s: SimulationState, n: number, avgSat: number): void {
  const happyCount = Math.round(n * (avgSat >= HAPPY_THRESHOLD ? 0.7 : avgSat >= 0.75 ? 0.3 : 0.1));
  const unhappyCount = Math.round(n * (avgSat <= UNHAPPY_THRESHOLD ? 0.7 : avgSat <= 0.75 ? 0.3 : 0.1));
  for (let i = 0; i < happyCount; i++) reputationEventDeparture(s, 0.90);
  for (let i = 0; i < unhappyCount; i++) reputationEventDeparture(s, 0.50);
  // Resten neutrala — ingen effekt.
  const neutralCount = n - happyCount - unhappyCount;
  for (let i = 0; i < neutralCount; i++) reputationEventDeparture(s, 0.75);
}

describe('ORDER 394 Del 1 — ryktet reagerar i proportion', () => {
  it('mål 1: snittnöjdhet 0,85–0,90 ändrar ryktet högst ±0,03 (50 gäster)', () => {
    const s = newState(0.60);
    const before = s.reputation;
    serveEvening(s, 50, 0.87);
    reconcileEveningReputationCap(s);
    const delta = Math.abs(s.reputation - before);
    expect(delta).toBeLessThanOrEqual(0.03);
  });

  it('mål 2a: snittnöjdhet ≥ 0,95 höjer ryktet', () => {
    const s = newState(0.60);
    const before = s.reputation;
    serveEvening(s, 50, 0.95);
    reconcileEveningReputationCap(s);
    expect(s.reputation).toBeGreaterThan(before);
  });

  it('mål 2b: snittnöjdhet ≤ 0,70 sänker ryktet tydligt (> 0,02)', () => {
    const s = newState(0.60);
    const before = s.reputation;
    serveEvening(s, 50, 0.65);
    reconcileEveningReputationCap(s);
    expect(before - s.reputation).toBeGreaterThan(0.02);
  });

  it('mål 3: ryktet ändras högst 0,10 per kväll utan allvarliga händelser', () => {
    const s = newState(0.60);
    const before = s.reputation;
    // Simulera 500 unhappy-gäster (långt över taket utan cap-reglering).
    for (let i = 0; i < 500; i++) reputationEventDeparture(s, 0.40);
    reconcileEveningReputationCap(s);
    const delta = before - s.reputation;
    expect(delta).toBeLessThanOrEqual(REPUTATION.eveningCap + 1e-9);
  });

  it('mål 4: från 0,68 krävs minst 5 kvällar med snittnöjdhet ≤ 0,75 för att nå under 0,30', () => {
    const s = newState(0.68);
    let evenings = 0;
    while (s.reputation >= 0.30 && evenings < 20) {
      s.day = { ...s.day, eveningRepOpDelta: 0 };
      serveEvening(s, 50, 0.75);
      reconcileEveningReputationCap(s);
      evenings++;
    }
    expect(evenings).toBeGreaterThanOrEqual(5);
  });

  it('HAPPY_GAIN och UNHAPPY_COST speglar REPUTATION.happyGain / unhappyCost', () => {
    expect(HAPPY_GAIN).toBe(REPUTATION.happyGain);
    expect(UNHAPPY_COST).toBe(REPUTATION.unhappyCost);
  });
});
