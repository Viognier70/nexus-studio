import { streetWordNow } from '../../sim/streetWord';
import { BUSINESS_CLASSES, CLOCK, GAME_MINUTES_PER_SIM_SECOND, GUEST_FLOOR, INCIDENTS, RISK, SITTING, TASTING, TENSION } from '../../sim/balance';
import { clockMinutes } from '../../sim/clock';
import { hashKey } from '../util/hash';
import { medalRank } from '../knowledge/pavilionVisit';
import type { Rng } from '../util/rng';
import type { DayPeriod, Guest, SimulationState } from '../types';
import { makeGuest, nextPartyId } from './model';
import { economicReadingNormalised } from './cashReading';
import { PRICE_ARRIVAL_MULT, SERVICE_ARRIVAL_MULT } from './economics';
import { currentRhythmMultiplier } from './rhythm';
import { weatherArrivalMultiplier } from './weather';
import { worldFactorArrivalMultiplier } from './worldFactors';
import { valueQuotaArrivalMultiplier } from './valueQuota';
import { computeShareFactor } from './competitors';
import { calendarFor } from '../../sim/calendar';
import { dailyGuestCap } from '../../sim/economy';
import { waveShareTonight } from './rush';
import { poolArrivals } from '../../sim/village';
import { truckFootfall } from '../../sim/truckLife';

// ORDER 111 §3 — food truck-specifika viktningar.
//
// **Konkurrens.** Food trucken konkurrerar med befintliga restauranger.
// Enkel form (per ordertext §3 sista mening): en konstant faktor som drar
// efterfrågan. 0.85 = 15 % lägre bas än restaurangens, motiverar att
// spelaren själv måste dra folk till luckan.
const FOODTRUCK_COMPETITION_MULTIPLIER = 0.85;

// **Väder viktar efterfrågan skarpare.** Restaurangen har halvskyddad
// entré; food trucken är gatuläge. `weatherArrivalMultiplier` returnerar
// redan ett band ~0.55–1.28 för restaurang; för food truck sträcks det
// ut. Regn/snö drar hårdare, klart/varmt lyfter mer. Enkelt: linjär
// justering från 1.0 (multiplikatorn är 1.0 = neutralt) mot ytterlägena.
function foodtruckWeatherAmplify(baseMultiplier: number): number {
  // 1.0 mappar till 1.0 (neutralt förblir neutralt); avvikelser fördubblas.
  return 1 + 2 * (baseMultiplier - 1);
}

// ORDER 043 §6 phenomena constants.
//
// ECONOMIC_ARRIVAL_FLOOR — at economic = 0, arrivals still fire at this
// fraction of the policy-only baseline. Never zero: people still eat,
// even in a weak establishment. Reading: at capital=0 the arrival rate
// is 40% of what it would be at capital=1; the room is visibly quieter
// but not empty.
const ECONOMIC_ARRIVAL_FLOOR = 0.4;

// ECONOMIC_WALKAWAY_CEIL — maximum probability that an arriving guest
// walks to the entrance and turns back (as opposed to entering and
// sitting). Multiplied by (1 − economic) so at capital=1 nobody walks
// away, at capital=0 20% of arrivals refuse entry. Halved from 0.4 at
// the room-flow retune (Vision Owner: "femton per lunch är en ström,
// inte ett undantag") — the previous ceiling flooded lunch with
// vändare at moderate economic. Cycle-1 tuning; revisit from playtest.
const ECONOMIC_WALKAWAY_CEIL = 0.2;

