// ORDER 411 Del A (Anders 2026-12-27) — spärren: omstartslånet är ALLTID
// mindre än det första lånet på samma meriter. Beloppen är nu Anders
// konkreta: 5000 bas + 5000 per nytt prov, tak 15000. Testet kontrollerar:
//   1) Konkreta beloppen i balance.ts är satta (inte null).
//   2) restartLoanOffer räknar base + newMedals × perExtra och cap vid maxSek.
//   3) Utan nytt prov → amountSek === null (ingen offert).
//   4) Spärren håller även vid taket mot första lånet (LADDER.loanSek).
//   5) Nya medaljer sedan konkursen räknas som delta, inte som absolut nivå.

import { describe, expect, it } from 'vitest';
import { RESTART_LOAN } from '../../../sim/balance';
import { startLoanSek } from '../../../sim/economy';
import {
  isRestartLoanBelowFirstLoan,
  newMedalsSinceBankruptcy,
  restartLoanOffer,
  type BankruptcyEvent
} from '../restartLoan';
import type { SimulationState } from '../../types';

describe('ORDER 411 Del A — RESTART_LOAN konkreta belopp (Anders 2026-12-27)', () => {
  it('baseSek=5000, perExtraMedalSek=5000, maxSek=15000', () => {
    expect(RESTART_LOAN.baseSek).toBe(5000);
    expect(RESTART_LOAN.perExtraMedalSek).toBe(5000);
    expect(RESTART_LOAN.maxSek).toBe(15000);
  });
});

describe('ORDER 411 Del A — spärr omstart < första lån', () => {
  it('Konkret: restart 9000 < first 10000 → OK', () => {
    expect(isRestartLoanBelowFirstLoan(9000, 10000)).toBe(true);
  });
  it('Konkret: restart 10000 === first 10000 → bryter spärren', () => {
    expect(isRestartLoanBelowFirstLoan(10000, 10000)).toBe(false);
  });
  it('Konkret: restart 10001 > first 10000 → bryter spärren', () => {
    expect(isRestartLoanBelowFirstLoan(10001, 10000)).toBe(false);
  });
  it('Konkret: restart 0 < first (positivt) → OK', () => {
    expect(isRestartLoanBelowFirstLoan(0, 5000)).toBe(true);
  });
  it('Vid taket (15000) < första lånets startlånSek för varje klass → spärren håller', () => {
    expect(RESTART_LOAN.maxSek).toBeDefined();
    const restartCap = RESTART_LOAN.maxSek!;
    // Första lånet enligt sim/economy.ts startLoanSek: normalWeeklyRevenueSek
    // × startLoanWeeksOfRevenue (2). Lägst för foodtruck (40000 × 2 = 80000).
    for (const id of ['foodtruck', 'vinbar', 'restaurang', 'olkrog', 'gastgiveri', 'nattklubb'] as const) {
      expect(isRestartLoanBelowFirstLoan(restartCap, startLoanSek(id))).toBe(true);
    }
  });
});

describe('ORDER 411 Del A — nyMedaljerSedanKonkursen räknar delta', () => {
  it('Ingen tidigare konkurs → 0 nya medaljer', () => {
    const now = { metodkoket: 'brons', stensota: 'silver' } as SimulationState['medals'];
    expect(newMedalsSinceBankruptcy(now, null)).toBe(0);
  });

  it('Samma medaljer som vid konkursen → 0', () => {
    const bk: BankruptcyEvent = {
      at: '2026-12-26T10:00:00Z', week: 3, reason: 'inRow',
      medalsAt: { metodkoket: 'brons' }
    };
    const now = { metodkoket: 'brons' } as SimulationState['medals'];
    expect(newMedalsSinceBankruptcy(now, bk)).toBe(0);
  });

  it('Höjning från brons till silver efter konkurs → 1', () => {
    const bk: BankruptcyEvent = {
      at: '2026-12-26T10:00:00Z', week: 3, reason: 'inRow',
      medalsAt: { metodkoket: 'brons' }
    };
    const now = { metodkoket: 'silver' } as SimulationState['medals'];
    expect(newMedalsSinceBankruptcy(now, bk)).toBe(1);
  });

  it('Ny paviljong (från inget) till brons efter konkurs → 1', () => {
    const bk: BankruptcyEvent = {
      at: '2026-12-26T10:00:00Z', week: 3, reason: 'inRow',
      medalsAt: {}
    };
    const now = { stensota: 'brons' } as SimulationState['medals'];
    expect(newMedalsSinceBankruptcy(now, bk)).toBe(1);
  });
});

describe('ORDER 411 Del A — restartLoanOffer räknar belopp', () => {
  it('Utan nytt prov (newMedals=0) → amountSek=null', () => {
    const state = { medals: { metodkoket: 'brons' } } as unknown as SimulationState;
    const bk: BankruptcyEvent = {
      at: '2026-12-26T10:00:00Z', week: 3, reason: 'inRow',
      medalsAt: { metodkoket: 'brons' }
    };
    const offer = restartLoanOffer(state, bk);
    expect(offer.amountSek).toBeNull();
    expect(offer.newMedals).toBe(0);
  });

  it('Ett nytt prov → base + 1 × perExtra = 5000 + 5000 = 10000', () => {
    const state = { medals: { metodkoket: 'silver' } } as unknown as SimulationState;
    const bk: BankruptcyEvent = {
      at: '2026-12-26T10:00:00Z', week: 3, reason: 'inRow',
      medalsAt: { metodkoket: 'brons' }
    };
    const offer = restartLoanOffer(state, bk);
    expect(offer.newMedals).toBe(1);
    expect(offer.amountSek).toBe(10000);
    expect(offer.breakdown.baseSek).toBe(5000);
    expect(offer.breakdown.perExtraMedalSek).toBe(5000);
  });

  it('Två nya prov → base + 2 × perExtra = 5000 + 10000 = 15000 (vid taket)', () => {
    const state = { medals: { metodkoket: 'guld' } } as unknown as SimulationState;
    const bk: BankruptcyEvent = {
      at: '2026-12-26T10:00:00Z', week: 3, reason: 'inRow',
      medalsAt: { metodkoket: 'brons' }
    };
    const offer = restartLoanOffer(state, bk);
    expect(offer.newMedals).toBe(2);
    expect(offer.amountSek).toBe(15000);
  });

  it('Fem nya prov → cap 15000 även om raw=30000', () => {
    const state = {
      // metodkoket brons → guld = +2, stensota saknad → silver = +2, kalastorget saknad → brons = +1.
      medals: { metodkoket: 'guld', stensota: 'silver', kalastorget: 'brons' }
    } as unknown as SimulationState;
    const bk: BankruptcyEvent = {
      at: '2026-12-26T10:00:00Z', week: 3, reason: 'inRow',
      medalsAt: { metodkoket: 'brons' }
    };
    const offer = restartLoanOffer(state, bk);
    expect(offer.newMedals).toBe(5);
    expect(offer.breakdown.raw).toBe(5000 + 5 * 5000);
    expect(offer.amountSek).toBe(15000);
  });
});
