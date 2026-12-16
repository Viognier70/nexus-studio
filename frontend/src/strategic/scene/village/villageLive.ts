// ORDER 288 — byns levande läge för HUD:en och etiketterna: hur många som
// har kommit till varje krog i kväll i byn, och vilka sällskap som är på väg
// in till spelarens krog. Skrivs av VillageLife (useFrame, några gånger i
// sekunden) och läses av VillageVenues och nivåraden. Spelarens rad läses ur
// simuleringen (arrivalsToday) där den visas; rivalernas är byns figurer.

export interface OnWayGroup {
  key: string;
  n: number;
  type: string;
  // ORDER 302b — D5:s grupp (village/streetLooks.ts), så att etiketten säger det figuren bär.
  group?: string;
  metres: number;
  x: number;
  z: number;
}

// ORDER 389F.10+13 (Anders 2026-12-16) — radarns prickar är samma personer
// som figurerna i scenen. walkerKey är walker-id i VillageLife, så pricken och
// figuren kan matchas. groupId följer gästgruppen (student/middle/high).
// towardPlayer = true om walker har PLAYER_VENUE som venueId.
export interface RadarDot {
  walkerKey: string;
  x: number;
  z: number;
  groupId: 'student' | 'middle' | 'high' | 'other';
  towardPlayer: boolean;
  metresToPlayer: number;
}

export interface VillageLiveState {
  arrived: Record<string, number>;
  onWay: OnWayGroup[];
  groupsWalking: number;
  // ORDER 297 — hur många som sitter inne på varje krog, och husen vars
  // sällskap är ute i kväll (Designs Byn i kvällsljus: fönster och gloria).
  inside: Record<string, number>;
  outHomes: string[];
  // Sällskap som vände vid vår fulla kö och valde en annan krog.
  turnedAway: number;
  // ORDER 302 — gatans folk just nu: sällskapen per storlek, sidan, pauserna
  // och samlingen vid dörren, och de som vände för ordet på gatan (ORDER 303 C).
  street?: { groups?: Record<string, number>; screen?: string[]; sizes: number[]; left: number; right: number; pausing: number; gathering: number; wordAway: number };
  // ORDER 389F.13 — radarns prickar, en per aktiv walker inom radarHorizonMin.
  radarDots?: RadarDot[];
}

let state: VillageLiveState = { arrived: {}, onWay: [], groupsWalking: 0, inside: {}, outHomes: [], turnedAway: 0, radarDots: [] };

// ORDER 389G follow-up (Anders 2026-12-16) — kön av walker-ankomster till vagnen
// som ännu inte materialiserats som sim.guests. VillageLife push:ar hit när en
// walker kommit fram; reducer.ts dränerar och skapar sim.guests med samma id.
// Flödet: byns gäster (VillageLife-walkers) ↔ sim-gäster delar id (walker.key).
const pendingTruckArrivals: Array<{ id: string; type: 'student' | 'middle' | 'high' | 'other'; n: number }> = [];
export function pushTruckArrival(id: string, type: 'student' | 'middle' | 'high' | 'other', n = 1): void {
  pendingTruckArrivals.push({ id, type, n });
}
export function drainTruckArrivals(): Array<{ id: string; type: 'student' | 'middle' | 'high' | 'other'; n: number }> {
  const out = pendingTruckArrivals.splice(0, pendingTruckArrivals.length);
  return out;
}
const listeners = new Set<() => void>();

export function villageLive(): VillageLiveState {
  return state;
}

export function publishVillageLive(next: VillageLiveState): void {
  state = next;
  if (typeof document !== 'undefined') {
    document.body.dataset.villageOnWay = String(next.onWay.reduce((a, g) => a + g.n, 0));
    document.body.dataset.villageGroups = String(next.groupsWalking);
    document.body.dataset.villageTurnedAway = String(next.turnedAway);
    document.body.dataset.villageOutHomes = String(next.outHomes.length);
    // ORDER 389G follow-up (Anders 2026-12-16) — exponera byns ankomster till
    // spelarens venue så screenshot-skriptet kan vänta på att walkers
    // faktiskt når luckan, inte bara är på väg.
    document.body.dataset.villageArrivedPlayer = String(next.arrived['player'] ?? 0);
    if (next.street) document.body.dataset.villageStreet = JSON.stringify(next.street);
  }
  for (const l of listeners) l();
}

export function subscribeVillageLive(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