// ORDER 043 v3 §2 period gate. Ambient arrivals only fire during a
// running service; morning / afternoon / evening are closed windows
// (no guests, no queue, no walk-aways). A future order can widen this
// (e.g. a "late-morning stragglers" bonus) but the base rule is: the
// room fills when the doors are open, and only then.
const PERIOD_ARRIVAL_MULTIPLIER: Record<DayPeriod, number> = {
  morning: 0,
  // ORDER 111 §4 — frukost är ett värdshus-pass med egen liten ström
  // (övernattande gäster är redan där, inga ambient-arrivals utifrån).
  // 0 gör breakfast till en stängd period för spawn-vägen; övernattande
  // gäster serveras via värdshusets egen breakfast-hantering.
  breakfast: 0,
  lunch: 0.6,
  afternoon: 0,
  dinner: 1.0,
  evening: 0
};

export function periodArrivalMultiplier(period: DayPeriod): number {
  return PERIOD_ARRIVAL_MULTIPLIER[period];
}

// Base arrival rate in guests per sim-minute, before any of the
// modulators (period gate, service concept, pricing tier, economic
// capital, reputation). Tuned at the ORDER 043 v3 room-flow retune
// from the old 3.2/min baseline: at the previous rate a full 30-min
// dinner service averaged ~5 seated at the peak, well under the
// 16-cover room. 12/min combined with period gates (lunch 0.6, dinner
// 1.0) yields a lunch of ~7 covers and a dinner that reliably fills
// the room, so the queue carries a signal.
const ARRIVAL_BASE_PER_MINUTE = 12;

// ORDER 043 v3 §4 reputation loop — reputation raises demand. Linear
// mapping so a weak reputation still pulls in some guests (the
// restaurant is not empty on day one) and a strong reputation
// amplifies pressure. At the default reputation 0.6 the multiplier is
// 0.98, so day-one arrival pressure closely matches the pre-loop
// tuning — the loop only bites once reputation drifts.
//
//   reputation = 0.0 → 0.6× arrivals (a bad name loses guests)
//   reputation = 0.5 → 0.9× arrivals
//   reputation = 1.0 → 1.4× arrivals (word-of-mouth full house)
const REPUTATION_ARRIVAL_FLOOR = 0.6;
const REPUTATION_ARRIVAL_CEIL = 1.4;

export function reputationArrivalMultiplier(reputation: number): number {
  const clamped = Math.max(0, Math.min(1, reputation));
  return (
    REPUTATION_ARRIVAL_FLOOR +
    (REPUTATION_ARRIVAL_CEIL - REPUTATION_ARRIVAL_FLOOR) * clamped
  );
}

// ORDER 267 (Vision Owner 2026-09-25) — taket på samtidiga gäster
// (ACTIVE_GUEST_CAP = 24) är borttaget. Det begränsade efterfrågan i
// tysthet: när 24 gäster fanns i rummet kom inga nya, och de räknades
// aldrig. Efterfrågan kommer nu från marknaden (dagens pool och
// spelarens andelstak, sim/economy.ts dailyGuestCap), och överskottet
// syns som kö och som gäster som vänder vid dörren (service.ts,
// WAITING_QUEUE_CAP) eller ger upp i kön (balance.ts QUEUE).

