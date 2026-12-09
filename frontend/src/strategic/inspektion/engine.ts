// ORDER 377 §2 (Anders 2026-12-09, D14d LEVERANSNOT) — Inspektionens motor.
//
// Ren funktion: samma frö och samma balance-tal ger samma omgång och samma poäng.
// Omgången:
//   - 8–10 fel per runda (INSPEKTION.roundMin/roundMax), minst 2 kritiska
//     (INSPEKTION.roundMinKritiska).
//   - De tre lockbetena är alltid med.
// Poäng och klarad-regeln:
//   - Kritisk = 3 poäng, allvarlig = 2, mindre = 1 (balance.ts INSPEKTION).
//   - Avdrag -2 per klickat lockbete.
//   - Klarad: alla kritiska hittade, ≥ 70 % av möjlig poäng, ≤ 1 lockbete klickat.

import { createRng } from '../util/rng';
import { INSPEKTION } from '../../sim/balance';
import {
  INSPEKTION_FEL,
  INSPEKTION_LURES,
  type InspektionAllvar,
  type InspektionPost
} from '../../content/inspektion/inspektion';

/** De poster som ligger ute i omgången: fel som ska hittas + lockbeten som alltid syns. */
export interface InspektionRound {
  /** Fel-poster i den här omgången (i stabil ordning). */
  readonly fel: readonly InspektionPost[];
  /** Lockbeten (de tre är alltid med). */
  readonly lures: readonly InspektionPost[];
  /** Möjlig poäng om spelaren hittar varje fel. */
  readonly maxScore: number;
  /** Antalet kritiska fel i omgången. */
  readonly critical: number;
  /** Fröet som omgången ritades ur, för audit. */
  readonly seed: number;
}

function pointsFor(allvar: InspektionAllvar | null): number {
  switch (allvar) {
    case 'kritisk':   return INSPEKTION.pointsKritisk;
    case 'allvarlig': return INSPEKTION.pointsAllvarlig;
    case 'mindre':    return INSPEKTION.pointsMindre;
    default:          return 0;
  }
}

/** Dragning: ett frö → en omgång. 8–10 fel, minst 2 kritiska. */
export function inspektionRound(seed: number): InspektionRound {
  const rng = createRng(seed);
  const size = Math.max(
    INSPEKTION.roundMin,
    Math.min(INSPEKTION.roundMax, rng.int(INSPEKTION.roundMin, INSPEKTION.roundMax))
  );
  const kritiska = INSPEKTION_FEL.filter((p) => p.allvar === 'kritisk');
  const andra = INSPEKTION_FEL.filter((p) => p.allvar !== 'kritisk');
  // Blanda båda poolerna deterministiskt.
  const shuffle = <T>(items: readonly T[]): T[] => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const kritShuffled = shuffle(kritiska);
  const andraShuffled = shuffle(andra);
  const takeKrit = Math.min(INSPEKTION.roundMinKritiska, kritShuffled.length);
  const fel = [...kritShuffled.slice(0, takeKrit), ...andraShuffled, ...kritShuffled.slice(takeKrit)].slice(0, size);
  // Sortera efter id så renderingen är stabil (ordningen i rutan påverkar inte spelet).
  fel.sort((a, b) => a.id.localeCompare(b.id));
  const maxScore = fel.reduce((s, p) => s + pointsFor(p.allvar), 0);
  const critical = fel.filter((p) => p.allvar === 'kritisk').length;
  return { fel, lures: INSPEKTION_LURES, maxScore, critical, seed };
}

/** Ett klick: id → träff (ett fel), lockbete, eller miss (ingen zon). */
export type InspektionHit =
  | { kind: 'fel'; id: string; allvar: InspektionAllvar }
  | { kind: 'lure'; id: string }
  | { kind: 'miss' };

/** Avgör vad spelaren klickade på i SVG-koordinater. Vid överlapp vinner den vars mitt ligger
 *  närmast i förhållande till sin radie (D14d LEVERANSNOT). */
export function resolveClick(
  round: InspektionRound,
  x: number,
  y: number
): InspektionHit {
  const candidates: Array<{ post: InspektionPost; score: number; kind: 'fel' | 'lure' }> = [];
  for (const p of round.fel) {
    const d = Math.hypot(x - p.x, y - p.y);
    if (d <= p.r) candidates.push({ post: p, score: d / p.r, kind: 'fel' });
  }
  for (const p of round.lures) {
    const d = Math.hypot(x - p.x, y - p.y);
    if (d <= p.r) candidates.push({ post: p, score: d / p.r, kind: 'lure' });
  }
  if (candidates.length === 0) return { kind: 'miss' };
  candidates.sort((a, b) => a.score - b.score);
  const best = candidates[0];
  if (best.kind === 'lure') return { kind: 'lure', id: best.post.id };
  return { kind: 'fel', id: best.post.id, allvar: best.post.allvar! };
}

/** Resultat för en avslutad inspektion. */
export interface InspektionResult {
  /** Fel-id spelaren hittade (högst en gång per id — upprepade klick ignoreras). */
  readonly hits: readonly string[];
  /** Lockbete-id spelaren klickade på (högst en gång per id). */
  readonly lures: readonly string[];
  /** Antal rena missar (klick utan zon). */
  readonly misses: number;
  /** Tiden som gick åt (spelsekunder, 0..INSPEKTION.timeSeconds). */
  readonly seconds: number;
  /** Poäng efter avdrag för lockbeten. */
  readonly score: number;
  /** Möjlig poäng. */
  readonly maxScore: number;
  /** Alla kritiska fel i omgången hittade. */
  readonly allCritical: boolean;
  /** Inspektionen är klarad (D14d-regeln). */
  readonly passed: boolean;
}

export function scoreInspektion(
  round: InspektionRound,
  input: {
    hits: readonly string[];
    lures: readonly string[];
    misses: number;
    seconds: number;
  }
): InspektionResult {
  // Unika id, bara de som verkligen finns i omgången.
  const uniqueHits = [...new Set(input.hits)].filter((id) => round.fel.some((p) => p.id === id));
  const uniqueLures = [...new Set(input.lures)].filter((id) => round.lures.some((p) => p.id === id));
  const points = uniqueHits.reduce(
    (s, id) => s + pointsFor(round.fel.find((p) => p.id === id)?.allvar ?? null),
    0
  );
  const penalty = uniqueLures.length * INSPEKTION.lurePenalty;
  const score = Math.max(0, points - penalty);
  const criticalIds = round.fel.filter((p) => p.allvar === 'kritisk').map((p) => p.id);
  const allCritical = criticalIds.every((id) => uniqueHits.includes(id));
  const pctThreshold = round.maxScore > 0 ? (INSPEKTION.klaradMinScorePct / 100) * round.maxScore : 0;
  const passed = allCritical
    && score >= pctThreshold
    && uniqueLures.length <= INSPEKTION.klaradMaxLures;
  return {
    hits: uniqueHits,
    lures: uniqueLures,
    misses: Math.max(0, input.misses),
    seconds: Math.max(0, Math.min(INSPEKTION.timeSeconds, input.seconds)),
    score,
    maxScore: round.maxScore,
    allCritical,
    passed
  };
}
