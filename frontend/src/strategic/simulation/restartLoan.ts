// ORDER 410 Del 4 (Anders 2026-12-26) — revansch efter konkurs.
//
// 1) När verksamheten stängt (isClosed) säger Hyttebanken: "Visa mig något
//    nytt i Måltidens hus, så pratar vi." (render i ClosedBox).
// 2) Ett nytt godkänt prov (ny paviljong eller nästa nivå) öppnar ett
//    omstartslån. "Nytt" räknas som: medaljer efter konkursen > medaljer
//    vid konkurstillfället.
// 3) Beloppen i balance.ts RESTART_LOAN (baseSek + perExtraMedalSek, cap maxSek).
//    Alla null tills Anders bestämt. restartLoanOfferSek returnerar null
//    och flagga när belopp saknas.
// 4) Spärr: omstartslånet är alltid mindre än det första lånet på samma
//    meriter. `isRestartLoanBelowFirstLoan` + test.
// 5) Portfolion behåller allt. Konkursen sparas som händelse i
//    `state.bankruptcyEvents`. Själva evidenstexten flaggas.

import { RESTART_LOAN } from '../../sim/balance';
import { medalRank } from '../knowledge/pavilionVisit';
import type { PavilionKey, SimulationState } from '../types';

export interface BankruptcyEvent {
  /** ISO-tid när bankrutten inträffade. */
  at: string;
  /** Veckan avräkningen gav konkurs (state.economy.risk.closedWeek). */
  week: number;
  /** Varför konkursen inträffade (SettlementRecord.closedReason). */
  reason: 'inRow' | 'seasonEnd' | string;
  /** Medaljer vid konkurstillfället — så "nytt prov" kan räknas efteråt. */
  medalsAt: { [K in PavilionKey]?: SimulationState['medals'][PavilionKey] };
}

/**
 * Räknar antalet NYA medaljnivåer sedan senaste konkursen.
 * Varje paviljongs medaljnivå jämförs — en höjning (brons→silver eller ny
 * paviljong) räknas som +1.
 */
export function newMedalsSinceBankruptcy(
  medalsNow: SimulationState['medals'],
  lastBankruptcy: BankruptcyEvent | null
): number {
  if (!lastBankruptcy) return 0;
  let delta = 0;
  for (const pav of Object.keys(medalsNow) as PavilionKey[]) {
    const now = medalRank(medalsNow[pav]);
    const before = medalRank(lastBankruptcy.medalsAt[pav]);
    if (now > before) delta += (now - before);
  }
  return delta;
}

export interface RestartLoanOffer {
  /** Erbjudet belopp i kronor, eller null när RESTART_LOAN-beloppen är flaggade. */
  amountSek: number | null;
  /** Antal nya medaljer sedan konkursen. */
  newMedals: number;
  /** Flagga om beloppet inte kan räknas. */
  flagged?: string;
}

/**
 * Räknar erbjudet omstartslån. Returnerar null + flagga när RESTART_LOAN
 * saknar bas-belopp (Anders har inte bestämt än).
 *
 * baseSek + newMedals × perExtraMedalSek, tak maxSek.
 */
export function restartLoanOffer(
  state: SimulationState,
  lastBankruptcy: BankruptcyEvent | null
): RestartLoanOffer {
  const newMedals = newMedalsSinceBankruptcy(state.medals, lastBankruptcy);
  const base = RESTART_LOAN.baseSek;
  const perExtra = RESTART_LOAN.perExtraMedalSek;
  const cap = RESTART_LOAN.maxSek;
  if (base === null || perExtra === null) {
    return {
      amountSek: null,
      newMedals,
      flagged: RESTART_LOAN.flagged
    };
  }
  const raw = base + Math.max(0, newMedals - 1) * perExtra;
  const capped = cap === null ? raw : Math.min(raw, cap);
  return { amountSek: capped, newMedals };
}

/**
 * Spärren per Del 4.4: omstartslånet är alltid mindre än det första lånet på
 * samma meriter. `firstLoanSek` = det belopp Hyttebanken skulle erbjudit
 * samma spelare vid första lånet, med samma medaljer.
 */
export function isRestartLoanBelowFirstLoan(
  restartSek: number | null,
  firstLoanSek: number
): boolean {
  if (restartSek === null) return true; // flaggad = ingen risk för brott förrän belopp bestäms
  return restartSek < firstLoanSek * RESTART_LOAN.mustBeBelowFirstLoanShare;
}