// Very small arrival model. Expected guests per sim-minute is derived from
// pricing and service concept, then modulated by the current economic
// capital and reputation so a weak-economy period visibly thins the
// room and a strong-reputation restaurant pulls guests in.
//
// ORDER 043 Addendum A prep gate: while day.doorsOpenAt is set and
// simTime hasn't crossed it, the doors haven't opened yet — no
// arrivals, no queue. The prep event stream carries the reading
// during this window.
// ORDER 292 — rummets dragningskraft (pris, rykte, väder, värdekvot …),
// omkring 1 en vanlig kväll; ankomsterna och rusningens vågor (rush.ts) läser den.
export function arrivalAttraction(state: SimulationState): number {
  // ORDER 043 Addendum A rhythm + ORDER 045 weather. Weather is a
  // reading: warm + still + clear lifts to ~1.28×; cold + windy +
  // drizzle drops to ~0.55×. The reading shows up in the room by
  // shaping how full it gets.
  //
  // ORDER 111 §3 — food truck-specifika modifierare:
  //   * kö-gate: när kön är full slutar nya gäster ställa sig
  //     (behandlas i maybeSpawnGuest via en kapacitetscheck
  //     mot policies.capacity — capacity varierar per verksamhet).
  //   * väder-amplifiering: gatuläget dubblerar väderpåverkan.
  //   * konkurrens: konstant nedjustering för att spegla att food trucken
  //     tävlar med befintliga restauranger.
  const isFoodtruck = state.businessClass === 'foodtrucken';
  const weatherBase = weatherArrivalMultiplier(state.day.weather);
  // ORDER 319c — spelarens vagn: kvällens väder vid vagnen (prognosen på morgonen, sim/truckLife.ts) ger
  // gästflödet direkt (TRUCK_WEATHER.footfall), i stället för byns väder förstärkt.
  const weatherMult = state.economy?.businessClass === 'foodtruck' ? truckFootfall(state) : isFoodtruck ? foodtruckWeatherAmplify(weatherBase) : weatherBase;
  const competitionMult = isFoodtruck ? FOODTRUCK_COMPETITION_MULTIPLIER : 1;
  // ORDER 117 §3.1 — värdekvotens fördröjda multiplikator på ankomster.
  // Läser state.effectiveValueQuota (asymmetriskt smoothad vid service-
  // close) och mappar till [0.7, 1.3]. VO-beslut 2026-08-18: rykte
  // tappas snabbare än det byggs (down 2 dagar, up 3 dagar).
  const valueMult = valueQuotaArrivalMultiplier(state);
  // ORDER 166 §2.2 — shareFactor multiplicerar in bredvid de befintliga
  // faktorerna. Beräknas ur spelarens rykte mot fältets (COMPETITORS)
  // och avgränsas i SHARE_FACTOR_FLOOR..CEIL i competitors.ts.
  // BASE_ARRIVAL_RATE och rykteskurvan rörs inte (§3 explicit).
  const shareMult = computeShareFactor(state.reputation, state.businessClass);
  return (
    SERVICE_ARRIVAL_MULT[state.policies.service] *
    PRICE_ARRIVAL_MULT[state.policies.pricing] *
    economicArrivalMultiplier(state) *
    reputationArrivalMultiplier(state.reputation) *
    weatherMult *
    worldFactorArrivalMultiplier(state.day.worldFactors) *
    currentRhythmMultiplier(state) *
    competitionMult *
    valueMult *
    shareMult *
    // ORDER 303 C — ordet på gatan i kväll (sim/streetWord.ts).
    (1 + streetWordNow(state))
  );
}

export function arrivalProbability(state: SimulationState): number {
  // ORDER 045 opening image — no arrivals during the 10-s opening
  // panel either (doors haven't opened yet).
  if (
    state.day.openingEndsAt !== null &&
    state.simTime < state.day.openingEndsAt
  ) {
    return 0;
  }
  if (
    state.day.doorsOpenAt !== null &&
    state.simTime < state.day.doorsOpenAt
  ) {
    return 0;
  }
  const attraction = arrivalAttraction(state);
  // ORDER 263 — kalenderns gästfaktor: veckodag × högtid × första
  // veckan (speldesign > Tiden, balance.ts WEEK/HOLIDAYS/INTRODUCTION).
  const calendarMult = calendarFor(state.day.dayNumber).guestFactor;
  // ORDER 292 — rusningens vågor tar sin del av kvällens gäster (rush.ts).
  const steady = 1 - waveShareTonight(state);
  // ORDER 267 — med marknadens tak (speldesign > Marknaden) kommer
  // kvällens gäster ur dagens tak, fördelade över minuterna med öppna
  // dörrar och vägda med rummets dragningskraft (pris, rykte, väder,
  // värdekvot …, omkring 1 en vanlig kväll). Tidigare var taket bara
  // en stoppskylt: 12 gäster/min fyllde dagens tak under första halvan
  // av kvällen och sedan kom ingen, så även måndagen fick kö. Taket
  // innehåller redan kalenderns gästfaktor. Utan tak (mekaniktesterna,
  // marketHeadroom.ts) gäller den gamla grundtakten.
  const cap = dailyGuestCap(state);
  const openMinutes = state.day.doorsOpenMinutes;
  const perMinute =
    Number.isFinite(cap) && openMinutes !== undefined && openMinutes > 0
      ? (cap / openMinutes) * attraction * steady
      : ARRIVAL_BASE_PER_MINUTE * periodArrivalMultiplier(state.day.period) * attraction * calendarMult;
  return perMinute / (60 * 5); // 5 Hz tick.
}

