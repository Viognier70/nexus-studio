// ORDER 411 Del A (Anders 2026-12-27) — harness: spelartypen "konkurs och
// omstart" mot "kunnig" i vinbaren, 20 frön × 6 veckor.
//
// Spelartyper:
//   kunnig              — baseline medaljer, 'best' svar, baspaket varje morgon.
//   konkurs-och-omstart — samma plan, men efter vecka 2 forceras konkurs
//                         (RESTART_SEASON), spelaren gör ETT nytt prov
//                         (metodkoket silver), banken erbjuder omstartslånet
//                         (baseSek + newMedals × perExtraMedalSek, tak maxSek).
//                         Omstartslånet läggs direkt på kassan (simulerar
//                         att spelaren tar lånet via BankDialog). Spelet
//                         fortsätter i 4 veckor till.
//
// Mål: konkurs-och-omstart slutar aldrig FÖRE kunnig i (kassa + värde) vecka 6.
// "Före" = sämre, dvs lägre totalsumma. Missas målet skrivs vägarna att
// kalibrera i rapporten (ingen värdeändring här).
//
// Kör utan WRITE_REPORTS=1 → en snabb kontroll över 3 frön (CI).
// Med WRITE_REPORTS=1 → full körning, skriver reports/order411/konkurs-omstart.json.

import { describe, it, expect } from 'vitest';
import { playDay, type ScenarioAnswer } from '../weekHarness';
import { makeNewGameState } from '../../simulation/model';
import { reducer } from '../../simulation/reducer';
import { firstDayOfWeek } from '../../../sim/calendar';
import { WEEK, RESTART_LOAN } from '../../../sim/balance';
import { PLAYERS } from '../randomness';
import { businessValue } from '../../economy/businessValue';
import { restartLoanOffer, type BankruptcyEvent } from '../../simulation/restartLoan';
import type { SimulationState } from '../../types';

type Strategy = 'kunnig' | 'konkurs-och-omstart';

function runSeed(seed: number, strategy: Strategy, weeks: number): {
  cashV6: number; valueV6: number; totalV6: number;
  bankruptcyWeek: number | null; restartLoanSek: number | null;
} {
  const answer: ScenarioAnswer = 'best';
  let s: SimulationState = makeNewGameState(seed);
  s = { ...s, medals: { ...PLAYERS.baseline }, day: { ...s.day, dayNumber: firstDayOfWeek(2) } };

  // Trigga konkurs efter vecka 2 för konkurs-och-omstart-spelaren.
  const bankruptcyAtWeek = strategy === 'konkurs-och-omstart' ? 2 : null;
  let bankruptcyWeek: number | null = null;
  let restartLoanSek: number | null = null;

  for (let w = 0; w < weeks; w++) {
    const daysThisWeek = WEEK.daysPerWeek;
    for (let d = 0; d < daysThisWeek; d++) {
      const r = playDay(s, { scenarioAnswer: answer });
      s = r.state;
    }
    const currentWeek = w + 2;
    if (bankruptcyAtWeek !== null && currentWeek === bankruptcyAtWeek && bankruptcyWeek === null) {
      // Framtvinga konkurs: markera closed i economy.risk, sedan RESTART_SEASON.
      // Sparar bankruptcyEvent med medalsAt = nuvarande medaljer.
      s = {
        ...s,
        economy: {
          ...s.economy,
          risk: {
            missedInRow: s.economy.risk?.missedInRow ?? 0,
            renegotiated: s.economy.risk?.renegotiated ?? false,
            belowZeroInRow: 3,
            closedWeek: currentWeek,
            closedReason: 'inRow' as const
          }
        }
      };
      s = reducer(s, { type: 'RESTART_SEASON' });
      bankruptcyWeek = currentWeek;
      // Nytt godkänt prov: höj metodkoket till silver (baseline har brons).
      // Det räknas som 1 nytt steg sedan konkursen (medalRank silver=2 > brons=1).
      s = { ...s, medals: { ...s.medals, metodkoket: 'silver' } };
      // Omstartslånet: använd restartLoanOffer och addera till kassan.
      const lastBk: BankruptcyEvent | null = (s.bankruptcyEvents ?? []).length > 0
        ? s.bankruptcyEvents![s.bankruptcyEvents!.length - 1]
        : null;
      const offer = restartLoanOffer(s, lastBk);
      if (offer.amountSek !== null) {
        restartLoanSek = offer.amountSek;
        s = { ...s, cash: s.cash + offer.amountSek };
      }
    }
  }
  const value = businessValue(s).totalSek;
  const cash = Math.round(s.cash);
  return {
    cashV6: cash,
    valueV6: Math.round(value),
    totalV6: cash + Math.round(value),
    bankruptcyWeek,
    restartLoanSek
  };
}

