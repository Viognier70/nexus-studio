// ORDER 389E v2 (Anders 2026-12-16) — kalibreringsharness för spänningen
// vid vagnen. Mäter spelet, inte testspelarnas inköp.
//
// Fyra spelartyper:
//   Kunnig       — köp efter prognos: samma veckodag förra veckan ELLER gårdagens
//                  gäster (tillämpar veckodagsfaktor), + 10 % marginal.
//   Ignorerande  — 2 storpack (40 portioner) varje kväll, oavsett veckodag/väder.
//   Alltid max   — 4 storpack (80 portioner) varje kväll.
//   Alltid minst — 1 småpack (5 portioner) varje kväll.
//
// Tre drag:
//   Skicka efter mer  — när uppskattningen "slut runt" ligger före 21.00
//                       OCH det finns minst 2 halvtimmesrutor kvar till
//                       servicens slut (23.00).
//   Säg till kön      — så fort det fattas portioner (short > 0).
//   Dela de sista     — så fort det fattas portioner (short > 0).
//
// Rapport:
//   - gäster per veckodag (min, medel, max)
//   - förberedelsens föreslagna inköp första kvällen
//   - % Få kvar / Slut / svinn > 10 per spelartyp
//   - antal användningar + goda utfall per drag
//
// Varje seed kör 2 veckor (12 servicedagar: mån-lör × 2). Spel söndagen är
// stängd. 20 frön × 4 typer × 12 dagar = 960 körningar — tar ett par minuter.

import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { DISTRICTS, SAUSAGE, SITTING, CLOCK, WEEK, INCIDENTS } from '../../../sim/balance';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { totalTruckPortions } from '../../../sim/truckInventory';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { calendarFor } from '../../../sim/calendar';
import type { SimulationState } from '../../types';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(HERE, '..', '..', '..', '..', 'reports', 'order389');

type PlayerType = 'kunnig' | 'ignorerande' | 'alltid-max' | 'alltid-minst';

interface EveningResult {
  seed: number;
  dayNumber: number;
  weekday: string;
  weekNumber: number;
  startPortions: number;
  guestsWanted: number;       // plannedPlayerDemand (389F.9 — efterfrågan efter konkurrens)
  seatedTonight: number;      // sålda portioner (betalade gäster)
  walkedCount: number;        // gäster som blev utan (389F.5 — efterfrågan = seated + walked)
  reachedLow: boolean;
  soldOut: boolean;
  wastedPortions: number;
  resultSek: number;          // kvällens resultat (intäkt - kostnad)
  rushBuyUsed: boolean;
  tellQueueUsed: boolean;
  halfPortionUsed: boolean;
  tensionLog: Array<{ move: string; outcome: string }>;
  // ORDER 389F k4 §1b/§6 (Anders 2026-12-16) — nya mätvärden.
  wasteFeeSek: number;         // miljöavgift för svinn
  wasteGoodsSek: number;       // varukostnaden för det som slängdes
  variableSek: number;         // inköpets varukost under dagen
  revenueSek: number;          // kvällens intäkt
  kitchenPercent: number;      // (variable + wasteGoods + wasteFee) / revenue
  ecologicalEnd: number;       // ekologiska poäng vid kvällens slut
  halfPortionServed: number;   // antal gäster som fick halv portion
}

function largePack(): { type: 'BUY_TRUCK_PACK'; pack: 'large' } { return { type: 'BUY_TRUCK_PACK', pack: 'large' }; }
function smallPack(): { type: 'BUY_TRUCK_PACK'; pack: 'small' } { return { type: 'BUY_TRUCK_PACK', pack: 'small' }; }

// Fyller en lista av storpack/småpack upp till ett mål antal portioner.
function fillToTarget(target: number): Array<ReturnType<typeof largePack | typeof smallPack>> {
  const actions: Array<ReturnType<typeof largePack | typeof smallPack>> = [];
  let have = 0;
  while (have + 20 <= target) { actions.push(largePack()); have += 20; }
  while (have < target) { actions.push(smallPack()); have += 5; }
  return actions;
}

