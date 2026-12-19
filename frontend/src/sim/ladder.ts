// ORDER 315a — karriärstegen (Anders 2026-10-07, BESLUT del 2; förslaget
// documentation/architecture/ORDER_315_FORSLAG.md §1).
//
// Spelaren går stegen foodtruck → vinbar → bistro. Kraven för nästa steg är
// kassan vid dagens slut, byns rykte och medaljerna (balance.ts LADDER). När
// de är uppfyllda kommer Åsas erbjudande (ORDER 315b del 2: vid dörren efter
// stängning, Designs D7; annars på morgonen): "Ta över" eller "Inte
// än". "Inte än" kostar inget och erbjudandet står kvar; spelaren kan stanna
// i foodtrucken hela säsongen. Åsa äger inte huset: hon förmedlar erbjudandet
// och har nycklarna.
//
// Köpet: insatsen ur kassan är en andel av stegets veckogolv, resten lånas
// (som uppgraderingen). Ryktet följer med oförändrat. Bistron byggs om i
// vinbarens hus: vinbarens lån står kvar och ombyggnaden lånas till.
// Stjärnan delas bara ut från bistron (LadderStep.starsPossible).

import type { BusinessClassId } from './balance';
import { FLOOR, FOODTRUCK, FOODTRUCK_LOAN, LADDER, MEDAL_LEVELS, ECONOMY, LOAN, PREMISES_MOVE, TEAM_BY_CLASS } from './balance';
import { teamForClass } from '../strategic/simulation/team';
import { ladderOf, nextStep, refitClosedToday, stepSpec, type LadderOffer, type LadderState, type PlayableStep, type StepRequirement } from './ladderStep';
export * from './ladderStep';
import type { PavilionKey, SimulationState } from '../strategic/types';
import { changeClass, floorPercent, openFirstBusiness } from './economy';
import { followingRegularsAtTakeover, type PremisesId } from './districts';
import { introductionStep } from './introduction';
import { applyCashDelta, postLedger } from '../strategic/simulation/cashReading';
import { strings } from '../content/strings';

export function requirementFor(step: PlayableStep): StepRequirement | null {
  return LADDER.requirements[step] ?? null;
}

/** ORDER 315c — klarade situationer i foodtrucken (halvt grepp räknas som FOODTRUCK.halfGripCounts). */
export function truckSituations(state: Pick<SimulationState, 'ladder'>): number {
  return state.ladder?.truckSituations ?? 0;
}

/** ORDER 315c — kvällar i foodtrucken (FOODTRUCK.offerMinEvenings). */
export function truckEvenings(state: Pick<SimulationState, 'ladder'>): number {
  return state.ladder?.truckEvenings ?? 0;
}

/** Bokför en avslutad situation i foodtrucken (sim/incidents.ts). Muterar draft. */
export function countTruckSituation(draft: SimulationState, cleared: boolean, half: boolean): void {
  if (draft.economy.businessClass !== 'foodtruck' || !cleared) return;
  const ladder = ladderOf(draft);
  if (!ladder) return;
  draft.ladder = { ...ladder, truckSituations: (ladder.truckSituations ?? 0) + (half ? FOODTRUCK.halfGripCounts : 1) };
}

const rank = (level: string | undefined) => (level ? MEDAL_LEVELS.indexOf(level as (typeof MEDAL_LEVELS)[number]) + 1 : 0);

/** Vilka krav som saknas för steget (tom lista: uppfyllda). */
export function missingFor(state: SimulationState, step: PlayableStep): Array<'cash' | 'reputation' | 'medals' | 'situations' | 'evenings'> {
  const req = requirementFor(step);
  if (!req) return [];
  const out: Array<'cash' | 'reputation' | 'medals' | 'situations' | 'evenings'> = [];
  // ORDER 315c (Anders 2026-10-07) — vinbaren kräver klarade situationer i foodtrucken.
  if (step === 'vinbar' && truckSituations(state) < FOODTRUCK.offerMinSituations) out.push('situations');
  if (step === 'vinbar' && truckEvenings(state) < FOODTRUCK.offerMinEvenings) out.push('evenings');
  if (state.cash < req.cashSek) out.push('cash');
  if (state.reputation < req.reputationAtLeast) out.push('reputation');
  if (!req.medalsRequired.every((m) => rank(state.medals[m.pavilion as PavilionKey]) >= rank(m.level))) out.push('medals');
  return out;
}

