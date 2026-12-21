// ORDER 288 — byn och konkurrensen. Rivalerna (krogarna och vagnarna) och
// det gemensamma gästflödet.
//
// Vision Owner 2026-10-01: "Rivaler som styrs av datorn … De drar gäster från
// samma gemensamma flöde som du." och "bygg rivalerna så att en rival senare
// kan vara en människa (flera spelare i version 2)."
//
// Modellen (logiken ur Designs Byn och gasterna.html, choose()):
//   - Dagens pool (MARKET.basePoolPerDay × kalenderns gästfaktor) delas på
//     gästtyperna (VILLAGE.poolMix).
//   - Varje typ väljer bland krogarna som har öppet i kväll med vikten
//       smak × stjärnvikt × prisvikt
//     där stjärnvikten är bas + per stjärna × stjärnor (inte för studenten)
//     och prisvikten (gränsen / notan)^exponent när notan är över typens
//     gräns i byn (VILLAGE.priceComfortSek).
//   - Spelarens andel är summan över typerna av spelarens vikt mot alla
//     vikter. Den har fortfarande kunskapens tak (marknadens andelstak,
//     sim/economy.ts marketShareCap): spelaren får aldrig mer än taket.
//   - Det spelaren inte tar går till rivalerna efter samma vikter, högst så
//     många som de har platser för (platser × sittningar, vagnarna
//     VILLAGE.truckGuestsPerEvening).
//
// Rivalen som gränssnitt: varje rival har en `control` ('computer' eller
// 'human') och en RivalController som ger kvällens plan (öppet, nota,
// plats) och tar emot kvällens utfall (ryktet). Datorns rival planerar ur
// fröet och veckodagen; en människas rival läser planen hon har satt
// (RivalState.plan, åtgärden SET_RIVAL_PLAN). Marknaden behandlar båda lika.
//
// Allt läses ur fröet och dagen (hashKey), så att byn kan spelas om och
// simuleringens slumpflöde inte flyttas.

import { districtSpec, playerDistrictOf, playerPremisesOf, playerQuality, qualityWeight, PLAYER_DISTRICT, type DistrictId } from './districts';
import { effectiveMenuRows } from './menuRows';
import { refitClosedToday } from './ladderStep';
import { playerCampaignLiftForType } from './economy';
import { BUSINESS_CLASSES, CONSEQUENCES, DISTRICTS, MARKET, PREMISES_MOVE, RUSH, VILLAGE, type Weekday } from './balance';
import { calendarFor } from './calendar';
import { hashKey, signedKey } from '../strategic/util/hash';
import type { SimulationState } from '../strategic/types';

// POOL_TYPES är gäst-pool:en (typer som materialiseras som gäster hos spelaren).
// Behålls på 3 typer (student/middle/high) för att inte bryta API:er överallt.
export type PoolType = 'student' | 'middle' | 'high';
export const POOL_TYPES: readonly PoolType[] = ['student', 'middle', 'high'];
// ORDER 403 (Anders 2026-12-20) — WALKER_TYPES är den större listan som
// villageWalkers.ts använder för att generera walkers. Turister är gäster
// (har PoolType-rad för materialisation om share > 0). Bybor är walkers-only
// (de går i byn men äter inte — flaggat i villageWalkers.ts).
export type WalkerType = PoolType | 'tourist' | 'resident';
export const WALKER_TYPES: readonly WalkerType[] = ['student', 'middle', 'high', 'tourist', 'resident'];
export type RivalId = (typeof VILLAGE.rivals)[number]['id'];
export type TruckSpot = (typeof VILLAGE.truckSpots)[number];
export type RivalControl = 'computer' | 'human';
export const PLAYER_VENUE = 'player';

export type RivalDef = (typeof VILLAGE.rivals)[number];

// Kvällens plan för en rival: öppet, notan per gäst och (vagnarna) platsen.
export interface RivalPlan {
  open: boolean;
  billSek: number;
  spot: TruckSpot | null;
}

