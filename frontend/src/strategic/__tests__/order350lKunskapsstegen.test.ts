// ORDER 350L (Anders 2026-12-04) — Kunskapsstegen spelbar från början till slut: start, svar,
// stanna/gå vidare, tillbaka till säkra steget, belöning i rykte + publicitet.

import { describe, expect, it } from 'vitest';
import { reducer } from '../simulation/reducer';
import { makeInitialState } from '../simulation/model';
import { bankQuestionById } from '../knowledge/questionBank';
import { forloppQuestionById, isForloppId } from '../knowledge/forloppRegistry';
import { NUM_STEPS } from '../stensota/kunskapsstegen';
import type { SimulationState } from '../types';

function withMedals(s: SimulationState): SimulationState {
  return { ...s, medals: { ...s.medals, stensota: 'silver', metodkoket: 'silver' } };
}

function answerCurrent(s: SimulationState, correct: boolean): SimulationState {
  const ks = s.kunskapsstegen!;
  const id = ks.questionIds![ks.step];
  if (isForloppId(id)) {
    const ord = forloppQuestionById(id)!;
    const ordering = correct
      ? [...Array(ord.steps.length).keys()]
      : [...Array(ord.steps.length).keys()].reverse();
    return reducer(s, { type: 'KUNSKAPSSTEGEN_ANSWER', ordering });
  }
  const q = bankQuestionById(id)!;
  const chosenIndex = correct ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
  return reducer(s, { type: 'KUNSKAPSSTEGEN_ANSWER', chosenIndex });
}

describe('ORDER 350L — Kunskapsstegen', () => {
  it('startar inte utan silver i två paviljonger', () => {
    const s = makeInitialState(42);
    const after = reducer(s, { type: 'KUNSKAPSSTEGEN_START' });
    expect(after.kunskapsstegen).toBeUndefined();
  });

  it('startar med nio frågor när silver finns i två paviljonger', () => {
    const s = withMedals(makeInitialState(42));
    const after = reducer(s, { type: 'KUNSKAPSSTEGEN_START' });
    expect(after.kunskapsstegen?.questionIds).toHaveLength(NUM_STEPS);
    expect(after.kunskapsstegen?.step).toBe(0);
    expect(after.kunskapsstegen?.completed).toBe(false);
  });

  it('rätt svar → Gå vidare flyttar fram ett steg; lastCorrect nollställs', () => {
    let s = withMedals(makeInitialState(42));
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_START' });
    s = answerCurrent(s, true);
    expect(s.kunskapsstegen?.lastCorrect).toBe(true);
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    expect(s.kunskapsstegen?.step).toBe(1);
    expect(s.kunskapsstegen?.lastCorrect).toBeNull();
  });

  it('fel svar → CONTINUE tar tillbaka till senaste säkra steget', () => {
    let s = withMedals(makeInitialState(42));
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_START' });
    // Avancera 4 rätta → step 4; safeStep uppdateras vid stay, inte vid rätt. Så safeStep = 0 fortfarande.
    for (let i = 0; i < 4; i++) {
      s = answerCurrent(s, true);
      s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    }
    expect(s.kunskapsstegen?.step).toBe(4);
    s = answerCurrent(s, false);
    expect(s.kunskapsstegen?.lastCorrect).toBe(false);
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    expect(s.kunskapsstegen?.step).toBe(s.kunskapsstegen?.safeStep);
  });

  it('Stanna låser körningen, delar ut rykte + publicitet (guestBuzz)', () => {
    let s = withMedals(makeInitialState(42));
    const repBefore = s.reputation;
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_START' });
    // Svara rätt tre gånger, sedan stanna vid steg 3 (säkert steg).
    for (let i = 0; i < 3; i++) {
      s = answerCurrent(s, true);
      s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    }
    // Nu på steg 3. Svara rätt för att få Stay/Continue-valet.
    s = answerCurrent(s, true);
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_STAY' });
    expect(s.kunskapsstegen?.completed).toBe(true);
    // Steg 3 är ett säkert steg → reward = 3, så rykte höjs.
    expect(s.reputation).toBeGreaterThan(repBefore);
    // Buzz-raden tillagd.
    const added = (s.guestBuzz ?? []).filter((b) => b.nameIndex === -1);
    expect(added.length).toBeGreaterThan(0);
  });
});
