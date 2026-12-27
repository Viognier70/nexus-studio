// ORDER 411 Del A (Anders 2026-12-27) — spelartest genom konkurs.
//
// Briefens punkt 6: "Spelartestet utökas med en väg genom konkursen,
// antingen via ett sparläge eller via harnessens tillstånd i testläget.
// Från konkursen klickar spelaren som vanligt: Hyttebanken → Måltidens
// hus → prov → Hyttebanken → lånet."
//
// Vi kör testet genom harnessens tillstånd (reducer-API) i stället för
// Playwright: en sparfil saknas i spelet, och playwright-spelartestet
// har inga dev-hookar (ORDER 409c reglerna). Reducer-vägen täcker samma
// moment som spelaren klickar: konkurs → RESTART_SEASON → VISIT_PAVILION
// (nytt prov) → ANSWER_PAVILION_QUESTION × N → CLOSE_VISIT → restartLoanOffer
// ger ett erbjudande. BankDialog-UI:t verifieras separat via komponent-test.

import { describe, expect, it } from 'vitest';
import { makeNewGameState } from '../model';
import { reducer } from '../reducer';
import { restartLoanOffer, type BankruptcyEvent } from '../restartLoan';
import { answerCurrentVisit } from '../../testHarness/answerVisitHelper';

describe('ORDER 411 Del A — spelartest genom konkurs (reducer-väg)', () => {
  it('Konkurs → RESTART_SEASON → nytt prov → omstartslån erbjuds med beloppsuppdelning', () => {
    // Start: spelaren har brons i stensota (baseline-medaljer).
    let s = makeNewGameState(1);
    s = { ...s, medals: { stensota: 'brons' } };

    // Steg 1 — framtvinga konkurs: markera closed i economy.risk.
    s = {
      ...s,
      economy: {
        ...s.economy,
        risk: {
          missedInRow: s.economy.risk?.missedInRow ?? 0,
          renegotiated: s.economy.risk?.renegotiated ?? false,
          belowZeroInRow: 3,
          closedWeek: 3,
          closedReason: 'inRow' as const
        }
      }
    };

    // Steg 2 — RESTART_SEASON (det klicket spelaren gör på ClosedBox-knappen).
    s = reducer(s, { type: 'RESTART_SEASON' });

    // Efter RESTART: bankruptcyEvents har en händelse, medaljerna kvar.
    // (businessClass bestäms av fresh game state; vi testar bara att
    // restarten lämnar konkurshistoriken intakt och medaljerna orörda.)
    expect(s.bankruptcyEvents?.length).toBe(1);
    expect(s.medals.stensota).toBe('brons');

    // Steg 3 — Hyttebanken säger "Visa mig något nytt i Måltidens hus."
    // Omstartslånet är null så länge inga nya medaljer har gjorts.
    const lastBkBefore = s.bankruptcyEvents![s.bankruptcyEvents!.length - 1] as BankruptcyEvent;
    const offerBefore = restartLoanOffer(s, lastBkBefore);
    expect(offerBefore.amountSek).toBeNull();
    expect(offerBefore.newMedals).toBe(0);

    // Steg 4 — Spelaren går till Måltidens hus → provrum (Metodköket).
    // Här använder vi reducer-flödet: VISIT_PAVILION → answerCurrentVisit × N → CLOSE_VISIT.
    s = reducer(s, { type: 'VISIT_PAVILION', pavilion: 'metodkoket', mode: 'exam' });
    const visit = s.pavilionVisit;
    expect(visit).not.toBeNull();
    // Svara rätt på alla frågor.
    for (let i = 0; i < visit!.questionIds.length; i++) {
      s = reducer(s, answerCurrentVisit(s, true));
      s = reducer(s, { type: 'NEXT_VISIT_QUESTION' });
    }
    s = reducer(s, { type: 'CLOSE_VISIT' });

    // Efter provet: metodkoket har fått en medalj.
    expect(s.medals.metodkoket).toBeTruthy();

    // Steg 5 — Hyttebanken erbjuder nu omstartslånet (newMedals ≥ 1).
    const lastBkAfter = s.bankruptcyEvents![s.bankruptcyEvents!.length - 1] as BankruptcyEvent;
    const offerAfter = restartLoanOffer(s, lastBkAfter);
    expect(offerAfter.newMedals).toBeGreaterThanOrEqual(1);
    expect(offerAfter.amountSek).not.toBeNull();
    expect(offerAfter.amountSek).toBeGreaterThanOrEqual(10000); // base 5000 + 1 × 5000
    expect(offerAfter.breakdown.baseSek).toBe(5000);
    expect(offerAfter.breakdown.perExtraMedalSek).toBe(5000);
  });

  it('Utan nytt prov: Hyttebanken erbjuder inget lån (amountSek === null)', () => {
    let s = makeNewGameState(2);
    s = { ...s, medals: { stensota: 'brons' } };
    s = {
      ...s,
      economy: {
        ...s.economy,
        risk: {
          missedInRow: s.economy.risk?.missedInRow ?? 0,
          renegotiated: s.economy.risk?.renegotiated ?? false,
          belowZeroInRow: 3,
          closedWeek: 3,
          closedReason: 'inRow' as const
        }
      }
    };
    s = reducer(s, { type: 'RESTART_SEASON' });
    const lastBk = s.bankruptcyEvents![s.bankruptcyEvents!.length - 1] as BankruptcyEvent;
    const offer = restartLoanOffer(s, lastBk);
    expect(offer.amountSek).toBeNull();
    expect(offer.newMedals).toBe(0);
  });
});