/** Stegets normala veckointäkt (klassens gånger stegets faktor). */
function weeklyRevenueSek(step: PlayableStep): number {
  const spec = stepSpec(step);
  return ECONOMY.normalWeeklyRevenueSek[spec.businessClass] * spec.revenueFactor;
}

/** Insatsen ur kassan: en andel av stegets veckogolv. */
export function depositSek(step: PlayableStep, medals: SimulationState['medals']): number {
  const spec = stepSpec(step);
  const floor = (floorPercent(spec.businessClass, medals) / FLOOR.percentBase) * weeklyRevenueSek(step);
  return Math.round(floor * LADDER.depositShareOfWeekFloor);
}

/** Lånet vid köpet: stegets startlån (för bistron ombyggnaden, som läggs till vinbarens). */
export function purchaseLoanSek(step: PlayableStep): number {
  return Math.round(weeklyRevenueSek(step) * ECONOMY.startLoanWeeksOfRevenue);
}

/** ORDER 388 F §1 — stegets pris = insats + köpelån. */
export function stepPriceSek(step: PlayableStep, medals: SimulationState['medals']): number {
  return depositSek(step, medals) + purchaseLoanSek(step);
}

/** ORDER 388 F §2 — banken lånar högst LADDER.maxLoanShareOfPrice × priset. */
export function maxBankLoanSek(step: PlayableStep, medals: SimulationState['medals']): number {
  return Math.round(stepPriceSek(step, medals) * LADDER.maxLoanShareOfPrice);
}


/**
 * Vid dagens slut: kommer Åsas erbjudande om nästa steg? Ett erbjudande som
 * redan står (erbjudet eller avböjt) står kvar.
 */
export function offerAtNight(state: SimulationState): SimulationState {
  const ladder = ladderOf(state);
  if (!ladder || (state.economy.risk?.closedWeek ?? null) !== null) return state;
  const to = nextStep(ladder.step);
  if (!to || (ladder.offer && ladder.offer.to === to)) return state.ladder ? state : { ...state, ladder };
  if (missingFor(state, to).length > 0) return state.ladder ? state : { ...state, ladder };
  const offer: LadderOffer = { to, depositSek: depositSek(to, state.medals), loanSek: purchaseLoanSek(to), state: 'offered', offeredOnDay: state.day.dayNumber };
  return { ...state, ladder: { ...ladder, offer } };
}

/**
 * ORDER 315b del 2 — Designs D7 (ownerOffer.ts): Åsa kommer till dörren efter
 * stängning den kväll kraven är klara, aldrig mitt i servicen. Muterar draft;
 * sant när ett nytt erbjudande kom i kväll (då blir det inget fika, D7
 * afterHoursFika.ts FIKA_RULES.notWith).
 */
export function offerAtClose(draft: SimulationState): boolean {
  // ORDER 315c — kvällen räknas innan kraven prövas (golvet i tid för vinbaren).
  if (draft.economy.businessClass === 'foodtruck') {
    const l = ladderOf(draft);
    if (l) draft.ladder = { ...l, truckEvenings: (l.truckEvenings ?? 0) + 1 };
  }
  const before = ladderOf(draft)?.offer ?? null;
  const after = offerAtNight(draft);
  const offer = after.ladder?.offer ?? null;
  if (!offer || offer === before) return false;
  draft.ladder = { ...after.ladder!, offer: { ...offer, atDoor: true } };
  return true;
}

/** Kom erbjudandet vid dörren i kväll? (kvällens steg 'offer') */
export function offerAtDoorTonight(state: SimulationState): LadderOffer | null {
  const offer = ladderOf(state)?.offer ?? null;
  return offer && offer.atDoor && offer.offeredOnDay === state.day.dayNumber && state.day.period === 'evening' ? offer : null;
}

/** Ombyggnadens dag (1 …) och antalet dagar, eller null. */
export function refitProgress(state: Pick<SimulationState, 'ladder' | 'day'>): { day: number; of: number } | null {
  const r = state.ladder?.refit;
  if (!r || !refitClosedToday(state)) return null;
  return { day: state.day.dayNumber - r.fromDay + 1, of: r.untilDay - r.fromDay + 1 };
}

/**
 * ORDER 315b — inträdet: när spelaren klarat inträdesprovet i introduktionen
 * erbjuder Åsa foodtrucken vid Torget (ersätter bankens val av första
 * verksamhet). Ingen insats och inget lån.
 */
export function introOffer(state: SimulationState): LadderOffer | null {
  if (introductionStep(state) !== 'bank') return null;
  return { to: 'foodtruck', depositSek: 0, loanSek: 0, state: state.introduction?.truckDeclined ? 'declined' : 'offered', offeredOnDay: state.day.dayNumber };
}

