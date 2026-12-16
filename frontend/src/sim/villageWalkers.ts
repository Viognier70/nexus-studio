// ORDER 389G §8 (Anders 2026-12-16) — byns walkers i simuleringens tillstånd.
//
// Innan: VillageLife (useFrame) ägde walker-staten och pushade sim.guests via
// pending-buffer + ADMIT_TRUCK_WALKERS. Det bröt Vision kvarteren §5 (sim ska
// kunna köras utan bildskärm) och gjorde harnessen och spelet oberoende av
// varandra: harnessen hade inga walkers alls, föll tillbaka på maybeSpawnGuest.
//
// Nu: walker-staten ligger i `sim.day.villageWalkers`. Reducern (advanceTick)
// kör `tickVillageWalkers` som föder walkers enligt plan, flyttar dem fram mot
// krogen, tillåter omval efter `TENSION.rumourDelayMin`, och när en walker
// kommer fram till spelarens vagn skapas sim.guest direkt med walker.key som
// id. VillageLife blir ren renderare som läser sim-walkers och ritar figurer.
//
// Positionen härleds ur routeNodes + progressM. Routen är en lista med
// nodId:er i walkNetwork och recomputeras deterministiskt via routeBetween
// (Dijkstra, cached). Omval mitt på vägen uppdaterar sourceNodeId till
// nearestNode(nuvarande punkt) och väntor en ny route.

import type { SimulationState, Guest } from '../strategic/types';
import { createRng, type Rng } from '../strategic/util/rng';
import { bestVenueForGuestType, PLAYER_VENUE, POOL_TYPES, venuesTonight } from './village';
import { plannedVillage } from './villageLive';
import { nearestNode, pointAlong, routeBetween, routeLength, walkNetwork } from '../strategic/content/villageNetwork';
import { CAMPUS_POINT, truckSpotPlace, venuePlaces, villageSources } from '../strategic/content/villagePlaces';
import { CLOCK, GUEST_TYPES, INCIDENTS, SITTING, TENSION, VILLAGE } from './balance';
import { clockMinutes } from './clock';
import { makeGuest } from '../strategic/simulation/model';

type WalkerKind = 'student' | 'middle' | 'high' | 'social' | 'billionaire' | 'tourist';
type GroupId = 'student' | 'middle' | 'high' | 'other';

// ORDER 288 — samma hastigheter som VillageLife tidigare (12 m/spelmin, pace per typ).
const WALK_M_PER_GAME_MIN = 12;
const TYPE_PACE: Record<WalkerKind, number> = { student: 1.2, middle: 1, high: 0.9, social: 0.95, billionaire: 0.55, tourist: 0.85 };
const PARTY_WEIGHTS: ReadonlyArray<readonly [number, number]> = [[1, 0.08], [2, 0.47], [3, 0.25], [4, 0.2]];

// ORDER 297 — hemnärhet (samma som VillageLife använde).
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
  bornAtMin: number;
  homeId: string | null;
  byCar: boolean;
}

export interface SimWalker {
  key: string;
  type: WalkerKind;
  groupId: GroupId;
  n: number;
  venueId: string;
  // Deterministisk rutt genom walkNetwork. Cached av routeBetween (Dijkstra).
  routeNodeIds: number[];
  routeLengthM: number;
  progressM: number;
  // Startpunkt: node + världskoord (så renderaren kan rita även innan tick).
  sourceNodeId: number;
  pace: number;
  bornAtMin: number;
  homeId: string | null;
  byCar: boolean;
  // Omval och pauser i spelminuter (deterministisk, driven av reducern).
  lastReconsiderMin: number | null;
  // När walkern har ställt sig vid luckan och "äter" en stund.
  eatUntilMin: number | null;
  // Walker har materialiserats som sim.guest (för trucken) så den inte skapas två gånger.
  materializedGuest: boolean;
  // ORDER 303 C — ordet på gatan: walker vände vid vår dörr till en konkurrent.
  wordAway: boolean;
  // ORDER 297 — hemfärd efter måltiden (visuell).
  homeward: boolean;
}

