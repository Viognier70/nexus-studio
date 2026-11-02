// ORDER 296 — kärnan (Vision Owner 2026-10-02): "Föreslå talen (startkapital,
// veckomål, mise en place-tid) och kör harness: en rimlig spelare ska klara
// säsongen, en slarvig ska riskera att stänga." ORDER 296b: "Kör harness med
// fem spelare … och rapportera innan talen låses."
//
// Säsongen (åtta veckor) spelas med spelets egna regler från vecka 1:
// vinbaren, brons i tre, startkassan ur balance.ts RISK (KARNAN_START skriver
// över den), veckomålet, omförhandlingen och stängningen som simuleringen
// räknar dem (sim/economy.ts settleWeek, economy.risk). Ingenting räknas vid
// sidan av spelet: kassan styr också det ekonomiska kapitalet, som får gäster
// att vända vid dörren (cashReading.ts economicReadingNormalised).
//
// Spelarna: se PLANS. Morgnarna sparas för mise en place (sim/miseEnPlace.ts,
// samma plan som morgonens skärm) och ryktet.
//
//   WRITE_REPORTS=1 KARNAN_SEEDS=20 [KARNAN_START=25000] [KARNAN_VARIANT='{"RISK":{...}}'] npx vitest run src/strategic/testHarness/__tests__/order296Karnan.test.ts

import { afterWorkAvailable, playerTruckSpotOf, truckNightsBefore, truckRegularsTonight, truckSpotFeeSek, truckSpotOpen, TRUCK_SPOT_IDS, TRUCK_SPOTS, type PremisesId, type TruckSpotId } from '../../../sim/districts';
import { rankedVillage } from '../../scenario/CompareScreen';
import { PLAYER_VENUE } from '../../../sim/village';
import { describe, expect, it } from 'vitest';
import { makeNewGameState } from '../../simulation/model';
import { playDay, playMorning, startInFoodtruck, type MorningPlan } from '../weekHarness';
import { weakMorning } from '../scenarios';
import { PLAYERS } from '../randomness';
import { calendarFor, firstDayOfWeek } from '../../../sim/calendar';
import { coverage } from '../../simulation/morningBuy';
import { bookingFor } from '../../simulation/guestTypes';
import type { MedalLevelId, PavilionKey, SimAction, SimulationState } from '../../types';
import { misePlan } from '../../../sim/miseEnPlace';
import { EXAM } from '../../../sim/balance';
import { hashKey } from '../../util/hash';
import { reputationHoldsGuests } from '../../simulation/arrivals';
import { AFTER_WORK, TASTING } from '../../../sim/balance';
import { conceptTonight } from '../../simulation/guestTypes';
import { staffKnows } from '../../../sim/staffCondition';
import { depositSek, purchaseLoanSek } from '../../../sim/ladder';
import { computeValuation } from '../../simulation/valuation';
import { premisesMisfit } from '../../../sim/village';

