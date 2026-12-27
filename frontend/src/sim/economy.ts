// ORDER 265 (Nexus v1 etapp 3) — ekonomin: golvet, lånet, marknaden,
// nedgradering och klassbyte.
//
// Speldesign > Ekonomin och > Verksamhetsklasserna. Alla tal kommer från
// `balance.ts`; filen får inte innehålla andra talvärden än 0 och 1.
// Kassa och krediter byter aldrig plats: här läses medaljer, aldrig
// krediter, och inget i filen skriver krediter.

import { premisesAreaK, premisesCapK, premisesWageK } from './premisesScale';
import { afterWorkGuestsTonight, districtTonight, isMarketDay, playerDistrictOf, playerPremisesOf, truckRegularsTonight, truckSpotPoolK, type PremisesId, type TruckSpotId } from './districts';
import { truckWeatherOf } from './truckLife';
import { effectiveMenuRows } from './menuRows';
import { ladderWageFactor, starsPossible } from './ladderStep';
import { staffSnapshot } from './staffCondition';
import {
  BUSINESS_CLASSES,
  CAMPAIGNS,
  EVENING_ECONOMY,
  GUEST_CHEF,
  FOODTRUCK,
  DOWNGRADE,
  ECONOMY,
  NEW_START,
  NO_BUSINESS,
  SCENARIO_CASH,
  FLOOR,
  LOAN,
  RISK,
  SHOP,
  STAR,
  REPUTATION,
  MARKET,
  MEDAL_LEVELS,
  PRICE_ATTRACT,
  TEAM_BY_CLASS,
  UPGRADE,
  WAGES,
  WEEK,
  type BusinessClassId,
  type BusinessClassSpec,
  type MedalLevel,
  type MedalRequirement,
  RENT,
  DISTRICTS,
  DOUBLE_OR_NOTHING,
  CONCEPT,
  LADDER,
  PREMISES_MOVE,
  QUALITY_REGULARS,
  SEASON,
  TENSION
} from './balance';
import { calendarFor } from './calendar';
import { findDish } from '../strategic/simulation/m4Catalogue';
import type { GuestType, PavilionKey, SimulationState } from '../strategic/types';
import { applyCashCost, applyCashDelta, postLedger } from '../strategic/simulation/cashReading';
import { answerBookingsFor } from './nextDay';
import { playerChoiceShare, villageEvening, type VenueEvening } from './village';
import { signedKey } from '../strategic/util/hash';
import { teamForClass } from '../strategic/simulation/team';
import { strings } from '../content/strings';
import { incidentById } from './incidentBank';
import type { IncidentRecord } from './incidents';
import { abilityActive } from './shop';

export const ALL_PAVILIONS: readonly PavilionKey[] = [
  'maltidbiblioteket',
  'kalastorget',
  'stensota',
  'metodkoket',
  'gastronomiskateatern'
];

// v1-klassen → simuleringens rum (F20). Vinbaren spelas i vinbarens rum
// (wineBarRoom.ts, 20 platser; ORDER 267 / etapp 5, scene/BrewpubScene.tsx
// WineBarScene); restaurang och nattklubb har ännu inget eget rum och
// spelas i kvarterskrogen (etapp 7 och 10).
export const V1_CLASS_TO_ROOM: Record<BusinessClassId, SimulationState['businessClass']> = {
  vinbar: 'vinbaren',
  foodtruck: 'foodtrucken',
  restaurang: 'kvarterskrogen',
  olkrog: 'ölkrogen',
  gastgiveri: 'gästgiveriet',
  nattklubb: 'kvarterskrogen'
};

export interface LoanState {
  originalSek: number;
  principalSek: number;
  weeksLeft: number;
  // ORDER 296 — omförhandlat lån: räntan gånger den här faktorn.
  rateFactor?: number;
  // ORDER 341 B — bistrons ombyggnad: den del av lånet som betalas av över LADDER.refitPaybackWeeks (längre än
  // säsongen), med räntan över samma tid. Ingår i originalSek och principalSek. Saknas: 0.
  longOriginalSek?: number;
  longPrincipalSek?: number;
  longWeeksLeft?: number;
}

// ORDER 296 — risken (balance.ts RISK): veckomålet, omförhandlingen och
// stängningen.
export interface RiskState {
  missedInRow: number;
  belowZeroInRow: number;
  renegotiated: boolean;
  closedWeek: number | null;
  // ORDER 311 — varför krogen stängde: tre bokslut under noll i rad, eller
  // kassan under noll i säsongens sista bokslut (konkurs).
  closedReason?: 'inRow' | 'seasonEnd';
}

// ORDER 267 — en kväll i veckan, för söndagstidningen (sim/newspaper.ts).
export interface EveningRecord {
  dayNumber: number;
  revenueSek: number;
  reputationDelta: number;
  // Gäster som kom (dagens ankomster) mot dagens tak på marknaden.
  guests: number;
  marketCap: number;
  gaveUp: number;
  // ORDER 287a — gästerna och intäkten per typ, gästen med socialt kapital
  // och miljardären (i byn, hos oss, och om han bjöd salen).
  typeGuests?: Partial<Record<GuestType, number>>;
  typeRevenue?: Partial<Record<GuestType, number>>;
  social?: { nameIndex: number; outcome: 'good' | 'bad' | 'neutral' | null } | null;
  // ours: han åt och betalade hos spelaren; came: han kom (och kan ha gått utan bord).
  billionaire?: { inTown: boolean; ours: boolean; came?: boolean; treated: boolean; glasses: number; billSek: number };
  // ORDER 288 — kvällen i byn: alla krogars gäster och intäkt (spelarens
  // rad först, id 'player'), för jämförelsen efter kvällen och tidningen.
  village?: VenueEvening[];
  // ORDER 296c — kvällens raketer (inte egna eller följder) och de som klarades,
  // till stjärnans serviceomdöme.
  rockets?: { fired: number; cleared: number; steps?: number; stepsRight?: number };
  // ORDER 303 E — personalen när kvällen stängde: orken och trivseln (medel,
  // 0–1) och kvällens dricks, som gick till personalen.
  staff?: { stamina: number; wellbeing: number; tipsSek: number };
}

// Kvällen till veckans lista när servicen stänger, både vid vanlig
// stängning (reducer.ts) och när den faller ihop (collapse.ts). `before`
// bär servicens startvärden (day.revenueAtServiceStart m.fl.), `after`
// kvällens utfall.

// ORDER 296e — kvällens planerade raketer till stjärnans räkning: avfyrade,
// klarade, och stegen (de klarade raketernas alla steg, och för en raket som
// föll de steg som var rätt före felet).
// ORDER 305b — en raket där spelaren stannade har `step` klarade steg och
// inget fel; den räknas som klarad när spelaren stannade efter minst
// DOUBLE_OR_NOTHING.stopCountsAsClearedFrom steg (efter steg 2, inte 1).
export function rocketTally(all: IncidentRecord[], cls: BusinessClassId | null): { fired: number; cleared: number; steps: number; stepsRight: number } {
  const log = all.filter((r) => (r.kind ?? 'planned') === 'planned');
  const stepsOf = (r: IncidentRecord) => incidentById(cls, r.id)?.steps.length ?? 1;
  const stepsRight = log.reduce((a, r) => a + (r.quality === 'best' ? stepsOf(r) : r.step ?? 0), 0);
  const steps = log.reduce((a, r) => a + (r.quality === 'best' ? stepsOf(r) : (r.step ?? 0) + (r.quality === 'stopped' ? 0 : 1)), 0);
  const cleared = log.filter((r) => r.quality === 'best' || (r.quality === 'stopped' && (r.step ?? 0) >= DOUBLE_OR_NOTHING.stopCountsAsClearedFrom)).length;
  return { fired: log.length, cleared, steps, stepsRight };
}

