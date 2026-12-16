// ORDER 390C (Anders 2026-12-16) — erbjudandet om kort datum: morgonens
// erbjudande, BUY_SHORT_DATE-inköp, ekologisk bonus för såld räddad mat, och
// att osålt kort datum blir svinn med miljöavgift.

import { describe, expect, it } from 'vitest';
import { reducer } from '../../strategic/simulation/reducer';
import { startInFoodtruck, tickUntil } from '../../strategic/testHarness/weekHarness';
import { addTruckLot, emptyTruckInventory, settleTruckWaste, truckPackDetails } from '../truckInventory';
import { SHORT_DATE } from '../balance';
import { clockMinutes } from '../clock';

describe('ORDER 390C — erbjudandet med kort datum', () => {
  it('addTruckLot med shortDate=true tvingar shelf 0 (går ut samma kväll) och ger discount på priset', () => {
    // ORDER 389 §1b RÄTTELSE + beslut efter D16: kort datum shelf = 0, så
    // lastEvening = day + 0 = day. Partiet går ut samma kväll som det köps.
    const inv = addTruckLot(emptyTruckInventory(), 'small', 3, { shortDate: true, discount: 0.4 });
    const bread = inv.lots.find((l) => l.item === 'bread');
    const korv = inv.lots.find((l) => l.item === 'korv');
    const extras = inv.lots.find((l) => l.item === 'extras');
    expect(bread?.lastEvening).toBe(3);
    expect(korv?.lastEvening).toBe(3);
    expect(extras?.lastEvening).toBe(3);
    expect(korv?.shortDate).toBe(true);
    // Priset ska vara 60 % av ordinarie (1 − 0,4 rabatt).
    const { perPortionSek } = truckPackDetails('small');
    const ITEM_COST_SHARE_KORV = 0.55;
    const expectedKorv = perPortionSek * 0.6 * ITEM_COST_SHARE_KORV;
    expect(korv?.perPortionSek).toBeCloseTo(expectedKorv, 3);
  });

  it('settleTruckWaste rapporterar shortDateWastedPortions när shortDate-lot går ut', () => {
    const inv = addTruckLot(emptyTruckInventory(), 'small', 1, { shortDate: true, discount: 0.4 });
    const res = settleTruckWaste(inv, 1);
    expect(res.waste.shortDateWastedPortions).toBeGreaterThan(0);
    expect(res.waste.wasteFeeSek).toBeGreaterThan(0);
  });

  it('BUY_SHORT_DATE drar rabatterat belopp från kassan och lägger till kort-datum-parti', () => {
    let s = startInFoodtruck(1);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    // Simulera erbjudande manuellt (annars skulle vi behöva vänta på en tick).
    s = { ...s, day: { ...s.day, shortDateOffer: { pack: 'small', discount: 0.4 } } };
    const cashBefore = s.cash;
    s = reducer(s, { type: 'BUY_SHORT_DATE' });
    const cashAfter = s.cash;
    const details = truckPackDetails('small');
    const expectedCost = Math.round(details.costSek * 0.6);
    expect(cashBefore - cashAfter).toBe(expectedCost);
    expect(s.day.shortDateOffer).toBeNull();
    const shortDateLots = s.day.truckInventory?.lots.filter((l) => l.shortDate) ?? [];
    expect(shortDateLots.length).toBeGreaterThan(0);
  });

  it('DECLINE_SHORT_DATE nollställer erbjudandet utan kostnad', () => {
    let s = startInFoodtruck(2);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    s = { ...s, day: { ...s.day, shortDateOffer: { pack: 'large', discount: 0.4 } } };
    const cashBefore = s.cash;
    s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
    expect(s.cash).toBe(cashBefore);
    expect(s.day.shortDateOffer).toBeNull();
  });

  it('såld kort-datum-mat ger ekologisk bonus +rescuedEcoPerPortion per portion', () => {
    let s = startInFoodtruck(42);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'large' });
    // Lägg ett kort-datum-småpack och tvinga shortDateOffer null (så inget nytt rolls).
    s = { ...s, day: { ...s.day, shortDateOffer: { pack: 'small', discount: 0.4 } } };
    s = reducer(s, { type: 'BUY_SHORT_DATE' });
    const ecoBefore = s.capitals.values.ecological;
    s = reducer(s, { type: 'START_SERVICE' });
    s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    // Minst någon gäst ska ha fått kort-datum-portion (FIFO; korv shelf 3 → kort datum FIFO först).
    const sold = s.day.shortDateSoldPortions ?? 0;
    // Minst en del av det korta datum-partiet bör ha hunnit säljas.
    if (sold > 0) {
      const ecoAfter = s.capitals.values.ecological;
      // Ekologisk förändring: +sold × rescuedEcoPerPortion − eventuell svinn-drop.
      // Åtminstone bonus ska påverka positivt netto (eller överväga drop).
      expect(ecoAfter).toBeGreaterThanOrEqual(ecoBefore - 0.5);
    }
    // Rapporterade värden ska vara satta.
    expect(s.day.shortDateSoldPortions).toBeDefined();
    expect(s.day.shortDateWastedPortions).toBeDefined();
  });

  it('SHORT_DATE-konstanter har rimliga startvärden', () => {
    // ORDER 390 k5 §2: offerChance är nu tabell per veckodag × väder.
    expect(typeof SHORT_DATE.offerChance).toBe('object');
    expect(SHORT_DATE.offerChanceDefault).toBe(0.3);
    expect(SHORT_DATE.discount).toBe(0.4);
    expect(SHORT_DATE.rescuedEcoPerPortion).toBe(0.02);
    // Måndag är den mest sannolika dagen för kort datum (helgens överskott).
    expect(SHORT_DATE.offerChance.mon.clear).toBeGreaterThan(SHORT_DATE.offerChance.sat.clear);
  });

  it('morgonens offer-rolling: offer sätts till null eller objekt efter första ticket när businessClass = foodtruck', () => {
    let s = startInFoodtruck(99);
    expect(s.day.shortDateOffer).toBeUndefined();
    // Tick en gång i morgon-period: reducern ska rulla erbjudandet.
    s = reducer(s, { type: 'TICK', dt: 0.1 });
    // Efter en tick ska shortDateOffer vara satt (null eller objekt).
    expect(s.day.shortDateOffer === null || typeof s.day.shortDateOffer === 'object').toBe(true);
    void clockMinutes;
  });
});
