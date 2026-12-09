// ORDER 360R (Anders 2026-12-09, provspelet: "Foodtruckens lager: varorna köps in i storpack
// eller småpack och räknas ned under kvällen. Lagret syns i förberedelsen och under kvällen.
// Färskvaror håller ett antal dagar, och det som kastas blir svinn i kronor och syns i
// bokslutet. Tar varorna slut stänger vagnen, gästerna som kommer senare vänder och ryktet
// sjunker.")
//
// Foodtrucken har bara en vara (kvällens portioner, oavsett kök). Inköpet görs i storpack
// (ITEM_BATCH.dishLargeMultiplier × ITEM_BATCH.dish = 20 portioner, 15 % rabatt per portion)
// eller småpack (ITEM_BATCH.dish = 5 portioner, fullt pris). Portionerna står i partier med
// inköpsdag och sista kväll (TRUCK_SHELF_EVENINGS = 2): en portion köpt måndag säljs
// måndag och tisdag, och blir svinn efter tisdagens service.
//
// Det här är en egen modul — foodtrucken sparas inte i state.dishPortions/dishLots (som
// bygger på menyn). Lagret läggs direkt på day.truckInventory och räknas ned i service.ts
// när en gäst betalar vid luckan.

import { FOODTRUCK, ITEM_BATCH, TRUCK_INVENTORY } from './balance';

/** Antal kvällar en foodtruck-portion håller (inköpskvällen medräknad). */
export const TRUCK_SHELF_EVENINGS = TRUCK_INVENTORY.shelfEvenings;

export interface TruckPortionLot {
  portions: number;
  /** Spelets dag då portionerna köptes. */
  boughtOn: number;
  /** Den sista kvällen de går att sälja. */
  lastEvening: number;
  /** Vad en portion kostade vid inköpet (storpack ger lägre tal). */
  perPortionSek: number;
}

export interface TruckInventory {
  lots: TruckPortionLot[];
  /** Portioner vid servicens start (för UI och bokslut). */
  startPortions: number;
  /** Portioner som gick åt att servera i kvällen (räknas upp när gäster betalar). */
  servedTonight: number;
}

export function emptyTruckInventory(): TruckInventory {
  return { lots: [], startPortions: 0, servedTonight: 0 };
}

export function totalTruckPortions(inv: TruckInventory | undefined | null): number {
  if (!inv) return 0;
  return inv.lots.reduce((a, l) => a + l.portions, 0);
}

/** Kostnaden per portion i kronor: grundpriset (FOODTRUCK.billSek × FOODTRUCK.goodsShare). */
export function truckPerPortionCostSek(): number {
  return FOODTRUCK.billSek * FOODTRUCK.goodsShare;
}

export type TruckPack = 'small' | 'large';

/** Portioner och kostnad för ett paket. */
export function truckPackDetails(pack: TruckPack): { portions: number; costSek: number; perPortionSek: number } {
  const portions = pack === 'large' ? ITEM_BATCH.dish * ITEM_BATCH.dishLargeMultiplier : ITEM_BATCH.dish;
  const base = truckPerPortionCostSek();
  const perPortionSek = pack === 'large' ? base * ITEM_BATCH.dishLargeDiscount : base;
  const costSek = portions * perPortionSek;
  return { portions, costSek, perPortionSek };
}

/** Lägg till ett parti (slås ihop med samma inköpsdag och pris). */
export function addTruckLot(inv: TruckInventory, pack: TruckPack, day: number): TruckInventory {
  const { portions, perPortionSek } = truckPackDetails(pack);
  if (portions <= 0) return inv;
  const lastEvening = day + TRUCK_SHELF_EVENINGS - 1;
  const lots = inv.lots.map((l) => ({ ...l }));
  const same = lots.find((l) => l.boughtOn === day && l.lastEvening === lastEvening && l.perPortionSek === perPortionSek);
  if (same) same.portions += portions;
  else lots.push({ portions, boughtOn: day, lastEvening, perPortionSek });
  lots.sort((a, b) => a.lastEvening - b.lastEvening || a.boughtOn - b.boughtOn);
  return { ...inv, lots };
}

/** Ta en portion ur det partiet som går ut först. Returnerar null när lagret är tomt. */
export function takeOneTruckPortion(inv: TruckInventory): { inv: TruckInventory; taken: boolean } {
  if (totalTruckPortions(inv) <= 0) return { inv, taken: false };
  const lots: TruckPortionLot[] = [];
  let taken = false;
  for (const l of inv.lots) {
    if (!taken && l.portions > 0) {
      const next = l.portions - 1;
      if (next > 0) lots.push({ ...l, portions: next });
      taken = true;
    } else lots.push({ ...l });
  }
  return { inv: { ...inv, lots, servedTonight: inv.servedTonight + (taken ? 1 : 0) }, taken };
}

/** Sätter startPortions och nollställer servedTonight (när servicen öppnar). */
export function recordTruckStockAtOpen(inv: TruckInventory): TruckInventory {
  return { ...inv, startPortions: totalTruckPortions(inv), servedTonight: 0 };
}

export interface TruckWasteSettlement {
  dayNumber: number;
  wastedPortions: number;
  wastedSek: number;
  carriedPortions: number;
}

/**
 * Avräkning vid dagens slut: partier vars sista kväll har passerat (lastEvening <= day)
 * blir svinn (värdet räknas från partiets perPortionSek). Resten står kvar till nästa dag.
 */
export function settleTruckWaste(inv: TruckInventory, day: number): { inv: TruckInventory; waste: TruckWasteSettlement } {
  let wastedPortions = 0;
  let wastedSek = 0;
  const kept: TruckPortionLot[] = [];
  for (const l of inv.lots) {
    if (l.portions <= 0) continue;
    if (l.lastEvening <= day) {
      wastedPortions += l.portions;
      wastedSek += l.portions * l.perPortionSek;
    } else {
      kept.push({ ...l });
    }
  }
  const carriedPortions = kept.reduce((a, l) => a + l.portions, 0);
  const waste: TruckWasteSettlement = {
    dayNumber: day,
    wastedPortions,
    wastedSek: Math.round(wastedSek),
    carriedPortions
  };
  return { inv: { lots: kept, startPortions: 0, servedTonight: 0 }, waste };
}
