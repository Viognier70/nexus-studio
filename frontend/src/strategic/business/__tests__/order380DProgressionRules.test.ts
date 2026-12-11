// ORDER 380D (Anders 2026-12-09, provspelet 2026-12-09) — vad som syns första morgonen.
//
// Testet pinar tre tillstånd:
//   1. Dag 1 (ny spelare): Säg upp dold, Skala ner dold, rummets val ≤ 3.
//   2. Dag 2 utan minuskväll: Säg upp syns, Skala ner syns men låst, rummets val ≤ ∞.
//   3. Dag 2 efter minuskväll: Skala ner blir valbar (enabled).

import { describe, expect, it } from 'vitest';
import { day1Visibility, hadNegativeEvening } from '../progressionRules';
import { makeInitialState } from '../../simulation/model';
import type { SimulationState } from '../../types';

function withDay(state: SimulationState, day: number): SimulationState {
  return { ...state, day: { ...state.day, dayNumber: day } };
}

function withEveningResult(state: SimulationState, resultSek: number): SimulationState {
  const prev = state.economy?.eveningResults ?? [];
  return {
    ...state,
    economy: {
      ...state.economy,
      eveningResults: [...prev, { day: state.day.dayNumber, resultSek, revenueSek: 0, costsSek: 0 } as never]
    }
  };
}

describe('ORDER 380D — dag-1-regler', () => {
  const base = makeInitialState(7);

  it('dag 1: Säg upp dold, Skala ner dold, rummet max 3 val', () => {
    const s = withDay(base, 1);
    const v = day1Visibility(s);
    expect(v.teamFireButton).toBe(false);
    expect(v.scaleDownPanel).toBe('hidden');
    expect(v.investmentPanel).toBe(true);
    expect(v.roomChoiceLimit).toBe(3);
  });

  it('dag 2 utan minuskväll: Säg upp syns, Skala ner syns men låst', () => {
    const s = withDay(base, 2);
    const v = day1Visibility(s);
    expect(v.teamFireButton).toBe(true);
    expect(v.scaleDownPanel).toBe('disabled');
    expect(v.roomChoiceLimit).toBe(0);
  });

  it('dag 2 efter minuskväll: Skala ner valbar (enabled)', () => {
    const s = withEveningResult(withDay(base, 2), -500);
    expect(hadNegativeEvening(s)).toBe(true);
    expect(day1Visibility(s).scaleDownPanel).toBe('enabled');
  });

  it('en pluskväll räknas inte som minuskväll', () => {
    const s = withEveningResult(withDay(base, 2), 500);
    expect(hadNegativeEvening(s)).toBe(false);
    expect(day1Visibility(s).scaleDownPanel).toBe('disabled');
  });

  it('Investment-panelen är alltid synlig', () => {
    for (const day of [1, 2, 7, 30]) {
      expect(day1Visibility(withDay(base, day)).investmentPanel).toBe(true);
    }
  });
});
