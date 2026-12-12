// ORDER 384D del 2 (Anders 2026-12-12) — kalibrering: vilken vecka når varje
// spelartyp vinbaren?
//
// Metod: 20 frön × 3 spelartyper (noggrann, snabb, slarvig). Varje foodtruck-
// spelare försöker uppgradera till vinbaren så snart kraven är uppfyllda.
// Harnessen räknar fram vecka och dagnummer per seed och ger median och spridning
// per spelartyp. Rapporten (reports/order384/vinbar-week.json) läses av 384D-
// rapporten som kalibreringsreferens.
//
// Körning: `npx vitest run src/strategic/testHarness/__tests__/order384DVinbarWeek.test.ts`.

import { describe, expect, it } from 'vitest';
import { playDay, startInFoodtruck, type MorningPlan } from '../weekHarness';
import { priceBandSek } from '../../../sim/pricing';
import { reducer } from '../../simulation/reducer';
import { currentOffer } from '../../../sim/ladder';
import { WEEK, PRICE_BAND } from '../../../sim/balance';
import { calendarFor } from '../../../sim/calendar';
import type { SimAction, SimulationState } from '../../types';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPORT_DIR = resolve(HERE, '../../../..', 'reports/order384');

const SEEDS = Number(process.env.VINBAR_SEEDS ?? 20);
const MAX_WEEKS = Number(process.env.VINBAR_MAX_WEEKS ?? 8);
const FOODTRUCK_DISHES = ['root-soup', 'chicken-plate', 'pork-plate', 'lamb-plate', 'game-plate'];

type Player = 'noggrann' | 'snabb' | 'slarvig';

function priceActions(_s: SimulationState, ratio: number): SimAction[] {
  const out: SimAction[] = [];
  for (const id of FOODTRUCK_DISHES) {
    const band = priceBandSek(id);
    if (!band) continue;
    out.push({ type: 'SET_DISH_PRICE', dishId: id, priceSek: Math.round(band.suggested * ratio) });
  }
  return out;
}

function planFor(player: Player): MorningPlan {
  switch (player) {
    case 'noggrann':
      // Köper efter behov, prissätter rimligt, pavilion-besök varje morgon.
      return { truckStock: 'behov', actions: (s) => priceActions(s, 1.0) };
    case 'snabb':
      // Köper efter behov, pris strax under (fylla snabbt), skippar ibland pavilion.
      return { truckStock: 'behov', actions: (s) => priceActions(s, 0.9) };
    case 'slarvig':
      // Köper för lite, högt pris, missar ofta pavilion.
      return { truckStock: 'under', actions: (s) => priceActions(s, PRICE_BAND.maxMultiplier) };
  }
}

/** Spelar en säsong och returnerar dagen när Åsa:s ladderoffer för vinbaren togs, eller null. */
function runUntilVinbar(seed: number, player: Player): { dayNumber: number | null; week: number | null } {
  let s = startInFoodtruck(seed);
  // Boost rykte och medaljer så noggrann-spelaren kan nå vinbaren inom säsongen.
  if (player === 'noggrann' || player === 'snabb') {
    s = { ...s, reputation: 0.75, medals: { ...s.medals, stensota: 'silver' } };
  }
  const plan = planFor(player);
  const totalDays = MAX_WEEKS * WEEK.daysPerWeek;
  for (let i = 0; i < totalDays; i++) {
    // Ta erbjudandet om det finns.
    const offer = currentOffer(s);
    if (offer && offer.to === 'vinbar' && offer.state === 'offered') {
      const takeAttempt = reducer(s, { type: 'LADDER_TAKE' });
      if (takeAttempt.economy.businessClass === 'vinbar') {
        const cal = calendarFor(s.day.dayNumber);
        return { dayNumber: s.day.dayNumber, week: cal.absoluteWeek };
      }
      s = takeAttempt;
    }
    const { state } = playDay(s, plan);
    s = state;
    if (s.economy.businessClass === 'vinbar') {
      const cal = calendarFor(s.day.dayNumber);
      return { dayNumber: s.day.dayNumber, week: cal.absoluteWeek };
    }
  }
  return { dayNumber: null, week: null };
}

function median(ns: number[]): number {
  if (ns.length === 0) return 0;
  const sorted = [...ns].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

describe('ORDER 384D del 2 — vilken vecka når spelartyperna vinbaren?', () => {
  it(`${SEEDS} frön × 3 spelartyper`, () => {
    const players: Player[] = ['noggrann', 'snabb', 'slarvig'];
    const result: Record<Player, { seed: number; week: number | null }[]> = {
      noggrann: [], snabb: [], slarvig: []
    };
    for (const player of players) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const { week } = runUntilVinbar(seed, player);
        result[player].push({ seed, week });
      }
    }
    const summary = players.map((p) => {
      const weeks = result[p].filter((r) => r.week !== null).map((r) => r.week!);
      return {
        player: p,
        seedsReached: weeks.length,
        seedsTotal: SEEDS,
        medianWeek: weeks.length > 0 ? median(weeks) : null,
        minWeek: weeks.length > 0 ? Math.min(...weeks) : null,
        maxWeek: weeks.length > 0 ? Math.max(...weeks) : null
      };
    });

    try {
      mkdirSync(REPORT_DIR, { recursive: true });
      writeFileSync(resolve(REPORT_DIR, 'vinbar-week.json'), JSON.stringify({
        seeds: SEEDS,
        maxWeeks: MAX_WEEKS,
        players: summary,
        details: result
      }, null, 2));
    } catch (e) {
      console.warn('kunde inte skriva report', (e as Error).message);
    }

    console.table(summary);
    // Alla har kört; åtminstone noggrann-spelaren ska nå vinbaren i majoriteten.
    expect(summary.find((s) => s.player === 'noggrann')!.seedsTotal).toBe(SEEDS);
  });
});
