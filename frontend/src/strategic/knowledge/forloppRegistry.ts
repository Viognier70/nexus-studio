// ORDER 350J (Anders 2026-12-04) — förloppsregistret. Laddar förloppsfrågorna ur
// src/content/forlopp/ som OrdningQuestion och gör dem tillgängliga för paviljongens Öva och Prov
// i Metodköket och Stensöta.

import forloppSv from '../../content/forlopp/forlopp.sv.json';
import { forloppFileToQuestions } from './forloppLoader';
import type { OrdningQuestion, QuestionLevel } from './questionFormats';
import type { PavilionId } from './pavilions';

// Svenska är källan; engelskan tas när Vision Owner skrivit den.
const ALL_FORLOPP: readonly OrdningQuestion[] = forloppFileToQuestions(forloppSv as never);

export function forloppQuestionById(id: string): OrdningQuestion | null {
  return ALL_FORLOPP.find((q) => q.id === id) ?? null;
}

export function forloppFor(pavilion: PavilionId, level: QuestionLevel): OrdningQuestion[] {
  return ALL_FORLOPP.filter((q) => q.pavilion === pavilion && q.level === level);
}

export function isForloppId(id: string): boolean {
  return ALL_FORLOPP.some((q) => q.id === id);
}

export function allForlopp(): readonly OrdningQuestion[] {
  return ALL_FORLOPP;
}