// Det som sparas per rival. Ryktet rör sig efter kvällarna; resten av
// rivalen (namn, mat, platser) står i VILLAGE.rivals.
export interface RivalState {
  id: string;
  control: RivalControl;
  reputation: number;
  // En människas plan för kvällen (control 'human'). Datorn läser den inte.
  plan?: RivalPlan | null;
}

export interface VillageState {
  rivals: RivalState[];
}

// En krogs kväll: gäster per typ, intäkten och vad den hade för plats.
export interface VenueEvening {
  id: string;
  open: boolean;
  guests: number;
  revenueSek: number;
  seats: number;
  stars: number;
  // Ryktet när kvällen började (för tidningens "steg mest").
  reputation?: number;
  typeGuests: Record<PoolType, number>;
  // Turisterna från bussen (ingår i guests).
  bus: number;
  spot: TruckSpot | null;
  // ORDER 303 B — kvällens nöjda gäster vid bord (placeringen i byn).
  content?: number;
}

export interface RivalController {
  plan(def: RivalDef, rival: RivalState, ctx: { seed: number; dayNumber: number; weekday: Weekday }): RivalPlan;
  settle(def: RivalDef, rival: RivalState, evening: VenueEvening, ctx: { seed: number; dayNumber: number }): RivalState;
}

function rivalDef(id: string): RivalDef | undefined {
  return VILLAGE.rivals.find((r) => r.id === id);
}

// Fullheten (gäster mot vad krogen kan ta) flyttar ryktet; marknaden dömer
// datorn och människan lika.
function settleReputation(def: RivalDef, rival: RivalState, evening: VenueEvening, ctx: { seed: number; dayNumber: number }): RivalState {
  if (!evening.open) return rival;
  const capacity = capacityOf(def);
  const fullness = capacity > 0 ? evening.guests / capacity : 0;
  const noise = signedKey(ctx.seed, `village|${def.id}|rep|${ctx.dayNumber}`) * VILLAGE.reputationNoise;
  const [lo, hi] = VILLAGE.reputationRange;
  const next = rival.reputation + VILLAGE.reputationStep * (fullness - VILLAGE.reputationTargetFullness) + noise;
  return { ...rival, reputation: Math.max(lo, Math.min(hi, next)) };
}

const computer: RivalController = {
  plan(def, _rival, ctx) {
    const open = def.openDays.includes(ctx.weekday);
    const spread = signedKey(ctx.seed, `village|${def.id}|price|${ctx.dayNumber}`) * VILLAGE.priceSpread;
    const spot = def.kind === 'truck' ? VILLAGE.truckSchedule[ctx.weekday]?.[def.id] ?? null : null;
    return { open, billSek: Math.round(def.billSek * (1 + spread)), spot };
  },
  settle: settleReputation
};

const human: RivalController = {
  plan(def, rival) {
    return rival.plan ?? { open: false, billSek: def.billSek, spot: null };
  },
  settle: settleReputation
};

export const RIVAL_CONTROLLERS: Record<RivalControl, RivalController> = { computer, human };

export function initialVillage(): VillageState {
  return { rivals: VILLAGE.rivals.map((r) => ({ id: r.id, control: 'computer' as const, reputation: r.reputation })) };
}

export function villageOf(state: Pick<SimulationState, 'competition'>): VillageState {
  return state.competition ?? initialVillage();
}

export function starsFor(reputation: number): number {
  const { min, max } = VILLAGE.stars;
  return Math.max(min, Math.min(max, Math.round(min + reputation * (max - min))));
}

function capacityOf(def: RivalDef): number {
  return def.kind === 'truck' ? VILLAGE.truckGuestsPerEvening : Math.round(def.seats * def.turns);
}

