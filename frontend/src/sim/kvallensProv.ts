// ORDER 384E (Anders 2026-12-11, A3) — Kvällens prov: one decisive moment per evening.
// ORDER 384E v2 (Anders 2026-12-12) — valet görs från simuleringens läge, inte
// bara "första planerade". Signalerna är hygien (lastWaste-avgift + openShortfall),
// rykte (låg eller topp), personal (låg utbildningsnivå) och väder-stil (period).
// Den första planerade situationen som matchar högsta signalen vinner märket.
// Finns ingen match faller vi tillbaka till första planerade (bakåtkompatibelt).
//
// Så här läses signalerna:
//  - hygien:  state.lastWaste.feeSek > 0  ELLER  incident.family === 'event-inspection'
//             → väljer inspektioner som prov om igår hade sophöjning
//  - rykte:   state.reputation < 0.5 ELLER > 0.8 → krisraketer (arc === 'crisis')
//             eller framgångsraketer vinner
//  - personal: snitt av trainingLevel < 1,5 → service-track-raketer prioriteras
//             (medhjälparen klarar inte situationen om spelaren inte väljer)
//  - väder:   state.day.period === 'dinner' i sen säsong ger väderrelaterade
//             raketer företräde (fönstret för väder är begränsat i v1)
//
// Scoren summeras; raketen med högsta score vinner. Oavgjort: ordningen i
// incidents.fired-listan (första matchande).

import type { SimulationState } from '../strategic/types';
import type { ActiveIncident, IncidentsState } from './incidents';
import { incidentById, type Incident } from './incidentBank';
import { KVALLENS_PROV } from './balance';

export const DECISIVE_THRESHOLD = KVALLENS_PROV.decisiveThreshold;

interface Signals {
  hygieneIssue: boolean;
  reputationLow: boolean;
  reputationTop: boolean;
  staffWeak: boolean;
  lateSeason: boolean;
}

export function readSignals(state: SimulationState): Signals {
  const waste = state.lastWaste;
  const todayWaste = waste && waste.dayNumber === state.day.dayNumber;
  const hygieneIssue = !!todayWaste && (waste!.feeSek ?? 0) > 0;
  const rep = state.reputation;
  const reputationLow = rep < KVALLENS_PROV.reputationLowAt;
  const reputationTop = rep > KVALLENS_PROV.reputationTopAt;
  const trainingLevel = state.policies?.trainingLevel ?? 1;
  const staffWeak = trainingLevel <= 1;
  // Sen säsong — tröskeln står i balance.ts KVALLENS_PROV.lateSeasonFromDay.
  const lateSeason = state.day.dayNumber > KVALLENS_PROV.lateSeasonFromDay;
  return { hygieneIssue, reputationLow, reputationTop, staffWeak, lateSeason };
}

export function scoreIncident(meta: Incident | undefined, signals: Signals): number {
  if (!meta) return 0;
  let score = 0;
  // Hygien → inspektioner vinner när sopfakturan var hög igår.
  if (meta.family === 'event-inspection' && signals.hygieneIssue) score += KVALLENS_PROV.scoreInspectionMatchesHygiene;
  // Rykte lågt → kris-arcen (gäster klagar) vinner.
  if (meta.arc === 'crisis' && signals.reputationLow) score += KVALLENS_PROV.scoreCrisisMatchesLowRep;
  // Rykte på toppen → closing-arcen (eftermäle, nöjda gäster) vinner.
  if (meta.arc === 'closing' && signals.reputationTop) score += KVALLENS_PROV.scoreClosingMatchesTopRep;
  // Personal svag → kök- eller sommellerie-raketer där medhjälparens kompetens
  // inte räcker hamnar hos spelaren.
  if ((meta.track === 'kok' || meta.track === 'sommellerie') && signals.staffWeak) score += KVALLENS_PROV.scoreCraftMatchesWeakStaff;
  // Sen säsong + kris-arc → avgörande i veckorna som avgör säsongen.
  if (meta.arc === 'crisis' && signals.lateSeason) score += KVALLENS_PROV.scoreCrisisInLateSeason;
  // Baslinjen: en planerad crisis-raket är alltid lite "decisive" oavsett signal.
  if (score === 0 && meta.arc === 'crisis') score = KVALLENS_PROV.scoreCrisisFallback;
  return score;
}

/** Är den aktiva raketen kvällens prov? Väljs efter simuleringens läge. */
export function isDecisiveMoment(state: SimulationState, active: ActiveIncident | null): boolean {
  if (!active) return false;
  if (active.chained || active.backed) return false;
  const inc = state.incidents;
  if (!inc) return false;

  const activeMeta = incidentById(state.economy.businessClass, active.id);
  const signals = readSignals(state);
  const activeScore = scoreIncident(activeMeta, signals);

  // Om den aktiva matchar klart (score >= threshold), den är provet.
  if (activeScore >= DECISIVE_THRESHOLD) {
    // Men om en bättre match REDAN kommit tidigare i kvällen (loggad), har DEN
    // vunnit provet; den här är "bara" en till.
    const prev = bestPreviousScore(state, inc, signals);
    return activeScore > prev;
  }

  // Ingen signal-match: fall tillbaka till "första planerade" som förut.
  // Inga planerade loggade än → aktivan är den första → provet.
  return firstPlannedFired(inc) === null;
}

/**
 * Det id som vunnit kvällens prov hittills, eller null. "Vunnit" = högsta
 * signal-matchningen bland loggade planerade raketer; vid oavgjort första
 * loggade. Används av UI för att markera "provet är avgjort".
 */
export function decisiveIdSoFar(state: SimulationState): string | null {
  const inc = state.incidents;
  if (!inc) return null;
  const signals = readSignals(state);
  let bestId: string | null = null;
  let bestScore = -1;
  for (const r of inc.log) {
    if (r.kind === 'chained' || r.kind === 'backed') continue;
    const meta = incidentById(state.economy.businessClass, r.id);
    const score = scoreIncident(meta, signals);
    if (score > bestScore) { bestScore = score; bestId = r.id; }
  }
  return bestId;
}

function bestPreviousScore(state: SimulationState, inc: IncidentsState, signals: Signals): number {
  let best = 0;
  for (const r of inc.log) {
    if (r.kind === 'chained' || r.kind === 'backed') continue;
    const meta = incidentById(state.economy.businessClass, r.id);
    const score = scoreIncident(meta, signals);
    if (score > best) best = score;
  }
  return best;
}

function firstPlannedFired(inc: IncidentsState): string | null {
  for (const r of inc.log) {
    if (r.kind === 'chained' || r.kind === 'backed') continue;
    return r.id;
  }
  return null;
}

/**
 * ORDER 386 (D15 §C8) — orsaken till att det här är kvällens prov, läst som en
 * nyckel i strings.d15.test.why* (whyHygiene, whyRep, whyStaff, whyLate). Null
 * om ingen signal matchar — då visas inget band.
 */
export type DecisiveReasonKey = 'whyHygiene' | 'whyRep' | 'whyStaff' | 'whyLate' | null;

export function decisiveReason(state: SimulationState, active: ActiveIncident | null): DecisiveReasonKey {
  if (!active || !isDecisiveMoment(state, active)) return null;
  const signals = readSignals(state);
  // Prioritet: starkaste signal först.
  if (signals.hygieneIssue) return 'whyHygiene';
  if (signals.reputationLow || signals.reputationTop) return 'whyRep';
  if (signals.staffWeak) return 'whyStaff';
  if (signals.lateSeason) return 'whyLate';
  return 'whyRep';
}
