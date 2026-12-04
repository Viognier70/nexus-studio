// ORDER 342 (Anders 2026-11-02: "värderingen räknar det spelaren bygger"): A. verksamhetens värde = materiellt värde
// (inventarier, inredning, ombyggnad efter avskrivning) + nivån + goodwill, utan konstant golv; C. raden om lokalen
// efter en vecka då kvällarna inte täckt hyran, eller när samma gästgrupp valt en annan krog tre kvällar i rad.
import { describe, expect, it } from 'vitest';
import { reducer } from '../../strategic/simulation/reducer';
import { computeValuation } from '../../strategic/simulation/valuation';
import { firstDayOfWeek } from '../calendar';
import { DOWNGRADE, EQUIPMENT, PREMISES_MOVE, VALUATION, WEEK } from '../balance';
import { settleWeek, startLoanSek, weeklyRentSek } from '../economy';
import { misfitStreakAfterEvening, premisesMisfit, whereGuestsWent, PLAYER_VENUE } from '../village';
import { startInFoodtruck } from '../../strategic/testHarness/weekHarness';
import type { PremisesId } from '../districts';
import type { SimulationState } from '../../strategic/types';

function vinbarIn(p: PremisesId): SimulationState {
  const s0 = startInFoodtruck(3, firstDayOfWeek(3) + 1);
  const s = { ...s0, cash: 500000, day: { ...s0.day, period: 'morning' as const }, ladder: { ...s0.ladder!, offer: { to: 'vinbar' as const, depositSek: 50000, loanSek: 0, state: 'offered' as const, offeredOnDay: s0.day.dayNumber } } };
  return reducer(s, { type: 'LADDER_TAKE', premises: p });
}
const later = (s: SimulationState, days: number): SimulationState => ({ ...s, day: { ...s.day, dayNumber: s.day.dayNumber + days } });

describe('ORDER 342 A — värderingen räknar det spelaren bygger', () => {
  it('vagnen T0 och vinbaren T1: inventarierna och nivån är startlånets två delar, inget konstant golv', () => {
    const truck = startInFoodtruck(3, firstDayOfWeek(3) + 1);
    const t = computeValuation(truck);
    expect(t.tier).toBe('T0');
    expect(t.level * 1000).toBeCloseTo(startLoanSek('foodtruck') * (1 - DOWNGRADE.inventoryShareOfStartLoan), 6);
    const v = computeValuation(vinbarIn('torget'));
    expect(v.tier).toBe('T1');
    expect(v.level * 1000).toBeCloseTo(startLoanSek('vinbar') * (1 - DOWNGRADE.inventoryShareOfStartLoan), 6);
    expect(v.parts.inventory * 1000).toBeCloseTo(startLoanSek('vinbar') * DOWNGRADE.inventoryShareOfStartLoan, 6);
    // Förut 2 196 kSEK för alla (ORDER 049, T2).
    expect(v.tangible + v.level).toBeLessThan(startLoanSek('vinbar') / 1000 + 1);
  });

  it('avskrivningen: rakt över VALUATION.depreciationWeeks; inredningen i lokalen räknas, Torget har ingen', () => {
    const k = vinbarIn('kallaren');
    const v0 = computeValuation(k);
    expect(v0.parts.fitOut * 1000).toBeCloseTo(PREMISES_MOVE.fitOutSek.kallaren, 6);
    expect(computeValuation(vinbarIn('torget')).parts.fitOut).toBe(0);
    const weeks = 4;
    const v4 = computeValuation(later(k, weeks * WEEK.daysPerWeek));
    const left = 1 - weeks / VALUATION.depreciationWeeks;
    expect(v4.parts.fitOut * 1000).toBeCloseTo(PREMISES_MOVE.fitOutSek.kallaren * left, 6);
    expect(v4.parts.inventory).toBeCloseTo(v0.parts.inventory * left, 6);
    expect(v4.level).toBe(v0.level);
  });

  it('bistrons ombyggnad och utrustningen är tillgångar, inte bara skuld', () => {
    const v = vinbarIn('torget');
    const offer = { to: 'bistro' as const, depositSek: 1000, loanSek: 60000, state: 'offered' as const, offeredOnDay: v.day.dayNumber };
    const b = reducer({ ...v, ladder: { ...v.ladder!, offer } }, { type: 'LADDER_TAKE' });
    const vb = computeValuation(b);
    expect(vb.parts.refit * 1000).toBeCloseTo(60000, 6);
    expect(vb.value - computeValuation(v).value).toBeCloseTo(0, 6);
    // Utrustningen: köppriset från köpdagen.
    const e = { ...v, equipment: ['avecvagn'], equipmentBoughtOnDay: { avecvagn: v.day.dayNumber } };
    expect(computeValuation(e).parts.equipment * 1000).toBeCloseTo(EQUIPMENT.avecvagn.priceSek, 6);
    // Vagnens utrustning räknas inte i krogen.
    expect(computeValuation({ ...v, equipment: ['queueAwning'] }).parts.equipment).toBe(0);
  });

  it('goodwill: veckans resultat efter hyran per månad × goodwillMonths × andelen (ryktet, stamgästerna, bokningarna)', () => {
    const v = vinbarIn('torget');
    expect(computeValuation(v).goodwill).toBe(0);
    const results = Array.from({ length: 6 }, (_, i) => ({ dayNumber: v.day.dayNumber - 6 + i, resultSek: 3000 }));
    const w = { ...v, reputation: 0.4, economy: { ...v.economy, eveningResults: results } };
    const g = computeValuation(w);
    const weekly = 3000 * WEEK.serviceDays - weeklyRentSek('vinbar', undefined, 'torget');
    expect(g.goodwillParts.weeklyEarningsSek).toBeCloseTo(weekly, 0);
    expect(g.goodwill * 1000).toBeCloseTo(((weekly * VALUATION.daysPerMonth) / WEEK.daysPerWeek) * VALUATION.goodwillMonths * g.goodwillParts.share, 3);
    expect(g.goodwillParts.share).toBeGreaterThanOrEqual(0.4);
    // Stamgästerna höjer andelen.
    const withEvenings = { ...w, economy: { ...w.economy, followingRegulars: 10, weekEvenings: [{ dayNumber: v.day.dayNumber - 1, revenueSek: 0, reputationDelta: 0, guests: 40, marketCap: 60, gaveUp: 0 }] } };
    expect(computeValuation(withEvenings).goodwillParts.regulars).toBeCloseTo(10 / 40, 6);
    expect(computeValuation(withEvenings).goodwill).toBeGreaterThan(g.goodwill);
    // En förlustvecka: ingen goodwill (ORDER 049 gate 6).
    const loss = { ...w, economy: { ...w.economy, eveningResults: results.map((r) => ({ ...r, resultSek: -500 })) } };
    expect(computeValuation(loss).goodwill).toBe(0);
  });
});

