// ORDER 389G §8 (Anders 2026-12-16) — byns walkers i simuleringens tillstånd.
//
// Walker-staten är avsiktligt tidsbaserad, inte väg-baserad: `bornAtMin`,
// `arrivesAtMin`, `eatUntilMin`. Positionen är walker-andelen av vägen,
// linjärt mellan (bornAtMin → arrivesAtMin). Det gör ticket i reducern
// konstant per walker (ingen pointAlong-geometri, ingen routeBetween) och
// undviker walkNetwork helt i sim — walkNetwork laddas lazy av VillageLife
// när scenen ritar. Harnessen (utan scen) rör aldrig walkNetwork.
//
// Omval görs varje TENSION.rumourDelayMin spelminut: walker byter venueId och
// räknar om arrivesAtMin ur en förhandsberäknad vägbibliotek per walker (som
// finns på planen) eller ett rimligt fallback.

import type { SimulationState, Guest } from '../strategic/types';
import { createRng, type Rng } from '../strategic/util/rng';
import { bestVenueForGuestType, PLAYER_VENUE, POOL_TYPES, venuesTonight } from './village';
import { plannedVillage } from './villageLive';
import { routeBetween, routeLength, walkNetwork } from '../strategic/content/villageNetwork';
import { CAMPUS_POINT, truckSpotPlace, venuePlaces, villageSources } from '../strategic/content/villagePlaces';
import { CLOCK, GUEST_TYPES, INCIDENTS, SITTING, TENSION, VILLAGE, ECONOMY } from './balance';
import { clockMinutes } from './clock';
import { makeGuest } from '../strategic/simulation/model';
import { PACE_RANGE as D19_PACE_RANGE, STEP_FREQ_RANGE as D19_STEP_FREQ, partyPace as d19PartyPace, individualStepPhase as d19Phase } from '../strategic/content/d19/walkerRules';

// ORDER 403 (Anders 2026-12-20) — 'resident' (bybo) tillagd: walkers som
// går i byn men inte materialiseras som gäster hos spelaren.
type WalkerKind = 'student' | 'middle' | 'high' | 'social' | 'billionaire' | 'tourist' | 'resident';
type GroupId = 'student' | 'middle' | 'high' | 'tourist' | 'resident' | 'other';

const WALK_M_PER_GAME_MIN = 12;
// ORDER 404 Del 2 (Anders 2026-12-20, D19) — fart och stegfas per walker, med
// D19:s regler. TYPE_PACE är den klassiska default-multiplikatorn (för
// kompatibilitet med fallback); den verkliga farten slumpas per walker nedan
// via d19PaceMultiplier() ur PACE_RANGE. social och billionaire saknar D19-
// motsvarighet och faller tillbaka på de gamla värdena.
const TYPE_PACE: Record<WalkerKind, number> = { student: 1.4, middle: 1.3, high: 1.3, social: 0.95, billionaire: 0.55, tourist: 0.95, resident: 1.15 };
// D19-mappning: sim-WalkerKind → D19 GuestTypeId. social/billionaire finns inte
// i D19; de använder fortfarande TYPE_PACE direkt.
const D19_MAP: Partial<Record<WalkerKind, 'student' | 'medel' | 'hog' | 'turist' | 'bybo'>> = {
  student: 'student', middle: 'medel', high: 'hog', tourist: 'turist', resident: 'bybo'
};
// Hash-baserad slug i [0,1), deterministisk per walker-nyckel.
function keySlug(key: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619) >>> 0;
  return (h % 1024) / 1024;
}
/** Per-walker fart i m/s ur D19 PACE_RANGE. Fallback till TYPE_PACE × WALK_M_PER_GAME_MIN / 60 (m/s). */
export function d19PaceMs(key: string, type: WalkerKind): number {
  const d19 = D19_MAP[type];
  if (d19) {
    const [lo, hi] = D19_PACE_RANGE[d19];
    const s = keySlug(`${key}|pace`);
    return lo + s * (hi - lo);
  }
  // Fallback: TYPE_PACE × WALK_M_PER_GAME_MIN / 60 ≈ m/s
  return TYPE_PACE[type] * WALK_M_PER_GAME_MIN / 60;
}
/** Individuell stegfas ∈ [0,1) per walker — inga två sätter ner foten samtidigt (D19 Takten 2). */
export function d19WalkerPhase(key: string): number {
  return d19Phase(() => keySlug(`${key}|phase`));
}
/** Stegfrekvens 1,7–2,1 steg/s per walker. */
export function d19StepFreq(key: string): number {
  const [lo, hi] = D19_STEP_FREQ;
  const s = keySlug(`${key}|freq`);
  return lo + s * (hi - lo);
}
/** Sällskapets fart = den långsammastes (D19 Takten 3). */
export { d19PartyPace as d19PartyPaceMs };
const PARTY_WEIGHTS: ReadonlyArray<readonly [number, number]> = [[1, 0.08], [2, 0.47], [3, 0.25], [4, 0.2]];

