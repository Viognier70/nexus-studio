// ORDER 403 Del 1 (Anders 2026-12-20) — Verksamhetens värde sätts av
// prestationen, efter servicen. Ersätter helt 384D-formeln (kassa +
// 7-dagars snitt × enkel multiplikator) som Anders rapporterade som fel.
//
// Beräkningen:
//   Marknadsvärde = tillgångarnas värde + goodwill - 0 (lånet följer säljaren)
//   Tillgångar    = vagn + utrustning (balance.ts BUSINESS_CLASS_CONFIG)
//   Goodwill      = normal_veckovinst × multipel, aldrig under 0
//   Multipel      = grund + rykte·R + (TG − mål-TG)·T + stabilitet·S
//                   clamp [floor, cap]
//
// Per kväll (bokslutet): intäkt, varukostnad, bruttovinst, bruttomarginal,
// TB (täckningsbidrag), TG (täckningsgrad), rörelseresultat.
//
// Normal_veckovinst = snitt av senaste 4 veckors rörelseresultat; har mindre
// än fyra veckor gått: snitt × (veckor-som-gått / 4) så en ny verksamhet
// värderas lägre tills historiken är full.
//
// Räntor och amortering räknas INTE in i rörelseresultatet (de påverkar
// kassan men inte värdet för en köpare).

import { BUSINESS_VALUE, FOODTRUCK, TRUCK_WASTE } from '../../sim/balance';
import type { SimulationState } from '../types';

export interface BusinessValue {
  /** Marknadsvärdet. Legacy-fältnamn från 384D, behålls för UI-kompatibilitet. */
  totalSek: number;
  /** Tillgångarnas värde (vagn + utrustning, brutto, före värdeminskning som
   *  flaggas om värdeminskning saknas). */
  assetsSek: number;
  /** Goodwill = normal_veckovinst × multipel, min 0. */
  goodwillSek: number;
  /** Multipeln i veckor (hur många veckors vinst en köpare betalar för). */
  multiplier: number;
  /** Multipelns fyra beståndsdelar — visas i uppdelningen. */
  multiplierParts: {
    base: number;
    reputation: number;
    tg: number;
    stability: number;
  };
  /** Snitt rörelseresultat per vecka de senaste `historyWeeks` veckorna. */
  normalWeeklyResultSek: number;
  /** TG (täckningsgrad) som snitt över `historyWeeks` veckor. */
  tgAvg: number;
  /** Stabilitet 0–1: 1 − CV av veckornas rörelseresultat. */
  stability: number;
  /** Andelen av `historyWeeks` som faktiskt gått (0..1). Används för att
   *  smålaga en ny verksamhet som ännu inte har full historia. */
  historyFillShare: number;
  /** Flaggor för UI och rapport. */
  flags: string[];
  /** Senast beräknad kväll (dayNumber). null om värdet aldrig räknats. */
  valuedOnDay: number | null;
  /** Legacy-fält från 384D — behålls för tester och äldre callers. */
  avg7DayProfitSek: number;
  /** Legacy-fält från 384D — behålls för tester. parts speglar nu multiplierParts. */
  parts: {
    reputation: number;
    knowledge: number;
    mood: number;
    sustainability: number;
  };
}

/** Per-kvälls bokslutstal (räknas från eveningResults + balance.ts). */
export interface EveningFinancials {
  dayNumber: number;
  revenueSek: number;        // Intäkt
  cogsSek: number;           // Varukostnad (inköpsvärde av sålda varor)
  grossProfitSek: number;    // Bruttovinst = intäkt - varukostnad
  grossMarginShare: number;  // Bruttomarginal = bruttovinst / intäkt
  tbSek: number;             // Täckningsbidrag = intäkt - rörliga kostnader
  tgShare: number;           // Täckningsgrad = TB / intäkt
  operatingResultSek: number;// Rörelseresultat = TB - fasta kostnader
}

/** Mål-TG = 1 − kitchenPercentTarget (0,35) = 0,65. */
export const TG_TARGET = 1 - TRUCK_WASTE.kitchenPercentTarget;

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function clamp01(n: number): number {
  return clamp(n, 0, 1);
}

/** Tillgångarnas värde: vagn + utrustning. Före ORDER 403 saknas inköpspris +
 *  värdeminskning i balance.ts — flagga och använd FOODTRUCK.depositSek
 *  (insatsen) som placeholderassetsvärde. */
