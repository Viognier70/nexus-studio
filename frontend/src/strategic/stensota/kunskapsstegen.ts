// ORDER 350H2 (Anders 2026-12-03) — Kunskapsstegen i Gastronomiska Teatern.
//
// Öppnas som i dag (silver i två paviljonger). En körning i veckan. Nio steg som stiger från
// brons till platina och blandar paviljonger + format. Efter varje rätt svar: *stanna och säkra*
// eller *gå vidare*. Fel svar: tillbaka till senaste säkra steg (0, 3 eller 6). Belöningen är
// rykte + publicitet proportional till nådda steg — inte krediter.

import type { PavilionKey, SimulationState } from '../types';

export interface KunskapsstegenState {
  /** Veckan som den här körningen hör till (dayNumber vid start). */
  weekStarted: number;
  /** Steget spelaren står på just nu (0..NUM_STEPS). 0 = inte startat. */
  step: number;
  /** Senaste säkra steg. Starts at 0; sätts vid SAFE_STEPS när spelaren väljer Stanna. */
  safeStep: number;
  /** Är körningen avslutad? Spelaren stannade frivilligt eller nådde platina. */
  completed: boolean;
}

export const NUM_STEPS = 9;
/** Säkra steg: när spelaren väljer Stanna låses nivån. */
export const SAFE_STEPS = [0, 3, 6, NUM_STEPS] as const;

/** Rykte- och publicitetsbelöning per steg. Används av dailyGuestCap när Kunskapsstegen
 *  klarats under veckan (se "guestsCameFromTeater" i economy). */
export const STEG_REWARD = {
  reputationPerStep: 0.015,    // 9 steg × 1.5% = 13.5% rykte-boost en vecka
  guestBuzzDays: 3,            // de närmaste tre servicedagarna
  guestBuzzPerStep: 0.03       // 9 steg × 3% gästflöde per servicedag
} as const;

/** Går det att starta en körning? */
export function canStartKunskapsstegen(state: SimulationState): boolean {
  // Silver i minst två paviljonger (balance.ts PAVILIONS.theatreUnlock).
  const medals = state.medals;
  const silverPlus = ['silver', 'guld', 'platina'];
  const pavs: PavilionKey[] = ['stensota', 'metodkoket', 'maltidbiblioteket', 'kalastorget', 'gastronomiskateatern'];
  const silverCount = pavs.filter((p) => silverPlus.includes(medals[p] ?? '')).length;
  if (silverCount < 2) return false;
  // En körning i veckan.
  const current = state.kunskapsstegen;
  if (current && !current.completed) return false;
  if (current) {
    const weeksAgo = Math.floor((state.day.dayNumber - current.weekStarted) / 7);
    if (weeksAgo < 1) return false;
  }
  return true;
}

/** Returnerar nästa safeStep om spelaren stannar vid givet steg. */
export function nextSafeStep(step: number): number {
  const descending = [...SAFE_STEPS].reverse();
  return descending.find((s) => s <= step) ?? 0;
}