export function recordEvening(before: SimulationState, after: SimulationState): EconomyState {
  const d = before.day;
  const record: EveningRecord = {
    dayNumber: d.dayNumber,
    revenueSek: Math.round(after.revenue - (d.revenueAtServiceStart ?? after.revenue)),
    reputationDelta: after.reputation - (d.reputationAtServiceStart ?? before.reputation),
    // ORDER 298 — kvällens gäster är de som satt vid ett bord (inte de som
    // vände vid dörren eller i kön).
    guests: after.day.seatedTonight ?? d.seatedTonight ?? 0,
    marketCap: dailyGuestCap(before),
    gaveUp: before.metrics.giveUpsThisService,
    typeGuests: { ...(d.guestTypeArrivals ?? {}) },
    typeRevenue: { ...(d.guestTypeRevenue ?? {}) },
    social: d.booking?.social ? { nameIndex: d.booking.social.nameIndex, outcome: (after.day.socialGuest ?? d.socialGuest)?.outcome ?? null } : null,
    rockets: rocketTally((after.incidents?.log ?? []), after.economy.businessClass),
    staff: { ...staffSnapshot(after), tipsSek: Math.round(after.day.tipsSek ?? d.tipsSek ?? 0) },
    billionaire: {
      inTown: d.booking?.billionaireInTown ?? false,
      ours: (d.billionaireVisit?.billSek ?? 0) > 0,
      came: !!d.billionaireVisit,
      treated: d.billionaireVisit?.treated ?? false,
      glasses: d.billionaireVisit?.glasses ?? 0,
      billSek: Math.round(d.billionaireVisit?.billSek ?? 0)
    }
  };
  // ORDER 288/298 — i byn räknas spelarens gäster som de som satt vid ett
  // bord, också gästerna som ett rätt svar släppte in.
  record.village = villageEvening(before, { guests: record.guests, revenueSek: record.revenueSek, typeGuests: record.typeGuests ?? {}, tourists: d.touristsToday ?? 0, content: after.day.contentTonight ?? d.contentTonight ?? 0 });
  // ORDER 350B B2 — stamgästerna följer kvaliteten. Ryktets ändring i kväll avgör: en god kväll
  // höjer regularsAdj med 1 (max adjMax), en dålig kväll sänker den med 1 (lägst -adjMax).
  const prevAdj = after.economy.regularsAdj ?? 0;
  const deltaAdj = record.reputationDelta > QUALITY_REGULARS.goodReputationDelta ? 1 : record.reputationDelta < QUALITY_REGULARS.badReputationDelta ? -1 : 0;
  const nextAdj = Math.max(-QUALITY_REGULARS.adjMax, Math.min(QUALITY_REGULARS.adjMax, prevAdj + deltaAdj));
  return { ...after.economy, weekEvenings: [...(after.economy.weekEvenings ?? []), record], regularsAdj: nextAdj };
}

// ORDER 303 E — veckans sociala hållbarhet ur kvällarnas personalrad.
function weekSocial(evenings: EveningRecord[]): { tipsSek: number; stamina: number; wellbeing: number } | undefined {
  const rows = evenings.map((x) => x.staff).filter((x): x is NonNullable<EveningRecord['staff']> => !!x);
  if (rows.length === 0) return undefined;
  return {
    tipsSek: rows.reduce((a, r) => a + r.tipsSek, 0),
    stamina: rows.reduce((a, r) => a + r.stamina, 0) / rows.length,
    wellbeing: rows.reduce((a, r) => a + r.wellbeing, 0) / rows.length
  };
}

export interface SettlementRecord {
  week: number;
  // ORDER 267 — veckans kvällar, för söndagstidningen.
  evenings?: EveningRecord[];
  revenueSek: number;
  floorSek: number;
  topUpSek: number;
  amortisationSek: number;
  // ORDER 280 — veckohyran och veckans löner (lönerna dras per servicedag,
  // här summerade för avräkningen och tidningen).
  rentSek?: number;
  wagesSek?: number;
  // ORDER 291 — veckans kurser, redovisade som investering.
  coursesSek?: number;
  // ORDER 296 — bankens veckomål, och vad avräkningen ledde till.
  targetSek?: number;
  targetHit?: boolean;
  renegotiatedNow?: boolean;
  closedNow?: boolean;
  cashAfterSek?: number;
  // ORDER 296c — stjärnan vid avräkningen (söndagstidningen).
  star?: { earnedNow: boolean; lostNow: boolean; held: boolean; judgement: number; stepShare?: number; rockets?: number; reputation: number; weeksQualified: number };
  // ORDER 303 E — veckans sociala hållbarhet: personalens dricks, ork och trivsel (medel över kvällarna).
  social?: { tipsSek: number; stamina: number; wellbeing: number };
  downgradedFrom: BusinessClassId | null;
  downgradedTo: BusinessClassId | null;
}

