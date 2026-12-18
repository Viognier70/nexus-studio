// ORDER 388 E — progressionRules + lån-stegen + capital-effekter.

import { describe, expect, it } from 'vitest';
import { truckSpotUnlocked } from '../progressionRules';
import { foodtruckLoanSek, foodtruckLoanTopUpSek, openFoodtruck } from '../../../sim/ladder';
import { makeInitialState } from '../../simulation/model';
import { reducer } from '../../simulation/reducer';
import { FOODTRUCK_LOAN } from '../../../sim/balance';
import type { SimulationState } from '../../types';

function stateWithMedals(medals: Partial<Record<string, string>>): SimulationState {
  const s = makeInitialState(1);
  s.medals = { ...s.medals, ...medals };
  return s;
}

describe('ORDER 388 B — truckSpotUnlocked', () => {
  it('prastgatan och magasinsgatan är alltid öppna (ingen medalj)', () => {
    const s = stateWithMedals({});
    expect(truckSpotUnlocked(s, 'prastgatan')).toBe(true);
    expect(truckSpotUnlocked(s, 'magasinsgatan')).toBe(true);
  });
  it('torget, campus, sjon kräver brons (minst en medalj)', () => {
    const noMedal = stateWithMedals({});
    expect(truckSpotUnlocked(noMedal, 'torget')).toBe(false);
    expect(truckSpotUnlocked(noMedal, 'campus')).toBe(false);
    expect(truckSpotUnlocked(noMedal, 'sjon')).toBe(false);
    const brons = stateWithMedals({ stensota: 'brons' });
    expect(truckSpotUnlocked(brons, 'torget')).toBe(true);
    expect(truckSpotUnlocked(brons, 'campus')).toBe(true);
    expect(truckSpotUnlocked(brons, 'sjon')).toBe(true);
  });
  it('gastgivaregarden kräver silver', () => {
    const brons = stateWithMedals({ stensota: 'brons' });
    expect(truckSpotUnlocked(brons, 'gastgivaregarden')).toBe(false);
    const silver = stateWithMedals({ stensota: 'silver' });
    expect(truckSpotUnlocked(silver, 'gastgivaregarden')).toBe(true);
  });
});

describe('ORDER 388 A — lån-stegen', () => {
  it('genvägen (0 medaljer) ger shortcutSek', () => {
    const s = stateWithMedals({});
    expect(foodtruckLoanSek(s)).toBe(FOODTRUCK_LOAN.shortcutSek);
  });
  it('6/8 + en medalj ger baseSek (10 000)', () => {
    const s = stateWithMedals({ stensota: 'brons' });
    s.introduction = { bestExamCorrect: 6 } as never;
    expect(foodtruckLoanSek(s)).toBe(10000);
  });
  it('7/8 + en medalj ger 15 000', () => {
    const s = stateWithMedals({ stensota: 'brons' });
    s.introduction = { bestExamCorrect: 7 } as never;
    expect(foodtruckLoanSek(s)).toBe(15000);
  });
  it('8/8 + en medalj ger 20 000', () => {
    const s = stateWithMedals({ stensota: 'brons' });
    s.introduction = { bestExamCorrect: 8 } as never;
    expect(foodtruckLoanSek(s)).toBe(20000);
  });
  it('8/8 + tre medaljer ger 40 000', () => {
    const s = stateWithMedals({ stensota: 'brons', metodkoket: 'brons', kalastorget: 'brons' });
    s.introduction = { bestExamCorrect: 8 } as never;
    expect(foodtruckLoanSek(s)).toBe(40000);
  });
});

describe('ORDER 388 A §4 — topUp mellanskillnaden', () => {
  it('shortcut + 7/8 + en medalj ger 10 000 kr topUp (15 000 − 5 000)', () => {
    const s = stateWithMedals({ stensota: 'brons' });
    s.introduction = { bestExamCorrect: 7 } as never;
    expect(foodtruckLoanTopUpSek(s)).toBe(10000);
  });
  it('utan medalj inget erbjudande', () => {
    const s = stateWithMedals({});
    expect(foodtruckLoanTopUpSek(s)).toBe(0);
  });
});

describe('ORDER 388 B §4 — startplats', () => {
  it('genvägen startar på Magasinsgatan', () => {
    const s = stateWithMedals({});
    s.introduction = { bestExamCorrect: 6 } as never;
    const opened = openFoodtruck(s);
    expect(opened.economy.truckSpot).toBe('magasinsgatan');
    expect(opened.economy.tookShortcut).toBe(true);
  });
  it('med medalj startar vagnen på Torget', () => {
    const s = stateWithMedals({ stensota: 'brons' });
    s.introduction = { bestExamCorrect: 6 } as never;
    const opened = openFoodtruck(s);
    expect(opened.economy.truckSpot).toBe('torget');
    expect(opened.economy.tookShortcut).toBe(false);
  });
});

describe('ORDER 388 A §4 — ACCEPT_SHORTCUT_TOP_UP', () => {
  it('fyller på lånet med mellanskillnaden en gång', () => {
    let s = stateWithMedals({ stensota: 'brons' });
    s.introduction = { bestExamCorrect: 7 } as never;
    s = { ...s, economy: { ...s.economy, tookShortcut: true, shortcutTopUpTaken: false } };
    const before = s.cash;
    const r1 = reducer(s, { type: 'ACCEPT_SHORTCUT_TOP_UP' });
    expect(r1.cash).toBe(before + 10000);  // 15 000 − 5 000
    expect(r1.economy.shortcutTopUpTaken).toBe(true);
    // Andra gången: ingen effekt.
    const r2 = reducer(r1, { type: 'ACCEPT_SHORTCUT_TOP_UP' });
    expect(r2.cash).toBe(r1.cash);
  });
});
