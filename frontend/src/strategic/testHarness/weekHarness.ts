// ORDER 265 (Nexus v1 etapp 3) — veckoharnessen.
//
// Ordern §1.2: "Harnessen spelar en hel vecka headless med fast
// fröslump. Från etapp 3 och framåt körs den efter varje etapp och
// rapporterar kassa, golv, gäster, rykte, medaljer och krediter per dag."
//
// Harnessen spelar med samma åtgärder som gränssnittet skickar
// (START_SERVICE, CLOSE_DAY, END_EVENING, VISIT_PAVILION, …), så att det
// som mäts är det spelaren spelar. Talen läses ur simuleringens
// tillstånd, samma källa som gränssnittet visar.
//
// En "spelare" är en plan: vad som görs på morgonen varje dag.

import { ladderStep } from '../../sim/ladderStep';
import { openFoodtruck } from '../../sim/ladder';
import { SALVAGE_BEST, SALVAGE_OPTIONS, salvageGroup } from '../simulation/salvage';
import { reducer } from '../simulation/reducer';
import { makeNewGameState } from '../simulation/model';
import { answerCurrentVisit } from './answerVisitHelper';
import { calendarFor } from '../../sim/calendar';
import { floorSek } from '../../sim/economy';
import { mountRoomLikeScene } from './roomParity';
import { LADDER, WEEK } from '../../sim/balance';
import { rankedScenarioChoice } from '../simulation/scenarios';
import { incidentById } from '../../sim/incidentBank';
import { packagesFor } from '../simulation/packages';
import { coverage } from '../simulation/morningBuy';
import { bookingFor } from '../simulation/guestTypes';
import { canAfford, rankedStepOption } from '../../sim/incidents';
import type { IncidentStep } from '../../sim/incidentBank';
import { fikaTonight } from '../../sim/fika';
import { ladderOf } from '../../sim/ladder';
import type { PremisesId } from '../../sim/districts';
import { dilemmaById } from '../../content/fika/dilemmas';
import type { PavilionKey, ScenarioChoice, SimAction, SimulationState } from '../types';

// Simuleringens tick är 0,2 s (5 Hz), samma som SimulationProvider.
const TICK_DT = 0.2;
import { pinsOf, type PinKind } from '../../sim/hostPins';
import { hashKey } from '../util/hash';
import { seatGroupsFree } from '../simulation/service';

const MAX_TICKS_PER_PHASE = 200000;

export interface MorningPlan {
  // Prov i dessa paviljonger (svarar rätt på `correct` frågor).
  exams?: { pavilion: PavilionKey; correct: number }[];
  practice?: PavilionKey[];
  activities?: string[];
  // Godtyckliga åtgärder på morgonen (t.ex. klassbyte på söndag).
  // ORDER 284 — eller en funktion av morgonens läge (t.ex. inköp som
  // beror på om klassen har paket).
  actions?: SimAction[] | ((s: SimulationState) => SimAction[]);
  // ORDER 275 — lagret är insatsen. Den rimliga spelaren köper klassens
  // baspaket varje morgon ('base', förvalt); den svaga handlar själv
  // ('none', se scenarios.ts weakMorning). Klasser utan paket påverkas inte.
  // ORDER 339 — 'booking': baspaketet och fler tills lagret räcker till kvällens bokning (högst STOCK_TO_BOOKING_MAX),
  // som en stark spelare i en större lokal.
  stock?: 'base' | 'none' | 'booking';
  // ORDER 360R — foodtruckens lager: inköp av småpack och storpack på morgonen.
  // 'under' köper tre småpack (15 portioner), 'behov' köper två storpack (40 portioner),
  // 'over' köper fyra storpack (80 portioner), 'none' köper inget. Ingen inverkan när
  // klassen inte är foodtruck.
  truckStock?: 'under' | 'behov' | 'over' | 'none';
  // Stäng kvällens service (skala ner, samma som spelarens knapp) och
  // avsluta dagen utan service.
  closeEvening?: boolean;
  // ORDER 268 — hur spelaren svarar på scenariot vid dörren: 'best' är
  // den rimliga spelaren (det svar som lyfter kvällens tema mest, och
  // rätt svar på frågan), 'worst' den svaga. Utelämnat = 'best'.
  // ORDER 270 — samma val gäller kvällens händelser: den rimliga spelaren
  // väljer det bästa svaret i varje steg, den svaga det sämsta (rankedStepOption).
  scenarioAnswer?: ScenarioAnswer;
  // ORDER 280 — Back your knowledge: spelaren startar en egen raket så fort
  // det går (högst BACK.maxPerEvening per kväll), med svaren som i
  // scenarioAnswer (ORDER 305b: säkerheten är borttagen). Utelämnat = ingen
  // egen raket (harnessens spelare gör det inte i slumpmätningen).
  backs?: boolean;
  // ORDER 296c — hovmästarens nålar: 'wise' svarar klokt på varje nål (se
  // wisePinAnswer); utelämnat = Per väljer (det säkra) när tiden går ut.
  pins?: 'wise';
  // ORDER 315a — Åsas erbjudande om nästa steg: 'take' tar det första
  // morgonen det står (förvalt), 'careful' (spelartypen "försiktig") väntar
  // LADDER.carefulWaitDays, 'never' stannar kvar.
  // ORDER 340 B — 'vinbar' tar vinbaren men inte bistron (jämförelsen: sänker bistrosteget resultatet?).
  ladder?: 'take' | 'careful' | 'never' | 'vinbar';
  // ORDER 340 A — lokalen när vinbaren tas över (LADDER_TAKE med lokalen, så att inredningen betalas). Utelämnat: Torget.
  premises?: PremisesId;
  // ORDER 341 C — kvällens läge efter stängningen (det kvällens resultat läser), före END_EVENING.
  onEvening?: (s: SimulationState) => void;
  // ORDER 319b del 2 — det spelaren gör under servicen, varje tick (t.ex. pratar med de nyfikna).
  onTick?: (s: SimulationState) => SimulationState;
}