export interface EconomyState {
  businessClass: BusinessClassId | null;
  loan: LoanState | null;
  // ORDER 411c Punkt 4 (Anders 2026-12-27, väg A) — gamla skulden följer med
  // vid konkurs (RESTART_SEASON). Betalas av som förut, omstartslånet läggs
  // ovanpå. Hyttebanken visar "Kvar på det gamla lånet: X kr" ur det här
  // fältet. Dagliga räntan på carriedDebt adderas till dailyInterestSek.
  carriedDebt?: {
    originalSek: number;
    principalSek: number;
    weeksLeft: number;
    atBankruptcyAt: string;
  };
  // state.revenue när veckan började (efter förra avräkningen).
  weekRevenueStartSek: number;
  // ORDER 350I — kassan vid veckans start, för söndagstidningens portföljvärdering (förändring sedan i måndags).
  weekStartCashSek?: number;
  // ORDER 267 — kvällarna sedan förra avräkningen (söndagstidningen).
  weekEvenings?: EveningRecord[];
  // ORDER 290 — kvällarnas resultat över veckorna, till prognosen
  // (strategic/simulation/eveningEconomy.ts forecastWeeks).
  // ORDER 390 k5 §5 (Anders 2026-12-16) — utökad med köksprocent, kort datum
  // och gårdagens bröd så historiken (D16 bild 08) kan visa dem per kväll.
  // Alla nya fält är valfria för bakåtkompatibilitet med gamla saves.
  eveningResults?: {
    dayNumber: number;
    resultSek: number;
    revenueSek?: number;
    wasteFeeSek?: number;
    kitchenPercent?: number;
    shortDatePurchasedPortions?: number;
    shortDateSoldPortions?: number;
    shortDateWastedPortions?: number;
    staleBreadServed?: number;
    // ORDER 392 del 1 — kvällens svinnandel (kr slängt / kr förbrukat+slängt).
    wasteShare?: number;
    // ORDER 391 Del 4 (D17b bild 04) — satsningen som gjordes den kvällen
    // (aktivitet eller gästspel) och ungefärlig merintäkt vs utan satsning.
    // Används av Historiken för etiketten under stapeln.
    activityId?: string;
    activityName?: string;
    activityPaidSek?: number;
    // ORDER 394 Del 5 (D17b bild 02-03) — gästspels-artikeln skrivs
    // kvällar då booking.dayNumber === dayNumber. headline + rating
    // (+/− 1..3 stjärnor) + rating-rad som Dagbladet läser.
    guestChefArticle?: {
      chefName: string;
      dish: string;
      success: boolean;
      ratingStars: number;       // 1-5
      reputationDelta: number;   // points på skala 1-100, visas som ±N
    };
  }[];
  // ORDER 391 beslut 2 (Anders 2026-12-16) — per-kväll-historik för
  // "samma dag förra veckan"-raden i förberedelsen. Ersätter prognosen
  // (BESLUT_SPELET_VARNAR_INTE): spelet visar fakta, inte en uppskattning.
  eveningHistory?: { dayNumber: number; weekday: string; demanded: number; served: number; walked: number }[];
  // ORDER 392 del 1 (Anders 2026-12-17) — glidande fönster av svinnandel per
  // servicekväll (inköpsvärde slängt / inköpsvärde förbrukat + slängt, i kr).
  // ECOLOGICAL.wasteShareWindowEvenings = 6 = fönstrets max-längd. Används av
  // reducern för att räkna glidande snitt och flytta ekologiska poäng mot
  // målnivån (ECOLOGICAL.approachRate).
  recentWasteShares?: number[];
  consecutiveNegativeDayEnds: number;
  downgradePending: boolean;
  lastSettlement: SettlementRecord | null;
  // ORDER 403 Del 1C (Anders 2026-12-20) — verksamhetens värde cachas efter
  // varje service. UI läser från detta fält i stället för att räkna om.
  // Fältet sätts av reducern i CLOSE_SERVICE; null innan första kvällen.
  // Typen anges som unknown så vi slipper cirkulär import mot economy/businessValue.
  lastBusinessValue?: unknown;
  // Senaste dagsavslutets varning, för kvällsberättelsen.
  warning: 'first' | 'second' | 'downgrade' | null;
  // ORDER 268 — sedan när spelaren står utan verksamhet och hur många
  // prov hon gjort sedan dess (banken lånar ut igen efter en hel vecka
  // med minst ett prov). Saknas i äldre sparfiler: då gäller inget krav.
  withoutBusiness?: { sinceDay: number; examsTaken: number } | null;
  // ORDER 268 — scenariernas kassa sedan veckoavräkningen (taket ±20 %).
  weekScenarioCashSek?: number;
  // ORDER 280 — veckans löner sedan förra avräkningen.
  weekWagesSek?: number;
  weekCoursesSek?: number;
  // ORDER 391B (Anders 2026-12-17) — marknadsförings-rulle: senaste N
  // kvällarnas spenderade belopp per kanal. Effekten under en kväll är summan
  // av de dagar som fortfarande är inom CAMPAIGNS.channels[kanal].verkansKvallar
  // (inklusive morgonens dag).
  campaignRoll?: { dayNumber: number; channel: 'posters' | 'shortVideo' | 'imageFeed' | 'dagbladet'; amountSek: number }[];
  // ORDER 391D (Anders 2026-12-17) — bokat gästspel. En åt gången.
  guestChefBooking?: {
    kind: 'campus' | 'star';
    chefName: string;
    dayNumber: number;
    bookedOnDay: number;
    feeSek: number;
  } | null;
  // ORDER 394 Del 5 beslut 3 (Anders 2026-12-16) — stamgästkortet är ett
  // stående beslut som gäller tills det sägs upp. Är ingen kvällsaktivitet.
  // Effektvärden (lägre marginal, fler trofasta) saknas ännu i spec; sätts
  // null + flaggas i rapporten tills Anders/D17 anger dem.
  loyaltyCardActive?: boolean;
  loyaltyCardSinceDay?: number | null;
  // ORDER 388 A §2/§4 — genvägen: spelaren startade utan medalj. När första
  // medaljen kommer erbjuder banken mellanskillnaden mot kunskapsvägen.
  // shortcutTopUpTaken sätts när spelaren accepterat erbjudandet (en gång).
  tookShortcut?: boolean;
  shortcutTopUpTaken?: boolean;
  // ORDER 401 Del 2 §5 (Anders 2026-12-18 16:14) — Hyttebankens Tillbaka-flik.
  // Vid varje besök på banken sparas den nuvarande summan och antal rapporter.
  // Nästa besök kan diffas (D18 bild 09): "Förra besöket · 11 juni 25 000 kr"
  // vs "I dag · 18 juni 32 000 kr" (+7 000 kr, ny rapport från Stensöta).
  bankLastOffer?: {
    visitDay: number;         // dayNumber när banken besöktes
    loanSek: number;          // summan banken erbjöd (foodtruckLoanSek utifrån medaljer + prov)
    medalCount: number;       // antal medaljer då
    reportsCount: number;     // samma som medalCount: en medalj = en rapport
    reportedPavilions: string[];  // vilka examinatorer har rapporterat (pavilion-id)
  };
  // ORDER 396 Del 4 (Anders 2026-12-18) — spelaren har läst GenvagsSida
  // (D14c bild 01) och klickat "Ta genvägen ändå". WheelGate väntar på
  // flaggan för genvägs-spelare (tookShortcut === true).
  genvagAcknowledged?: boolean;
  // ORDER 388 C — Campus-kvarterets kapital: kväll på campus med ≥ 70 %
  // nöjda gäster ger en portfoliopost "Visade kunskap inför kunniga gäster",
  // högst en per vecka. Loggen är dayNumbers när evidens-raden tjänades in.
  campusEvidenceLog?: number[];
  // ORDER 296 — risken. Saknas i äldre sparfiler: då har inget hänt än.
  risk?: RiskState;
  // ORDER 332 G — platsen spelarens foodtruck står på (sim/districts.ts). Saknas: Torget.
  truckSpot?: TruckSpotId;
  // ORDER 333 D — lokalen spelarens krog står i (sim/districts.ts PREMISES), vald när vinbaren tas över. Saknas: Torget.
  premises?: PremisesId;
  // ORDER 334 B — kvällarna vagnen stått på varje plats (räknas när dörrarna öppnar, sim/truckSpot.ts), och dagen den
  // senast räknades. Stamgästerna på Magasinsgatan blir fler med dem (sim/districts.ts truckRegularsTonight).
  truckNights?: Partial<Record<TruckSpotId, number>>;
  truckNightDay?: number;
  // ORDER 336 C — stamgästerna från Magasinsgatan som följde med till vinbaren och kommer varje kväll.
  followingRegulars?: number;
  // ORDER 350B B2 (Anders 2026-12-03) — stamgästerna följer kvaliteten. Efter varje kväll avgör
  // reputationDelta (ryktet upp eller ner den kvällen) om adj höjs eller sänks med 1 (clamp ±max).
  // Adj adderas i truckRegularsTonight (vid Magasinsgatan) och i restaurangens followingRegulars-
  // räkning. Saknas i äldre sparfiler: då är den 0. Ryktet är en bra proxy för kvällens kvalitet.
  regularsAdj?: number;
  // ORDER 350C2 (Anders 2026-12-03) — spelarens valda menyrader per verksamhet (balance.ts
  // MENU_ROWS). Tomt/undefined = auto (de öppnade raderna upp till slot-gränsen). Spelaren
  // väljer i morgonen; UI följdorder.
  menuRows?: { vagnen?: string[]; vinbaren?: string[] };
  // ORDER 360E §3 (Anders 2026-12-07) — foodtruckens kök (balance.ts TRUCK_CUISINES.id).
  // Sätts när foodtrucken öppnas (sim/ladder.ts openFoodtruck) av lyckohjulet; i v1 alltid
  // defaultCuisineId. Saknas i äldre sparfiler: då läses defaultCuisineId.
  foodtruckCuisine?: import('./balance').TruckCuisineId;
  // ORDER 360F2 §6 (Anders 2026-12-07) — spelarens egna priser per rätt (dishId → priceSek).
  // Clamp:as till DISHES[].suggestedPrice × PRICE_BAND när priset läses (sim/pricing.ts dishPrice).
  // Tomt/undefined = använd grundpriset.
  menuPrices?: Record<string, number>;
  // ORDER 340 A — inredningen som lades på lånet när vinbaren togs över i en annan lokal än Torget (balance.ts PREMISES_MOVE).
  fitOutSek?: number;
  // ORDER 341 C — flyttarna under säsongen (sim/ladder.ts movePremises) och dagen för den senaste.
  moves?: number;
  movedOnDay?: number;
  // ORDER 342 C — den senaste avräknade veckan då kvällarnas resultat inte täckte hyran (settleWeek), och kvällarna i
  // rad som kvarterets största gästgrupp valt en annan krog (sim/village.ts misfitStreakAfterEvening).
  rentUncovered?: { week: number; eveningsSek: number; rentSek: number; premises: PremisesId } | null;
  misfitStreak?: { type: GuestType; evenings: number; dayNumber: number; premises: PremisesId } | null;
}

export function classSpec(id: BusinessClassId): BusinessClassSpec {
  return BUSINESS_CLASSES.list.find((c) => c.id === id)!;
}

function medalValue(level: MedalLevel | undefined): number {
  return FLOOR.medalValue[level ?? 'none'];
}

function medalRank(level: MedalLevel | undefined): number {
  return level ? MEDAL_LEVELS.indexOf(level) + 1 : 0;
}

// Food truckens huvudpaviljong är "spelarens bästa".
export function mainPavilionFor(id: BusinessClassId, medals: SimulationState['medals']): PavilionKey {
  const main = classSpec(id).mainPavilion;
  if (main !== 'best') return main;
  return [...ALL_PAVILIONS].sort((a, b) => medalRank(medals[b]) - medalRank(medals[a]))[0];
}

// G = 0,6 × huvudpaviljongens värde + 0,4 × snittet av övriga, högst 90.
export function floorPercent(id: BusinessClassId, medals: SimulationState['medals']): number {
  const main = mainPavilionFor(id, medals);
  const others = ALL_PAVILIONS.filter((p) => p !== main);
  const avgOthers = others.reduce((sum, p) => sum + medalValue(medals[p]), 0) / others.length;
  const g = FLOOR.mainPavilionWeight * medalValue(medals[main]) + FLOOR.otherPavilionsWeight * avgOthers;
  return Math.min(FLOOR.maxPercent, g);
}

export function floorSek(id: BusinessClassId | null, medals: SimulationState['medals']): number {
  if (!id) return 0;
  return Math.round((floorPercent(id, medals) / FLOOR.percentBase) * ECONOMY.normalWeeklyRevenueSek[id]);
}

export function startLoanSek(id: BusinessClassId): number {
  return ECONOMY.normalWeeklyRevenueSek[id] * ECONOMY.startLoanWeeksOfRevenue;
}

// Ett krav: nivån (eller högre) i minst `count` paviljonger, varav de namngivna.
export function meetsRequirement(req: MedalRequirement, medals: SimulationState['medals']): boolean {
  const need = medalRank(req.level);
  const ok = (p: PavilionKey) => medalRank(medals[p]) >= need;
  if (!req.including.every(ok)) return false;
  return ALL_PAVILIONS.filter(ok).length >= req.count;
}

