// ORDER 270 — händelserna i servicen (Vision Owner 2026-09-26, efter
// provspelet): action-knappen bort, servicen som en följd av händelser,
// kvällens lärdom i stället för quizen. Vision Owner 2026-09-27: varje
// händelse är en raket i tre steg (episteme, techne, phronesis).

import { describe, expect, it } from 'vitest';
import { reducer } from '../../strategic/simulation/reducer';
import { makeNewGameState } from '../../strategic/simulation/model';
import { changeClass } from '../economy';
import { firstDayOfWeek, calendarFor } from '../calendar';
import { DOUBLE_OR_NOTHING, INCIDENTS } from '../balance';
import { incidentBankFor, incidentById, optionGrip, optionQuality, validateIncidentBank } from '../incidentBank';
import { arcFor, clockMinutes, formatIncidentText, incidentsTonight, rankedStepOption } from '../incidents';
import vinbarMeta from '../../content/incidents/vinbar.meta.json';
import vinbarText from '../../content/incidents/vinbar.text.sv.draft.json';
import type { SimulationState } from '../../strategic/types';
import { stocked } from '../../strategic/testHarness/stocked';
import menuMeta from '../../content/incidents/menu.meta.json';
import menuText from '../../content/incidents/menu.text.en.json';
import { useLegacyEconomy } from '../../strategic/testHarness/legacyEconomy';
import { answerAndWait } from './verdict';

// ORDER 296 — filen prövar de äldre ekonomireglerna (nedgradering, golvets
// påfyllnad, amortering och den förra startkassan); kärnans risk stänger av
// dem i spelet.
useLegacyEconomy();

const TICK = { type: 'TICK', dt: 0.2 } as const;

function tick(s: SimulationState, n: number): SimulationState {
  for (let i = 0; i < n; i++) s = reducer(s, TICK);
  return s;
}

// En vanlig vecka (vecka 2), vinbaren, dörrarna öppna.
function wineBarService(weekdayOffset = 0, medals: SimulationState['medals'] = {}): SimulationState {
  let s = makeNewGameState(7);
  s = { ...s, medals: { stensota: 'brons', metodkoket: 'brons', kalastorget: 'brons', ...medals }, speed: 2 };
  s = { ...s, day: { ...s.day, dayNumber: firstDayOfWeek(2) + weekdayOffset } };
  s = reducer(stocked(s), { type: 'START_SERVICE' });
  expect(s.day.period).toBe('dinner');
  return s;
}

// ORDER 305b — kvitt eller dubbelt: efter ett rätt steg går spelaren vidare.
const GO = { type: 'INCIDENT_GO' } as const;
const goOn = (s: SimulationState) => (s.incidents.active?.choosing ? reducer(s, GO) : s);
// Svaret på stegets fråga, och gå vidare om valet står öppet.
function ans(s: SimulationState, optionId: string): SimulationState {
  return answerAndWait(goOn(s), optionId);
}

// Svaret som harnessen ger på raketens aktuella steg.
function answer(s: SimulationState, rank: 'best' | 'worst' = 'best'): SimulationState {
  s = goOn(s);
  const a = s.incidents.active!;
  const step = incidentById('vinbar', a.id)!.steps[a.step];
  return answerAndWait(s, rankedStepOption(step, rank, a.struck, a.situation));
}

// Öppna en bestämd händelse nu (samma väg som en kedjad händelse).
function openNow(s: SimulationState, id: string): SimulationState {
  s = { ...s, incidents: { ...s.incidents, slots: [{ at: s.simTime, phase: 'rush' }, ...s.incidents.slots], queued: [id] } };
  if (!s.day.doorsOpenedThisService) s = tick(s, 700);
  for (let i = 0; i < 2000 && s.incidents.active?.id !== id; i++) {
    if (s.incidents.active) s = answer(s);
    s = reducer(s, TICK);
  }
  expect(s.incidents.active?.id).toBe(id);
  expect(s.incidents.active?.step).toBe(0);
  // ORDER 286a — raketen börjar i rummet: figurens klipp spelas innan kortet
  // öppnas och stegets klocka går.
  for (let i = 0; i < 2000 && (s.incidents.active?.introLeft ?? 0) > 0; i++) s = reducer(s, TICK);
  return s;
}

const tracks = (x: SimulationState, axis: 'episteme' | 'techne' | 'phronesis') =>
  Object.values(x.knowledgeTracks[axis]).reduce((p, v) => p + v, 0);