/** Erbjudandet som står nu: nästa steg, eller foodtrucken i introduktionen. */
export function currentOffer(state: SimulationState): LadderOffer | null {
  return ladderOf(state)?.offer ?? introOffer(state);
}

/** ORDER 315b — foodtrucken öppnas: utan lån, laget kocken (spelaren) och medhjälparen.
 *  ORDER 360L §3 — köket sätts INTE här; lyckohjulet (WheelOfCuisine) kör efter LADDER_TAKE
 *  och sätter foodtruckCuisine via SET_TRUCK_CUISINE. Spelaren ser hjulet innan namnet skrivs.
 *  ORDER 360L §2 — lånet är ordern:s "större lån beroende på provresultat och antalet medaljer".
 *  Räknas ur state.introduction?.bestExamCorrect (6/7/8) + medaljantal.
 */
export function openFoodtruck(state: SimulationState): SimulationState {
  const opened = openFirstBusiness(state, 'foodtruck');
  const loanSek = foodtruckLoanSek(state);
  // ORDER 388 B §4 — genvägen (ingen medalj) startar på Magasinsgatan;
  // med medalj startar vagnen på Torget.
  const startSpot = countMedals(state) === 0 ? 'magasinsgatan' : 'torget';
  // ORDER 402 Del 1 (Anders 2026-12-19): insatsen dras när spelaren köper
  // foodtrucken. Genvägens lån täcker exakt insatsen (5 000 kr), kunskaps-
  // vägens större lån ger marginal för inköp och satsningar.
  const depositSek = FOODTRUCK.depositSek;
  return {
    ...opened,
    // Foodtruckens lag: spelaren vid grillen (kocken) och medhjälparen.
    team: teamForClass(state.team, TEAM_BY_CLASS.roles.foodtruck, false, state.day.dayNumber),
    economy: {
      ...opened.economy,
      loan: loanSek > 0 ? { originalSek: loanSek, principalSek: loanSek, weeksLeft: LOAN.amortisationWeeks } : null,
      truckSpot: startSpot,
      // ORDER 388 A §4 — markera genvägs-spelaren för topUpAfterShortcut.
      tookShortcut: countMedals(state) === 0
    },
    cash: opened.cash + loanSek - depositSek,
    ladder: { step: 'foodtruck', reachedOnDay: { foodtruck: state.day.dayNumber }, offer: null }
  };
}

/** ORDER 360L §2 + ORDER 388A — lån vid foodtruck-start efter resultat och medaljantal.
 *   Grundlån (6/8, en medalj): FOODTRUCK_LOAN.baseSek (10 000 kr efter ORDER 388A).
 *   Varje extra rätt och extra medalj ger ytterligare steg. Genvägen (utan medalj):
 *   FOODTRUCK_LOAN.shortcutSek (5 000 kr).
 */
export function foodtruckLoanSek(state: SimulationState): number {
  const held = countMedals(state);
  // ORDER 388A §2 — ingen medalj alls: genvägens lån.
  if (held === 0) return FOODTRUCK_LOAN.shortcutSek;
  const best = state.introduction?.bestExamCorrect ?? FOODTRUCK_LOAN.baseRightsToPass;
  const extraRight = Math.max(0, Math.min(FOODTRUCK_LOAN.maxExtraRights, best - FOODTRUCK_LOAN.baseRightsToPass));
  const extraMedals = Math.max(0, Math.min(FOODTRUCK_LOAN.maxExtraMedals, held - FOODTRUCK_LOAN.baseMedals));
  return FOODTRUCK_LOAN.baseSek + extraRight * FOODTRUCK_LOAN.perExtraRightSek + extraMedals * FOODTRUCK_LOAN.perExtraMedalSek;
}

/** ORDER 388A §4 — mellanskillnaden som banken erbjuder när genvägs-spelaren
 *  får sin första medalj. Returnerar beloppet (eller 0 om inget erbjudande).
 *  Räknar: full-kunskapsvägens lån för nuvarande medalj + prov-resultat MINUS
 *  shortcutSek som redan lånats. Erbjudandet gäller en gång (lagras i state).
 */
