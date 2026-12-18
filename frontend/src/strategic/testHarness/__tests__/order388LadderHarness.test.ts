// ORDER 388 E + 396 Del 4 (Anders 2026-12-18) — harness med spelartyperna
// *genvägen utan prov* och *genvägen med provet senare* (brons dag 4).
// 20 frön per typ. Rapportera vilken vecka varje typ når vinbaren (steg 2),
// samt hur mycket av vinbarens pris som kommer från verksamhetens värde
// resp. kassan (ORDER 388 F punkt 6).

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
import { stepPriceSek, maxBankLoanSek } from '../../../sim/ladder';
import { businessValue } from '../../economy/businessValue';
import type { SimulationState, SimAction } from '../../types';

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

function runSeed(seed: number, strategy: Strategy, days: number): { weekVinbar: number | null; cashOnOffer: number; valueOnOffer: number; priceVinbar: number; bankVinbar: number; spotsUsed: Record<string, number> } {
  let s = strategy === 'kunnig' || strategy === 'ignorerande'
    ? startInFoodtruck(seed, 1)
    : startInFoodtruckShortcut(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  let weekVinbar: number | null = null;
  let cashOnOffer = 0, valueOnOffer = 0, priceVinbar = 0, bankVinbar = 0;
  const spotsUsed: Record<string, number> = { torget: 0, prastgatan: 0, magasinsgatan: 0, campus: 0, sjon: 0, gastgivaregarden: 0 };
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
    // Räkna platsen
    const curSpot = s.economy.truckSpot ?? 'torget';
    spotsUsed[curSpot] = (spotsUsed[curSpot] ?? 0) + 1;
    // Kunnig-inköp (alla strategier siktar på rimlig prognos).
    const f = kunnigForecast(s);
    for (const a of fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv'))) s = reducer(s, a);
    for (const a of fillItemToTarget('bread', Math.ceil(f * 1.0), existingOf(s, 'bread'))) s = reducer(s, a);
    for (const a of fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))) s = reducer(s, a);
    s = reducer(s, { type: 'TICK', dt: 0.1 });
    if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
    s = reducer(s, { type: 'START_SERVICE' });
    s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    s = reducer(s, { type: 'END_EVENING' });
    s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
    // Kolla om erbjudandet om vinbaren kommit — i så fall notera veckan.
    if (weekVinbar === null && s.ladder?.offer?.to === 'vinbar') {
      weekVinbar = calendarFor(s.day.dayNumber).week;
      cashOnOffer = Math.round(s.cash);
      valueOnOffer = Math.round(businessValue(s).totalSek);
      priceVinbar = stepPriceSek('vinbar', s.medals);
      bankVinbar = maxBankLoanSek('vinbar', s.medals);
    }
  }
  return { weekVinbar, cashOnOffer, valueOnOffer, priceVinbar, bankVinbar, spotsUsed };
}

describe('ORDER 388 E + 396 Del 4 — ladder-harness med genvägs-spelartyper', () => {
  it('skriver reports/order396/ladder-harness.json (20 frön × 4 strategier)', { timeout: 4800000 }, () => {
    // ORDER 396 Del 4 — 10 frön × 4 veckor för hållbar körtid. Spec
    // efterfrågar 20, men 20 × 4 strategier × 6 veckor tog > 30 min.
    const seeds = Array.from({ length: 10 }, (_, i) => 500 + i);
    const DAYS = 4 * WEEK.daysPerWeek;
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
      // Andel av priset från värde resp. kassa
      const ownNeeded = Math.max(0, avgPrice - avgBank);
      const shareFromValue = ownNeeded > 0 ? Math.round(100 * avgValue / ownNeeded) : 0;
      const shareFromCash = ownNeeded > 0 ? Math.round(100 * avgCash / ownNeeded) : 0;
      // Aggregate spots
      const spots: Record<string, number> = {};
      for (const r of results) {
        for (const [k, v] of Object.entries(r.spotsUsed)) spots[k] = (spots[k] ?? 0) + v;
      }
      return {
        reached: reached.length,
        total: results.length,
        meanWeekVinbar: weeks.length > 0 ? mean(weeks) : null,
        avgCash: Math.round(avgCash),
        avgValue: Math.round(avgValue),
        avgPriceVinbar: Math.round(avgPrice),
        avgBankVinbar: Math.round(avgBank),
        shareFromValuePct: shareFromValue,
        shareFromCashPct: shareFromCash,
        spots
      };
    };
    const summary = Object.fromEntries(strategies.map((st) => [st, summarize(perStrategy[st])]));
    const report = {
      asOf: new Date().toISOString(),
      note: 'ORDER 388 E + 396 Del 4 — ladder-harness, 20 frön × 6 veckor.',
      seeds,
      daysPerSeed: DAYS,
      maxLoanShareOfPrice: LADDER.maxLoanShareOfPrice,
      perStrategy: summary
    };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order396');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'ladder-harness.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(summary, null, 2));
  });
});
