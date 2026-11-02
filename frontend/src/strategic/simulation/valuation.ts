// ORDER 049 §5.2 — business valuation.
//
// value = tangible + goodwill − debt
//
// Vision Owner gate answers 2026-08-09:
//   gate 1 (base_multiplier = 3.0): approved.
//   gate 2 (weakest-link, not mean, for quality_factor): approved,
//     punitive by design. A restaurant with excellent food and
//     undermarked service is not an average restaurant — it has a
//     problem a buyer will price.
//   gate 3 (reputation_factor 0.5 + reputation): approved.
//   gate 4 (fitout % per tier): approved.
//   gate 5 (premises_baseline = ceiling × 0.70): approved.
//   gate 6 (monthly_net floored at 0): approved. No goodwill on a
//     loss-making venture — no-one pays to lose money.
//   gate 7 (interest ON): approved. Without it the loan is free
//     money and the financing choice in the bank meeting means less.
//     Also what makes higher capital requirements after bankruptcy
//     palpable.
//   gate 9 (14-day rolling window): approved.
//
// Cycle-1 uses a placeholder tier ('T2') until §5.1 bank meeting is
// built and stamps the venture with a real tier at creation. Tier
// data lives here so the panel can compute value even in the
// grandfathered case.

// ORDER 342 A (Anders 2026-11-02: "värderingen räknar det spelaren bygger") — det materiella värdet, nivån och
// goodwill räknas ur det spelaren byggt och tjänat, utan ORDER 049:s konstanta lokalvärde (T2: 1 680 + 504 kSEK),
// som var lika för alla och gömde skillnaderna. Talen står i balance.ts VALUATION. Skalan är kSEK som förut.
//   value = tangible + level + goodwill − debt
// ORDER 049:s gate 2 och 3 (kvaliteten och ryktet som faktorer) ersätts av andelen som följer med verksamheten
// (ryktet, stamgästerna, bokningarna); gate 1 (multipeln 3), gate 6 (goodwill inte under 0) och gate 7 (skulden)
// står kvar.

import type { SimulationState } from '../types';
import { TOTAL_SEATS } from '../business/interiorLayout';
import { DOWNGRADE, EQUIPMENT, EVENING_ECONOMY, PREMISES_MOVE, VALUATION, WEEK } from '../../sim/balance';
import { startLoanSek, weeklyRentSek } from '../../sim/economy';
import { playerPremisesOf, truckRegularsTonight } from '../../sim/districts';

// -------- tier constants ------------------------------------------------

export type LoanTier = 'T0' | 'T1' | 'T2' | 'T3';

interface TierData {
  ceiling: number;         // kSEK — bank ceiling (ORDER 049)
  fitoutPct: number;       // fitout as fraction of premises baseline (ORDER 049, används inte längre i värderingen)
  label: string;           // player-facing (foodtruck / bistro / restaurang / historisk sittning)
}

export const TIER_DATA: Record<LoanTier, TierData> = {
  T0: { ceiling:  200, fitoutPct: 0.40, label: 'Food truck (Grythyttan)' },
  T1: { ceiling:  900, fitoutPct: 0.30, label: 'Café / bistro'           },
  T2: { ceiling: 2400, fitoutPct: 0.30, label: 'Restaurant'              },
  T3: { ceiling: 5500, fitoutPct: 0.25, label: 'Historic dining room'    }
};

const ROLLING_WINDOW_DAYS = 14;

/** ORDER 342 A — nivån: T0 vagnen, T1 vinbaren och bistron; null utan verksamhet. */
export function valuationTier(state: SimulationState): LoanTier | null {
  const cls = state.economy?.businessClass;
  if (!cls) return null;
  return cls === 'foodtruck' ? 'T0' : 'T1';
}

// -------- pieces -------------------------------------------------------

// Rak avskrivning över VALUATION.depreciationWeeks från dagen tillgången kom till (kr).
function bookValueSek(costSek: number, fromDay: number, today: number): number {
  const weeks = Math.max(0, today - fromDay) / WEEK.daysPerWeek;
  return costSek * Math.max(0, 1 - weeks / VALUATION.depreciationWeeks);
}