// ORDER 296c — det kloka svaret på en nål: sätt sällskapet om det finns
// plats, låt sommeliern föreslå flaskan, flytta servitören till baren när den
// inte hinner med, och bjud den som väntat länge på ett glas.
export function wisePinAnswer(s: SimulationState, kind: PinKind): 0 | 1 {
  if (kind === 'door') return s.guests.some((g) => g.state === 'waiting') && seatGroupsFree(s).some((g) => g.free.length > 0) ? 0 : 1;
  return 0;
}

function answerPinsWisely(s: SimulationState): SimulationState {
  for (const p of pinsOf(s).open) s = reducer(s, { type: 'HOST_PIN_ANSWER', id: p.id, answer: wisePinAnswer(s, p.kind) });
  return s;
}

// ORDER 296 — 'half' svarar bäst och sämst vartannat steg (efter raketens
// öppningstid och steg, eller dagen). 'halfRocket' (ORDER 296b) svarar rätt
// på varannan raket hela vägen och fel på den andra, så att hälften av
// raketerna klaras.
// ORDER 296e — 'skill' svarar rätt på varje steg med sannolikheten
// ROCKET_SKILL (förvalt 0,75, Vision Owner 2026-10-03), dragen ur fröet,
// raketen och steget.
// ORDER 314 — 'ignore' (spelartypen "ignorerar") svarar aldrig på en
// situation: tiden går ut och personalen tar över med sin kompetens. På
// scenariot vid dörren (som inte är en situation) svarar den sämst.
// ORDER 306b A10 — 'guess' (spelartypen "gissaren") väljer alltid det längsta alternativet, 'random'
// ett alternativ på måfå (ur fröet, situationen och steget). I ordningskorten lägger båda fyra kort på
// måfå. På scenariot vid dörren svarar de som 'half'.
// ORDER 306b.4 — 'avoid' (spelartypen "undviker längsta") väljer på måfå bland alternativen som inte är
// längst i tecken (alla, om alla är lika långa); ordningskorten och dörren som 'random'.
export type ScenarioAnswer = 'best' | 'worst' | 'half' | 'halfRocket' | 'skill' | 'ignore' | 'guess' | 'random' | 'avoid';
export const ROCKET_SKILL = Number(process.env.ROCKET_SKILL ?? 0.75);
let KVITT_STOP_AFTER = Number(process.env.KVITT_STOP_AFTER ?? 0);
// ORDER 306b A10 — spelartypens val i kvitt eller dubbelt: stanna efter n klarade steg (0 = gå alltid vidare).
export function setKvittStopAfter(n: number): void { KVITT_STOP_AFTER = n; }
function resolveAnswer(answer: ScenarioAnswer, key: number, seed = 0): 'best' | 'worst' {
  if (answer === 'ignore') return 'worst';
  if (answer === 'guess' || answer === 'random' || answer === 'avoid') return Math.round(key) % 2 === 0 ? 'best' : 'worst';
  // Nyckeln börjar med det som skiljer (FNV sprider dåligt när bara slutet gör det).
  if (answer === 'skill') return hashKey(seed, `${Math.round(key * 1000)}|skill`) < ROCKET_SKILL ? 'best' : 'worst';
  return answer === 'half' || answer === 'halfRocket' ? (Math.round(key) % 2 === 0 ? 'best' : 'worst') : answer;
}