export function meetsClass(id: BusinessClassId, medals: SimulationState['medals']): boolean {
  return classSpec(id).requirements.every((r) => meetsRequirement(r, medals));
}

// Marknaden: spelarens andelstak och dagens tak på gäster.
export function totalMedalSteps(medals: SimulationState['medals']): number {
  return ALL_PAVILIONS.reduce((sum, p) => sum + medalRank(medals[p]), 0);
}

export function marketShareCap(medals: SimulationState['medals']): number {
  return Math.min(1, MARKET.baseShareCap + MARKET.shareCapPerMedalStep * totalMedalSteps(medals));
}

// ORDER 288 — spelarens andel i kväll: andelen byns gäster ger efter rykte,
// pris och smak mot rivalerna (sim/village.ts), högst kunskapens tak.
export function playerShareTonight(state: SimulationState): number {
  return Math.min(marketShareCap(state.medals), playerChoiceShare(state));
}

/** ORDER 340 A — förbipasserande på torget som går in i kväll: krogen i lokalen vid Torget (inte vagnen, inte lokalerna),
 *  PREMISES_MOVE.walkIns en vanlig kväll och marketDayK gånger fler på marknadsdagarna, gånger kalenderns gästfaktor. */
export function torgetWalkInsTonight(state: Pick<SimulationState, 'economy' | 'day'>): number {
  const cls = state.economy?.businessClass;
  if (!cls || cls === 'foodtruck' || playerPremisesOf(state) !== 'torget') return 0;
  const d = state.day.dayNumber;
  return Math.round(PREMISES_MOVE.walkIns * (isMarketDay(d) ? PREMISES_MOVE.marketDayK : 1) * calendarFor(d).guestFactor);
}

// Dagens tak på gäster: spelarens andel av dagens pool. Tester av
// rummets mekanik kan stänga av taket med policies.marketCapEnabled.
// ORDER 391B (Anders 2026-12-17) — marknadsföringens effekt på arrivals.
// För varje kanal: lyft = maxLyft × (1 − e^(−belopp/scale)), summerat över
// de dagar som fortfarande är inom verkansKvallar (inklusive i dag).
// ORDER 397 Del 2 (Anders 2026-12-18) — bara `marketShareOfLift` (20 %)
// höjer byns efterfrågan. Resten (80 %) flyttar spelarens vikt per
// gästtyp (bestVenueForGuestType via `playerCampaignLiftForType`).
export function campaignLift(state: SimulationState): number {
  const today = state.day.dayNumber;
  const roll = state.economy.campaignRoll ?? [];
  let totalLift = 0;
  for (const channel of ['posters', 'shortVideo', 'imageFeed', 'dagbladet'] as const) {
    const spec = CAMPAIGNS.channels[channel];
    const sinceStart = -spec.deliveryDaysAfter;
    const windowEnd = spec.verkansKvallar - 1 + spec.deliveryDaysAfter;
    const relevantSpend = roll
      .filter((r) => r.channel === channel)
      .filter((r) => {
        const age = today - r.dayNumber;
        return age >= sinceStart && age <= windowEnd;
      })
      .reduce((a, r) => a + r.amountSek, 0);
    if (relevantSpend > 0) {
      totalLift += spec.maxLyft * (1 - Math.exp(-relevantSpend / spec.scale));
    }
  }
  return totalLift * CAMPAIGNS.marketShareOfLift;
}

// ORDER 397 Del 2 — spelarens vikt-boost per gästtyp. Summerar lyft från
// kanaler där `reaches` innehåller typen. Används av weightsByType för att
// multiplicera spelarens vikt med (1 + boost) för de typerna.
export function playerCampaignLiftForType(state: SimulationState, type: 'student' | 'middle' | 'high'): number {
  const today = state.day.dayNumber;
  const roll = state.economy.campaignRoll ?? [];
  let boost = 0;
  for (const channel of ['posters', 'shortVideo', 'imageFeed', 'dagbladet'] as const) {
    const spec = CAMPAIGNS.channels[channel];
    const reaches = (spec as { reaches?: readonly string[] }).reaches ?? spec.targets;
    if (!reaches.includes(type)) continue;
    const sinceStart = -spec.deliveryDaysAfter;
    const windowEnd = spec.verkansKvallar - 1 + spec.deliveryDaysAfter;
    const relevantSpend = roll
      .filter((r) => r.channel === channel)
      .filter((r) => {
        const age = today - r.dayNumber;
        return age >= sinceStart && age <= windowEnd;
      })
      .reduce((a, r) => a + r.amountSek, 0);
    if (relevantSpend > 0) {
      boost += spec.maxLyft * (1 - Math.exp(-relevantSpend / spec.scale));
    }
  }
  return boost * (1 - CAMPAIGNS.marketShareOfLift);
}

export function dailyGuestCap(state: SimulationState): number {
  if (state.policies.marketCapEnabled === false) return Number.POSITIVE_INFINITY;
  const pool = MARKET.basePoolPerDay * calendarFor(state.day.dayNumber).guestFactor;
  // ORDER 287a — ryktet från gästen med socialt kapital de närmaste
  // kvällarna (strategic/simulation/guestTypes.ts settleSocialGuest).
  const d = state.day.dayNumber;
  const buzz = (state.guestBuzz ?? []).reduce((f, b) => (b.fromDay <= d && d <= b.untilDay ? f + b.factor : f), 0);
  // ORDER 290 — en DJ i kväll drar fler gäster (satsningen book-dj).
  const dj = state.day.pickedActivityIds?.includes('book-dj') ? EVENING_ECONOMY.djGuestShare : 0;
  // ORDER 391B (Anders 2026-12-17) — marknadsföring. Summera de kanaler som
  // fortfarande verkar denna kväll (today - bokningsdag < verkansKvällar).
  // Lyft per kanal: maxLyft × (1 − e^(−belopp/scale)) (avtagande effekt).
  const campaign = campaignLift(state);
  // ORDER 391D + ORDER 393 Del 3 (Anders 2026-12-17) — gästspel-kväll ger
  // extra efterfrågan, men bara om folk vet om det (marknadsföring N dagar
  // före). Utan marknadsföring: liftWithoutMarketing × full ökning. Med minst
  // fullAwarenessSek över awarenessWindowDays: full ökning. Linjärt däremellan.
  const guestChef = (() => {
    const booking = state.economy.guestChefBooking;
    if (!booking || booking.dayNumber !== d) return 0;
    const fullLift = booking.kind === 'star' ? 0.5 : 0.25;
    const windowStart = d - GUEST_CHEF.awarenessWindowDays;
    const marketingSek = (state.economy.campaignRoll ?? [])
      .filter((r) => r.dayNumber >= windowStart && r.dayNumber < d)
      .reduce((a, r) => a + r.amountSek, 0);
    const awareness = Math.min(1, marketingSek / GUEST_CHEF.fullAwarenessSek);
    const share = GUEST_CHEF.liftWithoutMarketing + (1 - GUEST_CHEF.liftWithoutMarketing) * awareness;
    return fullLift * share;
  })();
  // ORDER 296 — stamgästboken: stamgästerna kommer tillbaka oftare.
  const regulars = abilityActive(state, 'regulars') ? SHOP.effects.regularsArrivals : 0;
  // ORDER 350Q — menyraden "vagnen-allergener": gäster med allergi söker vagnen oftare, en liten
  // andel extra bokningar per kväll (MENU_ROWS[].arrivalBonus). Summeras över aktiva rader.
  const allergenMenu = state.economy.businessClass === 'foodtruck'
    ? effectiveMenuRows(state, 'vagnen').reduce((s, r) => s + ((r as { arrivalBonus?: number }).arrivalBonus ?? 0), 0)
    : 0;
  // ORDER 292 — gårdagens svar: bokningar tack vare (eller avbokade), sim/nextDay.ts.
  // ORDER 315b — foodtrucken når förbipasserande vid Torget (FOODTRUCK.guestCapFactor).
  const truck = state.economy.businessClass === 'foodtruck' ? FOODTRUCK.guestCapFactor : 1;
  // ORDER 332 D — kvarterets gäster mot Torgets i kväll (sim/districts.ts). Torget: 1.
  // ORDER 334 B — Magasinsgatan: färre gäster på gatan (truckSpotPoolK), och stamgästerna som kommer i alla fall.
  const district = districtTonight(playerDistrictOf(state), d, truckWeatherOf(state)).poolFactor * truckSpotPoolK(state);
  // ORDER 334 A — byborna på AW i källaren (balance.ts AFTER_WORK).
  // ORDER 336 C — i krogen är stamgästerna från Magasinsgatan ett golv, inte fler gäster ovanpå: de kommer också en
  // tunn kväll, men en kväll när rummet ändå fylls är de bland gästerna (mätt: ovanpå gav fullt rum, inköp för fler än
  // rummet tar och lägre rykte, reports/order336/lokaler.json magasinsgatan). Vid vagnen ligger de ovanpå som förut.
  const atTruck = state.economy.businessClass === 'foodtruck';
  const loyal = truckRegularsTonight(state);
  // ORDER 360J §2 (Anders 2026-12-08) — priset som löfte: gästerna jämför spelarens pris med
  // grundpriset. Dyrt utan rykte skrämmer bort, dyrt med rykte går fram.
  //   ratio = Σ playerDishPrice(dishId) / Σ suggestedPrice(dishId)
  //   effekt = 1 − (ratio − 1) × (1 − reputation) × PRICE_PENALTY_K  (när ratio > 1)
  //   effekt = 1 + (1 − ratio) × PRICE_BONUS_K                       (när ratio < 1, oberoende av rykte)
  const priceFactor = priceAttractFactor(state);
  // ORDER 339 A — taket växer med lokalens platser (sim/premisesScale.ts premisesCapK; 1 vid Torget).
  const market = Math.max(0, Math.floor(pool * truck * district * premisesCapK(state) * playerShareTonight(state) * priceFactor * Math.max(0, 1 + buzz + dj + regulars + allergenMenu + campaign + guestChef)));
  // ORDER 340 A — genomströmningen på torget: förbipasserande som går in oavsett rykte (torgetWalkInsTonight).
  const fixed = answerBookingsFor(state) + afterWorkGuestsTonight(state) + torgetWalkInsTonight(state);
  const total = (atTruck ? market + loyal : Math.max(market, loyal)) + fixed;
  // ORDER 389F.1 (Anders 2026-12-16) — capPerEvening slutar vara ett tak för
  // efterfrågan. Det är nu bara en kapacitets-referens. Efterfrågan läggs upp
  // efter konkurrensen (playerShareTonight redan multiplicerad in i market).
  // Serve-kapaciteten per halvtimmesruta hanteras separat (TENSION.servePerCell,
  // enforced i service/arrivals som en följdorder).
  void FOODTRUCK;
  // ORDER 389F.3 — skala ned foodtruckens efterfrågan så att veckodagsnittet
  // landar 45–75 på Torget. WEEK.guestFactor varierar 0,7 (mån) till 1,4 (lör);
  // §F.3 säger "med de veckodagsfaktorer som finns i DISTRICTS" och DISTRICTS
  // torget har weekday null (= platt). Vi ersätter WEEK-faktorns variation för
  // truck med det platta (division med WEEK.guestFactor) och skalar sedan ned
  // med TENSION.truckDemandK för att landa snittet 45–75.
  // ORDER 389F.2 — slumpen ±15 % per kväll, dragen med fröet + dagnummer.
  if (atTruck) {
    const weekK = WEEK.guestFactor[calendarFor(state.day.dayNumber).weekday] || 1;
    const flattened = total / weekK;
    const scaled = flattened * TENSION.truckDemandK;
    const seed = state.seed ?? 0;
    const noise = signedKey(seed, `tension|demand|${state.day.dayNumber}`) * TENSION.demandNoise;
    return Math.round(scaled * (1 + noise));
  }
  return total;
}