const HOME_RADIUS_M = 260;
const CAMPUS_RADIUS_M = 380;
const NEAREST_HOMES = 6;

const ARRIVE_FROM_MIN = VILLAGE.arriveFromMinute;
const ARRIVE_UNTIL_MIN = VILLAGE.arriveUntilMinute;
const EAT_AT_TRUCK_MIN = 12;

type Vec2 = [number, number];

export interface SimWalkerPlan {
  key: string;
  type: WalkerKind;
  groupId: GroupId;
  n: number;
  venueId: string;
  sourceNodeId: number;
  sourcePoint: Vec2;
  // Fågelväg-avståndet från sourcePoint till venuens dörr — används vid omval
  // för att uppskatta ny ankomsttid utan att röra walkNetwork i sim-ticket.
  straightLineToVenueM: number;
  bornAtMin: number;
  arrivesAtMin: number;
  homeId: string | null;
  byCar: boolean;
}

export interface SimWalker {
  key: string;
  type: WalkerKind;
  groupId: GroupId;
  n: number;
  venueId: string;
  sourceNodeId: number;
  sourcePoint: Vec2;
  bornAtMin: number;
  arrivesAtMin: number;
  pace: number;
  homeId: string | null;
  byCar: boolean;
  lastReconsiderMin: number | null;
  eatUntilMin: number | null;
  materializedGuest: boolean;
  wordAway: boolean;
  homeward: boolean;
  // ORDER 393 Del 1 (Anders 2026-12-17) — unik räkning: en walker som byter
  // flera gånger räknas en gång. leftPlayerOnce sätts när den FÖRSTA gången
  // byter från PLAYER_VENUE till rival; cameToPlayerOnce vid omvänd.
  leftPlayerOnce?: boolean;
  cameToPlayerOnce?: boolean;
}

// PERF-cache: venuesTonight mellan tickarna så vi inte bygger om varje tick.
let _venuesCache: { seed: number; day: number; rep: number; venues: ReturnType<typeof venuesTonight>; byId: Map<string, ReturnType<typeof venuesTonight>[number]> } | null = null;
function getVenuesCached(state: SimulationState): { venues: ReturnType<typeof venuesTonight>; byId: Map<string, ReturnType<typeof venuesTonight>[number]> } {
  const seed = state.seed ?? 0;
  const day = state.day.dayNumber;
  const rep = state.day.reputationAtDayStart ?? state.reputation;
  if (!_venuesCache || _venuesCache.seed !== seed || _venuesCache.day !== day || _venuesCache.rep !== rep) {
    const venues = venuesTonight(state);
    const byId = new Map(venues.map((v) => [v.id, v]));
    _venuesCache = { seed, day, rep, venues, byId };
  }
  return { venues: _venuesCache.venues, byId: _venuesCache.byId };
}

