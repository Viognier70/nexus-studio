// ORDER 290 — kvällens ekonomi (Vision Owner 2026-09-30, provspel av
// cae53c9): "Under servicen visas kvällskassan, inte företagskontot. Den
// börjar på noll och visar kvällens intäkter. När dörrarna öppnas visas
// kvällens insats: råvaror, personal, DJ, satsningar och kompetens.
// Kvällskassan fylls mot en synlig linje för break-even. Efter servicen
// visas täckningsbidrag, täckningsgrad och kvällens resultat. Resultatet
// förs till företagskontot, eller dras från det vid förlust. Prognos: Med
// det här konceptet klarar du dig {weeks} veckor."
//
// Varje tal läser samma källa som kassan:
// - råvarorna: dagens inköp i kassaboken ('stock'), betalda på morgonen;
// - personalen: kvällens löner (economy.ts dailyWagesSek, dras vid
//   dygnsskiftet) och köksdriften under servicen (reducer.ts
//   costPerMinuteToTick, uppskattad när dörrarna öppnar);
// - DJ, satsningar och kompetens: dagens valda satsningar, med kostnaden
//   när de valdes och deras ekonomiska följd vid dygnsskiftet
//   (activities.ts);
// - räntan: lånets ränta för dagen (dailyInterestSek).
// Kvällskassan är intäkten sedan dörrarna öppnade och raketernas kassa
// (serviceView.ts tonightCashSek). Kvällens resultat är kassan vid
// dagsavslut (dayEndCash, med satsningarnas följd) mot kassan vid gryningen:
// samma tal som nästa morgon, bortsett från köksdriften mellan servicerna.

import type { EveningStake, EveningTransfer, SimulationState, StakeKey } from '../types';
import { EVENING_ECONOMY, INCIDENTS, OPENING, SEASON, SITTING, WEEK } from '../../sim/balance';
import { clockMinutes, doorsOpenMinutes } from '../../sim/clock';
import { calendarFor } from '../../sim/calendar';
import { creditLineSek, dailyInterestSek, dailyWagesSek, dayEndCash, weeklyRentSek } from '../../sim/economy';
import { activityById } from './activities';
import { playerPremisesOf } from '../../sim/districts';

export const DJ_ACTIVITY_ID = 'book-dj';

// Dagens inköp av råvaror (kassabokens 'stock', netto efter återköp), och i
// klasser utan paket råvarorna som betalas när gästen betalar (ORDER 291:
// "kostnaden för det som såldes ska alltid räknas").
export function stockSpentToday(state: SimulationState): number {
  const day = state.day.dayNumber;
  const net = state.ledger.filter((l) => l.day === day && l.category === 'stock').reduce((a, l) => a + l.amount, 0);
  return Math.max(0, -net) + (state.day.ingredientPaidTonight ?? 0);
}

// En satsnings kostnad för kassan i dag: priset när den valdes och den
// ekonomiska följden vid dygnsskiftet (negativ följd är en kostnad).
function activityNetCost(id: string): number {
  const a = activityById(id);
  return a ? a.costSek - a.effect.economic : 0;
}

function activityKey(id: string): StakeKey {
  if (id === DJ_ACTIVITY_ID) return 'dj';
  return EVENING_ECONOMY.competenceActivities.includes(id) ? 'competence' : 'investments';
}

// ORDER 291 — dagens kurser (kompetens), en investering.
export function coursesSekToday(state: SimulationState): number {
  return Math.round(state.day.pickedActivityIds.filter((id) => activityKey(id) === 'competence').reduce((a, id) => a + activityNetCost(id), 0));
}

// Kvällens insats. `overheadSek` är köksdriften under servicen, uppskattad
// av reducern när dörrarna öppnar.
export function eveningStake(state: SimulationState, overheadSek: number): EveningStake {
  // ORDER 291 (Vision Owner 2026-09-30): kvällens insats räknar bara
  // råvaror, personal, DJ och kvällens satsningar. Kurserna (kompetens) är
  // investeringar och står utanför. Räntan och köksdriften räknas till
  // personalen.
  const sums: Record<StakeKey, number> = { ingredients: stockSpentToday(state), staff: dailyWagesSek(state) + Math.max(0, overheadSek) + dailyInterestSek(state.economy.loan), dj: 0, investments: 0, competence: 0, interest: 0 };
  for (const id of state.day.pickedActivityIds) sums[activityKey(id)] += activityNetCost(id);
  const order: StakeKey[] = ['ingredients', 'staff', 'dj', 'investments'];
  const lines = order.filter((k) => sums[k] > 0 || k === 'ingredients' || k === 'staff').map((k) => ({ key: k, sek: Math.round(sums[k]) }));
  return { lines, total: lines.reduce((a, l) => a + l.sek, 0) };
}