type PlayerId = 'mentorn' | 'klok' | 'per' | 'stjarna' | 'rimlig' | 'halva' | 'halvbra' | 'slarvig' | 'enkel' | 'bistro' | 'soigne' | 'ignorerar' | 'ignorerarUtbildad' | 'forsiktig' | 'lasare' | 'mentornVinbar';
// ORDER 314 — "ignorerar" svarar aldrig (personalen tar över); den
// utbildade lär personalen vin, mat och service med morgonens satsningar
// (balance.ts STAFF_CONDITION.trainingActivities) tills alla kan sitt område.
const TRAINING = ['wine-tasting', 'guest-chef', 'train-service'] as const;
const TRAINING_AREA: Record<(typeof TRAINING)[number], string> = { 'wine-tasting': 'vin', 'guest-chef': 'mat', 'train-service': 'service' };
const untrained = (s: SimulationState) => TRAINING.filter((id) => !staffKnows(s, TRAINING_AREA[id])).slice(0, 2);
// Den rimliga köper baspaketet bara när lagret inte räcker till bokningen
// (fyller på); mentorn köper det varje morgon och svarar bäst; den halva
// svarar rätt på varannan raket hela vägen; den halvbra svarar alltid fel;
// den slarviga köper för lite och svarar fel (scenarios.ts weakMorning).
const TOP_UP_SHARE = 1.1;
// Den extra handen (kärnan punkt 5): de som planerar tar in den när
// förberedelsen inte hinns (sim/miseEnPlace.ts misePlan, samma som morgonens
// skärm visar); den slarviga gör det aldrig.
const hand = (s: SimulationState) => (misePlan(s).backlogMin > 0 ? [{ type: 'HIRE_PREP_HAND' as const }] : []);
// ORDER 296c — den kloka i butiken: köper det den har råd med i den här
// ordningen (det som ger mest i vinbaren först) och lägger de bästa i facket.
const WISE_SHOP = ['menuStory', 'sommBottle', 'fastPass', 'regulars', 'chefsTable', 'wineTasting', 'leftovers', 'mise', 'lova', 'birthday', 'signature', 'allergen', 'critic'];
const wiseShop = (): SimAction[] => [
  ...WISE_SHOP.map((id) => ({ type: 'SHOP_BUY' as const, id })),
  ...WISE_SHOP.map((id) => ({ type: 'SHOP_SLOT' as const, id, on: false })),
  ...WISE_SHOP.map((id) => ({ type: 'SHOP_SLOT' as const, id, on: true }))
];
// Vägen mot stjärnan: silver i två paviljonger (Teatern är låst till dess),
// sedan Teatern brons, silver och guld. Ett prov om morgonen, med
// spelarens kunskap (STAR_SKILL; sex rätt av åtta ger medaljen).
const STAR_PATH: { pavilion: PavilionKey; level: MedalLevelId }[] = [
  { pavilion: 'stensota', level: 'silver' },
  { pavilion: 'metodkoket', level: 'silver' },
  { pavilion: 'gastronomiskateatern', level: 'brons' },
  { pavilion: 'gastronomiskateatern', level: 'silver' },
  { pavilion: 'gastronomiskateatern', level: 'guld' }
];
// Spelarens kunskap: varje fråga rätt med den här sannolikheten (Teatern är
// svårare). Antalet rätt dras ur fröet och dagen, så att proven ibland går
// fel som för en riktig spelare; sex av åtta ger medaljen (balance.ts EXAM).
const STAR_SKILL = { other: Number(process.env.STAR_SKILL ?? 0.65), theatre: Number(process.env.STAR_SKILL_THEATRE ?? 0.55) };
const RANK: Record<string, number> = { brons: 1, silver: 2, guld: 3, platina: 4 };
function correctCount(s: SimulationState, p: number): number {
  let n = 0;
  // Nyckeln börjar med det som skiljer (FNV sprider dåligt när bara slutet gör det).
  for (let i = 0; i < EXAM.questionsDrawn; i++) if (hashKey(s.seed ?? 0, `${i * 7919 + s.day.dayNumber}|exam`) < p) n++;
  return n;
}
// ORDER 315c — vägen till bistron (balance.ts LADDER.requirements.bistro): silver i Metodköket
// och brons i Stensöta. Den kloka och mentorn tar dem (Anders 2026-10-07: "nå bistron och vara
// bland de tre bästa"), med kunskapen LADDER_SKILL.
const BISTRO_PATH: { pavilion: PavilionKey; level: MedalLevelId }[] = [
  { pavilion: 'stensota', level: 'brons' },
  { pavilion: 'metodkoket', level: 'silver' }
];
const LADDER_SKILL = Number(process.env.LADDER_SKILL ?? 0.8);
function nextBistroExam(s: SimulationState): MorningPlan['exams'] {
  const next = BISTRO_PATH.find((p) => (RANK[s.medals[p.pavilion] ?? ''] ?? 0) < RANK[p.level]);
  return next ? [{ pavilion: next.pavilion, correct: correctCount(s, LADDER_SKILL) }] : [];
}
function nextStarExam(s: SimulationState): MorningPlan['exams'] {
  const next = STAR_PATH.find((p) => (RANK[s.medals[p.pavilion] ?? ''] ?? 0) < RANK[p.level]);
  if (!next) return [];
  return [{ pavilion: next.pavilion, correct: correctCount(s, next.pavilion === 'gastronomiskateatern' ? STAR_SKILL.theatre : STAR_SKILL.other) }];
}
// ORDER 307 (ORDER 304 §7) — konceptet: två spelare som köper en enkel
// respektive soigné varukorg varje morgon (sim/goods.ts conceptOf), med
// ROCKET_SKILL rätt per steg. Korgarna ger nivån 0,31 och 1,48 på skalan 0–2.
const SIMPLE_BASKET: Record<string, number> = { 'root-soup': 14, 'lentil-plate': 12, 'chicken-plate': 8, 'dairy-dessert': 6, 'lingon-sorbet': 4, 'beer-pairing': 20, 'alcohol-free-glass': 8, 'house-wine-glass': 10 };
const SOIGNE_BASKET: Record<string, number> = { 'game-plate': 16, 'lamb-plate': 12, 'chanterelle-toast': 8, 'fine-wine-glass': 30, 'fine-wine-bottle': 4, 'alcohol-free-glass': 6 };
const PLANS: Record<PlayerId, (s: SimulationState) => MorningPlan> = {
  // ORDER 307b — den som kan: väljer klokt i butiken och på nålarna och gör
  // proven mot guld i Teatern, som stjärnjägaren (bistro med 0,85 = stjärnjägaren).
  enkel: (s0) => ({ stock: 'none', scenarioAnswer: 'skill', pins: 'wise', exams: nextStarExam(s0), actions: (s) => [...wiseShop(), { type: 'BUY_ITEMS', items: SIMPLE_BASKET }, ...hand(s)] }),
  // ORDER 307b — bistro: baspaketet (nivå 0,74) med ROCKET_SKILL rätt per steg.
  bistro: (s0) => ({ scenarioAnswer: 'skill', pins: 'wise', exams: nextStarExam(s0), actions: (s) => [...wiseShop(), ...hand(s)] }),
  soigne: (s0) => ({ stock: 'none', scenarioAnswer: 'skill', pins: 'wise', exams: nextStarExam(s0), actions: (s) => [...wiseShop(), { type: 'BUY_ITEMS', items: SOIGNE_BASKET }, ...hand(s)] }),
  // ORDER 339 — mentorn köper in efter kvällens bokning (weekHarness.ts stock 'booking'), också i en större lokal.
  mentorn: (s0) => ({ stock: 'booking', actions: hand, exams: nextBistroExam(s0) }),
  // ORDER 296c (Vision Owner 2026-10-02): "en spelare som väljer klokt på
  // nålarna och i butiken, och en som låter Per välja allt". Båda har
  // mentorns morgon; Per-spelaren är densamma som mentorns.
  klok: (s0) => ({ actions: (s) => [...wiseShop(), ...hand(s)], pins: 'wise', exams: nextBistroExam(s0) }),
  per: () => ({ actions: hand }),
  // ORDER 296d (Vision Owner 2026-10-02): "en spelare som siktar på stjärnan:
  // tar paviljongerna mot guld i Teatern och väljer klokt." Som den kloka,
  // och ett prov om morgonen tills guld i Teatern (STAR_PATH).
  // ORDER 296e: svarar rätt på varje raketsteg med sannolikheten 0,75 ('skill').
  stjarna: (s) => ({ actions: (x) => [...wiseShop(), ...hand(x)], pins: 'wise', exams: nextStarExam(s), scenarioAnswer: 'skill' }),
  rimlig: (s) => ({ stock: coverage(s).covers >= bookingFor(s).total * TOP_UP_SHARE ? 'none' : 'base', actions: hand }),
  // ORDER 296b: varannan raket rätt hela vägen ('half' växlade per steg och
  // klarade nästan ingen raket).
  halva: () => ({ scenarioAnswer: 'halfRocket', actions: hand }),
  halvbra: () => ({ scenarioAnswer: 'worst', actions: hand }),
  slarvig: () => weakMorning(),
  ignorerar: () => ({ scenarioAnswer: 'ignore', actions: hand }),
  ignorerarUtbildad: (s) => ({ scenarioAnswer: 'ignore', activities: [...untrained(s)], actions: hand }),
  // ORDER 315a — "försiktig": som stjärnjägaren, men väntar en vecka med Åsas erbjudande.
  forsiktig: (s) => ({ actions: (x) => [...wiseShop(), ...hand(x)], pins: 'wise', exams: nextStarExam(s), scenarioAnswer: 'skill', ladder: 'careful' }),
  // ORDER 340 B — mentorn som stannar i vinbaren (tar inte bistron): bistrosteget får inte ge den starka spelaren mindre.
  mentornVinbar: (s0) => ({ stock: 'booking', actions: hand, exams: nextBistroExam(s0), ladder: 'vinbar' }),
  // ORDER 340 A — den som läser kvarteret (KVARTEREN_KONKURRENSEN_SPELLAGEN.md §1–2): mentorns morgon, och det lokalens
  // kvarter vill ha. Studentkvarteret (källaren): AW på vardagarna. Gästgivaregården (salongen, kräsna gäster som läser
  // helheten): klokt i butiken och på nålarna och kunskapen i svaren. Campus (Flygeln, läser medaljerna): proven mot
  // stjärnan. Torget: som mentorn.
  lasare: (s0) => {
    const base: MorningPlan = { stock: 'booking', actions: hand, exams: nextBistroExam(s0) };
    if (PREMISES_ROW === 'kallaren') return { ...base, activities: afterWorkAvailable(s0) ? [AFTER_WORK.activityId] : [] };
    if (PREMISES_ROW === 'salongen') return { ...base, actions: (s) => [...wiseShop(), ...hand(s)], pins: 'wise', scenarioAnswer: 'skill' };
    if (PREMISES_ROW === 'glashornet') return { ...base, exams: nextStarExam(s0) };
    return base;
  }
};