// ORDER 332 E — kvarteret: plånboken väger priset, kräsenheten kvaliteten (balance.ts DISTRICTS). Torget har alla
// faktorer 1 och kräsenheten 0, så vikterna där är dagens.
function starWeight(type: PoolType, stars: number, d: DistrictId = PLAYER_DISTRICT): number {
  if (VILLAGE.starWeight.ignoredBy.includes(type)) return 1;
  return VILLAGE.starWeight.base + VILLAGE.starWeight.perStar * districtSpec(d).starK * stars;
}

function priceWeight(type: PoolType, billSek: number, d: DistrictId = PLAYER_DISTRICT): number {
  const s = districtSpec(d);
  const comfort = VILLAGE.priceComfortSek[type] * s.walletComfortK;
  return billSek <= comfort ? 1 : Math.pow(comfort / billSek, VILLAGE.priceExponent * s.walletPriceK);
}

export function venueWeight(type: PoolType, taste: { student: number; middle: number; high: number }, stars: number, billSek: number, d: DistrictId = PLAYER_DISTRICT, quality: number | null = null): number {
  return taste[type] * starWeight(type, stars, d) * priceWeight(type, billSek, d) * (quality === null ? 1 : qualityWeight(d, quality));
}

/** Kvarterets blandning av gäster (Torget: byns, VILLAGE.poolMix). */
export function districtMix(d: DistrictId): Record<PoolType, number> {
  return districtSpec(d).doorMix ?? VILLAGE.poolMix;
}

// Spelarens nota: veckans intäkt per gäst hittills, annars klassens.
export function playerBillSek(state: SimulationState): number {
  // Kvällens rad i byn räknar alla som kom in (sim/economy.ts recordEvening).
  const ev = (state.economy?.weekEvenings ?? []).map((e) => e.village?.[0]).filter((r): r is VenueEvening => !!r);
  const guests = ev.reduce((a, e) => a + e.guests, 0);
  const revenue = ev.reduce((a, e) => a + e.revenueSek, 0);
  return guests > 0 ? revenue / guests : VILLAGE.playerBillSek;
}

// ORDER 396 Del 5 — spelarens nota för en gästgrupp. När vagnen har raden
// `vagnen-studentkorv` aktiv blir studentens nota raden:s `studentBillSek`.
// Övriga gäster läser den vanliga playerBillSek.
export function playerBillSekForType(state: SimulationState, type: PoolType): number {
  const base = playerBillSek(state);
  if (type !== 'student') return base;
  if (state.economy?.businessClass !== 'foodtruck') return base;
  const rows = effectiveMenuRows(state, 'vagnen');
  const student = rows.find((r) => r.id === 'vagnen-studentkorv');
  const override = (student as { studentBillSek?: number } | undefined)?.studentBillSek;
  return typeof override === 'number' ? override : base;
}

export function playerTaste(state: Pick<SimulationState, 'businessClass'>) {
  return VILLAGE.playerTaste[state.businessClass] ?? VILLAGE.playerTaste.default;
}

export interface VenueTonight {
  id: string;
  kind: 'player' | 'restaurant' | 'truck';
  control: RivalControl | null;
  open: boolean;
  billSek: number;
  stars: number;
  reputation: number;
  spot: TruckSpot | null;
  seats: number;
}

// Kvällens krogar: spelarens och rivalernas planer.
// ORDER 315b — foodtruckens plats (ORDRAR_314-316_D7.md: "Det står en foodtruck ledig vid Torget").
export const PLAYER_TRUCK_SPOT = 'torget' as const;