export function planEveningSim(state: SimulationState): SimWalkerPlan[] {
  const { venues } = getVenuesCached(state);
  const rows = plannedVillage(state);
  const rng = createRng(((state.seed ?? 0) * 7919 + state.day.dayNumber * 104729) >>> 0);
  const out: SimWalkerPlan[] = [];
  const g = walkNetwork();
  rows.forEach((row) => {
    if (!row.open) return;
    for (const t of POOL_TYPES) {
      let left = Math.round(row.typeGuests[t]);
      while (left > 0) {
        let x = rng.next();
        let size = PARTY_WEIGHTS[PARTY_WEIGHTS.length - 1][0];
        for (const [k, w] of PARTY_WEIGHTS) { if (x < w) { size = k; break; } x -= w; }
        const n = Math.min(left, size);
        left -= n;
        const door = doorPointOf(row.id, venues);
        const doorNode = doorNodeFor(row.id, venues);
        const s = startNodeFor(t, rng, door);
        const sourcePoint = g.nodes[s.node] as Vec2;
        const route = routeBetween(g, s.node, doorNode);
        const length = route.length >= 2 ? routeLength(route) : Math.hypot(sourcePoint[0] - door[0], sourcePoint[1] - door[1]);
        const straight = Math.hypot(sourcePoint[0] - door[0], sourcePoint[1] - door[1]);
        const travel = length / (WALK_M_PER_GAME_MIN * TYPE_PACE[t as WalkerKind]);
        const at = ARRIVE_FROM_MIN + ((rng.next() + rng.next()) / 2) * (ARRIVE_UNTIL_MIN - ARRIVE_FROM_MIN);
        const bornAt = at - travel;
        out.push({
          key: `${row.id}:${t}:${out.length}`,
          type: t as WalkerKind,
          // ORDER 404 Del 2 (Anders 2026-12-20, D19) — turister och bybor får
          // egna radarfärger; mappa deras WalkerKind till rätt groupId.
          groupId: (t === 'student' || t === 'middle' || t === 'high' ? t : t === 'tourist' ? 'tourist' : 'other') as GroupId,
          n,
          venueId: row.id,
          sourceNodeId: s.node,
          sourcePoint,
          straightLineToVenueM: straight,
          bornAtMin: bornAt,
          arrivesAtMin: at,
          homeId: s.homeId,
          byCar: s.byCar
        });
      }
    }
  });
  const social = state.day.booking?.social;
  if (social && venues[0].open) {
    const src = villageSources();
    const sourcePoint = g.nodes[src.homes[0]] as Vec2;
    const door = doorPointOf(PLAYER_VENUE, venues);
    const doorNode = doorNodeFor(PLAYER_VENUE, venues);
    const route = routeBetween(g, src.homes[0], doorNode);
    const length = route.length >= 2 ? routeLength(route) : Math.hypot(sourcePoint[0] - door[0], sourcePoint[1] - door[1]);
    const straight = Math.hypot(sourcePoint[0] - door[0], sourcePoint[1] - door[1]);
    const travel = length / WALK_M_PER_GAME_MIN;
    const at = 18 * 60 + GUEST_TYPES.arrivesAfterMinutes.social;
    out.push({
      key: 'social',
      type: 'social',
      groupId: 'other',
      n: 1,
      venueId: PLAYER_VENUE,
      sourceNodeId: src.homes[0],
      sourcePoint,
      straightLineToVenueM: straight,
      bornAtMin: at - travel,
      arrivesAtMin: at,
      homeId: null,
      byCar: false
    });
  }

  // ORDER 403 (Anders 2026-12-20) — turister + bybor.
  // Turister: GUEST_TYPES.touristShare.<businessClass> (null → 0 tills Anders ger värde).
  // Bybor: GUEST_TYPES.residentShare.<businessClass>; de materialiseras ALDRIG
  // som gäster (bybo-walkern har venueId = 'resident-walk' som ingen venue
  // matchar — de passerar byn utan att äta). Fart från D19 via d19PaceMs().
  const touristShare = GUEST_TYPES.touristShare[state.economy.businessClass ?? 'default'] ?? GUEST_TYPES.touristShare.default;
  const residentShare = GUEST_TYPES.residentShare.default;
  const cap = ECONOMY.normalWeeklyRevenueSek[state.economy.businessClass ?? 'foodtruck'] / 20; // Grov proxy för kvällens cap
  if (touristShare && touristShare > 0) {
    // Turister: läggs till vid spelaren venue, som gäster.
    const turistCount = Math.round(cap * touristShare);
    for (let i = 0; i < turistCount; i++) {
      const srcInfo = startNodeFor('tourist', rng, doorPointOf(PLAYER_VENUE, venues));
      const sourcePoint = g.nodes[srcInfo.node] as Vec2;
      const at = ARRIVE_FROM_MIN + rng.next() * (ARRIVE_UNTIL_MIN - ARRIVE_FROM_MIN);
      const route = routeBetween(g, srcInfo.node, doorNodeFor(PLAYER_VENUE, venues));
      const length = route.length >= 2 ? routeLength(route) : 100;
      const travel = length / (WALK_M_PER_GAME_MIN * d19PaceMs(`tourist:${i}`, 'tourist') / (WALK_M_PER_GAME_MIN / 60));
      out.push({
        key: `tourist:${i}`,
        type: 'tourist',
        groupId: 'tourist',
        n: 1, venueId: PLAYER_VENUE, sourceNodeId: srcInfo.node, sourcePoint,
        straightLineToVenueM: Math.hypot(sourcePoint[0] - doorPointOf(PLAYER_VENUE, venues)[0], sourcePoint[1] - doorPointOf(PLAYER_VENUE, venues)[1]),
        bornAtMin: at - travel, arrivesAtMin: at, homeId: srcInfo.homeId, byCar: false
      });
    }
  }
  if (residentShare && residentShare > 0) {
    // Bybor: walkers-only, venueId pekar inte på någon riktig venue —
    // reducern materialiserar aldrig dem som sim.guests. De syns i radarn
    // (groupId 'resident', ORDER 404 Del 2) och i scenen (via L.walkers).
    const residentCount = Math.round(cap * residentShare);
    for (let i = 0; i < residentCount; i++) {
      const srcInfo = startNodeFor('resident', rng, doorPointOf(PLAYER_VENUE, venues));
      const sourcePoint = g.nodes[srcInfo.node] as Vec2;
      const at = ARRIVE_FROM_MIN + rng.next() * (ARRIVE_UNTIL_MIN - ARRIVE_FROM_MIN);
      // Bybon går förbi vagnen men stannar inte — travel till "resident-walk" markör.
      const travel = 300 / (d19PaceMs(`resident:${i}`, 'resident') * 60); // 300 m i game-minuter
      out.push({
        key: `resident:${i}`,
        type: 'resident',
        groupId: 'resident',
        n: 1,
        venueId: 'resident-walk', // Flaggvärde — reducern materialiserar inte
        sourceNodeId: srcInfo.node, sourcePoint,
        straightLineToVenueM: 300,
        bornAtMin: at - travel, arrivesAtMin: at, homeId: srcInfo.homeId, byCar: false
      });
    }
  }

  return out.sort((a, b) => a.bornAtMin - b.bornAtMin);
}

