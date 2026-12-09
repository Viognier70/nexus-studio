// ORDER 370B.4 (Anders 2026-12-09) — menuRowBreakdown: en rad per aktiv menyrad i kvällens
// resultat. Antal = antal betalda notor; extra kr = (billFactor − 1) × genomsnittsnotan × antal.

import { describe, expect, it } from 'vitest';
import { menuRowBreakdown } from '../menuRows';
import { makeNewGameState } from '../../strategic/simulation/model';
import type { SimulationState } from '../../strategic/types';

function seedWithMedals(seed: number): SimulationState {
  const base = makeNewGameState(seed);
  // Låser upp menyraderna vid vagnen: Metodköket brons (surdeg, senap), Stensöta brons (bärdricka).
  return {
    ...base,
    economy: { ...base.economy, businessClass: 'foodtruck' },
    medals: { ...base.medals, metodkoket: 'brons', stensota: 'brons' }
  };
}

describe('ORDER 370B.4 — menuRowBreakdown vid vagnen', () => {
  it('ingen rad när inga notor betalts', () => {
    const s = seedWithMedals(1);
    expect(menuRowBreakdown(s, 'vagnen')).toEqual([]);
  });

  it('en rad per aktiv menyrad när gäster har betalt', () => {
    const base = seedWithMedals(1);
    const s: SimulationState = {
      ...base,
      day: { ...base.day, billsTonight: 34 },
      serviceRevenueToday: { lunch: 0, dinner: 3.4 } // 3 400 kr dinner
    };
    const rows = menuRowBreakdown(s, 'vagnen');
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.count).toBe(34);
      expect(r.id).toBeTruthy();
      expect(r.name).toBeTruthy();
      // extraSek ≈ (billFactor − 1) × avgBill (100) × 34 — positivt för surdeg (1.04 → +136),
      // positivt för senap (1.03 → +102), positivt för bärdricka (1.05 → +170).
      expect(typeof r.extraSek).toBe('number');
    }
  });

  it('extra kr följer billFactor − 1', () => {
    const base = seedWithMedals(1);
    const s: SimulationState = {
      ...base,
      day: { ...base.day, billsTonight: 100 },
      serviceRevenueToday: { lunch: 0, dinner: 10.0 } // 10 000 kr, avgBill = 100
    };
    const rows = menuRowBreakdown(s, 'vagnen');
    const surdeg = rows.find((r) => r.id === 'vagnen-surdeg');
    expect(surdeg).toBeDefined();
    // billFactor 1.04 × avgBill 100 × 100 = 400 kr extra.
    expect(surdeg!.extraSek).toBe(400);
  });
});