// Kvällskassan: notorna sedan servicen öppnade (Designs serviceläget §2:
// "fylls när en nota betalas"). Efter stängningen står kvällens kassa kvar
// (day.tillAtClose).
export function tillSek(state: SimulationState): number {
  const start = state.day.revenueAtServiceStart;
  if (start === null || start === undefined) return state.day.tillAtClose ?? 0;
  return state.revenue - start;
}

// ORDER 298 — kvällskassans prognos: "I den här takten: X kr", räknad på
// kvällens tempo hittills (det som betalats och det som beställts men inte
// betalats än, eftersom gästerna betalar när de går) från dörrarnas öppning,
// uppskrivet till hela kvällen. Visas först efter OPENING.forecastAfterMinutes.
const UNPAID: readonly string[] = ['seated', 'ordering', 'dining', 'paying'];
export function tillForecast(state: SimulationState): number | null {
  if (state.day.period !== 'dinner' || !state.day.doorsOpenedThisService) return null;
  const open = doorsOpenMinutes(state);
  const elapsed = clockMinutes(state) - open;
  if (elapsed < OPENING.forecastAfterMinutes) return null;
  const total = SITTING.serviceEndHour * INCIDENTS.minutesPerHour - open;
  const unpaid = state.guests.reduce((a, g) => a + (UNPAID.includes(g.state) ? g.order?.revenueSek ?? 0 : 0), 0);
  return Math.round(((tillSek(state) + unpaid) / Math.max(1, elapsed)) * total);
}

// Raketernas kassa i kväll (kassabokens 'scenario'), som egen rad efter servicen.
export function incidentCashToday(state: SimulationState): number {
  const day = state.day.dayNumber;
  return state.ledger.filter((l) => l.day === day && l.category === 'scenario').reduce((a, l) => a + l.amount, 0);
}

// ORDER 384A §1 — extrapersonalens kostnad i kväll (kassabokens 'agency').
// Spelaren ska se exakt vad en inringd medhjälpare kostade, på egen rad.
export function agencyCashToday(state: SimulationState): number {
  const day = state.day.dayNumber;
  return -state.ledger.filter((l) => l.day === day && l.category === 'agency').reduce((a, l) => a + l.amount, 0);
}

// Satsningarnas följd som dras eller läggs till vid dygnsskiftet.
function pendingActivityEffects(state: SimulationState): number {
  return state.day.pickedActivityIds.reduce((a, id) => a + (activityById(id)?.effect.economic ?? 0), 0);
}

// Kassan när dagen är slut: efter löner, ränta och satsningarnas följd.
export function accountAfterEvening(state: SimulationState): number {
  // ORDER 292 — när dygnets kostnader är dragna (vid stängningen) är kassan kontot efter.
  if (state.day.dayEndCharged) return state.cash;
  return dayEndCash(state) + pendingActivityEffects(state);
}

