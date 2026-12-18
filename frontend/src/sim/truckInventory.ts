// ORDER 360R (Anders 2026-12-09, provspelet: "Foodtruckens lager: varorna köps in i storpack
// eller småpack och räknas ned under kvällen. Lagret syns i förberedelsen och under kvällen.
// Färskvaror håller ett antal dagar, och det som kastas blir svinn i kronor och syns i
// bokslutet. Tar varorna slut stänger vagnen, gästerna som kommer senare vänder och ryktet
// sjunker.")
//
// Foodtrucken har bara en vara (kvällens portioner, oavsett kök). Inköpet görs i storpack
// (ITEM_BATCH.dishLargeMultiplier × ITEM_BATCH.dish = 20 portioner, 15 % rabatt per portion)
// eller småpack (ITEM_BATCH.dish = 5 portioner, fullt pris).
//
// ORDER 389F kalibreringsbeslut 4 §1b (Anders 2026-12-16) — lagret delas upp i korv, bröd
// och tillbehör med egen hållbarhet.
//
// ORDER 389F k4 §1b RÄTTELSE (Anders 2026-12-16, meddelande "brödet i 389"):
// hållbarheten räknas i kvällar *efter* inköpskvällen. Bröd köpt onsdag säljs
// onsdag OCH torsdag, går ut efter torsdagens service: lastEvening = day + 1.
// Så `shelfEveningsByItem` är antalet KVÄLLAR EFTER inköpet (brödet 1, korven
// 3, tillbehören 7). Formeln är `lastEvening = day + shelf` (ingen −1).
//
// En portion = 1 korv + 1 bröd + andel tillbehör. Det som går ut blir svinn
// med miljöavgift (TRUCK_WASTE).
//
// Lagret läggs direkt på day.truckInventory och räknas ned i service.ts när
// en gäst betalar.

import { FOODTRUCK, ITEM_BATCH, TRUCK_INVENTORY, TRUCK_ITEM_PACKS, TRUCK_WASTE } from './balance';

export type TruckItem = 'korv' | 'bread' | 'extras';

/** Antal kvällar EFTER inköpskvällen ett livsmedel håller. Inköpskvällen ingår
 *  alltid; shelf = 1 betyder att partiet säljs inköpskvällen + 1 kväll till. */
export function truckShelfEvenings(item: TruckItem): number {
  return TRUCK_INVENTORY.shelfEveningsByItem[item] ?? TRUCK_INVENTORY.shelfEvenings;
}

/** Bakåtkompatibelt: single-shelf-tak (används av gamla tester). */
export const TRUCK_SHELF_EVENINGS = TRUCK_INVENTORY.shelfEvenings;

export interface TruckPortionLot {
  /** Vilket livsmedel — undefined för bakåtkompatibla single-item-lots. */
  item?: TruckItem;
  /** Antal enheter (portioner för korv/bread; andelar × extrasPerPortion för extras). */
  portions: number;
  /** Spelets dag då partiet köptes. */
  boughtOn: number;
  /** Den sista kvällen partiet går att använda. */
  lastEvening: number;
  /** Vad en enhet kostade vid inköpet (storpack ger lägre tal). */
  perPortionSek: number;
  /** ORDER 390C — partiet köpt som kort datum (shelf 1, rabatterat, räddad mat). */
  shortDate?: boolean;
}

export interface TruckInventory {
  lots: TruckPortionLot[];
  /** Portioner vid servicens start (för UI och bokslut). */
  startPortions: number;
  /** Portioner som gick åt under kvällen (räknas upp när gäster betalar). */
  servedTonight: number;
  /** ORDER 390 beslut efter D16 §3 — varukostnaden för de portioner som faktiskt
   *  serverats (summan av per-livsmedel-kostnader från de lots som dragits).
   *  Köksprocenten räknas på detta + svinn + miljöavgift mot intäkt, inte
   *  kvällens inköp. */
  servedCostSek?: number;
}

export function emptyTruckInventory(): TruckInventory {
  return { lots: [], startPortions: 0, servedTonight: 0 };
}

