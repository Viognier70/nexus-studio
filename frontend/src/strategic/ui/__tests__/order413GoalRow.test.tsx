// @vitest-environment jsdom
// ORDER 413 tillägg (Anders 2026-12-28) — målradens text ska visa spelarens
// verkliga steg och nästa mål.
//
// Före fixen: "Du är vid stjärnan" visades för ALLA spelare där nextStep
// returnerade null — inklusive en bistro-spelare som bara är på steg 3 av 5
// (foodtruck → vinbar → bistro → restaurang → stjärnkrog).
//
// Efter fixen:
//   businessClass === 'soigne'  → "Du är vid stjärnan" (verkligen vid stjärnan)
//   currentStep === 'bistro'    → "Du driver Bistron · nästa steg är Restaurangen (krav kommer senare)"
//   annat (fallback)            → "Du är vid stjärnan" (säkerhetsnät; kan inträffa om businessClass ligger utanför ladder)

import { describe, expect, it, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { GoalRow } from '../GoalRow';
import { SimulationProvider } from '../../simulation/SimulationProvider';
import { makeNewGameState } from '../../simulation/model';
import { openFoodtruck } from '../../../sim/ladder';
import { changeClass } from '../../../sim/economy';
import type { SimulationState } from '../../types';

afterEach(cleanup);

function renderGoalRow(state: SimulationState) {
  return render(
    createElement(SimulationProvider, { initialState: state } as never,
      createElement(GoalRow, null)
    )
  );
}

describe('ORDER 413 tillägg — målradens text per steg', () => {
  // Hjälpare: ge spelaren en viss kassa och verksamhet så målraden renderas.
  // GoalRow gömmer sig när progression.phase === 'beforeExam'; vi måste öppna
  // en verksamhet och ligga i morgonen/eftermiddagen.
  const asFoodtruck = (): SimulationState => {
    const s = openFoodtruck(makeNewGameState(1));
    return { ...s, cash: 5000, day: { ...s.day, period: 'morning' } };
  };
  const asBistro = (): SimulationState => {
    const s = asFoodtruck();
    // ladderStep läser state.ladder.step. Bistro-steget använder vinbar-
    // businessClass (LADDER.steps.bistro.businessClass='vinbar') — så
    // changeClass sätter rätt verksamhetsklass, och vi sätter ladder.step
    // till 'bistro' manuellt.
    const v = changeClass(s, 'vinbar', false);
    return { ...v, ladder: { step: 'bistro' as const, reachedOnDay: {}, offer: null } };
  };

  // Testsviten sätter engelska via src/test/testLanguage.ts, så vi
  // matchar engelska strängar här. Behavior är densamma på svenska.

  it('foodtruck-spelare: raden visar nästa steg (vinbar), inte star-raden', () => {
    const r = renderGoalRow(asFoodtruck());
    const row = r.getByTestId('goal-row');
    expect(row.getAttribute('data-next')).toBe('vinbar');
    expect(row.getAttribute('data-kind')).not.toBe('star');
    expect(row.textContent).not.toMatch(/You are at the star/i);
  });

  it('bistro-spelare: nästa steg är Restaurangen (krav kommer senare), INTE star-raden', () => {
    const r = renderGoalRow(asBistro());
    const row = r.getByTestId('goal-row');
    expect(row.getAttribute('data-kind')).toBe('nextTbd');
    expect(row.getAttribute('data-current')).toBe('bistro');
    expect(row.textContent).toMatch(/[Bb]istro/);
    expect(row.textContent).toMatch(/[Rr]estaura/i);
    expect(row.textContent).toMatch(/requirements coming later|krav kommer senare/i);
    expect(row.textContent).not.toMatch(/You are at the star/);
  });

  it('restaurang-spelare: nästa steg är Stjärnkrogen (krav kommer senare), INTE star-raden', () => {
    // changeClass sätter economy.businessClass='restaurang' när to='restaurang' maps.
    // Vi kan också fuska in värdet direkt för att pinna fallet.
    const base = asFoodtruck();
    // Restaurang ligger utanför LADDER.playable, så ladderStep → null och
    // vi ska hamna i grenen för "inte spelbara" i GoalRow. Nolla ladder så
    // den inte råkar peka på ett spelbart steg.
    const asRestaurang = { ...base, economy: { ...base.economy, businessClass: 'restaurang' as const }, ladder: undefined };
    const r = renderGoalRow(asRestaurang);
    const row = r.getByTestId('goal-row');
    expect(row.getAttribute('data-kind')).toBe('nextTbd');
    expect(row.textContent).toMatch(/[Rr]estaura/i);
    expect(row.textContent).toMatch(/[Ss]tj.rnkrog|star restaurant/i);
    expect(row.textContent).toMatch(/requirements coming later|krav kommer senare/i);
    expect(row.textContent).not.toMatch(/You are at the star$/);
  });

  it('stjärnkrog-spelare (soigne): raden visar star-raden', () => {
    // Simulera en spelare med businessClass='soigne' som (tekniskt) är i mål.
    // 'soigne' är inte i BusinessClassId-typen men LADDER.order har det och
    // GoalRow kastar till strängjämförelse. Vi fuskar in värdet direkt.
    const base = asBistro();
    const atStar = { ...base, economy: { ...base.economy, businessClass: 'soigne' as never } };
    const r = renderGoalRow(atStar);
    const row = r.getByTestId('goal-row');
    expect(row.getAttribute('data-kind')).toBe('star');
    expect(row.getAttribute('data-at-star')).toBe('true');
    expect(row.textContent).toMatch(/You are at the star|Du är vid stjärnan/);
  });
});
