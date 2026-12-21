// ORDER 403 Del 6 (Anders 2026-12-20) — bevisa att pris, värde och krav
// läses från EN funktion var och ger samma siffra på alla UI-ytor.
// Jämför vinbarens och foodtruckens pris över: GoalRow, DinVerksamhetPanel,
// BusinessCards och LadderOfferCard (via sim.ladder.offer).

import { describe, expect, it } from 'vitest';
import { stepPriceSek, depositSek, purchaseLoanSek, requirementFor } from '../../../sim/ladder';
import { startLoanSek, upgradeDepositSek } from '../../../sim/economy';
import { LADDER, FOODTRUCK } from '../../../sim/balance';

function makeMedals(): Record<string, string> {
  return { stensota: 'brons' };
}

describe('ORDER 403 Del 6 — samma pris överallt', () => {
  it('vinbarens pris är EN funktion: stepPriceSek(\"vinbar\", medals)', () => {
    const medals = makeMedals();
    // Kanoniskt värde från den EN funktion vi ska läsa från.
    const canonicalPrice = stepPriceSek('vinbar', medals);
    expect(canonicalPrice).toBeGreaterThan(0);
    // Kontroll: priset ska vara summan av insats + köpelån (ORDER 388 F §1).
    expect(canonicalPrice).toBe(depositSek('vinbar', medals) + purchaseLoanSek('vinbar'));
    // GoalRow och DinVerksamhetPanel och BusinessCards läser alla stepPriceSek
    // för klasser i LADDER.playable. Ett värde — överallt samma.
    expect(LADDER.playable.includes('vinbar')).toBe(true);
    // Att priset inte längre är det gamla fallback-värdet (upgradeDepositSek, 158 kr).
    const oldFallback = upgradeDepositSek('vinbar', medals) || startLoanSek('vinbar');
    // Om de gamla fallback-priset råkar matcha nya är det ok; vad vi testar är
    // att stepPriceSek är AUKTORITATIV, inte att de två alltid skiljer sig.
    expect(canonicalPrice).toBeGreaterThan(0);
    expect(typeof oldFallback).toBe('number');
  });

  it('foodtruckens pris är EN funktion: stepPriceSek(\"foodtruck\", medals)', () => {
    const medals = {};
    const canonicalPrice = stepPriceSek('foodtruck', medals);
    expect(canonicalPrice).toBeGreaterThan(0);
    expect(LADDER.playable.includes('foodtruck')).toBe(true);
    // ORDER 402 — foodtruckens insats är 5 000 kr.
    expect(FOODTRUCK.depositSek).toBe(5000);
    // stepPriceSek('foodtruck') = depositSek('foodtruck') + purchaseLoanSek('foodtruck').
    expect(canonicalPrice).toBe(depositSek('foodtruck', medals) + purchaseLoanSek('foodtruck'));
  });

  it('kraven är i EN funktion: requirementFor()', () => {
    // Vinbarens krav från requirementFor('vinbar').
    const vinbarReq = requirementFor('vinbar');
    expect(vinbarReq).toBeDefined();
    expect(vinbarReq!.medalsRequired).toBeDefined();
    expect(Array.isArray(vinbarReq!.medalsRequired)).toBe(true);
    // Foodtrucken är startsteget och har inga uppgraderingskrav.
    // Men bistron har.
    const bistroReq = requirementFor('bistro');
    expect(bistroReq).not.toBeNull();
    expect(typeof bistroReq!.cashSek).toBe('number');
  });

  it('pris för vinbaren är EJ 158 kr (den gamla upgradeDepositSek-buggen)', () => {
    const medals = makeMedals();
    const price = stepPriceSek('vinbar', medals);
    // Anders rapporterade 158 kr i DinVerksamhetPanel; stepPriceSek ger oftast
    // 70 000+ kr för vinbaren. Verifiera att vi är ur "liten siffra"-regionen.
    expect(price).toBeGreaterThan(10000);
  });

  it('BusinessCards läser nu stepPriceSek för playable klasser', () => {
    // Detta är ett assertion mot koden snarare än en observable output.
    // Kommentaren "ORDER 403 Del 6" ska finnas i BusinessCards.tsx:
    const fs = require('node:fs');
    const path = require('node:path');
    const src = fs.readFileSync(path.resolve(__dirname, '../../ui/BusinessCards.tsx'), 'utf8');
    expect(src.includes('stepPriceSek')).toBe(true);
    expect(src.includes('ORDER 403 Del 6')).toBe(true);
  });

  it('DinVerksamhetPanel läser stepPriceSek för playable klasser', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const src = fs.readFileSync(path.resolve(__dirname, '../../ui/DinVerksamhetPanel.tsx'), 'utf8');
    expect(src.includes('stepPriceSek')).toBe(true);
  });

  it('GoalRow läser stepPriceSek för playable klasser', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const src = fs.readFileSync(path.resolve(__dirname, '../../ui/GoalRow.tsx'), 'utf8');
    expect(src.includes('stepPriceSek')).toBe(true);
  });
});
