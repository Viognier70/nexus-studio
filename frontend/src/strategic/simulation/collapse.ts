// ORDER 046 §1 — service collapse.
//
// A running service may end early from a traceable staffing failure.
// The failure is always something a competent person at the failing
// station would have caught — the runner at the pass, the värd at
// the door, the kock behind the board. Rare, but never random.
//
// Formula (Vision Owner corrected 2026-08-08 — no hard threshold on
// competence, weight by strain):
//
//     weakest  = min over axes { scientific, cultural, practical } of
//                the MAX team competence in that axis
//     strain   = strainMultiplier(loadOf(state))       // eventStream.ts
//     prob/tick = COLLAPSE_FLOOR
//               + (1 − weakest) × strain × COLLAPSE_STRAIN_GAIN
//
// The MAX-per-axis mirrors the prep-floor polarity check: prep and
// collapse are both single-station events. A single competent person
// covers a station; a team without anyone covering the failing axis
// is what fails. Which axis fails is decided by which is weakest at
// the tick the roll lands, so the same team can fail scientifically
// on one evening and culturally on another.
//
// The gain constant is chosen so a mid-strain (~load 1.0) weak team
// (weakest ≈ 0.20, strain 0.3× at load 1.0) sees ~9 % collapse per
// 15-min service; a strong team at rest sees ~1 %. See §1.1 in the
// order document for the full expected-rate table.

import { planFika } from '../../sim/fika';
import { offerAtClose } from '../../sim/ladder';
import { eveningTransfer, tillSek } from './eveningEconomy';
import { EVENING_ECONOMY } from '../../sim/balance';
import { settleSocialGuestAtClose } from './guestTypes';
import { sustainabilityLevelsFor } from '../../sim/sustainabilityLevels';
import { closeIncidents } from '../../sim/incidents';
import { settleWaste } from './stockPackages';
import { chargeDayEnd } from './dayEnd';
import { strings } from '../../content/strings';
import { clampReputation } from './reputation';
import { dayEnd, dayEndHeadroom, recordEvening } from '../../sim/economy';
import { COLLAPSE } from '../../sim/balance';
import { collapseRiskFactor } from '../../sim/knowledgeInService';
import { onServiceClose } from '../../sim/serviceEvents';
import { calendarFor } from '../../sim/calendar';
import type {
  ConsequenceEvent,
  EventStreamEntry,
  SimulationState,
  SustainabilityKey,
  TeamState
} from '../types';
import { createRng } from '../util/rng';
import { COLLAPSE_TEXTS as COLLAPSE_EN } from '../../content/collapse.en';
import { COLLAPSE_TEXTS as COLLAPSE_SV } from '../../content/collapse.sv';
import { getLanguage } from '../../content/language';
import { loadOf, strainMultiplier, STREAM_KEEP } from './eventStream';
import { computeEveningAccount } from './eveningAccount';
import { postServiceSummaryLines } from './cashReading';
import { logRepDelta } from './reputation';
import { misfitStreakAfterEvening, settleVillage } from '../../sim/village';
import {
  MORALE_COLLAPSE_HIT,
  bumpMorale,
  moraleCompetenceMultiplier
} from './morale';

// Per-tick constants. Sim ticks at 5 Hz (0.2 s / tick, TICK_SECONDS
// in eventStream.ts). A 15-min service is 4500 ticks; the constants
// are chosen against that horizon.
// ORDER 269 — talen står i src/sim/balance.ts COLLAPSE.
export const COLLAPSE_FLOOR = COLLAPSE.floorPerTick;
export const COLLAPSE_STRAIN_GAIN = COLLAPSE.strainGainPerTick;

// Reputation dip when a service collapses. Same magnitude as a
// scenario-C refusal on walk-in-of-five × 5 — collapse is worse than
// a single refusal because the whole evening ended early.
export const COLLAPSE_REPUTATION_DROP = COLLAPSE.reputationDrop;

export type CompetenceAxis = 'scientific' | 'cultural' | 'practical';

// Which sustainability the collapse's stream line is tagged as.
// Scientific + cultural fail as 'social' (the room's read of the
// team); practical fails as 'economic' (house standard directly
// touches revenue via satisfaction → repeat visits).
const AXIS_SUSTAINABILITY: Record<CompetenceAxis, SustainabilityKey> = {
  scientific: 'social',
  cultural: 'social',
  practical: 'economic'
};

