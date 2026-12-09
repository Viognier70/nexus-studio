// ORDER 360T — byn som minns, sim-effekterna: inspektören, signaturrätten och
// Åsa-vändpunkterna som händelser.

import { describe, expect, it } from 'vitest';
import { inspectorEvent, newAsaMoments, signatureBillFactor } from '../villageMemoryLive';
import { makeNewGameState } from '../../strategic/simulation/model';
import { VILLAGE_MEMORY } from '../balance';
import type { AsaMomentId } from '../../strategic/village/villageMemory';

function monday(state: ReturnType<typeof makeNewGameState>) {
  // Dag 0 = måndag vecka 1 (calendar.ts sätter WEEK.weekdays[0] = 'mon').
  return { ...state, day: { ...state.day, dayNumber: 0 } };
}

describe('ORDER 360T — inspektören kommer måndag efter risken', () => {
  it('fyra inte när det inte är måndag', () => {
    const s = { ...makeNewGameState(1), day: { ...makeNewGameState(1).day, dayNumber: 2 } }; // onsdag
    expect(inspectorEvent(s)).toBeNull();
  });

  it('kan fyra på måndag med en dragning från fröet (deterministiskt)', () => {
    let fired = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = monday({ ...makeNewGameState(seed), waste: VILLAGE_MEMORY.inspectorWasteOver + 10, medals: {} });
      if (inspectorEvent(s)) fired++;
    }
    // Risken är omkring 35 % (base 0,1 + waste 0,15 + saknad medalj 0,1) → omkring 14 av 40.
    expect(fired).toBeGreaterThan(0);
    expect(fired).toBeLessThan(40);
  });
});

describe('ORDER 360T — signaturrätten ger en nota-faktor efter låsningen', () => {
  it('hasSignatureDish=false ger 1', () => {
    const s = makeNewGameState(1);
    expect(signatureBillFactor(s)).toBe(1);
  });

  it('en spelare med minst SIGNATURE_RIGHT_THRESHOLD rätta svar får notfaktorn', () => {
    const base = makeNewGameState(1);
    const log = Array.from({ length: VILLAGE_MEMORY.signatureRightThreshold }, (_v, i) => ({
      id: `inc-${i}`,
      step: null,
      optionId: null,
      quality: 'best' as const,
      situation: null,
      context: { table: 1, guestIds: [], guest: '', wine: '', staff: '', clock: '20.30' },
      at: i
    }));
    const s = { ...base, incidents: { ...base.incidents!, log } };
    expect(signatureBillFactor(s)).toBeGreaterThan(1);
  });
});

describe('ORDER 360T — nya Åsa-moment räknas ut korrekt', () => {
  it('första vinsten blir ett nytt moment när shown är tomt', () => {
    const base = makeNewGameState(1);
    const s = {
      ...base,
      economy: { ...base.economy, eveningResults: [{ dayNumber: 1, resultSek: 1000 }] }
    };
    const fresh = newAsaMoments(s, []);
    expect(fresh).toContain('firstProfit' as AsaMomentId);
  });

  it('samma moment räknas inte som nytt när det redan visats', () => {
    const base = makeNewGameState(1);
    const s = {
      ...base,
      economy: { ...base.economy, eveningResults: [{ dayNumber: 1, resultSek: 1000 }] }
    };
    const fresh = newAsaMoments(s, ['firstProfit']);
    expect(fresh).not.toContain('firstProfit' as AsaMomentId);
  });
});
