// ORDER 410 Del 4.4 (Anders 2026-12-26) — spärren: omstartslånet är ALLTID
// mindre än det första lånet på samma meriter. Beloppen för RESTART_LOAN är
// null/flaggade tills Anders bestämt, så testet fastslår:
//   1) När RESTART_LOAN.baseSek är null → spärren håller per konvention
//      (ingen risk förrän belopp sätts).
//   2) När vi simulerar en konkret värdeuppsättning ska spärren gälla.
//   3) Nya medaljer sedan konkursen räknas som delta, inte som absolut nivå.

import { describe, expect, it } from 'vitest';
import { RESTART_LOAN } from '../../../sim/balance';
import {
  isRestartLoanBelowFirstLoan,
  newMedalsSinceBankruptcy,
  restartLoanOffer,
  type BankruptcyEvent
} from '../restartLoan';
import type { SimulationState } from '../../types';

describe('ORDER 410 Del 4 — RESTART_LOAN flaggat tills Anders bestämt', () => {
  it('RESTART_LOAN baseSek, perExtraMedalSek och maxSek är null (FLAGGAD)', () => {
    expect(RESTART_LOAN.baseSek).toBeNull();
    expect(RESTART_LOAN.perExtraMedalSek).toBeNull();
    expect(RESTART_LOAN.maxSek).toBeNull();
    expect(RESTART_LOAN.flagged).toContain('belopp');
  });

  it('Spärren håller konventionellt när beloppet är flaggat (null < any)', () => {
    expect(isRestartLoanBelowFirstLoan(null, 10000)).toBe(true);
    expect(isRestartLoanBelowFirstLoan(null, 0)).toBe(true);
  });
});

describe('ORDER 410 Del 4.4 — spärr omstart < första lån', () => {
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
});

describe('ORDER 410 Del 4 — nyMedaljerSedanKonkursen räknar delta', () => {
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

describe('ORDER 410 Del 4.3 — restartLoanOffer returnerar null + flagga', () => {
  it('Med RESTART_LOAN null-belopp: amount=null, flagged satt, newMedals räknas', () => {
    const state = { medals: { metodkoket: 'silver' } } as unknown as SimulationState;
    const bk: BankruptcyEvent = {
      at: '2026-12-26T10:00:00Z', week: 3, reason: 'inRow',
      medalsAt: { metodkoket: 'brons' }
    };
    const offer = restartLoanOffer(state, bk);
    expect(offer.amountSek).toBeNull();
    expect(offer.newMedals).toBe(1);
    expect(offer.flagged).toBeDefined();
  });
});