describe('ORDER 270 — händelsebanken som raketer', () => {
  const bank = incidentBankFor('vinbar');

  // ORDER 279 — och nio raketer om kvällens meny och dryckeslista.
  // ORDER 293 — Designs fem händelser (leverans 3), tillsynen i fyra varianter: 39.
  // ORDER 306b — och karaffen (vb40): 40.
  // ORDER 326 — de femton ⚖-situationerna i 306c (vb06, vb10, vb14, vb15, vb21, vb25, vb27, vb28, vb29, vb34, vb35 a–d
  // och vb36) är dolda tills de är granskade: 25 i spelet.
  it('40 raketer för vinbaren (30 utkast, servetterna och isen, Designs händelser och karaffen) och 9 om menyn, som data, utan fel; ⚖ dolda', () => {
    expect((vinbarMeta as { incidents: unknown[] }).incidents).toHaveLength(40);
    expect(bank).toHaveLength(40 - 15 + 9);
    expect(validateIncidentBank(vinbarMeta as never, vinbarText as never)).toEqual([]);
    expect(validateIncidentBank(menuMeta as never, menuText as never)).toEqual([]);
  });

  // ORDER 306b A4 — den nya formen (triad): episteme, phronesis, techne; i steg 3 minst ett helt grepp,
  // resten fritt mellan halvt grepp och fel.
  it('varje raket har tre steg: episteme, techne, phronesis (triaden: episteme, phronesis, techne), var och ett med 3–4 svar och ett bästa', () => {
    for (const i of bank) {
      const triad = i.form === 'triad';
      expect(i.steps.map((s) => s.axis)).toEqual(triad ? ['episteme', 'phronesis', 'techne'] : ['episteme', 'techne', 'phronesis']);
      i.steps.forEach((s, k) => {
        expect(s.options.length).toBeGreaterThanOrEqual(INCIDENTS.optionsMin);
        expect(s.options.length).toBeLessThanOrEqual(INCIDENTS.optionsMax);
        const best = s.options.filter((o) => o.quality === 'best').length;
        if (triad && k === 2) expect(best).toBeGreaterThanOrEqual(1);
        else {
          expect(best).toBe(1);
          expect(s.options.some((o) => o.quality === 'wrong')).toBe(true);
        }
        // A9 — ordningskorten har en uppmaning, inte en fråga.
        if (s.form !== 'sequence') expect(s.text.question.endsWith('?')).toBe(true);
      });
    }
  });

  it('stegens paviljonger efter axeln: Måltidsbiblioteket, spårets techne-paviljong, Kalastorget', () => {
    const of = { episteme: 'maltidbiblioteket', phronesis: 'kalastorget' } as const;
    for (const i of bank) for (const s of i.steps) expect(s.pavilion).toBe(s.axis === 'techne' ? (i.track === 'kok' ? 'metodkoket' : 'stensota') : of[s.axis]);
  });

  it('det bästa svaret står inte oftast först', () => {
    const steps = bank.flatMap((i) => i.steps);
    const first = steps.filter((s) => s.options[0].quality === 'best').length;
    expect(first / steps.length).toBeLessThan(0.4);
  });

  it('bågen och kedjorna finns i banken', () => {
    const arcs = new Set(bank.map((i) => i.arc));
    expect([...arcs].sort()).toEqual(['closing', 'crisis', 'opening', 'rush']);
    const outcomes = bank.flatMap((i) => [i.success, i.staff, ...i.steps.flatMap((s) => [s.fail, ...s.options.flatMap((o) => (o.fail ? [o.fail] : []))])]);
    expect(outcomes.some((o) => (o.triggers ?? []).length > 0)).toBe(true);
    expect(outcomes.some((o) => (o.prevents ?? []).length > 0)).toBe(true);
    expect(bank.some((i) => i.chainOnly)).toBe(true);
  });

  it('scenarierna vid dörren har flyttat in som händelser', () => {
    // ORDER 326 — vb15 är ⚖ och dold tills den är granskad.
    for (const id of ['vb08-sallskap-pa-fem', 'vb13-delegationen']) expect(incidentById('vinbar', id)).toBeDefined();
    expect(incidentById('vinbar', 'vb15-fisken')).toBeUndefined();
  });

  it('platshållarna fylls ur kvällens sammanhang', () => {
    const t = formatIncidentText('{gäst} vid bord {bord} vill ha {vin}. {personal} hämtar.', { table: 4, guestIds: [], guest: 'ett par', wine: 'Barolo', staff: 'servitören', clock: '20.30' });
    expect(t).toBe('Ett par vid bord 4 vill ha Barolo. Servitören hämtar.');
  });
});

describe('ORDER 270 — kvällens båge', () => {
  it('2–4 raketer per kväll, fler fredag och lördag', () => {
    const mon = firstDayOfWeek(2);
    const counts = Array.from({ length: 6 }, (_, i) => incidentsTonight(mon + i));
    expect(calendarFor(mon).weekday).toBe('mon');
    expect(INCIDENTS.minPerEvening).toBe(2);
    expect(INCIDENTS.maxPerEvening).toBe(4);
    expect(Math.min(...counts)).toBeGreaterThanOrEqual(INCIDENTS.minPerEvening);
    expect(Math.max(...counts)).toBeLessThanOrEqual(INCIDENTS.maxPerEvening);
    expect(counts[4]).toBeGreaterThan(counts[0]);
    expect(counts[5]).toBeGreaterThan(counts[0]);
  });

  it('öppning först, kris näst sist, avslut sist', () => {
    expect(arcFor(3)).toEqual(['opening', 'crisis', 'closing']);
    expect(arcFor(4)).toEqual(['opening', 'rush', 'crisis', 'closing']);
  });

  // ORDER 296c — ingen plan i förväg: raketerna utlöses av rummet under kvällen.
  it('vinbarens service har raketer och inga scenarier vid dörren', () => {
    const s = wineBarService(5);
    expect(s.incidents.enabled).toBe(true);
    expect(s.incidents.slots).toEqual([]);
    expect(s.day.scenarioTriggerTimes).toEqual([]);
  });

  it('en klass utan händelsebank behåller scenarierna', () => {
    let s = makeNewGameState(7);
    // ORDER 315c — foodtrucken har nu en bank (situationerna ur Anders frågor); ölkrogen har ingen.
    s = changeClass({ ...s, day: { ...s.day, dayNumber: firstDayOfWeek(2) } }, 'olkrog', false);
    s = reducer(stocked(s), { type: 'START_SERVICE' });
    expect(s.incidents.enabled).toBe(false);
    expect(s.day.scenarioTriggerTimes.length).toBeGreaterThan(0);
  });
});