export function venuesTonight(state: SimulationState, dayNumber = state.day.dayNumber): VenueTonight[] {
  const cal = calendarFor(dayNumber);
  const seed = state.seed ?? 0;
  const village = villageOf(state);
  // Ryktet när dagen började: kvällens val står still under servicen.
  const rep = state.day.reputationAtDayStart ?? state.reputation;
  const player: VenueTonight = {
    // ORDER 315b del 2 — stängt under ombyggnaden.
    id: PLAYER_VENUE, kind: 'player', control: null, open: cal.isServiceDay && !!state.economy?.businessClass && !refitClosedToday({ ladder: state.ladder, day: { ...state.day, dayNumber } }),
    billSek: playerBillSek(state), stars: starsFor(rep), reputation: rep,
    // ORDER 315b — spelarens foodtruck står vid Torget varje kväll.
    spot: state.economy?.businessClass === 'foodtruck' ? PLAYER_TRUCK_SPOT : null,
    seats: BUSINESS_CLASSES.list.find((c) => c.id === state.economy?.businessClass)?.seats ?? 0
  };
  const rivals = village.rivals.flatMap((r): VenueTonight[] => {
    const def = rivalDef(r.id);
    if (!def) return [];
    const plan = RIVAL_CONTROLLERS[r.control].plan(def, r, { seed, dayNumber, weekday: cal.weekday });
    return [{
      id: r.id, kind: def.kind, control: r.control, open: cal.isServiceDay && plan.open, billSek: plan.billSek,
      stars: starsFor(r.reputation), reputation: r.reputation, spot: plan.spot, seats: def.seats
    }];
  });
  return [player, ...rivals];
}

function tasteOf(state: SimulationState, v: VenueTonight) {
  return v.kind === 'player' ? playerTaste(state) : rivalDef(v.id)?.taste ?? { student: 0, middle: 0, high: 0 };
}

// ORDER 332 E — kvaliteten som kvarterets gäster läser: spelarens ur rummet eller medaljerna, rivalernas ur nivån.
function qualityOf(state: SimulationState, v: VenueTonight, d: DistrictId): number {
  if (v.kind === 'player') return playerQuality(state, d);
  const level = rivalDef(v.id)?.level;
  return level ? DISTRICTS.rivalQuality[level] : DISTRICTS.qualityRef;
}

// Varje typs vikter över kvällens öppna krogar, med gästerna i kvarteret d.
function weightsByType(state: SimulationState, venues: VenueTonight[], d: DistrictId = PLAYER_DISTRICT): Record<PoolType, number[]> {
  const out = {} as Record<PoolType, number[]>;
  // ORDER 396 Del 5 — studentkorv-rad: boostar spelarens taste.student.
  const rows = state.economy?.businessClass === 'foodtruck' ? effectiveMenuRows(state, 'vagnen') : [];
  const studentRow = rows.find((r) => r.id === 'vagnen-studentkorv') as { studentTasteK?: number } | undefined;
  const studentK = studentRow?.studentTasteK ?? 1;
  for (const t of POOL_TYPES) {
    // ORDER 397 Del 2 — kampanjens lyft för typen t boostar spelarens vikt
    // med (1 + lift). Kanalerna i CAMPAIGNS som når typen summeras.
    const campaignBoost = 1 + playerCampaignLiftForType(state, t);
    out[t] = venues.map((v) => {
      if (!v.open) return 0;
      const effectiveBill = (v.kind === 'player') ? playerBillSekForType(state, t) : v.billSek;
      let taste = tasteOf(state, v);
      if (v.kind === 'player' && t === 'student' && studentK !== 1) {
        taste = { ...taste, student: taste.student * studentK };
      }
      const w = venueWeight(t, taste, v.stars, effectiveBill, d, qualityOf(state, v, d));
      return v.kind === 'player' ? w * campaignBoost : w;
    });
  }
  return out;
}

// ORDER 389F.11 (Anders 2026-12-16) — personerna väljer krog: för en gästtyp
// returnerar vi den krog som har högst vikt (smak × stjärnor × pris × kvalitet
// i kvarteret). Används av VillageLife för "omval på vägen när ryktet eller
// priset ändras" (per rumourDelayMin), och av tester som bevis.
export function bestVenueForGuestType(state: SimulationState, type: PoolType, district: DistrictId = PLAYER_DISTRICT): string | null {
  const venues = venuesTonight(state);
  const w = weightsByType(state, venues, district)[type];
  let best = -1, bestI = -1;
  for (let i = 0; i < w.length; i++) if (venues[i].open && w[i] > best) { best = w[i]; bestI = i; }
  return bestI >= 0 ? venues[bestI].id : null;
}