export function foodtruckLoanTopUpSek(state: SimulationState): number {
  if (!FOODTRUCK_LOAN.topUpAfterShortcut) return 0;
  const held = countMedals(state);
  if (held === 0) return 0;
  // Kunskapsvägens lån för dagens tal + medaljantal (utan shortcut-grenen):
  const best = state.introduction?.bestExamCorrect ?? FOODTRUCK_LOAN.baseRightsToPass;
  const extraRight = Math.max(0, Math.min(FOODTRUCK_LOAN.maxExtraRights, best - FOODTRUCK_LOAN.baseRightsToPass));
  const extraMedals = Math.max(0, Math.min(FOODTRUCK_LOAN.maxExtraMedals, held - FOODTRUCK_LOAN.baseMedals));
  const knowledgePath = FOODTRUCK_LOAN.baseSek + extraRight * FOODTRUCK_LOAN.perExtraRightSek + extraMedals * FOODTRUCK_LOAN.perExtraMedalSek;
  return Math.max(0, knowledgePath - FOODTRUCK_LOAN.shortcutSek);
}

/** Antalet medaljer spelaren håller (används av foodtruckLoanSek och WheelGate.tsx). */
export function countMedals(state: Pick<SimulationState, 'medals'>): number {
  let n = 0;
  for (const p in state.medals) if (state.medals[p as PavilionKey]) n += 1;
  return n;
}

/**
 * Kan spelaren ta erbjudandet nu? På morgonen, eller vid dörren den kväll
 * erbjudandet kom (ORDER 315b del 2); insatsen ska finnas i kassan.
 */
export function canTakeOffer(state: SimulationState): 'ok' | 'none' | 'notMorning' | 'cash' {
  const offer = currentOffer(state);
  if (!offer) return 'none';
  if (state.day.period !== 'morning' && !offerAtDoorTonight(state)) return 'notMorning';
  if (state.cash < offer.depositSek) return 'cash';
  return 'ok';
}

/** "Ta över": köpet (insatsen och lånet) och nästa steg. ORDER 333 D: när vinbaren tas över väljer spelaren lokal
 *  (sim/districts.ts PREMISES); utan val Torget, som förut. Ombyggnaden till bistron sker i samma lokal. */
export function takeOffer(state: SimulationState, premises?: PremisesId): SimulationState {
  if (canTakeOffer(state) !== 'ok') return state;
  if (introOffer(state)) return openFoodtruck(state);
  const ladder: LadderState = ladderOf(state)!;
  const offer: LadderOffer = ladder.offer!;
  const toSpec = stepSpec(offer.to);
  const fromClass: BusinessClassId | null = state.economy.businessClass;
  let next: SimulationState;
  if (fromClass !== toSpec.businessClass) {
    // Ny verksamhet (foodtrucken → vinbaren): klassbytet med den nya lokalens
    // lån och lag; ryktet följer med oförändrat.
    // Insatsen är klassens (stegets faktor är 1 för vinbaren).
    const changed = changeClass(state, toSpec.businessClass, false);
    next = { ...changed, reputation: state.reputation * LADDER.reputationFactorOnPurchase };
    // ORDER 336 C — en del av stamgästerna från Magasinsgatan följer med (sim/districts.ts followingRegularsAtTakeover).
    if (toSpec.businessClass === 'vinbar') next = { ...next, economy: { ...next.economy, premises: premises ?? 'torget', followingRegulars: followingRegularsAtTakeover(state) } };
    // ORDER 340 A — inredningen i en annan lokal än Torget: på lånet eller ur kassan (balance.ts PREMISES_MOVE).
    if (toSpec.businessClass === 'vinbar') next = payFitOut(next, premises ?? 'torget');
  } else {
    // Ombyggnad i samma hus (vinbaren → bistron): insatsen ur kassan och
    // ombyggnaden till lånet.
    next = { ...state, ledger: [...state.ledger] };
    applyCashDelta(next, -offer.depositSek);
    postLedger(next, { category: 'other', amount: -offer.depositSek, cause: strings.economy.ledger.deposit });
    const loan = state.economy.loan;
    next.economy = {
      ...state.economy,
      // ORDER 341 B (Anders 2026-10-23: "Bistrons ombyggnad betalas av över längre tid än säsongen") — ombyggnaden är
      // lånets långa del: räntan och amorteringen över LADDER.refitPaybackWeeks (economy.ts dailyInterestSek, settleWeek).
      loan: loan
        ? { ...loan, originalSek: loan.originalSek + offer.loanSek, principalSek: loan.principalSek + offer.loanSek,
            longOriginalSek: (loan.longOriginalSek ?? 0) + offer.loanSek, longPrincipalSek: (loan.longPrincipalSek ?? 0) + offer.loanSek, longWeeksLeft: LADDER.refitPaybackWeeks }
        : { originalSek: offer.loanSek, principalSek: offer.loanSek, weeksLeft: LOAN.amortisationWeeks, longOriginalSek: offer.loanSek, longPrincipalSek: offer.loanSek, longWeeksLeft: LADDER.refitPaybackWeeks }
    };
    // Dagens resultat räknar inte insatsen (på kvällen är resultatet redan räknat).
    if (state.day.period === 'morning') next.day = { ...next.day, cashAtDayStart: (state.day.cashAtDayStart ?? state.cash) - offer.depositSek };
  }
  // ORDER 315b del 2 — ombyggnaden i samma hus: stängt LADDER.refitDays dagar
  // från dagen efter (i kväll) eller från i dag (på morgonen).
  const rebuild = fromClass === toSpec.businessClass && LADDER.refitDays > 0;
  const fromDay = state.day.period === 'morning' ? state.day.dayNumber : state.day.dayNumber + 1;
  return {
    ...next,
    ladder: {
      step: offer.to, reachedOnDay: { ...ladder.reachedOnDay, [offer.to]: state.day.dayNumber }, offer: null,
      refit: rebuild ? { fromDay, untilDay: fromDay + LADDER.refitDays - 1 } : null
    }
  };
}

