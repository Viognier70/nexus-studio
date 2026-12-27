// ORDER 411 Del A (Anders 2026-12-27) — revansch efter konkurs, klar.
//
// 1) När verksamheten stängt (isClosed) säger Hyttebanken: "Visa mig något
//    nytt i Måltidens hus, så pratar vi." (render i ClosedBox).
// 2) Ett nytt godkänt prov (ny paviljong eller nästa nivå) öppnar ett
//    omstartslån. "Nytt" räknas som: medaljer efter konkursen > medaljer
//    vid konkurstillfället.
// 3) Beloppen i balance.ts RESTART_LOAN (base + newMedals × perExtra, cap maxSek).
//    Bestämda av Anders 2026-12-27: 5000 + 5000 per nytt prov, tak 15000.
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
  /** Erbjudet belopp i kronor; `null` när inget nytt prov klarats. */
  amountSek: number | null;
  /** Antal nya medaljer sedan konkursen. */
  newMedals: number;
  /** Grundbelopp och tilläggsbelopp uppdelat, för Hyttebankens visning. */
  breakdown: { baseSek: number; perExtraMedalSek: number; raw: number; cappedAt: number | null };
}

/**
 * Räknar erbjudet omstartslån. Returnerar amountSek=null när inget nytt
 * prov klarats sedan konkursen (newMedals === 0).
 *
 * baseSek + newMedals × perExtraMedalSek, tak maxSek.
 */
export function restartLoanOffer(
  state: SimulationState,
  lastBankruptcy: BankruptcyEvent | null
): RestartLoanOffer {
  const newMedals = newMedalsSinceBankruptcy(state.medals, lastBankruptcy);
  const base = RESTART_LOAN.baseSek ?? 0;
  const perExtra = RESTART_LOAN.perExtraMedalSek ?? 0;
  const cap = RESTART_LOAN.maxSek;
  const raw = base + newMedals * perExtra;
  const capped = cap === null ? raw : Math.min(raw, cap);
  const breakdown = { baseSek: base, perExtraMedalSek: perExtra, raw, cappedAt: cap };
  if (newMedals <= 0) return { amountSek: null, newMedals, breakdown };
  return { amountSek: capped, newMedals, breakdown };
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