// ORDER 050 §3 (2026-08-10) — reads the derived economic [0,1] view
// off state.cash rather than the retired capitals.values.economic
// scalar. The curve shape is unchanged.
export function economicArrivalMultiplier(state: SimulationState): number {
  // ORDER 296c — kassan styr inte gästerna (balance.ts RISK.cashTurnsAwayGuests).
  if (!RISK.cashTurnsAwayGuests) return 1;
  const normalised = economicReadingNormalised(state);
  return ECONOMIC_ARRIVAL_FLOOR + (1 - ECONOMIC_ARRIVAL_FLOOR) * normalised;
}

// ORDER 043 §6 walk-away probability at spawn time. Guest's fate to
// refuse entry is decided when they appear, not on arrival — so the
// same-guest outcome is deterministic (a guest whose reading-at-spawn
// said "walk away" walks away, no re-roll on the way).
export function walkAwayProbability(state: SimulationState): number {
  // ORDER 296c — ingen vänder vid dörren för att kassan är låg.
  if (!RISK.cashTurnsAwayGuests) return 0;
  const normalised = economicReadingNormalised(state);
  return ECONOMIC_WALKAWAY_CEIL * (1 - normalised);
}

// ORDER 187 — spawn-fördelning solo/par/trio. Kalibrerad för att ge
// livfullt sällskaps-mönster utan att fylla rummet för snabbt: majoritet
// solo (arbetslunch, ensamma bar-gäster) med par som andrastörsta
// (typiska middagsgäster, arbetskollegor), trio sällsynt (spontan grupp).
const PARTY_SOLO_P = 0.55;
const PARTY_PAIR_P = 0.35;
// Resterande 0.10 = trio (3 st).

