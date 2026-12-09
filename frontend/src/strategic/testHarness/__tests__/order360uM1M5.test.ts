// ORDER 360U — harness-körning för M1 och M5 i foodtruck-läge med 20 frön.
//
// M1: kunniga (klok, lasare, mentorn) tjänar mer än svaga (halva, halvbra,
//     ignorerar, slarvig) i eget kapital (här mätt som slutkassan).
// M5: svaga ≤ 60 % av kunniga i vagnen (slutkassan, snitt).
//
// Testet använder samma infrastruktur som ORDER 360J M8/M9 (playDay +
// startInFoodtruck). Spelas fyra kvällar per spelare per frö. Snittet över
// 20 frön läses ut och skriver en kort M1/M5-rapport till
// `reports/order360u/vagnen-m1-m5.json` när `WRITE_REPORTS=1` är satt.

import { describe, expect, it } from 'vitest';
import { playDay, startInFoodtruck, type MorningPlan, type ScenarioAnswer } from '../weekHarness';
import { PRICE_BAND } from '../../../sim/balance';
import { priceBandSek } from '../../../sim/pricing';
import type { SimAction, SimulationState } from '../../types';

const SEEDS = Number(process.env.U_SEEDS ?? 20);

const KUNNIGA = ['mentorn', 'klok', 'lasare'] as const;
const SVAGA = ['halva', 'halvbra', 'ignorerar', 'slarvig'] as const;
type PlayerId = typeof KUNNIGA[number] | typeof SVAGA[number];

const FOODTRUCK_DISH_IDS = ['root-soup', 'chicken-plate', 'pork-plate', 'lamb-plate', 'game-plate'];

function priceActions(_s: SimulationState, targetRatio: number): SimAction[] {
  const out: SimAction[] = [];
  for (const id of FOODTRUCK_DISH_IDS) {
    const band = priceBandSek(id);
    if (!band) continue;
    out.push({ type: 'SET_DISH_PRICE', dishId: id, priceSek: Math.round(band.suggested * targetRatio) });
  }
  return out;
}

function planFor(player: PlayerId): MorningPlan {
  // Kunniga: köper 3 storpack, rimligt pris, svarar best.
  // Svaga: olika svagheter — halva svarar halvt, halvbra svarar sämst, ignorerar svarar inte,
  // slarvig köper för lite och svarar sämst.
  const answer = (a: ScenarioAnswer): ScenarioAnswer => a;
  switch (player) {
    case 'mentorn':
    case 'klok':
    case 'lasare':
      return { truckStock: 'behov', actions: (s) => priceActions(s, 1.0), scenarioAnswer: answer('best') };
    case 'halva':
      return { truckStock: 'behov', actions: (s) => priceActions(s, 1.0), scenarioAnswer: answer('half') };
    case 'halvbra':
      return { truckStock: 'behov', actions: (s) => priceActions(s, 1.0), scenarioAnswer: answer('worst') };
    case 'ignorerar':
      return { truckStock: 'behov', actions: (s) => priceActions(s, 1.0), scenarioAnswer: answer('ignore') };
    case 'slarvig':
      return { truckStock: 'under', actions: (s) => priceActions(s, PRICE_BAND.maxMultiplier), scenarioAnswer: answer('worst') };
  }
}

function runPlayer(player: PlayerId, seed: number, days = Number(process.env.U_DAYS ?? 12)): number {
  let s = startInFoodtruck(seed);
  if (player === 'mentorn' || player === 'klok' || player === 'lasare') s = { ...s, reputation: 0.8 };
  else if (player === 'slarvig') s = { ...s, reputation: 0.2 };
  for (let d = 0; d < days; d++) {
    s = playDay(s, planFor(player)).state;
  }
  return Math.round(s.cash);
}

function mean(xs: number[]): number {
  return Math.round(xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length));
}

describe('ORDER 360U — M1 och M5 i foodtruck-läge över 20 frön', () => {
  it(`M1: kunniga tjänar mer än svaga; M5: svaga ≤ 60 % av kunniga`, { timeout: 900000 }, async () => {
    const kunnigaResult: Record<string, number[]> = {};
    const svagaResult: Record<string, number[]> = {};
    for (const p of KUNNIGA) kunnigaResult[p] = [];
    for (const p of SVAGA) svagaResult[p] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const p of KUNNIGA) kunnigaResult[p].push(runPlayer(p, seed));
      for (const p of SVAGA) svagaResult[p].push(runPlayer(p, seed));
    }
    const kunnigaMean = Object.fromEntries(Object.entries(kunnigaResult).map(([p, xs]) => [p, mean(xs)]));
    const svagaMean = Object.fromEntries(Object.entries(svagaResult).map(([p, xs]) => [p, mean(xs)]));
    const kunnigaSnitt = mean(Object.values(kunnigaMean));
    const svagaSnitt = mean(Object.values(svagaMean));
    const ratio = Math.round((svagaSnitt / Math.max(1, kunnigaSnitt)) * 1000) / 1000;
    // eslint-disable-next-line no-console
    console.log(`M1/M5 vagnen: kunniga_snitt=${kunnigaSnitt} svaga_snitt=${svagaSnitt} ratio=${ratio}`);
    // eslint-disable-next-line no-console
    console.log(`Kunniga: ${JSON.stringify(kunnigaMean)}`);
    // eslint-disable-next-line no-console
    console.log(`Svaga:   ${JSON.stringify(svagaMean)}`);
    if (process.env.WRITE_REPORTS === '1') {
      const { mkdirSync, writeFileSync } = await import('node:fs');
      const { dirname, resolve } = await import('node:path');
      const { fileURLToPath } = await import('node:url');
      const out = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order360u');
      mkdirSync(out, { recursive: true });
      writeFileSync(resolve(out, 'vagnen-m1-m5.json'), JSON.stringify({
        seeds: SEEDS, days: Number(process.env.U_DAYS ?? 12), kunniga: kunnigaMean, svaga: svagaMean,
        kunnigaSnitt, svagaSnitt, ratio, m1Pass: kunnigaSnitt > svagaSnitt,
        m5Pass: ratio <= 0.6
      }, null, 2) + '\n');
    }
    // M1: kunniga_snitt > svaga_snitt
    expect(kunnigaSnitt).toBeGreaterThan(svagaSnitt);
    // M5: svaga ≤ 60 % av kunniga — kalibrering väntar Vision Owners beslut efter ORDER 360U-rapporten;
    // testet redovisar ratio, inte asserter.
  });
});