// ORDER 360J §2 — pris-löftet: gästernas reaktion på spelarens priser.
// Ratio = summa(player) / summa(suggested) för menyn som finns i lager. Utan priser satta
// är ratio = 1 och faktorn 1 (ingen förändring). Konstanterna står i balance.ts PRICE_ATTRACT.
//   ratio > 1 (dyrare): factor = 1 − (ratio−1) × (1 − reputation) × penaltyK
//     — en låg reputation (nära 0) ger full straff; en hög (nära 1) nästan inget.
//   ratio < 1 (billigare): factor = 1 + (1 − ratio) × bonusK
//     — fler kommer till ett lågt pris, oberoende av rykte.
export function priceAttractFactor(state: SimulationState): number {
  const mp = state.economy.menuPrices;
  if (!mp || Object.keys(mp).length === 0) return 1;
  // Läser alla rätter spelaren satt pris på (fungerar även för foodtruck som saknar menu).
  let sumPlayer = 0;
  let sumSuggested = 0;
  for (const [dishId, custom] of Object.entries(mp)) {
    const d = findDish(dishId);
    if (!d || d.kind === 'drink') continue;
    sumPlayer += custom;
    sumSuggested += d.suggestedPrice;
  }
  if (sumSuggested <= 0) return 1;
  const ratio = sumPlayer / sumSuggested;
  if (ratio > 1) {
    // state.reputation ligger på skalan 0..1 (model.ts), inte 0..100.
    const rep = Math.max(0, Math.min(1, state.reputation));
    return Math.max(PRICE_ATTRACT.minFactor, 1 - (ratio - 1) * (1 - rep) * PRICE_ATTRACT.penaltyK);
  }
  if (ratio < 1) {
    return Math.min(PRICE_ATTRACT.maxFactor, 1 + (1 - ratio) * PRICE_ATTRACT.bonusK);
  }
  return 1;
}

// Nedgraderingskedjan (speldesign > Nedgradering).
export function downgradeTarget(id: BusinessClassId | null, medals: SimulationState['medals']): BusinessClassId | null {
  switch (id) {
    case 'gastgiveri':
    case 'nattklubb':
      return 'restaurang';
    case 'restaurang':
      // ORDER 291 — ölkrogen byggs i etapp 8; tills dess går man ner till vinbaren.
      return medalRank(medals.metodkoket) > medalRank(medals.stensota) && !BUSINESS_CLASSES.notYetBuilt.includes('olkrog') ? 'olkrog' : 'vinbar';
    case 'vinbar':
    case 'olkrog':
      return 'foodtruck';
    default:
      return null;
  }
}

export function initialEconomy(id: BusinessClassId | null, weeksLeft: number, revenueNow: number): EconomyState {
  return {
    businessClass: id,
    loan: id ? { originalSek: startLoanSek(id), principalSek: startLoanSek(id), weeksLeft } : null,
    weekRevenueStartSek: revenueNow,
    consecutiveNegativeDayEnds: 0,
    downgradePending: false,
    lastSettlement: null,
    warning: null
  };
}

// Räntan per dag: 5 % av lånebeloppet över säsongens veckor (F3).
export function dailyInterestSek(loan: LoanState | null): number {
  if (!loan || loan.principalSek <= 0) return 0;
  // ORDER 341 B — ombyggnadens del räntan över LADDER.refitPaybackWeeks i stället för säsongens veckor.
  const long = loan.longOriginalSek ?? 0;
  return ((loan.rateFactor ?? 1) * LOAN.interestRate * ((loan.originalSek - long) / LOAN.amortisationWeeks + long / LADDER.refitPaybackWeeks)) / WEEK.daysPerWeek;
}

// ORDER 411c Punkt 4 (Anders 2026-12-27, väg A) — ränta på gamla skulden som
// följde med vid konkurs. Samma formel som dailyInterestSek men för
// carriedDebt (ingen longOriginalSek, ingen rateFactor).
export function dailyCarriedDebtInterestSek(carriedDebt: EconomyState['carriedDebt']): number {
  if (!carriedDebt || carriedDebt.principalSek <= 0) return 0;
  return (LOAN.interestRate * (carriedDebt.originalSek / LOAN.amortisationWeeks)) / WEEK.daysPerWeek;
}

// ORDER 296 — bankens veckomål: veckans intäkt, som andel av klassens
// normala veckointäkt (balance.ts RISK).
export function weeklyTargetSek(id: BusinessClassId | null): number {
  if (!id) return 0;
  return Math.round(RISK.weeklyTargetShareOfNormalRevenue * ECONOMY.normalWeeklyRevenueSek[id]);
}

export function isClosed(state: Pick<SimulationState, 'economy'>): boolean {
  return (state.economy.risk?.closedWeek ?? null) !== null;
}

// Kassan vid dagsavslut (F24): som den blir när dagen är slut, efter
// kvällens löner och lånets ränta (som bokförs vid dygnsskiftet).
// Räknas när kvällen börjar, så att kvällsberättelsen kan bära varningen.
export function dayEndCash(state: SimulationState): number {
  // ORDER 292 — lönerna och räntan är dragna vid stängningen (dayEnd.ts).
  // ORDER 411c Punkt 4 — carriedDebt-räntan läggs till.
  if (state.day.dayEndCharged) return state.cash;
  return state.cash - dailyWagesSek(state) - dailyInterestSek(state.economy.loan) - dailyCarriedDebtInterestSek(state.economy.carriedDebt);
}