describe('ORDER 270 — en raket', () => {
  // ORDER 326 — vinbarens alla situationer har den nya formen (306c); stegen prövas med vb22 (analys,
  // upplevelse, handling). Svaren hämtas efter kvaliteten.
  const OLD = 'vb22-recensenten';
  const best = (k: number) => incidentById('vinbar', OLD)!.steps[k].options.find((o) => o.quality === 'best')!.id;
  const wrong = (k: number) => incidentById('vinbar', OLD)!.steps[k].options.find((o) => o.quality === 'wrong')!.id;
  // Vision Owner 2026-09-29 (efter rapporterna om felen och kvällens resultat):
  // episteme 20 s, techne 20 s och phronesis 30 s. Byggs med ORDER 287a.
  it('tiderna står i balance.ts: 20, 20 och 30 s', () => {
    expect(INCIDENTS.stepSeconds).toEqual({ episteme: 20, techne: 20, phronesis: 30 });
  });

  it('rummet står inte still: servicen fortsätter medan nedräkningen går', () => {
    const s = openNow(wineBarService(), OLD);
    const later = tick(s, 20);
    expect(later.simTime).toBeGreaterThan(s.simTime);
    expect(later.incidents.active?.id).toBe(OLD);
    expect(later.incidents.active!.secondsLeft).toBeLessThan(s.incidents.active!.secondsLeft);
  });

  it('nästa steg nås bara genom att klara det förra; varje bästa svar ger en kredit på stegets axel', () => {
    // Brons i Stensöta och Kalastorget, ingen medalj i Måltidsbiblioteket.
    const s0 = openNow(wineBarService(), OLD);
    expect(s0.incidents.active!.secondsTotal).toBe(INCIDENTS.stepSeconds.episteme);
    const s1 = ans(s0, best(0));
    expect(s1.incidents.active).toMatchObject({ id: OLD, step: 1 });
    // ORDER 306b A3 — tiden följer stegets plats: 20, 30 och 30 s.
    expect(s1.incidents.active!.secondsTotal).toBe(INCIDENTS.stepSecondsByIndex[1] + INCIDENTS.extraSecondsPerMedalStep);
    // ORDER 305b — krediten ligger i potten tills den tas.
    expect(s1.incidents.active!.pot?.credits.episteme).toBe(INCIDENTS.bestAnswerCredit);
    expect(s1.knowledgeCredits.episteme).toBe(s0.knowledgeCredits.episteme);
    const s2 = ans(s1, best(1));
    expect(s2.incidents.active).toMatchObject({ id: OLD, step: 2 });
    expect(s2.incidents.active!.secondsTotal).toBe(INCIDENTS.stepSecondsByIndex[2] + INCIDENTS.extraSecondsPerMedalStep);
    // ORDER 306b A2 — potten 1 → 3 → 7, stegets tillskott på stegets axel (ordningen episteme, phronesis,
    // techne: 1, +2, +4).
    expect(s2.incidents.active!.pot?.credits.phronesis).toBe(2);
    const done = ans(s2, best(2));
    expect(done.incidents.active).toBeNull();
    expect(done.knowledgeCredits.episteme - s0.knowledgeCredits.episteme).toBe(1);
    expect(done.knowledgeCredits.phronesis - s0.knowledgeCredits.phronesis).toBe(2);
    expect(done.knowledgeCredits.techne - s0.knowledgeCredits.techne).toBe(4);
    void DOUBLE_OR_NOTHING;
    expect(done.incidents.lastOutcome?.text).toBe(incidentById('vinbar', OLD)!.text.success.outcome);
    expect(done.incidents.log.at(-1)).toMatchObject({ id: OLD, step: null, quality: 'best' });
    expect(done.eventStream.at(-1)?.kind).toBe('v1_incident');
  });

  // ORDER 306b A1 — fel avslutar inte situationen: stegets följd gäller, potten nollas och
  // nästa steg öppnas med ledtråden "(oklart)". Fel i sista steget avslutar med personalen.
  it('fel svar i steg 1: stegets följd, potten nollas, och situationen fortsätter till steg 2', () => {
    const s = openNow(wineBarService(), OLD);
    const after = answerAndWait(s, wrong(0));
    expect(after.incidents.active).toMatchObject({ id: OLD, step: 1, pot: null, choosing: false, unclear: [0] });
    const inc = incidentById('vinbar', OLD)!;
    expect(after.eventStream.at(-1)?.text).toContain(inc.steps[0].text.fail.outcome.slice(0, 20));
    expect(after.knowledgeCredits.episteme).toBe(s.knowledgeCredits.episteme);
    // Fel i sista steget: stegets följd och personalen tar över, situationen är slut.
    const end = answerAndWait(goOn(answerAndWait(after, best(1))), wrong(2));
    expect(end.incidents.active).toBeNull();
    expect(end.incidents.log.at(-1)).toMatchObject({ id: OLD, step: 2, optionId: wrong(2), quality: 'wrong', missed: [{ step: 0, optionId: wrong(0) }] });
    expect(end.incidents.lastOutcome?.text).toContain(inc.text.staffTexts!.fail!.slice(0, 20));
  });

  it('personalen tar över färre steg ju längre raketen kom', () => {
    expect(INCIDENTS.staffShareByFailedStep).toHaveLength(3);
    expect(INCIDENTS.staffShareByFailedStep[0]).toBe(1);
    expect(INCIDENTS.staffShareByFailedStep[1]).toBeLessThan(INCIDENTS.staffShareByFailedStep[0]);
    expect(INCIDENTS.staffShareByFailedStep[2]).toBeLessThan(INCIDENTS.staffShareByFailedStep[1]);
  });

  it('utan svar på ett steg beslutar personalen själv: sämre utfall och −1 kredit på stegets axel', () => {
    let s = openNow(wineBarService(), OLD);
    s = goOn(ans(s, best(0)));
    s = { ...s, knowledgeCredits: { ...s.knowledgeCredits, phronesis: 3 }, knowledgeTracks: { ...s.knowledgeTracks, phronesis: { ...s.knowledgeTracks.phronesis, untagged: 3 } } };
    // ORDER 314: under situationen går spelet i 1×, så en tick är 0,2 s i verkligheten.
    // ORDER 271: först visas det förra svaret i revealSeconds.
    const ticks = Math.ceil((s.incidents.active!.secondsTotal + (s.incidents.active!.revealLeft ?? 0)) / 0.2);
    const before = tick(s, ticks - 2);
    expect(before.incidents.active?.step).toBe(1);
    const after = tick(before, 3);
    expect(after.incidents.active?.id).not.toBe(OLD);
    expect(after.incidents.log.find((r) => r.id === OLD)).toMatchObject({ step: 1, optionId: null, quality: 'staff' });
    expect(tracks(after, 'phronesis')).toBe(tracks(before, 'phronesis') - INCIDENTS.timeoutCreditPenalty);
  });

  it('medaljer i stegets paviljong ger mer tid på just det steget och stryker ett fel alternativ', () => {
    // Steg 2 är upplevelsen (phronesis): Kalastorget.
    const plain = answerAndWait(openNow(wineBarService(0, { kalastorget: 'brons' }), OLD), best(0));
    const silver = answerAndWait(openNow(wineBarService(0, { kalastorget: 'silver' }), OLD), best(0));
    expect(plain.incidents.active!.step).toBe(1);
    expect(plain.incidents.active!.struck).toEqual([]);
    expect(silver.incidents.active!.secondsTotal).toBe(plain.incidents.active!.secondsTotal + INCIDENTS.extraSecondsPerMedalStep);
    expect(silver.incidents.active!.struck).toHaveLength(1);
    const struck = silver.incidents.active!.struck[0];
    expect(incidentById('vinbar', OLD)!.steps[1].options.find((o) => o.id === struck)?.quality).toBe('wrong');
    // Ett struket alternativ går inte att välja.
    expect(reducer(silver, { type: 'ANSWER_INCIDENT', optionId: struck })).toBe(silver);
    // Episteme-steget har ingen medalj i Måltidsbiblioteket: ingen extra tid.
    const lib = openNow(wineBarService(0, { kalastorget: 'silver' }), OLD);
    expect(lib.incidents.active!.secondsTotal).toBe(INCIDENTS.stepSeconds.episteme);
    const libBronze = openNow(wineBarService(0, { maltidbiblioteket: 'brons' }), OLD);
    expect(libBronze.incidents.active!.secondsTotal).toBe(INCIDENTS.stepSeconds.episteme + INCIDENTS.extraSecondsPerMedalStep);
  });

  it('ett fel kan utlösa en senare raket samma kväll, och en klarad raket förhindra den', () => {
    // ORDER 326 — vb27 är ⚖ och dold: kedjan från vb03 köas inte. Kedjan prövas med vb01 → vb30.
    const k = openNow(wineBarService(), 'vb01-korken');
    const kBad = ans(ans(ans(k, 'c'), 'b'), 'd');
    expect(kBad.incidents.active).toBeNull();
    expect(kBad.incidents.queued).toContain('vb30-korkgasten');
    let later = kBad;
    for (let i = 0; i < 2000 && later.incidents.active?.id !== 'vb30-korkgasten' && later.day.period === 'dinner'; i++) {
      if (later.incidents.active) later = answer(later);
      later = reducer(later, TICK);
    }
    expect(later.incidents.active?.id).toBe('vb30-korkgasten');
    expect(later.incidents.active?.chained).toBe(true);
    // Samma bord som valet gällde.
    expect(later.incidents.active?.context.table).toBe(k.incidents.active!.context.table);

    const s = openNow(wineBarService(), 'vb03-notallergi');
    const passed = ans(s, 'a');
    const bad = ans(ans(passed, 'c'), 'd');
    expect(bad.incidents.queued).not.toContain('vb27-allergireaktion');

    let good = s;
    for (const id of ['a', 'c', 'a']) good = ans(good, id);
    expect(good.incidents.active).toBeNull();
    expect(good.incidents.blocked).toContain('vb27-allergireaktion');
    expect(good.incidents.queued).not.toContain('vb27-allergireaktion');
  });

  it('harnessens svar: den rimliga väljer det bästa i varje steg, den svaga ett fel (eller ett halvt grepp där steget saknar fel)', () => {
    for (const i of incidentBankFor('vinbar')) {
      for (const s of i.steps) {
        expect(s.options.find((o) => o.id === rankedStepOption(s, 'best'))?.quality).toBe('best');
        const hasWrong = s.options.some((o) => o.quality === 'wrong');
        expect(s.options.find((o) => o.id === rankedStepOption(s, 'worst'))?.quality).toBe(hasWrong ? 'wrong' : 'ok');
      }
    }
  });
});

