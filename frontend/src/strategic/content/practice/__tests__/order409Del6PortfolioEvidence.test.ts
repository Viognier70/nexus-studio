// ORDER 409 Del 6 — portföljens evidens från övning.
import { describe, expect, it } from 'vitest';
import { practiceEvidence, subcategoryStatus } from '../portfolioEvidence';
import type { PracticeResult } from '../types';

describe('ORDER 409 Del 6 — portfolio-evidens', () => {
  it('skapar en evidens-rad per genomförd övningsunderkategori', () => {
    // ORDER 411b Punkt 3 (Anders 2026-12-27) — stensota.glas är ersatt av
    // stensota.vinservice-glas. Bestick flyttat till Gastronomiska teatern.
    const results: PracticeResult[] = [
      { subcategoryId: 'stensota.vinservice-glas', rounds: 3, correct: 14, wrong: 1, lastRoundCorrect: 5, prevRoundCorrect: 4, lastRoundAt: '2026-12-26T18:00:00Z' },
      { subcategoryId: 'stensota.provning-sensorik', rounds: 0, correct: 0, wrong: 0, lastRoundCorrect: 0, prevRoundCorrect: null, lastRoundAt: null }
    ];
    const rows = practiceEvidence(results);
    expect(rows).toHaveLength(1);
    expect(rows[0].subcategoryId).toBe('stensota.vinservice-glas');
    expect(rows[0].textSv).toBe('Vinservice och glas: 14 av 15 rätt i övning');
    expect(rows[0].axis).toBe('gora');
  });

  it('ignorerar okända underkategori-id (utan fel)', () => {
    const rows = practiceEvidence([
      { subcategoryId: 'okand.underkategori', rounds: 1, correct: 1, wrong: 0, lastRoundCorrect: 1, prevRoundCorrect: null, lastRoundAt: '2026-12-26T18:00:00Z' }
    ]);
    expect(rows).toHaveLength(0);
  });

  it('ORDER 409 iter 2: subcategoryStatus — "ny" när ingen runda', () => {
    expect(subcategoryStatus(null)).toBe('ny');
    expect(subcategoryStatus({ subcategoryId: 's', rounds: 0, correct: 0, wrong: 0, lastRoundCorrect: 0, prevRoundCorrect: null, lastRoundAt: null })).toBe('ny');
  });

  it('ORDER 409 iter 2: subcategoryStatus — "övad" efter en runda', () => {
    expect(subcategoryStatus({ subcategoryId: 's', rounds: 1, correct: 4, wrong: 1, lastRoundCorrect: 4, prevRoundCorrect: null, lastRoundAt: 'x' })).toBe('ovad');
  });

  it('ORDER 409 iter 2: subcategoryStatus — "säker" när två senaste rundor ≥4 av 5', () => {
    expect(subcategoryStatus({ subcategoryId: 's', rounds: 2, correct: 9, wrong: 1, lastRoundCorrect: 5, prevRoundCorrect: 4, lastRoundAt: 'x' })).toBe('saker');
    expect(subcategoryStatus({ subcategoryId: 's', rounds: 3, correct: 13, wrong: 2, lastRoundCorrect: 4, prevRoundCorrect: 5, lastRoundAt: 'x' })).toBe('saker');
  });

  it('ORDER 409 iter 2: subcategoryStatus — "svag" när senaste runda <3 av 5', () => {
    expect(subcategoryStatus({ subcategoryId: 's', rounds: 1, correct: 2, wrong: 3, lastRoundCorrect: 2, prevRoundCorrect: null, lastRoundAt: 'x' })).toBe('svag');
    expect(subcategoryStatus({ subcategoryId: 's', rounds: 3, correct: 12, wrong: 3, lastRoundCorrect: 1, prevRoundCorrect: 5, lastRoundAt: 'x' })).toBe('svag');
  });

  it('ORDER 409 iter 2: subcategoryStatus — svag går före säker om senaste är <3', () => {
    expect(subcategoryStatus({ subcategoryId: 's', rounds: 2, correct: 6, wrong: 4, lastRoundCorrect: 1, prevRoundCorrect: 5, lastRoundAt: 'x' })).toBe('svag');
  });
});