// ORDER 268 — lönerna för dagen: bara på servicedagar ("Söndag ingen lön").
export function dailyWagesSek(state: SimulationState): number {
  if (WAGES.onlyOnServiceDays && !calendarFor(state.day.dayNumber).isServiceDay) return 0;
  // ORDER 339 B — laget följer lokalens platser (sim/premisesScale.ts premisesWageK; 1 vid Torget).
  const f = wageFactor(state) * premisesWageK(state);
  return paidMembers(state).reduce((sum, m) => sum + Math.round(m.dailyCost * f), 0);
}

// ORDER 315b — de som får lön: laget utom inhyrda, och i foodtrucken utom
// spelaren själv vid grillen (FOODTRUCK.unpaidRoles).
export function paidMembers(state: SimulationState): SimulationState['team']['members'] {
  const unpaid = state.economy.businessClass === 'foodtruck' ? FOODTRUCK.unpaidRoles : [];
  return state.team.members.filter((m) => !m.isAgency && !unpaid.includes(m.role));
}

// ORDER 307b — personalens dagslön efter kvällens koncept (balance.ts CONCEPT.wageFactor).
export function wageFactor(state: SimulationState): number {
  const b = state.day.booking;
  const c = b && b.dayNumber === state.day.dayNumber ? b.concept : null;
  // ORDER 315a — gånger stegets faktor (bistron högre än vinbaren).
  return (c ? CONCEPT.wageFactor[c] : 1) * ladderWageFactor(state);
}

// ORDER 268 — det nedgraderingen räknar: kassan vid dagsavslut plus
// kreditramen (golvet). "Nedgradering räknas först när kassan är under
// minus veckogolvet tre dagsavslut i rad."
export function dayEndHeadroom(state: SimulationState): number {
  return dayEndCash(state) + creditLineSek(state) * DOWNGRADE.creditLineInWeeksOfFloor;
}

// Dagsavslut (F24): när kvällen börjar. Räknar dagar i rad under noll
// och ger varningen till kvällsberättelsen. ORDER 268: `headroom` är
// kassan plus kreditramen (dayEndHeadroom).
export function dayEnd(economy: EconomyState, headroom: number): EconomyState {
  // ORDER 296 — stängningen (RISK) ersätter nedgraderingen.
  if (!RISK.downgrade) return { ...economy, consecutiveNegativeDayEnds: 0, warning: null };
  const negative = headroom < 0;
  const count = negative ? economy.consecutiveNegativeDayEnds + 1 : 0;
  const reached = count >= DOWNGRADE.consecutiveNegativeDayEnds;
  const warningsLeft = DOWNGRADE.consecutiveNegativeDayEnds - count;
  let warning: EconomyState['warning'] = null;
  if (reached) warning = 'downgrade';
  else if (negative && warningsLeft === DOWNGRADE.warningDays) warning = 'first';
  else if (negative && warningsLeft === DOWNGRADE.warningDays - 1) warning = 'second';
  return {
    ...economy,
    consecutiveNegativeDayEnds: count,
    downgradePending: economy.downgradePending || (reached && economy.businessClass !== null),
    warning
  };
}

// Klassbyte (F22). Lokalen säljs och restskulden skrivs av.
// - Uppgradering eller byte till lika stor klass: den nya klassens
//   startlån, amorterat över åtta veckor från start, och ryktet halveras
//   "eftersom gästerna inte känner den nya lokalen" (> Uppgradering).
// - Nedgradering (tvingad eller frivillig): speldesignen säger bara att
//   "resten av lånet skrivs ner"; den mindre lokalen tas över utan nytt
//   lån, så att det finns en väg tillbaka. En tvingad nedgradering
//   nollställer ett underskott i kassan (försäljningen täcker det).
// Byte till en mindre klass är en nedgradering (skuldfri). Byte till en
// lika stor eller större klass är en ny lokal: nytt lån och halverat rykte.
export function isDowngrade(from: BusinessClassId | null, to: BusinessClassId | null): boolean {
  if (!from) return false;
  if (!to) return true;
  return classSpec(to).sizeRank < classSpec(from).sizeRank;
}

// ORDER 268 (F37) — personalen följer klassen: vid uppgradering följer
// alla med, vid nedgradering stannar de klassen har plats för, och utan
// verksamhet finns ingen personal (och inga löner).
// ORDER 268 — vid tvingad nedgradering säljs lokalen: 50 % av
// inventarievärdet blir startkassa i den nya klassen (underskottet
// skrivs av med lokalen). Vid uppgradering från en verksamhet dras
// kontantinsatsen; resten täcks av den nya klassens startlån.
export function saleProceedsSek(from: BusinessClassId | null): number {
  if (!from) return 0;
  return Math.round(startLoanSek(from) * DOWNGRADE.inventoryShareOfStartLoan * DOWNGRADE.salePriceShareOfInventory);
}

export function upgradeDepositSek(to: BusinessClassId, medals: SimulationState['medals']): number {
  return Math.round(floorSek(to, medals) * UPGRADE.depositShareOfWeekFloor);
}

export function changeClass(state: SimulationState, to: BusinessClassId | null, forced: boolean): SimulationState {
  const economy = state.economy;
  const up = !isDowngrade(economy.businessClass, to);
  const proceeds = forced ? saleProceedsSek(economy.businessClass) : 0;
  const deposit = up && to && economy.businessClass !== null ? upgradeDepositSek(to, state.medals) : 0;
  const ledger = [...state.ledger];
  const draft: SimulationState = { ...state, ledger, cash: forced ? Math.max(state.cash, 0) : state.cash };
  if (proceeds > 0) {
    applyCashDelta(draft, proceeds);
    postLedger(draft, { category: 'other', amount: proceeds, cause: strings.economy.ledger.sale });
  }
  if (deposit > 0) {
    applyCashDelta(draft, -deposit);
    postLedger(draft, { category: 'other', amount: -deposit, cause: strings.economy.ledger.deposit });
  }
  // ORDER 291 — försäljningen och kontantinsatsen är inte kvällens resultat:
  // dygnets utgångskassa flyttas lika mycket (eveningEconomy.ts eveningTransfer).
  const moved = draft.cash - state.cash;
  return {
    ...draft,
    day: moved !== 0 ? { ...draft.day, cashAtDayStart: (state.day.cashAtDayStart ?? state.cash) + moved } : draft.day,
    team: teamForClass(state.team, to ? TEAM_BY_CLASS.roles[to] : [], up, state.day.dayNumber),
    businessClass: to ? V1_CLASS_TO_ROOM[to] : state.businessClass,
    reputation: up ? Math.max(REPUTATION.floor / REPUTATION.scale, state.reputation * UPGRADE.reputationFactor) : state.reputation,
    economy: {
      ...economy,
      businessClass: to,
      loan: up && to ? { originalSek: startLoanSek(to), principalSek: startLoanSek(to), weeksLeft: LOAN.amortisationWeeks } : null,
      consecutiveNegativeDayEnds: 0,
      downgradePending: false,
      warning: null,
      withoutBusiness: to === null ? { sinceDay: state.day.dayNumber, examsTaken: 0 } : null
    }
  };
}

// ORDER 268 — ett prov utan verksamhet räknas mot bankens krav.
export function recordExamWithoutBusiness(economy: EconomyState): EconomyState {
  if (economy.businessClass !== null || !economy.withoutBusiness) return economy;
  return { ...economy, withoutBusiness: { ...economy.withoutBusiness, examsTaken: economy.withoutBusiness.examsTaken + 1 } };
}

// ORDER 268 — "Efter inget lån ger banken nytt lån först efter en hel
// vecka i Måltidens hus med minst ett prov."
export function bankReadyAfterNoBusiness(state: SimulationState): boolean {
  const w = state.economy.withoutBusiness;
  if (state.economy.businessClass !== null || !w) return true;
  return state.day.dayNumber - w.sinceDay >= NEW_START.daysWithoutBusiness && w.examsTaken >= NEW_START.examsRequired;
}

// ORDER 270 (provspel 2026-09-27) — spelaren har förlorat verksamheten och
// står utan lån: "Utan verksamhet och utan pengar: en tydlig ruta mitt på
// skärmen. Den enda vägen vidare är till Måltidens hus för att öva och göra
// prov, så att banken kan ge lån. Inga andra knappar." (Introduktionen,
// före den första verksamheten, har mentorn och räknas inte hit.)
//
// ORDER 271 (Vision Owner, FRAGOR §50; Design paket 6, X1): rutan gäller
// spelaren utan verksamhet vars kassa är under minsta insats, en fjärdedel
// av en veckas golv som i ORDER 268. Med kassa kvar går banken och dagens
// knappar att nå som vanligt.
export function isStrandedWithoutBusiness(state: SimulationState): boolean {
  return state.economy.businessClass === null && !!state.economy.withoutBusiness && !state.introduction &&
    state.cash < minimumStakeSek(state);
}

