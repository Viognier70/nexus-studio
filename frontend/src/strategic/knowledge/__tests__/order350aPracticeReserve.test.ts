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

// Pool-storlek efter ORDER 350A: 20 brons per paviljong. Övning 5, prov 8.
// Osedda efter en övning = 15 ≥ 8 → inga provfrågor behöver reserven.
const POOL = 20;

describe('ORDER 343 D — provet drar osedda frågor först', () => {
  for (const pavilion of PAVILIONS) {
    it(`${pavilion}: provets alla frågor ligger utanför övningens`, () => {
      const s0 = fresh(2);
      const s1 = startVisit(s0, pavilion, 'practice');
      const practiceIds = new Set(s1.pavilionVisit!.questionIds);

      const s2 = { ...s1, pavilionVisit: null };
      const s3 = startVisit(s2, pavilion, 'exam');
      const examIds = s3.pavilionVisit!.questionIds;

      // Med pool 20 och övning 5 finns 15 osedda ≥ 8 prov → ingen
      // provfråga ska överlappa övningen.
      for (const id of examIds) {
        expect(practiceIds.has(id)).toBe(false);
      }
    });
  }
});

describe('ORDER 343 D — reservbruk mäts per paviljong', () => {
  for (const pavilion of PAVILIONS) {
    it(`${pavilion}: pavilionExamReserveUsed = 0 när osedda räcker (pool 20, övning 5, prov 8)`, () => {
      const s0 = fresh(3);
      const s1 = startVisit(s0, pavilion, 'practice');
      const s2 = { ...s1, pavilionVisit: null };
      const s3 = startVisit(s2, pavilion, 'exam');
      const used = s3.pavilionExamReserveUsed?.[pavilion] ?? 0;
      const expected = Math.max(0, EXAM.questionsDrawn - (POOL - PRACTICE.questions));
      expect(used).toBe(expected);
    });

    it(`${pavilion}: reserveUsed=1 om flera övningar förbrukar osedda-halvan`, () => {
      // Tre övningar à 5 → 15 sedda frågor, kvar: 5 osedda. Prov drar 8 → 3 ur reserven.
      let s: SimulationState = fresh(5);
      for (let i = 0; i < 3; i++) {
        s = startVisit(s, pavilion, 'practice');
        s = { ...s, pavilionVisit: null };
      }
      const seen = s.pavilionPracticeSeenIds?.[pavilion]?.length ?? 0;
      // Endast unika räknas, men vi vet att övningen tar fem och poolen är 20, så dedupen
      // kan ge 5, 10 eller 15 beroende på rng. Mät sedan från det.
      const sExam = startVisit(s, pavilion, 'exam');
      const used = sExam.pavilionExamReserveUsed?.[pavilion] ?? 0;
      const unseen = POOL - seen;
      const expected = Math.max(0, EXAM.questionsDrawn - unseen);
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