export function maybeSpawnGuest(state: SimulationState, rng: Rng): Guest[] {
  // ORDER 265 — marknadens tak: spelarens andel av dagens gästpool
  // (speldesign > Marknaden, src/sim/economy.ts dailyGuestCap).
  if (poolArrivals(state.day) >= dailyGuestCap(state)) return [];
  // ORDER 111 §3 — kögate för food truck.
  if (state.businessClass === 'foodtrucken') {
    if (state.waitingIds.length >= state.policies.capacity) return [];
  }
  // ORDER 389G follow-up (Anders 2026-12-16) — när VillageLife driver byns
  // walkers in till vagnen är pricken, figuren och sim.guest samma person
  // (389F §9-10). maybeSpawnGuest ska inte spawna parallellt då, bara i rena
  // sim-tester där ingen scen kör.
  if (state.economy.businessClass === 'foodtruck' && state.day.truckByVillageLife) return [];
  // ORDER 389F.1 (Anders 2026-12-16) — kapaciteten per halvtimmesruta vid
  // vagnen. Nya ankomster över servePerCell per cell väntar till nästa cell
  // (det är därför kön växer i rusningen). Startvärde 8; +3 med extra personal.
  if (state.economy.businessClass === 'foodtruck') {
    const cellMin = CLOCK.cellMinutes;
    const startMin = SITTING.serviceStartHour * INCIDENTS.minutesPerHour;
    const now = clockMinutes(state);
    const cellIdx = Math.max(0, Math.floor((now - startMin) / cellMin));
    const cellArrivals = state.day.truckCellArrivals?.[cellIdx] ?? 0;
    const extra = state.day.prepHand ? TENSION.servePerCellExtra : 0;
    if (cellArrivals >= TENSION.servePerCell + extra) return [];
  }
  if (!rng.chance(arrivalProbability(state))) return [];
  // ORDER 187 — walk-away FÖRE party-rullen så existerande tester
  // (fakeRng-fixtures med två tal: arrival + walk-away) behåller sitt
  // beteende. Party-rullar konsumerar rng EFTER walk-away.
  const walkAway = rng.chance(walkAwayProbability(state));
  // Party-storlek. Aktivt endast för ölkrogen i första leveransen:
  // klassens karaktär (sällskap som stannar och pratar över öl) är
  // exakt vad VO 2026-09-07 fyndrapporterade som "en två-top som
  // hamnar på var sin plats är värre än ordningen vi har". Övriga
  // klasser (kvarterskrogen arbetslunch, foodtruck-snabbmat, etc.)
  // fortsätter spawna solo tills egen VO-kalibrering finns — deras
  // sim-integrationstester (order137, m6, day.dinner-queue,
  // reputation, order111) är kalibrerade mot solo-dynamik och skulle
  // brytas av mass-party-utrullning.
  let partySize = 1;
  if (state.businessClass === 'ölkrogen') {
    const isNotSolo = rng.chance(1 - PARTY_SOLO_P);
    const isTrio = isNotSolo && rng.chance(0.10 / (0.10 + PARTY_PAIR_P));
    partySize = isNotSolo ? (isTrio ? 3 : 2) : 1;
  }

  // Ett sällskap får inte blåsa marknadens tak för dagen.
  const marketRoom = Math.max(1, dailyGuestCap(state) - poolArrivals(state.day));
  const effectiveSize = Math.min(partySize, marketRoom);

  const party = effectiveSize > 1
    ? { id: nextPartyId(), size: effectiveSize }
    : undefined;

  const out: Guest[] = [];
  for (let i = 0; i < effectiveSize; i++) {
    out.push(makeGuest(state.simTime, false, walkAway, party));
  }
  return out;
}

// Scenario spawn: independent of the arrival model. Emits `count` guests at a
// steady cadence starting from the trigger tick. Scenario guests never
// walk away — they're the specific arrival the player is responding to.
export function scenarioSpawnStep(state: SimulationState): Guest | null {
  if (state.scenario.spawnedRemaining <= 0) return null;
  if (state.simTime < state.scenario.nextSpawnAt) return null;
  return makeGuest(state.simTime, true, false);
}

// ORDER 298b (Vision Owner 2026-10-03) — golvet och provsmakningen.
// "Lågt rykte ska fortfarande ge färre gäster, men golvet blir 10 sällskap
// per kväll" (balance.ts GUEST_FLOOR), och satsningen "Provsmakning på
// torget" ger fler sällskap samma kväll (balance.ts TASTING).
//
// Båda kommer jämnt fram till GUEST_FLOOR.reachBeforeCloseMinutes före
// stängningen. Golvet fyller bara upp skillnaden mot marknadens takt, så en
// vanlig kväll är oförändrad. Dragningen görs med hashKey och inte med
// servicens rng, så att marknadens gäster kommer som förut.

// Ryktets del av dragningskraften: rykteskurvan gånger andelen mot byns krogar.
export function reputationArrivalFactor(state: SimulationState): number {
  return reputationArrivalMultiplier(state.reputation) * computeShareFactor(state.reputation, state.businessClass);
}

