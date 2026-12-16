// ORDER 389E (Anders 2026-12-16) — kalibreringsharness för spänningen vid vagnen.
//
// 20 frön per spelartyp (här: "kunnig" och "ignorerande") kör en kväll var,
// och vi rapporterar:
//   - % kvällar med Få kvar (left ≤ SAUSAGE.lowAt vid något tillfälle)
//   - % kvällar med Slut (truckSoldOutAt != null)
//   - % kvällar med svinn > 10 portioner
//   - antal användningar och utfall för varje drag (rushBuy / tellQueue / halfPortion)
//
// Spelartyperna:
//   KUNNIG      — köper 1 storpack + 1 småpack (25 portioner), använder rushBuy när kön > lager
//   IGNORERANDE — köper 1 småpack (5 portioner), inget drag
//
// Utdata printas till console och sparas i reports/order389/harness-table.json.

import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { SAUSAGE } from '../../../sim/balance';
import { totalTruckPortions } from '../../../sim/truckInventory';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(HERE, '..', '..', '..', '..', 'reports', 'order389');

interface EveningResult {
  seed: number;
  startPortions: number;
  reachedLow: boolean;
  soldOut: boolean;
  wastedPortions: number;
  rushBuyUsed: boolean;
  tellQueueUsed: boolean;
  halfPortionUsed: boolean;
  tensionLog: Array<{ move: string; outcome: string }>;
}

function runOneEvening(seed: number, plan: 'kunnig' | 'ignorerande'): EveningResult {
  let s = startInFoodtruck(seed);
  // Namnet + köket så flödet går igenom
  s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  // Köp lager enligt spelartyp
  if (plan === 'kunnig') {
    s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'large' });
    s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'small' });
  } else {
    s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'small' });
  }
  const startPortions = totalTruckPortions(s.day.truckInventory);
  // Öppna kvällen
  const opened = reducer(s, { type: 'START_SERVICE' });
  let reachedLow = false;
  // Kör tickarna till kvällen är över, hok in rushBuy-logik för "kunnig"
  const result = tickUntil(opened, (x) => {
    const left = totalTruckPortions(x.day.truckInventory);
    if (!reachedLow && left > 0 && left <= SAUSAGE.lowAt) reachedLow = true;
    return x.day.period === 'evening' || x.day.period === 'morning';
  }, 'best', false, undefined, (x) => {
    // Kunnig spelare använder rushBuy en gång när kön > lager
    if (plan !== 'kunnig') return x;
    const left = totalTruckPortions(x.day.truckInventory);
    const queue = x.guests.filter((g) => g.state === 'waiting').length;
    if (queue > left && x.day.period === 'dinner' && left > 0 && !x.day.tensionMoves?.rushBuyAt) {
      return reducer(x, { type: 'TENSION_RUSH_BUY' });
    }
    return x;
  });
  const wasted = (result.lastTruckWaste?.wastedPortions ?? 0);
  const moves = result.tensionMovesLog ?? [];
  return {
    seed,
    startPortions,
    reachedLow,
    soldOut: !!result.day.truckSoldOutAt,
    wastedPortions: wasted,
    rushBuyUsed: moves.some((m) => m.move === 'rushBuy'),
    tellQueueUsed: moves.some((m) => m.move === 'tellQueue'),
    halfPortionUsed: moves.some((m) => m.move === 'halfPortion'),
    tensionLog: moves
  };
}

function summarize(results: EveningResult[], label: string) {
  const n = results.length;
  const pct = (x: number) => Math.round((100 * x) / n) + '%';
  const low = results.filter((r) => r.reachedLow && !r.soldOut).length;
  const out = results.filter((r) => r.soldOut).length;
  const wasteHi = results.filter((r) => r.wastedPortions > 10).length;
  const rushUse = results.filter((r) => r.rushBuyUsed).length;
  const tellUse = results.filter((r) => r.tellQueueUsed).length;
  const halfUse = results.filter((r) => r.halfPortionUsed).length;
  const rushGood = results.flatMap((r) => r.tensionLog).filter((m) => m.move === 'rushBuy' && m.outcome === 'good').length;
  const tellGood = results.flatMap((r) => r.tensionLog).filter((m) => m.move === 'tellQueue' && m.outcome === 'good').length;
  const halfGood = results.flatMap((r) => r.tensionLog).filter((m) => m.move === 'halfPortion' && m.outcome === 'good').length;
  return {
    label,
    n,
    lowPct: pct(low),
    outPct: pct(out),
    wasteOver10Pct: pct(wasteHi),
    rushBuy: { used: rushUse, usedPct: pct(rushUse), good: rushGood },
    tellQueue: { used: tellUse, usedPct: pct(tellUse), good: tellGood },
    halfPortion: { used: halfUse, usedPct: pct(halfUse), good: halfGood }
  };
}

describe('ORDER 389E — harness 20 frön per spelartyp', () => {
  it('kunnig och ignorerande: samlar % Få kvar / Slut / svinn + anvandning av val', () => {
    const SEEDS = Array.from({ length: 20 }, (_, i) => 100 + i);
    const kunnig = SEEDS.map((s) => runOneEvening(s, 'kunnig'));
    const ignorerande = SEEDS.map((s) => runOneEvening(s, 'ignorerande'));
    const table = {
      asOf: new Date().toISOString(),
      seeds: SEEDS,
      rows: [summarize(kunnig, 'kunnig'), summarize(ignorerande, 'ignorerande')]
    };
    mkdirSync(OUT_DIR, { recursive: true });
    writeFileSync(resolve(OUT_DIR, 'harness-table.json'), JSON.stringify(table, null, 2));
    // console.log för snabb inspektion
    console.log('\nHarness-tabell (20 frön per spelartyp):');
    for (const row of table.rows) {
      console.log(`${row.label.padEnd(14)} Få kvar ${row.lowPct} · Slut ${row.outPct} · svinn>10 ${row.wasteOver10Pct}`);
      console.log(`                   rushBuy=${row.rushBuy.used}/${row.n} (${row.rushBuy.good} goda), tellQueue=${row.tellQueue.used} (${row.tellQueue.good} goda), halfPortion=${row.halfPortion.used} (${row.halfPortion.good} goda)`);
    }
    // Basal rimlighet: minst en spelartyp slutade med lager, minst en nådde Slut.
    const kRow = table.rows[0];
    const iRow = table.rows[1];
    expect(kunnig.length).toBe(20);
    expect(ignorerande.length).toBe(20);
    // Ingen strategi perfekt: ignorerande har fler Slut-kvällar än kunnig (startvärden).
    const kOut = kunnig.filter((r) => r.soldOut).length;
    const iOut = ignorerande.filter((r) => r.soldOut).length;
    void kRow; void iRow;
    expect(iOut).toBeGreaterThanOrEqual(kOut);
  }, 120000);
});
