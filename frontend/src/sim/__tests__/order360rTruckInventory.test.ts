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
  // ORDER 389F k4 §1b RÄTTELSE (Anders 2026-12-16) — shelf är EXTRA kvällar
  // efter inköpet: bröd 1 (säljs inköpskvällen + 1 kväll till), korv 3, tillbehör 7.
  it('addTruckLot delar upp paketet i korv, bröd och tillbehör med egen hållbarhet', () => {
    const inv = addTruckLot(emptyTruckInventory(), 'small', 3);
    const items = new Set(inv.lots.map((l) => l.item));
    expect(items.has('korv')).toBe(true);
    expect(items.has('bread')).toBe(true);
    expect(items.has('extras')).toBe(true);
    const bread = inv.lots.find((l) => l.item === 'bread');
    expect(bread?.lastEvening).toBe(3 + 1); // bröd säljs dag 3 och dag 4, går ut efter dag 4
    const korv = inv.lots.find((l) => l.item === 'korv');
    expect(korv?.lastEvening).toBe(3 + 3);
    const extras = inv.lots.find((l) => l.item === 'extras');
    expect(extras?.lastEvening).toBe(3 + 7);
  });

  it('settleTruckWaste kastar bröd som gått ut även om korv står kvar', () => {
    let inv = emptyTruckInventory();
    inv = addTruckLot(inv, 'small', 1); // bröd lastEvening = 2, korv = 4, tillbehör = 8
    // Bröd går ut efter dag 2; kolla med day 2.
    const res = settleTruckWaste(inv, 2);
    // Brödet (5 enheter) går till svinn; korv och tillbehör står kvar.
    expect(res.waste.wastedPortions).toBeGreaterThan(0);
    expect(res.waste.wastedGoodsSek).toBeGreaterThan(0);
    // TRUCK_WASTE: miljöavgift = andel av varukostnad + pickup-avgift.
    expect(res.waste.wasteFeeSek).toBeGreaterThan(0);
    // Korv och tillbehör ligger kvar.
    expect(res.waste.carriedPortions).toBeGreaterThan(0);
    void ITEM_BATCH; void TRUCK_SHELF_EVENINGS; void totalTruckPortions;
  });

  it('inget svinn och ingen avgift när allt sålts', () => {
    let inv = addTruckLot(emptyTruckInventory(), 'small', 1);
    for (let i = 0; i < ITEM_BATCH.dish; i++) inv = takeOneTruckPortion(inv).inv;
    const res = settleTruckWaste(inv, 1);
    expect(res.waste.wastedPortions).toBe(0);
    expect(res.waste.wasteFeeSek).toBe(0);
    expect(res.waste.carriedPortions).toBe(0);
  });
});
