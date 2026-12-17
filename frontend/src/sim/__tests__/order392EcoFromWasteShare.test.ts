// ORDER 392 del 1 (Anders 2026-12-17) — ekologiska poäng följer svinnandelen.
// Ren enhet-test av regeln (utan reducern) för att bevisa beteendet:
// - 6 kvällar med 4 % svinn → poängen stiger mot 1,0.
// - 6 kvällar med 30 % → sjunker mot 0.
// - En kväll med 50 % efter fem med 3 % (från 0,9) → poängen stannar över 0,5.
// - Invariant: sålt + kvar + svinn = inköpt (kolla via truckInventory-test).

import { describe, expect, it } from 'vitest';
import { ECOLOGICAL } from '../balance';

// Ren modell av regeln (samma som reducer.ts gör efter settleTruckWaste).
function tickEco(current: number, window: number[], newShare: number, shortDateSoldParty = false): { next: number; nextWindow: number[]; target: number } {
  const nextWindow = [...window, newShare].slice(-ECOLOGICAL.wasteShareWindowEvenings);
  const avg = nextWindow.reduce((a, s) => a + s, 0) / nextWindow.length;
  const range = ECOLOGICAL.wasteShareWorst - ECOLOGICAL.wasteShareBest;
  const target = avg <= ECOLOGICAL.wasteShareBest
    ? 1
    : avg >= ECOLOGICAL.wasteShareWorst
      ? 0
      : 1 - (avg - ECOLOGICAL.wasteShareBest) / range;
  let next = current + (target - current) * ECOLOGICAL.approachRate;
  if (shortDateSoldParty) next = Math.min(1, next + ECOLOGICAL.shortDateRescueBonus);
  return { next: Math.max(0, Math.min(1, next)), nextWindow, target };
}

describe('ORDER 392 del 1 — ekologiska poäng följer svinnandel', () => {
  it('6 kvällar med 4 % svinn → stiger mot 1,0', () => {
    let eco: number = ECOLOGICAL.start; // 0,5
    let win: number[] = [];
    for (let i = 0; i < 6; i++) {
      const r = tickEco(eco, win, 0.04);
      eco = r.next;
      win = r.nextWindow;
    }
    // wasteShareBest = 0,05 och 4 % < 5 % → target 1,0
    // approachRate 0,2; efter 6 steg: 0,5 → 0,5 + 0,5*(1-0,8^6) ≈ 0,5 + 0,5*0,738 ≈ 0,87
    expect(eco).toBeGreaterThan(0.8);
    expect(eco).toBeLessThan(1);
  });

  it('6 kvällar med 30 % svinn → sjunker mot 0', () => {
    let eco: number = ECOLOGICAL.start;
    let win: number[] = [];
    for (let i = 0; i < 6; i++) {
      const r = tickEco(eco, win, 0.30);
      eco = r.next;
      win = r.nextWindow;
    }
    // 30 % > 25 % → target 0
    // approachRate 0,2; efter 6 steg: 0,5 → 0,5*0,8^6 ≈ 0,131
    expect(eco).toBeLessThan(0.2);
    expect(eco).toBeGreaterThan(0);
  });

  it('en kväll med 50 % efter fem med 3 % (från 0,9) → stannar över 0,5', () => {
    let eco = 0.9;
    let win: number[] = [];
    // Fem kvällar med 3 % för att fylla fönstret
    for (let i = 0; i < 5; i++) {
      const r = tickEco(eco, win, 0.03);
      eco = r.next;
      win = r.nextWindow;
    }
    // Nu är fönstret [3%, 3%, 3%, 3%, 3%], snitt 3%, target 1,0.
    // Eco bör vara nära 1,0 (approchRate 0,2 från 0,9).
    expect(eco).toBeGreaterThan(0.9);
    // Nu en kväll med 50 % svinn. Fönstret blir [3%, 3%, 3%, 3%, 3%, 50%],
    // snitt (15 + 50)/600 = 65/600 ≈ 10,83 %.
    // Target = 1 - (0,1083 - 0,05)/0,2 = 1 - 0,2917 = 0,708.
    // Eco → eco + 0,2*(0,708 - eco). Från 0,98: 0,98 + 0,2*(0,708-0,98) = 0,926.
    const r = tickEco(eco, win, 0.50);
    expect(r.next).toBeGreaterThan(0.5);
  });

  it('räddat kort datum ger bonus efter rörelsen, cap 1,0', () => {
    const current = 0.95;
    const r = tickEco(current, [0, 0, 0, 0, 0], 0, true); // short date såld
    // target 1, approach 0,2: 0,95 + 0,2*(1-0,95) = 0,96. + 0,02 = 0,98.
    expect(r.next).toBeGreaterThanOrEqual(0.98);
    expect(r.next).toBeLessThanOrEqual(1);
  });

  it('cap vid 1,0 även med max bonus', () => {
    const current = 0.99;
    const r = tickEco(current, [0, 0, 0, 0, 0, 0], 0, true);
    // target 1, approach 0,2: 0,99 + 0,2*(1-0,99) = 0,992. + 0,02 = 1,012 → cap 1.
    expect(r.next).toBe(1);
  });

  it('cap vid 0 även med hög svinnandel', () => {
    const current = 0.02;
    const r = tickEco(current, [0.5, 0.5, 0.5, 0.5, 0.5], 0.5);
    // target 0, approach 0,2: 0,02 + 0,2*(0-0,02) = 0,016. Fortfarande > 0 men lågt.
    expect(r.next).toBeGreaterThanOrEqual(0);
    expect(r.next).toBeLessThanOrEqual(0.02);
  });
});
