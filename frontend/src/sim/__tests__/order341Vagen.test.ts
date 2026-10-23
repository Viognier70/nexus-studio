// ORDER 341 (Anders 2026-10-23: "rätt mått och en väg ut"): B. bistrons ombyggnad betalas av över längre tid än
// säsongen; C. krogen kan flyttas till en annan lokal under säsongen mot inredningen, och kvällens resultat säger varför
// en lokal inte passar.
import { describe, expect, it } from 'vitest';
import { reducer } from '../../strategic/simulation/reducer';
import { firstDayOfWeek } from '../calendar';
import { LADDER, LOAN, PREMISES_MOVE, WEEK } from '../balance';
import { dailyInterestSek } from '../economy';
import { canMovePremises, fitOutSek, movePremises } from '../ladder';
import { premisesMisfit, PLAYER_VENUE, whereGuestsWent } from '../village';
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

  it('kvällens resultat: lokalen passar inte när kvällen gick med förlust och kvarterets största grupp valde någon annan', () => {
    const lossOf = (x: SimulationState, sek: number) => ({ dayNumber: x.day.dayNumber, revenueSek: 0, bills: 0, variableSek: 0, contributionSek: 0, contributionRatio: 0, resultSek: sek }) as unknown as NonNullable<SimulationState['day']['transfer']>;
    const emptyEvening = (x: SimulationState): SimulationState => ({ ...x, day: { ...x.day, transfer: lossOf(x, -500) } });
    for (const p of ['torget', 'kallaren', 'salongen', 'glashornet'] as const) {
      const s = emptyEvening(vinbarIn(p));
      const { rows } = whereGuestsWent(s);
      const main = rows.length ? rows.reduce((a, b) => (b.mix > a.mix ? b : a)) : null;
      const want = !!main && main.topId !== PLAYER_VENUE && main.playerShare < PREMISES_MOVE.misfitShareBelow;
      expect([p, premisesMisfit(s) !== null]).toEqual([p, want]);
      if (want) expect(premisesMisfit(s)!.type).toBe(main!.type);
    }
    // En nota långt över studenternas plånbok i källaren: studenterna väljer någon annan för priset.
    const s = vinbarIn('kallaren');
    const evening = { dayNumber: s.day.dayNumber - 1, village: [{ id: PLAYER_VENUE, open: true, guests: 10, revenueSek: 10 * 2000, seats: 44, stars: 1, typeGuests: { student: 5, middle: 5, high: 0 } }] };
    const dear = emptyEvening({ ...s, economy: { ...s.economy, weekEvenings: [evening as never] } } as SimulationState);
    const m = premisesMisfit(dear);
    expect(m?.type).toBe('student');
    expect(m?.reason).toBe('price');
    // En kväll med vinst: ingen rad, fast studenterna valde någon annan.
    expect(premisesMisfit({ ...dear, day: { ...dear.day, transfer: lossOf(dear, 500) } })).toBeNull();
    expect(premisesMisfit(startInFoodtruck(3, firstDayOfWeek(3) + 1))).toBeNull();
  });
});
