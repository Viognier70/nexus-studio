// ORDER 409 iter 6 (Anders 2026-12-26) — frågeregister för jordgloben.
//
// Varje plats (land / distrikt / underdistrikt / by) kan ha ett antal
// `GlobeQuestion` i datafiler. Tre ämnen per plats enligt D21 del 3 v3:
//   1. Platsen (klimat, jord, läge)
//   2. Ursprung och regler
//   3. Servering och provning
//
// Claude skriver frågor, Anders granskar. Serveras bara om
// `approved === true`. Datafilerna behålls som mall för formatet.
//
// Mallen `fr-bourgogne.json` visar F10-/F8-strukturen för tre frågor om
// Bourgogne. `approved: false` → ingen fråga serveras nu, G4-flödet
// visar "Kommer snart" tills Anders godkänner.

import bourgogneDraft from './data/fr-bourgogne.json';
import type { GlobeQuestion } from './types';

interface QuestionFile {
  regionId: string;
  note?: string;
  questions: GlobeQuestion[];
}

const FILES: QuestionFile[] = [
  bourgogneDraft as unknown as QuestionFile
];

const BY_REGION = new Map<string, GlobeQuestion[]>();
for (const f of FILES) {
  BY_REGION.set(f.regionId, f.questions);
}

export function allQuestionsForRegion(regionId: string): GlobeQuestion[] {
  return BY_REGION.get(regionId) ?? [];
}

export function approvedQuestionsForRegion(regionId: string): GlobeQuestion[] {
  return (BY_REGION.get(regionId) ?? []).filter((q) => q.approved === true);
}

export function hasApprovedQuestionsForRegion(regionId: string): boolean {
  const qs = BY_REGION.get(regionId);
  if (!qs) return false;
  return qs.some((q) => q.approved === true);
}

export function allJordglobQuestions(): GlobeQuestion[] {
  const out: GlobeQuestion[] = [];
  for (const [, qs] of BY_REGION) out.push(...qs);
  return out;
}
