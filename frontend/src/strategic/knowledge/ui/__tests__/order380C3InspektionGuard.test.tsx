// @vitest-environment jsdom
// ORDER 380C §3 (Anders 2026-12-10, provspelet) — InspektionScreen ska bara renderas när
// spelaren aktivt har öppnat Inspektionen i Metodköket. sim.inspektion rensas vid
// CLOSE_VISIT, dygnsrollover och vid husstängning. Ny kampanj → morgon → ingen
// InspektionScreen.

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false, media: query, onchange: null,
      addListener: () => {}, removeListener: () => {},
      addEventListener: () => {}, removeEventListener: () => {},
      dispatchEvent: () => false
    })
  });
});
import type { ReactNode } from 'react';
import { SimDispatchCtx, SimStateCtx } from '../../../simulation/SimulationProvider';
import { BusinessProvider } from '../../../business/BusinessContext';
import { MaltidensHusDialog } from '../MaltidensHusDialog';
import { reducer } from '../../../simulation/reducer';
import { makeNewGameState } from '../../../simulation/model';
import type { SimulationState } from '../../../types';

afterEach(() => cleanup());

function withSim(state: SimulationState, node: ReactNode) {
  return (
    <BusinessProvider>
      <SimStateCtx.Provider value={state}>
        <SimDispatchCtx.Provider value={() => {}}>{node}</SimDispatchCtx.Provider>
      </SimStateCtx.Provider>
    </BusinessProvider>
  );
}

describe('ORDER 380C §3 — InspektionScreen renderas bara när spelaren är inne', () => {
  it('ny kampanj → morgon → ingen InspektionScreen', () => {
    const s = makeNewGameState(7);
    const { queryByTestId } = render(withSim(s, <MaltidensHusDialog open={false} onClose={() => {}} />));
    expect(queryByTestId('inspektion-screen')).toBeNull();
  });

  it('inspektion aktiv men huset stängt (open=false) → ingen InspektionScreen', () => {
    // Om reducer-kedjan av någon anledning skulle lämna sim.inspektion satt utan att huset
    // är öppet, ska komponenten ändå inte rendera skärmen. open-flaggan styr.
    let s = makeNewGameState(7);
    s = reducer(s, { type: 'INSPEKTION_START' });
    expect(s.inspektion).not.toBeNull();
    const { queryByTestId } = render(withSim(s, <MaltidensHusDialog open={false} onClose={() => {}} />));
    expect(queryByTestId('inspektion-screen')).toBeNull();
  });

  it('inspektion aktiv + huset öppet + morgon → InspektionScreen renderas', () => {
    let s = makeNewGameState(7);
    s = reducer(s, { type: 'INSPEKTION_START' });
    const { queryByTestId } = render(withSim(s, <MaltidensHusDialog open={true} onClose={() => {}} />));
    expect(queryByTestId('inspektion-screen')).toBeTruthy();
  });
});

describe('ORDER 380C §3 — reducern rensar sim.inspektion', () => {
  it('CLOSE_VISIT nollställer orphan sim.inspektion', () => {
    let s = makeNewGameState(7);
    s = reducer(s, { type: 'INSPEKTION_START' });
    expect(s.inspektion).not.toBeNull();
    s = reducer(s, { type: 'CLOSE_VISIT' });
    expect(s.inspektion).toBeNull();
  });

  it('INSPEKTION_CLOSE nollställer sim.inspektion (används av husets onClose)', () => {
    let s = makeNewGameState(7);
    s = reducer(s, { type: 'INSPEKTION_START' });
    s = reducer(s, { type: 'INSPEKTION_CLOSE' });
    expect(s.inspektion).toBeNull();
  });
});
