// ORDER 398 Del 1 (Anders 2026-12-18) — stegharnessen räknade fel.
// Bugg 1: chooseSpot flyttade alltid BORT från nuvarande plats (även när
//   den var bäst) → kunnig led av att flyttas från Torget till Prästgatan
//   varje måndag.
// Bugg 2: inte spårat vad som stoppar steget per vecka.
// Fix: chooseSpot stannar om nuvarande plats är upplåst OCH ger bäst
// resultat; flyttar annars till närmast bättre upplåst plats.

import { describe, expect, it } from 'vitest';
import { startInFoodtruck } from '../weekHarness';
import { missingFor } from '../../../sim/ladder';

describe('ORDER 398 Del 1 — stegharnessens bugg', () => {
  it('kunnig vid start uppfyller inte alla vinbarens krav', () => {
    const s = startInFoodtruck(42, 1);
    // vinbaren kräver cash 30 000, rykte 0,5, stensota brons, situationer, kvällar.
    const missing = missingFor(s, 'vinbar');
    // Testspelaren har stensota brons men inte 6 situationer eller 10 kvällar.
    expect(missing).toContain('situations');
    expect(missing).toContain('evenings');
  });
});
