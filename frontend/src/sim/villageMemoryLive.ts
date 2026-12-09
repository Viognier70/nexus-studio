// ORDER 360T (Anders 2026-12-09) — "Byn som minns" i simuleringen.
//
// Datan (NAMED_REGULARS, VILLAGE_CALENDAR, inspectorRiskPerWeek, hasSignatureDish,
// asaMomentsSeen) står i strategic/village/villageMemory.ts (ORDER 360Q). Här
// finns de rena funktionerna som räknar sim-effekterna:
//   §4 Inspektören: en gång i veckan, med sannolikheten, kommer han. Utfallet
//      följer veckans val (fel svar och svinn). Straffet är en ryktesförlust.
//   §5 Signaturrätten: när spelaren låst upp den höjs notan vid vagnen ett steg.
//   §6 Åsa: vändpunkternas nya moment visas i kvällens flöde nästa morgon.

import { VILLAGE_MEMORY } from './balance';
import { calendarFor } from './calendar';
import { hashKey } from '../strategic/util/hash';
import { asaMomentsSeen, hasSignatureDish, inspectorRiskPerWeek, type AsaMomentId } from '../strategic/village/villageMemory';
import type { SimulationState } from '../strategic/types';

/**
 * §4 Inspektören — en gång i veckan vid veckans början (måndag). Drar på en
 * deterministisk nyckel (fröet + spelets dag), med sannolikheten
 * `inspectorRiskPerWeek`. När inspektören kommer blir utfallet en ryktesförlust
 * som följer veckans slarv: antalet fel svar i föregående veckas service.
 *
 * Returnerar null när inspektionen inte fyrar.
 */
export function inspectorEvent(state: SimulationState): { fired: true; reputationHit: number; outcome: 'pass' | 'fail' } | null {
  const cal = calendarFor(state.day.dayNumber);
  // Bara måndag morgon kan inspektören dyka upp (en gång i veckan).
  if (cal.weekday !== 'mon') return null;
  const risk = inspectorRiskPerWeek(state);
  if (risk <= 0) return null;
  const roll = hashKey(state.seed ?? 0, `inspector:w${cal.absoluteWeek}`);
  if (roll >= risk) return null;
  // Utfallet följer slarvet: fel svar i incidents.log räknas.
  const log = state.incidents?.log ?? [];
  const wrongs = log.filter((e) => e.step !== null && e.step >= 0).length;
  // Grundstraff gånger (1 + wrongs / wrongsPerStep), klippt till maxstraffet.
  const hit = Math.min(VILLAGE_MEMORY.inspectorWorstReputationHit, VILLAGE_MEMORY.inspectorReputationHit * Math.max(1, 1 + wrongs / VILLAGE_MEMORY.inspectorWrongsPerStep));
  return { fired: true, reputationHit: Math.round(hit), outcome: wrongs === 0 ? 'pass' : 'fail' };
}

/** §5 Signaturrätten — nota-faktorn att multiplicera med vid vagnens betalning. */
export function signatureBillFactor(state: SimulationState): number {
  return hasSignatureDish(state) ? VILLAGE_MEMORY.signatureBillFactor : 1;
}

/**
 * §6 Åsa — vändpunkter som är nya sedan `shown` visades sist. Används för att
 * fyra en Åsa-rad i strömmen när en vändpunkt dyker upp första gången.
 */
export function newAsaMoments(state: SimulationState, shown: readonly AsaMomentId[]): AsaMomentId[] {
  const seen = asaMomentsSeen(state);
  const shownSet = new Set(shown);
  return seen.filter((m) => !shownSet.has(m));
}
