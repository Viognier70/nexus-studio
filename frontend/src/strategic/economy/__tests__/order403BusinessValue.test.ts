// ORDER 403 Del 1 (Anders 2026-12-20) — verksamhetens värde från prestation.
import { describe, expect, it } from 'vitest';
import { businessValue, eveningFinancials, TG_TARGET } from '../businessValue';
import { BUSINESS_VALUE } from '../../../sim/balance';
import type { SimulationState } from '../../types';

function makeState(opts: {
  cash?: number;
  dayNumber?: number;
  reputation?: number;
  evenings?: Array<{ dayNumber: number; resultSek: number; revenueSek?: number; wasteFeeSek?: number; kitchenPercent?: number }>;
} = {}): SimulationState {
  return {
    cash: opts.cash ?? 20000,
    reputation: opts.reputation ?? 0.5,
    day: { dayNumber: opts.dayNumber ?? 10, period: 'morning' },
    economy: {
      businessClass: 'foodtruck',
      loan: null,
      eveningResults: opts.evenings ?? []
    },
    medals: {},
    sustainabilityLevels: null,
    guestBuzz: []
  } as unknown as SimulationState;
}

describe('ORDER 403 Del 1 — eveningFinancials', () => {
  it('räknar bruttovinst, bruttomarginal, TB, TG och rörelseresultat ur en kväll', () => {
    const f = eveningFinancials({ dayNumber: 1, resultSek: 2000, revenueSek: 10000, kitchenPercent: 0.35, wasteFeeSek: 200 });
    expect(f.revenueSek).toBe(10000);
    expect(f.cogsSek).toBe(3500); // 10 000 × 0,35
    expect(f.grossProfitSek).toBe(6500);
    expect(f.grossMarginShare).toBeCloseTo(0.65, 2);
    expect(f.tbSek).toBe(6300); // 10 000 − 3 500 − 200 svinnavgift
    expect(f.tgShare).toBeCloseTo(0.63, 2);
    expect(f.operatingResultSek).toBe(2000);
  });

  it('TG_TARGET = 1 − kitchenPercentTarget (0,65)', () => {
    expect(TG_TARGET).toBeCloseTo(0.65, 2);
  });
});

describe('ORDER 403 Del 1 — businessValue', () => {
  it('ingen historia: multipeln är minst floor (2 veckor), goodwill 0', () => {
    const s = makeState();
    const v = businessValue(s);
    expect(v.multiplier).toBeGreaterThanOrEqual(BUSINESS_VALUE.multipleFloorWeeks);
    expect(v.goodwillSek).toBe(0);
    expect(v.totalSek).toBeGreaterThan(0); // Minst tillgångarnas värde
  });

  it('fyra veckor med samma resultat ger stabilitet 1 (CV = 0)', () => {
    // 4 veckor × 7 dagar = 28 kvällar, 2 000 kr/kväll
    const evenings = [];
    for (let d = 0; d < 28; d++) {
      evenings.push({ dayNumber: 100 - d, resultSek: 2000, revenueSek: 10000, kitchenPercent: 0.35 });
    }
    const s = makeState({ dayNumber: 100, evenings });
    const v = businessValue(s);
    expect(v.stability).toBeCloseTo(1, 2);
    expect(v.historyFillShare).toBeCloseTo(1, 2);
  });

  it('multipeln stannar inom golv (2) och tak (12)', () => {
    // Maxa alla termer: rykte 1, TG mycket högre än mål, stabilitet 1
    const evenings = [];
    for (let d = 0; d < 28; d++) {
      // Hög TG: wasteFee 0, kitchenPercent 0.05 → TG ~0.95
      evenings.push({ dayNumber: 100 - d, resultSek: 5000, revenueSek: 10000, kitchenPercent: 0.05, wasteFeeSek: 0 });
    }
    const s = makeState({ dayNumber: 100, reputation: 1, evenings });
    const v = businessValue(s);
    expect(v.multiplier).toBeLessThanOrEqual(BUSINESS_VALUE.multipleCapWeeks);
    expect(v.multiplier).toBeGreaterThanOrEqual(BUSINESS_VALUE.multipleFloorWeeks);
  });

  it('goodwill blir aldrig negativ även om rörelseresultatet är negativt', () => {
    const evenings = [];
    for (let d = 0; d < 7; d++) {
      evenings.push({ dayNumber: 10 - d, resultSek: -500, revenueSek: 1000, kitchenPercent: 0.9 });
    }
    const s = makeState({ dayNumber: 10, evenings });
    const v = businessValue(s);
    expect(v.goodwillSek).toBeGreaterThanOrEqual(0);
  });

  it('nya verksamheter med kort historia värderas lägre (historyFillShare < 1)', () => {
    // En vecka (7 kvällar)
    const evenings1 = Array.from({ length: 7 }, (_, d) => ({
      dayNumber: 10 - d, resultSek: 1000, revenueSek: 10000, kitchenPercent: 0.35
    }));
    // Fyra veckor (28 kvällar)
    const evenings4 = Array.from({ length: 28 }, (_, d) => ({
      dayNumber: 100 - d, resultSek: 1000, revenueSek: 10000, kitchenPercent: 0.35
    }));
    const v1 = businessValue(makeState({ dayNumber: 10, evenings: evenings1 }));
    const v4 = businessValue(makeState({ dayNumber: 100, evenings: evenings4 }));
    expect(v1.historyFillShare).toBeLessThan(v4.historyFillShare);
    expect(v1.normalWeeklyResultSek).toBeLessThan(v4.normalWeeklyResultSek);
  });

  it('räntor och amortering räknas inte in (resultSek är auktoritativt)', () => {
    // resultSek 2000 oavsett om lånet skulle dra något
    const evenings = [{ dayNumber: 10, resultSek: 2000, revenueSek: 10000, kitchenPercent: 0.35 }];
    const s = makeState({ dayNumber: 10, evenings });
    const v = businessValue(s);
    expect(v.normalWeeklyResultSek).toBe(500); // 2000 × (1/4 historia-skala)
  });

  it('exporterar multipelns fyra delar (base + rykte + TG + stabilitet)', () => {
    const v = businessValue(makeState());
    expect(v.multiplierParts).toHaveProperty('base');
    expect(v.multiplierParts).toHaveProperty('reputation');
    expect(v.multiplierParts).toHaveProperty('tg');
    expect(v.multiplierParts).toHaveProperty('stability');
  });

  it('flaggar att tillgångsvärdering saknar inköpspris/värdeminskning per klass', () => {
    const v = businessValue(makeState());
    expect(v.flags.some((f) => /assets:använder FOODTRUCK\.depositSek/.test(f))).toBe(true);
  });
});
