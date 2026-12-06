// ORDER 350G2 (Anders 2026-12-03) — läser förlopp från src/content/forlopp/ och gör dem till
// OrdningQuestion-objekt som paviljongens bank kan använda i Öva och Prov.

import type { KnowledgeAxis, YrkesSpar } from '../types';
import type { OrdningQuestion, QuestionLevel } from './questionFormats';
import type { PavilionId } from './pavilions';

interface ForloppStep {
  text: string;
  critical: boolean;
}

interface ForloppEntry {
  id: string;
  pavilion: PavilionId;
  axis: KnowledgeAxis;
  track?: YrkesSpar | null;
  level: QuestionLevel;
  prompt: string;
  steps: ForloppStep[];
  explanation: string;
}

interface ForloppFile {
  language: string;
  status: string;
  note: string;
  forlopp: ForloppEntry[];
}

/** Konvertera en förloppspost till en OrdningQuestion. */
export function forloppToQuestion(entry: ForloppEntry): OrdningQuestion {
  const criticalIndex = entry.steps.findIndex((s) => s.critical);
  return {
    id: entry.id,
    format: 'ordning',
    axis: entry.axis,
    spar: (entry.track ?? null) as YrkesSpar | null,
    pavilion: entry.pavilion,
    level: entry.level,
    explanation: entry.explanation,
    prompt: entry.prompt,
    steps: entry.steps.map((s) => s.text),
    criticalIndex: criticalIndex >= 0 ? criticalIndex : undefined
  };
}

/** Konvertera en hel förloppsfil (sv eller en) till en lista OrdningQuestion. */
export function forloppFileToQuestions(file: ForloppFile): OrdningQuestion[] {
  return file.forlopp.map(forloppToQuestion);
}