// Spelarens andel av byns gäster i kväll efter rykte, pris och smak (före
// kunskapens tak).
// ORDER 332 E — gästerna i kvarteret där spelaren står i kväll (vagnens plats, annars Torget).
export function playerChoiceShare(state: SimulationState): number {
  const d = playerDistrictOf(state);
  const venues = venuesTonight(state);
  const w = weightsByType(state, venues, d);
  const mix = districtMix(d);
  let share = 0;
  for (const t of POOL_TYPES) {
    const total = w[t].reduce((a, b) => a + b, 0);
    if (total > 0) share += mix[t] * (w[t][0] / total);
  }
  return share;
}

// ORDER 333 F — vart kvarterets gäster gick i kväll och varför (avsnitt 8 punkt 6: "Campusgästerna valde Kvarnkrogen,
// de frågade efter medaljer"). Samma vikter som playerChoiceShare. Skälet är faktorn där vinnaren ligger längst före
// den den jämförs med: rivalen mot spelaren, eller spelaren mot tvåan när spelaren vann gruppen.
export type ChoiceReason = 'taste' | 'stars' | 'price' | 'quality';
export interface GuestChoiceRow {
  type: PoolType;
  /** Gruppens andel av kvarterets gäster (districtMix). */
  mix: number;
  /** Andelen av gruppen som valde spelaren. */
  playerShare: number;
  /** Krogen som flest i gruppen valde (PLAYER_VENUE om spelaren), och dess andel. */
  topId: string;
  topShare: number;
  /** Den som vinnaren jämförs med (spelaren, eller tvåan när spelaren vann). null om ingen annan var öppen. */
  versusId: string | null;
  reason: ChoiceReason;
  quality: 'whole' | 'medals';
}

export function whereGuestsWent(state: SimulationState): { district: DistrictId; rows: GuestChoiceRow[] } {
  const d = playerDistrictOf(state);
  const venues = venuesTonight(state);
  const mix = districtMix(d);
  const rows: GuestChoiceRow[] = [];
  for (const t of POOL_TYPES) {
    if (mix[t] <= 0) continue;
    const factors = venues.map((v) => v.open ? {
      taste: tasteOf(state, v)[t],
      stars: starWeight(t, v.stars, d),
      price: priceWeight(t, v.billSek, d),
      quality: qualityWeight(d, qualityOf(state, v, d))
    } : null);
    const w = factors.map((f) => (f ? f.taste * f.stars * f.price * f.quality : 0));
    const total = w.reduce((a, b) => a + b, 0);
    if (total <= 0) continue;
    const order = w.map((_, i) => i).sort((a, b) => w[b] - w[a]);
    const top = order[0];
    const versus = top === 0 ? (order.find((i) => i !== 0 && w[i] > 0) ?? null) : 0;
    let reason: ChoiceReason = 'taste';
    if (versus !== null && factors[top] && factors[versus]) {
      const a = factors[top]!, b = factors[versus]!;
      let best = -Infinity;
      for (const k of ['taste', 'stars', 'price', 'quality'] as const) {
        // Kvoten i log: en faktor 0 hos den jämförda räknas som avgörande.
        const r = b[k] <= 0 ? Infinity : a[k] <= 0 ? -Infinity : Math.log(a[k] / b[k]);
        if (r > best) { best = r; reason = k; }
      }
    }
    rows.push({
      type: t, mix: mix[t], playerShare: w[0] / total,
      topId: venues[top].id, topShare: w[top] / total,
      versusId: versus === null ? null : venues[versus].id,
      reason, quality: districtSpec(d).quality
    });
  }
  return { district: d, rows };
}

