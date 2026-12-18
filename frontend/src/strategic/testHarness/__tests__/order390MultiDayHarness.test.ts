// ORDER 390 k5 §4 (Anders 2026-12-17) — flerdags-harness som kör samma
// spelartyp 20 frön × 4 veckor med inventory-carry. Reglerna ändras INTE här —
// vi mäter dem (gårdagens bröd, kort datum, miljöavgift, köksprocent).
//
// Spelartyperna (beslut 5, punkt 3 och efter Anders instruktioner 2026-12-17):
//   kunnig:
//     - Prognos = snitt av (seated + walked) samma veckodag ur eveningHistory,
//       × väderprognosens faktor (DISTRICTS.list.torget.weatherK), + 10 % marginal.
//     - Fyll på i stora/små pack (fillToTarget) till prognosen. Korv täcks
//       automatiskt via carry (shelf 3); bröd nära prognosen (shelf 1 → inget över).
//     - Kort datum: köp bara om prognos > befintligt lager + partiets storlek.
//   alltidMax:
//     - Fyll på varje morgon till FOODTRUCK.capPerEvening (75 portioner), så
//       att brödet blir över och *gårdagens bröd* faktiskt prövas.
//     - Köp varje kort-datum-erbjudande.
//   alltidKortDatum:
//     - Samma morgoninköp som kunnig (prognos-baserat), men köp varje kort datum.
//     - Rapporterar antalet erbjudanden per veckodag.
//
// Mätning per kväll: resultat, Slut (sold out), Få kvar (> 10 portioner över),
// svinn (wasted portions), gårdagens bröd (staleBreadServed), ekologiska poäng.

import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { totalTruckPortions } from '../../../sim/truckInventory';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, FOODTRUCK, WEEK } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';
import { TRUCK_ITEM_PACKS, TRUCK_INVENTORY } from '../../../sim/balance';

type Strategy = 'kunnig' | 'alltidMax' | 'alltidKortDatum' | 'ignorerande';
type Item = 'korv' | 'bread' | 'extras';

// ORDER 389 1b + D16 §9 — paket per vara (TRUCK_ITEM_PACKS i balance.ts).
function fillItemToTarget(item: Item, target: number): SimAction[] {
  const actions: SimAction[] = [];
  const sizes = TRUCK_ITEM_PACKS[item];
  let have = 0;
  while (have + sizes.large <= target) {
    actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' });
    have += sizes.large;
  }
  while (have < target) {
    actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' });
    have += sizes.small;
  }
  return actions;
}

function existingOfItem(s: SimulationState, item: Item): number {
  const lots = s.day.truckInventory?.lots ?? [];
  const sum = lots.filter((l) => l.item === item).reduce((a, l) => a + l.portions, 0);
  // extras lagras som andelar; konvertera till portionsekvivalenter för
  // jämförelse med prognosen (en portion = TRUCK_INVENTORY.extrasPerPortion).
  return item === 'extras' ? sum / TRUCK_INVENTORY.extrasPerPortion : sum;
}

interface EveningMetric {
  seed: number;
  strategy: Strategy;
  dayNumber: number;
  weekday: string;
  weekNumber: number;
  purchasedPortions: number;
  startPortions: number;
  offered: boolean;
  bought: boolean;
  shortDatePurchased: number;
  shortDateSold: number;
  shortDateWasted: number;
  staleBreadServed: number;
  revenueSek: number;
  wasteFeeSek: number;
  resultSek: number;
  ecologicalEnd: number;
  leftAtClose: number;
  wastedPortions: number;
  soldOut: boolean;
  farKvar: boolean;  // > 10 portioner kvar vid stängning
  kitchenPercent: number;
  wasteShare: number;  // ORDER 392 del 1 — svinnandel per kväll
  // ORDER 400 (Anders 2026-12-18) — splitting Slut i "lagret tog slut"
  // (soldOut) vs "vagnen hann inte fler gäster" (kön/klock-walkouts utan att
  // lagret gick tomt). walkedCount och soldOutGuests läses från state;
  // skillnaden = icke-sold-out-walkouts.
  walkedCount: number;
  soldOutGuests: number;
  hannInte: boolean;  // walkedCount > soldOutGuests (vagnen hann inte alla)
}

// Kunnig-prognosen, enligt k5 §3: samma veckodag (seated + walked), ×väder-K,
// + 10 % marginal. Fallback till plannedPlayerDemand första veckan.
function kunnigForecast(s: SimulationState): number {
  const cal = calendarFor(s.day.dayNumber);
  const history = (s.economy.eveningHistory ?? []).filter((h) => h.weekday === cal.weekday);
  let base: number;
  if (history.length > 0) {
    base = history.reduce((a, h) => a + h.demanded, 0) / history.length;
  } else {
    // Första gången veckodagen kommer upp: läs spelets efterfrågan (inklusive
    // konkurrens) för att slippa underskatta brödbehovet.
    base = plannedPlayerDemand(s);
  }
  const weather = truckWeatherForecast(s.seed ?? 0, s.day.dayNumber);
  const k = DISTRICTS.list.torget.weatherK?.[weather] ?? 1;
  return base * k * 1.1;
}

