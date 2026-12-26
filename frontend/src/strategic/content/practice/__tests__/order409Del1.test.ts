// ORDER 409 Del 7 — tester för Del 1-reglerna: låsning, upplåsning,
// klarat prov låses för alltid, övning ger inga krediter.
import { describe, expect, it } from 'vitest';
import {
  EXAM_PASS_THRESHOLD,
  PRACTICE_ROUND_PASS_THRESHOLD,
  PRACTICE_ROUND_SIZE,
  SUBCATEGORIES,
  SUBCATEGORIES_BY_ID,
  examStatusAfterResult,
  isExamUnlocked,
  isLevelAvailable,
  subcategoriesFor,
  type ExamState,
  type PracticeResult
} from '../types';

describe('ORDER 409 Del 1 — reglerna', () => {
  it('alla fem paviljonger har minst en underkategori (silhuetter inkluderade)', () => {
    for (const pav of ['stensota', 'gastronomiskateatern', 'metodkoket', 'maltidbiblioteket', 'kalastorget'] as const) {
      expect(subcategoriesFor(pav).length).toBeGreaterThan(0);
    }
  });

  it('SUBCATEGORIES_BY_ID innehåller alla underkategorier', () => {
    expect(Object.keys(SUBCATEGORIES_BY_ID).length).toBe(SUBCATEGORIES.length);
  });

  it('prov godkänt vid ≥6 av 8 — status blir "passed"', () => {
    const status = examStatusAfterResult([], 6, 'brons', '2026-12-26T18:00:00Z');
    expect(status.kind).toBe('passed');
    if (status.kind === 'passed') expect(status.medal).toBe('brons');
  });

  it('prov låst vid <6 av 8 — lock bär fel-underkategorier', () => {
    const wrong = ['stensota.vinlander', 'stensota.glas'];
    const status = examStatusAfterResult(wrong, 5, 'brons', '2026-12-26T18:00:00Z');
    expect(status.kind).toBe('locked');
    if (status.kind === 'locked') expect(status.lock.wrongSubcategoryIds).toEqual(wrong);
  });

  it('provet låses upp när varje fel-underkategori har ≥4 av 5 i senaste rundan', () => {
    const lock = { wrongSubcategoryIds: ['stensota.vinlander', 'stensota.glas'] };
    const results: PracticeResult[] = [
      { subcategoryId: 'stensota.vinlander', rounds: 1, correct: 4, wrong: 1, lastRoundCorrect: 4, prevRoundCorrect: null, lastRoundAt: '2026-12-26T19:00:00Z' },
      { subcategoryId: 'stensota.glas', rounds: 1, correct: 5, wrong: 0, lastRoundCorrect: 5, prevRoundCorrect: null, lastRoundAt: '2026-12-26T19:30:00Z' }
    ];
    expect(isExamUnlocked(lock, results)).toBe(true);
  });

  it('provet förblir låst om en fel-underkategori saknar godkänd runda (<4 rätt)', () => {
    const lock = { wrongSubcategoryIds: ['stensota.vinlander', 'stensota.glas'] };
    const results: PracticeResult[] = [
      { subcategoryId: 'stensota.vinlander', rounds: 1, correct: 4, wrong: 1, lastRoundCorrect: 4, prevRoundCorrect: null, lastRoundAt: '2026-12-26T19:00:00Z' },
      { subcategoryId: 'stensota.glas', rounds: 1, correct: 3, wrong: 2, lastRoundCorrect: 3, prevRoundCorrect: null, lastRoundAt: '2026-12-26T19:30:00Z' }
    ];
    expect(isExamUnlocked(lock, results)).toBe(false);
  });

  it('provet förblir låst om en fel-underkategori inte har någon runda alls', () => {
    const lock = { wrongSubcategoryIds: ['stensota.vinlander', 'stensota.provning'] };
    const results: PracticeResult[] = [
      { subcategoryId: 'stensota.vinlander', rounds: 1, correct: 5, wrong: 0, lastRoundCorrect: 5, prevRoundCorrect: null, lastRoundAt: '2026-12-26T19:00:00Z' }
    ];
    expect(isExamUnlocked(lock, results)).toBe(false);
  });

  it('ORDER 409 iter 2: medaljprogression — brons öppet, silver kräver klarad brons', () => {
    const noExams: ExamState[] = [];
    expect(isLevelAvailable('brons', noExams)).toBe(true);
    expect(isLevelAvailable('silver', noExams)).toBe(false);
    expect(isLevelAvailable('guld', noExams)).toBe(false);

    const bronsPassed: ExamState[] = [
      { key: 'stensota:brons', pavilionId: 'stensota', level: 'brons', status: { kind: 'passed', medal: 'brons', passedAt: '2026-12-26T18:00:00Z' } }
    ];
    expect(isLevelAvailable('silver', bronsPassed)).toBe(true);
    expect(isLevelAvailable('guld', bronsPassed)).toBe(false);

    const silverPassed: ExamState[] = [
      ...bronsPassed,
      { key: 'stensota:silver', pavilionId: 'stensota', level: 'silver', status: { kind: 'passed', medal: 'silver', passedAt: '2026-12-26T19:00:00Z' } }
    ];
    expect(isLevelAvailable('guld', silverPassed)).toBe(true);
    expect(isLevelAvailable('platina', silverPassed)).toBe(false);
  });

  it('konstanter stämmer med ORDER 409 beslut: 5 uppgifter per runda, ≥4 godkänd, 8 provfrågor, ≥6 godkänt', () => {
    expect(PRACTICE_ROUND_SIZE).toBe(5);
    expect(PRACTICE_ROUND_PASS_THRESHOLD).toBe(4);
    expect(EXAM_PASS_THRESHOLD).toBe(6);
  });
});