// ORDER 298b — KARNAN_TASTING=1: spelaren köper "Provsmakning på torget" de
// morgnar raden "Lugn kväll" står (arrivals.ts reputationHoldsGuests), som
// morgonens skärm föreslår.
const TASTING_ON = process.env.KARNAN_TASTING === '1';
function withTasting(s: SimulationState, plan: MorningPlan): MorningPlan {
  if (!TASTING_ON || !reputationHoldsGuests(s)) return plan;
  return { ...plan, activities: [...(plan.activities ?? []), TASTING.activityId] };
}

// ORDER 334 A — KARNAN_AW=1: spelaren har AW i källaren de morgnar det går (lokalen och vardagen,
// sim/districts.ts afterWorkAvailable), som morgonens lista visar det.
const AW_ON = process.env.KARNAN_AW === '1';
function withAfterWork(s: SimulationState, plan: MorningPlan): MorningPlan {
  if (!AW_ON || !afterWorkAvailable(s)) return plan;
  return { ...plan, activities: [...(plan.activities ?? []), AFTER_WORK.activityId] };
}

interface Week { week: number; credits: number; resultSek: number; revenueSek: number; rentSek: number; wagesSek: number; cashEnd: number; targetSek: number; targetHit: boolean; renegotiatedNow: boolean; closedNow: boolean }
interface Morning { week: number; weekday: string; needMin: number; capacityMin: number; backlogMin: number; hand: boolean; booked: number; rep: number; concept: string | null }

