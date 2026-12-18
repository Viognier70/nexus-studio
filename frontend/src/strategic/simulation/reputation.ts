// ORDER 043 v3 §4 — the reputation loop.
//
// The central dynamic named in the order:
//   Reputation raises demand → demand strains the team → understaffing
//   degrades service → degraded service lowers reputation.
//
// **Reputation → demand** lives in arrivals.ts (reputationArrivalMultiplier).
// **Demand → strain → degradation → reputation** is here: per-tick
// pressure and per-transition guest events aggregated as small deltas
// against `state.reputation`.
//
// Signal design (cycle-1 numbers, revisit from playtest):
//
//   * Queue-length strain — a queue longer than QUEUE_STRAIN_THRESHOLD
//     drifts reputation down at QUEUE_STRAIN_RATE per sim-second while
//     it persists. Rationale: from the queue-persistence probe, a
//     visible queue happens only at low social; making it also cost
//     reputation makes "understaffed = compounding decay," which is
//     exactly the loop the order specifies.
//
//   * Team strain — when active guests exceed staff × COVERS_PER_STAFF,
//     reputation drifts at TEAM_STRAIN_RATE. Distinct from queue
//     strain because a full room without a queue can still be
//     understaffed; this is the invisible-strain channel that
//     eventually surfaces as slower turnover / unhappy departures.
//
//   * Give-up-in-queue — a guest who transitions waiting → leaving
//     because their patience ran out (satisfaction drop over 90 s) is
//     the single loudest bad-reputation signal in the model. GIVE_UP_COST
//     applied once per event.
//
//   * Happy / unhappy departure — a guest paying then leaving carries
//     their final satisfaction as a reputation signal. Above
//     HAPPY_THRESHOLD adds HAPPY_GAIN; below UNHAPPY_THRESHOLD subtracts
//     UNHAPPY_COST. Between the thresholds is neutral — a mediocre
//     dinner is not remembered.
//
// All deltas are clamped into [0, 1] by applyReputationDelta.
//
// ORDER 049 §2.1 knowledge-ceiling layer (2026-08-09 Vision Owner
// decision): episteme enablers raise a `reputationCeiling` that the
// live `reputation` drifts toward, and direct writes are allowed to
// briefly overshoot. Techne enablers raise the drift rate; phronesis
// softens amplified downside in scenario resolution (see reducer.ts).
// The chain is: knowledge sets the ceiling, operation moves you
// around inside it. You can't read yourself to a good restaurant.

import { DISTRICTS, REPUTATION } from '../../sim/balance';
import type { EnablerKey, SimulationState } from '../types';

// ORDER 265→266 (Nexus v1 etapp 4) — ryktets golv. Speldesign > Ryktet:
// "Ryktet kan inte gå under 10 av 100." Simuleringen räknar ryktet på
// skalan 0–1, så golvet är 10 / 100 = 0,10. Alla skrivningar går via
// clampReputation; reducern upprätthåller dessutom golvet efter varje
// åtgärd (reducer.ts), så att ett nytt skrivställe inte kan bryta det.
export const REPUTATION_FLOOR = REPUTATION.floor / REPUTATION.scale;
export function clampReputation(v: number): number {
  return Math.max(REPUTATION_FLOOR, Math.min(1, v));
}
import { teamCapacity } from './team';

const TICK_SECONDS = 0.2;

// Queue-strain: reputation loses ~0.005/sec while a queue longer than
// 3 persists. Sustained over the full 10 min of a bad dinner that's
// ~3.0 reputation points — enough to shift the multiplier one band.
//
// ORDER 260 (VO 2026-09-23): sänkt från 0.005 till 0.0001 (50× lägre)
// enligt samma mönster som ORDER 257 sänkte teamStrain. ORDER 260-
// mätningen (`reports/order260/measurements.json` pre-fix) gav
// queueStrain −1,59 i 253-tempot medan happy landade på +0,036 —
// kanalen dominerade och clampade rykte till golvet. Uppmätt tid
// över tröskeln (queue > 3) i 253-tempot: 318 sim-sek. Mål:
// queueStrain-summa ≈ happy-summa. 0,0001 ger 318 × 0,0001 = 0,032
// vilket ligger i samma storleksordning som happy-summan.
export const QUEUE_STRAIN_THRESHOLD = 3;
export const QUEUE_STRAIN_RATE = 0.0001;

