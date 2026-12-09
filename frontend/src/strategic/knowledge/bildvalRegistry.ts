// ORDER 377 (Anders 2026-12-09) — bildvalsregistret. Laddar bildvalet-frågorna ur
// src/content/bildval/ som BildvalQuestion och gör dem tillgängliga för paviljongens Öva och Prov.
//
// Frågorna är märkta som utkast (`status: "utkast"` i källfilen; varje fråga får `placeholder: true`
// när den packas upp) tills Campus Grythyttan har granskat dem.

import bildvalSv from '../../content/bildval/bildval.sv.json';
import type { BildvalQuestion, QuestionLevel } from './questionFormats';
import type { PavilionId } from './pavilions';

interface BildvalFile {
  language: string;
  status: string;
  note: string;
  bildval: Array<{
    id: string;
    pavilion: string;
    axis: 'episteme' | 'techne' | 'phronesis';
    spar: 'sommellerie' | 'kok' | null;
    track?: string;
    level: QuestionLevel;
    asker: string;
    prompt: string;
    items: { imageId: string; correct: boolean }[];
    explanation: string;
  }>;
}

interface BildvalWithMeta extends BildvalQuestion {
  /** True när frågan kommer ur en utkastfil. */
  placeholder?: boolean;
}

function bildvalFileToQuestions(file: BildvalFile): readonly BildvalWithMeta[] {
  const draft = file.status === 'utkast';
  return file.bildval.map((entry) => ({
    id: entry.id,
    format: 'bildval',
    axis: entry.axis,
    spar: entry.spar,
    pavilion: entry.pavilion,
    level: entry.level,
    askerRole: entry.asker as never,
    prompt: entry.prompt,
    items: entry.items,
    explanation: entry.explanation,
    placeholder: draft
  }));
}

const ALL_BILDVAL: readonly BildvalWithMeta[] = bildvalFileToQuestions(bildvalSv as BildvalFile);

export function bildvalQuestionById(id: string): BildvalWithMeta | null {
  return ALL_BILDVAL.find((q) => q.id === id) ?? null;
}

export function bildvalFor(pavilion: PavilionId, level: QuestionLevel): BildvalWithMeta[] {
  return ALL_BILDVAL.filter((q) => q.pavilion === pavilion && q.level === level);
}

export function isBildvalId(id: string): boolean {
  return ALL_BILDVAL.some((q) => q.id === id);
}

export function allBildval(): readonly BildvalWithMeta[] {
  return ALL_BILDVAL;
}