// ORDER 315c — säsongen börjar som spelarens: i foodtrucken efter inträdesprovet (Åsas
// erbjudande, startInFoodtruck), med baslinjens medaljer. KARNAN_START=vinbar ger den
// tidigare starten i vinbaren.
const START_IN = process.env.KARNAN_START ?? 'foodtruck';
// ORDER 332 G — KARNAN_TRUCK_SPOT=sjon ställer vagnen på en av de fem platserna varje morgon den är öppen (annars
// Torget), som spelaren gör i morgonrutan. Utan den står vagnen på Torget som förut.
const TRUCK_SPOT = (process.env.KARNAN_TRUCK_SPOT ?? null) as TruckSpotId | null;
// ORDER 333 D — KARNAN_PREMISES=kallaren: vinbaren (och bistron) står i en av lokalerna från övertagandet, som
// spelaren väljer i erbjudandet. Utan den Torget som förut.
const PREMISES_ROW = (process.env.KARNAN_PREMISES ?? null) as PremisesId | null;
const TAKEOVER_WEEK = process.env.KARNAN_TAKEOVER_WEEK ? Number(process.env.KARNAN_TAKEOVER_WEEK) : null;
// ORDER 341 C — KARNAN_MOVE_AFTER=3 KARNAN_MOVE_TO=torget: spelaren flyttar krogen (MOVE_PREMISES) morgonen efter så
// många kvällar i rad där kvällens resultat sa att lokalen inte passar (sim/village.ts premisesMisfit).
const MOVE_AFTER = process.env.KARNAN_MOVE_AFTER ? Number(process.env.KARNAN_MOVE_AFTER) : null;
const MOVE_TO = (process.env.KARNAN_MOVE_TO ?? 'torget') as PremisesId;
// Från den här veckan räknas platsen i byn (efter stegen i foodtrucken och vinbaren).
const TOP_FROM_WEEK = 4;

// ORDER 341 A, 342 A/B — eget kapital = kassan + verksamhetens värde enligt valuation.ts computeValuation (kSEK, här
// kronor). Värdet är redan materiellt + nivån + goodwill − skulden. Delarna sparas var för sig.
function equityOf(s: SimulationState) {
  const v = computeValuation(s);
  const k = (x: number) => Math.round(x * 1000);
  return {
    cash: Math.round(s.cash), tangible: k(v.tangible), level: k(v.level), goodwill: k(v.goodwill), debt: k(v.debt), value: k(v.value),
    inventory: k(v.parts.inventory), equipment: k(v.parts.equipment), fitOut: k(v.parts.fitOut), refit: k(v.parts.refit),
    goodwillShare: Math.round(v.goodwillParts.share * 100) / 100, weeklyEarningsSek: Math.round(v.goodwillParts.weeklyEarningsSek),
    tier: v.tier, equity: Math.round(s.cash + v.value * 1000)
  };
}