// Kvällens väntade gäster med det här ryktet: dagens tak gånger ryktets del
// av dragningskraften. Taket och ryktet står stilla under dagen, så raden säger
// samma sak på morgonen som under kvällen (vädret och världens faktorer, som
// sätts när dörrarna öppnar, räknas inte: raden handlar om ryktet).
export function expectedMarketGuests(state: SimulationState): number {
  const cap = dailyGuestCap(state);
  if (!Number.isFinite(cap)) return Number.POSITIVE_INFINITY;
  return cap * reputationArrivalFactor(state);
}

// "Lugn kväll: ryktet är ännu lågt i byn" — när ryktet håller nere gästerna:
// ryktet drar ner (dess del av dragningskraften är under
// calmReputationFactorBelow), och kvällen blir tunn (marknaden väntas ge
// färre än calmSeatsShare av rummets platser). En kväll när rummet ändå
// fylls står raden inte, och då lönar sig inte heller provsmakningen.
export function reputationHoldsGuests(state: SimulationState): boolean {
  const cls = state.economy?.businessClass;
  // Söndag är stängt: ingen kväll att vara lugn (och marknaden ger då 0).
  if (!cls || !calendarFor(state.day.dayNumber).isServiceDay) return false;
  const seats = BUSINESS_CLASSES.list.find((c) => c.id === cls)?.seats ?? 0;
  return reputationArrivalFactor(state) < GUEST_FLOOR.calmReputationFactorBelow && expectedMarketGuests(state) < GUEST_FLOOR.calmSeatsShare * seats;
}

// Provsmakningens sällskap i kväll: grunden och ett per medaljsteg i
// Stensöta och Kalastorget.
export function tastingPartiesFor(state: Pick<SimulationState, 'medals'>): number {
  const steps = TASTING.pavilions.reduce((a, p) => a + medalRank(state.medals[p]), 0);
  return TASTING.baseParties + TASTING.partiesPerMedalStep * steps;
}

export function tastingTonight(state: SimulationState): boolean {
  return (state.day.pickedActivityIds ?? []).includes(TASTING.activityId);
}

function pacedMinutesLeft(state: SimulationState): number | null {
  // doorsOpenAt nollställs när dörrarna har öppnat (reducer.ts).
  if (state.day.period !== 'dinner' || !state.day.doorsOpenedThisService) return null;
  if (!Number.isFinite(dailyGuestCap(state))) return null;
  const left = SITTING.serviceEndHour * 60 - GUEST_FLOOR.reachBeforeCloseMinutes - clockMinutes(state);
  return left > 0 ? left : null;
}

// Sannolikheten per tick att ett sällskap kommer i en takt som når `missing`
// sällskap före tiden (spelminuter omräknade till simulerade 5 Hz-tick).
function pacedProbability(missing: number, minutesLeft: number): number {
  return Math.min(1, (missing / Math.max(1, minutesLeft)) * GAME_MINUTES_PER_SIM_SECOND / 5);
}

export function pacedArrivals(state: SimulationState): { floor: Guest[]; tasting: Guest[] } {
  const none = { floor: [] as Guest[], tasting: [] as Guest[] };
  const left = pacedMinutesLeft(state);
  if (left === null) return none;
  const tick = Math.round(state.simTime * 5);
  const seed = state.seed ?? 0;
  const out = { floor: [] as Guest[], tasting: [] as Guest[] };
  const missing = GUEST_FLOOR.partiesPerEvening - (state.day.partiesTonight ?? 0);
  if (missing > 0) {
    const p = Math.max(0, pacedProbability(missing, left) - arrivalProbability(state));
    if (p > 0 && hashKey(seed, `${tick}|floor`) < p) out.floor.push(makeGuest(state.simTime, false, false));
  }
  if (tastingTonight(state)) {
    const due = tastingPartiesFor(state) - (state.day.tastingPartiesTonight ?? 0);
    if (due > 0 && hashKey(seed, `${tick}|tasting`) < pacedProbability(due, left)) out.tasting.push(makeGuest(state.simTime, false, false));
  }
  return out;
}
