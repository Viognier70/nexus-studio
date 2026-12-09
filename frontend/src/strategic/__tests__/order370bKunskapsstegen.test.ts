// ORDER 370B.2 (Anders 2026-12-09, besluten 1 och 2) — Kunskapsstegen:
// 1. Stanna behåller belöningen för det HÖGSTA steg spelaren har nått (inte närmaste säkra).
//    Ett fel svar faller tillbaka till senaste säkra steg (3 eller 6).
//    Valet Stanna eller Gå vidare erbjuds efter varje rätt svar.
// 2. Stegen slutar på guld i v1 (3 brons, 3 silver, 3 guld = 9 steg). Platina läggs till när
//    platinafrågor finns.

import { describe, expect, it } from 'vitest';
import { reducer } from '../simulation/reducer';
import { makeInitialState } from '../simulation/model';
import { bankQuestionById } from '../knowledge/questionBank';
import { forloppQuestionById, isForloppId } from '../knowledge/forloppRegistry';
import { NUM_STEPS, SAFE_STEPS, STEG_REWARD, STEP_LEVELS } from '../stensota/kunskapsstegen';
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

describe('ORDER 370B.2 beslut 2 — guld-taket i v1', () => {
  it('nio steg totalt (3 brons + 3 silver + 3 guld), inga platinafrågor i STEP_LEVELS', () => {
    expect(NUM_STEPS).toBe(9);
    expect(STEP_LEVELS.filter((l) => l === 'brons')).toHaveLength(3);
    expect(STEP_LEVELS.filter((l) => l === 'silver')).toHaveLength(3);
    expect(STEP_LEVELS.filter((l) => l === 'guld')).toHaveLength(3);
    expect(STEP_LEVELS.filter((l) => l === 'platina')).toHaveLength(0);
  });

  it('säkra steg är 0, 3, 6, 9 (nivåerna i v1)', () => {
    expect([...SAFE_STEPS]).toEqual([0, 3, 6, 9]);
  });
});

describe('ORDER 370B.2 beslut 1 — stanna behåller belöningen för det högsta steg', () => {
  it('safeStep uppdateras automatiskt när spelaren klarar en nivå (steg 3, 6, 9)', () => {
    let s = withMedals(makeInitialState(42));
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_START' });
    // Starten: safeStep = 0.
    expect(s.kunskapsstegen?.safeStep).toBe(0);
    // Tre rätta svar → step=3, säkra steget blir 3.
    for (let i = 0; i < 3; i++) {
      s = answerCurrent(s, true);
      s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    }
    expect(s.kunskapsstegen?.step).toBe(3);
    expect(s.kunskapsstegen?.safeStep).toBe(3);
    // Två till → step=5, safeStep står kvar på 3 tills steg 6 nås.
    for (let i = 0; i < 2; i++) {
      s = answerCurrent(s, true);
      s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    }
    expect(s.kunskapsstegen?.step).toBe(5);
    expect(s.kunskapsstegen?.safeStep).toBe(3);
    // Ett till → step=6, safeStep=6.
    s = answerCurrent(s, true);
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    expect(s.kunskapsstegen?.step).toBe(6);
    expect(s.kunskapsstegen?.safeStep).toBe(6);
  });

  it('fel svar vid step=5 faller tillbaka till safeStep=3 (senaste säkra steget)', () => {
    let s = withMedals(makeInitialState(42));
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_START' });
    // Klarar 3 brons + 2 silver = step 5, safeStep = 3.
    for (let i = 0; i < 5; i++) {
      s = answerCurrent(s, true);
      s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    }
    expect(s.kunskapsstegen?.step).toBe(5);
    expect(s.kunskapsstegen?.safeStep).toBe(3);
    // Fel vid steg 5 → tillbaka till 3.
    s = answerCurrent(s, false);
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    expect(s.kunskapsstegen?.step).toBe(3);
    expect(s.kunskapsstegen?.safeStep).toBe(3);
  });

  it('Stanna vid step=5 (efter rätt svar) ger belöning för 5, inte 3', () => {
    let s = withMedals(makeInitialState(42));
    const repBefore = s.reputation;
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_START' });
    // Klarar 3 brons + 1 silver, nu på step=4 → svara rätt → lastCorrect=true, finalStep=5.
    for (let i = 0; i < 4; i++) {
      s = answerCurrent(s, true);
      s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    }
    expect(s.kunskapsstegen?.step).toBe(4);
    s = answerCurrent(s, true);
    expect(s.kunskapsstegen?.lastCorrect).toBe(true);
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_STAY' });
    expect(s.kunskapsstegen?.completed).toBe(true);
    expect(s.kunskapsstegen?.stepReached).toBe(5);
    // Belöningen: 5 × STEG_REWARD.reputationPerStep ≈ repBefore + 0.075.
    const expectedRepBoost = 5 * STEG_REWARD.reputationPerStep;
    expect(s.reputation).toBeCloseTo(repBefore + expectedRepBoost, 5);
  });

  it('platina (steg 9, sista guld) ger full belöning utan Stanna-beslut', () => {
    let s = withMedals(makeInitialState(42));
    const repBefore = s.reputation;
    s = reducer(s, { type: 'KUNSKAPSSTEGEN_START' });
    // Svara rätt på alla 9 steg.
    for (let i = 0; i < NUM_STEPS; i++) {
      s = answerCurrent(s, true);
      s = reducer(s, { type: 'KUNSKAPSSTEGEN_CONTINUE' });
    }
    expect(s.kunskapsstegen?.completed).toBe(true);
    expect(s.kunskapsstegen?.stepReached).toBe(NUM_STEPS);
    // Belöning: 9 × STEG_REWARD.reputationPerStep.
    expect(s.reputation).toBeCloseTo(repBefore + NUM_STEPS * STEG_REWARD.reputationPerStep, 5);
  });
});