export function assetsValueSek(state: SimulationState): { value: number; flags: string[] } {
  const flags: string[] = [];
  const cls = state.economy.businessClass;
  if (cls !== 'foodtruck') {
    flags.push('assets:class-not-foodtruck: har ej balance.ts-värden för andra klasser ännu');
    return { value: 0, flags };
  }
  // ORDER 402: FOODTRUCK.depositSek är insatsen spelaren betalade för vagnen.
  // Används som fallback-värdering tills balance.ts får uttryckliga
  // inköpspris + värdeminskning per klass (Del 1A punkt 1).
  flags.push('assets:använder FOODTRUCK.depositSek (5000 kr) som baslinje — balance.ts saknar inköpspris och värdeminskning per klass (Del 1A §1)');
  return { value: FOODTRUCK.depositSek ?? 0, flags };
}

/** Räkna fram kvällens bokslutstal ur ett eveningResults-element. */
export function eveningFinancials(e: {
  dayNumber: number;
  resultSek: number;
  revenueSek?: number;
  wasteFeeSek?: number;
  kitchenPercent?: number;
}): EveningFinancials {
  const revenueSek = Math.max(0, e.revenueSek ?? 0);
  // Varukostnad = kitchenPercent × intäkt (direkt varukostnad av sålda varor).
  const cogsSek = Math.max(0, Math.round(revenueSek * (e.kitchenPercent ?? TRUCK_WASTE.kitchenPercentTarget)));
  const grossProfitSek = revenueSek - cogsSek;
  const grossMarginShare = revenueSek > 0 ? grossProfitSek / revenueSek : 0;
  // TB ≈ intäkt − (varukostnad + miljöavgift) — personal/satsningar saknas
  // explicit på kvällsnivå; approximation. operatingResult är alltid
  // auktoritativ (det är kvällens faktiska nettoresultat).
  const tbSek = revenueSek - cogsSek - Math.max(0, e.wasteFeeSek ?? 0);
  const tgShare = revenueSek > 0 ? tbSek / revenueSek : 0;
  return {
    dayNumber: e.dayNumber,
    revenueSek,
    cogsSek,
    grossProfitSek,
    grossMarginShare,
    tbSek,
    tgShare,
    operatingResultSek: e.resultSek
  };
}

/** Räkna fram variationskoefficienten (CV) för en lista värden. CV = σ/μ.
 *  Returnerar 0 om listan är tom eller alla värden är lika. */
function coefficientOfVariation(values: readonly number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (Math.abs(mean) < 1e-6) return 0;
  const variance = values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance) / Math.abs(mean);
}

