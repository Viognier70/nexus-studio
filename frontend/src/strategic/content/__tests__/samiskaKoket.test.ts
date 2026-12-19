// ORDER 402 Del 3E (Anders 2026-12-19) — tester för det samiska köket.

import { describe, expect, it } from 'vitest';
import { TRUCK_CUISINES, playableTruckCuisines } from '../../../sim/balance';
import { SAMISKA_MENU_ROWS, SAMISKA_INGREDIENTS, SAMISKA_BRONS_QUESTIONS } from '../samiskaKoket';
import { PLAYABLE } from '../../ui/wheelSvg';

describe('ORDER 402 Del 3 — det samiska köket', () => {
  it('samiskt är markerat som playable i TRUCK_CUISINES.list', () => {
    const samiskt = TRUCK_CUISINES.list.find((c) => c.id === 'samiskt');
    expect(samiskt).toBeDefined();
    expect(samiskt!.playable).toBe(true);
    expect(samiskt!.flag).toBe('sapmi');
  });

  it('samiskt syns i playableTruckCuisines()', () => {
    const playable = playableTruckCuisines();
    expect(playable).toContain('samiskt');
    expect(playable).toContain('svensk-grill');
  });

  it('hjulets PLAYABLE innehåller samiskt (hjulet kan landa på det)', () => {
    expect(PLAYABLE).toContain('samiskt');
  });

  it('fem menyrader finns, alla med sv + en namn', () => {
    expect(SAMISKA_MENU_ROWS).toHaveLength(5);
    for (const row of SAMISKA_MENU_ROWS) {
      expect(row.id).toMatch(/^samiskt\./);
      expect(row.name.sv.length).toBeGreaterThan(0);
      expect(row.name.en.length).toBeGreaterThan(0);
      expect(['main', 'main-alt', 'festive', 'special', 'dessert']).toContain(row.role);
    }
  });

  it('de tre vagn-råvarorna följer korv/bread/extras hållbarhet', () => {
    expect(SAMISKA_INGREDIENTS.kott.shelfLikeCategory).toBe('korv');
    expect(SAMISKA_INGREDIENTS.brod.shelfLikeCategory).toBe('bread');
    expect(SAMISKA_INGREDIENTS.tillbehor.shelfLikeCategory).toBe('extras');
  });

  it('sex bronsfrågor finns, med 4 alternativ och giltigt correctIndex', () => {
    expect(SAMISKA_BRONS_QUESTIONS).toHaveLength(6);
    for (const q of SAMISKA_BRONS_QUESTIONS) {
      expect(q.id).toMatch(/^samiskt-brons-\d{2}$/);
      expect(q.options).toHaveLength(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
      expect(['veta', 'gora', 'bedoma']).toContain(q.form);
      expect(q.prompt.sv.length).toBeGreaterThan(0);
      expect(q.prompt.en.length).toBeGreaterThan(0);
      expect(q.explanation.sv.length).toBeGreaterThan(0);
      expect(q.explanation.en.length).toBeGreaterThan(0);
    }
  });

  it('fråga 5 är Bedöma (varför röktes kött), resten Veta', () => {
    const q5 = SAMISKA_BRONS_QUESTIONS.find((q) => q.id === 'samiskt-brons-05');
    expect(q5?.form).toBe('bedoma');
    for (const q of SAMISKA_BRONS_QUESTIONS) {
      if (q.id !== 'samiskt-brons-05') expect(q.form).toBe('veta');
    }
  });

  it('stavningen suovas, gáhkku och bidos används', () => {
    const allText = JSON.stringify([SAMISKA_MENU_ROWS, SAMISKA_INGREDIENTS, SAMISKA_BRONS_QUESTIONS]);
    expect(allText).toContain('suovas');
    expect(allText).toContain('gáhkku');
    expect(allText).toContain('bidos');
  });
});