/** ORDER 342 C (Anders 2026-11-02) — lokalen passar inte. Raden kommer i kvällens resultat (business ResultScreen)
 *  för krogen i en lokal (inte vagnen) när
 *   - rent: veckan före täckte kvällarna inte hyran (economy.rentUncovered, sim/economy.ts settleWeek), på veckans
 *     första kväll i samma lokal;
 *   - streak: kvarterets största gästgrupp valde en annan krog PREMISES_MOVE.misfitStreakEvenings kvällar i rad
 *     (economy.misfitStreak, misfitStreakAfterEvening).
 *  row = kvällens rad för den största gruppen när den gick till en annan krog (gruppen och skälet), annars null.
 *  Förut (ORDER 341) kom raden vid en förlustkväll. */
export interface PremisesMisfit {
  cause: 'rent' | 'streak';
  row: GuestChoiceRow | null;
  evenings: number;
  eveningsSek: number;
  rentSek: number;
}

// Kvällens största gästgrupp när den gick till en annan krog och valde spelaren mindre än misfitShareBelow.
function mainGroupElsewhere(state: SimulationState): GuestChoiceRow | null {
  const { rows } = whereGuestsWent(state);
  if (rows.length === 0) return null;
  const main = rows.reduce((a, b) => (b.mix > a.mix ? b : a));
  return main.topId !== PLAYER_VENUE && main.playerShare < PREMISES_MOVE.misfitShareBelow ? main : null;
}

/** ORDER 342 C — kvällarna i rad: anropas vid stängningen (reducer, collapse). Samma grupp i samma lokal räknas upp. */
export function misfitStreakAfterEvening(state: SimulationState): NonNullable<SimulationState['economy']['misfitStreak']> | null {
  const cls = state.economy?.businessClass;
  if (!cls || cls === 'foodtruck') return null;
  const main = mainGroupElsewhere(state);
  if (!main) return null;
  const premises = playerPremisesOf(state);
  const prev = state.economy.misfitStreak;
  const go = !!prev && prev.type === main.type && prev.premises === premises && prev.dayNumber < state.day.dayNumber;
  return { type: main.type, evenings: go ? prev!.evenings + 1 : 1, dayNumber: state.day.dayNumber, premises };
}

export function premisesMisfit(state: SimulationState): PremisesMisfit | null {
  const cls = state.economy?.businessClass;
  if (!cls || cls === 'foodtruck') return null;
  const today = state.day.dayNumber;
  const tr = state.day.transfer;
  if (!tr || tr.dayNumber !== today) return null;
  const premises = playerPremisesOf(state);
  const week = calendarFor(today).week;
  const rent = state.economy.rentUncovered;
  const firstThisWeek = !(state.economy.eveningResults ?? []).some((r) => r.dayNumber < today && calendarFor(r.dayNumber).week === week);
  if (rent && rent.week === week - 1 && rent.premises === premises && firstThisWeek) {
    return { cause: 'rent', row: mainGroupElsewhere(state), evenings: 0, eveningsSek: rent.eveningsSek, rentSek: rent.rentSek };
  }
  const streak = state.economy.misfitStreak;
  if (streak && streak.dayNumber === today && streak.premises === premises && streak.evenings >= PREMISES_MOVE.misfitStreakEvenings) {
    // ORDER 350E §5 (Anders 2026-12-03, PROVSPEL 2026-11-04 fynd ORDER 342 fråga 1) — raden om
    // lokalen kommer bara när kvällens resultat faller, inte när kvarterets största grupp går
    // till någon annan medan spelaren tjänar bra. Läs dagens result ur eveningResults.
    const todayResult = (state.economy.eveningResults ?? []).find((r) => r.dayNumber === today);
    if (todayResult && todayResult.resultSek < 0) {
      return { cause: 'streak', row: mainGroupElsewhere(state), evenings: streak.evenings, eveningsSek: 0, rentSek: 0 };
    }
  }
  return null;
}

// Kvällens ankomster ur byns pool: alla utom bussens turister.
export function poolArrivals(day: Pick<SimulationState['day'], 'arrivalsToday' | 'touristsToday'>): number {
  return Math.max(0, (day.arrivalsToday ?? 0) - (day.touristsToday ?? 0));
}