describe('ORDER 270 — kvällens lärdom', () => {
  it('förklarar steget där raketen föll', () => {
    // ORDER 326 — lärdomen prövas med vb22 (fel i steg 1).
    const id = 'vb22-recensenten';
    const wrong0 = incidentById('vinbar', id)!.steps[0].options.find((o) => o.quality === 'wrong')!.id;
    const best0 = incidentById('vinbar', id)!.steps[0].options.find((o) => o.quality === 'best')!.id;
    let s = openNow(wineBarService(), id);
    s = reducer(s, { type: 'ANSWER_INCIDENT', optionId: wrong0 });
    for (let i = 0; i < 20000 && s.day.period === 'dinner'; i++) {
      if (s.incidents.active) s = answer(s);
      s = reducer(s, TICK);
    }
    expect(s.day.period).toBe('evening');
    const lesson = s.incidents.lesson!;
    // ORDER 306b A1 — situationen fortsatte och klarades, och lärdomen förklarar felet på vägen.
    expect(lesson.map((l) => l.incidentId)).toEqual([id]);
    expect(lesson[0].stepAxis).toBe('episteme');
    expect(lesson[0].question).toBe(incidentById('vinbar', id)!.steps[0].text.question);
    expect(lesson[0].chosen).toContain(incidentById('vinbar', id)!.steps[0].text.options[wrong0].label.slice(0, 12));
    expect(lesson[0].better).toContain(incidentById('vinbar', id)!.steps[0].text.options[best0].label.slice(0, 12));
    expect(s.incidents.lessonEvenings).toBe(1);
    const next = tick(reducer(s, { type: 'END_EVENING' }), 5);
    expect(next.day.period).toBe('morning');
    expect(next.incidents.lesson).toBeNull();
  });
});