// Medaljerna höjda till det kraven begär (namngivna paviljonger först,
// sedan de spelaren redan står högst i).
function medalsMeeting(reqs: readonly MedalRequirement[], medals: SimulationState['medals']): SimulationState['medals'] {
  const out: SimulationState['medals'] = { ...medals };
  for (const req of reqs) {
    const need = medalRank(req.level);
    const raise = (p: PavilionKey) => { if (medalRank(out[p]) < need) out[p] = req.level; };
    req.including.forEach((p) => raise(p as PavilionKey));
    const byRank = [...ALL_PAVILIONS].sort((a, b) => medalRank(out[b]) - medalRank(out[a]));
    for (const p of byRank) {
      if (ALL_PAVILIONS.filter((q) => medalRank(out[q]) >= need).length >= req.count) break;
      raise(p);
    }
  }
  return out;
}

// ORDER 271 (FRAGOR §50) — minsta insats för en ny start: en fjärdedel av
// en veckas golv i den billigaste klass spelaren kan starta (inte de som
// bara nås genom uppgradering), med minst de medaljer klassens krav begär.
export function minimumStakeSek(state: SimulationState): number {
  const stakes = BUSINESS_CLASSES.list
    .filter((c) => !c.upgradeOnly)
    .map((c) => Math.round(floorSek(c.id, medalsMeeting(c.requirements, state.medals)) * NO_BUSINESS.minimumStakeShareOfWeekFloor));
  return Math.min(...stakes);
}

// Vilka klasser spelaren kan byta till nu, och varför inte de andra.
export type ClassOption =
  | { id: BusinessClassId; status: 'current' }
  | { id: BusinessClassId; status: 'available' }
  | { id: BusinessClassId; status: 'requirements' }
  | { id: BusinessClassId; status: 'cash' }
  | { id: BusinessClassId; status: 'bankWait' }
  | { id: BusinessClassId; status: 'upgradeOnly' }
  // ORDER 291 — ännu inte byggd (ölkrogen, etapp 8), och inte ett första val.
  | { id: BusinessClassId; status: 'notBuilt' }
  | { id: BusinessClassId; status: 'notFirst' };

export function canChangeClassToday(state: SimulationState): boolean {
  if (state.day.period !== 'morning') return false;
  // Utan verksamhet kan banken besökas vilken morgon som helst.
  if (state.economy.businessClass === null) return true;
  return !calendarFor(state.day.dayNumber).isServiceDay;
}

// ORDER 267 (F33) — spelarens första verksamhet i introduktionen.
function isFirstBusiness(state: SimulationState): boolean {
  return !!state.introduction && state.economy.businessClass === null;
}

// Kraven som gäller för ett byte till klassen just nu: i introduktionen
// klassens startkrav (brons i huvudpaviljongen för vinbar och ölkrog),
// annars klasstabellens krav.
export function requirementsFor(state: SimulationState, id: BusinessClassId): readonly MedalRequirement[] {
  const spec = classSpec(id);
  return isFirstBusiness(state) ? spec.startRequirements ?? spec.requirements : spec.requirements;
}

export function classOptions(state: SimulationState): ClassOption[] {
  const current = state.economy.businessClass;
  const first = isFirstBusiness(state);
  return BUSINESS_CLASSES.list.map((c) => {
    if (c.id === current) return { id: c.id, status: 'current' as const };
    // ORDER 291 — ölkrogen byggs i etapp 8; den första verksamheten är vinbar
    // eller food truck.
    if (BUSINESS_CLASSES.notYetBuilt.includes(c.id)) return { id: c.id, status: 'notBuilt' as const };
    if (first && !BUSINESS_CLASSES.firstChoices.includes(c.id)) return { id: c.id, status: 'notFirst' as const };
    // Gästgiveri och nattklubb nås bara genom uppgradering, inte som start.
    if (c.upgradeOnly && current === null) return { id: c.id, status: 'upgradeOnly' as const };
    if (!requirementsFor(state, c.id).every((r) => meetsRequirement(r, state.medals))) {
      return { id: c.id, status: 'requirements' as const };
    }
    // ORDER 268 — efter inget lån: en hel vecka i Måltidens hus med
    // minst ett prov. Ingen kontantinsats (det finns ingen lokal att
    // byta från, och kassan står still utan verksamhet).
    if (current === null && !first && !bankReadyAfterNoBusiness(state)) return { id: c.id, status: 'bankWait' as const };
    // ORDER 268 — uppgradering kräver kontantinsats, 25 % av en veckas
    // golv i den nya klassen; resten lånas. Gäller byte från en
    // verksamhet, inte den första och inte en ny start.
    if (current !== null && !isDowngrade(current, c.id) && state.cash < upgradeDepositSek(c.id, state.medals)) return { id: c.id, status: 'cash' as const };
    return { id: c.id, status: 'available' as const };
  });
}

// Bankmötet i introduktionen öppnar den första verksamheten: klassens
// startlån, rummet efter klassen, ryktet orört (det finns ingen tidigare
// lokal som gästerna kände), och introduktionen är slut.
export function openFirstBusiness(state: SimulationState, to: BusinessClassId): SimulationState {
  const opened = changeClass(state, to, false);
  return { ...opened, reputation: state.reputation, introduction: null };
}

// ORDER 268 — scenariernas kassa (Vision Owner 2026-09-26): en enhet är
// en andel av klassens normala veckointäkt, och veckans summa hålls
// inom ±20 % av den. Utan verksamhet finns ingen service och inga scenarier.
export function scenarioUnitSek(state: SimulationState): number {
  const cls = state.economy.businessClass;
  return cls ? ECONOMY.normalWeeklyRevenueSek[cls] * SCENARIO_CASH.unitShareOfWeeklyRevenue : 0;
}

export function scenarioChoiceUnits(scenarioId: string | null, choice: 'A' | 'B' | 'C'): number {
  return (scenarioId && SCENARIO_CASH.choiceUnits[scenarioId]?.[choice]) || 0;
}

// Det belopp som får bokas nu: veckans summa efter beloppet hålls inom taket.
export function clampScenarioCash(state: SimulationState, deltaSek: number): number {
  const cls = state.economy.businessClass;
  if (!cls) return 0;
  const cap = ECONOMY.normalWeeklyRevenueSek[cls] * SCENARIO_CASH.weeklyCapShareOfNormalRevenue;
  const sofar = state.economy.weekScenarioCashSek ?? 0;
  return Math.max(-cap, Math.min(cap, sofar + deltaSek)) - sofar;
}

// Golvet som kreditram: en satsning får dra kassan ner till −golvet.
export function creditLineSek(state: SimulationState): number {
  return floorSek(state.economy.businessClass, state.medals);
}

// Räntan bokförs vid varje dygnsskifte (samma rytm som lönerna).
// ORDER 411c Punkt 4 — carriedDebt-räntan bokförs i samma post som vanlig ränta.
export function postDailyInterest(draft: SimulationState): void {
  const sek = dailyInterestSek(draft.economy.loan) + dailyCarriedDebtInterestSek(draft.economy.carriedDebt);
  if (sek <= 0) return;
  applyCashCost(draft, sek);
  postLedger(draft, { category: 'interest', amount: -sek, cause: strings.economy.ledger.interest });
}

// Veckoavräkningen (speldesign: söndagen). Körs när söndagen börjar:
// veckans intäkt mot golvet, påfyllnad, amortering och en väntande
// nedgradering. Påfyllnaden och amorteringen flyttar bara kassa (inte
// intäkt eller kostnad), så att nästa veckas intäkt mäts rent.
// ORDER 280 — veckohyran för klassen (balance.ts RENT).
// ORDER 294 — introduktionshyran säsongens första veckor (RENT.introWeeks).
export function isIntroRentWeek(week: number): boolean {
  return week <= RENT.introWeeks;
}