// Beslutet som spelartypen tar om inköp.
// ORDER 389F kalibrering (16 december) — ignorerande ska köpa snittet av
// vecka 1 varje kväll, oavsett veckodag och väder. Startvärdet kan skickas in.
function buyFor(state: SimulationState, type: PlayerType, history: EveningResult[], ignoreTarget = 40): Array<ReturnType<typeof largePack | typeof smallPack>> {
  if (type === 'alltid-max') return [largePack(), largePack(), largePack(), largePack()];
  if (type === 'alltid-minst') return [smallPack()];
  if (type === 'ignorerande') return fillToTarget(ignoreTarget);
  // Kunnig — prognos (behåller 10 % marginal per §F-kalibrering).
  // ORDER 389F kalibreringsbeslut 2 (2026-12-16): räknar på efterfrågan
  // (seatedTonight + walkedCount), inte sålda portioner. Multiplicera med
  // väderprognosens faktor (truckWeatherForecast + weatherK på Torget).
  const cal = calendarFor(state.day.dayNumber);
  const sameWeekday = history.filter((h) => calendarFor(h.dayNumber).weekday === cal.weekday);
  const demandOf = (r: EveningResult) => r.seatedTonight + r.walkedCount;
  const yesterday = history[history.length - 1];
  let baseForecast: number;
  if (sameWeekday.length > 0) {
    // Snittet av tidigare samma veckodag (efterfrågan).
    baseForecast = sameWeekday.reduce((s, h) => s + demandOf(h), 0) / sameWeekday.length;
  } else if (yesterday) {
    const dayFactor = (WEEK.guestFactor[cal.weekday] ?? 1) / (WEEK.guestFactor[calendarFor(yesterday.dayNumber).weekday] ?? 1);
    baseForecast = demandOf(yesterday) * dayFactor;
  } else {
    // Första kvällen: använd spelets sanna efterfrågan (389F.9).
    baseForecast = plannedPlayerDemand(state);
  }
  // Väderprognosens multiplikator: Kunnig läser prognosen på morgonen och
  // justerar inköpet (men prognosen stämmer bara 7/10).
  const weatherKey = truckWeatherForecast(state.seed ?? 0, state.day.dayNumber);
  const weatherKMap = DISTRICTS.list.torget.weatherK;
  const weatherFactor = weatherKMap ? weatherKMap[weatherKey] : 1;
  const target = Math.ceil(baseForecast * weatherFactor * 1.1); // 10 % marginal
  return fillToTarget(target);
}