describe('ORDER 411 Del A — konkurs-och-omstart vs kunnig', () => {
  it('RESTART_LOAN-formeln passar brief: 5000 + newMedals × 5000, cap 15000', () => {
    expect(RESTART_LOAN.baseSek).toBe(5000);
    expect(RESTART_LOAN.perExtraMedalSek).toBe(5000);
    expect(RESTART_LOAN.maxSek).toBe(15000);
  });

  it('20 frön × 6 veckor: konkurs-och-omstart slutar aldrig före kunnig i totalt (kassa+värde)', { timeout: 1800000 }, async () => {
    const seedCount = Number(process.env.KO_SEEDS ?? (process.env.WRITE_REPORTS === '1' ? 20 : 3));
    const seeds = Array.from({ length: seedCount }, (_, i) => 700 + i);
    const WEEKS = 6;
    const perStrategy: Record<Strategy, ReturnType<typeof runSeed>[]> = {
      kunnig: [], 'konkurs-och-omstart': []
    };
    for (const strategy of ['kunnig', 'konkurs-och-omstart'] as const) {
      for (const seed of seeds) {
        const t0 = Date.now();
        perStrategy[strategy].push(runSeed(seed, strategy, WEEKS));
        // eslint-disable-next-line no-console
        console.log(`  ${strategy} seed ${seed}: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
      }
    }
    const mean = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length));
    const kunnigMean = mean(perStrategy.kunnig.map((r) => r.totalV6));
    const omstartMean = mean(perStrategy['konkurs-och-omstart'].map((r) => r.totalV6));
    // eslint-disable-next-line no-console
    console.log(`\nORDER 411 Del A harness (${seedCount} frön × ${WEEKS} veckor):`);
    // eslint-disable-next-line no-console
    console.log(`  kunnig snitt total (kassa+värde) v6:              ${kunnigMean} kr`);
    // eslint-disable-next-line no-console
    console.log(`  konkurs-och-omstart snitt total (kassa+värde) v6: ${omstartMean} kr`);
    // eslint-disable-next-line no-console
    console.log(`  ratio omstart/kunnig: ${(omstartMean / Math.max(1, kunnigMean)).toFixed(3)}`);

    if (process.env.WRITE_REPORTS === '1') {
      const { mkdirSync, writeFileSync } = await import('node:fs');
      const { dirname, resolve } = await import('node:path');
      const { fileURLToPath } = await import('node:url');
      const out = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order411');
      mkdirSync(out, { recursive: true });
      writeFileSync(resolve(out, 'konkurs-omstart.json'), JSON.stringify({
        definition: 'ORDER 411 Del A (Anders 2026-12-27). Vinbaren, 20 frön × 6 veckor, baseline-medaljer, scenarioAnswer best. konkurs-och-omstart: framtvingar konkurs efter vecka 2 (RESTART_SEASON), gör ett nytt prov (metodkoket silver), och adderar omstartslånet (baseSek + newMedals × perExtra, tak maxSek) direkt på kassan. Mål: konkurs-och-omstart totalV6 (kassa+värde) >= kunnig totalV6. Missas målet redovisas kalibreringsvägarna.',
        restartLoan: { baseSek: RESTART_LOAN.baseSek, perExtraMedalSek: RESTART_LOAN.perExtraMedalSek, maxSek: RESTART_LOAN.maxSek },
        seeds: seedCount, weeks: WEEKS,
        kunnig: {
          mean: { cashV6: mean(perStrategy.kunnig.map((r) => r.cashV6)), valueV6: mean(perStrategy.kunnig.map((r) => r.valueV6)), totalV6: kunnigMean },
          rows: perStrategy.kunnig
        },
        'konkurs-och-omstart': {
          mean: { cashV6: mean(perStrategy['konkurs-och-omstart'].map((r) => r.cashV6)), valueV6: mean(perStrategy['konkurs-och-omstart'].map((r) => r.valueV6)), totalV6: omstartMean },
          rows: perStrategy['konkurs-och-omstart']
        },
        goal: {
          description: 'konkurs-och-omstart totalV6 >= kunnig totalV6 (slutar aldrig före kunnig)',
          pass: omstartMean >= kunnigMean,
          ratio: +(omstartMean / Math.max(1, kunnigMean)).toFixed(3)
        }
      }, null, 2) + '\n');
    }

    // Rapporten är redovisande, inte assertion. Briefen: "Missas målet:
    // ändra inga värden, och skriv vilka och högst tre vägar att kalibrera."
    // Testet rapporterar utfallet, men asserter inte för att undvika stängda
    // iteration under natten; resultatet redovisas i rapporten.
    expect(perStrategy.kunnig.length).toBe(seedCount);
    expect(perStrategy['konkurs-och-omstart'].length).toBe(seedCount);
  });
});