// Team-strain: reputation loses ~0.001/sec when active guests exceed
// the team's capacity. Rewired from policies.staffCount × 5 to
// teamCapacity(state.team) at ORDER 043 v3 §10 step 5 — a hired
// lärling or an agency hand now visibly changes the strain threshold
// in the reading, not just the labels.
//
// ORDER 257 (VO 2026-09-22): sänkt från 0.001 till 0.0001 (10× lägre).
// Räknat ur ORDER 256:s mätning: 251-passet ackumulerade −1.060 vid
// gammal rate = 1060 sim-sek över tröskeln × 0.001 → clampade rep till
// noll och gav mätt Δrep = −0.246 (halva signalen förlorad). Ny rate:
// 1060 × 0.0001 = −0.106, samma storleksordning som happy-summan
// (+0.180), så kanalerna balanseras utan clamp. VO explicit: "sänk
// TEAM_STRAIN_RATE så att kanalens totala bidrag per pass blir i samma
// storleksordning som happy, inte tio gånger större". COVERS_PER_MEMBER
// bevaras på 5 per VO ("sänk INTE till 3 — det förstärker felet").
export const TEAM_STRAIN_RATE = 0.0001;

// Per-event costs. Give-up dwarfs unhappy-departure because a walkout
// during service is a much stronger negative signal than a quiet
// dissatisfied guest paying and leaving.
export const GIVE_UP_COST = 0.02;
// ORDER 257 — banden flyttade dit gästerna faktiskt ligger (VO 2026-09-22
// från histogrammet i ORDER 256-mätning). Fördelning:
//   happy    ≥ 0.85 → HAPPY_GAIN
//   neutral    0.65 – 0.85 → ingen signal (mediocre glöms)
//   unhappy  < 0.65 → −UNHAPPY_COST
// ORDER 394 Del 1 (Anders 2026-12-17) — värden flyttades till
// balance.ts REPUTATION.happyGain / unhappyCost och sänktes så en 50-gäst-
// kväll med snittnöjdhet 0,85-0,90 ger ±0,03. Trösklarna oförändrade.
// Operativa signaler (happy/unhappy/queue/team-strain) klampas till
// ±REPUTATION.eveningCap vid service-close; GIVE_UP_COST och incidents
// räknas som allvarliga och går förbi taket.
export const HAPPY_THRESHOLD = 0.85;
export const HAPPY_GAIN = REPUTATION.happyGain;
export const UNHAPPY_THRESHOLD = 0.65;
export const UNHAPPY_COST = REPUTATION.unhappyCost;

// -------- knowledge-ceiling helpers (shared with quality.ts) -------------

// Base reputation ceiling with no knowledge behind the venture.
// Enough to run a competent lunch; below where a "known" restaurant
// lives. Growth above this comes only from ε EPISTEME tallies.
export const REP_CEILING_BASE = 0.55;

// Maximum ceiling contribution from a single fully-tallied enabler
// register (which is bounded [0, 1] by the reducer). Kept small per
// axis so no single knowledge dimension monopolises the ceiling.
const EPISTEME_LIFT_PER_AXIS = 0.10;
const TECHNE_LIFT_PER_AXIS = 0.35;      // multiplier on drift, so a full tally roughly halves the half-life
const PHRONESIS_MAX_SOFTEN = 0.40;      // full tally removes up to 40% of the pressed-amplifier bite

// Ceiling reads across BOTH scientific and cultural episteme — a
// wine list, a hospitality read, or a technique choice all lift what
// the house can be seen as. Weight is symmetric for cycle 1.
export function epistemeCeilingLift(state: SimulationState): number {
  const s = state.enablers.scientific.episteme;
  const c = state.enablers.cultural.episteme;
  return (s + c) * 0.5 * (2 * EPISTEME_LIFT_PER_AXIS);
}

