// ORDER 390 k5 §4 (Anders 2026-12-17) — bevis att vad som blir över efter
// service antingen (a) ligger kvar i lagret med sin hållbarhet, eller (b)
// räknas som svinn via settleTruckWaste. Inget försvinner spårlöst.
//
// Test: 75 portioner köps på morgonen, 60 "serveras" (dras via
// takeOneTruckPortion), och vi kontrollerar att de 15 som blir kvar finns
// i lagret (med rätt lastEvening) eller har räknats som svinn.

import { describe, expect, it } from 'vitest';
import {
  addTruckLot,
  emptyTruckInventory,
  settleTruckWaste,
  takeOneTruckPortion,
  totalTruckPortions,
  truckShelfEvenings
} from '../truckInventory';

describe('ORDER 390 k5 §4 — leftovers carriar eller räknas som svinn', () => {
  it('köp 75, sälj 60: 15 ligger kvar i lagret med korrekt hållbarhet', () => {
    const day = 1;
    let inv = emptyTruckInventory();
    // 4 storpack × 20 = 80 portioner, men låt oss exakt sätta 75 via pack-mix.
    // 3 storpack = 60, + 3 småpack = 15 ⇒ 75.
    for (let i = 0; i < 3; i++) inv = addTruckLot(inv, 'large', day);
    for (let i = 0; i < 3; i++) inv = addTruckLot(inv, 'small', day);
    expect(totalTruckPortions(inv)).toBe(75);

    // Serva 60 portioner.
    for (let i = 0; i < 60; i++) {
      const r = takeOneTruckPortion(inv, day);
      expect(r.taken).toBe(true);
      inv = r.inv;
    }
    expect(totalTruckPortions(inv)).toBe(15);

    // Vid stängning: settleTruckWaste. Allt köpt i dag har lastEvening > day
    // (bröd shelf 1 → lastEvening = day + 1; korv shelf 3; tillbehör shelf 7).
    // Inget går ut i kväll (day), så ingen svinn.
    const settled = settleTruckWaste(inv, day);
    expect(settled.waste.wastedPortions).toBe(0);
    // Lots carriar: bröd, korv, tillbehör ska finnas kvar.
    const kept = settled.inv.lots.filter((l) => l.portions > 0);
    const breadLots = kept.filter((l) => l.item === 'bread');
    const korvLots = kept.filter((l) => l.item === 'korv');
    const extrasLots = kept.filter((l) => l.item === 'extras');
    expect(breadLots.length).toBeGreaterThan(0);
    expect(korvLots.length).toBeGreaterThan(0);
    expect(extrasLots.length).toBeGreaterThan(0);
    // Bröd lastEvening = day + 1.
    for (const l of breadLots) expect(l.lastEvening).toBe(day + truckShelfEvenings('bread'));
    // Korv lastEvening = day + 3.
    for (const l of korvLots) expect(l.lastEvening).toBe(day + truckShelfEvenings('korv'));
    // Tillbehör lastEvening = day + 7.
    for (const l of extrasLots) expect(l.lastEvening).toBe(day + truckShelfEvenings('extras'));
  });

  it('nästa kväll (day+1): brödet som carriat går ut. Serva 0 → 15 brödportioner till svinn.', () => {
    const day = 1;
    let inv = emptyTruckInventory();
    for (let i = 0; i < 3; i++) inv = addTruckLot(inv, 'large', day);
    for (let i = 0; i < 3; i++) inv = addTruckLot(inv, 'small', day);
    // Serva 60 första kvällen.
    for (let i = 0; i < 60; i++) inv = takeOneTruckPortion(inv, day).inv;
    inv = settleTruckWaste(inv, day).inv;
    expect(totalTruckPortions(inv)).toBe(15);

    // Dag 2: serva 0, stäng.
    const nextDay = day + 1;
    const settled2 = settleTruckWaste(inv, nextDay);
    // Brödet: shelf 1 → lastEvening = 2 = nextDay → ska rensas.
    const breadWasted = settled2.inv.lots
      .filter((l) => l.item === 'bread')
      .reduce((a, l) => a + l.portions, 0);
    expect(breadWasted).toBe(0);
    // settleTruckWaste räknar portionEquivalent = max(korv, bread, extras-equiv).
    // Brödsvinnet är 15 portioner, så wastedPortions ska vara minst 15.
    expect(settled2.waste.wastedPortions).toBeGreaterThanOrEqual(15);
    expect(settled2.waste.wasteFeeSek).toBeGreaterThan(0);
  });

  it('inget försvinner utan att räknas: summan sålt + kvar + svinn = inköpt', () => {
    const day = 1;
    let inv = emptyTruckInventory();
    for (let i = 0; i < 3; i++) inv = addTruckLot(inv, 'large', day);
    for (let i = 0; i < 3; i++) inv = addTruckLot(inv, 'small', day);
    const bought = 75;
    expect(totalTruckPortions(inv)).toBe(bought);

    // Serva 60.
    let served = 0;
    for (let i = 0; i < 60; i++) {
      const r = takeOneTruckPortion(inv, day);
      if (!r.taken) break;
      inv = r.inv;
      served += 1;
    }
    const leftBeforeSettle = totalTruckPortions(inv);
    // Dag 1 stängning — inget går ut än.
    const s1 = settleTruckWaste(inv, day);
    const wasted1 = s1.waste.wastedPortions;
    const kept1 = totalTruckPortions(s1.inv);
    // Alla brödportioner carriar ännu (lastEvening = 2 > day 1).
    expect(served + kept1 + wasted1).toBe(bought);
    expect(leftBeforeSettle).toBe(kept1 + wasted1);

    // Dag 2 (ingen försäljning) — brödet går ut.
    const s2 = settleTruckWaste(s1.inv, day + 1);
    const wasted2 = s2.waste.wastedPortions;
    const kept2 = totalTruckPortions(s2.inv);
    // Alla korv (shelf 3) och tillbehör (shelf 7) carriar vidare.
    expect(kept1).toBe(wasted2 + kept2);
  });
});