function season(seed: number, player: PlayerId, weeks: number, start: number | null) {
  let s: SimulationState = START_IN === 'foodtruck' ? startInFoodtruck(seed, firstDayOfWeek(1)) : makeNewGameState(seed);
  s = { ...s, ...(start !== null ? { cash: start } : {}), medals: { ...PLAYERS.baseline }, day: { ...s.day, dayNumber: firstDayOfWeek(1) } };
  const startCash = s.cash;
  // ORDER 342 B — eget kapital när säsongen börjar (kassan + värdet), för förändringen under säsongen.
  const startEquity = equityOf(s);
  const out: Week[] = [];
  const mornings: Morning[] = [];
  let weekStartCash = s.cash;
  let lastWeek = -1;
  // ORDER 296d — stjärnan: första veckan den delades ut, veckan med guld i
  // Teatern, och nivån vid varje avräkning.
  let starWeek: number | null = null;
  let goldWeek: number | null = null;
  let tastings = 0;
  const starWeeks: { week: number; held: boolean; reputation: number; judgement: number; stepShare: number; rockets: number }[] = [];
  // ORDER 315c — spelarens plats i byn varje kväll (kvällens jämförelse: nöjda gäster, sedan intäkten;
  // scenario/CompareScreen.tsx rankedVillage), från veckoavräkningens kvällar.
  const villageRanks: { week: number; rank: number; of: number }[] = [];
  // ORDER 332 H — vagnens kvällar: platsen, kvarteret, intäkten och avgiften (state.revenue före och efter dagen).
  const truckEvenings: { week: number; weekday: string; spot: TruckSpotId; district: string; revenueSek: number; feeSek: number; night: number; regulars: number }[] = [];
  // ORDER 334 A — morgnarna med AW i källaren.
  let afterWorks = 0;
  // ORDER 341 C — kvällarna där kvällens resultat sa att lokalen inte passar, den första veckan, i rad, och flyttarna.
  let misfits = 0, misfitRow = 0, firstMisfitWeek: number | null = null;
  // ORDER 342 C — skälet: veckan täckte inte hyran (rent) eller samma grupp tre kvällar i rad (streak).
  const misfitCauses = { rent: 0, streak: 0 };
  const moves: { week: number; to: PremisesId }[] = [];
  for (let d = 0; d < weeks * 7; d++) {
    const cal = calendarFor(s.day.dayNumber);
    if (TRUCK_SPOT && s.economy.businessClass === 'foodtruck' && cal.isServiceDay) {
      s = { ...s, economy: { ...s.economy, truckSpot: truckSpotOpen(TRUCK_SPOT, s.day.dayNumber) ? TRUCK_SPOT : 'torget' } };
    }
    // ORDER 340 A — lokalen väljs när vinbaren tas över (plan.premises → LADDER_TAKE), så att inredningen betalas.
    // ORDER 340 E — KARNAN_TAKEOVER_WEEK: alla tar över vinbaren den veckans första servicemorgon (Åsas erbjudande
    // utan kraven), också de som annars aldrig når den, så att alla spelartyper kan mätas i lokalerna.
    if (TAKEOVER_WEEK !== null && cal.week >= TAKEOVER_WEEK && cal.isServiceDay && s.economy.businessClass === 'foodtruck' && !s.ladder?.offer) {
      s = { ...s, ladder: { ...s.ladder!, offer: { to: 'vinbar', depositSek: depositSek('vinbar', s.medals), loanSek: purchaseLoanSek('vinbar'), state: 'offered', offeredOnDay: s.day.dayNumber } } };
    }
    const truckTonight = s.economy.businessClass === 'foodtruck' && cal.isServiceDay ? playerTruckSpotOf(s) : null;
    const revenueBefore = s.revenue;
    const base = { ...PLANS[player](s), ...(PREMISES_ROW ? { premises: PREMISES_ROW } : {}) };
    const moveNow = MOVE_AFTER !== null && misfitRow >= MOVE_AFTER && s.economy.businessClass === 'vinbar' && s.economy.premises !== MOVE_TO;
    const plan0: MorningPlan = {
      ...base,
      ...(moveNow ? { actions: (x: SimulationState) => [{ type: 'MOVE_PREMISES' as const, premises: MOVE_TO }, ...(typeof base.actions === 'function' ? base.actions(x) : base.actions ?? [])] } : {}),
      onEvening: (x) => {
        const mf = premisesMisfit(x);
        if (mf) misfitCauses[mf.cause]++;
        if (mf) { misfits++; misfitRow++; if (firstMisfitWeek === null) firstMisfitWeek = calendarFor(x.day.dayNumber).week; } else misfitRow = 0;
      }
    };
    if (moveNow) { moves.push({ week: cal.week, to: MOVE_TO }); misfitRow = 0; }
    const plan = withAfterWork(s, withTasting(s, plan0));
    if (plan.activities?.includes(TASTING.activityId)) tastings++;
    if (plan.activities?.includes(AFTER_WORK.activityId)) afterWorks++;
    // ORDER 334 B — kvällen i ordningen på platsen och stamgästerna (sim/districts.ts), före dagen.
    const nightTonight = truckTonight ? truckNightsBefore(s, truckTonight) : 0;
    const regularsTonight = truckTonight ? truckRegularsTonight({ ...s, economy: { ...s.economy, truckSpot: truckTonight } }) : 0;
    if (cal.isServiceDay && s.economy.businessClass) {
      const m = playMorning(s, plan);
      const mp = misePlan(m);
      mornings.push({ week: cal.week, weekday: cal.weekday, needMin: mp.needMin, capacityMin: mp.capacityMin, backlogMin: mp.backlogMin, hand: mp.extraHand, booked: mp.booked, rep: s.reputation, concept: conceptTonight(m) });
    }
    s = playDay(s, plan).state;
    if (truckTonight) truckEvenings.push({ week: cal.week, weekday: cal.weekday, spot: truckTonight, district: TRUCK_SPOTS[truckTonight].district, revenueSek: Math.round(s.revenue - revenueBefore), feeSek: truckSpotFeeSek(truckTonight), night: nightTonight, regulars: regularsTonight });
    const st = s.economy.lastSettlement;
    if (st && st.week !== lastWeek) {
      lastWeek = st.week;
      out.push({
        week: st.week,
        credits: s.knowledgeCredits.episteme + s.knowledgeCredits.techne + s.knowledgeCredits.phronesis,
        resultSek: Math.round(s.cash - weekStartCash),
        revenueSek: st.revenueSek,
        rentSek: st.rentSek ?? 0,
        wagesSek: st.wagesSek ?? 0,
        cashEnd: Math.round(s.cash),
        targetSek: st.targetSek ?? 0,
        targetHit: !!st.targetHit,
        renegotiatedNow: !!st.renegotiatedNow,
        closedNow: !!st.closedNow
      });
      weekStartCash = s.cash;
      if (st.star?.earnedNow && starWeek === null) starWeek = st.week;
      if (goldWeek === null && s.medals.gastronomiskateatern === 'guld') goldWeek = st.week;
      for (const ev of st.evenings ?? []) {
        if (!ev.village || ev.village.length < 2) continue;
        const ranked = rankedVillage(ev.village);
        const at = ranked.findIndex((r) => r.id === PLAYER_VENUE);
        if (at >= 0) villageRanks.push({ week: st.week, rank: at + 1, of: ranked.length });
      }
      starWeeks.push({ week: st.week, held: !!st.star?.held, reputation: +(st.star?.reputation ?? 0).toFixed(3), judgement: +(st.star?.judgement ?? 0).toFixed(2), stepShare: +(st.star?.stepShare ?? 0).toFixed(2), rockets: st.star?.rockets ?? 0 });
      if (st.closedNow) break;
    }
  }
  // ORDER 315a — veckan då stegen nåddes (sim/ladder.ts reachedOnDay).
  const reached = s.ladder?.reachedOnDay ?? {};
  const weekOf = (d: number | undefined) => (d === undefined ? null : calendarFor(d).absoluteWeek);
  const ladderWeeks = { vinbar: weekOf(reached.vinbar), bistro: weekOf(reached.bistro), step: s.ladder?.step ?? s.economy.businessClass };
  // ORDER 341 A, 342 B — eget kapital vid säsongens slut (equityOf) och förändringen under säsongen.
  const equity = { ...equityOf(s), start: startEquity.equity, change: equityOf(s).equity - startEquity.equity };
  return { misfits, misfitCauses, firstMisfitWeek, moves, equity, villageRanks, ladderWeeks, startCash, weeks: out, mornings, closedWeek: s.economy.risk?.closedWeek ?? null, renegotiated: !!s.economy.risk?.renegotiated, owned: s.shop?.owned ?? [], star: !!s.star?.held, starWeek, goldWeek, starWeeks, tastings, afterWorks, truckEvenings, following: s.economy.followingRegulars ?? 0 };
}

