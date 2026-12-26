// ORDER 409 Del 6 (Anders 2026-12-26) — portföljens evidens från övning.
//
// För varje underkategori som har genomförda rundor skapas en evidens-rad:
//   "Glas: 14 av 15 rätt i övning" (X rätt av Y totalt genom alla rundor)
// Vinkartan visas i liten storlek under Stensöta (jordglobs-regioner som
// spelaren har mött).
//
// **ORDER 409 iter 2 (Anders 2026-12-26):** andelen hela grepp tas bort
// ur vinkartan och ur portföljen. Det dubbla greppet återkommer senare
// i egen del. `graspSummary` + `GraspSummary` tas bort.

import {
  SUBCATEGORIES_BY_ID,
  PRACTICE_ROUND_PASS_THRESHOLD,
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

/** ORDER 409 iter 2 (Anders 2026-12-26) — status på underkategori efter
 * runda(rundor) för portföljens evidens och övningsrummets färger:
 *   - 'ny'    : ingen runda genomförd
 *   - 'ovad'  : minst en runda (men inte säker ännu)
 *   - 'saker' : två senaste rundor ≥4 av 5
 *   - 'svag'  : senaste rundan <3 av 5
 * Säker + Svag överlappar aldrig eftersom Svag kräver senaste <3 och Säker
 * kräver senaste ≥4. Prioritet om båda kunde vara sanna: Svag > Säker. */
export type SubcategoryStatus = 'ny' | 'ovad' | 'saker' | 'svag';

export function subcategoryStatus(r: PracticeResult | null | undefined): SubcategoryStatus {
  if (!r || r.rounds === 0) return 'ny';
  if (r.lastRoundCorrect < 3) return 'svag';
  if (r.rounds >= 2 && r.lastRoundCorrect >= PRACTICE_ROUND_PASS_THRESHOLD && (r.prevRoundCorrect ?? -1) >= PRACTICE_ROUND_PASS_THRESHOLD) return 'saker';
  return 'ovad';
}