// Harnessen svarar på händelserna som rimlig och svag spelare (Vision
// Owner 2026-09-26). Provspel 2026-09-27: den svaga spelaren ska gå minus
// över en vecka. Med WRITE_REPORTS=1 skrivs reports/order270/week-players.json:
// vecka 2, vinbaren, brons i tre; veckans resultat enligt slumpmålets
// definition (randomness.ts: kassans förändring utan avräkningens påfyllnad
// och amortering) och händelsernas kassa som andel av en normal veckointäkt.
describe('ORDER 270 — harnessen svarar på händelserna', () => {
  it('den rimliga spelaren går plus och den svaga minus över en vecka', async () => {
    const { playDay } = await import('../../strategic/testHarness/weekHarness');
    const { PLAYERS } = await import('../../strategic/testHarness/randomness');
    const { weakMorning } = await import('../../strategic/testHarness/scenarios');
    const { ECONOMY } = await import('../balance');
    // WEEK_SEEDS väljer antalet frön i rapporten (Vision Owner 2026-09-29: minst 20).
    const seeds = process.env.WRITE_REPORTS === '1' ? Array.from({ length: Number(process.env.WEEK_SEEDS ?? 20) }, (_, i) => i + 1) : [1, 2, 3];
    const rows: { seed: number; player: string; resultSek: number; revenueSek: number; resultShare: number; incidentsWithCash: number; incidentCashShare: number }[] = [];
    for (const seed of seeds) {
      for (const player of ['rimlig', 'svag'] as const) {
        let s = makeNewGameState(seed);
        s = { ...s, medals: { ...PLAYERS.baseline }, day: { ...s.day, dayNumber: firstDayOfWeek(2) } };
        const cashStart = s.cash;
        for (let d = 0; d < 6; d++) s = playDay(s, player === 'svag' ? weakMorning() : {}).state;
        const st = s.economy.lastSettlement;
        const resultSek = Math.round(s.cash - cashStart - (st?.topUpSek ?? 0) + (st?.amortisationSek ?? 0));
        // Händelsernas kassa står i kassaboken med händelsens id.
        const lines = s.ledger.filter((l) => l.category === 'scenario' && (l.causeId ?? '').startsWith('vb'));
        // ORDER 280 — veckans intäkt ur avräkningen, så att resultatet kan
        // läsas som andel (hyrans mål, balance.ts RENT.reasonableResultShare).
        const revenueSek = st?.revenueSek ?? 0;
        rows.push({
          seed, player, resultSek, revenueSek,
          resultShare: Math.round((resultSek / Math.max(1, revenueSek)) * 1000) / 1000,
          incidentsWithCash: lines.length,
          incidentCashShare: Math.round((lines.reduce((x, l) => x + l.amount, 0) / ECONOMY.normalWeeklyRevenueSek.vinbar) * 1000) / 1000
        });
      }
    }
    const mean = (p: string, k: 'resultSek' | 'revenueSek' | 'resultShare' | 'incidentCashShare') => rows.filter((r) => r.player === p).reduce((x, r) => x + r[k], 0) / seeds.length;
    if (process.env.WRITE_REPORTS === '1') {
      const { mkdirSync, writeFileSync } = await import('node:fs');
      const { dirname, resolve } = await import('node:path');
      const { fileURLToPath } = await import('node:url');
      // REPORT_ORDER skriver under en senare orders katalog (ORDER 275).
      const out = resolve(dirname(fileURLToPath(import.meta.url)), '../../../reports', process.env.REPORT_ORDER ?? 'order270');
      mkdirSync(out, { recursive: true });
      writeFileSync(resolve(out, 'week-players.json'), JSON.stringify({
        definition: 'Vecka 2, vinbaren, brons i Stensöta, Metodköket och Kalastorget. rimlig = bästa svaret och ingen morgon; svag = sämsta svaret, två rätter och råvaror till fyra kuvert (scenarios.ts weakMorning). resultSek = kassans förändring måndag–söndag utan avräkningens påfyllnad och amortering (randomness.ts). revenueSek = veckans intäkt ur avräkningen; resultShare = resultSek / revenueSek. incidentCashShare = händelsernas kassa (kassabokens rader med händelsens id) som andel av vinbarens normala veckointäkt.',
        mean: {
          rimlig: { resultSek: mean('rimlig', 'resultSek'), revenueSek: mean('rimlig', 'revenueSek'), resultShare: mean('rimlig', 'resultShare'), incidentCashShare: mean('rimlig', 'incidentCashShare') },
          svag: { resultSek: mean('svag', 'resultSek'), revenueSek: mean('svag', 'revenueSek'), resultShare: mean('svag', 'resultShare'), incidentCashShare: mean('svag', 'incidentCashShare') }
        },
        svagMinusWeeks: rows.filter((r) => r.player === 'svag' && r.resultSek < 0).length,
        weeks: seeds.length,
        rows
      }, null, 2) + '\n');
    }
    expect(mean('rimlig', 'resultSek')).toBeGreaterThan(0);
    expect(mean('svag', 'resultSek')).toBeLessThan(0);
    expect(mean('rimlig', 'incidentCashShare')).toBeGreaterThan(mean('svag', 'incidentCashShare'));
  }, 600000);
});

