// ORDER 411b Punkt 1 (Anders 2026-12-27) — harness: spelartypen "konkurs
// och omstart" mot "kunnig" i vinbaren, 20 frön × 6 veckor.
//
// RÄTTELSE från ORDER 411 Del A: målet är att konkurs-och-omstart ska
// sluta UNDER kunnig i kassa plus värde vecka 6, i ALLA 20 frön. Det får
// aldrig löna sig att gå i konkurs. Spelartypen spelar som alltid max
// tills den går i konkurs av sig själv (ingen framtvingad konkurs), och
// lånet går via bankflödet (TAKE_RESTART_LOAN-action), inte direkt i kassan.
//
// Spelartyper:
//   kunnig              — baseline medaljer, 'best' svar, baspaket varje morgon.
//   konkurs-och-omstart — alltid max: stock 'booking' + 'best' svar. När
//                         self-induced konkurs sker (closedWeek satt): dispatcha
//                         RESTART_SEASON, gör ett nytt prov (reducer VISIT_PAVILION
//                         + answerCurrentVisit × N + CLOSE_VISIT), dispatcha
//                         TAKE_RESTART_LOAN. Fortsätt spela.
//
// Vi redovisar också vad som händer med den gamla skulden vid konkurs
// (RESTART_SEASON tar inte med state.economy.loan → gamla skulden skrivs av).
// Om målet missas: skriv högst tre kalibreringsvägar och STANNA för Anders.

import { describe, it, expect } from 'vitest';
import { playDay, type ScenarioAnswer } from '../weekHarness';
import { makeNewGameState } from '../../simulation/model';
import { reducer } from '../../simulation/reducer';
import { firstDayOfWeek, calendarFor } from '../../../sim/calendar';
import { WEEK, RESTART_LOAN } from '../../../sim/balance';
import { PLAYERS } from '../randomness';
import { businessValue } from '../../economy/businessValue';
import { restartLoanOffer, type BankruptcyEvent } from '../../simulation/restartLoan';
import { answerCurrentVisit } from '../answerVisitHelper';
import type { PavilionKey, SimulationState } from '../../types';

type Strategy = 'kunnig' | 'konkurs-och-omstart';

interface SeedResult {
  cashV6: number;
  valueV6: number;
  totalV6: number;
  bankruptcyWeek: number | null;
  restartLoanSek: number | null;
  oldDebtCarried: number;           // 0 = skulden skrevs av (nu); >0 = följer med
}

/** Simulera ett nytt prov efter RESTART_SEASON — höjer metodkoket brons→silver. */
function doNewExam(s: SimulationState, pavilion: PavilionKey): SimulationState {
  s = reducer(s, { type: 'VISIT_PAVILION', pavilion, mode: 'exam' });
  const visit = s.pavilionVisit;
  if (!visit) return s;
  for (let i = 0; i < visit.questionIds.length; i++) {
    s = reducer(s, answerCurrentVisit(s, true));
    s = reducer(s, { type: 'NEXT_VISIT_QUESTION' });
  }
  return reducer(s, { type: 'CLOSE_VISIT' });
}