// ORDER 334 A — lokalens hyra: klassens gånger lokalens faktor (DISTRICTS.premisesRentK; Torget 1).
export function weeklyRentSek(id: BusinessClassId | null, week?: number, premises: PremisesId = 'torget'): number {
  if (!id) return 0;
  // ORDER 315b — foodtrucken: platsen och tillståndet vid Torget, i stället för hyra.
  if (id === 'foodtruck') return FOODTRUCK.pitchFeeWeeklySek;
  const share = week !== undefined && isIntroRentWeek(week) ? RENT.introShareOfNormalWeeklyRevenue : RENT.shareOfNormalWeeklyRevenue;
  // ORDER 339 B — och ytan (sim/premisesScale.ts premisesAreaK; Torget 1).
  return Math.round(share * ECONOMY.normalWeeklyRevenueSek[id] * DISTRICTS.premisesRentK[premises] * premisesAreaK(premises));
}

export function settleWeek(state: SimulationState): SimulationState {
  const e = state.economy;
  const week = calendarFor(state.day.dayNumber).week;
  const revenueSek = Math.round(state.revenue - e.weekRevenueStartSek);
  const floor = floorSek(e.businessClass, state.medals);
  // ORDER 296 — golvets påfyllnad och amorteringen under säsongen styrs av
  // RISK (båda av i kärnan: bara ränta, och ingen påfyllnad).
  const topUpSek = RISK.floorTopUp ? Math.max(0, floor - revenueSek) : 0;
  // ORDER 341 B — ombyggnadens del (longPrincipalSek) amorteras över sina egna veckor (longWeeksLeft).
  const longPrincipal = e.loan?.longPrincipalSek ?? 0;
  const longAmortSek = RISK.amortiseDuringSeason && e.loan && (e.loan.longWeeksLeft ?? 0) > 0 ? Math.round(longPrincipal / e.loan.longWeeksLeft!) : 0;
  const amortisationSek = (RISK.amortiseDuringSeason && e.loan && e.loan.weeksLeft > 0 ? Math.round((e.loan.principalSek - longPrincipal) / e.loan.weeksLeft) : 0) + longAmortSek;
  const draft: SimulationState = { ...state, ledger: [...state.ledger] };
  if (topUpSek > 0) {
    applyCashDelta(draft, topUpSek);
    postLedger(draft, { category: 'floor', amount: topUpSek, cause: strings.economy.ledger.floor });
  }
  if (amortisationSek > 0) {
    applyCashDelta(draft, -amortisationSek);
    postLedger(draft, { category: 'amortisation', amount: -amortisationSek, cause: strings.economy.ledger.amortisation });
  }
  // ORDER 280 — veckohyran dras vid avräkningen.
  const rentSek = weeklyRentSek(e.businessClass, week, playerPremisesOf(state));
  if (rentSek > 0) {
    applyCashDelta(draft, -rentSek);
    postLedger(draft, { category: 'rent', amount: -rentSek, cause: strings.economy.ledger.rent });
  }
  const wagesSek = Math.round(e.weekWagesSek ?? 0);
  const coursesSek = Math.round(e.weekCoursesSek ?? 0);
  // ORDER 296c — stjärnan: guld i Teatern, högt rykte och gott serviceomdöme
  // två veckor i rad; en vecka under någon gräns tar den.
  const rockets = (e.weekEvenings ?? []).reduce((a, x) => ({ fired: a.fired + (x.rockets?.fired ?? 0), cleared: a.cleared + (x.rockets?.cleared ?? 0), steps: a.steps + (x.rockets?.steps ?? 0), stepsRight: a.stepsRight + (x.rockets?.stepsRight ?? 0) }), { fired: 0, cleared: 0, steps: 0, stepsRight: 0 });
  const stepShare = rockets.steps > 0 ? rockets.stepsRight / rockets.steps : 0;
  const judgement = rockets.fired > 0 ? rockets.cleared / rockets.fired : 0;
  const starLevel = MEDAL_LEVELS.indexOf(state.medals[STAR.pavilion] as typeof MEDAL_LEVELS[number]) >= MEDAL_LEVELS.indexOf(STAR.medal)
    && state.reputation >= STAR.reputationAtLeast
    && rockets.fired >= STAR.minRocketsInWeek && judgement >= STAR.judgementAtLeast
    // ORDER 315a — stjärnan bara från bistron (BESLUT del 2).
    && starsPossible(state);
  const prevStar = state.star ?? { held: false, weeksQualified: 0, earnedWeek: null, lostWeek: null };
  const weeksQualified = starLevel ? prevStar.weeksQualified + 1 : 0;
  const earnedNow = !prevStar.held && weeksQualified >= STAR.weeksToEarn;
  const lostNow = prevStar.held && !starLevel;
  const star = { held: (prevStar.held && starLevel) || earnedNow, weeksQualified, earnedWeek: earnedNow ? week : prevStar.earnedWeek, lostWeek: lostNow ? week : prevStar.lostWeek };
  // ORDER 296 — veckomålet, omförhandlingen och stängningen.
  const prevRisk: RiskState = e.risk ?? { missedInRow: 0, belowZeroInRow: 0, renegotiated: false, closedWeek: null };
  const targetSek = weeklyTargetSek(e.businessClass);
  const targetHit = !e.businessClass || revenueSek >= targetSek;
  const missedInRow = targetHit ? 0 : prevRisk.missedInRow + 1;
  const renegotiatedNow = !prevRisk.renegotiated && !!e.loan && missedInRow >= RISK.renegotiateAfterMissedWeeks;
  const renegotiated = prevRisk.renegotiated || renegotiatedNow;
  const belowZeroInRow = e.businessClass && draft.cash < 0 ? prevRisk.belowZeroInRow + 1 : 0;
  const closedInRow = belowZeroInRow >= RISK.closeAfterWeeksBelowZero;
  // ORDER 311 — konkurs: kassan under noll i säsongens sista bokslut.
  const closedAtSeasonEnd = RISK.closeBelowZeroAtSeasonEnd && !!e.businessClass && week >= SEASON.weeks && draft.cash < 0;
  const closedNow = prevRisk.closedWeek === null && (closedInRow || closedAtSeasonEnd);
  const risk: RiskState = {
    missedInRow, belowZeroInRow, renegotiated,
    closedWeek: closedNow ? week : prevRisk.closedWeek,
    closedReason: closedNow ? (closedInRow ? 'inRow' : 'seasonEnd') : prevRisk.closedReason
  };
  const loan = e.loan
    ? {
        ...e.loan,
        principalSek: Math.max(0, e.loan.principalSek - amortisationSek),
        weeksLeft: RISK.amortiseDuringSeason ? Math.max(0, e.loan.weeksLeft - 1) : e.loan.weeksLeft,
        ...(e.loan.longPrincipalSek ? { longPrincipalSek: Math.max(0, longPrincipal - longAmortSek), longWeeksLeft: RISK.amortiseDuringSeason ? Math.max(0, (e.loan.longWeeksLeft ?? 0) - 1) : e.loan.longWeeksLeft } : {}),
        rateFactor: renegotiated ? RISK.renegotiatedInterestFactor : e.loan.rateFactor
      }
    : null;
  // ORDER 342 C (Anders 2026-11-02: "efter en vecka då intäkterna inte täckt hyran") — veckans kvällar (kvällarnas
  // resultat, före hyran) mot veckohyran, för krogen i en lokal (inte vagnen).
  const eveningsSek = Math.round((e.eveningResults ?? []).filter((r) => calendarFor(r.dayNumber).week === week).reduce((a, r) => a + r.resultSek, 0));
  const rentUncovered = e.businessClass && e.businessClass !== 'foodtruck' && rentSek > 0 && eveningsSek < rentSek
    ? { week, eveningsSek, rentSek, premises: playerPremisesOf(state) } : (e.rentUncovered ?? null);
  let next: SimulationState = {
    ...draft,
    star,
    economy: { ...e, loan, risk, rentUncovered, weekRevenueStartSek: state.revenue, weekStartCashSek: Math.round(state.cash), weekEvenings: [], weekScenarioCashSek: 0, weekWagesSek: 0, weekCoursesSek: 0 }
  };
  let downgradedTo: BusinessClassId | null = null;
  const downgradedFrom = e.downgradePending ? e.businessClass : null;
  if (e.downgradePending) {
    downgradedTo = downgradeTarget(e.businessClass, state.medals);
    next = changeClass(next, downgradedTo, true);
  }
  return {
    ...next,
    economy: {
      ...next.economy,
      lastSettlement: { week, evenings: e.weekEvenings ?? [], revenueSek, floorSek: floor, topUpSek, amortisationSek, rentSek, wagesSek, coursesSek, targetSek, targetHit, renegotiatedNow, closedNow, cashAfterSek: Math.round(next.cash), star: { earnedNow, lostNow, held: star.held, judgement, stepShare, rockets: rockets.fired, reputation: state.reputation, weeksQualified }, social: weekSocial(e.weekEvenings ?? []), downgradedFrom, downgradedTo }
    }
  };
}