function sumItem(inv: TruckInventory, item: TruckItem): number {
  let s = 0;
  for (const l of inv.lots) if (l.item === item) s += l.portions;
  return s;
}

/**
 * Antal färdiga portioner i lagret: minsta antalet av korv och bröd (tillbehör
 * räcker nästan alltid). Bakåtkompatibelt: single-item-lots (utan `item`-fält)
 * räknas som färdiga portioner.
 */
export function totalTruckPortions(inv: TruckInventory | undefined | null): number {
  if (!inv) return 0;
  const legacy = inv.lots.filter((l) => !l.item).reduce((a, l) => a + l.portions, 0);
  if (legacy > 0 && inv.lots.every((l) => !l.item)) return legacy;
  const korv = sumItem(inv, 'korv');
  const bread = sumItem(inv, 'bread');
  const extrasPortions = Math.floor(sumItem(inv, 'extras') / TRUCK_INVENTORY.extrasPerPortion);
  return Math.min(korv, bread, extrasPortions) + legacy;
}

/** Kostnaden per portion i kronor: grundpriset (FOODTRUCK.billSek × FOODTRUCK.goodsShare). */
export function truckPerPortionCostSek(): number {
  return FOODTRUCK.billSek * FOODTRUCK.goodsShare;
}

// ORDER 389F k4 §1b — varukostnaden för en portion delas på korv, bröd och tillbehör.
// Startandelar (kalibreras senare): korv 0,55, bröd 0,30, tillbehör 0,15.
const ITEM_COST_SHARE: Record<TruckItem, number> = { korv: 0.55, bread: 0.30, extras: 0.15 };

export type TruckPack = 'small' | 'large';

/** Portioner och kostnad för ett paket (summa över alla livsmedel). */
export function truckPackDetails(pack: TruckPack): { portions: number; costSek: number; perPortionSek: number } {
  const portions = pack === 'large' ? ITEM_BATCH.dish * ITEM_BATCH.dishLargeMultiplier : ITEM_BATCH.dish;
  const base = truckPerPortionCostSek();
  const perPortionSek = pack === 'large' ? base * ITEM_BATCH.dishLargeDiscount : base;
  const costSek = portions * perPortionSek;
  return { portions, costSek, perPortionSek };
}

// ORDER 389 1b + ORDER 390 D16 §9 (Anders 2026-12-17) — paket per vara.
// Köp ETT livsmedel (bröd/korv/tillbehör) i storpack/småpack enligt
// TRUCK_ITEM_PACKS. Priset är item-ens andel av portionskostnaden
// (ITEM_COST_SHARE), paketstorleken ur TRUCK_ITEM_PACKS.
export function truckItemPackDetails(item: TruckItem, pack: TruckPack): {
  units: number;         // portioner för korv/bröd, "portionsekvivalent" för extras
  costSek: number;       // totalkostnad för hela paketet
  perUnitSek: number;    // pris per enhet
} {
  const sizes = TRUCK_ITEM_PACKS[item];
  const units = pack === 'large' ? sizes.large : sizes.small;
  const base = truckPerPortionCostSek();
  // Storpack-rabatten (ITEM_BATCH.dishLargeDiscount) gäller också per vara.
  const perPortionBase = pack === 'large' ? base * ITEM_BATCH.dishLargeDiscount : base;
  const share = ITEM_COST_SHARE[item];
  // extras: units är "portionsekvivalent" — pris per portionsekvivalent delas
  // sedan på extrasPerPortion-andelar vid takeOneTruckPortion (där 1 portion
  // = 1 extras-andel). Vi skalar perUnitSek så kostnaden per PORTION stämmer.
  const extrasUnitsPerPortion = item === 'extras' ? TRUCK_INVENTORY.extrasPerPortion : 1;
  const perUnitSek = perPortionBase * share * extrasUnitsPerPortion;
  const costSek = units * perUnitSek;
  return { units, costSek, perUnitSek };
}