// -------- weakest-axis calculation ---------------------------------------

// The maximum competence across the team in one axis. A single
// competent person covers a station; the average would smear the
// specialist across the whole team, which is not how a single
// moment of failure works. Empty team returns 0 (the extreme case).
export function teamMaxCompetence(team: TeamState, axis: CompetenceAxis): number {
  if (team.members.length === 0) return 0;
  let max = 0;
  for (const m of team.members) {
    const v = m.competence[axis];
    if (v > max) max = v;
  }
  return max;
}

// Weakest axis + its max-competence value. Ties broken in a stable
// order (scientific → cultural → practical) so the same state
// deterministically picks the same axis.
export function weakestAxis(team: TeamState): {
  axis: CompetenceAxis;
  value: number;
} {
  const axes: readonly CompetenceAxis[] = ['scientific', 'cultural', 'practical'];
  let weakestAxisName: CompetenceAxis = axes[0];
  let weakestValue = Infinity;
  for (const a of axes) {
    const v = teamMaxCompetence(team, a);
    if (v < weakestValue) {
      weakestValue = v;
      weakestAxisName = a;
    }
  }
  return { axis: weakestAxisName, value: weakestValue };
}

// -------- per-tick probability ------------------------------------------

export function collapseProbabilityPerTick(state: SimulationState): number {
  // ORDER 047 §2 — morale-scale the weakest axis. A specialist under
  // bad morale reads as less present at their station; a well-morale
  // apprentice is still weak but less so. Same shape as ambient
  // competenceFor (65 % floor, 100 % ceiling).
  const { value } = weakestAxis(state.team);
  const effectiveWeakest = value * moraleCompetenceMultiplier(state.morale);
  const strain = strainMultiplier(loadOf(state));
  // ORDER 269 — Metodköket sänker kollapsrisken (knowledgeInService.ts).
  const p = (COLLAPSE_FLOOR + (1 - effectiveWeakest) * strain * COLLAPSE_STRAIN_GAIN) * collapseRiskFactor(state);
  // Clamp to [0, 1]; the analytical max at strain 3.0, weakest 0 is
  // 0.00003 + 3 × 0.00025 = 0.00078, well below 1 — clamp is defensive.
  return Math.max(0, Math.min(1, p));
}

// -------- fire ---------------------------------------------------------

// Called from advanceTick after the ambient rolls, before the day-
// transition check. Rolls once per tick during running service.
// Idempotent: if state.day.serviceCollapsed is already true, no-op.
//
// Returns nothing; mutates draft in place. The reducer's tickDay-
// Transitions runs after this and would detect the manual period
// flip, but the manual flip clears currentServiceLengthMinutes so
// the natural close guard fails and only the evening branch runs.
//
// **Uses a tick-derived RNG, not the main rng state.** Adding one
// draw per service tick to the main sequence would shift every
// downstream arrival / walk-away random draw, invalidating pinned
// invariants elsewhere. The tick-derived seed keeps this roll
// deterministic per (seed, tick) without perturbing the main draws.
// ORDER 291 — `closeBills` är reducerns closeOpenBills: gästerna som sitter
// kvar betalar när kvällen faller ihop, som när den stänger (annars betalade
// de efter överföringen).
export function tickCollapseRoll(draft: SimulationState, closeBills?: (d: SimulationState) => void): void {
  const period = draft.day.period;
  if (period !== 'lunch' && period !== 'dinner') return;
  // Must be post-opening + post-prep — no collapse during briefings.
  if (draft.day.openingEndsAt !== null) return;
  if (draft.day.doorsOpenAt !== null) return;
  if (draft.day.serviceCollapsed) return;

  const p = collapseProbabilityPerTick(draft);
  // Tick-derived seed. Knuth multiplicative hash of (tick × seed)
  // mixed with the tick — deterministic, well-distributed across
  // tick counts, independent of the main rng cursor.
  const seed = ((draft.tick * 2654435761) ^ (draft.seed * 40503)) >>> 0;
  const rng = createRng(seed);
  if (!rng.chance(p)) return;

  fireCollapse(draft, closeBills);
}

