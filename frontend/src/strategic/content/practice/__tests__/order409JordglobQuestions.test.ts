// ORDER 409 iter 6 (Anders 2026-12-26) — testerna för jordglob-frågorna.
//
// Två krav:
//  1. Platser utan godkända frågor ska returnera tom lista
//     (så G4-flödet visar "Kommer snart" i stället för placeholder-frågor).
//  2. Validatorn ska acceptera frågeformatet och inte flagga varumärken
//     eller F10-regler (G4 använder GlobeQuestion, inte F10).

import { describe, expect, it } from 'vitest';
import {
  allJordglobQuestions,
  approvedQuestionsForRegion,
  hasApprovedQuestionsForRegion
} from '../jordglob/questionRegistry';

describe('ORDER 409 iter 6 — jordglobens frågeregister', () => {
  it('Bourgogne-mallen finns, men inga frågor är godkända än', () => {
    const all = allJordglobQuestions();
    // Minst en fråga i mallen (fr.bourgogne).
    expect(all.length).toBeGreaterThan(0);
    // Ingen av dem är godkänd — alla är approved: false tills Anders svarar.
    expect(all.every((q) => q.approved !== true)).toBe(true);
  });

  it('approvedQuestionsForRegion(fr.bourgogne) ska vara tom', () => {
    expect(approvedQuestionsForRegion('fr.bourgogne')).toEqual([]);
  });

  it('hasApprovedQuestionsForRegion ska returnera false för alla regioner', () => {
    expect(hasApprovedQuestionsForRegion('fr.bourgogne')).toBe(false);
    expect(hasApprovedQuestionsForRegion('fr.bordeaux')).toBe(false);
  });

  it('frågeformatet har tre ämnen per plats enligt D21 del 3 v3', () => {
    const all = allJordglobQuestions();
    const bourgogne = all.filter((q) => q.regionId === 'fr.bourgogne');
    const topics = new Set(bourgogne.map((q) => q.topic));
    expect(topics.has('plats')).toBe(true);
    expect(topics.has('ursprung')).toBe(true);
    expect(topics.has('servering')).toBe(true);
  });
});