export type PlayerPlan = (state: SimulationState) => MorningPlan;

export interface DayRecord {
  dayNumber: number;
  week: number;
  weekday: string;
  cash: number;
  revenue: number;
  guests: number;
  reputation: number;
  medals: SimulationState['medals'];
  credits: SimulationState['knowledgeCredits'];
  // Fylls av ekonomimodulen från etapp 3 (null före).
  floor: number | null;
  businessClass: string | null;
  events: string[];
}

export function tickUntil(s: SimulationState, done: (s: SimulationState) => boolean, answer: ScenarioAnswer = 'best', _backs?: boolean, pins?: 'wise', onTick?: (s: SimulationState) => SimulationState): SimulationState {
  for (let i = 0; i < MAX_TICKS_PER_PHASE && !done(s); i++) {
    s = answerScenario(reducer(s, { type: 'TICK', dt: TICK_DT }), answer);
    if (onTick) s = onTick(s);
    if (pins === 'wise' && (s.day.pins?.open.length ?? 0) > 0) s = answerPinsWisely(s);
  }
  return s;
}

// ORDER 268 — valen rangordnas efter hur de flyttar kvällens tema
// (scenarios.ts `rankedScenarioChoice`, samma som simuleringen läser).
export function rankedChoice(scenarioId: string | null, answer: 'best' | 'worst'): ScenarioChoice {
  return rankedScenarioChoice(scenarioId, answer);
}

// ORDER 268 — spelaren svarar på scenariot vid dörren (ScenarioOverlay:
// första knappen i varje steg, samma som playwright-skripten). Förut
// svarade harnessen aldrig: scenariot stod kvar i 'subject', inga fler
// scenarier fyrades, och deras gäster och kassa uteblev. Mätt från
// reports/order268/save-lordag-vecka1.json: lördagens intäkt 7 140 SEK
// i harnessen mot 17 850 SEK + 8 000 SEK (scenario) i spelarens vy.
// ORDER 306b A10 — gissaren och slumpen. Nyckeln är fröet, situationens öppningstid och steget.
function blindAnswer(s: SimulationState, step: IncidentStep, given: 'guess' | 'random' | 'avoid'): SimulationState {
  const a = s.incidents!.active!;
  const key = `${a.openedAt}|${a.step}|${given}`;
  const draw = (k: string) => hashKey(s.seed ?? 0, `${key}|${k}`);
  if (step.form === 'sequence' && step.sequence) {
    const ids = step.sequence.cards.map((c) => c.id).sort((x, y) => draw(x) - draw(y));
    return reducer(reducer(s, { type: 'SET_INCIDENT_ROW', row: ids.slice(0, step.sequence.slots) }), { type: 'LOCK_INCIDENT_ROW' });
  }
  const open = step.options.filter((o) => !a.struck.includes(o.id) && canAfford(s, o));
  if (open.length === 0) return s;
  const len = (id: string) => step.text.options[id].label.length;
  const longest = Math.max(...open.map((o) => len(o.id)));
  const pool = given === 'avoid' && open.some((o) => len(o.id) < longest) ? open.filter((o) => len(o.id) < longest) : open;
  const pick = given === 'guess'
    ? [...open].sort((x, y) => len(y.id) - len(x.id))[0]
    : pool[Math.min(pool.length - 1, Math.floor(draw('pick') * pool.length))];
  return reducer(s, { type: 'ANSWER_INCIDENT', optionId: pick.id });
}