export function addTruckItemLot(inv: TruckInventory, item: TruckItem, pack: TruckPack, day: number): TruckInventory {
  const details = truckItemPackDetails(item, pack);
  if (details.units <= 0) return inv;
  // extras lagras som "andelar" (1 portion = extrasPerPortion), så vi
  // konverterar units-portioner-ekvivalent → andelar här.
  const lotPortions = item === 'extras' ? details.units * TRUCK_INVENTORY.extrasPerPortion : details.units;
  const perPortionSek = item === 'extras'
    ? details.perUnitSek / TRUCK_INVENTORY.extrasPerPortion
    : details.perUnitSek;
  const shelf = truckShelfEvenings(item);
  const lastEvening = day + shelf;
  const lots = inv.lots.map((l) => ({ ...l }));
  const same = lots.find((l) =>
    l.item === item &&
    l.boughtOn === day &&
    l.lastEvening === lastEvening &&
    Math.abs(l.perPortionSek - perPortionSek) < 0.001 &&
    !l.shortDate
  );
  if (same) same.portions += lotPortions;
  else lots.push({ item, portions: lotPortions, boughtOn: day, lastEvening, perPortionSek });
  lots.sort((a, b) => a.lastEvening - b.lastEvening || a.boughtOn - b.boughtOn);
  return { ...inv, lots };
}

/** Lägg till ett parti: tre lots (korv/bröd/tillbehör) med egen hållbarhet. */
export function addTruckLot(inv: TruckInventory, pack: TruckPack, day: number, opts?: { shortDate?: boolean; discount?: number }): TruckInventory {
  const details = truckPackDetails(pack);
  const portions = details.portions;
  if (portions <= 0) return inv;
  // ORDER 390C — kort datum: lower pris (discount), shelf always 1 (going out tonight).
  const discount = opts?.shortDate ? (opts.discount ?? 0) : 0;
  const perPortionSek = details.perPortionSek * (1 - discount);
  const lots = inv.lots.map((l) => ({ ...l }));
  for (const item of ['korv', 'bread', 'extras'] as const) {
    const share = ITEM_COST_SHARE[item];
    const itemPortions = item === 'extras' ? portions * TRUCK_INVENTORY.extrasPerPortion : portions;
    const totalItemCost = portions * perPortionSek * share;
    const itemPerSek = itemPortions > 0 ? totalItemCost / itemPortions : 0;
    // ORDER 389F k4 §1b RÄTTELSE — shelf är EXTRA kvällar efter inköpet.
    // Kort datum: shelf = 0 (partiet går ut samma kväll som det köps,
    // beslut efter D16 punkt 1).
    const shelf = opts?.shortDate ? 0 : truckShelfEvenings(item);
    const lastEvening = day + shelf;
    const lotShortDate = opts?.shortDate ?? false;
    const same = lots.find((l) =>
      l.item === item &&
      l.boughtOn === day &&
      l.lastEvening === lastEvening &&
      Math.abs(l.perPortionSek - itemPerSek) < 0.001 &&
      (l.shortDate ?? false) === lotShortDate
    );
    if (same) same.portions += itemPortions;
    else lots.push({ item, portions: itemPortions, boughtOn: day, lastEvening, perPortionSek: itemPerSek, ...(lotShortDate ? { shortDate: true } : {}) });
  }
  // FIFO per item: äldst först (shortDate går ut i kväll så får lägst lastEvening).
  lots.sort((a, b) => a.lastEvening - b.lastEvening || a.boughtOn - b.boughtOn);
  return { ...inv, lots };
}

/**
 * Ta en portion ur lagret: en korv, ett bröd, en andel tillbehör. Äldst används
 * först (FIFO per livsmedel). Returnerar null när ett av livsmedlen saknas.
 */