// Provspel 2026-09-27.
describe('ORDER 270 — tillägg efter provspel 2026-09-27', () => {
  it('rätt svar beror på kvällens läge: isen efter åtta, servetterna före', () => {
    const inc = incidentById('vinbar', 'vb31-servetter-och-isen')!;
    const step = inc.steps[2];
    // ORDER 326 (306c gripByVariant): servetterna först är helt grepp vid middag och halvt efter, isen tvärtom.
    const label = (id: string) => incidentById('vinbar', 'vb31-servetter-och-isen')!.steps[2].text.options[id].label;
    const by = (start: string) => step.options.find((o) => label(o.id).startsWith(start))!;
    const q = (sit: string, o: (typeof step.options)[number]) => optionQuality(o, sit);
    const napkins = by('Fold napkins'), ice = by('Fetch ice');
    expect(q('efter-middag', ice)).toBe('best');
    expect(q('efter-middag', napkins)).toBe('ok');
    expect(q('middag', napkins)).toBe('best');
    expect(q('middag', ice)).toBe('ok');
    expect(optionGrip(ice, 'middag')).toBe('analysis');
    // I spelet: klockan avgör läget.
    let s = wineBarService();
    s = tick(s, 700);
    for (let i = 0; i < 4000 && clockMinutes(s) < 20 * 60 + 30; i++) {
      if (s.incidents.active) s = answer(s);
      s = reducer(s, TICK);
    }
    s = openNow(s, 'vb31-servetter-och-isen');
    expect(s.incidents.active?.situation).toBe('efter-middag');
    // ORDER 303 — raketen kan öppna senare när andra bords raketer drar ut;
    // det som prövas är att den öppnar efter åtta.
    expect(Number(s.incidents.active?.context.clock.slice(0, 2))).toBeGreaterThanOrEqual(20);
  });

  it('fel val låser: följden pågår i rummet tills nästa raket, och svaret går inte att ändra', () => {
    // Episteme och techne klarade; phronesis-steget fälls.
    const toPhronesis = (x: SimulationState) => answer(answer(x));
    let s = toPhronesis(openNow(wineBarService(), 'vb31-servetter-och-isen'));
    expect(s.incidents.active?.step).toBe(2);
    s = answer(s, 'worst');
    const o = s.incidents.ongoing!;
    expect(o.incidentId).toBe('vb31-servetter-och-isen');
    expect(o.text.length).toBeGreaterThan(0);
    // Ett nytt svar på samma raket går inte.
    expect(reducer(s, { type: 'ANSWER_INCIDENT', optionId: 'a' })).toBe(s);
    // Kontrafaktiskt: samma kväll med det bästa svaret, samma gäster efter 50 tick.
    const good = tick(answer(toPhronesis(openNow(wineBarService(), 'vb31-servetter-och-isen'))), 50);
    const later = tick(s, 50);
    expect(later.incidents.ongoing?.incidentId).toBe('vb31-servetter-och-isen');
    expect(good.incidents.ongoing).toBeNull();
    const ids = later.guests.filter((g) => good.guests.some((x) => x.id === g.id)).map((g) => g.id);
    const mean = (x: SimulationState) => ids.reduce((acc, id) => acc + x.guests.find((g) => g.id === id)!.satisfaction, 0) / ids.length;
    expect(ids.length).toBeGreaterThan(0);
    expect(mean(later)).toBeLessThan(mean(good));
    // Nästa raket avslutar följden.
    let next = later;
    for (let i = 0; i < 5000 && !next.incidents.active && next.day.period === 'dinner'; i++) next = reducer(next, TICK);
    if (next.incidents.active) expect(next.incidents.ongoing).toBeNull();
  });

  it('inga händelser om ett bord utan gäster', () => {
    const tableIncidents = incidentBankFor('vinbar').filter((i) => i.needsTable);
    expect(tableIncidents.length).toBeGreaterThan(0);
    for (const seed of [1, 2, 3, 4]) {
      let s = makeNewGameState(seed);
      s = { ...s, medals: { stensota: 'brons', metodkoket: 'brons', kalastorget: 'brons' }, day: { ...s.day, dayNumber: firstDayOfWeek(2) } };
      s = reducer(stocked(s), { type: 'START_SERVICE' });
      for (let i = 0; i < 6000 && s.day.period === 'dinner'; i++) {
        const a = s.incidents.active;
        if (a && a.openedAt === s.simTime && a.step === 0) {
          const inc = incidentById('vinbar', a.id)!;
          if (inc.needsTable) {
            const seatedIds = s.guests.filter((g) => ['seated', 'ordering', 'dining', 'paying'].includes(g.state) && g.seatIndex !== null).map((g) => g.id);
            expect(a.context.guestIds.some((id) => seatedIds.includes(id)), `${a.id} utan gäst vid bordet`).toBe(true);
          }
        }
        if (a) s = answer(s);
        s = reducer(s, TICK);
      }
    }
  });

  it('provet på tid: när tiden går ut räknas svaret som fel; övningen tar inte emot det', async () => {
    const { EXAM } = await import('../balance');
    const { TIMED_OUT } = await import('../../strategic/knowledge/pavilionVisit');
    expect(EXAM.secondsPerQuestion).toBe(30);
    let s = makeNewGameState(3);
    s = reducer(s, { type: 'VISIT_PAVILION', pavilion: 'maltidbiblioteket', mode: 'exam' });
    const exam = reducer(s, { type: 'ANSWER_VISIT', chosenIndex: TIMED_OUT });
    expect(exam.pavilionVisit?.answers.at(-1)).toMatchObject({ chosenIndex: TIMED_OUT, correct: false });
    let p = makeNewGameState(3);
    p = reducer(p, { type: 'VISIT_PAVILION', pavilion: 'maltidbiblioteket', mode: 'practice' });
    expect(reducer(p, { type: 'ANSWER_VISIT', chosenIndex: TIMED_OUT })).toBe(p);
  });

  it('utan verksamhet: dagen slutar av sig själv när schemat är fullt (rutan har bara en knapp)', async () => {
    const { changeClass: change, isStrandedWithoutBusiness } = await import('../economy');
    let s = makeNewGameState(5);
    // ORDER 271 (FRAGOR §50): rutan gäller när kassan är under minsta insats.
    s = { ...change({ ...s, introduction: null }, null as never, true), cash: 0 };
    expect(isStrandedWithoutBusiness(s)).toBe(true);
    const day = s.day.dayNumber;
    for (let i = 0; i < 4 && s.day.dayNumber === day && s.day.period !== 'evening'; i++) {
      s = reducer(s, { type: 'VISIT_PAVILION', pavilion: 'kalastorget', mode: 'practice' });
      const qs = s.pavilionVisit?.questionIds ?? [];
      for (let q = 0; q < qs.length; q++) {
        s = reducer(s, { type: 'ANSWER_VISIT', chosenIndex: 0 });
        s = reducer(s, { type: 'NEXT_VISIT_QUESTION' });
      }
      s = reducer(s, { type: 'CLOSE_VISIT' });
    }
    expect(s.day.period).toBe('evening');
  });

  // ORDER 350A — de nya frågorna (id 11–20 per paviljong) har reference satt
  // till källan i nya_fragor.sv.json. Testet justerat: bara de ursprungliga
  // 40 ska ha reference=null.
  it('frågebankens ursprungliga 40 har reference=null, händelsebanken likaså', async () => {
    const { BANK_META } = await import('../../strategic/knowledge/questionBank');
    const original = BANK_META.filter((q) => /^(stensota|metodkoket|maltidbiblioteket|kalastorget)-brons-(0[1-9]|10)$/.test(q.id));
    expect(original.every((q) => q.reference === null)).toBe(true);
    expect(incidentBankFor('vinbar').every((i) => i.reference === null)).toBe(true);
  });
});

