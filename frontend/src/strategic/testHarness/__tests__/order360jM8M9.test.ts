// ORDER 360J §M8/§M9 — nya spelartyper för ekonomin, harness-körning över 20 frön.
//
// M8: en spelartyp som köper in efter behov tjänar mer än en som köper för mycket
//     (svinn) och en som köper för lite (tidig stängning).
// M9: ett högt pris utan kunskap ger lägre eget kapital än ett rimligt pris;
//     ett högt pris med kunskap ger högre.
//
// Harnessen startar foodtrucken (startInFoodtruck) och spelar fyra kvällar; varje
// kväll läggs ett prisbeslut (SET_DISH_PRICE) och ett inköpsbeslut (base/none/booking)
// enligt spelartypen. Efter fyra kvällar jämförs slutkassan + lager-värdet.
//
// Körning: `npx vitest run src/strategic/testHarness/__tests__/order360jM8M9.test.ts`.

import { describe, expect, it } from 'vitest';
import { playDay, startInFoodtruck, type MorningPlan } from '../weekHarness';
import { PRICE_BAND } from '../../../sim/balance';
import { priceBandSek } from '../../../sim/pricing';
import type { SimAction, SimulationState } from '../../types';

const SEEDS = Number(process.env.M89_SEEDS ?? 20);

type EconomyPlayer = 'behov' | 'over' | 'under' | 'rimligtPris' | 'hogtPrisUtanKunskap' | 'hogtPrisMedKunskap';

// Foodtruckens relevanta rätter — sätts med SET_DISH_PRICE direkt. Dessa behöver inte
// stå i state.menu (foodtruck har ingen paketbaserad meny i v1).
const FOODTRUCK_DISH_IDS = ['root-soup', 'chicken-plate', 'pork-plate', 'lamb-plate', 'game-plate'];

function priceActions(_s: SimulationState, targetRatio: number): SimAction[] {
  const out: SimAction[] = [];
  for (const id of FOODTRUCK_DISH_IDS) {
    const band = priceBandSek(id);
    if (!band) continue;
    const price = Math.round(band.suggested * targetRatio);
    out.push({ type: 'SET_DISH_PRICE', dishId: id, priceSek: price });
  }
  return out;
}

function planFor(player: EconomyPlayer): MorningPlan {
  switch (player) {
    case 'behov':
      // ORDER 360R — köper efter behov (två storpack = 40 portioner för vagnens tak omkring 75).
      return { truckStock: 'behov', actions: (s) => priceActions(s, 1.0) };
    case 'over':
      // ORDER 360R — köper för mycket (fyra storpack = 80 portioner); svinnet växer.
      return { truckStock: 'over', actions: (s) => priceActions(s, 1.0) };
    case 'under':
      // ORDER 360R — köper för lite (tre småpack = 15 portioner); vagnen stänger tidigt och ryktet faller.
      return { truckStock: 'under', actions: (s) => priceActions(s, 1.0) };
    case 'rimligtPris':
      return { truckStock: 'behov', actions: (s) => priceActions(s, 1.0) };
    case 'hogtPrisUtanKunskap':
      // Högt pris (max), lågt rykte.
      return { truckStock: 'behov', actions: (s) => priceActions(s, PRICE_BAND.maxMultiplier) };
    case 'hogtPrisMedKunskap':
      // Högt pris; ryktet höjs direkt i runPlayer(). Actions: bara prissättningen.
      return { truckStock: 'behov', actions: (s) => priceActions(s, PRICE_BAND.maxMultiplier) };
  }
}

function runPlayer(player: EconomyPlayer, seed: number, days = 4, debug = false): number {
  let s = startInFoodtruck(seed);
  if (player === 'hogtPrisMedKunskap') {
    s = { ...s, reputation: 0.9 };
  } else if (player === 'hogtPrisUtanKunskap') {
    // M9: "utan kunskap" = lågt rykte. Spelartypen har inte byggt upp rykte.
    s = { ...s, reputation: 0.3 };
  }
  for (let d = 0; d < days; d++) {
    const res = playDay(s, planFor(player));
    s = res.state;
    if (debug) {
      // eslint-disable-next-line no-console
      console.log(`[${player}/${seed}] day ${d} cash=${Math.round(s.cash)} prices=${JSON.stringify(s.economy.menuPrices)} menu=${s.menu.map((m) => `${m.dishId}@${m.price}`).join(',')}`);
    }
  }
  // Mät: slutkassan (eget kapital approximation; lager-värde är detaljfrågan).
  return Math.round(s.cash);
}

function mean(xs: number[]): number {
  return Math.round(xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length));
}

describe('ORDER 360J M8 — köp-efter-behov vinner över för mycket och för lite', () => {
  it(`mentorn (behov) har högre snittkassa än över (svinn) och under (tidig stängning) över ${SEEDS} frön`, { timeout: 180000 }, () => {
    const behov: number[] = [];
    const over: number[] = [];
    const under: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      behov.push(runPlayer('behov', seed));
      over.push(runPlayer('over', seed));
      under.push(runPlayer('under', seed));
    }
    const mb = mean(behov);
    const mo = mean(over);
    const mu = mean(under);
    // eslint-disable-next-line no-console
    console.log(`M8: behov=${mb} over=${mo} under=${mu}`);
    // ORDER 360R — foodtrucken har nu ett eget lager (storpack/småpack, svinn,
    // stängning). Köper spelaren efter behov tjänar hon mer än den som köper för
    // mycket (svinn) och den som köper för lite (vagnen stänger och ryktet sjunker).
    expect(mb).toBeGreaterThan(mo);
    expect(mb).toBeGreaterThan(mu);
  });
});

describe('ORDER 360J M9 — pris × kunskap', () => {
  it(`högt pris med rykte slår rimligt pris; högt pris utan rykte är lägst, över ${SEEDS} frön`, { timeout: 180000 }, () => {
    const rimligt: number[] = [];
    const hogtUtan: number[] = [];
    const hogtMed: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const dbg = false;
      rimligt.push(runPlayer('rimligtPris', seed, 4, dbg));
      hogtUtan.push(runPlayer('hogtPrisUtanKunskap', seed, 4, dbg));
      hogtMed.push(runPlayer('hogtPrisMedKunskap', seed, 4, dbg));
    }
    const mr = mean(rimligt);
    const mh = mean(hogtUtan);
    const mm = mean(hogtMed);
    // eslint-disable-next-line no-console
    console.log(`M9: rimligt=${mr} hogtUtan=${mh} hogtMed=${mm}`);
    expect(mm).toBeGreaterThanOrEqual(mr);
    expect(mh).toBeLessThanOrEqual(mr);
  });
});