// Sum of remaining-contract buyout across non-agency team members.
// Same math as reducer.fireTeamMember pays out — a buyer inherits
// these contracts and prices them in as liability.
function teamBuyoutLiability(state: SimulationState): number {
  let sum = 0;
  const today = state.day.dayNumber;
  for (const m of state.team.members) {
    if (m.isAgency) continue;
    const remaining = Math.max(0, m.contractEndsDay - today);
    sum += remaining * m.dailyCost;
  }
  // Convert from raw kr to kSEK-scale.
  return sum / 1000;
}

export interface TangibleParts {
  inventory: number;  // inventarierna efter avskrivning (kSEK)
  equipment: number;  // utrustningen efter avskrivning
  fitOut: number;     // lokalens inredning efter avskrivning
  refit: number;      // bistrons ombyggnad efter avskrivning
  buyout: number;     // lagets kontrakt (skuld till en köpare)
}

function tangibleParts(state: SimulationState): TangibleParts {
  const cls = state.economy?.businessClass ?? null;
  const today = state.day.dayNumber;
  const reached = state.ladder?.reachedOnDay ?? {};
  const buyout = teamBuyoutLiability(state);
  if (!cls) return { inventory: 0, equipment: 0, fitOut: 0, refit: 0, buyout };
  // Inventarierna: klassens del av startlånet, från dagen klassen togs över (vagnen eller vinbaren).
  const since = (cls === 'foodtruck' ? reached.foodtruck : reached.vinbar) ?? 1;
  const inventory = bookValueSek(startLoanSek(cls) * DOWNGRADE.inventoryShareOfStartLoan, since, today);
  // Utrustningen: köppriset, från köpdagen. Vagnens (truck) räknas i vagnen, krogens i krogen.
  const spec = EQUIPMENT as unknown as Record<string, { priceSek: number; truck?: boolean }>;
  const bought = state.equipmentBoughtOnDay ?? {};
  let equipment = 0;
  for (const id of state.equipment ?? []) {
    const e = spec[id];
    if (!e || !!e.truck !== (cls === 'foodtruck')) continue;
    equipment += bookValueSek(e.priceSek, bought[id] ?? 1, today);
  }
  // Inredningen i lokalen krogen står i (Torget 0), från flytten eller övertagandet.
  const premises = playerPremisesOf(state);
  const fitOut = cls === 'foodtruck' ? 0 : bookValueSek(PREMISES_MOVE.fitOutSek[premises] ?? 0, state.economy.movedOnDay ?? since, today);
  // Bistrons ombyggnad: lånets långa del (sim/ladder.ts takeOffer), från dagen bistron togs över.
  const refit = reached.bistro !== undefined && state.ladder?.step === 'bistro' ? bookValueSek(state.economy.loan?.longOriginalSek ?? 0, reached.bistro, today) : 0;
  return { inventory: inventory / 1000, equipment: equipment / 1000, fitOut: fitOut / 1000, refit: refit / 1000, buyout };
}

// Nivån: startlånets andra del (lokalen), utan avskrivning.
function levelValue(state: SimulationState): number {
  const cls = state.economy?.businessClass;
  if (!cls) return 0;
  return (startLoanSek(cls) * (1 - DOWNGRADE.inventoryShareOfStartLoan)) / 1000;
}

export interface GoodwillParts {
  weeklyEarningsSek: number;  // veckans resultat efter hyran (kr), före golvet
  reputation: number;         // ryktets andel (0–1)
  regulars: number;           // stamgästernas andel av kvällens gäster
  bookings: number;           // bokningarnas andel av kvällens gäster
  share: number;              // summan, högst VALUATION.transferShareMax
}

function guestsPerEvening(state: SimulationState): number {
  const evenings = state.economy?.weekEvenings?.length ? state.economy.weekEvenings : state.economy?.lastSettlement?.evenings ?? [];
  const served = evenings.filter((e) => e.guests > 0);
  return served.length ? served.reduce((a, e) => a + e.guests, 0) / served.length : 0;
}