function runOneEvening(seed: number, type: PlayerType, dayNumber: number, history: EveningResult[], _unused?: SimulationState, ignoreTarget = 40): { result: EveningResult; next: SimulationState } {
  // ORDER 389F k2.4 (måttet på svinn): tidigare försök att bära state mellan
  // dagar hängde i tickUntil (dinner-service tog > 60s per dag × många dagar).
  // Här är varje kväll en fristående sim med startInFoodtruck(seed, day). Svinnet
  // räknas som portioner KVAR vid stängning (startPortions - serverat); det ger
  // en övre gräns på svinn den dagen (shelfEvenings=2 innebär att en del kan
  // överleva nästa kväll, men för harness-syftet är den här siffran ett ärligt
  // mått på "för-mycket-inköpt".
  let s = startInFoodtruck(seed, dayNumber);
  void _unused;
  // Köket satt
  if (!s.economy.foodtruckCuisine) {
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  }
  // Köp enligt strategin
  // ORDER 389F.9 — mät den sanna efterfrågan (efter konkurrens), inte dailyGuestCap-taket.
  const guestsWanted = plannedPlayerDemand(s);
  const actions = buyFor(s, type, history, ignoreTarget);
  for (const a of actions) s = reducer(s, a);
  const startPortions = totalTruckPortions(s.day.truckInventory);

  // Öppna kvällen
  const opened = reducer(s, { type: 'START_SERVICE' });
  let reachedLow = false;

  // Drag-trösklar
  const serviceStartMin = SITTING.serviceStartHour * INCIDENTS.minutesPerHour;
  const serviceEndMin = SITTING.serviceEndHour * INCIDENTS.minutesPerHour;
  const twentyOneHundredMin = 21 * INCIDENTS.minutesPerHour; // 21.00

  const result = tickUntil(opened, (x) => {
    const left = totalTruckPortions(x.day.truckInventory);
    if (!reachedLow && left > 0 && left <= SAUSAGE.lowAt) reachedLow = true;
    return x.day.period === 'evening' || x.day.period === 'morning';
  }, 'best', false, undefined, (x) => {
    if (x.day.period !== 'dinner') return x;
    // ORDER 389F k4 §5 (Anders 2026-12-16) — alltid-max och alltid-minst
    // använder INGA val under kvällen. De är rena inköpsstrategier.
    if (type === 'alltid-max' || type === 'alltid-minst') return x;
    const left = totalTruckPortions(x.day.truckInventory);
    const queue = x.guests.filter((g) => g.state === 'waiting').length;
    const short = Math.max(0, queue - left);
    const moves = x.day.tensionMoves ?? {};

    const nowMin = Math.floor((x.simTime - (x.day.periodStartAt ?? 0)) / 60) + serviceStartMin;
    const startPort = x.day.truckInventory?.startPortions ?? 0;
    const sold = Math.max(0, startPort - left);
    const elapsedMin = Math.max(1, nowMin - serviceStartMin);
    const ratePerMin = sold / elapsedMin;
    const outAtMin = ratePerMin > 0.01 ? nowMin + left / ratePerMin : serviceEndMin + 60;
    const minsLeftOfService = serviceEndMin - nowMin;
    const slotsLeft = Math.floor(minsLeftOfService / CLOCK.cellMinutes);
    const expectedShortfall = Math.max(0, Math.round((outAtMin - serviceEndMin) * ratePerMin));
    void expectedShortfall;
    const twentyOClock = 20 * INCIDENTS.minutesPerHour;
    // Radarns inflöde: antal walkers mot spelaren inom radarHorizonMin.
    const inflow = x.day.villageWalkers?.filter((w) => w.venueId === 'player' && !w.materializedGuest).length ?? 0;

    if (type === 'kunnig') {
      // ORDER 389F k4 §4 — Kunnig använder valen med omdöme.
      // Rush buy: väntad brist ≥ 3 portioner, före 20:00, inflöde på radarn.
      const projectedShort = ratePerMin > 0.01 ? Math.max(0, Math.round((serviceEndMin - nowMin) * ratePerMin - left)) : 0;
      if (moves.rushBuyAt == null && left > 0 && nowMin < twentyOClock && projectedShort >= 3 && inflow >= 1) {
        return reducer(x, { type: 'TENSION_RUSH_BUY' });
      }
      // Säg till kön: bristen väntas bli större än 5.
      if (moves.tellQueueAt == null && short > 5) {
        return reducer(x, { type: 'TENSION_TELL_QUEUE' });
      }
      // Dela de sista: bristen väntas bli 5 eller mindre.
      if (moves.halfPortionAt == null && short > 0 && short <= 5) {
        return reducer(x, { type: 'TENSION_HALF_PORTION' });
      }
      void slotsLeft; void twentyOneHundredMin;
      return x;
    }
    if (type === 'ignorerande') {
      // ORDER 389F k4 §3 (beslut 3 oförändrad för ignorerande) — använder
      // *Skicka efter mer* först när lagret redan är slut, inga andra val.
      if (moves.rushBuyAt == null && left === 0) {
        return reducer(x, { type: 'TENSION_RUSH_BUY' });
      }
      return x;
    }
    return x;
  });
  // ORDER 389F k4 §1b (Anders 2026-12-16) — svinn mäts som settleTruckWaste
  // faktiskt slängde (lastTruckWaste.wastedPortions), inklusive bröd som gick
  // ut över natten (shelf 1). Tidigare mätte vi leftover-at-close, som efter
  // ingrediens-uppdelningen blev missvisande (bröd hade redan gått till
  // sopkärlet, kvar räknades som carry men i fristående-sim-körningen fanns
  // ingen nästa dag att ta den till).
  const leftAtClose = totalTruckPortions(result.day.truckInventory);
  const wasted = result.lastTruckWaste?.dayNumber === dayNumber
    ? result.lastTruckWaste.wastedPortions
    : Math.max(0, leftAtClose);
  const moves = result.tensionMovesLog ?? [];
  const todaysMoves = moves.filter((m) => m.day === dayNumber);
  const seatedTonight = result.day.seatedTonight ?? 0;
  const walkedCount = result.day.walkedCount ?? 0;
  // ORDER 389F k2.1 — kvällens resultat i kronor: intäkt minus kvällens kostnad.
  // Slim: economy.eveningResults.last-matching-day.resultSek. Om inte där: 0.
  const er = (result.economy.eveningResults ?? []).find((e) => e.dayNumber === dayNumber);
  const resultSek = er?.resultSek ?? 0;
  // ORDER 389F k4 §1b/§6 — rapportera svinn-avgift, köksprocent, ekologiska
  // poäng och halva portioner per kväll.
  const transfer = result.day.transfer;
  const wasteFeeSek = transfer?.wasteFeeSek ?? 0;
  const wasteGoodsSek = result.lastTruckWaste?.dayNumber === dayNumber ? result.lastTruckWaste.wastedGoodsSek ?? 0 : 0;
  const variableSek = transfer?.variableSek ?? 0;
  const revenueSek = transfer?.revenueSek ?? 0;
  // ORDER 390 D16 §3 — köksprocenten räknas på FÖRBRUKADE varor (servedCostSek),
  // inte kvällens inköp (variableSek). Fall tillbaka på variableSek om fält saknas.
  const consumedSek = result.day.truckInventory?.servedCostSek ?? variableSek;
  const kitchenP = revenueSek > 0 ? (consumedSek + wasteGoodsSek + wasteFeeSek) / revenueSek : 0;
  const ev: EveningResult = {
    seed,
    dayNumber,
    weekday: calendarFor(dayNumber).weekday,
    weekNumber: calendarFor(dayNumber).week,
    startPortions,
    guestsWanted: Math.round(guestsWanted),
    seatedTonight,
    walkedCount,
    reachedLow,
    soldOut: !!result.day.truckSoldOutAt,
    wastedPortions: wasted,
    resultSek,
    rushBuyUsed: todaysMoves.some((m) => m.move === 'rushBuy'),
    tellQueueUsed: todaysMoves.some((m) => m.move === 'tellQueue'),
    halfPortionUsed: todaysMoves.some((m) => m.move === 'halfPortion'),
    tensionLog: todaysMoves,
    wasteFeeSek,
    wasteGoodsSek,
    variableSek,
    revenueSek,
    kitchenPercent: kitchenP,
    ecologicalEnd: result.capitals.values.ecological,
    halfPortionServed: result.day.tensionMoves?.halfPortionServed ?? 0
  };
  return { result: ev, next: result };
}