describe.skipIf(!process.env.KARNAN_SEEDS)('ORDER 296 — kärnans tal', () => {
  it('säsongen för fem spelare med spelets regler', async () => {
    const seeds = Array.from({ length: Number(process.env.KARNAN_SEEDS ?? 4) }, (_, i) => i + 1);
    const start = process.env.KARNAN_START ? Number(process.env.KARNAN_START) : null;
    const weeks = Number(process.env.KARNAN_WEEKS ?? 8);
    // Prövning av tal i minnet: KARNAN_VARIANT='{"INCIDENTS":{"wrongCashShare":1}}'.
    const balance = await import('../../../sim/balance');
    for (const [k, v] of Object.entries(JSON.parse(process.env.KARNAN_VARIANT ?? '{}') as Record<string, Record<string, unknown>>)) Object.assign((balance as unknown as Record<string, Record<string, unknown>>)[k], v);
    const all: PlayerId[] = ['mentorn', 'klok', 'per', 'stjarna', 'rimlig', 'halva', 'halvbra', 'slarvig', 'enkel', 'bistro', 'soigne', 'ignorerar', 'ignorerarUtbildad', 'forsiktig', 'lasare', 'mentornVinbar'];
    // KARNAN_PLAYERS=halva,rimlig kör bara de spelarna (kalibreringen).
    const players = process.env.KARNAN_PLAYERS ? all.filter((p) => process.env.KARNAN_PLAYERS!.split(',').includes(p)) : all;
    const result: Record<string, unknown> = {};
    for (const p of players) {
      const runs = seeds.map((seed) => ({ seed, ...season(seed, p, weeks, start) }));
      const mean = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length));
      const byWeek = Array.from({ length: weeks }, (_, i) => {
        const ws = runs.map((r) => r.weeks[i]).filter(Boolean);
        return { week: i + 1, n: ws.length, meanResultSek: mean(ws.map((w) => w.resultSek)), meanRevenueSek: mean(ws.map((w) => w.revenueSek)), meanCashEnd: mean(ws.map((w) => w.cashEnd)), meanCredits: mean(ws.map((w) => w.credits)), targetHit: ws.filter((w) => w.targetHit).length, rentSek: ws[0]?.rentSek ?? 0 };
      });
      const allMornings = runs.flatMap((r) => r.mornings);
      const repByWeek = Array.from({ length: weeks }, (_, i) => {
        const ms = allMornings.filter((x) => x.week === i + 1);
        const at = (wd: string) => +(ms.filter((x) => x.weekday === wd).reduce((a, x) => a + x.rep, 0) / Math.max(1, ms.filter((x) => x.weekday === wd).length)).toFixed(3);
        return { week: i + 1, mon: at('mon'), sat: at('sat') };
      });
      // Mise en place per veckodag, ur spelets plan (sim/miseEnPlace.ts).
      const mise = Object.fromEntries(['mon', 'tue', 'wed', 'thu', 'fri', 'sat'].map((wd) => {
        const r = allMornings.filter((x) => x.weekday === wd);
        return [wd, { meanNeedMin: mean(r.map((x) => x.needMin)), meanCapacityMin: mean(r.map((x) => x.capacityMin)), handShare: Math.round((r.filter((x) => x.hand).length / Math.max(1, r.length)) * 100) / 100, meanBacklogMin: mean(r.map((x) => x.backlogMin)) }];
      }));
      result[p] = {
        closed: runs.filter((r) => r.closedWeek !== null).length,
        closedWeeks: runs.map((r) => r.closedWeek).filter((w): w is number => w !== null),
        renegotiated: runs.filter((r) => r.renegotiated).length,
        lowestCash: Math.min(...runs.flatMap((r) => r.weeks.map((w) => w.cashEnd))),
        meanCashEnd: mean(runs.map((r) => r.weeks[r.weeks.length - 1]?.cashEnd ?? r.startCash)),
        // ORDER 341 A — eget kapital vid säsongens slut och delarna (kronor, medel över fröna).
        meanEquity: mean(runs.map((r) => r.equity.equity)),
        // ORDER 341 C — kvällarna där lokalen inte passade, den första veckan (median), och flyttarna.
        meanMisfits: Math.round((runs.reduce((a, r) => a + r.misfits, 0) / runs.length) * 10) / 10,
        firstMisfitWeeks: runs.map((r) => r.firstMisfitWeek as number | null).filter((w): w is number => w !== null),
        moved: runs.filter((r) => r.moves.length > 0).length,
        moveWeeks: runs.map((r) => r.moves[0]?.week ?? null).filter((w): w is number => w !== null),
        meanEquityParts: Object.fromEntries((['cash', 'tangible', 'level', 'goodwill', 'debt', 'value', 'inventory', 'equipment', 'fitOut', 'refit', 'weeklyEarningsSek'] as const).map((key) => [key, mean(runs.map((r) => r.equity[key]))])),
        // ORDER 342 B — eget kapital när säsongen började och förändringen under säsongen (medel över fröna).
        meanEquityStart: mean(runs.map((r) => r.equity.start)),
        meanEquityChange: mean(runs.map((r) => r.equity.change)),
        meanGoodwillShare: Math.round((runs.reduce((a, r) => a + r.equity.goodwillShare, 0) / runs.length) * 100) / 100,
        // ORDER 342 C — raden om lokalen per skäl (medel kvällar per säsong).
        meanMisfitCauses: { rent: Math.round((runs.reduce((a, r) => a + r.misfitCauses.rent, 0) / runs.length) * 10) / 10, streak: Math.round((runs.reduce((a, r) => a + r.misfitCauses.streak, 0) / runs.length) * 10) / 10 },
        targetHitShare: Math.round((runs.flatMap((r) => r.weeks).filter((w) => w.targetHit).length / Math.max(1, runs.flatMap((r) => r.weeks).length)) * 100) / 100,
        meanTastings: Math.round((runs.reduce((a, r) => a + r.tastings, 0) / runs.length) * 10) / 10,
        meanAfterWorks: Math.round((runs.reduce((a, r) => a + r.afterWorks, 0) / runs.length) * 10) / 10,
        // ORDER 336 C — stamgästerna från Magasinsgatan som följde med till vinbaren.
        meanFollowing: Math.round((runs.reduce((a, r) => a + r.following, 0) / runs.length) * 10) / 10,
        meanOwned: Math.round((runs.reduce((a, r) => a + r.owned.length, 0) / runs.length) * 10) / 10,
        // ORDER 315a — stegen: hur många som nådde vinbaren och bistron, och veckorna.
        ladder: {
          reachedVinbar: runs.filter((r) => r.ladderWeeks.vinbar !== null).length,
          reachedBistro: runs.filter((r) => r.ladderWeeks.bistro !== null).length,
          vinbarWeeks: runs.map((r) => r.ladderWeeks.vinbar).filter((w): w is number => w !== null),
          bistroWeeks: runs.map((r) => r.ladderWeeks.bistro).filter((w): w is number => w !== null),
          finalSteps: runs.map((r) => r.ladderWeeks.step)
        },
        // ORDER 315c — "bland de tre bästa": andelen kvällar från vecka TOP_FROM_WEEK där spelaren
        // är bland de tre främsta i byn, och medelplatsen.
        village: (() => {
          const late = runs.flatMap((r) => r.villageRanks.filter((v) => v.week >= TOP_FROM_WEEK));
          return { evenings: late.length, topThreeShare: late.length ? +(late.filter((v) => v.rank <= 3).length / late.length).toFixed(2) : null, meanRank: late.length ? +(late.reduce((a, v) => a + v.rank, 0) / late.length).toFixed(2) : null };
        })(),
        stars: runs.filter((r) => r.star).length,
        starEarned: runs.filter((r) => r.starWeek !== null).length,
        starWeeks: runs.map((r) => r.starWeek).filter((w): w is number => w !== null),
        goldWeeks: runs.map((r) => r.goldWeek),
        meanRepAtSettlement: Array.from({ length: weeks }, (_, i) => { const xs = runs.map((r) => r.starWeeks[i]?.reputation).filter((x): x is number => x !== undefined); return +(xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)).toFixed(3); }),
        meanJudgement: Array.from({ length: weeks }, (_, i) => { const xs = runs.map((r) => r.starWeeks[i]?.judgement).filter((x): x is number => x !== undefined); return +(xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)).toFixed(2); }),
        // ORDER 307 — kvällarnas koncept (andel per koncept).
        concepts: Object.fromEntries(['enkel', 'bistro', 'soigne'].map((c) => [c, Math.round((allMornings.filter((x) => x.concept === c).length / Math.max(1, allMornings.length)) * 100) / 100])),
        // ORDER 332 H — vagnens kvällar per plats: antal, intäkt per kväll och avgift per kväll.
        truckBySpot: Object.fromEntries(TRUCK_SPOT_IDS.map((id) => {
          const ev = runs.flatMap((r) => r.truckEvenings).filter((e) => e.spot === id);
          // ORDER 334 B — intäkten efter hur många kvällar vagnen stått där förut (0–4, 5–9, 10–19, 20+), och stamgästerna.
          const bands = [[0, 4], [5, 9], [10, 19], [20, 999]] as const;
          const byNight = Object.fromEntries(bands.map(([a, b]) => { const xs = ev.filter((e) => e.night >= a && e.night <= b); return [`${a}-${b === 999 ? '' : b}`, { evenings: xs.length, meanRevenueSek: mean(xs.map((e) => e.revenueSek)), meanRegulars: mean(xs.map((e) => e.regulars)) }]; }));
          return [id, { district: TRUCK_SPOTS[id].district, evenings: ev.length, meanRevenueSek: mean(ev.map((e) => e.revenueSek)), meanFeeSek: mean(ev.map((e) => e.feeSek)), byNight }];
        })),
        byWeek, repByWeek, mise, runs
      };
    }
    if (process.env.WRITE_REPORTS === '1') {
      const { mkdirSync, writeFileSync } = await import('node:fs');
      const { dirname, resolve } = await import('node:path');
      const { fileURLToPath } = await import('node:url');
      const out = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports', process.env.REPORT_ORDER ?? 'order296');
      mkdirSync(out, { recursive: true });
      writeFileSync(resolve(out, process.env.KARNAN_OUT ?? 'karnan.json'), JSON.stringify({ truckSpot: TRUCK_SPOT, premises: PREMISES_ROW, takeoverWeek: TAKEOVER_WEEK, tasting: TASTING_ON, definition: 'Säsongen med spelets regler (balance.ts RISK): startkassan, veckomålet på intäkten, omförhandlingen och stängningen räknas av simuleringen (sim/economy.ts settleWeek). resultSek = kassans förändring vecka till vecka. Mise en place ur sim/miseEnPlace.ts misePlan (behov, hinns, eftersläp i spelminuter, och den extra handen).', start, variant: process.env.KARNAN_VARIANT ?? null, seeds, weeks, players: result }, null, 2) + '\n');
    }
    expect(Object.keys(result).length).toBe(players.length);
  }, 3600000);
});
