// ORDER 384E (Anders 2026-12-11, A3) — Kvällens prov.
//
// Testet pinar:
//  1. Ingen aktiv situation: inte kvällens prov.
//  2. Första planerade situationen i kvällen: är kvällens prov.
//  3. En kedjad situation är inte kvällens prov.
//  4. En egen (backed) situation är inte kvällens prov.
//  5. Andra planerade situationen, efter att första redan loggats: inte prov.

import { describe, expect, it } from 'vitest';
import { isDecisiveMoment, decisiveIdSoFar } from '../kvallensProv';
import type { ActiveIncident, IncidentsState, IncidentRecord } from '../incidents';
import { makeInitialState } from '../../strategic/simulation/model';
import type { SimulationState } from '../../strategic/types';

function emptyInc(): IncidentsState {
  return {
    enabled: true,
    slots: [],
    queued: [],
    queuedContext: {},
    blocked: [],
    fired: [],
    chainsAdded: 0,
    serviceEndsAt: null,
    active: null,
    ongoing: null,
    log: [],
    lastOutcome: null,
    lesson: null,
    eveningsTurned: 0,
    lessonEvenings: 0,
    turnedTonight: false
  } as unknown as IncidentsState;
}

function activeOf(id: string, overrides: Partial<ActiveIncident> = {}): ActiveIncident {
  return {
    id,
    openedAt: 0,
    step: 0,
    secondsTotal: 30,
    secondsLeft: 30,
    struck: [],
    chained: false,
    situation: null,
    context: { table: null, staff: 'du', backed: false } as never,
    ...overrides
  } as ActiveIncident;
}

function stateWith(inc: IncidentsState): SimulationState {
  const base = makeInitialState(7);
  return { ...base, incidents: inc };
}

describe('ORDER 384E — Kvällens prov', () => {
  it('utan aktiv situation: inte prov', () => {
    const s = stateWith(emptyInc());
    expect(isDecisiveMoment(s, null)).toBe(false);
  });

  it('första planerade situationen i kvällen är kvällens prov', () => {
    const s = stateWith(emptyInc());
    expect(isDecisiveMoment(s, activeOf('vb-01'))).toBe(true);
  });

  it('kedjad situation är inte kvällens prov', () => {
    const s = stateWith(emptyInc());
    expect(isDecisiveMoment(s, activeOf('vb-01', { chained: true }))).toBe(false);
  });

  it('egen (backed) situation är inte kvällens prov', () => {
    const s = stateWith(emptyInc());
    expect(isDecisiveMoment(s, activeOf('vb-01', { backed: true }))).toBe(false);
  });

  it('andra planerade situationen efter att första loggats är inte prov', () => {
    const inc = emptyInc();
    const firstRecord: IncidentRecord = {
      id: 'vb-01', step: 2, optionId: 'a', quality: 'best', situation: null,
      context: { table: null, staff: 'du' } as never, at: 100, kind: 'planned'
    };
    inc.log = [firstRecord];
    const s = stateWith(inc);
    expect(isDecisiveMoment(s, activeOf('vb-02'))).toBe(false);
    expect(decisiveIdSoFar(inc)).toBe('vb-01');
  });

  it('en kedjad föregångare blockerar inte: nästa planerade är fortfarande kvällens prov', () => {
    const inc = emptyInc();
    const chainedRecord: IncidentRecord = {
      id: 'vb-01', step: 2, optionId: 'a', quality: 'best', situation: null,
      context: { table: null, staff: 'du' } as never, at: 100, kind: 'chained'
    };
    inc.log = [chainedRecord];
    const s = stateWith(inc);
    expect(isDecisiveMoment(s, activeOf('vb-02'))).toBe(true);
    expect(decisiveIdSoFar(inc)).toBeNull();
  });
});