export function villagePool(dayNumber: number): number {
  return MARKET.basePoolPerDay * calendarFor(dayNumber).guestFactor;
}

// Bussen i kväll: om den kommer, och vilken krog turisterna väljer (efter
// stjärnorna, bland krogarna med öppet, inte vagnarna). Läses ur fröet.
export interface BusTonight {
  tourists: number;
  venueId: string;
}

export function busTonight(state: SimulationState, dayNumber = state.day.dayNumber): BusTonight | null {
  const cal = calendarFor(dayNumber);
  if (!cal.isServiceDay || !VILLAGE.bus.weekdays.includes(cal.weekday)) return null;
  // Turisterna går till en krog med matsal: spelaren bara i klasserna med
  // rusningar (RUSH.classes), där kön tar emot sällskapen.
  const venues = venuesTonight(state, dayNumber).filter((v) => v.open && v.kind !== 'truck' && (v.kind !== 'player' || RUSH.classes.includes(state.businessClass)));
  if (venues.length === 0) return null;
  const weights = venues.map((v) => Math.pow(v.stars, VILLAGE.bus.starsExponent));
  const total = weights.reduce((a, b) => a + b, 0);
  let x = hashKey(state.seed ?? 0, `village|bus|${dayNumber}`) * total;
  for (let i = 0; i < venues.length; i++) {
    x -= weights[i];
    if (x < 0) return { tourists: VILLAGE.bus.tourists, venueId: venues[i].id };
  }
  return { tourists: VILLAGE.bus.tourists, venueId: venues[venues.length - 1].id };
}

// Kvällens utfall för alla krogar, när servicen stänger. Spelarens rad är
// det som hände i rummet (gäster per typ och intäkten); rivalerna delar
// resten av poolen efter vikterna, högst sin kapacitet, och bussen går
// till den krog den valde.
export function villageEvening(
  state: SimulationState,
  player: { guests: number; revenueSek: number; typeGuests: Partial<Record<string, number>>; tourists?: number; content?: number }
): VenueEvening[] {
  const day = state.day.dayNumber;
  const seed = state.seed ?? 0;
  const venues = venuesTonight(state, day);
  const w = weightsByType(state, venues);
  const pool = villagePool(day);
  const bus = busTonight(state, day);
  const rows: VenueEvening[] = venues.map((v) => ({
    id: v.id, open: v.open, guests: 0, revenueSek: 0, seats: v.seats, stars: v.stars, reputation: v.reputation,
    typeGuests: { student: 0, middle: 0, high: 0 }, bus: 0, spot: v.spot
  }));
  const playerRow = rows[0];
  playerRow.guests = player.guests;
  playerRow.revenueSek = Math.round(player.revenueSek);
  playerRow.content = player.content ?? player.guests;
  // ORDER 307 — våra turister räknas i byns medelgrupp och gourmeterna och
  // affärsfolket i de betalningsstarka.
  const pt = player.typeGuests;
  playerRow.typeGuests.student = pt.student ?? 0;
  playerRow.typeGuests.middle = (pt.middle ?? 0) + (pt.tourist ?? 0);
  playerRow.typeGuests.high = (pt.high ?? 0) + (pt.gourmet ?? 0) + (pt.business ?? 0);
  for (const t of POOL_TYPES) {
    // Bussens turister är inte byns gäster: de dras inte från poolen.
    // ORDER 332 — står vagnen i ett annat kvarter kommer spelarens gäster inte ur torgets pool.
    const fromPool = playerDistrictOf(state) !== PLAYER_DISTRICT ? 0 : playerRow.typeGuests[t] - (t === VILLAGE.bus.type ? player.tourists ?? 0 : 0);
    const rest = Math.max(0, pool * VILLAGE.poolMix[t] - fromPool);
    const rivalTotal = w[t].slice(1).reduce((a, b) => a + b, 0);
    if (rivalTotal <= 0) continue;
    for (let i = 1; i < rows.length; i++) rows[i].typeGuests[t] = (rest * w[t][i]) / rivalTotal;
  }
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const def = rivalDef(r.id);
    if (!def || !r.open) {
      r.typeGuests = { student: 0, middle: 0, high: 0 };
      continue;
    }
    const want = POOL_TYPES.reduce((a, t) => a + r.typeGuests[t], 0);
    const room = capacityOf(def);
    const scale = want > room && want > 0 ? room / want : 1;
    for (const t of POOL_TYPES) r.typeGuests[t] = Math.round(r.typeGuests[t] * scale);
    r.guests = POOL_TYPES.reduce((a, t) => a + r.typeGuests[t], 0);
    if (bus && bus.venueId === r.id) {
      r.bus = bus.tourists;
      r.guests += bus.tourists;
    }
    const spread = signedKey(seed, `village|${r.id}|bill|${day}`) * VILLAGE.billSpread;
    r.revenueSek = Math.round(r.guests * venues[i].billSek * (1 + spread));
    r.content = Math.round(r.guests * rivalContentShare(venues[i].reputation));
  }
  if (bus && bus.venueId === PLAYER_VENUE) playerRow.bus = bus.tourists;
  return rows;
}