// Per-axis episteme lift used by quality targets (each quality reads
// from ONE dominant axis rather than both).
export function epistemeLiftForAxis(
  state: SimulationState,
  axis: EnablerKey
): number {
  return state.enablers[axis].episteme * EPISTEME_LIFT_PER_AXIS;
}

// Techne modulator on drift rate. Returns a multiplier ≥ 1.0.
// A full-tally techne roughly doubles how fast the reading approaches
// its target — hantverk gör driften snabbare, but never negative or
// past the target.
export function techneDriftMultiplier(
  state: SimulationState,
  axis: EnablerKey
): number {
  return 1 + state.enablers[axis].techne * TECHNE_LIFT_PER_AXIS;
}

// Phronesis softening. Returns a multiplier in [1 - PHRONESIS_MAX_SOFTEN, 1]
// to be applied to a NEGATIVE delta or amplifier-excess. 1.0 = no
// softening (no phronesis tallied); 0.6 = maximum softening (full
// tally). Kept per-axis so a wine-decision debacle reads different
// phronesis than a kitchen-decision debacle.
export function phronesisSoftening(
  state: SimulationState,
  axis: EnablerKey
): number {
  return 1 - state.enablers[axis].phronesis * PHRONESIS_MAX_SOFTEN;
}

// Cross-axis phronesis softening for pressured moments where the
// relevant axis is not obvious (a scenario resolves badly, a wager
// pays out into a below-threshold capital). Averages both enablers.
export function phronesisSofteningGeneral(state: SimulationState): number {
  const avg = (state.enablers.scientific.phronesis + state.enablers.cultural.phronesis) / 2;
  return 1 - avg * PHRONESIS_MAX_SOFTEN;
}

// ORDER 266 (F27) — den nattliga avklingningen (ORDER 049 §2.1,
// NIGHTLY_ENABLER_DECAY = 0,05) är borttagen: kunskap går inte förlorad.


// -------- reputation-ceiling drift ---------------------------------------

// Ceiling drifts toward its computed target more quickly than the
// reputation reading itself — knowledge gains show up sooner as
// "possibility" than as realised reputation.
const REP_CEILING_DRIFT_PER_TICK = 0.003;

// Reputation drifts toward the ceiling passively. Small on its own;
// the direct writes (happy/unhappy departures, strain) remain the
// primary movers. This is background pressure toward "what the house
// could be at the current level of knowledge."
const REP_TO_CEILING_DRIFT_PER_TICK = 0.00025;

export function targetReputationCeiling(state: SimulationState): number {
  const lift = epistemeCeilingLift(state);
  return Math.max(0, Math.min(1, REP_CEILING_BASE + lift));
}

// Called from advanceTick every tick, in every period. The ceiling
// itself tracks the current knowledge state in every period — a
// morning of study visibly lifts what tonight *could* be — but the
// live reputation is only pulled toward the ceiling BETWEEN services
// (morning / afternoon / evening). During lunch and dinner the room
// drives reputation via strain + departure events (tickReputationDrift);
// letting a passive ceiling-drift also act during service would
// smear the operational signal the queue-monotonicity invariant
// depends on.
export function tickReputationCeilingDrift(draft: SimulationState): void {
  // Ceiling → target ceiling (all periods)
  const target = targetReputationCeiling(draft);
  draft.reputationCeiling += (target - draft.reputationCeiling) * REP_CEILING_DRIFT_PER_TICK;
  draft.reputationCeiling = Math.max(0, Math.min(1, draft.reputationCeiling));

  const period = draft.day.period;
  if (period === 'lunch' || period === 'dinner') return;

  // Reputation → ceiling, outside service. Applied only when
  // reputation is below the ceiling — the ceiling doesn't *pull
  // down* an overshoot from a great night. Above-ceiling states get
  // a gentler pull-down (half the up-rate) so overshoots do fade.
  const gap = draft.reputationCeiling - draft.reputation;
  const rate = gap >= 0
    ? REP_TO_CEILING_DRIFT_PER_TICK * techneDriftMultiplier(draft, 'cultural')
    : REP_TO_CEILING_DRIFT_PER_TICK * 0.5;
  const move = gap * rate;
  const before = draft.reputation;
  draft.reputation = clampReputation(draft.reputation + move);
  // ORDER 256 — instrumentera med FAKTISKT delta (efter clamp).
  const actualDelta = draft.reputation - before;
  if (actualDelta !== 0) logRepDelta(draft, 'ceilingDrift', actualDelta);
}

