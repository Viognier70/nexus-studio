// ORDER 390A/B (Anders 2026-12-16) — lagersammanfattningen per vara.
// Spelaren ska slippa inventera: totalen, vad som går ut i kväll, och vad som
// tar slut först syns direkt i förberedelsen.

import { describe, expect, it } from 'vitest';
import { addTruckLot, emptyTruckInventory, truckStockSummary, truckPackDetails } from '../truckInventory';

describe('ORDER 390A/B — truckStockSummary', () => {
  it('tomt lager ger noll över hela linjen', () => {
    const s = truckStockSummary(null, 1);
    expect(s.portionCap).toBe(0);
    expect(s.korv.total).toBe(0);
    expect(s.bread.total).toBe(0);
    expect(s.expiringPortionsTonight).toBe(0);
    expect(s.hasShortDate).toBe(false);
  });

  it('ett småpack ger 5 portioner och begränsas av bröd (shelf 1)', () => {
    const inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    const s = truckStockSummary(inv, 1);
    expect(s.korv.total).toBe(5);
    expect(s.bread.total).toBe(5);
    expect(s.portionCap).toBe(5);
    // Brödet går ut i kväll (shelf 1).
    expect(s.bread.expiringTonight).toBe(5);
    expect(s.expiringPortionsTonight).toBe(5);
  });

  it('kort-datum-lot flaggas via hasShortDate', () => {
    const inv = addTruckLot(emptyTruckInventory(), 'small', 1, { shortDate: true, discount: 0.4 });
    const s = truckStockSummary(inv, 1);
    expect(s.hasShortDate).toBe(true);
    expect(s.korv.shortDate).toBe(5);
    expect(s.bread.shortDate).toBe(5);
  });

  it('storpack efter småpack: portionCap = summan, limitingItem = brödet', () => {
    let inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    inv = addTruckLot(inv, 'large', 1);
    const small = truckPackDetails('small').portions;
    const large = truckPackDetails('large').portions;
    const s = truckStockSummary(inv, 1);
    expect(s.portionCap).toBe(small + large);
    // Alla livsmedel går ut dag 1 (bröd shelf 1); limiting är bröd eller korv (samma antal).
    expect(['bread', 'korv']).toContain(s.limitingItem);
  });

  it('nästa dag: bröd från dag 1 är borta (shelf 1), korv står kvar', () => {
    // Simulera dag 1-inköp, titta på läget dag 2.
    const inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    const s = truckStockSummary(inv, 2);
    // På dag 2: brödet (lastEvening 1) har gått ut — summary räknar fortfarande det
    // (settleTruckWaste har inte kört), men expiringTonight ska inte dubbelräkna.
    expect(s.bread.expiringTonight).toBe(0); // inget nytt går ut i KVÄLL (dag 2); allt gick ut dag 1
    // Korven (shelf 3 → lastEvening 3) står kvar.
    expect(s.korv.total).toBe(5);
    expect(s.korv.expiringTonight).toBe(0);
  });
});
