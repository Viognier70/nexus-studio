// ORDER 267 (Nexus v1 etapp 5) — introduktionen.
//
// Speldesign > Ramar för version 1 > Introduktionen: "Spelet börjar med
// bussen till Grythyttan i förstaperson (VS001). En mentor från Campus
// möter spelaren och följer henne genom första dagen: ett övningsbesök,
// ett prov och bankmötet. Målet är att en ny spelare står i sin första
// verksamhet inom 20 minuter."
//
// ORDER 300 §4: bussen (VS001) är borttagen ur starten. Härifrån börjar
// introduktionen i strategiska spelet, måndag morgon vecka 1, utan
// verksamhet och utan lån. Stegen härleds ur tillståndet:
//   practice — inget övningsbesök gjort ännu
//   exam     — övat, ingen medalj ännu
//   bank     — minst en medalj, ingen verksamhet ännu
// När banken öppnat den första verksamheten tas introduktionen bort
// (sim/economy.ts openFirstBusiness). Besöken under introduktionen tar
// ingen schemaplats (F33), så ett underkänt prov kan göras om samma
// morgon.

import { ALL_PAVILIONS, initialEconomy } from './economy';
import { LOAN } from './balance';
import type { PlayerRegistration, SimulationState } from '../strategic/types';

export type IntroductionStep = 'practice' | 'exam' | 'bank';

export function introductionStep(s: SimulationState): IntroductionStep | null {
  if (!s.introduction || s.economy.businessClass !== null) return null;
  if (ALL_PAVILIONS.some((p) => s.medals[p])) return 'bank';
  return s.introduction.practiced ? 'exam' : 'practice';
}

export function inIntroduction(s: SimulationState): boolean {
  return introductionStep(s) !== null;
}

/** ORDER 313 §2 — har spelaren klarat ett prov (minst en medalj)? */
export function firstExamPassed(s: SimulationState): boolean {
  return ALL_PAVILIONS.some((p) => s.medals[p]);
}

/**
 * ORDER 313 §2 (Anders 2026-10-06) — spelaren börjar från noll: före det
 * första klarade provet går det inte att investera eller satsa. Låst är
 * satsningarna på morgonen, butiken och "Stå för ditt svar".
 */
export function investLocked(s: SimulationState): boolean {
  return !!s.startLocked && !firstExamPassed(s);
}

// Ett nytt spel efter registreringen (ORDER 300 §4: startskärmen → namn
// och samtycke → första morgonen): ingen verksamhet, inget lån.
export function beginIntroduction(s: SimulationState, player?: PlayerRegistration): SimulationState {
  return {
    ...s,
    ...(player ? { player } : {}),
    introduction: { practiced: false },
    startLocked: true,
    // ORDER 400 (Anders 2026-12-18) — ingen fast speltid; lånet amorteras
    // över LOAN.amortisationWeeks (fast 8-veckors-fönster) oavsett när det tas.
    economy: initialEconomy(null, LOAN.amortisationWeeks, s.economy.weekRevenueStartSek)
  };
}

// Ett avslutat övningsbesök under introduktionen.
export function afterVisitClosed(before: SimulationState, after: SimulationState): SimulationState {
  if (!after.introduction || after.introduction.practiced) return after;
  if (before.pavilionVisit?.mode !== 'practice' || before.pavilionVisit.result === null) return after;
  return { ...after, introduction: { ...after.introduction, practiced: true } };
}
