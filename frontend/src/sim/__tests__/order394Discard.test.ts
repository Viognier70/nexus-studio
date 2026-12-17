// ORDER 394 Del 2 (Anders 2026-12-17) — spelaren slänger gårdagens bröd.
// Verifiera att discardTruckLot:
//  - plockar bort rätt parti (match på item + boughtOn + lastEvening)
//  - räknar wastedGoodsSek + wasteFeeSek rätt
//  - lämnar övriga partier orörda

import { describe, expect, it } from 'vitest';
import { addTruckItemLot, discardTruckLot } from '../truckInventory';

const empty = { lots: [], startPortions: 0, servedTonight: 0 };

describe('ORDER 394 Del 2 — slänga gårdagens bröd', () => {
  it('discardTruckLot plockar bort det matchande partiet', () => {
    // Köp bröd dag 1 (lastEvening = 1 + 2 = 3)
    const day1 = addTruckItemLot(empty, 'bread', 'large', 1);
    // Köp bröd dag 2 (lastEvening = 2 + 2 = 4) + ny annan vara
    const day2Bread = addTruckItemLot(day1, 'bread', 'large', 2);
    const day2 = addTruckItemLot(day2Bread, 'korv', 'large', 2);
    expect(day2.lots.filter((l) => l.item === 'bread').length).toBe(2);

    // Slänga dag 1-brödet (boughtOn=1, lastEvening=3)
    const dag1Bread = day2.lots.find((l) => l.item === 'bread' && l.boughtOn === 1)!;
    const r = discardTruckLot(day2, { item: 'bread', boughtOn: 1, lastEvening: dag1Bread.lastEvening });

    expect(r.wastedPortions).toBeGreaterThan(0);
    expect(r.wastedGoodsSek).toBe(Math.round(dag1Bread.portions * dag1Bread.perPortionSek));
    expect(r.wasteFeeSek).toBeGreaterThan(0);
    // Återstående: dag 2-brödet + korven.
    expect(r.inv.lots.filter((l) => l.item === 'bread').length).toBe(1);
    expect(r.inv.lots.filter((l) => l.item === 'bread')[0].boughtOn).toBe(2);
    expect(r.inv.lots.filter((l) => l.item === 'korv').length).toBe(1);
  });

  it('discardTruckLot utan match ger noll-effekt', () => {
    const day1 = addTruckItemLot(empty, 'bread', 'large', 1);
    const r = discardTruckLot(day1, { item: 'bread', boughtOn: 99, lastEvening: 99 });
    expect(r.wastedPortions).toBe(0);
    expect(r.wastedGoodsSek).toBe(0);
    expect(r.inv.lots.length).toBe(day1.lots.length);
  });
});
