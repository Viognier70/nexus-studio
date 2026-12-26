// ORDER 409 Del 6 (Anders 2026-12-26) — portföljens evidens från övning.
//
// För varje underkategori som har genomförda rundor skapas en evidens-rad:
//   "Glas: 14 av 15 rätt i övning" (X rätt av Y totalt genom alla rundor)
// Vinkartan visas i liten storlek under Stensöta (jordglobs-regioner som
// spelaren har mött). Andelen hela grepp redovisas för dubbla greppet
// (F4 Jordgloben) när frågor har besvarats.

import {
  SUBCATEGORIES_BY_ID,
  type PracticeResult
} from './types';

export interface PracticeEvidenceRow {
  subcategoryId: string;
  axis: 'veta' | 'gora' | 'bedoma';
  textSv: string;
  textEn: string;
  /** För sortering + sökning: antal rätt och totalt. */
  correct: number;
  total: number;
}

/**
 * Mappning paviljong → axel enligt ORDER 400 (Veta/Göra/Bedöma). Används
 * för att placera övningens evidens i rätt kolumn i Portföljen.
 */
const PAVILION_AXIS: Record<string, 'veta' | 'gora' | 'bedoma'> = {
  maltidbiblioteket: 'veta',
  gastronomiskateatern: 'veta',
  metodkoket: 'gora',
  stensota: 'gora',
  kalastorget: 'bedoma'
};

export function practiceEvidence(results: PracticeResult[]): PracticeEvidenceRow[] {
  const rows: PracticeEvidenceRow[] = [];
  for (const r of results) {
    if (r.rounds === 0) continue;
    const sub = SUBCATEGORIES_BY_ID[r.subcategoryId];
    if (!sub) continue;
    const axis = PAVILION_AXIS[sub.pavilionId];
    const total = r.correct + r.wrong;
    rows.push({
      subcategoryId: r.subcategoryId,
      axis,
      textSv: `${sub.nameSv}: ${r.correct} av ${total} rätt i övning`,
      textEn: `${sub.nameEn}: ${r.correct} of ${total} correct in practice`,
      correct: r.correct,
      total
    });
  }
  return rows;
}

export interface GraspSummary {
  total: number;
  full: number;
  half: number;
  /** Andel hela grepp i det dubbla greppet. */
  shareFull: number;
}

/**
 * Räknar fullständiga och halva grepp över alla besvarade F4-jordglob-
 * frågor. Används under Stensöta-sektionen i Portföljen.
 */
export function graspSummary(grasps: ('full' | 'half' | 'none')[]): GraspSummary {
  let full = 0;
  let half = 0;
  for (const g of grasps) {
    if (g === 'full') full++;
    else if (g === 'half') half++;
  }
  const total = grasps.length;
  return { total, full, half, shareFull: total === 0 ? 0 : full / total };
}