function startNodeFor(type: string, rng: Rng, door: Vec2): { node: number; byCar: boolean; homeId: string | null } {
  const src = villageSources();
  if (type === 'student') {
    if (Math.hypot(CAMPUS_POINT[0] - door[0], CAMPUS_POINT[1] - door[1]) < CAMPUS_RADIUS_M) return { node: src.campus, byCar: false, homeId: null };
    return { ...homeNear(door, rng), byCar: false };
  }
  if (type === 'high') return rng.next() < 0.5 ? { node: src.hotel, byCar: false, homeId: null } : { node: src.parking, byCar: true, homeId: null };
  if (type === 'middle' && rng.next() < 0.25) return { node: src.parking, byCar: true, homeId: null };
  return { ...homeNear(door, rng), byCar: false };
}

function homeNear(door: Vec2, rng: Rng): { node: number; homeId: string | null } {
  const src = villageSources();
  const near = src.homeBuildings.filter((h) => Math.hypot(h.centre[0] - door[0], h.centre[1] - door[1]) < HOME_RADIUS_M);
  const pool = near.length > 0 ? near : [...src.homeBuildings].sort((a, b) => Math.hypot(a.centre[0] - door[0], a.centre[1] - door[1]) - Math.hypot(b.centre[0] - door[0], b.centre[1] - door[1])).slice(0, NEAREST_HOMES);
  if (pool.length === 0) return { node: src.homes[Math.floor(rng.next() * src.homes.length)], homeId: null };
  const h = pool[Math.floor(rng.next() * pool.length)];
  return { node: h.node, homeId: h.id };
}