/** Verksamhetens värde enligt ORDER 403 Del 1. */
export function businessValue(state: SimulationState): BusinessValue {
  const flags: string[] = [];
  const assetsInfo = assetsValueSek(state);
  const assetsSek = assetsInfo.value;
  flags.push(...assetsInfo.flags);

  const today = state.day.dayNumber;
  const evenings = state.economy.eveningResults ?? [];
  // Gruppera i veckor (7 spelmindagar per vecka). Vi använder floor((today - dayNumber) / 7)
  // som veckoindex bakåt. 0 = pågående vecka, 1 = förra, osv.
  const weekBuckets: EveningFinancials[][] = Array.from({ length: BUSINESS_VALUE.historyWeeks }, () => []);
  for (const e of evenings) {
    const weeksAgo = Math.floor((today - e.dayNumber) / 7);
    if (weeksAgo >= 0 && weeksAgo < BUSINESS_VALUE.historyWeeks) {
      weekBuckets[weeksAgo].push(eveningFinancials(e));
    }
  }
  // Veckovinst = summan av rörelseresultat per vecka. Vi räknar bara veckor
  // som har minst en kväll.
  const weeklyResults = weekBuckets.filter((w) => w.length > 0).map((w) => w.reduce((a, e) => a + e.operatingResultSek, 0));
  const weeklyTgs = weekBuckets.filter((w) => w.length > 0).map((w) => {
    const rev = w.reduce((a, e) => a + e.revenueSek, 0);
    const tb = w.reduce((a, e) => a + e.tbSek, 0);
    return rev > 0 ? tb / rev : 0;
  });

  const historyFillShare = weeklyResults.length / BUSINESS_VALUE.historyWeeks;
  const normalWeeklyResultRaw = weeklyResults.length > 0 ? weeklyResults.reduce((a, b) => a + b, 0) / weeklyResults.length : 0;
  // En ny verksamhet (mindre än fyra veckors historia) värderas lägre.
  const normalWeeklyResultSek = Math.round(normalWeeklyResultRaw * historyFillShare);

  // TG-snitt över de veckor som finns.
  const tgAvg = weeklyTgs.length > 0 ? weeklyTgs.reduce((a, b) => a + b, 0) / weeklyTgs.length : 0;

  // Stabilitet = 1 − CV, clamped [0, 1]. Kräver minst två veckor för att vara meningsfull.
  const stability = weeklyResults.length >= 2 ? clamp01(1 - coefficientOfVariation(weeklyResults)) : 0;

  const reputation = clamp01(state.reputation ?? 0);
  const base = BUSINESS_VALUE.multipleBaseWeeks;
  const repTerm = reputation * BUSINESS_VALUE.reputationWeightWeeks;
  const tgTerm = (tgAvg - TG_TARGET) * BUSINESS_VALUE.tgWeightWeeks;
  const stabilityTerm = stability * BUSINESS_VALUE.stabilityWeightWeeks;
  const multiplierRaw = base + repTerm + tgTerm + stabilityTerm;
  const multiplier = clamp(multiplierRaw, BUSINESS_VALUE.multipleFloorWeeks, BUSINESS_VALUE.multipleCapWeeks);

  // Goodwill = normal_veckovinst × multipel, aldrig under 0.
  const goodwillSek = Math.max(0, Math.round(normalWeeklyResultSek * multiplier));

  // Marknadsvärde = tillgångar + goodwill. Lånet dras inte här (följer säljaren
  // vid försäljning; se Del 1D). Golv = max(0, tillgångar).
  const totalSek = Math.max(0, Math.max(0, assetsSek) + goodwillSek);

  // Legacy-fält för UI och tester som läser den gamla strukturen.
  const avg7DayProfitSek = evenings.filter((r) => today - r.dayNumber < 7).reduce((a, r) => a + r.resultSek, 0);

  // Senast beräknat: dayNumber av den senaste eveningResult, annars null.
  const valuedOnDay = evenings.length > 0 ? Math.max(...evenings.map((e) => e.dayNumber)) : null;

  if (weeklyResults.length < BUSINESS_VALUE.historyWeeks) {
    flags.push(`history:${weeklyResults.length}/${BUSINESS_VALUE.historyWeeks}-veckor — normal_veckovinst skalas med ${(historyFillShare * 100).toFixed(0)} %`);
  }

  return {
    totalSek,
    assetsSek,
    goodwillSek,
    multiplier: Math.round(multiplier * 100) / 100,
    multiplierParts: {
      base,
      reputation: Math.round(repTerm * 100) / 100,
      tg: Math.round(tgTerm * 100) / 100,
      stability: Math.round(stabilityTerm * 100) / 100
    },
    normalWeeklyResultSek,
    tgAvg: Math.round(tgAvg * 10000) / 10000,
    stability: Math.round(stability * 10000) / 10000,
    historyFillShare: Math.round(historyFillShare * 100) / 100,
    flags,
    valuedOnDay,
    avg7DayProfitSek: Math.round(avg7DayProfitSek),
    // Legacy parts för kompatibilitet (reputation/knowledge/mood/sustainability
    // räknas nu inte in i värdet; vi returnerar dem som informativa tal för
    // UI som tidigare visade dem).
    parts: {
      reputation,
      knowledge: 0,
      mood: 0,
      sustainability: 0
    }
  };
}

// Konstanterna och API från 384D behålls som re-exports för gammal kod.
export const MULTIPLIER_MIN = BUSINESS_VALUE.multipleFloorWeeks;
export const MULTIPLIER_MAX = BUSINESS_VALUE.multipleCapWeeks;
export const AVG_WINDOW_DAYS = 7;

/**
 * ORDER 403 Del 1C (Anders 2026-12-20) — läser verksamhetens värde ur
 * state.economy.lastBusinessValue om den finns (räknas en gång efter varje
 * service i CLOSE_SERVICE). Faller tillbaka på att räkna om live om cachen
 * saknas (äldre saves, innan första servicekvällen).
 *
 * UI och target-row ska kalla den här istället för businessValue() direkt,
 * så att värdet inte tickar med kassan under kvällen.
 */
export function cachedBusinessValue(state: SimulationState): BusinessValue {
  const cached = state.economy.lastBusinessValue as BusinessValue | undefined;
  if (cached && typeof cached === 'object' && 'totalSek' in cached) return cached;
  return businessValue(state);
}