// Verifieringen i spelarens vy av rutan utan verksamhet: den svaga
// spelaren spelar tills verksamheten är borta (vinbar → food truck →
// inget lån). Med WRITE_REPORTS=1 skrivs sparfilen den morgonen, som
// scripts/order270-no-business.mjs laddar på sparplats 1.
describe('ORDER 270 — den svaga spelaren står till slut utan verksamhet', () => {
  it('vinbar → food truck → ingen verksamhet, och rutan visas', async () => {
    const { runWeeks } = await import('../../strategic/testHarness/weekHarness');
    const { weakMorning } = await import('../../strategic/testHarness/scenarios');
    const { isStrandedWithoutBusiness, minimumStakeSek } = await import('../economy');
    const { makeSaveFile } = await import('../save');
    // ORDER 271 (FRAGOR §50): utan verksamhet visas rutan bara när kassan
    // är under minsta insats. Den svaga spelaren får sälja food trucken och
    // har kassa kvar; rutan prövas därför i samma läge med kassan under
    // insatsen (redovisat, inte spelarens eget flöde).
    let noBusiness: SimulationState | null = null;
    const run = runWeeks({
      seed: 11,
      weeks: 4,
      // Som ORDER 268:s svaga spelare: ingen kassa och inga medaljer.
      setup: (s) => ({ ...s, cash: 0 }),
      plan: (s) => {
        if (!noBusiness && s.economy.businessClass === null && s.economy.withoutBusiness && !s.introduction) noBusiness = s;
        return noBusiness ? {} : weakMorning();
      }
    });
    const classes = [...new Set(run.days.map((d) => d.businessClass))];
    expect(classes).toContain('foodtruck');
    // ORDER 315b — foodtrucken bär sig nu för den svaga spelaren (avgiften i
    // stället för hyran, notan och varorna efter förslaget), så den lämnas inte
    // på fyra veckor. Rutan prövas då med foodtruckens tvingade nedgradering.
    const nb = noBusiness ?? changeClass(run.final, null, true);
    expect(nb.economy.businessClass).toBeNull();
    expect(isStrandedWithoutBusiness(nb)).toBe(nb.cash < minimumStakeSek(nb));
    const stranded: SimulationState = nb.cash < minimumStakeSek(nb) ? nb : { ...nb, cash: 0 };
    expect(isStrandedWithoutBusiness(stranded)).toBe(true);
    if (process.env.WRITE_REPORTS === '1') {
      const { mkdirSync, writeFileSync } = await import('node:fs');
      const { dirname, resolve } = await import('node:path');
      const { fileURLToPath } = await import('node:url');
      const out = resolve(dirname(fileURLToPath(import.meta.url)), '../../../reports/order270');
      mkdirSync(out, { recursive: true });
      writeFileSync(resolve(out, 'save-utan-verksamhet.json'), JSON.stringify(makeSaveFile(stranded, 'Vinbaren vid torget', 'auto', new Date('2026-09-27T12:00:00Z'))) + '\n');
      writeFileSync(resolve(out, 'vag-till-ingen-verksamhet.json'), JSON.stringify({ seed: 11, classes, strandedDay: stranded.day.dayNumber, cashAtNoBusiness: Math.round(nb.cash), minimumStakeSek: minimumStakeSek(nb), days: run.days.map((d) => ({ day: d.dayNumber, week: d.week, weekday: d.weekday, class: d.businessClass, cash: Math.round(d.cash) })) }, null, 2) + '\n');
    }
  }, 600000);
});

