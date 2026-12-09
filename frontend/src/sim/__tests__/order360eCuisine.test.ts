// ORDER 360E §3 — foodtruckens kök (TRUCK_CUISINES). Köket sätts när vagnen öppnas
// (openFoodtruck / LADDER_TAKE i introduktionen). I v1 är bara 'svensk-grill' spelbar;
// övriga 22 kök finns i datamodellen men lyckohjulet landar aldrig på dem.

import { describe, expect, it } from 'vitest';
import { reducer } from '../../strategic/simulation/reducer';
import { makeNewGameState } from '../../strategic/simulation/model';
import { bankQuestionById } from '../../strategic/knowledge/questionBank';
import { forloppQuestionById, isForloppId } from '../../strategic/knowledge/forloppRegistry';
import type { SimulationState } from '../../strategic/types';
import { TRUCK_CUISINES, playableTruckCuisines } from '../balance';

function passBronzeAndTakeTruck(seed: number): SimulationState {
  let s = reducer(makeNewGameState(seed), { type: 'BEGIN_INTRODUCTION' });
  const practice = (s: SimulationState): SimulationState => {
    s = reducer(s, { type: 'VISIT_PAVILION', pavilion: 'stensota', mode: 'practice' });
    for (const id of s.pavilionVisit!.questionIds) {
      if (isForloppId(id)) {
        const ord = forloppQuestionById(id)!;
        s = reducer(s, { type: 'ANSWER_VISIT_ORDNING', ordering: [...Array(ord.steps.length).keys()] });
      } else {
        const q = bankQuestionById(id)!;
        s = reducer(s, { type: 'ANSWER_VISIT', chosenIndex: q.correctIndex });
      }
      s = reducer(s, { type: 'NEXT_VISIT_QUESTION' });
    }
    return reducer(s, { type: 'CLOSE_VISIT' });
  };
  const exam = (s: SimulationState, correct: number): SimulationState => {
    s = reducer(s, { type: 'VISIT_PAVILION', pavilion: 'stensota', mode: 'exam' });
    const ids = s.pavilionVisit!.questionIds;
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const right = i < correct;
      if (isForloppId(id)) {
        const ord = forloppQuestionById(id)!;
        const n = ord.steps.length;
        s = reducer(s, { type: 'ANSWER_VISIT_ORDNING', ordering: right ? [...Array(n).keys()] : [...Array(n).keys()].reverse() });
      } else {
        const q = bankQuestionById(id)!;
        s = reducer(s, { type: 'ANSWER_VISIT', chosenIndex: right ? q.correctIndex : (q.correctIndex + 1) % q.options.length });
      }
      s = reducer(s, { type: 'NEXT_VISIT_QUESTION' });
    }
    return reducer(s, { type: 'CLOSE_VISIT' });
  };
  s = practice(s);
  s = exam(s, 6);
  return reducer(s, { type: 'LADDER_TAKE' });
}

describe('ORDER 360E §3 — foodtruckens kök', () => {
  it('TRUCK_CUISINES.list innehåller 23 kök', () => {
    expect(TRUCK_CUISINES.list).toHaveLength(23);
  });

  it('i v1 är bara svensk-grill spelbar; de övriga 22 markeras som kommande', () => {
    const playable = playableTruckCuisines();
    expect(playable).toEqual(['svensk-grill']);
    const notPlayable = TRUCK_CUISINES.list.filter((c) => !c.playable);
    expect(notPlayable).toHaveLength(22);
  });

  it('defaultCuisineId pekar på en spelbar id', () => {
    const def = TRUCK_CUISINES.list.find((c) => c.id === TRUCK_CUISINES.defaultCuisineId);
    expect(def).toBeDefined();
    expect(def!.playable).toBe(true);
  });

  it('economy.foodtruckCuisine är null tills lyckohjulet satt den (ORDER 360L §3)', () => {
    const s = passBronzeAndTakeTruck(7);
    // Lyckohjulet sätter köket via SET_TRUCK_CUISINE efter LADDER_TAKE; ingenting förväntas vara satt här.
    expect(s.economy.foodtruckCuisine).toBeUndefined();
    const next = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: TRUCK_CUISINES.defaultCuisineId });
    expect(next.economy.foodtruckCuisine).toBe(TRUCK_CUISINES.defaultCuisineId);
  });

  it('varje köks sv- och en-namn har värden', () => {
    for (const c of TRUCK_CUISINES.list) {
      expect(c.name.sv.length).toBeGreaterThan(0);
      expect(c.name.en.length).toBeGreaterThan(0);
    }
  });
});