function kunnigMorningBuys(s: SimulationState): SimAction[] {
  // k5 §3 kulan 3: "korv med marginal, bröd nära prognosen, tillbehör ample".
  // Varje vara fylls på för sig, med det som ligger kvar i lagret inräknat.
  const forecast = kunnigForecast(s);
  const korvTarget = Math.ceil(forecast * 1.15);  // med marginal (shelf 3 → carry OK)
  // ORDER 395 Del 1 — bröd är färskvara (shelf 1), kunnig siktar under
  // prognos för att inte behöva slänga: prognos × 0,9.
  const breadTarget = Math.ceil(forecast * 0.9);
  const extrasTarget = Math.ceil(forecast * 1.1); // marginal (shelf 7 → ample)
  const actions: SimAction[] = [];
  actions.push(...fillItemToTarget('korv', Math.max(0, korvTarget - existingOfItem(s, 'korv'))));
  actions.push(...fillItemToTarget('bread', Math.max(0, breadTarget - existingOfItem(s, 'bread'))));
  actions.push(...fillItemToTarget('extras', Math.max(0, extrasTarget - existingOfItem(s, 'extras'))));
  return actions;
}

function alltidMaxMorningBuys(s: SimulationState): SimAction[] {
  // Fyll varje vara till FOODTRUCK.capPerEvening (75 portioner) varje morgon
  // så brödet nästan alltid blir över (prövar gårdagens bröd).
  const actions: SimAction[] = [];
  for (const item of ['korv', 'bread', 'extras'] as const) {
    const need = Math.max(0, FOODTRUCK.capPerEvening - existingOfItem(s, item));
    actions.push(...fillItemToTarget(item, need));
  }
  return actions;
}