// ORDER 388 C — Prästgatans socialt kapital: kvällens ryktesförändring × 1,5
// åt båda hållen. Multipliceras FÖRE eveningCap (ORDER 395 Del 5). Taket
// gäller fortfarande.
function districtRepFactor(state: SimulationState): number {
  if (state.economy?.businessClass !== 'foodtruck') return 1;
  const spot = state.economy?.truckSpot;
  const cap = (DISTRICTS.capital as Record<string, { effectKey?: string | null; value?: number }>)[spot ?? ''];
  if (cap?.effectKey === 'reputationSpreadK' && typeof cap.value === 'number') return cap.value;
  return 1;
}

export function applyReputationDelta(
  state: SimulationState,
  delta: number
): void {
  const scaled = delta * districtRepFactor(state);
  const next = state.reputation + scaled;
  state.reputation = clampReputation(next);
}

// ORDER 256 — instrumentering. Ackumulator per kanal, ingen logik-ändring.
// Anropas SIDE-BY-SIDE med state.reputation-writes. Om metrics.reputation-
// Breakdown saknas (t.ex. gamla testfixturer) initieras den nollställd.
export type RepSource =
  | 'queueStrain'
  | 'teamStrain'
  | 'giveUp'
  | 'happy'
  | 'unhappy'
  | 'walkout'
  | 'substitute'
  | 'collapse'
  | 'ceilingDrift'
  | 'other';

export function logRepDelta(
  state: SimulationState,
  source: RepSource,
  delta: number
): void {
  if (!state.metrics.reputationBreakdown) {
    state.metrics.reputationBreakdown = {
      queueStrain: 0, teamStrain: 0, giveUp: 0, happy: 0, unhappy: 0,
      walkout: 0, substitute: 0, collapse: 0, ceilingDrift: 0, other: 0
    };
  }
  state.metrics.reputationBreakdown[source] += delta;
  // ORDER 394 Del 1 — operativa signaler (happy/unhappy/queue/team-strain)
  // ackumuleras per kväll. Klampas vid service-close. giveUp/walkout/
  // substitute/collapse/ceilingDrift räknas INTE in (allvarliga eller passiva).
  if (source === 'happy' || source === 'unhappy' || source === 'queueStrain' || source === 'teamStrain') {
    state.day.eveningRepOpDelta = (state.day.eveningRepOpDelta ?? 0) + delta;
  }
}

// ORDER 394 Del 1 (Anders 2026-12-17) — vid service-close: klampa
// kvällens operativa rykte-ändring till ±REPUTATION.eveningCap och
// reverta eventuell excess från state.reputation. Allvarliga händelser
// (give-up, incidents, chef-expectation) har redan passerat utanför
// ackumulatorn och lämnas intakta.
export function reconcileEveningReputationCap(state: SimulationState): void {
  const accumulated = state.day.eveningRepOpDelta ?? 0;
  const cap = REPUTATION.eveningCap;
  if (Math.abs(accumulated) <= cap) return;
  const excess = accumulated - Math.sign(accumulated) * cap;
  state.reputation = clampReputation(state.reputation - excess);
  state.day.eveningRepOpDelta = Math.sign(accumulated) * cap;
}