// ORDER 303 B — konkurrentens nöjda andel efter ryktet.
export function rivalContentShare(reputation: number): number {
  return Math.max(0, Math.min(1, CONSEQUENCES.rivalContentBase + CONSEQUENCES.rivalContentPerReputation * reputation));
}

// Rivalernas rykte efter kvällen (varje rival efter sin controller).
export function settleVillage(state: SimulationState, evening: VenueEvening[]): VillageState {
  const village = villageOf(state);
  const ctx = { seed: state.seed ?? 0, dayNumber: state.day.dayNumber };
  return {
    rivals: village.rivals.map((r) => {
      const def = rivalDef(r.id);
      const row = evening.find((e) => e.id === r.id);
      return def && row ? RIVAL_CONTROLLERS[r.control].settle(def, r, row, ctx) : r;
    })
  };
}

// Intäkt per stol: intäkten delad på platserna (vagnarna har inga stolar).
export function revenuePerSeat(row: Pick<VenueEvening, 'revenueSek' | 'seats'>): number | null {
  return row.seats > 0 ? row.revenueSek / row.seats : null;
}

export function revenuePerGuest(row: Pick<VenueEvening, 'revenueSek' | 'guests'>): number | null {
  return row.guests > 0 ? row.revenueSek / row.guests : null;
}

// ORDER 288 — tidningens rankning: veckans gäster och intäkt per krog, och
// vem som steg och föll mest i ryktet (första mot sista kvällen).
export interface WeekRank {
  id: string;
  guests: number;
  revenueSek: number;
  reputationChange: number;
}

export function weekRanking(evenings: ReadonlyArray<{ village?: VenueEvening[] }>): WeekRank[] {
  const by = new Map<string, { guests: number; revenueSek: number; first: number | null; last: number | null; open: boolean }>();
  for (const e of evenings) {
    for (const r of e.village ?? []) {
      const cur = by.get(r.id) ?? { guests: 0, revenueSek: 0, first: null, last: null, open: false };
      cur.guests += r.guests;
      cur.revenueSek += r.revenueSek;
      cur.open = cur.open || r.open;
      if (r.reputation !== undefined) {
        if (cur.first === null) cur.first = r.reputation;
        cur.last = r.reputation;
      }
      by.set(r.id, cur);
    }
  }
  return [...by.entries()]
    .filter(([, v]) => v.open)
    .map(([id, v]) => ({ id, guests: v.guests, revenueSek: v.revenueSek, reputationChange: v.first !== null && v.last !== null ? v.last - v.first : 0 }))
    .sort((a, b) => b.guests - a.guests || b.revenueSek - a.revenueSek);
}