export function answerScenario(s: SimulationState, given: ScenarioAnswer = 'best'): SimulationState {
  // ORDER 270 — raketens aktuella steg besvaras direkt, som spelaren gör i
  // IncidentCard (samma åtgärd, ANSWER_INCIDENT). Nästa tick svarar på
  // nästa steg. ORDER 310b — svaret avgörs INCIDENTS.verdictSeconds
  // (verkliga sekunder) efter trycket; under väntan svarar harnessen inte.
  const active = s.incidents?.active;
  if (active && given === 'ignore') return s;
  if (active) {
    const incident = incidentById(s.economy.businessClass, active.id);
    // ORDER 305 — kvitt eller dubbelt: KVITT_STOP_AFTER=n stannar och tar
    // potten efter n klarade steg (0, förvalt: går alltid vidare).
    // ORDER 310b — ett låst svar väntar på avgörandet (INCIDENTS.verdictSeconds):
    // spelaren svarar inte igen förrän det har kommit.
    if (active.pending) return s;
    if (active.choosing) return reducer(s, { type: KVITT_STOP_AFTER > 0 && active.step >= KVITT_STOP_AFTER ? 'INCIDENT_STOP' : 'INCIDENT_GO' });
    const step = incident?.steps[active.step ?? 0];
    if (step && (given === 'guess' || given === 'random' || given === 'avoid')) return blindAnswer(s, step, given);
    if (step) {
      return reducer(s, { type: 'ANSWER_INCIDENT', optionId: rankedStepOption(step, resolveAnswer(given, given === 'halfRocket' ? active.openedAt : given === 'skill' ? active.openedAt + (active.step ?? 0) / 10 : active.openedAt + (active.step ?? 0), s.seed ?? 0), active.struck, active.situation) });
    }
  }
  const answer = resolveAnswer(given, s.day.dayNumber);
  switch (s.scenario.phase) {
    case 'subject':
      return reducer(s, { type: 'ADVANCE_SCENARIO_TO_SITUATION' });
    case 'situation':
      return reducer(s, { type: 'RESOLVE_SCENARIO', choice: rankedChoice(s.scenario.scenarioId, answer) });
    case 'question': {
      const q = s.scenario.pendingQuestion;
      if (!q) return s;
      const index = q.options.findIndex((o) => o.correct === (answer === 'best'));
      return reducer(s, { type: 'ANSWER_QUESTION', index: Math.max(0, index) });
    }
    case 'question-explanation':
      return reducer(s, { type: 'ACK_QUESTION_EXPLANATION' });
    default:
      return s;
  }
}

function answer(s: SimulationState, correctCount: number): SimulationState {
  const visit = s.pavilionVisit;
  if (!visit) return s;
  // ORDER 377 — poolen kan innehålla flerval (BankQuestion), förlopp (OrdningQuestion) och
  // bildval (BildvalQuestion); hjälpen i answerVisitHelper hanterar alla tre format.
  for (let i = 0; i < visit.questionIds.length; i++) {
    s = reducer(s, answerCurrentVisit(s, i < correctCount));
    s = reducer(s, { type: 'NEXT_VISIT_QUESTION' });
  }
  return reducer(s, { type: 'CLOSE_VISIT' });
}

// ORDER 315a — Åsas erbjudande på morgonen (samma åtgärd som kortets knapp).
export function answerLadder(s: SimulationState, how: 'take' | 'careful' | 'never' | 'vinbar', premises?: PremisesId): SimulationState {
  const offer = ladderOf(s)?.offer;
  if (!offer || how === 'never' || s.day.period !== 'morning') return s;
  if (how === 'vinbar' && offer.to !== 'vinbar') return s;
  if (how === 'careful' && s.day.dayNumber - offer.offeredOnDay < LADDER.carefulWaitDays) return s;
  return reducer(s, { type: 'LADDER_TAKE', ...(offer.to === 'vinbar' && premises ? { premises } : {}) });
}

// ORDER 316 — fikat efter stängning: spelaren svarar på kvällens dilemma som
// på situationerna (den bästa väl grundat, den sämsta svagt grundat). Den som
// ignorerar svarar inte, och dilemmat räknas som Gå hem när kvällen tar slut.
export function answerFika(s: SimulationState, given: ScenarioAnswer): SimulationState {
  const tonight = fikaTonight(s);
  if (!tonight || tonight.answer !== null || given === 'ignore') return s;
  const dilemma = dilemmaById(tonight.dilemmaId);
  if (!dilemma) return s;
  const want = resolveAnswer(given, s.day.dayNumber + 0.5, s.seed ?? 0) === 'best' ? 'well' : 'weakly';
  const option = dilemma.options.find((o) => o.grade === want) ?? dilemma.options[0];
  return reducer(s, { type: 'FIKA_ANSWER', optionId: option.id });
}

