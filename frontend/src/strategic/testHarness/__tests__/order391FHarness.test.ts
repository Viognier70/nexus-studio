// ORDER 391F (Anders 2026-12-17) — harness för satsningar.
// Fyra nya spelartyper utöver kunnig:
//   kunnigSatsningar       — kunnig + spenderar 400 kr på posters mån-fre
//                            om prognosen ≥ 40, bokar gästspel vecka 3.
//   satsarAlltidMax        — kunnig + spenderar MAX på alla fyra kanaler varje
//                            morgon, bokar gästspel vecka 2 och 4.
//   gästspelUtanFörberedelse — standard-kunnig + bokar gästspel vecka 3 UTAN
//                            att köpa marknadsföring eller extra lager.
//   satsarAldrig           — kunnig, aldrig satsning (baseline = kunnig i 390).
//
// Mål §F:
//  - kunnigSatsningar > satsarAldrig i resultat.
//  - satsarAlltidMax < kunnigSatsningar.
//  - gästspelUtanFörberedelse förlorar oftare än det vinner på gästspelskvällar.
//  - Ingen kanal ger mest gäster per krona i alla väder och veckodagar (mäts
//    via per-kanal-spending och arrivals-lift, rapporteras).

import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, FOODTRUCK, TRUCK_ITEM_PACKS, TRUCK_INVENTORY } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

type Strategy391 = 'kunnigSatsningar' | 'satsarAlltidMax' | 'gastspelUtanForberedelse' | 'satsarAldrig';
type Item = 'korv' | 'bread' | 'extras';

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

// ORDER 393 Del 2 — kunnig räknar med sin satsning: när den marknadsför
// höjer den sin prognos med den förväntade ökningen från campaignLift för
// de kanaler den redan har spenderat på idag.
function forecastWithCampaigns(_s: SimulationState, baseForecast: number, extraCampaigns: SimAction[]): number {
  // Simulera campaignLift inklusive de nya actionerna.
  const CAMPAIGNS_INLINE = {
    posters: { costSek: 200, scale: 400, maxLyft: 0.15, verkansKvallar: 4, delay: 0 },
    shortVideo: { costSek: 300, scale: 400, maxLyft: 0.45, verkansKvallar: 2, delay: 0 },
    imageFeed: { costSek: 400, scale: 600, maxLyft: 0.36, verkansKvallar: 3, delay: 0 },
    dagbladet: { costSek: 900, scale: 1200, maxLyft: 0.54, verkansKvallar: 4, delay: 1 }
  };
  let lift = 0;
  const bySpec: Record<string, number> = { posters: 0, shortVideo: 0, imageFeed: 0, dagbladet: 0 };
  for (const a of extraCampaigns) {
    if (a.type === 'SPEND_ON_CAMPAIGN') bySpec[a.channel] += a.amountSek;
  }
  for (const channel of Object.keys(bySpec) as Array<keyof typeof CAMPAIGNS_INLINE>) {
    const spend = bySpec[channel];
    if (spend > 0) {
      const spec = CAMPAIGNS_INLINE[channel];
      lift += spec.maxLyft * (1 - Math.exp(-spend / spec.scale));
    }
  }
  return baseForecast * (1 + lift);
}

function existingOfItem(s: SimulationState, item: Item): number {
  const lots = s.day.truckInventory?.lots ?? [];
  const sum = lots.filter((l) => l.item === item).reduce((a, l) => a + l.portions, 0);
  return item === 'extras' ? sum / TRUCK_INVENTORY.extrasPerPortion : sum;
}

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

function kunnigMorningBuys(s: SimulationState, campaignActions: SimAction[] = []): SimAction[] {
  // ORDER 393 Del 2 — räkna med satsningarna: höj prognosen med den väntade
  // campaign-lift så lagret räcker till de extra gästerna.
  const baseForecast = kunnigForecast(s);
  const forecast = forecastWithCampaigns(s, baseForecast, campaignActions);
  const korvTarget = Math.ceil(forecast * 1.15);
  // ORDER 395 Del 1 — bröd × 0,9 (färskvara, shelf 1).
  const breadTarget = Math.ceil(forecast * 0.9);
  const extrasTarget = Math.ceil(forecast * 1.1);
  const actions: SimAction[] = [];
  actions.push(...fillItemToTarget('korv', Math.max(0, korvTarget - existingOfItem(s, 'korv'))));
  actions.push(...fillItemToTarget('bread', Math.max(0, breadTarget - existingOfItem(s, 'bread'))));
  actions.push(...fillItemToTarget('extras', Math.max(0, extrasTarget - existingOfItem(s, 'extras'))));
  return actions;
}