// Extracted so tests can construct a scripted collapse deterministically
// (without needing to seed the RNG to a specific value that lands the
// probability roll).
export function fireCollapse(draft: SimulationState, closeBills?: (d: SimulationState) => void): void {
  closeBills?.(draft);
  const { axis } = weakestAxis(draft.team);
  const sustainability = AXIS_SUSTAINABILITY[axis];

  // Hand-authored line from the axis's bank. Not repeat-guarded — a
  // collapse line only fires when a service collapses, which is rare
  // enough that a repeat would take multiple bad evenings to surface.
  // Picking round-robin by day + service parity so back-to-back
  // collapses at least differ in wording.
  // ORDER 291 — på spelarens språk.
  const bank = (getLanguage() === 'sv' ? COLLAPSE_SV : COLLAPSE_EN)[axis];
  const parity = draft.day.period === 'lunch' ? 0 : 1;
  const idx = (draft.day.dayNumber - 1 + parity) % bank.length;
  const text = bank[idx];

  const entry: EventStreamEntry = {
    at: draft.simTime,
    text,
    category: 'ambient',
    causeTag: 'ignorance',
    causeChainId: null,
    sustainability,
    kind: 'collapse',
    scenarioId: null
  };
  draft.eventStream = [...draft.eventStream, entry].slice(-STREAM_KEEP);

  const beforeCollapse = draft.reputation;
  draft.reputation = clampReputation(draft.reputation - COLLAPSE_REPUTATION_DROP);
  logRepDelta(draft, 'collapse', draft.reputation - beforeCollapse); // ORDER 256

  const consequence: ConsequenceEvent = {
    kind: 'staff_resigns',
    capital: 'social',
    firedAt: draft.simTime,
    active: true
  };
  draft.consequenceEvents = [...draft.consequenceEvents, consequence];

  // ORDER 047 §2 — morale takes a real hit. The team read the
  // failure; the next service starts under that weight.
  bumpMorale(draft, -MORALE_COLLAPSE_HIT);

  // ORDER 046 §3 — snapshot the evening account BEFORE clearing day
  // fields. computeEveningAccount reads serviceCollapsed + collapseAxis
  // + revenueAtServiceStart etc, which we're about to reset. We set
  // the collapse flags on the draft first so the account picks the
  // 'collapsed' branch.
  draft.day = { ...draft.day, serviceCollapsed: true, collapseAxis: axis };
  draft.eveningAccount = computeEveningAccount(draft);

  // ORDER 074 — post the service summary lines BEFORE the day
  // reset. Previously this path silently skipped it: only the
  // natural-close branch in tickDayTransitions called
  // postServiceSummaryLines, so every collapsed service dropped
  // its revenue + ingredient ledger entries and the M3 test's
  // reconciliation ratio fell to ~65%. Rare-collapse
  // (COLLAPSE_FLOOR + strain) is easy to hit on M1 team defaults
  // and this dropped 2 of 3 dinners on a 3-day script.
  // `prev` = `draft` here; the collapse hasn't cleared the
  // service-scoped fields yet.
  const collapsedService: 'lunch' | 'dinner' = draft.day.period === 'lunch' ? 'lunch' : 'dinner';
  postServiceSummaryLines(draft, collapsedService, draft);

  // Force-close the service. Preserves serviceCollapsed + collapseAxis
  // so the evening-account panel can read them; clears the rest as if
  // the natural close ran. Agency members + offer cleared here rather
  // than by tickDayTransitions (whose lunch/dinner guards read the
  // service length, which we're about to null).
  const nextTeam = { ...draft.team, members: draft.team.members.filter((m) => !m.isAgency) };
  draft.team = nextTeam;
  draft.agencyOffer = null;
  // ORDER 270 — kvällens lärdom även när kvällen föll ihop.
  closeIncidents(draft);
  // ORDER 291 — sopbilen och scenariot som när servicen stänger.
  settleWaste(draft);
  if (['subject', 'situation', 'question', 'question-explanation'].includes(draft.scenario.phase)) {
    draft.scenario = { ...draft.scenario, phase: 'idle', active: false, awaitingChoice: false, pendingQuestion: null };
  }
  // ORDER 265 — dagsavslut också efter en kväll som föll ihop.
  draft.economy = dayEnd(draft.economy, dayEndHeadroom(draft));
  // ORDER 266 — recensentens omdöme och stationernas skick även här.
  onServiceClose(draft, { ...draft }, 'collapsed');
  // ORDER 287a — gästen med socialt kapital och hållbarheterna 0–10 även
  // när kvällen föll ihop.
  settleSocialGuestAtClose(draft);
  // ORDER 290 — kvällskassan när kvällen föll ihop.
  const tillAtClose = tillSek(draft);
  // ORDER 267 — kvällen till veckans lista (söndagstidningen).
  draft.economy = recordEvening(draft, draft);
  // ORDER 288 — rivalernas rykte efter kvällen i byn.
  draft.competition = settleVillage(draft, draft.economy.weekEvenings?.at(-1)?.village ?? []);
  // ORDER 342 C — kvällarna i rad som kvarterets största gästgrupp valt en annan krog (sim/village.ts).
  draft.economy = { ...draft.economy, misfitStreak: misfitStreakAfterEvening(draft) };
  draft.day = {
    ...draft.day,
    period: 'evening',
    periodStartAt: draft.simTime,
    currentServiceLengthMinutes: null,
    scenariosPlanned: 0,
    scenariosFiredThisService: 0,
    scenarioTriggerTimes: [],
    openingEndsAt: null,
    doorsOpenAt: null,
    prepIgnoranceCount: 0,
    prepFloorSchedule: [],
    weather: null,
    waitingAtOpening: 0,
    doorsOpenedThisService: false,
    worldFactors: [],
    serviceCollapsed: true,
    collapseAxis: axis,
    revenueAtServiceStart: null,
    costAtServiceStart: null,
    reputationAtServiceStart: null,
    // ORDER 074 — reset per-service accumulators after the
    // summary lines were posted above. Parity with the natural-
    // close reset in reducer.ts.
    serviceIngredientAccrued: 0,
    idleCostAccrued: 0,
    serviceCovers: 0,
    tillAtClose
  };
  // ORDER 290 — överföringen till företagskontot, först bland kvällens skärmar.
  // ORDER 292 — dygnets kostnader dras vid stängningen, också när kvällen faller ihop.
  chargeDayEnd(draft);
  // ORDER 316 — kvällens dilemma till fikat, också när kvällen faller ihop.
  // ORDER 315b del 2 — eller Åsas erbjudande vid dörren (D7), som vid stängningen.
  if (offerAtClose(draft)) draft.fika = draft.fika ? { ...draft.fika, tonight: null } : draft.fika;
  else planFika(draft);
  const truck = Boolean(draft.lastWaste && draft.lastWaste.dayNumber === draft.day.dayNumber && draft.lastWaste.fractions);
  draft.day = { ...draft.day, transfer: eveningTransfer(draft), eveningStep: truck ? 'waste' : 'transfer' };
  draft.economy = { ...draft.economy, eveningResults: [...(draft.economy.eveningResults ?? []), { dayNumber: draft.day.dayNumber, resultSek: draft.day.transfer!.resultSek }].slice(-EVENING_ECONOMY.forecastEvenings) };
  // ORDER 391 beslut 2 — per-kväll-historik (även vid kollaps).
  {
    const seated = draft.day.seatedTonight ?? 0;
    const walked = draft.day.walkedCount ?? 0;
    const weekday = calendarFor(draft.day.dayNumber).weekday;
    draft.economy = {
      ...draft.economy,
      eveningHistory: [
        ...(draft.economy.eveningHistory ?? []),
        { dayNumber: draft.day.dayNumber, weekday, demanded: seated + walked, served: seated, walked }
      ].slice(-28)
    };
  }
  // ORDER 291 — nivåerna efter överföringen (samma resultat).
  draft.sustainabilityLevels = {
    dayNumber: draft.day.dayNumber,
    levels: sustainabilityLevelsFor(draft, draft),
    previous: draft.sustainabilityLevels?.levels ?? null
  };
  // Also reset the top-level serviceRevenueToday bucket for the
  // service that just closed.
  draft.serviceRevenueToday = {
    ...draft.serviceRevenueToday,
    [collapsedService]: 0
  };
  draft.events = [
    ...draft.events,
    {
      at: draft.simTime,
      kind: 'system',
      text: strings.simEvent.cutShort(axis === 'scientific' ? 'kitchen' : axis === 'cultural' ? 'room' : 'house')
    }
  ];
}
