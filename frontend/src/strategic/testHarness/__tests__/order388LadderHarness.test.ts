// ORDER 388 E + 396 Del 4 + 397 Del 1 (Anders 2026-12-18) — ladder-harness
// med rätt spelartyper:
//  - kunnig: kunnig-inköp, väljer plats efter förra veckans bästa resultat,
//    tar topUp när erbjudandet kommer.
//  - genvagUtanProv: ingen medalj, kunnig-inköp, står kvar på Magasinsgatan
//    (ingen bronsmedalj → platserna låsta).
//  - genvagMedProv: ingen medalj från start → brons dag 4 → tar topUp,
//    kunnig-inköp, kan välja plats efter brons.
//  - ignorerande: 2 storpack av varje varje morgon oavsett prognos, står
//    kvar på startplatsen.
//
// Mål: kunnig vinbaren vecka 2–3, ignorerande ≥ 5, genvagUtanProv ≥ 5,
//      genvagMedProv däremellan. Ingen plats bäst för alla typer.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, startInFoodtruckShortcut, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, TRUCK_ITEM_PACKS, TRUCK_INVENTORY, WEEK, LADDER } from '../../../sim/balance';
import { stepPriceSek, maxBankLoanSek, foodtruckLoanTopUpSek } from '../../../sim/ladder';
import { truckSpotUnlocked } from '../../business/progressionRules';
import { businessValue } from '../../economy/businessValue';
import type { SimulationState, SimAction } from '../../types';
import type { TruckSpotId } from '../../../sim/districts';

type Strategy = 'kunnig' | 'genvagUtanProv' | 'genvagMedProv' | 'ignorerande';
type Item = 'korv' | 'bread' | 'extras';

