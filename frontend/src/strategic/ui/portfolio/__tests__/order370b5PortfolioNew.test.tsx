// @vitest-environment jsdom
// ORDER 370B.5 (Anders 2026-12-09) — portföljen: nya evidensrader glider in med
// "Ny"-brickan. När portföljen stängs markeras raderna som sedda, och brickan är
// borta nästa gång portföljen öppnas.

import { describe, expect, it } from 'vitest';
import { reducer } from '../../../simulation/reducer';
import { makeNewGameState } from '../../../simulation/model';
import { portfolioEvidence } from '../../../portfolio/portfolio';
import type { SimulationState } from '../../../types';
import { allForlopp } from '../../../knowledge/forloppRegistry';
import { setLanguage } from '../../../../content/language';

function withForloppEvidence(seed: number): SimulationState {
  const s = makeNewGameState(seed);
  const metodFs = allForlopp().filter((q) => q.pavilion === 'metodkoket');
  return {
    ...s,
    correctlyAnsweredIds: { metodkoket: [metodFs[0]?.id ?? 'x'] }
  };
}

describe('ORDER 370B.5 — portföljens "Ny"-rader', () => {
  it('nya rader är de som inte finns i portfolioSeenEvidenceKeys', () => {
    setLanguage('sv');
    const s = withForloppEvidence(1);
    const rows = portfolioEvidence(s);
    expect(rows.length).toBeGreaterThan(0);
    // Ingen av raderna är sedda än → alla räknas som nya.
    const seen = new Set(s.portfolioSeenEvidenceKeys ?? []);
    expect(seen.size).toBe(0);
    const freshCount = rows.filter((r) => !seen.has(`${r.axis}:${r.text}`)).length;
    expect(freshCount).toBe(rows.length);
  });

  it('MARK_PORTFOLIO_SEEN lägger till nycklarna i state; de räknas inte som nya nästa gång', () => {
    setLanguage('sv');
    const s = withForloppEvidence(1);
    const rows = portfolioEvidence(s);
    const keys = rows.map((r) => `${r.axis}:${r.text}`);
    const after = reducer(s, { type: 'MARK_PORTFOLIO_SEEN', keys });
    const seen = new Set(after.portfolioSeenEvidenceKeys ?? []);
    for (const k of keys) expect(seen.has(k)).toBe(true);
    // Portföljen genererar samma rader (ingen state-ändring annars) — nu är ingen av dem ny.
    const rowsAfter = portfolioEvidence(after);
    const freshCount = rowsAfter.filter((r) => !seen.has(`${r.axis}:${r.text}`)).length;
    expect(freshCount).toBe(0);
  });
});