/** ORDER 339 — högst så många baspaket en morgon med stock 'booking'. */
export const STOCK_TO_BOOKING_MAX = 4;

export function playMorning(s: SimulationState, plan: MorningPlan): SimulationState {
  s = answerLadder(s, plan.ladder ?? 'take', plan.premises);
  for (const e of plan.exams ?? []) {
    s = reducer(s, { type: 'VISIT_PAVILION', pavilion: e.pavilion, mode: 'exam' });
    s = answer(s, e.correct);
  }
  for (const p of plan.practice ?? []) {
    s = reducer(s, { type: 'VISIT_PAVILION', pavilion: p, mode: 'practice' });
    s = answer(s, Number.MAX_SAFE_INTEGER);
  }
  for (const id of plan.activities ?? []) s = reducer(s, { type: 'PICK_ACTIVITY', id });
  const pkgs = packagesFor(s.economy.businessClass);
  if (pkgs && (plan.stock ?? 'base') !== 'none') s = reducer(s, { type: 'BUY_PACKAGE', packageId: pkgs.base.id });
  if (pkgs && plan.stock === 'booking') {
    for (let i = 1; i < STOCK_TO_BOOKING_MAX && coverage(s).covers < bookingFor(s).total; i++) s = reducer(s, { type: 'BUY_PACKAGE', packageId: pkgs.base.id });
  }
  // ORDER 360R — foodtruckens lager: BUY_TRUCK_PACK, antal paket per spelartyp.
  // Taket vid luckan är FOODTRUCK.capPerEvening = 75; fördelning över spelartyperna:
  //   under = 2 småpack = 10 portioner (vagnen stänger tidigt varje kväll)
  //   behov = 3 storpack = 60 portioner (nära taket med viss marginal)
  //   over  = 5 storpack = 100 portioner (svinnet biter — 30+ portioner per kväll)
  if (!pkgs && s.economy.businessClass === 'foodtruck' && plan.truckStock) {
    const buys: Record<'none' | 'under' | 'behov' | 'over', Array<'small' | 'large'>> = {
      none: [],
      under: ['small', 'small'],
      behov: ['large', 'large', 'large'],
      over: ['large', 'large', 'large', 'large', 'large']
    };
    for (const pack of buys[plan.truckStock]) s = reducer(s, { type: 'BUY_TRUCK_PACK', pack });
  }
  // ORDER 285 — gårdagens rester: bästa svaret tar vara på dem, det sämsta
  // skickar dem till sopbilen (salvage.ts), som svaren på raketerna.
  if (s.salvage && s.salvage.resolved === null) {
    const group = salvageGroup(s.salvage.dishId);
    if (group) {
      const best = SALVAGE_BEST[group];
      const pick = resolveAnswer(plan.scenarioAnswer ?? 'best', s.day.dayNumber) === 'worst' ? SALVAGE_OPTIONS.find((o) => o !== best)! : best;
      s = reducer(s, { type: 'ANSWER_SALVAGE', optionId: pick });
    }
  }
  const actions = typeof plan.actions === 'function' ? plan.actions(s) : plan.actions ?? [];
  for (const a of actions) s = reducer(s, a);
  // Kvällen stängd eller öppen enligt planen (växeln ligger kvar mellan dagar).
  if (Boolean(plan.closeEvening) !== s.scaleDown.closedDinner) {
    s = reducer(s, { type: 'CLOSE_SERVICE', service: 'dinner' });
  }
  return s;
}

// Spelar en dag från morgon till nästa morgon, i samma rum som spelaren
// ser (roomParity.ts).
export function playDay(s: SimulationState, plan: MorningPlan): { state: SimulationState; guests: number } {
  const day = s.day.dayNumber;
  s = playMorning(s, plan);
  mountRoomLikeScene(s.businessClass, ladderStep(s) === 'bistro' ? 'bistro' : 'winebar');
  const seen = new Set<string>();
  const opened = reducer(s, { type: 'START_SERVICE' });
  if (opened !== s) {
    s = tickUntil(opened, (x) => {
      for (const g of x.guests) seen.add(g.id);
      return x.day.period === 'evening' || x.day.period === 'morning';
    }, plan.scenarioAnswer, plan.backs, plan.pins, plan.onTick);
  } else {
    s = reducer(s, { type: 'CLOSE_DAY' });
  }
  if (s.day.period === 'evening') {
    plan.onEvening?.(s);
    s = answerFika(s, plan.scenarioAnswer ?? 'best');
    s = reducer(s, { type: 'END_EVENING' });
  }
  s = tickUntil(s, (x) => x.day.dayNumber > day && (x.day.period === 'morning'));
  return { state: s, guests: seen.size };
}

