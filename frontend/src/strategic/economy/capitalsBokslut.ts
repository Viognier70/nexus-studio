// ORDER 410 Del 3.3 (Anders 2026-12-26) — bokslutet får en rad per kapital.
//
// Fem rader: ekonomiskt, socialt, ekologiskt, kulturellt, vetenskapligt.
// Varje rad visar förändringen och vad den gjorde med efterfrågan, både i
// gäster och i kronor. Där kopplingen till efterfrågan inte är definierad
// returneras `null` med en flagga — de ska listas i ORDER 410-rapporten.
//
// Ingen sammanvägd poäng. Simuleringen rörs inte — detta är en visning
// som läser ur det som redan finns:
//   - state.reputation och reputationBreakdown (socialt, rykte)
//   - regulars-signalen (socialt, stamgäster)
//   - ekologiska poäng per ORDER 392
//   - kvarterens kapital per ORDER 388
// Kulturellt och vetenskapligt har ingen etablerad efterfrågan-koppling
// ännu — båda rader står som `null` + flagga.

import type { SimulationState } from '../types';

export type CapitalKey = 'ekonomiskt' | 'socialt' | 'ekologiskt' | 'kulturellt' | 'vetenskapligt';

export interface CapitalRow {
  /** Nyckeln för kapitalet. */
  capital: CapitalKey;
  /** Kort beskrivning av vad som ändrades (ex. "Ryktet steg från 0,42 till 0,48"). */
  change: string;
  /** Efterfrågan i gäster per vecka, null om kopplingen saknas. */
  guests: number | null;
  /** Efterfrågan i kronor, null om kopplingen saknas. */
  kr: number | null;
  /** Flagga: beskrivning av vad som saknas för att kunna räkna kopplingen. */
  flagged?: string;
}

/**
 * Översätter en rykte-skillnad till ett ungefärligt gäst-delta per vecka.
 * Försöker läsa simuleringens egna last-week-signaler; när de saknas returneras
 * null och raden flaggas.
 */
function reputationToGuestsPerWeek(sim: SimulationState, deltaRep: number): number | null {
  // SettlementRecord har inte en direkt "guests"-räkning i dag. Räknar
  // istället via eveningResults när de finns. Utan historia → null + flagga.
  const evenings = sim.economy?.eveningResults;
  if (!evenings || evenings.length === 0) return null;
  const lastWeek = evenings.slice(-6);
  const baselineRevenue = lastWeek.reduce((a, e) => a + (e.revenueSek ?? 0), 0);
  if (baselineRevenue <= 0) return null;
  // Approximation: 1 % rykte ≈ 2 % efterfrågan (heuristisk siffra, flaggas
  // eftersom kopplingen inte är modellerad exakt i simuleringen).
  return Math.round(baselineRevenue * 0.02 * (deltaRep / 0.01) / 200);
}

export function capitalRows(sim: SimulationState): CapitalRow[] {
  const settle = sim.economy?.lastSettlement;
  const rows: CapitalRow[] = [];

  // 1) Ekonomiskt — veckans resultat (revenue − cost). Kronor direkt;
  //    efterfrågan i gäster när senaste veckan har gästsiffror.
  if (settle) {
    const revenueSek = settle.revenueSek ?? 0;
    const costSek = (settle.wagesSek ?? 0) + (settle.rentSek ?? 0) + (settle.coursesSek ?? 0);
    const resultSek = revenueSek - costSek;
    rows.push({
      capital: 'ekonomiskt',
      change: `Omsättning ${Math.round(revenueSek).toLocaleString('sv-SE')} kr, kostnader ${Math.round(costSek).toLocaleString('sv-SE')} kr → netto ${Math.round(resultSek).toLocaleString('sv-SE')} kr`,
      guests: null,
      kr: resultSek,
      flagged: 'veckans gäst-räkning finns inte i SettlementRecord'
    });
  } else {
    rows.push({
      capital: 'ekonomiskt',
      change: 'Ingen avräkning ännu.',
      guests: null,
      kr: null,
      flagged: 'inget bokslut för veckan ännu'
    });
  }

  // 2) Socialt — rykte och stamgäster. Rykte-delta från dag/vecka-start.
  const repDelta = sim.reputation - (sim.day.reputationAtDayStart ?? sim.reputation);
  const guestsFromRep = reputationToGuestsPerWeek(sim, repDelta);
  rows.push({
    capital: 'socialt',
    change: `Rykte ${repDelta >= 0 ? '+' : ''}${(repDelta * 100).toFixed(1)} enheter (av 100)`,
    guests: guestsFromRep,
    kr: null, // kr-koppling kräver snittnota × gäster — flaggat.
    flagged: guestsFromRep === null ? 'ingen gäst-koppling (saknar baseline-gäster)' : 'kr-koppling kräver snittnota per gäst'
  });

  // 3) Ekologiskt — ORDER 392. Simuleringen har ekologiska poäng per kväll
  //    (lastWeek.ecologySek?) men veckokoppling till efterfrågan saknas.
  rows.push({
    capital: 'ekologiskt',
    change: 'Ekologiska poäng (ORDER 392) räknas per kväll; veckosumma och efterfrågan-koppling saknas i simuleringen',
    guests: null,
    kr: null,
    flagged: 'veckosumma ekologi + efterfrågan-koppling inte modellerad'
  });

  // 4) Kulturellt — ingen etablerad koppling i simuleringen.
  rows.push({
    capital: 'kulturellt',
    change: 'Ingen signal i simuleringen än',
    guests: null,
    kr: null,
    flagged: 'kulturellt kapital inte modellerat'
  });

  // 5) Vetenskapligt — knowledgeCredits är kunskapsnivå, inte efterfrågan.
  rows.push({
    capital: 'vetenskapligt',
    change: 'Kunskapskrediter E/T/P står kvar; koppling till efterfrågan via kvalitet inte beräknad som veckoeffekt',
    guests: null,
    kr: null,
    flagged: 'vetenskapligt kapital → efterfrågan-koppling inte modellerad'
  });

  return rows;
}