export function takeOneTruckPortion(inv: TruckInventory, day?: number): { inv: TruckInventory; taken: boolean; staleBread: boolean } {
  // Bakåtkompatibelt för single-item-lots (gamla tester som skrev inventory direkt).
  const hasLegacy = inv.lots.some((l) => !l.item);
  if (hasLegacy) {
    const lots: TruckPortionLot[] = [];
    let taken = false;
    for (const l of inv.lots) {
      if (!taken && !l.item && l.portions > 0) {
        const next = l.portions - 1;
        if (next > 0) lots.push({ ...l, portions: next });
        taken = true;
      } else lots.push({ ...l });
    }
    if (!taken) return { inv, taken: false, staleBread: false };
    return { inv: { ...inv, lots, servedTonight: inv.servedTonight + 1 }, taken, staleBread: false };
  }
  const korv = sumItem(inv, 'korv');
  const bread = sumItem(inv, 'bread');
  const extrasPortions = sumItem(inv, 'extras') / TRUCK_INVENTORY.extrasPerPortion;
  if (korv <= 0 || bread <= 0 || extrasPortions < 1) return { inv, taken: false, staleBread: false };

  // Räkna upp kostnaden för det som dragits (ORDER 390 D16 §3 köksprocent).
  let consumedDelta = 0;
  // ORDER 390 k5 §1 — stale bread detection: om brödet som dras har
  // boughtOn < day → gårdagens bröd, ger lägre nöjdhet.
  let breadStale = false;
  function drawOne(lots: TruckPortionLot[], item: TruckItem, amount: number): TruckPortionLot[] {
    const out = lots.map((l) => ({ ...l }));
    let remaining = amount;
    for (const l of out) {
      if (l.item !== item || l.portions <= 0) continue;
      const take = Math.min(l.portions, remaining);
      l.portions -= take;
      remaining -= take;
      consumedDelta += take * l.perPortionSek;
      if (item === 'bread' && day !== undefined && l.boughtOn < day && take > 0) {
        breadStale = true;
      }
      if (remaining <= 1e-9) break;
    }
    // Filtrera bort nära-noll flyttalsrester.
    return out.filter((l) => l.portions > 1e-9);
  }
  let lots = drawOne(inv.lots, 'korv', 1);
  lots = drawOne(lots, 'bread', 1);
  lots = drawOne(lots, 'extras', TRUCK_INVENTORY.extrasPerPortion);
  return {
    inv: {
      ...inv,
      lots,
      servedTonight: inv.servedTonight + 1,
      servedCostSek: (inv.servedCostSek ?? 0) + consumedDelta
    },
    taken: true,
    staleBread: breadStale
  };
}

/** Sätter startPortions och nollställer servedTonight (när servicen öppnar). */
export function recordTruckStockAtOpen(inv: TruckInventory): TruckInventory {
  return { ...inv, startPortions: totalTruckPortions(inv), servedTonight: 0, servedCostSek: 0 };
}

/** ORDER 394 Del 2 (Anders 2026-12-17) — spelaren slänger ett parti (t.ex.
 *  gårdagens bröd) från kylen. Returnerar den uppdaterade inventoryn + vad
 *  som slängdes (portioner + varukostnad) och miljöavgiften. Partiet matchas
 *  på item + boughtOn + lastEvening (så identiska partier särskiljs säkert). */
export function discardTruckLot(
  inv: TruckInventory,
  match: { item: TruckItem; boughtOn: number; lastEvening: number }
): { inv: TruckInventory; wastedPortions: number; wastedGoodsSek: number; wasteFeeSek: number } {
  const idx = inv.lots.findIndex(
    (l) => l.item === match.item && l.boughtOn === match.boughtOn && l.lastEvening === match.lastEvening
  );
  if (idx < 0) return { inv, wastedPortions: 0, wastedGoodsSek: 0, wasteFeeSek: 0 };
  const lot = inv.lots[idx];
  const portionEquivalent = match.item === 'extras' ? lot.portions / TRUCK_INVENTORY.extrasPerPortion : lot.portions;
  const wastedGoodsSek = Math.round(lot.portions * lot.perPortionSek);
  const wasteFeeSek = wastedGoodsSek > 0
    ? Math.round(wastedGoodsSek * TRUCK_WASTE.feeShareOfGoods + TRUCK_WASTE.pickupFeeSek)
    : 0;
  const nextLots = [...inv.lots.slice(0, idx), ...inv.lots.slice(idx + 1)];
  return {
    inv: { ...inv, lots: nextLots },
    wastedPortions: Math.round(portionEquivalent),
    wastedGoodsSek,
    wasteFeeSek
  };
}

