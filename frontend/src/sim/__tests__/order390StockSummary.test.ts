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

  it('ett småpack ger 5 portioner; på inköpsdagen går inget ut, men dag efter går brödet', () => {
    // ORDER 389 §1b RÄTTELSE — bröd shelf 1 = säljs inköpsdagen + 1 kväll till.
    // lastEvening = day + 1 = 2 för en köp dag 1.
    const inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    const s = truckStockSummary(inv, 1);
    expect(s.korv.total).toBe(5);
    expect(s.bread.total).toBe(5);
    expect(s.portionCap).toBe(5);
    // Dag 1: inget bröd går ut i kväll (brödet håller till och med dag 2).
    expect(s.bread.expiringTonight).toBe(0);
    expect(s.expiringPortionsTonight).toBe(0);
    // Dag 2: brödet går ut.
    const s2 = truckStockSummary(inv, 2);
    expect(s2.bread.expiringTonight).toBe(5);
    expect(s2.expiringPortionsTonight).toBe(5);
  });

  it('kort-datum-lot flaggas via hasShortDate', () => {
    const inv = addTruckLot(emptyTruckInventory(), 'small', 1, { shortDate: true, discount: 0.4 });
    const s = truckStockSummary(inv, 1);
    expect(s.hasShortDate).toBe(true);
    expect(s.korv.shortDate).toBe(5);
    expect(s.bread.shortDate).toBe(5);
  });

  it('storpack efter småpack: portionCap = summan, begränsande livsmedel är bröd eller korv', () => {
    let inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    inv = addTruckLot(inv, 'large', 1);
    const small = truckPackDetails('small').portions;
    const large = truckPackDetails('large').portions;
    const s = truckStockSummary(inv, 1);
    expect(s.portionCap).toBe(small + large);
    expect(['bread', 'korv']).toContain(s.limitingItem);
  });

  it('nästa dag: bröd från dag 1 är nu det som går ut i kväll (shelf 1), korv står kvar', () => {
    // Bröd lastEvening = 1 + 1 = 2. På dag 2 går det ut.
    const inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    const s = truckStockSummary(inv, 2);
    expect(s.bread.expiringTonight).toBe(5);
    // Korven (shelf 3 → lastEvening 4) står kvar.
    expect(s.korv.total).toBe(5);
    expect(s.korv.expiringTonight).toBe(0);
  });
});
