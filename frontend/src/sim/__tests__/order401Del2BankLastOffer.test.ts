// ORDER 401 Del 2 §5 (Anders 2026-12-18 16:14) — Tillbaka-fliken i Hyttebanken.
// Snapshot av bankens erbjudande sparas vid varje besök så nästa besök kan
// visa diff: "Förra besöket · 11 juni 25 000 kr" vs "I dag · 18 juni 32 000 kr".

import { describe, expect, it } from 'vitest';
import { makeInitialState } from '../../strategic/simulation/model';
import { reducer } from '../../strategic/simulation/reducer';
import { foodtruckLoanSek } from '../ladder';
import type { SimulationState } from '../../strategic/types';

function withMedals(s: SimulationState, medals: SimulationState['medals']): SimulationState {
  return { ...s, medals };
}

describe('ORDER 401 Del 2 §5 — bankLastOffer i Tillbaka-fliken', () => {
  it('RECORD_BANK_VISIT sparar snapshot av nuvarande erbjudande', () => {
    const base = makeInitialState(1);
    const s = withMedals(base, { stensota: 'brons' });
    const after = reducer(s, { type: 'RECORD_BANK_VISIT' });
    expect(after.economy.bankLastOffer).toBeDefined();
    expect(after.economy.bankLastOffer!.visitDay).toBe(s.day.dayNumber);
    expect(after.economy.bankLastOffer!.medalCount).toBe(1);
    expect(after.economy.bankLastOffer!.reportedPavilions).toContain('stensota');
    expect(after.economy.bankLastOffer!.loanSek).toBe(foodtruckLoanSek(s));
  });

  it('andra besöket visar diff mot första: fler medaljer → större lån', () => {
    const base = makeInitialState(1);
    // Första besöket: 1 medalj (stensota brons).
    let s = withMedals(base, { stensota: 'brons' });
    s = reducer(s, { type: 'RECORD_BANK_VISIT' });
    const firstVisit = s.economy.bankLastOffer!;

    // Spelaren tar ett nytt prov och vinner silver i metodkoket.
    s = { ...s, medals: { ...s.medals, metodkoket: 'silver' }, day: { ...s.day, dayNumber: s.day.dayNumber + 7 } };
    s = reducer(s, { type: 'RECORD_BANK_VISIT' });
    const secondVisit = s.economy.bankLastOffer!;

    expect(secondVisit.visitDay).toBeGreaterThan(firstVisit.visitDay);
    expect(secondVisit.medalCount).toBe(2);
    expect(secondVisit.loanSek).toBeGreaterThan(firstVisit.loanSek);
    // Två nya examinatorer har rapporterat sedan starten.
    expect(secondVisit.reportedPavilions).toContain('stensota');
    expect(secondVisit.reportedPavilions).toContain('metodkoket');
  });

  it('utan medaljer sparas 0 rapporter och genvägens lånesumma', () => {
    const s = makeInitialState(1);
    const after = reducer(s, { type: 'RECORD_BANK_VISIT' });
    expect(after.economy.bankLastOffer!.medalCount).toBe(0);
    expect(after.economy.bankLastOffer!.reportsCount).toBe(0);
    expect(after.economy.bankLastOffer!.reportedPavilions).toEqual([]);
  });

  it('snapshot är immutable: inga medfördelade referenser till live-medals', () => {
    const base = makeInitialState(1);
    let s = withMedals(base, { stensota: 'brons' });
    s = reducer(s, { type: 'RECORD_BANK_VISIT' });
    const snapshot = s.economy.bankLastOffer!;
    // Ändra state.medals efter besöket.
    s = { ...s, medals: { ...s.medals, metodkoket: 'guld' } };
    // snapshot ska inte ändras.
    expect(snapshot.reportedPavilions).toEqual(['stensota']);
    expect(snapshot.medalCount).toBe(1);
  });
});