function summarize(results: EveningResult[], label: string) {
  const n = results.length;
  const pct = (x: number) => n === 0 ? '0%' : Math.round((100 * x) / n) + '%';
  const low = results.filter((r) => r.reachedLow && !r.soldOut).length;
  const out = results.filter((r) => r.soldOut).length;
  const wasteHi = results.filter((r) => r.wastedPortions > 10).length;
  const rushUse = results.filter((r) => r.rushBuyUsed).length;
  const tellUse = results.filter((r) => r.tellQueueUsed).length;
  const halfUse = results.filter((r) => r.halfPortionUsed).length;
  const allMoves = results.flatMap((r) => r.tensionLog);
  const rushGood = allMoves.filter((m) => m.move === 'rushBuy' && m.outcome === 'good').length;
  const tellGood = allMoves.filter((m) => m.move === 'tellQueue' && m.outcome === 'good').length;
  const halfGood = allMoves.filter((m) => m.move === 'halfPortion' && m.outcome === 'good').length;
  // ORDER 389F k2 — vecko-resultat per spelartyp: snitt av resultSek grupperad per weekNumber.
  const byWeek: Record<number, { sum: number; n: number }> = {};
  for (const r of results) {
    const w = r.weekNumber;
    if (!byWeek[w]) byWeek[w] = { sum: 0, n: 0 };
    byWeek[w].sum += r.resultSek;
    byWeek[w].n += 1;
  }
  const weekResults = Object.entries(byWeek).map(([w, v]) => ({
    week: Number(w),
    sumSek: Math.round(v.sum),
    avgPerEveningSek: v.n > 0 ? Math.round(v.sum / v.n) : 0,
    evenings: v.n
  })).sort((a, b) => a.week - b.week);
  const totalSek = results.reduce((a, r) => a + r.resultSek, 0);
  const avgWasted = n === 0 ? 0 : results.reduce((a, r) => a + r.wastedPortions, 0) / n;
  const avgWalked = n === 0 ? 0 : results.reduce((a, r) => a + r.walkedCount, 0) / n;
  // ORDER 389F k4 §1b/§6 (Anders 2026-12-16) — nya kolumner.
  const avgKitchenP = n === 0 ? 0 : results.reduce((a, r) => a + r.kitchenPercent, 0) / n;
  const avgEcologicalEnd = n === 0 ? 0 : results.reduce((a, r) => a + r.ecologicalEnd, 0) / n;
  const avgWasteFee = n === 0 ? 0 : results.reduce((a, r) => a + r.wasteFeeSek, 0) / n;
  const avgHalfServed = n === 0 ? 0 : results.reduce((a, r) => a + r.halfPortionServed, 0) / n;
  // Inköpets kostnad (§6): blev utan × marginal + svinn × varukostnad + halva portioner × halvt pris.
  // Marginal per gäst ≈ FOODTRUCK.billSek × (1 − goodsShare) ≈ 95 × 0,65 ≈ 62.
  const MARGIN_PER_GUEST = 95 * 0.65;
  const GOODS_PER_PORTION = 95 * 0.35;
  const HALF_PRICE_LOST = 95 / 2;
  const avgPurchaseCost = n === 0 ? 0
    : results.reduce((a, r) => a + r.walkedCount * MARGIN_PER_GUEST + r.wastedPortions * GOODS_PER_PORTION + r.halfPortionServed * HALF_PRICE_LOST, 0) / n;
  return {
    label,
    n,
    lowPct: pct(low),
    outPct: pct(out),
    wasteOver10Pct: pct(wasteHi),
    avgWastedPortions: Math.round(avgWasted * 10) / 10,
    avgWalkedCount: Math.round(avgWalked * 10) / 10,
    totalResultSek: Math.round(totalSek),
    weekResults,
    rushBuy: { used: rushUse, usedPct: pct(rushUse), good: rushGood },
    tellQueue: { used: tellUse, usedPct: pct(tellUse), good: tellGood },
    halfPortion: { used: halfUse, usedPct: pct(halfUse), good: halfGood },
    avgKitchenPercent: Math.round(avgKitchenP * 1000) / 10 + '%',
    avgEcologicalEnd: Math.round(avgEcologicalEnd * 1000) / 1000,
    avgWasteFeeSek: Math.round(avgWasteFee),
    avgHalfPortionServed: Math.round(avgHalfServed * 10) / 10,
    avgPurchaseCostSek: Math.round(avgPurchaseCost)
  };
}

