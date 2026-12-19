// ORDER 360E §3 — foodtruckens kök (TRUCK_CUISINES). Köket sätts när vagnen öppnas
// (openFoodtruck / LADDER_TAKE i introduktionen). I v1 är bara 'svensk-grill' spelbar;
// övriga 22 kök finns i datamodellen men lyckohjulet landar aldrig på dem.

import { describe, expect, it } from 'vitest';
import { reducer } from '../../strategic/simulation/reducer';
import { makeNewGameState } from '../../strategic/simulation/model';
import { answerCurrentVisit } from '../../strategic/testHarness/answerVisitHelper';
import type { SimulationState } from '../../strategic/types';
import { TRUCK_CUISINES, playableTruckCuisines } from '../balance';

function passBronzeAndTakeTruck(seed: number): SimulationState {
  let s = reducer(makeNewGameState(seed), { type: 'BEGIN_INTRODUCTION' });
  const practice = (s: SimulationState): SimulationState => {
    s = reducer(s, { type: 'VISIT_PAVILION', pavilion: 'stensota', mode: 'practice' });
    const n = s.pavilionVisit!.questionIds.length;
    for (let i = 0; i < n; i++) {
      s = reducer(s, answerCurrentVisit(s, true));
      s = reducer(s, { type: 'NEXT_VISIT_QUESTION' });
    }
    return reducer(s, { type: 'CLOSE_VISIT' });
  };
  const exam = (s: SimulationState, correct: number): SimulationState => {
    s = reducer(s, { type: 'VISIT_PAVILION', pavilion: 'stensota', mode: 'exam' });
    const ids = s.pavilionVisit!.questionIds;
    for (let i = 0; i < ids.length; i++) {
      s = reducer(s, answerCurrentVisit(s, i < correct));
      s = reducer(s, { type: 'NEXT_VISIT_QUESTION' });
    }
    return reducer(s, { type: 'CLOSE_VISIT' });
  };
  s = practice(s);
  s = exam(s, 6);
  return reducer(s, { type: 'LADDER_TAKE' });
}

describe('ORDER 360E §3 — foodtruckens kök', () => {
  it('TRUCK_CUISINES.list innehåller 24 kök (ORDER 401 Del 3: finskt/samiskt delat)', () => {
    expect(TRUCK_CUISINES.list).toHaveLength(24);
  });

  it('ORDER 402 — svensk-grill OCH samiskt är playable; övriga 22 är kommande', () => {
    const playable = playableTruckCuisines();
    expect([...playable].sort()).toEqual(['samiskt', 'svensk-grill']);
    const notPlayable = TRUCK_CUISINES.list.filter((c) => !c.playable);
    expect(notPlayable).toHaveLength(22);
  });

  it('ORDER 401 Del 3 — finskt och samiskt är separata kök med egna flaggor', () => {
    const finskt = TRUCK_CUISINES.list.find((c) => c.id === 'finskt');
    const samiskt = TRUCK_CUISINES.list.find((c) => c.id === 'samiskt');
    expect(finskt).toBeDefined();
    expect(samiskt).toBeDefined();
    expect(finskt!.flag).toBe('fi');
    expect(samiskt!.flag).toBe('sapmi');
    // Ingen gammal 'finskt-samiskt'-id kvar.
    expect(TRUCK_CUISINES.list.find((c) => (c.id as string) === 'finskt-samiskt')).toBeUndefined();
  });

  it('ORDER 401 Del 3 — Pinchos har baskiska flaggan', () => {
    const pinchos = TRUCK_CUISINES.list.find((c) => c.id === 'pinchos-tapas');
    expect(pinchos?.flag).toBe('basque');
  });

  it('ORDER 401 Del 3 — Balkan, Nordafrika och Karibien behåller den neutrala regionsymbolen', () => {
    expect(TRUCK_CUISINES.list.find((c) => c.id === 'balkan')?.flag).toBe('region-balkan');
    expect(TRUCK_CUISINES.list.find((c) => c.id === 'nordafrikanskt')?.flag).toBe('region-nordafrika');
    expect(TRUCK_CUISINES.list.find((c) => c.id === 'karibiskt')?.flag).toBe('region-karibien');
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