function goodwillParts(state: SimulationState): GoodwillParts {
  const cls = state.economy?.businessClass ?? null;
  const recent = (state.economy?.eveningResults ?? []).slice(-EVENING_ECONOMY.forecastEvenings);
  const perEvening = recent.length ? recent.reduce((a, r) => a + r.resultSek, 0) / recent.length : 0;
  const weeklyEarningsSek = cls && recent.length ? perEvening * WEEK.serviceDays - weeklyRentSek(cls, undefined, playerPremisesOf(state)) : 0;
  const guests = guestsPerEvening(state);
  const regulars = guests > 0 ? Math.min(1, truckRegularsTonight(state) / guests) : 0;
  const a = state.answerBookings;
  const booked = a && a.forDay >= state.day.dayNumber ? Math.max(0, a.items.reduce((s, i) => s + i.n, 0)) : 0;
  const bookings = guests > 0 ? Math.min(1, booked / guests) : 0;
  const reputation = Math.max(0, state.reputation);
  return { weeklyEarningsSek, reputation, regulars, bookings, share: Math.min(VALUATION.transferShareMax, reputation + regulars + bookings) };
}

// -------- composite ---------------------------------------------------

export interface Valuation {
  value: number;         // final kSEK — the sell price
  tangible: number;      // inventarier + utrustning + inredning + ombyggnad − lagets kontrakt
  level: number;         // nivån (T0 vagnen, T1 vinbaren och bistron)
  goodwill: number;      // månadens resultat × multipeln × andelen som följer med
  debt: number;          // outstanding loan principal
  multiplier: number;    // goodwillMonths × andelen, så panelen kan visa vad som drev goodwill
  tier: LoanTier | null;
  parts: TangibleParts;
  goodwillParts: GoodwillParts;
  cash: number;          // kSEK on hand — state.cash / 1000 (ORDER 050 §3, 2026-08-10)
}

export function computeValuation(state: SimulationState): Valuation {
  const parts = tangibleParts(state);
  const tangible = parts.inventory + parts.equipment + parts.fitOut + parts.refit - parts.buyout;
  const level = levelValue(state);
  const gp = goodwillParts(state);
  const multiplier = VALUATION.goodwillMonths * gp.share;
  // Gate 6: ingen goodwill på en verksamhet som går med förlust.
  const monthly = (Math.max(0, gp.weeklyEarningsSek) * VALUATION.daysPerMonth) / WEEK.daysPerWeek / 1000;
  const goodwill = monthly * multiplier;
  // ORDER 265 — skulden är v1-lånets återstående belopp (SEK → kSEK); det gamla ORDER 049-lånet är noll.
  const debt = state.loan.principal + (state.economy?.loan?.principalSek ?? 0) / 1000;
  return {
    value: tangible + level + goodwill - debt,
    tangible,
    level,
    goodwill,
    debt,
    multiplier,
    tier: valuationTier(state),
    parts,
    goodwillParts: gp,
    cash: state.cash / 1000
  };
}

// -------- revenue-per-seat + lunch/dinner split for the panel ---------

export interface PanelRevenueReading {
  perSeatPerDay: number;      // kSEK per seat per day, over rolling window
  lunchShare: number;         // 0..1 fraction of rolling revenue from lunch
  dinnerShare: number;
}

export function revenueReading(state: SimulationState): PanelRevenueReading {
  const lunches = state.serviceRevenueRolling.lunch;
  const dinners = state.serviceRevenueRolling.dinner;
  const days = Math.max(lunches.length, dinners.length);
  if (days === 0) {
    return { perSeatPerDay: 0, lunchShare: 0, dinnerShare: 0 };
  }
  let lunchSum = 0, dinnerSum = 0;
  for (let i = 0; i < days; i++) {
    lunchSum += lunches[i] ?? 0;
    dinnerSum += dinners[i] ?? 0;
  }
  const total = lunchSum + dinnerSum;
  const perSeatPerDay = total / days / Math.max(1, TOTAL_SEATS);
  const lunchShare = total > 0 ? lunchSum / total : 0;
  const dinnerShare = total > 0 ? dinnerSum / total : 0;
  return { perSeatPerDay, lunchShare, dinnerShare };
}

export const ROLLING_WINDOW = ROLLING_WINDOW_DAYS;