export interface TruckWasteSettlement {
  dayNumber: number;
  wastedPortions: number;
  /** Varukostnad på det som slängs (för bokslut och köksprocent). */
  wastedGoodsSek: number;
  /** Miljöavgiften (TRUCK_WASTE.feeShareOfGoods × wastedGoodsSek + pickupFeeSek). */
  wasteFeeSek: number;
  /** Bakåtkompatibelt: wastedGoodsSek + wasteFeeSek (hela draget från kassan). */
  wastedSek: number;
  carriedPortions: number;
  /** ORDER 390C — kort-datum-portioner som slängdes (för bokslut och eko-minus). */
  shortDateWastedPortions: number;
  /** ORDER 399 Del 1 — slängt per vara (portions), rapporteras till Del 1-mätningen. */
  wastedPortionsByItem?: { korv: number; bread: number; extras: number };
}

/**
 * Avräkning vid dagens slut: partier vars sista kväll har passerat (lastEvening <= day)
 * blir svinn (värdet räknas från partiets perPortionSek + miljöavgift).
 * "wastedPortions" räknas som antalet portioner som faktiskt försvinner (den
 * ingrediens som har störst slängd mängd: brödet rasar då andra följer efter).
 */
export function settleTruckWaste(inv: TruckInventory, day: number): { inv: TruckInventory; waste: TruckWasteSettlement } {
  let wastedGoodsSek = 0;
  let shortDateWastedPortions = 0;
  const wastedByItem: Record<string, number> = { korv: 0, bread: 0, extras: 0, '': 0 };
  const kept: TruckPortionLot[] = [];
  for (const l of inv.lots) {
    if (l.portions <= 0) continue;
    if (l.lastEvening <= day) {
      const key = l.item ?? '';
      wastedByItem[key] = (wastedByItem[key] ?? 0) + l.portions;
      wastedGoodsSek += l.portions * l.perPortionSek;
      if (l.shortDate && (l.item === 'korv' || l.item === 'bread' || !l.item)) {
        shortDateWastedPortions += l.portions;
      }
    } else {
      kept.push({ ...l });
    }
  }
  // Portioner som fattas = max(korv svinn, bröd svinn) + extras svinn skalat till portioner.
  const portionEquivalent = Math.max(
    wastedByItem.korv ?? 0,
    wastedByItem.bread ?? 0,
    (wastedByItem.extras ?? 0) * TRUCK_INVENTORY.extrasPerPortion
  ) + (wastedByItem[''] ?? 0);
  const wasteFeeSek = portionEquivalent > 0 || wastedGoodsSek > 0
    ? Math.round(wastedGoodsSek * TRUCK_WASTE.feeShareOfGoods + TRUCK_WASTE.pickupFeeSek)
    : 0;
  const carriedPortions = Math.round(kept.reduce((a, l) => a + l.portions, 0) * 100) / 100;
  const waste: TruckWasteSettlement = {
    dayNumber: day,
    wastedPortions: Math.round(portionEquivalent),
    wastedGoodsSek: Math.round(wastedGoodsSek),
    wasteFeeSek,
    wastedSek: Math.round(wastedGoodsSek) + wasteFeeSek,
    carriedPortions,
    shortDateWastedPortions: Math.round(shortDateWastedPortions),
    // ORDER 399 Del 1 — slängt per vara (extras räknas till portionsekvivalenter).
    wastedPortionsByItem: {
      korv: Math.round(wastedByItem.korv ?? 0),
      bread: Math.round(wastedByItem.bread ?? 0),
      extras: Math.round((wastedByItem.extras ?? 0) / TRUCK_INVENTORY.extrasPerPortion)
    }
  };
  return { inv: { lots: kept, startPortions: 0, servedTonight: 0 }, waste };
}

/** ORDER 389F k4 §1b + ORDER 390 D16 §3 — köksprocenten räknas på FÖRBRUKADE
 *  varor (inte kvällens inköp): (consumed + svinn + miljöavgift) / intäkt.
 *  Riktvärdet är TRUCK_WASTE.kitchenPercentTarget (0,35). */
export function kitchenPercent(consumedSek: number, wasteFeeSek: number, wasteGoodsSek: number, revenueSek: number): number {
  if (revenueSek <= 0) return 0;
  return (consumedSek + wasteFeeSek + wasteGoodsSek) / revenueSek;
}