function doorPointOf(venueId: string, venues: ReturnType<typeof venuesTonight>): Vec2 {
  const v = venues.find((x) => x.id === venueId);
  const g = walkNetwork();
  const node = v?.spot ? truckSpotPlace(v.spot).door : (venuePlaces()[venueId] ?? venuePlaces()[PLAYER_VENUE]).door;
  return g.nodes[node] as Vec2;
}

function doorNodeFor(venueId: string, venues: ReturnType<typeof venuesTonight>): number {
  const v = venues.find((x) => x.id === venueId);
  if (v?.spot) return truckSpotPlace(v.spot).door;
  return (venuePlaces()[venueId] ?? venuePlaces()[PLAYER_VENUE]).door;
}

// Walkerns andel av vägen, 0 (precis född) till 1 (framme vid dörren).
// Linjärt mellan bornAtMin och arrivesAtMin.
export function walkerProgress(w: SimWalker, atMin: number): number {
  const span = Math.max(0.01, w.arrivesAtMin - w.bornAtMin);
  return Math.max(0, Math.min(1, (atMin - w.bornAtMin) / span));
}

// Walkerns position i världen. Rendering får läsa vägen deterministiskt ur
// walkNetwork (routeBetween, cached) — sim rör inte walkNetwork i tick-steg.
export function walkerPosition(w: SimWalker, state: SimulationState, atMin: number): Vec2 {
  const progress = walkerProgress(w, atMin);
  const { venues } = getVenuesCached(state);
  const g = walkNetwork();
  const doorNode = doorNodeFor(w.venueId, venues);
  const route = routeBetween(g, w.sourceNodeId, doorNode);
  if (route.length < 2) return w.sourcePoint;
  const total = routeLength(route);
  const target = progress * total;
  let acc = 0;
  for (let i = 1; i < route.length; i++) {
    const seg = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
    if (acc + seg >= target) {
      const t = (target - acc) / Math.max(0.001, seg);
      return [route[i - 1][0] + (route[i][0] - route[i - 1][0]) * t, route[i - 1][1] + (route[i][1] - route[i - 1][1]) * t];
    }
    acc += seg;
  }
  return route[route.length - 1];
}

// Avståndet från walker till spelarens vagn i meter (fågelväg, för radarn).
export function walkerMetresToPlayerDoor(w: SimWalker, state: SimulationState, atMin: number): number {
  const { venues } = getVenuesCached(state);
  const door = doorPointOf(PLAYER_VENUE, venues);
  const pos = walkerPosition(w, state, atMin);
  return Math.hypot(pos[0] - door[0], pos[1] - door[1]);
}

function buildWalker(plan: SimWalkerPlan, _rng: Rng): SimWalker {
  // ORDER 404 Del 2 (Anders 2026-12-20, D19) — fart per walker ur
  // PACE_RANGE[type] via deterministisk hash på nyckeln. Resultatet i
  // m/s omräknas till den klassiska pace-multiplikatorn genom att dividera
  // med WALK_M_PER_GAME_MIN/60 (= 0,2 m/s per multiplicator-steg).
  const ms = d19PaceMs(plan.key, plan.type);
  const pace = ms / (WALK_M_PER_GAME_MIN / 60);
  return {
    key: plan.key,
    type: plan.type,
    groupId: plan.groupId,
    n: plan.n,
    venueId: plan.venueId,
    sourceNodeId: plan.sourceNodeId,
    sourcePoint: plan.sourcePoint,
    bornAtMin: plan.bornAtMin,
    arrivesAtMin: plan.arrivesAtMin,
    pace,
    homeId: plan.homeId,
    byCar: plan.byCar,
    lastReconsiderMin: null,
    eatUntilMin: null,
    materializedGuest: false,
    wordAway: false,
    homeward: false
  };
}