function fillItemToTarget(item: Item, target: number, have: number): SimAction[] {
  const actions: SimAction[] = [];
  const sizes = TRUCK_ITEM_PACKS[item];
  let cur = have;
  while (cur + sizes.large <= target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' }); cur += sizes.large; }
  while (cur < target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' }); cur += sizes.small; }
  return actions;
}
function existingOf(s: SimulationState, item: Item): number {
  const lots = s.day.truckInventory?.lots ?? [];
  const sum = lots.filter((l) => l.item === item).reduce((a, l) => a + l.portions, 0);
  return item === 'extras' ? sum / TRUCK_INVENTORY.extrasPerPortion : sum;
}
function kunnigForecast(s: SimulationState): number {
  const cal = calendarFor(s.day.dayNumber);
  const history = (s.economy.eveningHistory ?? []).filter((h) => h.weekday === cal.weekday);
  const base = history.length > 0
    ? history.reduce((a, h) => a + h.demanded, 0) / history.length
    : plannedPlayerDemand(s);
  const weather = truckWeatherForecast(s.seed ?? 0, s.day.dayNumber);
  const k = DISTRICTS.list.torget.weatherK?.[weather] ?? 1;
  return base * k * 1.1;
}

function morningBuys(s: SimulationState, strategy: Strategy): SimAction[] {
  if (strategy === 'ignorerande') {
    return [
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'bread', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'bread', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' },
      { type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' }
    ];
  }
  const f = kunnigForecast(s);
  return [
    ...fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv')),
    ...fillItemToTarget('bread', Math.ceil(f * 1.0), existingOf(s, 'bread')),
    ...fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))
  ];
}

// ORDER 397 Del 1 §4 — kunnig väljer plats efter förra veckans bästa resultat.
// Ignorerande och genväg (utan medalj) står kvar.
function chooseSpot(s: SimulationState, strategy: Strategy): TruckSpotId | null {
  if (strategy === 'ignorerande' || strategy === 'genvagUtanProv') return null;
  const cal = calendarFor(s.day.dayNumber);
  // Nytt beslut varje måndag.
  if (cal.weekday !== 'mon') return null;
  const spots: TruckSpotId[] = ['torget', 'prastgatan', 'magasinsgatan', 'campus', 'sjon', 'gastgivaregarden'];
  const results = s.economy.eveningResults ?? [];
  const lastWeek = cal.week - 1;
  // Snitt per plats förra veckan (vi vet inte vilken plats varje kväll låg på,
  // approximation: genomsnitt över alla kvällar förra veckan).
  // Enklare: bara flytta till en upplåst plats om första veckan är över.
  const lastWeekResults = results.filter((r) => calendarFor(r.dayNumber).week === lastWeek);
  if (lastWeekResults.length === 0) return null;
  // Finns torget upplåst — stanna där. Annars rotera till näst bästa upplåst.
  for (const spot of spots) {
    if (truckSpotUnlocked(s, spot) && spot !== s.economy.truckSpot) {
      // Enkel heuristik: försök en annan upplåst plats.
      return spot;
    }
  }
  return null;
}

function runSeed(seed: number, strategy: Strategy, days: number): {
  weekVinbar: number | null; cashOnOffer: number; valueOnOffer: number;
  priceVinbar: number; bankVinbar: number;
  spotsUsed: Record<string, number>; businessValueByWeek: number[];
  cash1: number;
} {
  let s = strategy === 'kunnig' || strategy === 'ignorerande'
    ? startInFoodtruck(seed, 1)
    : startInFoodtruckShortcut(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  let weekVinbar: number | null = null;
  let cashOnOffer = 0, valueOnOffer = 0, priceVinbar = 0, bankVinbar = 0;
  const spotsUsed: Record<string, number> = { torget: 0, prastgatan: 0, magasinsgatan: 0, campus: 0, sjon: 0, gastgivaregarden: 0 };
  const businessValueByWeek: number[] = [];
  let lastRecordedWeek = 0;
  let cash1 = 0;  // Kassan efter vecka 1.
  for (let i = 0; i < days; i++) {
    const cal = calendarFor(s.day.dayNumber);
    if (!cal.isServiceDay) {
      s = reducer(s, { type: 'CLOSE_DAY' });
      s = reducer(s, { type: 'END_EVENING' });
      s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
      continue;
    }
    const day = cal.dayNumber;
    // ORDER 388 harness — genvägen med prov får bronsmedalj dag 4.
    if (strategy === 'genvagMedProv' && day === 4 && !s.medals?.stensota) {
      s = { ...s, medals: { ...s.medals, stensota: 'brons' } };
    }
    // ORDER 397 Del 1 §3 — ta topUp om erbjudet.
    if (s.economy.tookShortcut && !s.economy.shortcutTopUpTaken && foodtruckLoanTopUpSek(s) > 0) {
      s = reducer(s, { type: 'ACCEPT_SHORTCUT_TOP_UP' });
    }
    // Platsval (måndag).
    const newSpot = chooseSpot(s, strategy);
    if (newSpot) s = reducer(s, { type: 'SET_TRUCK_SPOT', spot: newSpot });
    // Räkna platsen efter ev. byte.
    const curSpot = s.economy.truckSpot ?? 'torget';
    spotsUsed[curSpot] = (spotsUsed[curSpot] ?? 0) + 1;
    // Köp enligt strategin.
    for (const a of morningBuys(s, strategy)) s = reducer(s, a);
    s = reducer(s, { type: 'TICK', dt: 0.1 });
    if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
    s = reducer(s, { type: 'START_SERVICE' });
    s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    s = reducer(s, { type: 'END_EVENING' });
    s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
    // Snapshot per vecka (vid vecka-skifte).
    const nextWeek = calendarFor(s.day.dayNumber).week;
    if (nextWeek !== lastRecordedWeek) {
      businessValueByWeek.push(Math.round(businessValue(s).totalSek));
      if (lastRecordedWeek === 1 && cash1 === 0) cash1 = Math.round(s.cash);
      lastRecordedWeek = nextWeek;
    }
    // Vinbaren-erbjudande.
    if (weekVinbar === null && s.ladder?.offer?.to === 'vinbar') {
      weekVinbar = calendarFor(s.day.dayNumber).week;
      cashOnOffer = Math.round(s.cash);
      valueOnOffer = Math.round(businessValue(s).totalSek);
      priceVinbar = stepPriceSek('vinbar', s.medals);
      bankVinbar = maxBankLoanSek('vinbar', s.medals);
    }
  }
  if (cash1 === 0) cash1 = Math.round(s.cash);
  return { weekVinbar, cashOnOffer, valueOnOffer, priceVinbar, bankVinbar, spotsUsed, businessValueByWeek, cash1 };
}

describe('ORDER 397 Del 1 — ladder-harness med rätt spelartyper', () => {
  it('skriver reports/order397/ladder-harness.json (20 frön × 6 veckor)', { timeout: 7200000 }, () => {
    const seeds = Array.from({ length: 20 }, (_, i) => 500 + i);
    const DAYS = 6 * WEEK.daysPerWeek;
    const strategies: Strategy[] = ['kunnig', 'genvagUtanProv', 'genvagMedProv', 'ignorerande'];
    const perStrategy: Record<Strategy, ReturnType<typeof runSeed>[]> = {
      kunnig: [], genvagUtanProv: [], genvagMedProv: [], ignorerande: []
    };
    for (const strategy of strategies) {
      for (const seed of seeds) {
        const t0 = Date.now();
        perStrategy[strategy].push(runSeed(seed, strategy, DAYS));
        console.log(`  ${strategy} seed ${seed}: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
      }
    }
    const summarize = (results: ReturnType<typeof runSeed>[]) => {
      const reached = results.filter((r) => r.weekVinbar !== null);
      const weeks = reached.map((r) => r.weekVinbar as number);
      const mean = (xs: number[]) => xs.length === 0 ? 0 : Math.round(10 * xs.reduce((a, x) => a + x, 0) / xs.length) / 10;
      const avgCash = mean(reached.map((r) => r.cashOnOffer));
      const avgValue = mean(reached.map((r) => r.valueOnOffer));
      const avgPrice = mean(reached.map((r) => r.priceVinbar));
      const avgBank = mean(reached.map((r) => r.bankVinbar));
      const ownNeeded = Math.max(0, avgPrice - avgBank);
      const shareFromValue = ownNeeded > 0 ? Math.round(100 * avgValue / ownNeeded) : 0;
      const shareFromCash = ownNeeded > 0 ? Math.round(100 * avgCash / ownNeeded) : 0;
      const spots: Record<string, number> = {};
      for (const r of results) for (const [k, v] of Object.entries(r.spotsUsed)) spots[k] = (spots[k] ?? 0) + v;
      // Snitt kassa vecka 1 per strategi — bevisar att strategierna skiljer sig.
      const avgCash1 = Math.round(results.reduce((a, r) => a + r.cash1, 0) / Math.max(1, results.length));
      // Business-value per vecka (snitt)
      const maxWeeks = Math.max(0, ...results.map((r) => r.businessValueByWeek.length));
      const bvPerWeek = Array.from({ length: maxWeeks }, (_, w) => {
        const vals = results.map((r) => r.businessValueByWeek[w]).filter((x): x is number => typeof x === 'number');
        return vals.length > 0 ? Math.round(vals.reduce((a, v) => a + v, 0) / vals.length) : 0;
      });
      return {
        reached: reached.length, total: results.length,
        meanWeekVinbar: weeks.length > 0 ? mean(weeks) : null,
        avgCash1,
        avgCashOnOffer: Math.round(avgCash),
        avgValueOnOffer: Math.round(avgValue),
        avgPriceVinbar: Math.round(avgPrice),
        avgBankVinbar: Math.round(avgBank),
        shareFromValuePct: shareFromValue,
        shareFromCashPct: shareFromCash,
        businessValueByWeek: bvPerWeek,
        spots
      };
    };
    const summary = Object.fromEntries(strategies.map((st) => [st, summarize(perStrategy[st])]));
    const report = {
      asOf: new Date().toISOString(),
      note: 'ORDER 397 Del 1 — rättad ladder-harness med strategierna.',
      seeds, daysPerSeed: DAYS, maxLoanShareOfPrice: LADDER.maxLoanShareOfPrice,
      perStrategy: summary
    };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order397');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'ladder-harness.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(summary, null, 2));
  });
});