// Efter stängningen (reducern, när sopbilen avräknats). Designs serviceläget
// §4: försäljning − råvaror = täckningsbidrag; − resten = kvällens resultat.
// ORDER 291 (Vision Owner: "Ett tal, räknat på ett sätt, på alla skärmar"):
// kontot efter överföringen är kassan vid dagsavslut (accountAfterEvening),
// och resultatet är kontot efter mot kontot i morse, utom kurserna, som är
// investeringar. Samma tal står i kvällens resultat (R1). Personalens rad är
// det som återstår av resten när DJ, satsningar, raketernas kassa och
// sopbilen är räknade: lönerna, köksdriften och räntan.
export function eveningTransfer(state: SimulationState): EveningTransfer {
  const d = state.day;
  const revenueSek = Math.round(tillSek(state));
  // ORDER 389F k4 §1b (Anders 2026-12-16) — miljöavgiften för foodtruckens svinn
  // (TRUCK_WASTE) står också som egen rad. ORDER 278 WASTE är för krogen.
  const restaurantWasteFee = Math.round(state.lastWaste && state.lastWaste.dayNumber === d.dayNumber ? state.lastWaste.feeSek ?? 0 : 0);
  const truckWasteFee = Math.round(state.lastTruckWaste && state.lastTruckWaste.dayNumber === d.dayNumber ? state.lastTruckWaste.wasteFeeSek ?? 0 : 0);
  const wasteFeeSek = restaurantWasteFee + truckWasteFee;
  const variableSek = Math.round(stockSpentToday(state));
  const contributionSek = revenueSek - variableSek;
  const morning = Math.round(d.cashAtDayStart ?? state.cash);
  const after = Math.round(accountAfterEvening(state));
  const byKey = (k: StakeKey) => Math.round(d.pickedActivityIds.filter((id) => activityKey(id) === k).reduce((a, id) => a + activityNetCost(id), 0));
  // ORDER 291 — ett resultat, räknat på ett sätt: kassans förändring över
  // dagen, utom kurserna, som är investeringar. Sopbilen står i resten.
  const coursesSek = byKey('competence');
  const resultSek = after - morning + coursesSek;
  const fixedSek = contributionSek - resultSek;
  const dj = byKey('dj');
  const investments = byKey('investments');
  // Raketernas kassa (positiv eller negativ) står som egen rad i resten.
  const incidents = -Math.round(incidentCashToday(state));
  const before = after - revenueSek + fixedSek;
  return {
    dayNumber: d.dayNumber,
    revenueSek,
    bills: d.billsTonight ?? 0,
    variableSek,
    contributionSek,
    contributionRatio: revenueSek > 0 ? contributionSek / revenueSek : 0,
    fixedSek,
    // ORDER 384A §1 — agency (extrapersonal) bryts ut från staff-raden så spelaren ser vad
    // den inringda medhjälparen kostade.
    rest: (() => {
      const agency = agencyCashToday(state);
      return { staff: fixedSek - dj - investments - incidents - wasteFeeSek - agency, agency, dj, investments, incidents, waste: wasteFeeSek };
    })(),
    coursesSek,
    staffOnShift: state.team.members.filter((m) => !m.isAgency).length,
    resultSek,
    wasteFeeSek,
    breakEvenSek: d.stake?.total ?? 0,
    passedAt: d.tillPassedAt ?? null,
    accountMorningSek: morning,
    accountBeforeSek: before,
    accountAfterSek: after,
    transferSek: after - before
  };
}

// Kvällskassan passerar insatsen (reducern, efter kvällens betalningar):
// klockslaget sparas en gång per kväll.
export function passedStake(state: SimulationState): boolean {
  const stake = state.day.stake?.total ?? 0;
  return stake > 0 && !state.day.tillPassedAt && tillSek(state) >= stake;
}

// Prognosen: hur många veckor kassan och kreditramen räcker med kvällarnas
// resultat, hyran och amorteringen. null = konceptet bär sig resten av
// säsongen.
export function forecastWeeks(state: SimulationState): number | null {
  const recent = (state.economy.eveningResults ?? []).slice(-EVENING_ECONOMY.forecastEvenings);
  if (recent.length === 0) return null;
  const perEvening = recent.reduce((a, r) => a + r.resultSek, 0) / recent.length;
  const loan = state.economy.loan;
  const amortisation = loan && loan.weeksLeft > 0 ? loan.principalSek / loan.weeksLeft : 0;
  const weeklyNet = perEvening * WEEK.serviceDays - weeklyRentSek(state.economy.businessClass, calendarFor(state.day.dayNumber).week, playerPremisesOf(state)) - amortisation;
  if (weeklyNet >= 0) return null;
  // ORDER 400 (Anders 2026-12-18) — ingen fast speltid; använd lånets
  // amorteringshorisont i stället för säsongens återstod.
  const weeksLeft = loan && loan.weeksLeft > 0 ? loan.weeksLeft : Math.max(0, SEASON.weeks - calendarFor(state.day.dayNumber).week);
  const room = accountAfterEvening(state) + creditLineSek(state);
  const weeks = Math.max(0, Math.floor(room / -weeklyNet));
  return weeks >= weeksLeft ? null : weeks;
}
