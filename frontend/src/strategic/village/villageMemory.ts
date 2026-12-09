// ORDER 360Q (Anders 2026-12-08) — byn som minns. Datan bakom de sex punkterna:
//   §1 Named regulars — namngivna stamgäster per kvarter, med minne av senaste besök.
//   §2 Village calendar — marknader, konserter, konferenser, väder några dagar framåt.
//   §3 Staff learning — tröskel för när personalen lärt sig av spelarens svar.
//   §4 Inspector — risk-tröskel som gör inspektionen mer trolig.
//   §5 Signature dish — låser upp vid N rätta svar i vagnens egna bank.
//   §6 Åsa season moments — vändpunkts-messages (första vinsten osv.).
//
// Alla tal står i balance.ts VILLAGE_MEMORY.

import { calendarFor } from '../../sim/calendar';
import { INSPEKTION, VILLAGE_MEMORY } from '../../sim/balance';
import type { SimulationState } from '../types';

export type NamedRegular = { id: string; name: string; home: string; kind: 'wine' | 'food' | 'coffee' };

export const NAMED_REGULARS: readonly NamedRegular[] = [
  { id: 'elsa',    name: 'Elsa',    home: 'Magasinsgatan', kind: 'wine' },
  { id: 'jonas',   name: 'Jonas',   home: 'Kalastorget',   kind: 'food' },
  { id: 'margit',  name: 'Margit',  home: 'Flygeln',       kind: 'wine' },
  { id: 'folke',   name: 'Folke',   home: 'Torget',        kind: 'coffee' },
  { id: 'sanne',   name: 'Sanne',   home: 'Magasinsgatan', kind: 'food' }
];

export type VillageEventKind = 'market' | 'concert' | 'conference' | 'weather';
export type VillageEvent = { id: string; week: number; weekday: string; kind: VillageEventKind };

// Rubriker per id ligger i nexusStrings villageCalendar.labels.<id>.
export const VILLAGE_CALENDAR: readonly VillageEvent[] = [
  { id: 'cal01', week: 1, weekday: 'fri', kind: 'market' },
  { id: 'cal02', week: 2, weekday: 'sat', kind: 'concert' },
  { id: 'cal03', week: 3, weekday: 'thu', kind: 'weather' },
  { id: 'cal04', week: 4, weekday: 'wed', kind: 'conference' },
  { id: 'cal05', week: 5, weekday: 'fri', kind: 'market' },
  { id: 'cal06', week: 6, weekday: 'sat', kind: 'concert' },
  { id: 'cal07', week: 7, weekday: 'thu', kind: 'weather' },
  { id: 'cal08', week: 8, weekday: 'sat', kind: 'market' }
];

/** Händelser under nästa VILLAGE_MEMORY.upcomingWeeksAhead veckor. */
export function upcomingVillageEvents(state: SimulationState, aheadWeeks: number = VILLAGE_MEMORY.upcomingWeeksAhead): VillageEvent[] {
  const now = calendarFor(state.day.dayNumber).week;
  return VILLAGE_CALENDAR.filter((e) => e.week >= now && e.week <= now + aheadWeeks);
}

/** §3 — tröskeln för att personalen lär sig ett ämne. */
export const STAFF_LEARN_THRESHOLD = VILLAGE_MEMORY.staffLearnThreshold;

/** §4 — inspektörens sannolikhet per vecka. Ökar vid svinn och missade medaljer.
 *  ORDER 377 §2 — klarad inspektion i Metodköket samma vecka sänker risken ett steg
 *  (INSPEKTION.klaradInspectorRiskDrop); klippt vid 0. */
export function inspectorRiskPerWeek(state: SimulationState): number {
  const base = VILLAGE_MEMORY.inspectorBaseRisk;
  const waste = (state.waste ?? 0) > VILLAGE_MEMORY.inspectorWasteOver ? VILLAGE_MEMORY.inspectorWasteBump : 0;
  const noKalastorget = !state.medals?.kalastorget ? VILLAGE_MEMORY.inspectorMissingMedalBump : 0;
  const thisWeek = calendarFor(state.day.dayNumber).absoluteWeek;
  const inspektionDrop = state.inspektionPassedWeek === thisWeek ? INSPEKTION.klaradInspectorRiskDrop : 0;
  return Math.max(0, Math.min(VILLAGE_MEMORY.inspectorRiskCap, base + waste + noKalastorget - inspektionDrop));
}

/** §5 — spelaren har låst upp signaturrätten när N rätta svar klarats. */
export const SIGNATURE_RIGHT_THRESHOLD = VILLAGE_MEMORY.signatureRightThreshold;
export function hasSignatureDish(state: SimulationState): boolean {
  const log = state.incidents?.log ?? [];
  const right = log.filter((r) => r.step === null).length;
  return right >= VILLAGE_MEMORY.signatureRightThreshold;
}

/** §6 — Åsa kommenterar vid vändpunkter. */
export type AsaMomentId = 'firstProfit' | 'firstLoss' | 'newMedal' | 'newPremises';

/** Vilka moments är aktuella att visa (baserat på eveningResults, medaljer och ladder)? */
export function asaMomentsSeen(state: SimulationState): AsaMomentId[] {
  const out: AsaMomentId[] = [];
  const results = state.economy.eveningResults ?? [];
  if (results.some((r) => r.resultSek > 0)) out.push('firstProfit');
  if (results.some((r) => r.resultSek < 0)) out.push('firstLoss');
  const medalCount = Object.values(state.medals ?? {}).filter((m) => !!m).length;
  if (medalCount >= VILLAGE_MEMORY.asaMedalThreshold) out.push('newMedal');
  if (state.ladder && state.ladder.step !== 'foodtruck') out.push('newPremises');
  return out;
}
