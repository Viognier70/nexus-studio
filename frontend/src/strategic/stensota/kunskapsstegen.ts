// ORDER 350H2 (Anders 2026-12-03) — Kunskapsstegen i Gastronomiska Teatern.
// ORDER 350L (Anders 2026-12-04) — spelbar från början till slut: väljer nio frågor, hanterar
// Stanna/Gå vidare och tillbaka-till-säkra-steg, delar ut rykte + publicitet vid avslut.
//
// Öppnas som i dag (silver i två paviljonger). En körning i veckan. Nio steg som stiger från
// brons till platina och blandar paviljonger + format. Efter varje rätt svar: *stanna och säkra*
// eller *gå vidare*. Fel svar: tillbaka till senaste säkra steg (0, 3 eller 6). Belöningen är
// rykte + publicitet proportional till nådda steg — inte krediter.

import type { PavilionKey, SimulationState } from '../types';
import type { QuestionLevel } from '../knowledge/questionFormats';
import { authoredQuestions } from '../knowledge/questionBank';
import { allForlopp } from '../knowledge/forloppRegistry';
import { createRng } from '../util/rng';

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

// ORDER 350L — stegsekvensen per index (nio steg: brons → silver → guld, tre vardera).
// Platina (steg 7-8) tar guldfrågor: silver/platina har ännu inga egna.
export const STEP_LEVELS: readonly QuestionLevel[] = [
  'brons', 'brons', 'brons',
  'silver', 'silver', 'silver',
  'guld', 'guld', 'guld'
];

/** Dra nio frågor för Kunskapsstegen: tre brons, tre silver, tre guld. Blandar paviljongerna.
 *  Inkluderar också förlopp (brons, Metodköket/Stensöta) där nivån tillåter. */
export function drawKunskapsstegenQuestions(state: SimulationState): { ids: string[]; rngState: number } {
  const rng = createRng(state.rngState);
  const ids: string[] = [];
  const bank = authoredQuestions();
  const forlopp = allForlopp();
  // En urvalspool per nivå. Förlopp (brons) räknas som brons.
  const poolByLevel: Record<QuestionLevel, string[]> = {
    brons: [
      ...bank.filter((q) => q.level === 'brons' && !q.placeholder).map((q) => q.id),
      ...forlopp.filter((q) => q.level === 'brons').map((q) => q.id)
    ],
    silver: bank.filter((q) => q.level === 'silver' && !q.placeholder).map((q) => q.id),
    guld: bank.filter((q) => q.level === 'guld' && !q.placeholder).map((q) => q.id),
    platina: bank.filter((q) => q.level === 'platina' && !q.placeholder).map((q) => q.id)
  };
  // Fyll per steg. Fallback till lägre nivå om silver/guld är tomma.
  for (const level of STEP_LEVELS) {
    const order: QuestionLevel[] = [level, 'silver', 'brons'];
    let picked: string | null = null;
    for (const lv of order) {
      const pool = poolByLevel[lv].filter((id) => !ids.includes(id));
      if (pool.length > 0) {
        picked = pool[Math.floor(rng.next() * pool.length)];
        break;
      }
    }
    // Ingen fråga finns (osannolikt): använd första återstående oavsett nivå.
    if (!picked) {
      const any = [...poolByLevel.brons, ...poolByLevel.silver, ...poolByLevel.guld].filter((id) => !ids.includes(id));
      picked = any[0] ?? '';
    }
    ids.push(picked);
  }
  return { ids, rngState: rng.state };
}
