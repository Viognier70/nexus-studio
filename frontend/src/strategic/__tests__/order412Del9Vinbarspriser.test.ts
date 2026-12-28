// ORDER 412 Del 9 (Anders 2026-12-28) — pinnar de två olika talen för vinbaren.
//
// Fram till Del 7 visade kartan 84 180 kr som "krav". Det var fel kontext — det
// talet är stegets TOTALA pris (insats + köpelån), inte vad som krävs för
// erbjudandet. De två talen är:
//
//   LADDER.requirements.vinbar.cashSek = 30 000 kr
//     Minsta kassan Åsas erbjudande kräver innan steget över huvud taget visas
//     (missingFor returnerar 'cash' tills tröskeln är nådd). Visas på kartan.
//
//   stepPriceSek('vinbar', medals) = depositSek + purchaseLoanSek
//     Totala priset på steget, med banken som lånar högst halva (ORDER 388 F).
//     Visas i målraden (GoalRow) med uppdelningen "du har … · banken lånar …".
//     Utan medaljer är depositSek = 0 (golvet 0 %) → stegets pris =
//     purchaseLoanSek = normalWeeklyRevenueSek × startLoanWeeksOfRevenue =
//     42 090 × 2 = 84 180 kr. Med brons i Stensöta ökar insatsen med 947 kr
//     (golvet 9 %, insats = 9 %/100 × 42 090 × 0,25), så priset blir 85 127 kr.
//
// De tjänar olika syften; båda är korrekta. Testet pinnar relationen så att
// vinbaren inte tar emot Del 7:s bugg-korrektion igen.

import { describe, it, expect } from 'vitest';
import { LADDER, ECONOMY } from '../../sim/balance';
import { stepPriceSek, depositSek, purchaseLoanSek, maxBankLoanSek } from '../../sim/ladder';
import type { SimulationState } from '../types';

const NO_MEDALS: SimulationState['medals'] = {};

describe('ORDER 412 Del 9 — vinbarens två tal', () => {
  it('cashSek i LADDER.requirements är kravet för erbjudandet (30 000 kr), det kartan visar', () => {
    expect(LADDER.requirements.vinbar?.cashSek).toBe(30000);
  });

  it('stepPriceSek är totala priset = insats + köpelån, det målraden visar', () => {
    // Köpelånet = normalWeeklyRevenueSek × startLoanWeeksOfRevenue (ECONOMY).
    const expectedLoan = ECONOMY.normalWeeklyRevenueSek.vinbar * ECONOMY.startLoanWeeksOfRevenue;
    expect(purchaseLoanSek('vinbar')).toBe(expectedLoan);
    expect(expectedLoan).toBe(84180);

    // Utan medaljer: golvet 0 % → insatsen 0 kr → stegets pris = köpelånet.
    expect(depositSek('vinbar', NO_MEDALS)).toBe(0);
    expect(stepPriceSek('vinbar', NO_MEDALS)).toBe(84180);
  });

  it('insatsen växer med medaljerna; priset följer med', () => {
    const bronsStensota: SimulationState['medals'] = { stensota: 'brons' };
    // Golvet: g = 0,6 × 15 + 0,4 × 0 = 9 %. Insatsen: 9 %/100 × 42 090 × 0,25 ≈ 947.
    expect(depositSek('vinbar', bronsStensota)).toBe(947);
    expect(stepPriceSek('vinbar', bronsStensota)).toBe(84180 + 947);
  });

  it('banken lånar högst halva stegets pris (ORDER 388 F §2)', () => {
    const price = stepPriceSek('vinbar', NO_MEDALS);
    expect(maxBankLoanSek('vinbar', NO_MEDALS)).toBe(Math.round(price * LADDER.maxLoanShareOfPrice));
    // 84 180 × 0,5 = 42 090 kr (exakt).
    expect(maxBankLoanSek('vinbar', NO_MEDALS)).toBe(42090);
  });

  it('de två talen skiljer sig; de ska inte blandas ihop (ORDER 412 Del 7 fix)', () => {
    // Kartan visar cashSek-tröskeln (30 000). Målraden visar stepPriceSek (84 180).
    // Testet skyddar mot att något i framtiden visar fel tal på fel plats.
    expect(LADDER.requirements.vinbar?.cashSek).not.toBe(stepPriceSek('vinbar', NO_MEDALS));
    expect(LADDER.requirements.vinbar?.cashSek).toBeLessThan(stepPriceSek('vinbar', NO_MEDALS));
  });
});