function guestsPerWeekday(results: EveningResult[]) {
  const byDay: Record<string, { min: number; max: number; sum: number; n: number }> = {};
  for (const r of results) {
    const key = r.weekday;
    if (!byDay[key]) byDay[key] = { min: Infinity, max: 0, sum: 0, n: 0 };
    byDay[key].min = Math.min(byDay[key].min, r.guestsWanted);
    byDay[key].max = Math.max(byDay[key].max, r.guestsWanted);
    byDay[key].sum += r.guestsWanted;
    byDay[key].n += 1;
  }
  return Object.fromEntries(
    Object.entries(byDay).map(([k, v]) => [k, { min: v.min, avg: Math.round(v.sum / v.n), max: v.max, n: v.n }])
  );
}

describe('ORDER 389E v3 — harness 20 frön × 4 spelartyper × 4 veckor', () => {
  it('mäter spelet med 4-veckors fönster: % Få kvar / Slut / svinn + drag-användning + prognosdata', () => {
    const SEEDS = Array.from({ length: 20 }, (_, i) => 100 + i);
    const TYPES: PlayerType[] = ['kunnig', 'ignorerande', 'alltid-max', 'alltid-minst'];
    const SERVICE_DAYS: number[] = [];
    // ORDER 389F kalibrering (16 december): harness över 4 veckor så svinnet hinner synas.
    for (let d = 1; d <= 24; d++) {
      if (calendarFor(d).isServiceDay) SERVICE_DAYS.push(d);
    }

    // ORDER 389F kalibrering — ignorerande spelartyp köper snittet av vecka 1
    // efterfrågan varje kväll, oavsett veckodag och väder. Beräknar per frön.
    function week1AverageDemand(seed: number): number {
      let sum = 0;
      let n = 0;
      for (const day of SERVICE_DAYS.filter((d) => calendarFor(d).week === 1)) {
        const s0 = startInFoodtruck(seed, day);
        const s1 = reducer(s0, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
        sum += plannedPlayerDemand(s1);
        n += 1;
      }
      return n > 0 ? Math.round(sum / n) : 40;
    }
    const ignoreTargetFor: Record<number, number> = {};
    for (const seed of SEEDS) ignoreTargetFor[seed] = week1AverageDemand(seed);

    const allResults: Record<PlayerType, EveningResult[]> = { kunnig: [], ignorerande: [], 'alltid-max': [], 'alltid-minst': [] };
    let firstEveningForecast: null | { kunnig: number; cap: number; proposal: Array<ReturnType<typeof largePack | typeof smallPack>>; ignoreTarget: number } = null;

    for (const type of TYPES) {
      for (const seed of SEEDS) {
        const history: EveningResult[] = [];
        let state: SimulationState | undefined;
        const ignoreTarget = ignoreTargetFor[seed] ?? 40;
        for (const day of SERVICE_DAYS) {
          const { result, next } = runOneEvening(seed, type, day, history, state, ignoreTarget);
          history.push(result);
          allResults[type].push(result);
          state = next;
        }
        // Spara första kvällens förslag (kunnig, seed 100)
        if (type === 'kunnig' && seed === SEEDS[0] && !firstEveningForecast) {
          const s0 = startInFoodtruck(seed, SERVICE_DAYS[0]);
          const s1 = reducer(s0, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
          // 389F.9 — den sanna efterfrågan efter konkurrens (inte cap-taket).
          const demand = plannedPlayerDemand(s1);
          const proposal = buyFor(s1, 'kunnig', []);
          firstEveningForecast = { kunnig: Math.ceil(demand * 1.1), cap: Math.round(demand), proposal, ignoreTarget: ignoreTargetFor[SEEDS[0]] };
        }
      }
    }

    const summary = TYPES.map((t) => summarize(allResults[t], t));
    // Gäster per veckodag ur ignorerande (alla inkluderar samma plannedPlayerDemand).
    const guestsByWeekday = guestsPerWeekday(allResults['ignorerande']);

    const table = {
      asOf: new Date().toISOString(),
      note: 'ORDER 389E v3 — 4-veckors harness (§F kalibrering 16 december). 20 frön × 4 typer × servicedagar v1-v4.',
      seeds: SEEDS,
      serviceDays: SERVICE_DAYS,
      firstEveningForecast,
      guestsPerWeekday: guestsByWeekday,
      ignoreTargets: ignoreTargetFor,
      rows: summary
    };
    mkdirSync(OUT_DIR, { recursive: true });
    writeFileSync(resolve(OUT_DIR, 'harness-table.json'), JSON.stringify(table, null, 2));

    // Print till console för snabb inspektion.
    console.log('\n=== ORDER 389E v2 — harness ===');
    console.log('Gäster som vill äta per veckodag (plannedPlayerDemand = cap × playerChoiceShare):');
    for (const [day, v] of Object.entries(guestsByWeekday)) {
      console.log(`  ${day.padEnd(4)} min ${String((v as { min: number }).min).padStart(3)} · medel ${String((v as { avg: number }).avg).padStart(3)} · max ${String((v as { max: number }).max).padStart(3)} · n=${(v as { n: number }).n}`);
    }
    if (firstEveningForecast) {
      console.log(`\nFörsta kvällen (Kunnig, seed ${SEEDS[0]}):`);
      console.log(`  plannedPlayerDemand = ${firstEveningForecast.cap} gäster`);
      console.log(`  Kunnigs förslag = ${firstEveningForecast.kunnig} portioner, köp = ${firstEveningForecast.proposal.map((a) => a.pack).join(' + ')}`);
    }
    console.log('\nTabellen (per spelartyp):');
    for (const row of summary) {
      console.log(`${row.label.padEnd(13)} Få kvar ${row.lowPct.padStart(4)} · Slut ${row.outPct.padStart(4)} · svinn>10 ${row.wasteOver10Pct.padStart(4)} · ⌀svinn ${String(row.avgWastedPortions).padStart(5)} · ⌀walked ${String(row.avgWalkedCount).padStart(5)}`);
      console.log(`                rushBuy=${row.rushBuy.used}/${row.n} (${row.rushBuy.good} goda), tellQueue=${row.tellQueue.used} (${row.tellQueue.good} goda), halfPortion=${row.halfPortion.used} (${row.halfPortion.good} goda)`);
      console.log(`                Vecka: ${row.weekResults.map((w) => `v${w.week}=${w.sumSek}kr`).join(', ')} · totalt ${row.totalResultSek} kr`);
    }

    // Kunnig vs Ignorerande sida vid sida
    const kunnigRow = summary.find((r) => r.label === 'kunnig')!;
    const ignRow = summary.find((r) => r.label === 'ignorerande')!;
    const lift = ignRow.totalResultSek > 0 ? ((kunnigRow.totalResultSek - ignRow.totalResultSek) / Math.abs(ignRow.totalResultSek)) * 100 : 0;
    console.log(`\nKunnig vs Ignorerande: total ${kunnigRow.totalResultSek} vs ${ignRow.totalResultSek} kr — Kunnig är ${lift.toFixed(1)} % ${lift >= 0 ? 'högre' : 'lägre'}.`);

    // Grundregel: ignorerande ska ha mer Slut än kunnig; alltid-max ska ha mer svinn än kunnig.
    const kOut = allResults['kunnig'].filter((r) => r.soldOut).length;
    const iOut = allResults['ignorerande'].filter((r) => r.soldOut).length;
    const mxWasteHi = allResults['alltid-max'].filter((r) => r.wastedPortions > 10).length;
    const kWasteHi = allResults['kunnig'].filter((r) => r.wastedPortions > 10).length;
    // Ingen strategi bäst-i-allt — de två motpolerna ska skilja sig åt.
    expect(iOut).toBeGreaterThanOrEqual(kOut);
    expect(mxWasteHi).toBeGreaterThanOrEqual(kWasteHi);
  }, 600000);
});
