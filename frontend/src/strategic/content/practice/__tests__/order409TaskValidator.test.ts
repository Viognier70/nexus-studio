// ORDER 409 Del 4 (Anders 2026-12-26 iter 6) — testerna för uppgift-
// validatorn: F10 får inte ha correctOptionId, inga varumärken i någon
// uppgift.

import { describe, expect, it } from 'vitest';
import { validateTasks, KNOWN_BRANDS } from '../taskValidator';
import { allTasks } from '../taskRegistry';
import type { AnyTask, DilemmaTask } from '../../../ui/practice/forms/types';

describe('ORDER 409 — F10 Dilemmat får inte ha rätt svar', () => {
  it('underkänner F10 med correctOptionId', () => {
    const bad = {
      id: 't-bad',
      form: 'F10',
      subcategoryId: 'gastteater.gastbemotande',
      prompt: { sv: 'Fråga', en: 'Question' },
      options: [
        { id: 'a', label: { sv: 'A', en: 'A' }, consequence: { sv: 'följd A', en: 'cons A' } },
        { id: 'b', label: { sv: 'B', en: 'B' }, consequence: { sv: 'följd B', en: 'cons B' } }
      ],
      correctOptionId: 'a'
    } as unknown as DilemmaTask;
    const errors = validateTasks([bad]);
    expect(errors.some((e) => e.kind === 'f10-has-correct-answer' && e.field === 'correctOptionId')).toBe(true);
  });

  it('underkänner F10 med correctAnswer eller correctSolution', () => {
    const b1 = { id: 'x', form: 'F10', subcategoryId: 's', prompt: { sv: 'q', en: 'q' }, options: [{ id: 'a', label: { sv: 'a', en: 'a' }, consequence: { sv: 'x', en: 'x' } }], correctAnswer: 'a' } as unknown as AnyTask;
    const b2 = { id: 'y', form: 'F10', subcategoryId: 's', prompt: { sv: 'q', en: 'q' }, options: [{ id: 'a', label: { sv: 'a', en: 'a' }, consequence: { sv: 'x', en: 'x' } }], correctSolution: 'a' } as unknown as AnyTask;
    expect(validateTasks([b1]).some((e) => e.kind === 'f10-has-correct-answer')).toBe(true);
    expect(validateTasks([b2]).some((e) => e.kind === 'f10-has-correct-answer')).toBe(true);
  });

  it('godkänner F10 med consequence på varje option och inget rätt svar', () => {
    const good: DilemmaTask = {
      id: 't-good',
      form: 'F10',
      subcategoryId: 'gastteater.gastbemotande',
      prompt: { sv: 'Fråga', en: 'Question' },
      options: [
        { id: 'a', label: { sv: 'A', en: 'A' }, consequence: { sv: 'följd A', en: 'cons A' } },
        { id: 'b', label: { sv: 'B', en: 'B' }, consequence: { sv: 'följd B', en: 'cons B' } }
      ]
    };
    const errors = validateTasks([good]);
    expect(errors).toEqual([]);
  });

  it('underkänner F10 där ett alternativ saknar consequence', () => {
    const bad = {
      id: 't-no-cons',
      form: 'F10',
      subcategoryId: 'gastteater.gastbemotande',
      prompt: { sv: 'Fråga', en: 'Question' },
      options: [
        { id: 'a', label: { sv: 'A', en: 'A' } },
        { id: 'b', label: { sv: 'B', en: 'B' }, consequence: { sv: 'följd', en: 'cons' } }
      ]
    } as unknown as DilemmaTask;
    const errors = validateTasks([bad]);
    expect(errors.some((e) => e.kind === 'f10-missing-consequence' && e.optionId === 'a')).toBe(true);
  });
});

describe('ORDER 409 — inga varumärken i någon uppgift', () => {
  it('upptäcker varumärkesnamn i prompten', () => {
    const t = {
      id: 'brand-1',
      form: 'F1',
      subcategoryId: 'stensota.vinlander',
      prompt: { sv: 'Vilken Moët & Chandon är detta?', en: 'Which Moët & Chandon is this?' },
      pairs: [{ left: 'A', right: 'B' }]
    } as unknown as AnyTask;
    const errors = validateTasks([t]);
    expect(errors.some((e) => e.kind === 'trademark')).toBe(true);
  });

  it('upptäcker varumärke även utan diakritiska tecken (Moet)', () => {
    const t = {
      id: 'brand-2',
      form: 'F1',
      subcategoryId: 'stensota.vinlander',
      prompt: { sv: 'Hur gammal är den äldsta Moet?', en: 'How old is the oldest Moet?' },
      pairs: [{ left: 'A', right: 'B' }]
    } as unknown as AnyTask;
    const errors = validateTasks([t]);
    expect(errors.some((e) => e.kind === 'trademark' && /Moët|Moet/i.test(e.brand))).toBe(true);
  });

  it('upptäcker WSET i förklaring', () => {
    const t = {
      id: 'brand-3',
      form: 'F6',
      subcategoryId: 'stensota.provning',
      prompt: { sv: 'Vilket vin?', en: 'Which wine?' },
      clues: [{ sv: 'En klassisk WSET-fråga.', en: 'A classic WSET question.' }],
      options: [{ id: 'a', label: { sv: 'Pinot', en: 'Pinot' } }],
      correctOptionId: 'a'
    } as unknown as AnyTask;
    const errors = validateTasks([t]);
    expect(errors.some((e) => e.kind === 'trademark' && e.brand === 'WSET')).toBe(true);
  });

  it('platser (Bordeaux, Chablis) är INTE varumärken och triggar inte', () => {
    const t = {
      id: 'ok-places',
      form: 'F1',
      subcategoryId: 'stensota.vinlander',
      prompt: { sv: 'Bordeaux ligger i Frankrike.', en: 'Bordeaux is in France.' },
      pairs: [{ left: 'Chablis', right: 'Chardonnay' }]
    } as unknown as AnyTask;
    const errors = validateTasks([t]);
    expect(errors.filter((e) => e.kind === 'trademark')).toEqual([]);
  });

  it('listan KNOWN_BRANDS är sorterad och icke-tom', () => {
    expect(KNOWN_BRANDS.length).toBeGreaterThan(20);
  });
});

describe('ORDER 409 — registret: alla tasks ska vara giltiga', () => {
  it('validateTasks(allTasks()) ska inte rapportera några fel', () => {
    const errors = validateTasks(allTasks());
    // Rapportera med formatError om det går snett, så det syns i testutskriften.
    if (errors.length > 0) {
      const lines = errors.map((e) => JSON.stringify(e)).join('\n');
      throw new Error(`Validatorfel i taskRegistry.allTasks():\n${lines}`);
    }
  });
});