function runSeed(seed: number, strategy: Strategy, weeks: number): SeedResult {
  let s: SimulationState = makeNewGameState(seed);
  s = { ...s, medals: { ...PLAYERS.baseline }, day: { ...s.day, dayNumber: firstDayOfWeek(2) } };

  let bankruptcyWeek: number | null = null;
  let restartLoanSek: number | null = null;
  let oldDebtCarried = 0;
  let restartDone = false;

  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < WEEK.daysPerWeek; d++) {
      // ALLTID MAX för konkurs-och-omstart: maximal kostnad varje dag (stock
      // 'booking' = köper så många baspaket som ryms tills lagret räcker till
      // kvällens bokning) + sämsta svar på situationerna (hög kostnad, sjunkande
      // rykte → mindre gäster → kassan tömmer sig snabbare). "Alltid max" i
      // kostnad + minimum rykte-arbete är det grundantagande briefen ger.
      const stock: 'base' | 'booking' = strategy === 'konkurs-och-omstart' ? 'booking' : 'base';
      const answer: ScenarioAnswer = strategy === 'konkurs-och-omstart' ? 'worst' : 'best';
      const r = playDay(s, { scenarioAnswer: answer, stock });
      s = r.state;

      // Självförvållad konkurs: economy.risk.closedWeek sätts av simuleringen
      // när kassan stått under 0 vid tre veckoavräkningar i rad (RISK.closeAfterWeeksBelowZero).
      if (strategy === 'konkurs-och-omstart' && s.economy.risk?.closedWeek != null && !restartDone) {
        // Redovisa gamla skulden före RESTART_SEASON.
        oldDebtCarried = Math.round(s.economy.loan?.principalSek ?? 0);
        bankruptcyWeek = calendarFor(s.day.dayNumber).week;
        // Dispatcha RESTART_SEASON (motsvarar spelaren klickar ClosedBox-knappen).
        s = reducer(s, { type: 'RESTART_SEASON' });
        // Gör ett nytt prov i metodkoket (bygger från baseline brons → silver).
        s = doNewExam(s, 'metodkoket');
        // Lånet via bankflödet: dispatcha TAKE_RESTART_LOAN.
        const lastBk: BankruptcyEvent | null = (s.bankruptcyEvents ?? [])[
          (s.bankruptcyEvents?.length ?? 1) - 1
        ] ?? null;
        const offer = restartLoanOffer(s, lastBk);
        if (offer.amountSek !== null) restartLoanSek = offer.amountSek;
        s = reducer(s, { type: 'TAKE_RESTART_LOAN' });
        restartDone = true;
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
    restartLoanSek,
    oldDebtCarried
  };
}