// ORDER 288/389G §8 — reducerns per-tick-steg. Per tick: bara föd nya walkers
// och materialisera gäster vars arrivesAtMin har passerat. Positioner
// uppdateras inte per tick — rendering beräknar dem ur bornAtMin → arrivesAtMin.
export function tickVillageWalkers(draft: SimulationState, _dGameMinutes: number): void {
  if (draft.day.period !== 'dinner') {
    if (draft.day.villageWalkers && draft.day.villageWalkers.length > 0 && draft.day.period !== 'lunch') {
      draft.day = { ...draft.day, villageWalkers: [], villagePlanConsumed: 0 };
    }
    return;
  }

  let plan = draft.day.villagePlan;
  if (!plan || draft.day.villagePlanForDay !== draft.day.dayNumber) {
    plan = planEveningSim(draft);
    draft.day = {
      ...draft.day,
      villagePlan: plan,
      villagePlanForDay: draft.day.dayNumber,
      villagePlanConsumed: 0,
      villageWalkers: []
    };
  }

  const now = clockMinutes(draft);
  const existingWalkers = draft.day.villageWalkers ?? [];
  let nextPlanIdx = draft.day.villagePlanConsumed ?? 0;

  // PERF — kör den tyngre loopen (omval, ankomst-check) bara när spelminuten
  // har rullat framåt. Mellan minuter händer ingenting nytt i sim.
  const lastRan = draft.day.villageWalkersLastRunAtMin ?? -1;
  if (now === lastRan) return;

  // Snabb check: om inga walkers finns och ingen ska spawnas just nu, stäng av.
  if (existingWalkers.length === 0 && (nextPlanIdx >= plan.length || plan[nextPlanIdx].bornAtMin > now)) {
    draft.day = { ...draft.day, villageWalkersLastRunAtMin: now };
    return;
  }

  const walkers: SimWalker[] = existingWalkers.slice();

  // 1) Föd walkers vars tid har kommit.
  let spawnRng: Rng | null = null;
  while (nextPlanIdx < plan.length && plan[nextPlanIdx].bornAtMin <= now) {
    if (!spawnRng) spawnRng = createRng((((draft.seed ?? 0) * 31 + draft.day.dayNumber) * 1009 + Math.floor(now)) >>> 0);
    walkers.push(buildWalker(plan[nextPlanIdx], spawnRng));
    nextPlanIdx++;
  }

  // 2) Omval, ankomst, eat-timer.
  const { byId } = getVenuesCached(draft);
  const admitted: Guest[] = [];
  const arrivedCount: Record<string, number> = {};
  const nextWalkers: SimWalker[] = [];
  let changed = walkers.length !== existingWalkers.length;
  for (const w of walkers) {
    if (w.eatUntilMin !== null) {
      if (now >= w.eatUntilMin) { changed = true; continue; }
      nextWalkers.push(w);
      continue;
    }
    // Omval för gäst-grupperna efter TENSION.rumourDelayMin.
    if (!w.homeward && (w.groupId === 'student' || w.groupId === 'middle' || w.groupId === 'high')) {
      if (w.lastReconsiderMin == null) w.lastReconsiderMin = now - TENSION.rumourDelayMin;
      if (now - w.lastReconsiderMin >= TENSION.rumourDelayMin) {
        w.lastReconsiderMin = now;
        const best = bestVenueForGuestType(draft, w.groupId);
        if (best && best !== w.venueId) {
          const v = byId.get(best);
          if (v) {
            // ORDER 393 Del 1 (Anders 2026-12-17) — räkna när en walker som
            // var planerad för spelaren byter till rival (eller tvärtom).
            // Gör "varje gäst som vill äta slutar i exakt en utgång" synlig.
            if (w.venueId === PLAYER_VENUE && best !== PLAYER_VENUE && !w.leftPlayerOnce) {
              draft.day = { ...draft.day, switchedFromPlayer: (draft.day.switchedFromPlayer ?? 0) + w.n };
              w.leftPlayerOnce = true;
            } else if (w.venueId !== PLAYER_VENUE && best === PLAYER_VENUE && !w.cameToPlayerOnce) {
              draft.day = { ...draft.day, switchedToPlayer: (draft.day.switchedToPlayer ?? 0) + w.n };
              w.cameToPlayerOnce = true;
            }
            // Ny ankomsttid: nuvarande position (uppskattad straight-line) →
            // nya dörren. Approximation: använd straightLineToVenueM × 1.3 (vägen
            // är sällan rakt fram).
            const newVenueDoor = doorPointOf(best, byId.has(best) ? [...byId.values()] : []);
            const remainingToNew = Math.hypot(w.sourcePoint[0] - newVenueDoor[0], w.sourcePoint[1] - newVenueDoor[1]) * 1.3;
            const remainingTravel = remainingToNew / (WALK_M_PER_GAME_MIN * w.pace);
            w.venueId = best;
            w.arrivesAtMin = now + remainingTravel;
          }
        }
      }
    }
    // Ankomst?
    if (now >= w.arrivesAtMin) {
      arrivedCount[w.venueId] = (arrivedCount[w.venueId] ?? 0) + w.n;
      const v = byId.get(w.venueId);
      const isTruck = v?.kind === 'truck' || !!v?.spot;
      if (isTruck && w.venueId === PLAYER_VENUE && !w.materializedGuest) {
        // ORDER 393 Del 3 (Anders 2026-12-17) — tagga gäster som kommit för
        // gästspel så expectation-penalty (GUEST_CHEF.expectationPenaltyFactor)
        // kan ×2 rykt-dropp om de går utan mat eller blir missnöjda.
        const isGuestChefNight = !!draft.economy.guestChefBooking && draft.economy.guestChefBooking.dayNumber === draft.day.dayNumber;
        for (let i = 0; i < w.n; i++) {
          const g = makeGuest(draft.simTime, false, false);
          g.id = w.n > 1 ? `${w.key}-${i}` : w.key;
          if (isGuestChefNight) g.cameForGuestChef = true;
          admitted.push(g);
        }
        w.materializedGuest = true;
        w.eatUntilMin = now + EAT_AT_TRUCK_MIN;
        nextWalkers.push(w);
        changed = true;
        continue;
      }
      if (isTruck) {
        w.eatUntilMin = now + EAT_AT_TRUCK_MIN;
        nextWalkers.push(w);
        changed = true;
        continue;
      }
      changed = true;
      continue;
    }
    nextWalkers.push(w);
  }

  if (changed || nextPlanIdx !== (draft.day.villagePlanConsumed ?? 0) || Object.keys(arrivedCount).length > 0) {
    const newArrived = Object.keys(arrivedCount).length > 0
      ? mergeCounts(draft.day.villageArrived ?? {}, arrivedCount)
      : draft.day.villageArrived;
    draft.day = {
      ...draft.day,
      villageWalkers: nextWalkers,
      villagePlanConsumed: nextPlanIdx,
      villageWalkersLastRunAtMin: now,
      ...(newArrived ? { villageArrived: newArrived } : {})
    };
  } else {
    draft.day = { ...draft.day, villageWalkersLastRunAtMin: now };
  }

  if (admitted.length > 0) {
    if (!draft.day.truckByVillageLife) draft.day = { ...draft.day, truckByVillageLife: true };
    for (const g of admitted) draft.guests.push(g);
    draft.day = { ...draft.day, arrivalsToday: (draft.day.arrivalsToday ?? 0) + admitted.length };
    const cellMin = CLOCK.cellMinutes;
    const startMin = SITTING.serviceStartHour * INCIDENTS.minutesPerHour;
    const cellIdx = Math.max(0, Math.floor((now - startMin) / cellMin));
    const cells = { ...(draft.day.truckCellArrivals ?? {}) };
    cells[cellIdx] = (cells[cellIdx] ?? 0) + admitted.length;
    draft.day = { ...draft.day, truckCellArrivals: cells };
  }
}

function mergeCounts(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  if (Object.keys(b).length === 0) return a;
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + v;
  return out;
}