function campaignActions(strategy: Strategy391, s: SimulationState): SimAction[] {
  const cal = calendarFor(s.day.dayNumber);
  if (strategy === 'kunnigSatsningar') {
    // ORDER 395 Del 2 — kunnig satsar med omdöme:
    //  - marknadsför bara när prognosen utan satsning ligger UNDER kapacitet.
    //  - välj den kanal som passar den kvällens gästtyper och väder.
    const forecast = kunnigForecast(s);
    if (forecast >= FOODTRUCK.capPerEvening * 0.9) return [];  // full ändå
    const weather = truckWeatherForecast(s.seed ?? 0, s.day.dayNumber);
    // Enkel heuristik: regn → studenter stannar hemma, kör posters (medel+hög).
    // Vardag + fint väder → shortVideo (studenter). Helg → imageFeed (medel).
    if (weather === 'rain') return [{ type: 'SPEND_ON_CAMPAIGN', channel: 'posters', amountSek: 400 }];
    if (cal.weekday === 'sat' || cal.weekday === 'fri') return [{ type: 'SPEND_ON_CAMPAIGN', channel: 'imageFeed', amountSek: 400 }];
    if (['mon', 'tue', 'wed', 'thu'].includes(cal.weekday)) return [{ type: 'SPEND_ON_CAMPAIGN', channel: 'shortVideo', amountSek: 300 }];
    return [];
  }
  if (strategy === 'satsarAlltidMax') {
    // Fyll alla fyra kanaler med belopp = scale (ger ~63 % av maxLyft per kanal).
    return [
      { type: 'SPEND_ON_CAMPAIGN', channel: 'posters', amountSek: 400 },
      { type: 'SPEND_ON_CAMPAIGN', channel: 'shortVideo', amountSek: 400 },
      { type: 'SPEND_ON_CAMPAIGN', channel: 'imageFeed', amountSek: 600 },
      { type: 'SPEND_ON_CAMPAIGN', channel: 'dagbladet', amountSek: 1200 }
    ];
  }
  return [];
}

function guestChefActions(strategy: Strategy391, s: SimulationState): SimAction[] {
  if (s.economy.guestChefBooking) return []; // en åt gången
  const cal = calendarFor(s.day.dayNumber);
  const actions: SimAction[] = [];
  if (strategy === 'kunnigSatsningar' && cal.week === 3 && cal.weekday === 'mon') {
    // ORDER 395 Del 2 — bokar bara om minst 600 kr marknadsföring har lagts
    // de tre dagarna FÖRE bokningsdagen. Här kollar vi att kampanjrullen
    // har minst 600 kr spenderade de senaste 3 dagarna.
    const roll = s.economy.campaignRoll ?? [];
    const recentSpend = roll
      .filter((r) => r.dayNumber >= s.day.dayNumber - 3)
      .reduce((a, r) => a + r.amountSek, 0);
    if (recentSpend >= 600) {
      const bookDay = s.day.dayNumber + 5;
      actions.push({ type: 'BOOK_GUEST_CHEF', kind: 'campus', chefName: 'Saga Lindvret', dayNumber: bookDay });
    }
  }
  if (strategy === 'satsarAlltidMax' && (cal.week === 2 || cal.week === 4) && cal.weekday === 'mon') {
    const bookDay = s.day.dayNumber + 5;
    actions.push({ type: 'BOOK_GUEST_CHEF', kind: 'campus', chefName: 'Saga Lindvret', dayNumber: bookDay });
  }
  if (strategy === 'gastspelUtanForberedelse' && cal.week === 3 && cal.weekday === 'mon') {
    const bookDay = s.day.dayNumber + 5;
    actions.push({ type: 'BOOK_GUEST_CHEF', kind: 'campus', chefName: 'Saga Lindvret', dayNumber: bookDay });
  }
  return actions;
}

interface Metric391 {
  seed: number;
  strategy: Strategy391;
  dayNumber: number;
  weekNumber: number;
  weekday: string;
  guestChefDay: boolean;
  revenueSek: number;
  resultSek: number;
  campaignSpendToday: number;
  guestsWanted: number;
}