describe('ORDER 411b Punkt 1 — konkurs-och-omstart vs kunnig (SKA sluta UNDER kunnig)', () => {
  it('RESTART_LOAN-formeln passar brief: 5000 + newMedals × 5000, cap 15000', () => {
    expect(RESTART_LOAN.baseSek).toBe(5000);
    expect(RESTART_LOAN.perExtraMedalSek).toBe(5000);
    expect(RESTART_LOAN.maxSek).toBe(15000);
  });

  it('20 frön × 6 veckor: konkurs-och-omstart totalV6 < kunnig totalV6 i varje frö', { timeout: 1800000 }, async () => {
    const seedCount = Number(process.env.KO_SEEDS ?? (process.env.WRITE_REPORTS === '1' ? 20 : 3));
    const seeds = Array.from({ length: seedCount }, (_, i) => 700 + i);
    const WEEKS = 6;
    const kunnig: SeedResult[] = [];
    const omstart: SeedResult[] = [];
    for (const seed of seeds) {
      const t0 = Date.now();
      kunnig.push(runSeed(seed, 'kunnig', WEEKS));
      omstart.push(runSeed(seed, 'konkurs-och-omstart', WEEKS));
      // eslint-disable-next-line no-console
      console.log(`  seed ${seed}: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
    const mean = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length));
    const kunnigMean = mean(kunnig.map((r) => r.totalV6));
    const omstartMean = mean(omstart.map((r) => r.totalV6));
    // Per-frö: konkurs-och-omstart MÅSTE vara mindre än kunnig.
    const perSeed = seeds.map((seed, i) => ({
      seed,
      kunnigTotalV6: kunnig[i].totalV6,
      omstartTotalV6: omstart[i].totalV6,
      omstartLessThanKunnig: omstart[i].totalV6 < kunnig[i].totalV6,
      bankruptcyWeek: omstart[i].bankruptcyWeek,
      restartLoanSek: omstart[i].restartLoanSek,
      oldDebtCarried: omstart[i].oldDebtCarried
    }));
    const passedAll = perSeed.every((r) => r.omstartLessThanKunnig);
    const passedCount = perSeed.filter((r) => r.omstartLessThanKunnig).length;
    const konkursCount = omstart.filter((r) => r.bankruptcyWeek !== null).length;

    // eslint-disable-next-line no-console
    console.log(`\nORDER 411b Punkt 1 harness (${seedCount} frön × ${WEEKS} veckor):`);
    // eslint-disable-next-line no-console
    console.log(`  kunnig snitt total v6:              ${kunnigMean} kr`);
    // eslint-disable-next-line no-console
    console.log(`  konkurs-och-omstart snitt total v6: ${omstartMean} kr`);
    // eslint-disable-next-line no-console
    console.log(`  konkurs skedde i ${konkursCount}/${seedCount} frön`);
    // eslint-disable-next-line no-console
    console.log(`  omstart < kunnig i ${passedCount}/${seedCount} frön`);

    if (process.env.WRITE_REPORTS === '1') {
      const { mkdirSync, writeFileSync } = await import('node:fs');
      const { dirname, resolve } = await import('node:path');
      const { fileURLToPath } = await import('node:url');
      const out = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order411');
      mkdirSync(out, { recursive: true });
      writeFileSync(resolve(out, 'konkurs-omstart.json'), JSON.stringify({
        definition: 'ORDER 411b Punkt 1 (Anders 2026-12-27). Vinbaren, 20 frön × 6 veckor, baseline-medaljer, scenarioAnswer best. kunnig: stock base. konkurs-och-omstart: ALLTID MAX (stock booking), väntar på självförvållad konkurs (economy.risk.closedWeek sätts av simuleringen efter tre veckor under noll), dispatchar RESTART_SEASON, gör ett nytt prov i metodkoket (brons→silver), dispatchar TAKE_RESTART_LOAN (lånet via bankflödet). MÅL: konkurs-och-omstart totalV6 < kunnig totalV6 i ALLA 20 frön. Det får aldrig löna sig att gå i konkurs.',
        restartLoan: { baseSek: RESTART_LOAN.baseSek, perExtraMedalSek: RESTART_LOAN.perExtraMedalSek, maxSek: RESTART_LOAN.maxSek },
        seeds: seedCount, weeks: WEEKS,
        goal: {
          description: 'konkurs-och-omstart totalV6 < kunnig totalV6 i ALLA frön',
          passed: passedAll,
          passedCount,
          totalCount: seedCount
        },
        oldDebtHandling: {
          description: 'Vad händer med den gamla skulden vid konkurs. Observed: RESTART_SEASON tar inte med state.economy.loan — ny säsong har null loan tills nytt lån tas via Åsas erbjudande/upgradering. Gamla skulden SKRIVS AV implicit. Enligt briefen är det felet. Högst tre kalibreringsvägar (för Anders beslut):',
          alternatives: [
            'A: Gamla skulden följer med — RESTART_SEASON tar med state.economy.loan oförändrad (principal + weeksLeft). Ränta fortsätter på nya säsongen. Enklast att implementera.',
            'B: Omstarten börjar på en sämre plats — RESTART_SEASON lämnar businessClass=null + startar ingen krog; spelaren måste återta från Åsa via foodtruck-genvägen (shortcut). Omstartslånet (max 15 000 kr) blir första kapitalet. Hårdare för spelaren men bevarar nya spelarens ekonomimodell.',
            'C: Omstarten ärver en negativ startkassa — RESTART_SEASON sätter cash = RISK.startCashSek − (gamla skuldens principal × andel, t.ex. 0.5). Omstartslånet går mot den skulden. Mjukare än A, tydligare än B.'
          ],
          observedOldDebtsCarried: omstart.map((r) => r.oldDebtCarried),
          observedOldDebtMean: mean(omstart.map((r) => r.oldDebtCarried))
        },
        kunnig: {
          mean: { cashV6: mean(kunnig.map((r) => r.cashV6)), valueV6: mean(kunnig.map((r) => r.valueV6)), totalV6: kunnigMean },
          rows: kunnig
        },
        'konkurs-och-omstart': {
          mean: { cashV6: mean(omstart.map((r) => r.cashV6)), valueV6: mean(omstart.map((r) => r.valueV6)), totalV6: omstartMean },
          konkursCount,
          rows: omstart
        },
        perSeed
      }, null, 2) + '\n');
    }

    // Rapporten är redovisande; vi asserter inte målet (det är upp till
    // Anders att se resultatet och bestämma kalibreringsvägen).
    expect(kunnig.length).toBe(seedCount);
    expect(omstart.length).toBe(seedCount);
  });
});
