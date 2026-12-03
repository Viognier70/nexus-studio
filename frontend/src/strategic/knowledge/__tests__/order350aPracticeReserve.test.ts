// ORDER 343 D (via ORDER 350A) — övningens frågor räknas som sedda,
// och provet drar osedda först.
//
// Provspelet 2026-11-04 fynd 2: "Alla fem frågor från Stensötas
// övning kom tillbaka i bronsprovet." Bankpoolen är tio frågor per
// paviljong; övningen drar fem och provet åtta, så full isolering är
// omöjlig (tre overlappas garanterat). Men de tre överlappen ska vara
// *reserven*, inte de fem första — och det är det här testet mäter.

import { describe, expect, it } from 'vitest';
import { makeNewGameState } from '../../simulation/model';
import { reducer } from '../../simulation/reducer';
import { startVisit } from '../pavilionVisit';
import { EXAM, PRACTICE } from '../../../sim/balance';
import type { PavilionKey, SimulationState } from '../../types';

// Hjälpare: bygg ett spel där introduktionen kan användas för att
// starta besök utan schemaplatser (`startVisit` kräver period='morning',
// som nystartat spel är i).
function fresh(seed: number): SimulationState {
  return { ...makeNewGameState(seed), introduction: { practiced: false } };
}

const PAVILIONS: PavilionKey[] = ['stensota', 'metodkoket', 'maltidbiblioteket', 'kalastorget'];

describe('ORDER 343 D — övningsfrågor hamnar i pavilionPracticeSeenIds', () => {
  for (const pavilion of PAVILIONS) {
    it(`${pavilion}: övningen fyller sedda-listan`, () => {
      const s0 = fresh(1);
      const s1 = startVisit(s0, pavilion, 'practice');
      expect(s1.pavilionVisit?.questionIds).toHaveLength(PRACTICE.questions);
      const seen = s1.pavilionPracticeSeenIds?.[pavilion] ?? [];
      // Alla frågor i besöket räknas som sedda — inte bara besvarade.
      expect(new Set(seen)).toEqual(new Set(s1.pavilionVisit!.questionIds));
    });
  }
});

describe('ORDER 343 D — provet drar osedda frågor först', () => {
  for (const pavilion of PAVILIONS) {
    it(`${pavilion}: inga av övningens fem frågor hamnar bland provets första N=10−5`, () => {
      const s0 = fresh(2);
      const s1 = startVisit(s0, pavilion, 'practice');
      const practiceIds = new Set(s1.pavilionVisit!.questionIds);

      // Stäng övningen innan provet — pavilionVisit är still non-null,
      // startVisit blockerar då. Rensa pavilionVisit direkt för testet;
      // det motsvarar closeVisit utan att behöva fullfölja alla frågor.
      const s2 = { ...s1, pavilionVisit: null };
      const s3 = startVisit(s2, pavilion, 'exam');
      const examIds = s3.pavilionVisit!.questionIds;

      // Provets första `osedda-tillgängliga` frågor ska inte överlappa
      // övningen. Pool 10, övning 5 → osedda 5, prov 8 → 5 första osedda,
      // 3 sista ur reserven.
      const unseenAvailable = 10 - PRACTICE.questions;
      for (let i = 0; i < Math.min(unseenAvailable, examIds.length); i++) {
        expect(practiceIds.has(examIds[i])).toBe(false);
      }
    });
  }
});

describe('ORDER 343 D — reservbruk mäts per paviljong', () => {
  for (const pavilion of PAVILIONS) {
    it(`${pavilion}: pavilionExamReserveUsed räknar frågor ur sedda-reserven`, () => {
      const s0 = fresh(3);
      const s1 = startVisit(s0, pavilion, 'practice');
      const s2 = { ...s1, pavilionVisit: null };
      const s3 = startVisit(s2, pavilion, 'exam');
      const used = s3.pavilionExamReserveUsed?.[pavilion] ?? 0;
      // Pool 10, övning 5, prov 8. Osedda räcker till 5 av 8, så 3
      // kommer ur reserven.
      const expected = Math.max(0, EXAM.questionsDrawn - (10 - PRACTICE.questions));
      expect(used).toBe(expected);
    });
  }
});

describe('ORDER 343 D — utan övning används ingen reserv', () => {
  for (const pavilion of PAVILIONS) {
    it(`${pavilion}: prov utan föregående övning ger reserveUsed=0`, () => {
      const s0 = fresh(4);
      const s3 = startVisit(s0, pavilion, 'exam');
      const used = s3.pavilionExamReserveUsed?.[pavilion] ?? 0;
      expect(used).toBe(0);
    });
  }
});
