// ORDER 384D (Anders 2026-12-11, A2) — Verksamhetens värde.
//
// A2: "Verksamhetens värde = tillgångar + affärens värde (7-dagars genomsnittlig
// vinst × 2–6 multiplikator)." Multiplikatorn speglar rykte, kunskap, stämning
// och hållbarhet — det är de fyra kapital spelaren bygger upp.
//
// Formeln är avsiktligt enkel och kalibreringsbar. Multiplikatorn ligger på
// (2, 6) linjärt skalad ur ett genomsnitt av fyra 0-1-signaler. En foodtruck
// med 7-dagars vinst 2 000 kr/dag och alla signaler = 0,5 har alltså
// värde = kassa − skuld + (2 000 × 7 × 4) = kassa − skuld + 56 000 kr.
// Siffrorna är orientering, inte dogma — kalibreringen förväntas pekas om
// av Anders efter 20-seeds-körningen (dokumenterad separat i 384D rapport).
//
// Fält som läses: state.cash, state.economy.loan.principalSek (+ longPrincipalSek),
// state.economy.eveningResults (dayNumber + resultSek), state.reputation,
// state.medals, state.sustainabilityLevels.

import { ALL_PAVILIONS } from '../../sim/economy';
import { MEDAL_LEVELS } from '../../sim/balance';
import type { SimulationState } from '../types';

export interface BusinessValue {
  /** Kassa minus lån (principal + långlån). */
  assetsSek: number;
  /** 7-dagars snitt av resultSek. 0 om det inte finns kvällar att räkna på. */
  avg7DayProfitSek: number;
  /** Multiplikator i intervallet [MIN, MAX]. */
  multiplier: number;
  /** avg7DayProfitSek × 7 × multiplier — "affärens värde" i orderns ord. */
  goodwillSek: number;
  /** Totalt värde (assets + goodwill). */
  totalSek: number;
  /** Debugvärden så UI kan visa multiplikatorns delar om det behövs. */
  parts: {
    reputation: number;
    knowledge: number;
    mood: number;
    sustainability: number;
  };
}

export const MULTIPLIER_MIN = 2;
export const MULTIPLIER_MAX = 6;
/** Antal dagar vi snittar vinsten över. A2 säger sju. */
export const AVG_WINDOW_DAYS = 7;

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function knowledgeShare(medals: SimulationState['medals']): number {
  // Varje medalj ger (rank / topprank) där topprank = antalet medaljnivåer.
  const top = MEDAL_LEVELS.length;
  const total = ALL_PAVILIONS.length * top;
  const got = ALL_PAVILIONS.reduce((a, p) => {
    const lvl = medals[p];
    if (!lvl) return a;
    return a + (MEDAL_LEVELS.indexOf(lvl) + 1);
  }, 0);
  return total > 0 ? clamp01(got / total) : 0;
}

function sustainabilityShare(state: SimulationState): number {
  const s = state.sustainabilityLevels?.levels;
  if (!s) return 0.5;
  // Nivåerna är 0-10. Snitta och normera.
  return clamp01((s.social + s.economic + s.ecological) / 30);
}

function moodShare(state: SimulationState): number {
  // Stämningen: aktiv guestBuzz räknas som ett lyft. Factor > 1 ger bonus,
  // < 1 ger drag. Ingen pågående buzz → neutral (0,5).
  const today = state.day.dayNumber;
  const buzzes = (state.guestBuzz ?? []).filter((b) => today >= b.fromDay && today <= b.untilDay);
  if (buzzes.length === 0) return 0.5;
  const factor = buzzes.reduce((a, b) => a * b.factor, 1);
  // factor = 1 → 0,5; factor 0,6 → 0; factor 1,4 → 1 (clamp).
  return clamp01((factor - 0.6) / 0.8);
}

/** Verksamhetens värde enligt A2. */
export function businessValue(state: SimulationState): BusinessValue {
  const loan = state.economy.loan;
  const debt = loan ? loan.principalSek + (loan.longPrincipalSek ?? 0) : 0;
  const assetsSek = state.cash - debt;

  const today = state.day.dayNumber;
  const window = (state.economy.eveningResults ?? []).filter((r) => today - r.dayNumber < AVG_WINDOW_DAYS);
  const avg7DayProfitSek = window.length > 0 ? Math.round(window.reduce((a, r) => a + r.resultSek, 0) / window.length) : 0;

  const reputation = clamp01(state.reputation);
  const knowledge = knowledgeShare(state.medals);
  const mood = moodShare(state);
  const sustainability = sustainabilityShare(state);
  const average = (reputation + knowledge + mood + sustainability) / 4;
  const multiplier = MULTIPLIER_MIN + average * (MULTIPLIER_MAX - MULTIPLIER_MIN);

  // Goodwill är icke-negativ: en verksamhet med 0 avg7 har inget "going-concern"-
  // värde men det drar heller inte värdet nedåt.
  const goodwillSek = Math.max(0, Math.round(avg7DayProfitSek * AVG_WINDOW_DAYS * multiplier));
  // ORDER 386 forts. (Anders 2026-12-14) — verksamhetens värde är aldrig lägre
  // än tillgångarna. En skuld som tynger assets ger inte ett "negativt värde";
  // värdet är det du kan få ut vid försäljning plus going-concern. Vid djupt
  // negativa assets (skuld > kassa + lager) visar vi minst kassan (ej negativ).
  const totalSek = Math.max(Math.max(0, state.cash), assetsSek + goodwillSek);

  return {
    assetsSek,
    avg7DayProfitSek,
    multiplier: Math.round(multiplier * 100) / 100,
    goodwillSek,
    totalSek,
    parts: { reputation, knowledge, mood, sustainability }
  };
}