// ORDER 271 — Designs paket 6 (R2/R3) och FRAGOR §49.
describe('ORDER 271 — svaret i stunden och vem som tar över', () => {
  it('ett klarat steg visar svaret i 2,4 s innan nästa stegs tid börjar', () => {
    const s = goOn(ans(openNow(wineBarService(), 'vb09-getosten'), 'c'));
    const a = s.incidents.active!;
    expect(a.revealed).toMatchObject({ step: 0, optionId: 'c', correctId: 'c', cleared: true });
    expect(a.revealLeft).toBe(INCIDENTS.revealSeconds);
    // Farten 2: en tick är 0,1 s. Under visningen står nedräkningen still.
    const mid = tick(s, 10);
    expect(mid.incidents.active!.secondsLeft).toBe(a.secondsTotal);
    const after = tick(s, Math.ceil(INCIDENTS.revealSeconds / 0.1) + 5);
    expect(after.incidents.active!.revealed).toBeNull();
    expect(after.incidents.active!.secondsLeft).toBeLessThan(a.secondsTotal);
  });

  it('vid fel tar den ordinarie personalen i rollen över en stund', async () => {
    const { takeoverActive } = await import('../incidents');
    // ORDER 306b A1 — personalen tar över när situationen faller i sista steget.
    // ORDER 326 — prövas med vb22 (alla vinbarens situationer har den nya formen).
    const inc = incidentById('vinbar', 'vb22-recensenten')!;
    const q = (k: number, x: string) => inc.steps[k].options.find((o) => o.quality === x)!.id;
    const s = openNow(wineBarService(), inc.id);
    const after = answerAndWait(goOn(answerAndWait(goOn(answerAndWait(s, q(0, 'best'))), q(1, 'best'))), q(2, 'wrong'));
    const o = after.incidents.lastOutcome!;
    expect(o.reveal).toMatchObject({ step: 2, optionId: q(2, 'wrong'), correctId: q(2, 'best'), cleared: false });
    expect(o.takeover?.role).toBeDefined();
    expect(takeoverActive(after)).not.toBeNull();
    expect(takeoverActive(tick(after, Math.ceil(INCIDENTS.takeoverSimSeconds / 0.2) + 2))).toBeNull();
  });
});

// ORDER 271 — Vision Owner FRAGOR §50: minsta insats är en fjärdedel av en
// veckas golv (som ORDER 268), och rutan gäller först under den.
describe('ORDER 271 — minsta insats utan verksamhet', () => {
  it('insatsen är en fjärdedel av golvet i den billigaste klassen, och rutan följer kassan', async () => {
    const { changeClass: change, floorSek, isStrandedWithoutBusiness, minimumStakeSek } = await import('../economy');
    const { NO_BUSINESS, UPGRADE } = await import('../balance');
    expect(NO_BUSINESS.minimumStakeShareOfWeekFloor).toBe(UPGRADE.depositShareOfWeekFloor);
    let s = makeNewGameState(5);
    s = change({ ...s, introduction: null }, null as never, true);
    const stake = minimumStakeSek(s);
    expect(stake).toBeGreaterThan(0);
    // Vinbarens krav (brons i tre, varav Stensöta) ger det lägsta golvet här.
    const vinbar = Math.round(floorSek('vinbar', { stensota: 'brons', maltidbiblioteket: 'brons', kalastorget: 'brons' }) * 0.25);
    expect(stake).toBeLessThanOrEqual(vinbar);
    expect(isStrandedWithoutBusiness({ ...s, cash: stake - 1 })).toBe(true);
    expect(isStrandedWithoutBusiness({ ...s, cash: stake })).toBe(false);
    // Med verksamhet gäller rutan aldrig.
    expect(isStrandedWithoutBusiness({ ...wineBarService(), cash: 0 })).toBe(false);
  });
});