describe('ORDER 342 C — raden om lokalen', () => {
  const withTransfer = (s: SimulationState): SimulationState => ({ ...s, day: { ...s.day, transfer: { dayNumber: s.day.dayNumber, resultSek: 0 } as unknown as NonNullable<SimulationState['day']['transfer']> } });

  it('efter en vecka då kvällarna inte täckte hyran: på veckans första kväll i samma lokal', () => {
    const v = vinbarIn('kallaren');
    const week = 5;
    const rent = weeklyRentSek('vinbar', week, 'kallaren');
    const results = [1, 2, 3].map((i) => ({ dayNumber: firstDayOfWeek(week) + i, resultSek: Math.floor(rent / 10) }));
    const sunday = { ...v, day: { ...v.day, dayNumber: firstDayOfWeek(week) + 6 }, economy: { ...v.economy, eveningResults: results } };
    const settled = settleWeek(sunday);
    expect(settled.economy.rentUncovered).toMatchObject({ week, rentSek: rent, premises: 'kallaren' });
    const monday = withTransfer({ ...settled, day: { ...settled.day, dayNumber: firstDayOfWeek(week + 1) } });
    const m = premisesMisfit(monday);
    expect(m?.cause).toBe('rent');
    expect(m?.rentSek).toBe(rent);
    // Tisdag: inte igen.
    const tuesday = withTransfer({ ...monday, day: { ...monday.day, dayNumber: monday.day.dayNumber + 1 }, economy: { ...monday.economy, eveningResults: [...(monday.economy.eveningResults ?? []), { dayNumber: monday.day.dayNumber, resultSek: 0 }] } });
    expect(premisesMisfit(tuesday)?.cause ?? null).not.toBe('rent');
    // Efter en flytt: inte för den gamla lokalen.
    expect(premisesMisfit({ ...monday, economy: { ...monday.economy, premises: 'torget' } })?.cause ?? null).not.toBe('rent');
    // En vecka som täckte hyran: ingen ny.
    const covered = settleWeek({ ...sunday, economy: { ...sunday.economy, eveningResults: results.map((r) => ({ ...r, resultSek: rent })) } });
    expect(covered.economy.rentUncovered ?? null).toBeNull();
  });

  it('när kvarterets största gästgrupp valde en annan krog tre kvällar i rad', () => {
    let s = withTransfer(vinbarIn('kallaren'));
    const { rows } = whereGuestsWent(s);
    const main = rows.reduce((a, b) => (b.mix > a.mix ? b : a));
    const elsewhere = main.topId !== PLAYER_VENUE && main.playerShare < PREMISES_MOVE.misfitShareBelow;
    // ORDER 350E §5 (Anders 2026-12-03, PROVSPEL fynd ORDER 342 fråga 1) — raden om lokalen
    // kommer bara när kvällens resultat är negativt. Lägg en negativ resultSek för dagen.
    const withLoss = (st: SimulationState): SimulationState => ({
      ...st,
      economy: { ...st.economy, eveningResults: [...(st.economy.eveningResults ?? []).filter((r) => r.dayNumber !== st.day.dayNumber), { dayNumber: st.day.dayNumber, resultSek: -500 }] }
    });
    for (let i = 1; i <= PREMISES_MOVE.misfitStreakEvenings; i++) {
      const streak = misfitStreakAfterEvening(s);
      if (!elsewhere) { expect(streak).toBeNull(); return; }
      expect(streak).toMatchObject({ type: main.type, evenings: i });
      s = withLoss({ ...s, economy: { ...s.economy, misfitStreak: streak } });
      expect(premisesMisfit(s)?.cause ?? null).toBe(i >= PREMISES_MOVE.misfitStreakEvenings ? 'streak' : null);
      if (i < PREMISES_MOVE.misfitStreakEvenings) s = withTransfer(later(s, 1));
    }
    expect(premisesMisfit(s)?.row?.type).toBe(main.type);
    // Vagnen: aldrig.
    expect(misfitStreakAfterEvening(startInFoodtruck(3, firstDayOfWeek(3) + 1))).toBeNull();
  });
});