// ORDER 390A/B (Anders 2026-12-16) — sammanfattningen av lagret per vara.
// Används i förberedelsens lagerrad så spelaren slipper inventera: ser direkt
// antal, hur många som går ut i kväll, och vad som tar slut först.
export interface TruckStockSummary {
  korv: { total: number; expiringTonight: number; shortDate: number };
  bread: { total: number; expiringTonight: number; shortDate: number };
  extras: { totalPortionsCovered: number; expiringTonightPortionsCovered: number };
  /** Max antal portioner som kan serveras ur det nuvarande lagret. */
  portionCap: number;
  /** Livsmedlet som begränsar portionCap ("bread", "korv" eller "extras"). */
  limitingItem: TruckItem;
  /** Hur mycket som går ut över natten (portioner, dvs. min av de livsmedel som går ut). */
  expiringPortionsTonight: number;
  /** Finns kort-datum-portioner i lagret just nu (flagga för "Titta i kylen"). */
  hasShortDate: boolean;
}

export function truckStockSummary(inv: TruckInventory | undefined | null, day: number): TruckStockSummary {
  if (!inv) {
    return {
      korv: { total: 0, expiringTonight: 0, shortDate: 0 },
      bread: { total: 0, expiringTonight: 0, shortDate: 0 },
      extras: { totalPortionsCovered: 0, expiringTonightPortionsCovered: 0 },
      portionCap: 0,
      limitingItem: 'bread',
      expiringPortionsTonight: 0,
      hasShortDate: false
    };
  }
  const sum = (item: TruckItem, filter?: (l: TruckPortionLot) => boolean) =>
    inv.lots.filter((l) => l.item === item && (!filter || filter(l))).reduce((a, l) => a + l.portions, 0);
  const korvTotal = sum('korv');
  const breadTotal = sum('bread');
  const extrasTotal = sum('extras');
  // expiringTonight = partier som går ut exakt i kväll (lastEvening === day).
  // Redan utgångna partier räknas inte här — de rensas vid nästa settleTruckWaste.
  const korvExpiring = sum('korv', (l) => l.lastEvening === day);
  const breadExpiring = sum('bread', (l) => l.lastEvening === day);
  const extrasExpiring = sum('extras', (l) => l.lastEvening === day);
  const korvShortDate = sum('korv', (l) => !!l.shortDate);
  const breadShortDate = sum('bread', (l) => !!l.shortDate);
  const extrasPortions = extrasTotal / TRUCK_INVENTORY.extrasPerPortion;
  const extrasExpiringPortions = extrasExpiring / TRUCK_INVENTORY.extrasPerPortion;

  const portionCap = Math.min(korvTotal, breadTotal, extrasPortions);
  // Begränsande livsmedel: det som har minst (minsta positivt tal). Vid lika
  // vinner brödet (går oftast ut först och är vanligast begränsande).
  const candidates: Array<{ item: TruckItem; total: number }> = [
    { item: 'bread', total: breadTotal },
    { item: 'korv', total: korvTotal },
    { item: 'extras', total: extrasPortions }
  ];
  const limitingItem = candidates.sort((a, b) => a.total - b.total)[0].item;

  // Portioner som går ut i kväll: det livsmedel som har flest expirerande
  // enheter sätter bottennivån (brödet är oftast det per shelf 1).
  const expiringPortionsTonight = Math.max(korvExpiring, breadExpiring, extrasExpiringPortions);
  const hasShortDate = inv.lots.some((l) => l.shortDate && l.portions > 0);

  return {
    korv: { total: Math.round(korvTotal), expiringTonight: Math.round(korvExpiring), shortDate: Math.round(korvShortDate) },
    bread: { total: Math.round(breadTotal), expiringTonight: Math.round(breadExpiring), shortDate: Math.round(breadShortDate) },
    extras: { totalPortionsCovered: Math.round(extrasPortions), expiringTonightPortionsCovered: Math.round(extrasExpiringPortions) },
    portionCap: Math.round(portionCap),
    limitingItem,
    expiringPortionsTonight: Math.round(expiringPortionsTonight),
    hasShortDate
  };
}
