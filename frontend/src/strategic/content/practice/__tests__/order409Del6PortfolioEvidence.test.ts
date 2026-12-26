// ORDER 409 Del 6 — portföljens evidens från övning.
import { describe, expect, it } from 'vitest';
import { practiceEvidence, graspSummary } from '../portfolioEvidence';
import type { PracticeResult } from '../types';

describe('ORDER 409 Del 6 — portfolio-evidens', () => {
  it('skapar en evidens-rad per genomförd övningsunderkategori', () => {
    const results: PracticeResult[] = [
      { subcategoryId: 'stensota.glas', rounds: 3, correct: 14, wrong: 1, lastRoundCorrect: 5, lastRoundAt: '2026-12-26T18:00:00Z' },
      { subcategoryId: 'stensota.provning', rounds: 0, correct: 0, wrong: 0, lastRoundCorrect: 0, lastRoundAt: null }
    ];
    const rows = practiceEvidence(results);
    expect(rows).toHaveLength(1);
    expect(rows[0].subcategoryId).toBe('stensota.glas');
    expect(rows[0].textSv).toBe('Glas och bestick: 14 av 15 rätt i övning');
    expect(rows[0].axis).toBe('gora');
  });

  it('ignorerar okända underkategori-id (utan fel)', () => {
    const rows = practiceEvidence([
      { subcategoryId: 'okand.underkategori', rounds: 1, correct: 1, wrong: 0, lastRoundCorrect: 1, lastRoundAt: '2026-12-26T18:00:00Z' }
    ]);
    expect(rows).toHaveLength(0);
  });

  it('graspSummary räknar hela + halva grepp', () => {
    const s = graspSummary(['full', 'half', 'full', 'none', 'full', 'half']);
    expect(s.total).toBe(6);
    expect(s.full).toBe(3);
    expect(s.half).toBe(2);
    expect(s.shareFull).toBeCloseTo(0.5);
  });

  it('graspSummary utan frågor har shareFull = 0', () => {
    const s = graspSummary([]);
    expect(s.total).toBe(0);
    expect(s.shareFull).toBe(0);
  });
});
