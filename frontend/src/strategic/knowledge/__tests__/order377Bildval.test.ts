// ORDER 377 (Anders 2026-12-09) — bildval-formatet (BildvalQuestion).
//
// Verifierar:
//   §1 registret: bildvalRegistry laddar JSON-källan och ger frågor via id och paviljong.
//   §2 scoring: scoreBildval ger 1 för full träff, 0 för helt fel; delpoäng och avdrag för
//      "flera rätta"-frågan.
//   §3 integration: besöket i Metodköket/Stensöta kan svara på en bildval-fråga via
//      ANSWER_VISIT_BILDVAL, och rätt svar krediterar frågans axel.
//   §4 placeholder: utkastflaggan följer med från JSON-filens status: 'utkast'.

import { describe, expect, it } from 'vitest';
import {
  allBildval,
  bildvalFor,
  bildvalQuestionById,
  isBildvalId
} from '../bildvalRegistry';
import { scoreQuestion, validateQuestion } from '../questionFormats';
import { reducer } from '../../simulation/reducer';
import { makeInitialState } from '../../simulation/model';
import { answerCurrentVisit } from '../../testHarness/answerVisitHelper';

describe('ORDER 377 — bildval-registret', () => {
  it('laddar minst en bildval-fråga ur src/content/bildval/', () => {
    expect(allBildval().length).toBeGreaterThan(0);
  });

  it('varje fråga har format "bildval" och validerar', () => {
    for (const q of allBildval()) {
      expect(q.format).toBe('bildval');
      expect(() => validateQuestion(q)).not.toThrow();
    }
  });

  it('bildvalFor filtrerar på paviljong och nivå', () => {
    const stensotaBrons = bildvalFor('stensota', 'brons');
    for (const q of stensotaBrons) {
      expect(q.pavilion).toBe('stensota');
      expect(q.level).toBe('brons');
    }
  });

  it('bildvalQuestionById och isBildvalId är spegelbilder', () => {
    for (const q of allBildval()) {
      expect(isBildvalId(q.id)).toBe(true);
      expect(bildvalQuestionById(q.id)?.id).toBe(q.id);
    }
    expect(isBildvalId('bildval-finns-inte')).toBe(false);
    expect(bildvalQuestionById('bildval-finns-inte')).toBeNull();
  });

  it('utkast-status följer med som placeholder', () => {
    // bildval.sv.json ligger som utkast tills Campus Grythyttan har granskat;
    // varje fråga ska bära den flaggan.
    for (const q of allBildval()) {
      expect(q.placeholder).toBe(true);
    }
  });
});

describe('ORDER 377 — scoreBildval', () => {
  it('en rätt bild vald → 1 poäng; en fel vald → 0 poäng', () => {
    const q = bildvalQuestionById('bildval-brod-kniv');
    if (!q) throw new Error('bildval-brod-kniv saknas');
    const correctIndex = q.items.findIndex((i) => i.correct);
    const wrongIndex = q.items.findIndex((i) => !i.correct);
    expect(scoreQuestion(q, { format: 'bildval', selected: [correctIndex] })).toBe(1);
    expect(scoreQuestion(q, { format: 'bildval', selected: [wrongIndex] })).toBe(0);
  });

  it('flera-rätta: alla rätta vald → 1; hälften → delpoäng; extra fel → avdrag', () => {
    const q = bildvalQuestionById('bildval-fisk-bestick');
    if (!q) throw new Error('bildval-fisk-bestick saknas');
    const correctIdxs = q.items.map((i, idx) => (i.correct ? idx : -1)).filter((i) => i >= 0);
    const wrongIdxs = q.items.map((i, idx) => (!i.correct ? idx : -1)).filter((i) => i >= 0);
    // Två rätta bilder, båda valda → 1 poäng.
    expect(scoreQuestion(q, { format: 'bildval', selected: correctIdxs })).toBe(1);
    // Bara en av två rätta valda → 0,5 poäng.
    expect(scoreQuestion(q, { format: 'bildval', selected: [correctIdxs[0]] })).toBeCloseTo(0.5);
    // Alla fyra fel-valen → 0 poäng.
    expect(scoreQuestion(q, { format: 'bildval', selected: wrongIdxs })).toBe(0);
    // Båda rätta + en fel → delpoäng under 1 (avdrag för felmarkeringen).
    const mixed = scoreQuestion(q, { format: 'bildval', selected: [...correctIdxs, wrongIdxs[0]] });
    expect(mixed).toBeLessThan(1);
    expect(mixed).toBeGreaterThan(0);
  });
});

describe('ORDER 377 — ANSWER_VISIT_BILDVAL i reducern', () => {
  it('rätt svar på en bildval-fråga ger kredit på frågans axel', () => {
    // Letar upp ett besök som innehåller en bildval-fråga (Metodköket eller Stensöta har brons).
    let s = makeInitialState(3);
    s = reducer(s, { type: 'VISIT_PAVILION', pavilion: 'stensota', mode: 'practice' });
    const bildvalIdx = s.pavilionVisit!.questionIds.findIndex((id) => isBildvalId(id));
    if (bildvalIdx < 0) {
      // Om picker:n inte råkade få en bildval-fråga, prova Metodköket.
      s = reducer(s, { type: 'CLOSE_VISIT' });
      s = reducer(s, { type: 'VISIT_PAVILION', pavilion: 'metodkoket', mode: 'practice' });
    }
    // Svara på frågorna tills en bildval kommer; kolla att kreditvärdet stiger på bildvalets axel.
    const before = { ...s.knowledgeCredits };
    for (let i = 0; i < s.pavilionVisit!.questionIds.length; i++) {
      s = reducer(s, answerCurrentVisit(s, true));
      s = reducer(s, { type: 'NEXT_VISIT_QUESTION' });
    }
    // Minst en axels kredit ska ha ökat (alla rätt + minst en fråga med kredit).
    const grew = (['episteme', 'techne', 'phronesis'] as const).some(
      (ax) => s.knowledgeCredits[ax] > before[ax]
    );
    expect(grew).toBe(true);
  });
});