export interface HarnessRun {
  seed: number;
  days: DayRecord[];
  final: SimulationState;
}

// Hook för ekonomimodulen (etapp 3): golv och klass per dag.
export interface EconomyReading {
  floor(state: SimulationState): number | null;
  businessClass(state: SimulationState): string | null;
}

// ORDER 265 — golvet och klassen läses ur v1-ekonomin (src/sim/economy.ts).
export const V1_ECONOMY: EconomyReading = {
  floor: (s) => floorSek(s.economy.businessClass, s.medals),
  businessClass: (s) => s.economy.businessClass
};

export function runWeeks(opts: {
  seed: number;
  weeks: number;
  plan: PlayerPlan;
  setup?: (s: SimulationState) => SimulationState;
  economy?: EconomyReading;
}): HarnessRun {
  const economy = opts.economy ?? V1_ECONOMY;
  // ORDER 267 — samma start som spelarens nya spel (rummet följer klassen).
  let s = makeNewGameState(opts.seed);
  if (opts.setup) s = opts.setup(s);
  const days: DayRecord[] = [];
  const totalDays = opts.weeks * WEEK.daysPerWeek;
  for (let i = 0; i < totalDays; i++) {
    const cal = calendarFor(s.day.dayNumber);
    const revenueBefore = s.revenue;
    const streamBefore = s.eventStream.length;
    const { state, guests } = playDay(s, opts.plan(s));
    s = state;
    days.push({
      dayNumber: cal.dayNumber,
      week: cal.absoluteWeek,
      weekday: cal.weekday,
      cash: Math.round(s.cash),
      // state.revenue är i SEK (samma källa som kvällens redovisning,
      // EveningAccountMetrics.revenue).
      revenue: Math.round(s.revenue - revenueBefore),
      guests,
      reputation: Math.round(s.reputation * 1000) / 1000,
      medals: { ...s.medals },
      credits: { ...s.knowledgeCredits },
      floor: economy.floor(s),
      businessClass: economy.businessClass(s),
      events: s.eventStream.slice(streamBefore).filter((e) => e.kind.startsWith('economy_')).map((e) => e.text)
    });
  }
  return { seed: opts.seed, days, final: s };
}

// ORDER 315b — säsongen från foodtrucken, som spelarens flöde: ett nytt spel,
// introduktionen, inträdesprovet (brons i Stensöta) och Åsas erbjudande om
// foodtrucken (LADDER_TAKE). Startkassan är spelets (RISK.startCashSek).
export function startInFoodtruck(seed: number, dayNumber?: number): SimulationState {
  let s = reducer(makeNewGameState(seed), { type: 'BEGIN_INTRODUCTION' });
  s = { ...s, introduction: { practiced: true }, medals: { stensota: 'brons' }, ...(dayNumber !== undefined ? { day: { ...s.day, dayNumber } } : {}) };
  return reducer(s, { type: 'LADDER_TAKE' });
}

// ORDER 388 E + 396 Del 4 + 397 Del 1 — genvägens startläge: ingen medalj,
// hjulet avgör, Magasinsgatan som startplats, shortcutSek lån. Går direkt
// via openFoodtruck eftersom canTakeOffer kräver att provet är avklarat
// (firstExamPassed) vilket inte gäller genvägen.
export function startInFoodtruckShortcut(seed: number, dayNumber?: number): SimulationState {
  let s = reducer(makeNewGameState(seed), { type: 'BEGIN_INTRODUCTION' });
  s = { ...s, introduction: { practiced: true }, medals: {}, ...(dayNumber !== undefined ? { day: { ...s.day, dayNumber } } : {}) };
  // Hoppa över takeOffer-checken och gå rakt till openFoodtruck (genvägen).
  s = openFoodtruck(s);
  s = reducer(s, { type: 'ACKNOWLEDGE_GENVAG' });
  return s;
}