// ORDER 288 — kvällens plan: tidpunkter när varje sällskap föds från sin
// startpunkt, och vilken krog de siktar mot. Deterministisk på frö + dag.
export function planEveningSim(state: SimulationState): SimWalkerPlan[] {
  const venues = venuesTonight(state);
  const rows = plannedVillage(state);
  const rng = createRng(((state.seed ?? 0) * 7919 + state.day.dayNumber * 104729) >>> 0);
  const out: SimWalkerPlan[] = [];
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
        const s = startNodeFor(t, rng, door);
        const at = ARRIVE_FROM_MIN + ((rng.next() + rng.next()) / 2) * (ARRIVE_UNTIL_MIN - ARRIVE_FROM_MIN);
        out.push({
          key: `${row.id}:${t}:${out.length}`,
          type: t as WalkerKind,
          groupId: (t === 'student' || t === 'middle' || t === 'high' ? t : 'other') as GroupId,
          n,
          venueId: row.id,
          sourceNodeId: s.node,
          bornAtMin: at - estimatedTravelMin(s.node, doorNodeFor(row.id, venues), t as WalkerKind),
          homeId: s.homeId,
          byCar: s.byCar
        });
      }
    }
  });
  // Den sociala gästen (ORDER 288): går till spelarens krog på bokningstiden.
  const social = state.day.booking?.social;
  if (social && venues[0].open) {
    const src = villageSources();
    out.push({
      key: 'social',
      type: 'social',
      groupId: 'other',
      n: 1,
      venueId: PLAYER_VENUE,
      sourceNodeId: src.homes[0],
      bornAtMin: 18 * 60 + GUEST_TYPES.arrivesAfterMinutes.social,
      homeId: null,
      byCar: false
    });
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

function estimatedTravelMin(fromNode: number, toNode: number, type: WalkerKind): number {
  const g = walkNetwork();
  const route = routeBetween(g, fromNode, toNode);
  if (route.length < 2) return 0;
  return routeLength(route) / (WALK_M_PER_GAME_MIN * TYPE_PACE[type]);
}

function buildWalker(plan: SimWalkerPlan, venues: ReturnType<typeof venuesTonight>, rng: Rng): SimWalker | null {
  const g = walkNetwork();
  const doorNode = doorNodeFor(plan.venueId, venues);
  const route = routeBetween(g, plan.sourceNodeId, doorNode);
  if (route.length < 2) return null;
  const length = routeLength(route);
  // Rebuild routeNodeIds from the route geometry — routeBetween returns Vec2[],
  // but for sim-state we keep node ids (small), re-computed as index lookup.
  const nodeIds: number[] = [];
  for (const pt of route) {
    const nid = nearestNode(g, pt[0], pt[1]);
    if (nodeIds.length === 0 || nodeIds[nodeIds.length - 1] !== nid) nodeIds.push(nid);
  }
  const pace = TYPE_PACE[plan.type] * (0.85 + rng.next() * 0.3);
  return {
    key: plan.key,
    type: plan.type,
    groupId: plan.groupId,
    n: plan.n,
    venueId: plan.venueId,
    routeNodeIds: nodeIds,
    routeLengthM: length,
    progressM: 0,
    sourceNodeId: plan.sourceNodeId,
    pace,
    bornAtMin: plan.bornAtMin,
    homeId: plan.homeId,
    byCar: plan.byCar,
    lastReconsiderMin: null,
    eatUntilMin: null,
    materializedGuest: false,
    wordAway: false,
    homeward: false
  };
}

// Hjälpare för renderaren: ger walkerns position i världen (Vec2).
export function walkerPosition(w: SimWalker): Vec2 {
  const g = walkNetwork();
  const pts = w.routeNodeIds.map((nid) => g.nodes[nid]);
  if (pts.length < 2) return pts[0] ?? [0, 0];
  const p = pointAlong(pts, w.progressM);
  return [p.x, p.z];
}

// Hjälpare för radarn/HUD: avstånd kvar till spelarens vagn (i meter).
export function walkerMetresToPlayerDoor(w: SimWalker, state: SimulationState): number {
  const venues = venuesTonight(state);
  const door = doorPointOf(PLAYER_VENUE, venues);
  const pos = walkerPosition(w);
  return Math.hypot(pos[0] - door[0], pos[1] - door[1]);
}

// ORDER 288/389G §8 — reducerns per-tick-steg. Flyttar walkers, föder nya ur
// kvällens plan, kör omval, och materialiserar sim.guests när en walker har
// nått spelarens vagn.
export function tickVillageWalkers(draft: SimulationState, dGameMinutes: number): void {
  if (draft.day.period !== 'dinner') {
    // Rensa walkers vid period-övergång (nästa kväll får en ny plan).
    if (draft.day.villageWalkers && draft.day.villageWalkers.length > 0 && draft.day.period !== 'lunch') {
      draft.day = { ...draft.day, villageWalkers: [], villagePlanConsumed: 0 };
    }
    return;
  }

  // Lazy initiera planen första gången på kvällen.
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
  const walkers: SimWalker[] = draft.day.villageWalkers ? [...draft.day.villageWalkers] : [];
  const spawnRng = createRng((((draft.seed ?? 0) * 31 + draft.day.dayNumber) * 1009 + Math.floor(now)) >>> 0);
  const venues = venuesTonight(draft);

  // 1) Föd walkers vars tid har kommit.
  let nextPlanIdx = draft.day.villagePlanConsumed ?? 0;
  while (nextPlanIdx < plan.length && plan[nextPlanIdx].bornAtMin <= now) {
    const w = buildWalker(plan[nextPlanIdx], venues, spawnRng);
    if (w) walkers.push(w);
    nextPlanIdx++;
  }

  // 2) Omval, flytt och ankomst.
  const admitted: Guest[] = [];
  const arrivedCount: Record<string, number> = {};
  const nextWalkers: SimWalker[] = [];
  for (const w of walkers) {
    // Walker står vid luckan och äter.
    if (w.eatUntilMin !== null) {
      if (now >= w.eatUntilMin) continue; // walker försvinner från scenen (homeward är visuell)
      nextWalkers.push(w);
      continue;
    }
    // Omval mitt på vägen efter rumourDelayMin för de tre gästgrupperna.
    if (!w.homeward && (w.groupId === 'student' || w.groupId === 'middle' || w.groupId === 'high')) {
      if (w.lastReconsiderMin == null) w.lastReconsiderMin = now - TENSION.rumourDelayMin;
      if (now - w.lastReconsiderMin >= TENSION.rumourDelayMin) {
        w.lastReconsiderMin = now;
        const best = bestVenueForGuestType(draft, w.groupId);
        if (best && best !== w.venueId) {
          // Nytt mål — bygg ny rutt från närmaste nod till nya dörren.
          const g = walkNetwork();
          const pos = walkerPosition(w);
          const fromNode = nearestNode(g, pos[0], pos[1]);
          const toNode = doorNodeFor(best, venues);
          const newRoute = routeBetween(g, fromNode, toNode);
          if (newRoute.length >= 2) {
            const nodeIds: number[] = [];
            for (const pt of newRoute) {
              const nid = nearestNode(g, pt[0], pt[1]);
              if (nodeIds.length === 0 || nodeIds[nodeIds.length - 1] !== nid) nodeIds.push(nid);
            }
            w.venueId = best;
            w.routeNodeIds = nodeIds;
            w.routeLengthM = routeLength(newRoute);
            w.progressM = 0;
            w.sourceNodeId = fromNode;
          }
        }
      }
    }
    // Flytta walkern.
    w.progressM = Math.min(w.routeLengthM, w.progressM + dGameMinutes * WALK_M_PER_GAME_MIN * w.pace);

    // Är walkern framme?
    if (w.progressM >= w.routeLengthM) {
      arrivedCount[w.venueId] = (arrivedCount[w.venueId] ?? 0) + w.n;
      const v = venues.find((x) => x.id === w.venueId);
      const isTruck = v?.kind === 'truck' || !!v?.spot;
      if (isTruck && w.venueId === PLAYER_VENUE && !w.materializedGuest) {
        // Materialisera som sim.guest(er) med walker.key som id.
        for (let i = 0; i < w.n; i++) {
          const g = makeGuest(draft.simTime, false, false);
          g.id = w.n > 1 ? `${w.key}-${i}` : w.key;
          admitted.push(g);
        }
        w.materializedGuest = true;
        w.eatUntilMin = now + EAT_AT_TRUCK_MIN;
        nextWalkers.push(w);
        continue;
      }
      if (isTruck) {
        // Rival-vagn: walkern "äter" en stund, sen försvinner.
        w.eatUntilMin = now + EAT_AT_TRUCK_MIN;
        nextWalkers.push(w);
        continue;
      }
      // Restaurang: walker försvinner (räknas som inne på krogen).
      continue;
    }
    nextWalkers.push(w);
  }

  draft.day = {
    ...draft.day,
    villageWalkers: nextWalkers,
    villagePlanConsumed: nextPlanIdx,
    villageArrived: mergeCounts(draft.day.villageArrived ?? {}, arrivedCount)
  };

  // Lägg till admitted gäster i draft.guests (admitToQueue-logiken ligger i reducern,
  // men för foodtruck räcker det att trycka dem rakt in i guests + waitingIds).
  if (admitted.length > 0) {
    if (!draft.day.truckByVillageLife) draft.day = { ...draft.day, truckByVillageLife: true };
    for (const g of admitted) {
      draft.guests.push(g);
    }
    draft.day = {
      ...draft.day,
      arrivalsToday: (draft.day.arrivalsToday ?? 0) + admitted.length
    };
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