// Per-tick reputation drift from continuous room state. Runs each tick
// but only during a running service — reputation should not drift while
// the doors are closed (morning / afternoon / evening).
export function tickReputationDrift(state: SimulationState): void {
  const period = state.day.period;
  if (period !== 'lunch' && period !== 'dinner') return;

  let delta = 0;

  const queueLen = state.waitingIds.length;
  let queueDelta = 0;
  if (queueLen > QUEUE_STRAIN_THRESHOLD) {
    queueDelta = -QUEUE_STRAIN_RATE * TICK_SECONDS;
    delta += queueDelta;
  }

  const activeGuests = state.guests.filter(
    (g) =>
      g.state === 'arriving' ||
      g.state === 'waiting' ||
      g.state === 'seated' ||
      g.state === 'ordering' ||
      g.state === 'dining' ||
      g.state === 'paying'
  ).length;
  let teamDelta = 0;
  if (activeGuests > teamCapacity(state.team)) {
    teamDelta = -TEAM_STRAIN_RATE * TICK_SECONDS;
    delta += teamDelta;
  }

  if (delta !== 0) {
    applyReputationDelta(state, delta);
    // ORDER 256 — instrumentera per kanal (SIDE-BY-SIDE, ingen behavior-ändring).
    if (queueDelta !== 0) logRepDelta(state, 'queueStrain', queueDelta);
    if (teamDelta !== 0) logRepDelta(state, 'teamStrain', teamDelta);
  }
}

// Called from service.ts when a guest gives up waiting. One-shot event
// (per guest), so the caller must ensure it fires at the transition
// only — not every tick the guest is in 'leaving' state.
export function reputationEventGiveUp(state: SimulationState): void {
  applyReputationDelta(state, -GIVE_UP_COST);
  logRepDelta(state, 'giveUp', -GIVE_UP_COST);
  // ORDER 115 rev 2 — spåra för uteplats-tröskel kandidat B
  // (serviceomgångar utan missnöjda). Räknare nollställs vid
  // service-close om > 0 (dvs. servicen var INTE clean).
  state.metrics.giveUpsThisService += 1;
}

// Called from service.ts when a paying guest transitions to leaving.
// Reads their final satisfaction and applies the appropriate delta.
export function reputationEventDeparture(
  state: SimulationState,
  satisfaction: number,
  guestId?: string,
  diagnostics?: {
    seatedAtSimTime?: number;
    orderCompleteAtSimTime?: number;
  }
): void {
  if (satisfaction >= HAPPY_THRESHOLD) {
    applyReputationDelta(state, HAPPY_GAIN);
    logRepDelta(state, 'happy', HAPPY_GAIN);
    // ORDER 115 rev 2 — kumulativ räknare för uteplats-kandidat C
    // (kumulativt antal nöjda gäster). Nollställs aldrig — permanent
    // ackumulator för spelets livstid.
    state.metrics.happyDeparturesTotal += 1;
  } else if (satisfaction <= UNHAPPY_THRESHOLD) {
    applyReputationDelta(state, -UNHAPPY_COST);
    logRepDelta(state, 'unhappy', -UNHAPPY_COST);
  }
  // Otherwise: mediocre departure, no signal.

  // ORDER 258 (dev-only) — logga alla departures för mätscriptet så
  // histogram fångar sat vid rätt tidpunkt (paying→leaving) istället
  // för sat vid sista state.guests-snapshot (som missar gäster som
  // prunas mellan sample och mätslut). Reset:as vid OPEN_SERVICE via
  // reducer.ts. Tree-shakas i prod eftersom `import.meta.env.DEV`.
  // ORDER 260 §2 — utökad med per-gäst timing (seated → order-complete)
  // så mätning kan avgöra om straff behövs. Straff-fälten borttagna
  // per VO 2026-09-23 (mekaniken slog aldrig till).
  if (import.meta.env.DEV && typeof globalThis !== 'undefined' && guestId !== undefined) {
    const g = globalThis as unknown as { __nxRepDepartureLog?: Array<{
      guestId: string;
      satisfaction: number;
      simTime: number;
      seatedAtSimTime?: number;
      orderCompleteAtSimTime?: number;
    }> };
    if (!g.__nxRepDepartureLog) g.__nxRepDepartureLog = [];
    g.__nxRepDepartureLog.push({
      guestId,
      satisfaction,
      simTime: state.simTime,
      seatedAtSimTime: diagnostics?.seatedAtSimTime,
      orderCompleteAtSimTime: diagnostics?.orderCompleteAtSimTime
    });
  }
}
