// ORDER 388 F — stegets pris.

import { describe, expect, it } from 'vitest';
import { depositSek, purchaseLoanSek, stepPriceSek, maxBankLoanSek } from '../ladder';
import { LADDER } from '../balance';

const medals = { stensota: 'brons' as const };

describe('ORDER 388 F — stegets pris', () => {
  it('stepPriceSek = depositSek + purchaseLoanSek', () => {
    const dep = depositSek('vinbar', medals);
    const loan = purchaseLoanSek('vinbar');
    expect(stepPriceSek('vinbar', medals)).toBe(dep + loan);
  });
  it('maxBankLoanSek = pris × maxLoanShareOfPrice', () => {
    const price = stepPriceSek('vinbar', medals);
    expect(maxBankLoanSek('vinbar', medals)).toBe(Math.round(price * LADDER.maxLoanShareOfPrice));
  });
  it('maxLoanShareOfPrice är 0,5 som startvärde', () => {
    expect(LADDER.maxLoanShareOfPrice).toBe(0.5);
  });
});
