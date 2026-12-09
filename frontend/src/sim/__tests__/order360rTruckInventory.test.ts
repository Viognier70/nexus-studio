// ORDER 360R — foodtruckens lager: storpack/småpack, partier med hållbarhet, svinn och
// stängning av vagnen. Modulen (sim/truckInventory.ts) står för rena funktioner; testet
// kontrollerar att partierna byggs upp, räknas ned och går ut som de ska.

import { describe, expect, it } from 'vitest';
import {
  addTruckLot,
  emptyTruckInventory,
  recordTruckStockAtOpen,
  settleTruckWaste,
  takeOneTruckPortion,
  totalTruckPortions,
  truckPackDetails,
  TRUCK_SHELF_EVENINGS
} from '../truckInventory';
import { FOODTRUCK, ITEM_BATCH } from '../balance';

describe('ORDER 360R — storpack/småpack kostnad och mängd', () => {
  it('småpack har ITEM_BATCH.dish portioner till fullt pris per portion', () => {
    const d = truckPackDetails('small');
    expect(d.portions).toBe(ITEM_BATCH.dish);
    const base = FOODTRUCK.billSek * FOODTRUCK.goodsShare;
    expect(d.perPortionSek).toBeCloseTo(base, 6);
    expect(d.costSek).toBeCloseTo(ITEM_BATCH.dish * base, 6);
  });

  it('storpack har ITEM_BATCH.dishLargeMultiplier × ITEM_BATCH.dish portioner med rabatt', () => {
    const d = truckPackDetails('large');
    expect(d.portions).toBe(ITEM_BATCH.dish * ITEM_BATCH.dishLargeMultiplier);
    const base = FOODTRUCK.billSek * FOODTRUCK.goodsShare;
    expect(d.perPortionSek).toBeCloseTo(base * ITEM_BATCH.dishLargeDiscount, 6);
    // Rabatten slår mot både per-portion och totalt.
    expect(d.costSek).toBeLessThan(d.portions * base);
  });
});

describe('ORDER 360R — lagret byggs upp av partier och räknas ned i tur', () => {
  it('addTruckLot lägger till och summerar', () => {
    let inv = emptyTruckInventory();
    inv = addTruckLot(inv, 'small', 1);
    inv = addTruckLot(inv, 'large', 1);
    expect(totalTruckPortions(inv)).toBe(ITEM_BATCH.dish + ITEM_BATCH.dish * ITEM_BATCH.dishLargeMultiplier);
  });

  it('takeOneTruckPortion tar en portion ur det äldsta partiet och signalerar tomt lager', () => {
    let inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    const start = totalTruckPortions(inv);
    for (let i = 0; i < start; i++) {
      const res = takeOneTruckPortion(inv);
      expect(res.taken).toBe(true);
      inv = res.inv;
    }
    expect(totalTruckPortions(inv)).toBe(0);
    const last = takeOneTruckPortion(inv);
    expect(last.taken).toBe(false);
  });

  it('servedTonight räknas upp per portion', () => {
    let inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    inv = recordTruckStockAtOpen(inv);
    expect(inv.servedTonight).toBe(0);
    expect(inv.startPortions).toBe(ITEM_BATCH.dish);
    inv = takeOneTruckPortion(inv).inv;
    inv = takeOneTruckPortion(inv).inv;
    expect(inv.servedTonight).toBe(2);
  });
});

describe('ORDER 360R — svinn: partier vars sista kväll har passerat kastas', () => {
  it('partier bygger lastEvening = boughtOn + TRUCK_SHELF_EVENINGS − 1', () => {
    const inv = addTruckLot(emptyTruckInventory(), 'small', 3);
    expect(inv.lots[0].lastEvening).toBe(3 + TRUCK_SHELF_EVENINGS - 1);
  });

  it('settleTruckWaste kastar partier vars sista kväll har passerat; resten står kvar', () => {
    let inv = emptyTruckInventory();
    inv = addTruckLot(inv, 'small', 1); // håller t.o.m. dag 2
    inv = addTruckLot(inv, 'small', 2); // håller t.o.m. dag 3
    const res = settleTruckWaste(inv, 2);
    expect(res.waste.wastedPortions).toBe(ITEM_BATCH.dish);
    expect(res.waste.wastedSek).toBeGreaterThan(0);
    expect(res.waste.carriedPortions).toBe(ITEM_BATCH.dish);
    expect(totalTruckPortions(res.inv)).toBe(ITEM_BATCH.dish);
  });

  it('inget svinn när allt sålts', () => {
    let inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    for (let i = 0; i < ITEM_BATCH.dish; i++) inv = takeOneTruckPortion(inv).inv;
    const res = settleTruckWaste(inv, 1);
    expect(res.waste.wastedPortions).toBe(0);
    expect(res.waste.wastedSek).toBe(0);
    expect(res.waste.carriedPortions).toBe(0);
  });
});
