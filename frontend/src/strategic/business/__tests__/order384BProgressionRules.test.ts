// ORDER 384B (Anders 2026-12-11, A1) — progression()-regler för resan uppåt.
//
// Pinar:
//   1. Före provet (ingen verksamhet, passedExam=false): beforeExam-läge, inga morgonval,
//      laget dolt, banken säger needMedal.
//   2. Efter klarat prov utan verksamhet: beforeExam fortfarande (foodtruck ej tagen),
//      banken säger offerFoodtruck.
//   3. Med foodtruck: foodtruck-läge, morgonval + lag öppna, bank operational.
//   4. Med vinbar: vinbar+-läge, allt öppet.
//   5. Dag 1 efter foodtruck-start: Säg upp dold, Skala ner dold, rummet max 3.
//   6. Dag 2 efter minuskväll: Skala ner valbar.

import { describe, expect, it } from 'vitest';
import { progression } from '../progressionRules';
import { makeInitialState, makeNewGameState } from '../../simulation/model';
import { reducer } from '../../simulation/reducer';
import type { SimulationState } from '../../types';

function withDay(state: SimulationState, day: number): SimulationState {
  return { ...state, day: { ...state.day, dayNumber: day } };
}
function withBusiness(state: SimulationState, cls: SimulationState['economy']['businessClass']): SimulationState {
  return { ...state, economy: { ...state.economy, businessClass: cls } };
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

describe('ORDER 384B — progression() enligt A1', () => {
  it('ny spelare utan verksamhet, utan klarat prov: beforeExam + bank needMedal', () => {
    const s = reducer(makeNewGameState(7), { type: 'BEGIN_INTRODUCTION' });
    const p = progression(s);
    expect(p.phase).toBe('beforeExam');
    expect(p.showDayActions).toBe(false);
    expect(p.showTeam).toBe(false);
    expect(p.bankState).toBe('needMedal');
  });

  it('med foodtruck: foodtruck-läge, morgonval + lag öppna, bank operational', () => {
    const base = makeInitialState(7);
    const s = withBusiness(withDay(base, 2), 'foodtruck');
    const p = progression(s);
    expect(p.phase).toBe('foodtruck');
    expect(p.showDayActions).toBe(true);
    expect(p.showTeam).toBe(true);
    expect(p.bankState).toBe('operational');
  });

  it('med vinbar: vinbar+-läge, allt öppet', () => {
    const base = makeInitialState(7);
    const s = withBusiness(withDay(base, 5), 'vinbar');
    const p = progression(s);
    expect(p.phase).toBe('vinbar+');
    expect(p.showDayActions).toBe(true);
  });

  it('dag 1 efter foodtruck-start: Säg upp dold, Skala ner dold, rummet max 3', () => {
    const base = makeInitialState(7);
    const s = withBusiness(withDay(base, 1), 'foodtruck');
    const p = progression(s);
    expect(p.teamFireButton).toBe(false);
    expect(p.scaleDownPanel).toBe('hidden');
    expect(p.roomChoiceLimit).toBe(3);
  });

  it('dag 2 efter minuskväll (foodtruck): Skala ner valbar', () => {
    const base = makeInitialState(7);
    const s = withEveningResult(withBusiness(withDay(base, 2), 'foodtruck'), -500);
    expect(progression(s).scaleDownPanel).toBe('enabled');
  });

  it('utan verksamhet dag 3: Skala ner dold', () => {
    const base = makeInitialState(7);
    // makeInitialState default: businessClass=kvarterskrogen. Sätt null för "utan verksamhet".
    const s = withBusiness(withDay(base, 3), null);
    expect(progression(s).scaleDownPanel).toBe('hidden');
    expect(progression(s).phase).toBe('beforeExam');
  });
});
