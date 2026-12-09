// ORDER 370C §3 — evidensrad i portföljen när spelaren har klarat förlopp i en
// paviljong. Formen (svenska): "Klarade N av M förlopp i {paviljong}". På
// engelska: "Completed N of M procedures at …". Testet läser den svenska
// formen via setLanguage('sv') före portfolio-anropet.

import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { portfolioEvidence } from '../portfolio';
import { makeNewGameState } from '../../simulation/model';
import { allForlopp } from '../../knowledge/forloppRegistry';
import { getLanguage, setLanguage, type Lang } from '../../../content/language';

describe('ORDER 370C §3 — förlopp-evidens', () => {
  let prev: Lang;
  beforeEach(() => { prev = getLanguage(); setLanguage('sv'); });
  afterEach(() => { setLanguage(prev); });

  it('ingen evidensrad när inga förlopp klarats', () => {
    const s = makeNewGameState(1);
    const ev = portfolioEvidence(s);
    expect(ev.find((r) => r.text.toLowerCase().includes('förlopp'))).toBeUndefined();
  });

  it('en rad per paviljong där spelaren klarat minst ett förlopp', () => {
    const base = makeNewGameState(1);
    const metodFs = allForlopp().filter((q) => q.pavilion === 'metodkoket');
    expect(metodFs.length).toBeGreaterThan(0);
    const total = metodFs.length;
    const s = {
      ...base,
      correctlyAnsweredIds: { metodkoket: [metodFs[0].id] }
    };
    const ev = portfolioEvidence(s);
    const row = ev.find((r) => r.text.includes('Metodköket') && r.text.toLowerCase().includes('förlopp'));
    expect(row).toBeDefined();
    expect(row!.text).toContain(`1 av ${total}`);
    expect(row!.value).toBe(1);
  });

  it('räknar bara förlopp-id, inte vanliga frågor', () => {
    const base = makeNewGameState(1);
    const s = {
      ...base,
      correctlyAnsweredIds: { metodkoket: ['metodkoket-brons-1'] }
    };
    const ev = portfolioEvidence(s);
    expect(ev.find((r) => r.text.toLowerCase().includes('förlopp'))).toBeUndefined();
  });
});