function ignoreraneMorningBuys(): SimAction[] {
  // "Ignorerande" läser inget — köper 2 storpack av varje vara varje morgon
  // (korv 80, bröd 80, tillbehör 120) oavsett efterfrågan, väder eller lager.
  return [
    { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' },
    { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' },
    { type: 'BUY_TRUCK_ITEM_PACK', item: 'bread', pack: 'large' },
    { type: 'BUY_TRUCK_ITEM_PACK', item: 'bread', pack: 'large' },
    { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' },
    { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' }
  ];
}

function shortDateDecisionKunnig(s: SimulationState): boolean {
  if (!s.day.shortDateOffer) return false;
  const offerPortions = s.day.shortDateOffer.portions ?? 20;
  const existing = totalTruckPortions(s.day.truckInventory);
  const forecast = kunnigForecast(s);
  return forecast > existing + offerPortions;
}

function runOneDay(state: SimulationState, strategy: Strategy, seed: number): { next: SimulationState; metric: EveningMetric } {
  let s = state;
  const dayNumber = s.day.dayNumber;
  const weekday = calendarFor(dayNumber).weekday;
  const weekNumber = calendarFor(dayNumber).week;

  // Morgoninköpen enligt strategin (alla läser lager + historik).
  const buys: SimAction[] = strategy === 'alltidMax'
    ? alltidMaxMorningBuys(s)
    : strategy === 'ignorerande'
      ? ignoreraneMorningBuys()
      : kunnigMorningBuys(s);
  // Räkna "köpt portioner" som den minsta av korv/bröd (en portion = 1 korv + 1
  // bröd + andel tillbehör). Tillbehör räknas till sin portionsekvivalent.
  const boughtByItem: Record<Item, number> = { korv: 0, bread: 0, extras: 0 };
  for (const b of buys) {
    if (b.type === 'BUY_TRUCK_ITEM_PACK') {
      const size = TRUCK_ITEM_PACKS[b.item][b.pack];
      boughtByItem[b.item] += size;
    } else if (b.type === 'BUY_TRUCK_PACK') {
      const n = b.pack === 'large' ? 20 : 5;
      boughtByItem.korv += n; boughtByItem.bread += n; boughtByItem.extras += n;
    }
  }
  const purchasedPortions = Math.min(boughtByItem.korv, boughtByItem.bread, boughtByItem.extras);
  for (const a of buys) s = reducer(s, a);

  // En tick triggar morgon-rollen av shortDateOffer.
  s = reducer(s, { type: 'TICK', dt: 0.1 });
  const offered = !!s.day.shortDateOffer;

  let bought = false;
  if (offered) {
    const takeIt = strategy === 'ignorerande'
      ? false  // ignorerande läser aldrig erbjudanden
      : strategy === 'alltidMax' || strategy === 'alltidKortDatum'
        ? true
        : shortDateDecisionKunnig(s);
    if (takeIt) {
      s = reducer(s, { type: 'BUY_SHORT_DATE' });
      bought = true;
    } else {
      s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
    }
  }
  const shortDatePurchased = s.day.shortDatePurchasedPortions ?? 0;
  const startPortions = totalTruckPortions(s.day.truckInventory);

  // Kör kvällen (passiv tickUntil).
  s = reducer(s, { type: 'START_SERVICE' });
  s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');

  // Mät utfallet.
  const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === dayNumber);
  const transfer = s.day.transfer;
  const wasteFeeSek = transfer?.wasteFeeSek ?? 0;
  const shortDateSold = s.day.shortDateSoldPortions ?? 0;
  const shortDateWasted = s.day.shortDateWastedPortions ?? 0;
  const staleBreadServed = s.day.staleBreadServed ?? 0;
  const resultSek = er?.resultSek ?? 0;
  const revenueSek = transfer?.revenueSek ?? 0;
  const leftAtClose = totalTruckPortions(s.day.truckInventory);
  const wastedPortions = s.lastTruckWaste?.dayNumber === dayNumber
    ? s.lastTruckWaste.wastedPortions
    : 0;
  const ecologicalEnd = s.capitals.values.ecological;
  const soldOut = !!s.day.truckSoldOutAt;
  const farKvar = leftAtClose > 10;
  // ORDER 400 — "lagret tog slut" vs "vagnen hann inte fler gäster".
  // walkedCount: alla gäster som gick utan mat. soldOutGuests: delmängden
  // som gick pga tomt lager. Skillnaden = gäster som gick pga kön/klock.
  const walkedCount = s.day.walkedCount ?? 0;
  const soldOutGuests = s.day.soldOutGuests ?? 0;
  const hannInte = walkedCount > soldOutGuests;

  // Köksprocent per k5 beslut 3: (förbrukade varor + svinn + miljöavgift) / intäkt.
  const consumed = s.day.truckInventory?.servedCostSek ?? transfer?.variableSek ?? 0;
  const wasteGoods = s.lastTruckWaste?.dayNumber === dayNumber ? s.lastTruckWaste.wastedGoodsSek ?? 0 : 0;
  const kitchenPercent = revenueSek > 0 ? (consumed + wasteGoods + wasteFeeSek) / revenueSek : 0;
  // ORDER 392 del 1 — svinnandel (kr slängt / kr förbrukat + slängt).
  const wasteShare = s.day.wasteShare ?? 0;

  const metric: EveningMetric = {
    seed,
    strategy,
    dayNumber,
    weekday,
    weekNumber,
    purchasedPortions,
    startPortions,
    offered,
    bought,
    shortDatePurchased,
    shortDateSold,
    shortDateWasted,
    staleBreadServed,
    revenueSek,
    wasteFeeSek,
    resultSek,
    ecologicalEnd,
    leftAtClose,
    wastedPortions,
    soldOut,
    farKvar,
    kitchenPercent,
    wasteShare,
    walkedCount,
    soldOutGuests,
    hannInte
  };

  // Rolla fram till nästa morgon.
  s = reducer(s, { type: 'END_EVENING' });
  s = tickUntil(s, (x) => x.day.dayNumber > dayNumber && x.day.period === 'morning');
  return { next: s, metric };
}

function runSeed(seed: number, strategy: Strategy, days: number): EveningMetric[] {
  let s = startInFoodtruck(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  const metrics: EveningMetric[] = [];
  for (let i = 0; i < days; i++) {
    const cal = calendarFor(s.day.dayNumber);
    if (!cal.isServiceDay) {
      // Vilodag: CLOSE_DAY först (morning → evening), sedan END_EVENING,
      // sedan vänta på dygnsrollover till nästa morgon. END_EVENING på
      // morgon är no-op; tickUntil skulle då hänga 200K ticks utan att
      // dayNumber ökar. Utan CLOSE_DAY räknades bara dag 1-6 (~6 service-
      // dagar per frö i stället för 24, dvs en fjärdedel av tabellen).
      s = reducer(s, { type: 'CLOSE_DAY' });
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
      continue;
    }
    const { next, metric } = runOneDay(s, strategy, seed);
    s = next;
    metrics.push(metric);
  }
  return metrics;
}

interface StratRow {
  strategy: Strategy;
  n: number;
  avgResultSek: number;
  pctSlut: number;              // % Slut (sold out) — bakåtkompatibelt
  pctLagretTogSlut: number;     // ORDER 400 — tomt lager (soldOut)
  pctHannInte: number;          // ORDER 400 — walkouts > sold-out-walkouts (kö/klock)
  pctFaKvar: number;            // % Få kvar (> 10 portioner över)
  avgWastedPortions: number;    // svinn per kväll (portioner)
  avgStaleBread: number;        // gårdagens bröd-portioner per kväll
  avgWalkedCount: number;       // ORDER 400 — gäster som gick utan mat per kväll
  avgSoldOutGuests: number;     // ORDER 400 — av dem: pga tomt lager
  avgKitchenPercent: number;    // (consumed + waste + fee) / revenue, mål 0,35
  avgWasteShare: number;        // ORDER 392 del 1 — kr slängt / kr förbrukat + slängt
  avgEcologicalEnd: number;
  avgShortDateSold: number;
  avgShortDateWasted: number;
  avgPurchasedPortions: number;
}

function summarize(metrics: EveningMetric[], strategy: Strategy): StratRow {
  const n = metrics.length;
  const pct = (x: number) => n === 0 ? 0 : Math.round((100 * x) / n);
  const avg = (sel: (m: EveningMetric) => number) =>
    n === 0 ? 0 : Math.round((metrics.reduce((a, m) => a + sel(m), 0) / n) * 10) / 10;
  return {
    strategy,
    n,
    avgResultSek: Math.round(metrics.reduce((a, m) => a + m.resultSek, 0) / Math.max(1, n)),
    pctSlut: pct(metrics.filter((m) => m.soldOut).length),
    pctLagretTogSlut: pct(metrics.filter((m) => m.soldOut).length),
    pctHannInte: pct(metrics.filter((m) => m.hannInte).length),
    pctFaKvar: pct(metrics.filter((m) => m.farKvar).length),
    avgWastedPortions: avg((m) => m.wastedPortions),
    avgStaleBread: avg((m) => m.staleBreadServed),
    avgWalkedCount: avg((m) => m.walkedCount),
    avgSoldOutGuests: avg((m) => m.soldOutGuests),
    avgKitchenPercent: Math.round((metrics.reduce((a, m) => a + m.kitchenPercent, 0) / Math.max(1, n)) * 1000) / 1000,
    avgWasteShare: Math.round((metrics.reduce((a, m) => a + m.wasteShare, 0) / Math.max(1, n)) * 1000) / 1000,
    avgEcologicalEnd: Math.round((metrics.reduce((a, m) => a + m.ecologicalEnd, 0) / Math.max(1, n)) * 1000) / 1000,
    avgShortDateSold: avg((m) => m.shortDateSold),
    avgShortDateWasted: avg((m) => m.shortDateWasted),
    avgPurchasedPortions: avg((m) => m.purchasedPortions)
  };
}

function offersByWeekday(metrics: EveningMetric[]): Record<string, { offered: number; bought: number }> {
  const out: Record<string, { offered: number; bought: number }> = {};
  for (const m of metrics) {
    if (!out[m.weekday]) out[m.weekday] = { offered: 0, bought: 0 };
    if (m.offered) out[m.weekday].offered += 1;
    if (m.bought) out[m.weekday].bought += 1;
  }
  return out;
}

describe('ORDER 390 k5 §4 — flerdags-harness enligt reglerna', () => {
  it('kör 20 frön × 4 veckor × 4 strategier och rapporterar tabellen', { timeout: 4200000 }, () => {
    const SEEDS = Array.from({ length: 20 }, (_, i) => 200 + i);
    const DAYS = 4 * WEEK.daysPerWeek; // 4 veckor inkl vilodagar
    const STRATEGIES: Strategy[] = ['kunnig', 'alltidMax', 'alltidKortDatum', 'ignorerande'];

    const perStrategy: Record<Strategy, EveningMetric[]> = {
      kunnig: [], alltidMax: [], alltidKortDatum: [], ignorerande: []
    };
    for (const strategy of STRATEGIES) {
      const stratStart = Date.now();
      for (const seed of SEEDS) {
        const t0 = Date.now();
        perStrategy[strategy].push(...runSeed(seed, strategy, DAYS));
        console.log(`  ${strategy} seed ${seed}: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
      }
      console.log(`  ${strategy} total: ${((Date.now() - stratStart) / 1000).toFixed(0)}s`);
    }

    const rows = STRATEGIES.map((st) => summarize(perStrategy[st], st));
    const offers = offersByWeekday(perStrategy.alltidKortDatum);

    const report = {
      asOf: new Date().toISOString(),
      note: 'ORDER 390 k5 §4 — vanlig harness (20 frön × 4 veckor) med inventory-carry. Reglerna ändras INTE.',
      seeds: SEEDS,
      days: DAYS,
      strategies: STRATEGIES,
      rows,
      shortDateOffersByWeekdayAlltidKortDatum: offers
    };

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order390');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'multiday-harness.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ rows, offers }, null, 2));
    expect(rows.length).toBe(4);
  });
});
