// ORDER 410 Del 2 (Anders 2026-12-26) — fynden från filmen:
//
//   fynd 4: Övning ger aldrig medalj. Medaljer och krediter kommer bara
//     från prov. Testa att PRACTICE_RECORD_ROUND aldrig påverkar
//     state.medals.
//   fynd 5: Tomma underkategorier visas som "Kommer snart" och går inte
//     att klicka på. `hasApprovedContent(id)` returnerar false för en
//     underkategori utan godkända uppgifter; PracticeRoom disablar då
//     kortet.

import { describe, expect, it } from 'vitest';
import { reducer } from '../../../simulation/reducer';
import { makeNewGameState } from '../../../simulation/model';
import { hasApprovedContent } from '../taskRegistry';
import { SUBCATEGORIES } from '../types';

describe('ORDER 410 Del 2 fynd 4 — övning ger aldrig medalj', () => {
  it('PRACTICE_RECORD_ROUND lämnar state.medals orört', () => {
    const start = makeNewGameState(1);
    const medalsBefore = JSON.stringify(start.medals);
    const next = reducer(start, {
      type: 'PRACTICE_RECORD_ROUND',
      subcategoryId: 'stensota.vinlander',
      correct: 5,
      at: '2026-12-26T18:00:00Z'
    });
    expect(JSON.stringify(next.medals)).toBe(medalsBefore);
  });

  it('PRACTICE_RECORD_ROUND även vid flera rundor lämnar medals orört', () => {
    let s = makeNewGameState(2);
    const medalsBefore = JSON.stringify(s.medals);
    for (let i = 0; i < 10; i++) {
      s = reducer(s, {
        type: 'PRACTICE_RECORD_ROUND',
        subcategoryId: 'stensota.provning',
        correct: 5,
        at: new Date(2026, 11, 26, 18, i).toISOString()
      });
    }
    expect(JSON.stringify(s.medals)).toBe(medalsBefore);
  });
});

describe('ORDER 410 Del 2 fynd 5 — tomma underkategorier går inte att klicka', () => {
  it('Underkategorier utan godkända uppgifter ska vara "Kommer snart"', () => {
    // ORDER 414 (Anders 2026-12-28): Stensöta (10) och Gastronomiska teatern
    // (9) har godkända frågor efter ORDER 414. Övriga paviljonger har
    // fortfarande inget godkänt innehåll (visas som "Kommer snart").
    const withApproved = new Set<string>();
    for (const sub of SUBCATEGORIES) {
      if (sub.pavilionId === 'stensota' || sub.pavilionId === 'gastronomiskateatern') {
        withApproved.add(sub.id);
      }
    }
    for (const sub of SUBCATEGORIES) {
      if (withApproved.has(sub.id)) {
        expect(hasApprovedContent(sub.id)).toBe(true);
      } else {
        expect(hasApprovedContent(sub.id)).toBe(false);
      }
    }
  });
});