/** ORDER 341 C (Anders 2026-10-23: "Flytta igen") — kan krogen flyttas till lokalen i dag? På morgonen, för krogen i en
 *  lokal (vinbaren och bistron, inte vagnen), till en annan lokal än den den står i, och inte under ombyggnaden. */
export function canMovePremises(state: SimulationState, premises: PremisesId): 'ok' | 'notMorning' | 'noPremises' | 'same' | 'refit' {
  if (state.day.period !== 'morning') return 'notMorning';
  if (state.economy.businessClass !== 'vinbar') return 'noPremises';
  if ((state.economy.premises ?? 'torget') === premises) return 'same';
  if (refitClosedToday(state)) return 'refit';
  return 'ok';
}

/** ORDER 341 C — flytten under säsongen: lokalen byts i dag och inredningen betalas som vid övertagandet (payFitOut).
 *  Stamgästerna följer med krogen. economy.moves räknar flyttarna. */
export function movePremises(state: SimulationState, premises: PremisesId): SimulationState {
  if (canMovePremises(state, premises) !== 'ok') return state;
  const moved = { ...state, economy: { ...state.economy, premises, moves: (state.economy.moves ?? 0) + 1, movedOnDay: state.day.dayNumber } };
  return payFitOut(moved, premises);
}

/** ORDER 340 A — inredningen för lokalen (0 vid Torget). */
export function fitOutSek(premises: PremisesId): number {
  return PREMISES_MOVE.fitOutSek[premises] ?? 0;
}

/** ORDER 340 A — inredningen betalas: läggs på lånet (amorteras med det) eller dras ur kassan (PREMISES_MOVE.fitOutPayment). */
function payFitOut(state: SimulationState, premises: PremisesId): SimulationState {
  const sek = fitOutSek(premises);
  if (sek <= 0) return state;
  if (PREMISES_MOVE.fitOutPayment === 'cash') {
    const next = { ...state, ledger: [...state.ledger] };
    applyCashDelta(next, -sek);
    postLedger(next, { category: 'other', amount: -sek, cause: strings.economy.ledger.fitOut });
    if (state.day.period === 'morning') next.day = { ...next.day, cashAtDayStart: (state.day.cashAtDayStart ?? state.cash) - sek };
    return next;
  }
  const loan = state.economy.loan;
  return {
    ...state,
    economy: {
      ...state.economy,
      loan: loan
        ? { ...loan, originalSek: loan.originalSek + sek, principalSek: loan.principalSek + sek }
        : { originalSek: sek, principalSek: sek, weeksLeft: LOAN.amortisationWeeks },
      // ORDER 341 C — med flyttarna: all inredning som lagts på lånet.
      fitOutSek: (state.economy.fitOutSek ?? 0) + sek
    }
  };
}

/** "Inte än": erbjudandet står kvar. */
export function declineOffer(state: SimulationState): SimulationState {
  const intro = introOffer(state);
  if (intro) return intro.state === 'declined' ? state : { ...state, introduction: { ...state.introduction!, truckDeclined: true } };
  const ladder = ladderOf(state);
  if (!ladder?.offer || ladder.offer.state === 'declined') return state;
  return { ...state, ladder: { ...ladder, offer: { ...ladder.offer, state: 'declined' } } };
}