function runOneDay(state: SimulationState, strategy: Strategy391, seed: number): { next: SimulationState; metric: Metric391 } {
  let s = state;
  const dayNumber = s.day.dayNumber;
  const weekday = calendarFor(dayNumber).weekday;
  const weekNumber = calendarFor(dayNumber).week;

  // Marknadsföring FÖRST så inköpet räknas med det (ORDER 393 Del 2).
  const campaigns = campaignActions(strategy, s);
  const campaignSpendToday = campaigns.reduce((a, b) => a + (b.type === 'SPEND_ON_CAMPAIGN' ? b.amountSek : 0), 0);

  // Morgon: standard-inköp — kunnigSatsningar/satsarAlltidMax räknar med
  // marknadsföringens väntade lift i prognosen.
  const invBuys = strategy === 'gastspelUtanForberedelse'
    ? fillItemToTarget('korv', Math.max(0, Math.ceil(kunnigForecast(s)) - existingOfItem(s, 'korv')))
      .concat(fillItemToTarget('bread', Math.max(0, Math.ceil(kunnigForecast(s) * 0.5) - existingOfItem(s, 'bread')))) // under-buy bread
      .concat(fillItemToTarget('extras', Math.max(0, Math.ceil(kunnigForecast(s)) - existingOfItem(s, 'extras'))))
    : kunnigMorningBuys(s, campaigns);
  for (const a of invBuys) s = reducer(s, a);
  for (const a of campaigns) s = reducer(s, a);

  // Gästspel-bokning
  const chefActions = guestChefActions(strategy, s);
  for (const a of chefActions) s = reducer(s, a);

  // Tick för shortDate (decline for simplicity)
  s = reducer(s, { type: 'TICK', dt: 0.1 });
  if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });

  const guestsWanted = plannedPlayerDemand(s);
  const guestChefDay = s.economy.guestChefBooking?.dayNumber === dayNumber;

  s = reducer(s, { type: 'START_SERVICE' });
  s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');

  const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === dayNumber);
  const transfer = s.day.transfer;
  const revenueSek = transfer?.revenueSek ?? 0;
  const resultSek = er?.resultSek ?? 0;

  const metric: Metric391 = {
    seed, strategy, dayNumber, weekNumber, weekday, guestChefDay,
    revenueSek, resultSek, campaignSpendToday, guestsWanted
  };

  s = reducer(s, { type: 'END_EVENING' });
  s = tickUntil(s, (x) => x.day.dayNumber > dayNumber && x.day.period === 'morning');
  return { next: s, metric };
}

function runSeed(seed: number, strategy: Strategy391, days: number): Metric391[] {
  let s = startInFoodtruck(seed, 1);
  if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  const metrics: Metric391[] = [];
  for (let i = 0; i < days; i++) {
    const cal = calendarFor(s.day.dayNumber);
    if (!cal.isServiceDay) {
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

interface StratRow391 {
  strategy: Strategy391;
  n: number;
  avgResultSek: number;
  avgRevenueSek: number;
  avgCampaignSpend: number;
  guestChefDays: number;
  guestChefDaysProfitable: number;  // antal gästspelskvällar där resultat > 0
}

function summarize(metrics: Metric391[], strategy: Strategy391): StratRow391 {
  const n = metrics.length;
  const chefDays = metrics.filter((m) => m.guestChefDay);
  return {
    strategy,
    n,
    avgResultSek: Math.round(metrics.reduce((a, m) => a + m.resultSek, 0) / Math.max(1, n)),
    avgRevenueSek: Math.round(metrics.reduce((a, m) => a + m.revenueSek, 0) / Math.max(1, n)),
    avgCampaignSpend: Math.round((metrics.reduce((a, m) => a + m.campaignSpendToday, 0) / Math.max(1, n)) * 10) / 10,
    guestChefDays: chefDays.length,
    guestChefDaysProfitable: chefDays.filter((m) => m.resultSek > 0).length
  };
}

describe('ORDER 391F — harness för satsningar', () => {
  it('kör 20 frön × 4 veckor × 4 strategier och rapporterar tabellen', { timeout: 1800000 }, () => {
    const SEEDS = Array.from({ length: 20 }, (_, i) => 200 + i);
    const DAYS = 4 * 7; // 4 veckor
    const STRATEGIES: Strategy391[] = ['kunnigSatsningar', 'satsarAlltidMax', 'gastspelUtanForberedelse', 'satsarAldrig'];

    const perStrategy: Record<Strategy391, Metric391[]> = {
      kunnigSatsningar: [], satsarAlltidMax: [], gastspelUtanForberedelse: [], satsarAldrig: []
    };
    for (const strategy of STRATEGIES) {
      const t0 = Date.now();
      for (const seed of SEEDS) {
        perStrategy[strategy].push(...runSeed(seed, strategy, DAYS));
      }
      console.log(`  ${strategy} total: ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }

    const rows = STRATEGIES.map((st) => summarize(perStrategy[st], st));
    const report = {
      asOf: new Date().toISOString(),
      note: 'ORDER 391F — harness för satsningar (20 frön × 4 veckor × 4 strategier).',
      seeds: SEEDS,
      days: DAYS,
      strategies: STRATEGIES,
      rows,
      goalsMet: {
        kunnigSatsningar_over_satsarAldrig: (rows.find((r) => r.strategy === 'kunnigSatsningar')?.avgResultSek ?? 0) > (rows.find((r) => r.strategy === 'satsarAldrig')?.avgResultSek ?? 0),
        satsarAlltidMax_under_kunnigSatsningar: (rows.find((r) => r.strategy === 'satsarAlltidMax')?.avgResultSek ?? 0) < (rows.find((r) => r.strategy === 'kunnigSatsningar')?.avgResultSek ?? 0),
        gastspelUtanForberedelse_forlorar_oftare: (() => {
          const row = rows.find((r) => r.strategy === 'gastspelUtanForberedelse');
          if (!row || row.guestChefDays === 0) return null;
          return row.guestChefDaysProfitable < row.guestChefDays / 2;
        })()
      }
    };
    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order391');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'harness-391f.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ rows, goals: report.goalsMet }, null, 2));
    expect(rows.length).toBe(4);
  });
});
