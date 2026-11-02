// ORDER 341 (Anders 2026-10-23: "rätt mått och en väg ut"): B. bistrons ombyggnad betalas av över längre tid än
// säsongen; C. krogen kan flyttas till en annan lokal under säsongen mot inredningen, och kvällens resultat säger varför
// en lokal inte passar.
import { describe, expect, it } from 'vitest';
import { reducer } from '../../strategic/simulation/reducer';
import { firstDayOfWeek } from '../calendar';
import { LADDER, LOAN, PREMISES_MOVE, WEEK } from '../balance';
import { dailyInterestSek } from '../economy';
import { canMovePremises, fitOutSek, movePremises } from '../ladder';
import { startInFoodtruck } from '../../strategic/testHarness/weekHarness';
import type { PremisesId } from '../districts';
import type { SimulationState } from '../../strategic/types';

function vinbarIn(p: PremisesId): SimulationState {
  const s0 = startInFoodtruck(3, firstDayOfWeek(3) + 1);
  const s = { ...s0, cash: 500000, day: { ...s0.day, period: 'morning' as const }, ladder: { ...s0.ladder!, offer: { to: 'vinbar' as const, depositSek: 50000, loanSek: 0, state: 'offered' as const, offeredOnDay: s0.day.dayNumber } } };
  return reducer(s, { type: 'LADDER_TAKE', premises: p });
}

describe('ORDER 341 B — bistrons ombyggnad över längre tid än säsongen', () => {
  it('ombyggnaden är lånets långa del, och dess ränta sprids över refitPaybackWeeks', () => {
    expect(LADDER.refitPaybackWeeks).toBeGreaterThan(LOAN.amortisationWeeks);
    const v = vinbarIn('torget');
    const offer = { to: 'bistro' as const, depositSek: 1000, loanSek: 60000, state: 'offered' as const, offeredOnDay: v.day.dayNumber };
    const b = reducer({ ...v, ladder: { ...v.ladder!, offer } }, { type: 'LADDER_TAKE' });
    expect(b.ladder?.step).toBe('bistro');
    const loan = b.economy.loan!;
    expect(loan.longOriginalSek).toBe(60000);
    expect(loan.longPrincipalSek).toBe(60000);
    expect(loan.longWeeksLeft).toBe(LADDER.refitPaybackWeeks);
    expect(loan.principalSek - v.economy.loan!.principalSek).toBe(60000);
    // Räntan: vinbarens del över säsongens veckor, ombyggnadens över refitPaybackWeeks.
    const want = (LOAN.interestRate * ((loan.originalSek - 60000) / LOAN.amortisationWeeks + 60000 / LADDER.refitPaybackWeeks)) / WEEK.daysPerWeek;
    expect(dailyInterestSek(loan)).toBeCloseTo(want, 6);
    expect(dailyInterestSek(loan)).toBeLessThan((LOAN.interestRate * loan.originalSek) / (LOAN.amortisationWeeks * WEEK.daysPerWeek));
  });
});

describe('ORDER 341 C — flytta igen', () => {
  it('på morgonen till en annan lokal: inredningen som vid övertagandet, flytten räknas', () => {
    const v = vinbarIn('torget');
    expect(canMovePremises(v, 'torget')).toBe('same');
    expect(canMovePremises({ ...v, day: { ...v.day, period: 'dinner' } }, 'kallaren')).toBe('notMorning');
    expect(canMovePremises(startInFoodtruck(3, firstDayOfWeek(3) + 1), 'kallaren')).not.toBe('ok');
    const m = reducer(v, { type: 'MOVE_PREMISES', premises: 'salongen' });
    expect(m.economy.premises).toBe('salongen');
    expect(m.economy.moves).toBe(1);
    expect(m.economy.movedOnDay).toBe(v.day.dayNumber);
    if (PREMISES_MOVE.fitOutPayment === 'loan') expect(m.economy.loan!.principalSek - v.economy.loan!.principalSek).toBe(fitOutSek('salongen'));
    else expect(v.cash - m.cash).toBe(fitOutSek('salongen'));
    // Tillbaka till Torget: redan inrett.
    const back = movePremises(m, 'torget');
    expect(back.economy.premises).toBe('torget');
    expect(back.economy.moves).toBe(2);
    expect(back.economy.loan!.principalSek).toBe(m.economy.loan!.principalSek);
  });

  // Raden om lokalen: villkoren byttes i ORDER 342 C (order342Varderingen.test.ts).
});
