import { clampPrice } from '../../sim/pricing';
import { drainStamina, staffNight, tipStamina } from '../../sim/staffCondition';
import { applyTruckSpotAtDoors, setTruckSpot } from '../../sim/truckSpot';
import { playerTruckSpotOf, truckSpotOpen } from '../../sim/districts';
import { guestMoodValue } from '../../sim/guestMood';
import { buildMorningReview } from '../../sim/morningReview';
import { calendarFor } from '../../sim/calendar';
import { addTruckItemLot, addTruckLot, discardTruckLot, recordTruckStockAtOpen, settleTruckWaste, takeOneTruckPortion, truckItemPackDetails, truckPackDetails, type TruckItem, type TruckPack } from '../../sim/truckInventory';
import { spreadWord } from '../../sim/streetWord';
import { inspectorEvent, newAsaMoments, signatureBillFactor } from '../../sim/villageMemoryLive';
import { hasSignatureDish } from '../village/villageMemory';
import { bestAnswerFactor, drinkRevenueFactor, enablersWithCredits } from '../../sim/knowledgeInService';
import { EQUIPMENT_IDS, GOODS_SUPPLIER_IDS, reputationByTier, equipmentOpened, equipmentOwned, equipmentSpec, equipmentUnlocked, supplierOwned, supplierPrice, supplierUnlocked, type EquipmentId, type GoodsSupplierId } from '../../sim/goods';
import { CLOCK, CONCEPT, CONSEQUENCES, ECOLOGICAL, EMPTY_ROOM, DELIVERY, FOODTRUCK, GUEST_CHEF, INCIDENTS, MENU_ROWS, MOOD_BALANCE, EVENING, EVENING_ECONOMY, GAME_MINUTES_PER_SIM_SECOND, GUEST_TYPES, OPENING, QUEUE_CAP, SERVICE, SHOP, SHORT_DATE, SITTING, TENSION, TRUCK_INVENTORY, type BusinessClassId } from '../../sim/balance';
import { menuRowsBillFactor, menuRowsCostFactor } from '../../sim/menuRows';
import { answerSalvage, closeSalvage, discardUnresolvedSalvage } from './salvage';
import { restartLoanOffer } from './restartLoan';
import { clockMinutes, formatClock, closeIncidents, countDown, isIncidentOpen, lockAnswer, lockIncidentRow, maybeOpenIncident, planIncidents, resolveIncident, setIncidentRow, settlePendingAnswer, timeoutAnswer, stopIncident, goOnIncident, tickOngoing, type CreditChange } from '../../sim/incidents';
import { signedKey } from '../util/hash';
import { onNewMorning, onServiceClose, onServiceOpen, trackHygiene } from '../../sim/serviceEvents';
import { afterVisitClosed, beginIntroduction, firstExamPassed, investLocked } from '../../sim/introduction';
import { isStrandedWithoutBusiness, canChangeClassToday, changeClass, classOptions, recordEvening, creditLineSek, dailyGuestCap, dayEnd, dayEndHeadroom, dailyWagesSek, recordExamWithoutBusiness, scenarioUnitSek, scenarioChoiceUnits, clampScenarioCash, postDailyInterest, settleWeek, isClosed } from '../../sim/economy';
import { answerVisit, closeVisit, nextVisitQuestion, scheduleSlotsLeft, startVisit } from '../knowledge/pavilionVisit';
import { bankQuestionById } from '../knowledge/questionBank';
import { forloppQuestionById, isForloppId } from '../knowledge/forloppRegistry';
import { scoreQuestion } from '../knowledge/questionFormats';
import {
  NUM_STEPS as KS_NUM_STEPS,
  SAFE_STEPS,
  STEG_REWARD,
  canStartKunskapsstegen,
  drawKunskapsstegenQuestions,
  nextSafeStep
} from '../stensota/kunskapsstegen';
import { createRng } from '../util/rng';
import { inspektionRound, resolveClick, scoreInspektion } from '../inspektion/engine';
import { INSPEKTION } from '../../sim/balance';
import type {
  AxisTracks,
  EveningAccount,
  KnowledgeAxis,
  YrkesSpar,
  BankMeetingOutcomeState,
  DayPeriod,
  DayState,
  EnablerKey,
  Guest,
  IngredientTier,
  PendingQuestion,
  Policies,
  Register,
  ScenarioChoice,
  SimAction,
  SimulationState,
  StaffRole,
  StoredCapitalKey
} from '../types';
import { resolveBankMeeting } from './bankMeeting';
import {
  businessFromBankKlass,
  businessHasMiseEnPlace,
  businessHasOvernight,
  capacityForBusiness,
  businessHasSeats
} from '../business/businessClass';
import { shouldUnlockUteplats } from '../business/uteplatsUnlock';
import { updateEffectiveValueQuota } from './valueQuota';
import {
  SERVICE_LENGTH_MAX_MINUTES,
  SERVICE_LENGTH_MIN_MINUTES
} from '../types';
import { strings } from '../../content/strings';
import {
  ALL_PAVILION_IDS,
  type PavilionId
} from '../knowledge/pavilions';
import {
  computeExamCredits,
  selectQuestionsForExam
} from '../knowledge/examMechanic';
import { ALL_TEMPLATE_EXAMPLES, R2_SEED_QUESTIONS } from '../knowledge/questionTemplates';
import type { Question } from '../knowledge/questionFormats';
// ORDER 234 — anchor-fråge-picker + deriveActiveAnchors.
import { deriveActiveAnchors } from './anchors';
import {
  pickAnchorQuestion,
  getAnchorPickerStatus
} from '../knowledge/anchorQuestionPicker';

// ORDER 104 §Q3 — separat slot-mekanik för prov, inte återanvänd
// activity-slot. Aktiviteter är driftdagens val, prov är mellan-varv-
// övning ("gå och öva efter avslag"). Antal per varv default 3
// (matchar M2:s MAX_ACTIVITIES_PER_DAY-pattern); kalibreras när R3 §7
// (antal varv per spel) svaras. Konstant tills dess.
export const MAX_EXAM_SLOTS_PER_ROUND = 3;

// ORDER 104 — frågebanken för R2. Union av ORDER 107:s mall-exempel
// (4) + R2 seed-frågor (2) för de paviljonger mallen inte råkade
// träffa. Vision Owner §5-arbete tillför riktiga frågor senare;
// denna array är källan för `selectQuestionsForExam` när START_EXAM
// dispatchas.
const EXAM_QUESTION_BANK: readonly Question[] = [
  ...ALL_TEMPLATE_EXAMPLES,
  ...R2_SEED_QUESTIONS
];
import { tickDjRound } from '../../sim/satsningar';
import { applyMiseAtDoors, hirePrepHand, tickPrepBacklog } from '../../sim/miseEnPlace';
import { abilityUnlocked, creditsOf, setSlot, shopOf } from '../../sim/shop';
import { answerPin, comp, moveHelp, seatPartyNow, tickPins, upsell } from '../../sim/hostPins';
import { answerCurious, openCurious, recordCuriousRevenue, tickCurious } from '../../sim/curious';
import { clearTruckTable, tickTruck, truckVillageWeather, truckWeatherOf } from '../../sim/truckLife';
import { arrivalAttraction, maybeSpawnGuest, pacedArrivals, scenarioSpawnStep, walkAwayProbability } from './arrivals';
import { tickVillageWalkers } from '../../sim/villageWalkers';
import { planScenariosForService, scheduleScenarioTriggerTimes } from './day';
import { revenuePerGuest } from './economics';
import { misfitStreakAfterEvening, poolArrivals, settleVillage, villageOf } from '../../sim/village';
import {
  PREP_CARRYOVER_OFFSET_SEC,
  PREP_CARRYOVER_THRESHOLD,
  PREP_DURATION_SEC,
  tickEventStream
} from './eventStream';
// ORDER 048 §2.1 — carryover text switched to the plain-voice service
// report per the three-voices split. Observer voice moved out of
// during-service into the evening account only.
import { SERVICE_REPORT_PREP_CARRYOVER } from '../../content/serviceReport';
import { SERVICE_REPORT_PREP_CARRYOVER_SV } from '../../content/serviceReport.sv';
import { getLanguage, numberLocale } from '../../content/language';
import { buyItems, buyPackage, computePlatesRemaining, menuAtServiceStart, recordStockAtOpen, returnItems, settleWaste, stockReadiness, usesPackages } from './stockPackages';
import { orderFeedLines, orderForGuest, tableOf, tipShare, streamOrderLine } from './guestOrders';
import { maybeChance, planChance } from '../../sim/serviceChance';
import { generateWeather, waitingAtOpeningCount } from './weather';
import {
  generateWorldFactors,
  worldFactorDeliveryMultiplier,
  worldFactorRevenueMultiplier,
  worldFactorWaitingMultiplier
} from './worldFactors';

// ORDER 045 — the opening image sits over the room for this long
// after OPEN_SERVICE, before prep begins. Ten seconds reads as an
// anticipation moment — long enough to notice the weather and the
// waiting count, short enough not to become its own act.
// ORDER 292b — flyttad till constants.ts (klockan läser den, sim/clock.ts).
export { OPENING_DURATION_SEC } from './constants';
import { OPENING_DURATION_SEC } from './constants';
import {
  SENDER_PREFIX,
  pickScenarioSender,
  pickScenarioSpecFiltered,
  scenarioById,
  bestChoice
} from './scenarios';
import { pickBankQuestion } from '../../content/knowledgeBank';
import type { BankSender } from '../../content/knowledgeBank';
import { fireCollapse, tickCollapseRoll } from './collapse';
import { computeEveningAccount } from './eveningAccount';
import {
  MORALE_AGENCY_ACCEPT_BUMP,
  MORALE_AGENCY_DECLINE_HIT,
  MORALE_DAILY_REGRESSION_TARGET,
  MORALE_SCENARIO_ENGAGE_BUMP,
  MORALE_SCENARIO_REFUSE_HIT,
  bumpMorale,
  tickMoraleDrift
} from './morale';
import { tickQualityDrift } from './quality';
import { ROLLING_WINDOW } from './valuation';
import { initialDay, loadIdCounters, makeGuest, makeNewGameState, makeStaff, readIdCounters } from './model';
import {
  phronesisSofteningGeneral,
  tickReputationCeilingDrift,
  tickReputationDrift,
  logRepDelta,
  clampReputation,
  reconcileEveningReputationCap,
  REPUTATION_FLOOR
} from './reputation';
import { isSeatedCapacity, tickGuests, tickStaff } from './service';
import { tickSustainability } from './sustainability';
import {
  AGENCY_DECLINE_SOCIAL_COST,
  AGENCY_HIRE_COST,
  AGENCY_OFFER_LOAD_THRESHOLD,
  AGENCY_OFFER_SUSTAINED_SEC,
  AGENCY_OFFER_WINDOW_SEC,
  addAgencyMember,
  chargeStructuralCost,
  makeTeamMember,
  removeAgencyMembers,
  teamCapacity
} from './team';
import {
  applyCashCost,
  applyCashDelta,
  applyCashRevenue,
  capitalReadingFor,
  postLedger,
  postServiceSummaryLines,
  postValueQuotaLine
} from './cashReading';
import { drawNextTheme } from './themeSelection';
import { chargeDayEnd, chargeWages } from './dayEnd';
import { tickRush } from './rush';
import { coursesSekToday, eveningStake, eveningTransfer, passedStake, tillSek } from './eveningEconomy';
// ORDER 403 Del 1C (Anders 2026-12-20) — cachar verksamhetens värde efter varje service.
import { businessValue } from '../economy/businessValue';
import { assignGuestTypes, billionaireTreat, maybeBillionaireArrives, bookingFor, recordTypeRevenue, settleSocialGuest, settleSocialGuestAtClose } from './guestTypes';
import { sustainabilityLevelsFor } from '../../sim/sustainabilityLevels';
import { incidentBankFor } from '../../sim/incidentBank';
import {
  WEEKLY_GATE_DAYS,
  activityAvailable,
  activityById,
  activityName
} from './activities';
import {
  findDish,
  findIngredient,
  findSupplier
} from './m4Catalogue';
import {
  afterCountdownLine,
  computePrepReadinessFromState,
  computeServiceRhythm,
  weakestPrepItem
} from './miseEnPlace';

// Capital tuning constants live in ./constants (no imports, no
// cycle). Re-exported here so callers pulling from the reducer
// barrel keep working. ORDER 050 §5 (2026-08-10) retired the WAGER_*
// constants alongside the theme-wager mechanic.
import {
  CAPITAL_MIN,
  CAPITAL_MAX,
  THEME_HISTORY_LIMIT,
  SCENARIO_CAPITAL_DELTA
} from './constants';
import { decayMoodLift } from '../../sim/guestMood';
// ORDER 316 — fikat efter stängning.
import { answerFika, applyFikaHand, goHomeFika, planFika } from '../../sim/fika';
// ORDER 315a — karriärstegen.
import { conceptTonight } from './guestTypes';
import { declineOffer, foodtruckLoanSek, foodtruckLoanTopUpSek, ladderBillFactor, movePremises, offerAtClose, offerAtNight, refitClosedToday, takeOffer } from '../../sim/ladder';
export {
  CAPITAL_MIN,
  CAPITAL_MAX,
  THEME_HISTORY_LIMIT,
  SCENARIO_CAPITAL_DELTA
};

// Consequence window per ORDER 042 §3.4: "over 30–45 seconds of
// compressed simulated time, the room changes in a way the player can
// watch". After this many sim-seconds from the RESOLVE_SCENARIO, the
// mentor comment surfaces in the world.
const SCENARIO_SETTLE_AFTER = 35;

// ORDER 360J §1 — snittförhållandet player/suggested för de rätter spelaren har satt pris på.
// Används av foodtrucken: notan är fast (FOODTRUCK.billSek) men skalas med spelarens pris.
// Läser direkt från economy.menuPrices så det fungerar även för foodtruck som saknar
// paket-baserad meny (sim/packages.ts: PACKAGES har bara vinbar i v1).
function foodtruckPriceFactor(draft: SimulationState): number {
  const mp = draft.economy.menuPrices;
  if (!mp) return 1;
  let sumPlayer = 0;
  let sumSuggested = 0;
  for (const [dishId, custom] of Object.entries(mp)) {
    const d = findDish(dishId);
    if (!d || d.kind === 'drink') continue;
    sumPlayer += custom;
    sumSuggested += d.suggestedPrice;
  }
  if (sumSuggested <= 0) return 1;
  return sumPlayer / sumSuggested;
}

// Party size for walk-in-of-five now lives on the scenario spec
// (scenarios.ts WALK_IN_OF_FIVE.choices.*.spawnedRemaining). Kept
// out of the reducer to keep authoring in one file.

// Per-choice signed multiplier on SCENARIO_CAPITAL_DELTA. Chosen so
// that A and B differ only in what they cost — both engage the
// capital, one via the demanding response and one via the generous
// response. C's magnitude is smaller (halved) because the loss is
// already carried by the reputation dip in the walk-in-of-five
// specific handler; letting C also cost a full capital would double-
// count the refusal.
const CHOICE_CAPITAL_SIGN: Record<ScenarioChoice, number> = {
  A: 1,
  B: 1,
  C: -0.5
};

// ORDER 263 — id-räknarna följer tillståndet (se model.ts loadIdCounters).
export function reducer(state: SimulationState, action: SimAction): SimulationState {
  const base = action.type === 'LOAD_STATE' ? action.state : state;
  loadIdCounters(base);
  let next = reduce(base, action);
  // Oförändrat tillstånd (åtgärden avvisades): inga id delades ut.
  if (next === base) return base;
  // ORDER 305 — en tagen pott i kvitt eller dubbelt: krediterna per kunskapsform.
  if (next.incidents?.potCreditsDue) next = settlePotCredits(next);
  // ORDER 266 — ryktets golv (10 av 100) gäller efter varje åtgärd.
  if (next.reputation < REPUTATION_FLOOR) {
    return withIdCounters({ ...next, reputation: REPUTATION_FLOOR });
  }
  return withIdCounters(next);
}

function withIdCounters(next: SimulationState): SimulationState {
  const counters = readIdCounters();
  if (next.idCounters?.guest === counters.guest && next.idCounters?.party === counters.party) return next;
  return { ...next, idCounters: counters };
}

function reduce(state: SimulationState, action: SimAction): SimulationState {
  switch (action.type) {
    case 'TICK': {
      // ORDER 270 (provspel 2026-09-27) — rummet står inte still: servicen
      // fortsätter medan nedräkningen går. När den är slut beslutar
      // personalen själv.
      const next = advanceTick(state);
      if (!isIncidentOpen(next)) return next;
      const draft: SimulationState = { ...next, guests: next.guests.map((g) => ({ ...g })) };
      const due = countDown(draft, action.dt);
      if (!due) return draft;
      // ORDER 310b — väntan är slut: det låsta svaret avgörs nu.
      // Dagen kopieras som förut i ANSWER_INCIDENT (ORDER 299): svarets följd skriver i day.
      if (due === 'verdict') {
        draft.day = { ...draft.day };
        return applyCreditChange(draft, settlePendingAnswer(draft));
      }
      // ORDER 305 — kvitt eller dubbelt: valets tid är ute, spelaren stannar.
      if (draft.incidents?.active?.choosing) {
        stopIncident(draft);
        return draft;
      }
      // ORDER 306b A9 — ordningskorten: en full rad bedöms när tiden går ut.
      return applyCreditChange(draft, resolveIncident(draft, timeoutAnswer(draft)));
    }
    case 'SEE_HOUSE_INTRO':
      return state.houseIntroSeen ? state : { ...state, houseIntroSeen: true };
    case 'QUEUE_INCIDENT': {
      const inc = state.incidents;
      if (!inc || !inc.enabled || inc.queued.includes(action.incidentId)) return state;
      const queuedIncident = incidentBankFor(state.economy.businessClass).find((i) => i.id === action.incidentId);
      if (!queuedIncident) return state;
      // ORDER 321 — en tid nu (inc.slots, som en kedjad följd), så att den köade kommer så snart dess signal
      // håller och inte bara när slumpen träffar (provspelet ?prov och #playtest=1&rocket=).
      const slots = [...inc.slots, { at: state.simTime, phase: queuedIncident.arc }].sort((a, b) => a.at - b.at);
      // ORDER 322 C — tvingad, inte en följd: kortet säger inte "Följd".
      return { ...state, incidents: { ...inc, queued: [action.incidentId, ...inc.queued], forced: [...(inc.forced ?? []), action.incidentId], slots } };
    }
    case 'ANSWER_INCIDENT': {
      if (!isIncidentOpen(state)) return state;
      // ORDER 305 — kvitt eller dubbelt: först stanna eller gå vidare.
      if (state.incidents?.active?.choosing) return state;
      // ORDER 310b (Anders 2026-10-05) — svaret låses och avgörs först efter
      // INCIDENTS.verdictSeconds (TICK, settlePendingAnswer). Ett struket eller
      // okänt svar, och ett andra svar medan det första väntar, ändrar ingenting.
      const draft: SimulationState = { ...state };
      return lockAnswer(draft, action.optionId) ? draft : state;
    }
    // ORDER 306b A9 — ordningskorten: raden läggs i motorn, och låset bedömer den.
    case 'SET_INCIDENT_ROW':
    case 'LOCK_INCIDENT_ROW': {
      if (!isIncidentOpen(state)) return state;
      const draft: SimulationState = { ...state };
      const ok = action.type === 'SET_INCIDENT_ROW' ? setIncidentRow(draft, action.row) : lockIncidentRow(draft);
      return ok ? draft : state;
    }
    // ORDER 305 — kvitt eller dubbelt: stanna och ta potten, eller gå vidare.
    case 'INCIDENT_STOP':
    case 'INCIDENT_GO': {
      if (!state.incidents?.active?.choosing) return state;
      const draft: SimulationState = { ...state, guests: state.guests.map((g) => ({ ...g })), day: { ...state.day } };
      if (action.type === 'INCIDENT_STOP') stopIncident(draft);
      else goOnIncident(draft);
      return draft;
    }
    case 'ANSWER_SALVAGE':
      return answerSalvage(state, action.optionId);
    case 'CLOSE_SALVAGE':
      return closeSalvage(state);
    case 'EVENING_STEP': {
      // ORDER 289 — sopbilen → kvällens resultat → lärdomen ↔ berättelsen.
      // Kvällens resultat kan inte hoppas över.
      // ORDER 290 — överföringen till företagskontot efter sopbilen, före
      // kvällens resultat.
      if (state.day.period !== 'evening') return state;
      const from = state.day.eveningStep ?? 'result';
      // ORDER 288 — kvällen i byn (jämförelsen) efter kvällens resultat.
      // ORDER 296 — Designs ordning: kvällens resultat, lärdomen och
      // berättelsen, sedan byn i kväll och butiken (Till butiken, Till morgonen).
      // ORDER 316 — fikat efter lärdomen och berättelsen, före byn och butiken.
      // ORDER 315b del 2 — Åsas erbjudande vid dörren i fikats ställe (D7).
      const allowed: Record<string, string[]> = { waste: ['transfer', 'result'], transfer: ['result'], result: ['lesson', 'story', 'fika', 'offer', 'compare', 'shop'], lesson: ['story', 'fika', 'offer', 'compare', 'shop'], story: ['lesson', 'fika', 'offer', 'compare', 'shop'], fika: ['compare', 'shop'], offer: ['compare', 'shop'], compare: ['shop'], shop: [] };
      if (!allowed[from]?.includes(action.to)) return state;
      return { ...state, day: { ...state.day, eveningStep: action.to } };
    }
    // ORDER 316 — fikat: svaret på dilemmat bokför trivseln och lojaliteten
    // (sim/fika.ts), kostnaden ur kassan och krediterna i Phronesis.
    case 'FIKA_ANSWER': {
      if (state.day.period !== 'evening') return state;
      const draft: SimulationState = { ...state, ledger: [...state.ledger] };
      const outcome = answerFika(draft, action.optionId);
      if (!outcome) return state;
      if (outcome.costSek > 0) {
        applyCashCost(draft, outcome.costSek);
        postLedger(draft, { category: 'other', amount: -outcome.costSek, cause: strings.ledgerCause.fika });
      }
      return outcome.credits > 0 ? creditQuestion(draft, 'phronesis', null, outcome.credits) : draft;
    }
    case 'LADDER_TAKE':
      return takeOffer(state, action.premises);
    case 'MOVE_PREMISES':
      return movePremises(state, action.premises);
    case 'LADDER_DECLINE':
      return declineOffer(state);
    case 'FIKA_GO_HOME': {
      if (state.day.period !== 'evening') return state;
      const draft: SimulationState = { ...state };
      return goHomeFika(draft) ? draft : state;
    }
    case 'SET_SPEED':
      return { ...state, speed: action.speed };
    case 'RULES_SEEN':
      return { ...state, rulesSeen: true };
    case 'SET_POLICY':
      return applyPolicyPatch(state, action.patch);
    case 'RESOLVE_SCENARIO':
      return resolveScenario(state, action.choice);
    case 'TRIGGER_SCENARIO':
      return triggerScenario(state, /* auto */ false);
    case 'ADVANCE_SCENARIO_TO_SITUATION':
      return advanceToSituation(state);
    case 'RECORD_ENABLER_EVENT':
      return recordEnablerEvent(
        state,
        action.enabler,
        action.register,
        action.amount,
        action.scenarioId
      );
    case 'SET_CAPITAL':
      return setCapital(state, action.capital, action.value);
    case 'SET_CASH':
      return { ...state, cash: action.valueSek };
    case 'PRACTICE_RECORD_ROUND': {
      // ORDER 409 Del 1 (Anders 2026-12-26) — spara en övningsrunda per
      // underkategori. Uppdaterar rounds/correct/wrong/lastRoundCorrect
      // och rotar prevRoundCorrect. Övning ger INGA krediter (regel 1).
      const prev = state.practice ?? { results: [], exams: [] };
      const existing = prev.results.find((r) => r.subcategoryId === action.subcategoryId);
      const nextResults = existing
        ? prev.results.map((r) =>
            r.subcategoryId === action.subcategoryId
              ? {
                  ...r,
                  rounds: r.rounds + 1,
                  correct: r.correct + action.correct,
                  wrong: r.wrong + (5 - action.correct),
                  prevRoundCorrect: r.lastRoundCorrect,
                  lastRoundCorrect: action.correct,
                  lastRoundAt: action.at
                }
              : r
          )
        : [
            ...prev.results,
            {
              subcategoryId: action.subcategoryId,
              rounds: 1,
              correct: action.correct,
              wrong: 5 - action.correct,
              lastRoundCorrect: action.correct,
              prevRoundCorrect: null,
              lastRoundAt: action.at
            }
          ];
      return { ...state, practice: { ...prev, results: nextResults } };
    }
    case 'EXAM_RECORD_RESULT': {
      // ORDER 409 Del 1 — spara ett provresultat. ≥6 av 8 → passed; annars
      // låst med fel-underkategorier.
      const prev = state.practice ?? { results: [], exams: [] };
      const nextStatus =
        action.correct >= 6
          ? { kind: 'passed' as const, medal: action.level, passedAt: action.at }
          : { kind: 'locked' as const, lock: { wrongSubcategoryIds: action.wrongSubcategoryIds } };
      const key = `${action.pavilionId}:${action.level}`;
      const existing = prev.exams.find((e) => e.key === key);
      const nextExams = existing
        ? prev.exams.map((e) => (e.key === key ? { ...e, status: nextStatus } : e))
        : [...prev.exams, { key, pavilionId: action.pavilionId, level: action.level, status: nextStatus }];
      return { ...state, practice: { ...prev, exams: nextExams } };
    }
    case 'ACCUMULATE_KNOWLEDGE': {
      // ORDER 102 — R1 kunskapskapital. amount klämmas ≥ 0 (krediter
      // dras aldrig via R1; förlust hanteras i R7 via ny profil per varv).
      // Inget tak i R1 — frågan hör till R3 kreditekonomi + svårighetskurva.
      // ORDER 105 — spårmärkning. `track` avgör vilken del av axeln som
      // ackumuleras: 'untagged' (spårlöst, default) eller 'sommellerie'/
      // 'kok' (paviljong-specifikt). Reducern håller invarianten att
      // axis-total = tracks.untagged + tracks.sommellerie + tracks.kok
      // så `readProfile` fortsätter läsa top-level axis-fältet oförändrat.
      const amount = Math.max(0, action.amount);
      if (amount === 0) return state;
      const trackKey: keyof AxisTracks = action.track ?? 'untagged';
      const currentAxisTracks = state.knowledgeTracks[action.axis];
      const nextAxisTracks: AxisTracks = {
        ...currentAxisTracks,
        [trackKey]: currentAxisTracks[trackKey] + amount
      };
      const nextAxisTotal =
        nextAxisTracks.untagged + nextAxisTracks.sommellerie + nextAxisTracks.kok;
      return {
        ...state,
        knowledgeCredits: {
          ...state.knowledgeCredits,
          [action.axis]: nextAxisTotal
        },
        knowledgeTracks: {
          ...state.knowledgeTracks,
          [action.axis]: nextAxisTracks
        }
      };
    }
    case 'OPEN_SERVICE':
      return openService(state, action.service, action.lengthMinutes);
    case 'START_SERVICE':
      // ORDER 315b del 2 — ingen service under ombyggnaden.
      return refitClosedToday(state) ? state : startService(state);
    case 'CLOSE_DAY':
      return closeDay(state);
    case 'SET_RIVAL_CONTROL':
    case 'SET_RIVAL_PLAN': {
      const village = villageOf(state);
      const rivals = village.rivals.map((r) => {
        if (r.id !== action.rivalId) return r;
        return action.type === 'SET_RIVAL_CONTROL' ? { ...r, control: action.control } : { ...r, plan: action.plan };
      });
      return { ...state, competition: { ...village, rivals } };
    }
    case 'SEAT_FIRST': {
      if (state.day.period !== 'dinner' && state.day.period !== 'lunch') return state;
      return { ...state, day: { ...state.day, queuePriority: action.key } };
    }
    case 'LOAD_STATE':
      // ORDER 291 — en sparfil från före ORDER 291 saknar dygnets
      // utgångskassa; på morgonen är den kassan som den står.
      return action.state.day.cashAtDayStart == null && action.state.day.period === 'morning'
        ? { ...action.state, day: { ...action.state.day, cashAtDayStart: action.state.cash } }
        : action.state;
    case 'VISIT_PAVILION':
      return startVisit(state, action.pavilion, action.mode);
    case 'ANSWER_VISIT':
    case 'ANSWER_VISIT_ORDNING':
    case 'ANSWER_VISIT_BILDVAL': {
      if (!state.pavilionVisit) return state;
      const input =
        action.type === 'ANSWER_VISIT_ORDNING' ? { ordering: action.ordering }
        : action.type === 'ANSWER_VISIT_BILDVAL' ? { selected: action.selected }
        : { chosenIndex: action.chosenIndex };
      const r = answerVisit(state.pavilionVisit, input);
      if (!r) return state;
      const next = { ...state, pavilionVisit: r.visit };
      if (!r.correct) return next;
      // ORDER 350D §4 — krediter bara första gången. Om frågan redan är rättbesvarad: ge
      // förklaringen (som alltid) men hoppa över krediteringen. Markera som sedd oavsett.
      const pav = state.pavilionVisit.pavilion;
      const seen = next.correctlyAnsweredIds?.[pav] ?? [];
      if (seen.includes(r.question.id)) return next;
      const marked = { ...next, correctlyAnsweredIds: { ...(next.correctlyAnsweredIds ?? {}), [pav]: [...seen, r.question.id] } };
      // ORDER 350J — förlopp: krediten i proportion till poängen (delpoäng per rätt par).
      return creditQuestion(marked, r.question.axis, r.question.track, r.score);
    }
    case 'NEXT_VISIT_QUESTION': {
      const next = nextVisitQuestion(state);
      // ORDER 268 — ett avslutat prov utan verksamhet räknas mot bankens
      // krav för ett nytt lån.
      const examDone = next.pavilionVisit?.mode === 'exam' && next.pavilionVisit.result && !state.pavilionVisit?.result;
      // ORDER 313 §2 — i introduktionen säger Åsa i bankens steg att
      // satsningarna öppnas; repliken efteråt behövs då inte.
      const said = examDone && next.introduction && next.startLocked && firstExamPassed(next) ? { unlockSaid: true } : {};
      // ORDER 317 — D6 det låsta i början: dagen låset släppte (brickan "Öppet nu" den morgonen).
      const unlocked = examDone && next.startLocked && !firstExamPassed(state) && firstExamPassed(next) ? { startUnlockedDay: next.day.dayNumber } : {};
      return examDone ? { ...next, ...said, ...unlocked, economy: recordExamWithoutBusiness(next.economy) } : next;
    }
    // ORDER 377 §2 — Inspektionen i Metodköket.
    case 'INSPEKTION_START': {
      // Villkor: morgonen, ingen pågående runda, inget paviljongsbesök på gång.
      if (state.day.period !== 'morning') return state;
      if (state.pavilionVisit) return state;
      if (state.inspektion) return state;
      const rng = createRng(state.rngState);
      const seed = Math.floor(rng.next() * 0xffffffff);
      return {
        ...state,
        rngState: rng.state,
        inspektion: {
          seed,
          startedOnDay: state.day.dayNumber,
          hits: [],
          lures: [],
          misses: 0,
          startedAtMs: Date.now(),
          result: null
        }
      };
    }
    case 'INSPEKTION_CLICK': {
      if (!state.inspektion || state.inspektion.result) return state;
      const round = inspektionRound(state.inspektion.seed);
      const hit = resolveClick(round, action.x, action.y);
      if (hit.kind === 'miss') return { ...state, inspektion: { ...state.inspektion, misses: state.inspektion.misses + 1 } };
      if (hit.kind === 'lure') {
        if (state.inspektion.lures.includes(hit.id)) return state;
        return { ...state, inspektion: { ...state.inspektion, lures: [...state.inspektion.lures, hit.id] } };
      }
      if (state.inspektion.hits.includes(hit.id)) return state;
      return { ...state, inspektion: { ...state.inspektion, hits: [...state.inspektion.hits, hit.id] } };
    }
    case 'INSPEKTION_END': {
      if (!state.inspektion || state.inspektion.result) return state;
      const round = inspektionRound(state.inspektion.seed);
      const result = scoreInspektion(round, {
        hits: state.inspektion.hits,
        lures: state.inspektion.lures,
        misses: state.inspektion.misses,
        seconds: Math.min(action.seconds, INSPEKTION.timeSeconds)
      });
      const logEntry = {
        dayNumber: state.day.dayNumber,
        seed: state.inspektion.seed,
        hits: result.hits.length,
        total: round.fel.length,
        allCritical: result.allCritical,
        lures: result.lures.length,
        seconds: result.seconds,
        score: result.score,
        maxScore: result.maxScore,
        passed: result.passed
      };
      const log = [...(state.inspektionLog ?? []), logEntry];
      const passedWeek = result.passed ? calendarFor(state.day.dayNumber).absoluteWeek : state.inspektionPassedWeek ?? null;
      return {
        ...state,
        inspektion: {
          ...state.inspektion,
          result: {
            seconds: result.seconds,
            score: result.score,
            maxScore: result.maxScore,
            allCritical: result.allCritical,
            passed: result.passed
          }
        },
        inspektionLog: log,
        inspektionPassedWeek: passedWeek
      };
    }
    case 'INSPEKTION_CLOSE': {
      if (!state.inspektion) return state;
      return { ...state, inspektion: null };
    }
    case 'CLOSE_VISIT': {
      // ORDER 360L §2 — spara det bästa inträdesprovets rätt-antal i introduktionen,
      // så att lånet vid foodtruck-starten kan räknas (sim/ladder.ts foodtruckLoanSek).
      let next = state;
      const v = state.pavilionVisit;
      if (v && v.mode === 'exam' && v.pavilion === 'stensota' && v.result && state.introduction) {
        const prev = state.introduction.bestExamCorrect ?? 0;
        if (v.result.correct > prev) {
          next = { ...state, introduction: { ...state.introduction, bestExamCorrect: v.result.correct } };
        }
      }
      // ORDER 380C §3 (Anders 2026-12-10) — rensa orphan inspektion-läge när spelaren
      // lämnar paviljongen. Måltidens hus kan stängas direkt efteråt, och inspektionen
      // ska inte överleva.
      if (next.inspektion) next = { ...next, inspektion: null };
      const closed = afterVisitClosed(next, closeVisit(next));
      // ORDER 270 (provspel 2026-09-27) — utan verksamhet är Måltidens hus
      // den enda vägen vidare. När dagens schemaplatser är använda slutar
      // dagen av sig själv, så att rutan inte behöver fler knappar.
      if (isStrandedWithoutBusiness(closed) && !closed.pavilionVisit && scheduleSlotsLeft(closed) <= 0) return closeDay(closed);
      return closed;
    }
    case 'KUNSKAPSSTEGEN_START': {
      // ORDER 350L — starta en körning. Villkor: silver i två paviljonger + inte redan igång + högst
      // en körning per vecka. canStartKunskapsstegen prövar allt.
      if (!canStartKunskapsstegen(state)) return state;
      const drawn = drawKunskapsstegenQuestions(state);
      return {
        ...state,
        rngState: drawn.rngState,
        kunskapsstegen: {
          weekStarted: state.day.dayNumber,
          step: 0,
          safeStep: 0,
          completed: false,
          questionIds: drawn.ids,
          lastCorrect: null
        }
      };
    }
    case 'KUNSKAPSSTEGEN_ANSWER': {
      const ks = state.kunskapsstegen;
      if (!ks || ks.completed || !ks.questionIds || ks.lastCorrect !== null) return state;
      const id = ks.questionIds[ks.step];
      if (!id) return state;
      let correct = false;
      if (isForloppId(id)) {
        const ord = forloppQuestionById(id);
        if (!ord || !Array.isArray(action.ordering)) return state;
        const score = scoreQuestion(ord, { format: 'ordning', ordering: action.ordering });
        correct = score >= 0.5;
      } else {
        const q = bankQuestionById(id);
        if (!q || typeof action.chosenIndex !== 'number') return state;
        correct = action.chosenIndex === q.correctIndex;
      }
      return { ...state, kunskapsstegen: { ...ks, lastCorrect: correct } };
    }
    case 'KUNSKAPSSTEGEN_CONTINUE': {
      // Efter rätt svar och spelaren valde Gå vidare, eller efter fel svar (tillbaka till säkra steget).
      const ks = state.kunskapsstegen;
      if (!ks || ks.completed || ks.lastCorrect === null) return state;
      if (ks.lastCorrect) {
        const nextStep = ks.step + 1;
        // Nått platina? → avslutad med maxsteg. (I v1 är "platina" = sista guld-steget enligt
        // ORDER 370 beslut 2.)
        if (nextStep >= KS_NUM_STEPS) {
          return rewardKunskapsstegen(state, KS_NUM_STEPS);
        }
        // ORDER 370B.2 beslut 1: säkra steg (SAFE_STEPS = [0, 3, 6, 9]) uppdateras automatiskt när
        // spelaren klarar en nivå (3 brons, 3 silver, 3 guld). Ett fel svar senare faller tillbaka
        // hit — den som kom till silver stannar kvar på silver, inte alltid tillbaka till start.
        const nextSafe = SAFE_STEPS.reduce<number>((best, s) => (s <= nextStep ? Math.max(best, s) : best), ks.safeStep);
        return { ...state, kunskapsstegen: { ...ks, step: nextStep, safeStep: nextSafe, lastCorrect: null } };
      }
      // Fel svar: tillbaka till säkra steget.
      return { ...state, kunskapsstegen: { ...ks, step: ks.safeStep, lastCorrect: null } };
    }
    case 'KUNSKAPSSTEGEN_STAY': {
      // ORDER 370B.2 beslut 1: stanna = behåll belöningen för det högsta steg spelaren har nått.
      // rewardKunskapsstegen räknar belöningen direkt mot finalStep, inte mot närmaste säkra steg.
      const ks = state.kunskapsstegen;
      if (!ks || ks.completed || ks.lastCorrect !== true) return state;
      const finalStep = ks.step + 1;
      return rewardKunskapsstegen(state, finalStep);
    }
    case 'KUNSKAPSSTEGEN_CLOSE': {
      // Stäng screen. Om inte avslutad: lämna state oförändrad (spelaren kan komma tillbaka).
      return state;
    }
    case 'SET_MENU_ROWS': {
      // ORDER 350Q — spelarens val av menyraderna (vagn 3, vinbar 4). Validerar slot-gränsen och
      // att varje rad finns i MENU_ROWS[kind]; annars ignoreras raden.
      const slots = action.kind === 'vagnen' ? MENU_ROWS.vagnenSlots : MENU_ROWS.vinbarenSlots;
      const valid = (MENU_ROWS[action.kind] as readonly { id: string }[]).map((r) => r.id);
      const picked = Array.from(new Set(action.rowIds)).filter((id) => valid.includes(id)).slice(0, slots);
      return {
        ...state,
        economy: { ...state.economy, menuRows: { ...(state.economy.menuRows ?? {}), [action.kind]: picked } }
      };
    }
    case 'SET_TRUCK_CUISINE': {
      // ORDER 360L §3 — lyckohjulet sätter foodtruckens kök en gång, efter LADDER_TAKE.
      if (state.economy.businessClass !== 'foodtruck') return state;
      return { ...state, economy: { ...state.economy, foodtruckCuisine: action.cuisineId } };
    }
    case 'SET_DISH_PRICE': {
      // ORDER 360J §1 — spelarens pris per rätt. Clampas av sim/pricing.ts clampPrice.
      // Uppdatera också state.menu så att redan köpta rätter får det nya priset — annars
      // sitter det gamla priset kvar till nästa morgon.
      const clamped = clampPrice(action.dishId, action.priceSek);
      const nextEconomy = {
        ...state.economy,
        menuPrices: { ...(state.economy.menuPrices ?? {}), [action.dishId]: clamped }
      };
      const nextMenu = state.menu.map((m) =>
        m.dishId === action.dishId ? { ...m, price: clamped } : m
      );
      return { ...state, economy: nextEconomy, menu: nextMenu };
    }
    case 'DAGENS_VIN_RESULT': {
      // ORDER 350K — ett försök per dag; en lograd läggs oavsett utfall. Första gången någonsin
      // som spelet löses ger krediter på T (techne/sommellerie). Fortsättningslösningar ger inga
      // krediter, bara en ny lograd och en bättre snittrad i portföljen.
      const log = state.dagensVinLog ?? [];
      if (log.some((e) => e.dayNumber === state.day.dayNumber)) return state;
      const firstSolveEver = action.solved && !log.some((e) => e.solved);
      const nextLog = [...log, { dayNumber: state.day.dayNumber, guesses: action.guesses, solved: action.solved }];
      const next = { ...state, dagensVinLog: nextLog };
      if (!firstSolveEver) return next;
      return creditQuestion(next, 'techne', 'sommellerie', 1);
    }
    case 'BEGIN_INTRODUCTION':
      return beginIntroduction(state);
    case 'SAY_UNLOCKED':
      // ORDER 313 §2 — Åsas replik om att satsningarna är upplåsta är visad.
      return { ...state, unlockSaid: true };
    case 'SET_RESEARCH_CONSENT':
      // ORDER 300b — bara lokalt; ingen data skickas någonstans.
      if (!state.player) return state;
      return { ...state, player: { ...state.player, research: action.on } };
    case 'SET_PLAYER_FOCUS':
      // ORDER 400 Del 4.3 — spelaren väljer inriktning. Åsa läser den i
      // mentor-kontexten och anpassar råden.
      if (!state.player) return state;
      return { ...state, player: { ...state.player, focus: action.focus } };
    case 'RECORD_BANK_VISIT': {
      // ORDER 401 Del 2 §5 (Anders 2026-12-18 16:14) — snapshot av bankens
      // nuvarande erbjudande sparas för nästa besöks Tillbaka-flik.
      const medals = state.medals ?? {};
      const reportedPavilions = (Object.keys(medals) as Array<keyof typeof medals>).filter((p) => medals[p]);
      const loanSek = foodtruckLoanSek(state);
      const snapshot = {
        visitDay: state.day.dayNumber,
        loanSek,
        medalCount: reportedPavilions.length,
        reportsCount: reportedPavilions.length,
        reportedPavilions: reportedPavilions.map(String)
      };
      return { ...state, economy: { ...state.economy, bankLastOffer: snapshot } };
    }
    case 'CHOOSE_CLASS':
      return chooseClass(state, action.to);
    case 'SELL_BUSINESS':
      // ORDER 384D del 2 (Anders 2026-12-12, A2) — sälja tillbaka till banken.
      // Samma gater som CHOOSE_CLASS (canChangeClassToday + inte i introt);
      // changeClass(state, null, true) ger proceeds och nollställer lånet.
      if (!canChangeClassToday(state) || state.introduction || state.economy.businessClass === null) return state;
      return changeClass(state, null, true);
    case 'END_EVENING':
      if (state.day.period !== 'evening') return state;
      return { ...state, day: { ...state.day, eveningEndRequested: true } };
    case 'SKIP_LUNCH':
      return skipLunch(state);
    case 'ACCEPT_AGENCY':
      return acceptAgency(state);
    case 'DECLINE_AGENCY':
      return declineAgency(state);
    case 'HIRE_TEAM_MEMBER':
      return hireTeamMember(state, action.role);
    case 'FIRE_TEAM_MEMBER':
      return fireTeamMember(state, action.memberId);
    case 'RESET':
      return makeNewGameState(state.seed, state.policies);
    case 'HIRE_PREP_HAND':
      return hirePrepHand(state);
    case 'SET_TRUCK_SPOT':
      return setTruckSpot(state, action.spot);
    // ORDER 319b — de nyfikna vid foodtruckens lucka.
    case 'CURIOUS_OPEN': {
      const draft: SimulationState = { ...state, day: { ...state.day } };
      // ORDER 319c — en sval kväll vid vagnen fryser gästen (frågorna om kylan).
      openCurious(draft, action.cold ?? truckWeatherOf(draft) === 'cool');
      return draft.day.curious === state.day.curious ? state : draft;
    }
    case 'CURIOUS_ANSWER': {
      const draft: SimulationState = { ...state, day: { ...state.day }, guests: [...state.guests] };
      const credit = answerCurious(draft, action.optionId);
      if (draft.day.curious === state.day.curious) return state;
      return credit ? creditQuestion(draft, credit.axis, null, credit.amount) : draft;
    }
    // ORDER 319c — spelaren städar ett bord med skräp vid vagnen.
    case 'TRUCK_CLEAR_TABLE': {
      const draft: SimulationState = { ...state, day: { ...state.day } };
      clearTruckTable(draft, action.table);
      return draft.day.truck === state.day.truck ? state : draft;
    }
    case 'HOST_PIN_ANSWER':
    case 'HOST_SEAT':
    case 'HOST_COMP':
    case 'HOST_UPSELL':
    case 'HOST_MOVE':
      return hostAction(state, action);
    case 'SHOP_BUY':
      if (investLocked(state)) return state;
      return shopBuy(state, action.id);
    // ORDER 307 — butikens flikar: en leverantör för krediter, utrustning för kassan.
    case 'BUY_SUPPLIER':
      if (investLocked(state)) return state;
      return buySupplier(state, action.id);
    case 'OPEN_EQUIPMENT':
      if (investLocked(state)) return state;
      return openEquipment(state, action.id);
    case 'BUY_EQUIPMENT':
      if (investLocked(state)) return state;
      return buyEquipment(state, action.id);
    case 'SHOP_SLOT':
      if (investLocked(state)) return state;
      return setSlot(state, action.id, action.on);
    case 'RESTART_SEASON': {
      // ORDER 296 — efter stängningen: en ny säsong. Det spelaren lärt sig
      // (medaljerna och proven) följer med; kassan, lånet och krogen börjar om.
      // ORDER 410 Del 4.5 (Anders 2026-12-26) — portfolion behåller allt.
      // Konkursen sparas som händelse i state.bankruptcyEvents.
      // ORDER 411c Punkt 4 (Anders 2026-12-27, väg A) — gamla skulden följer
      // med som state.economy.carriedDebt och betalas av med ränta som förut
      // (postDailyInterest + senare avbetalning). Omstartslånet läggs ovanpå.
      const fresh = makeNewGameState(state.seed, state.policies);
      const bk: import('./restartLoan').BankruptcyEvent = {
        at: new Date().toISOString(),
        week: state.economy.risk?.closedWeek ?? 0,
        reason: state.economy.risk?.closedReason ?? 'inRow',
        medalsAt: { ...state.medals }
      };
      const bankruptcyEvents = [...(state.bankruptcyEvents ?? []), bk];
      const oldLoan = state.economy.loan;
      const carriedDebt = oldLoan && oldLoan.principalSek > 0
        ? {
            originalSek: Math.round(oldLoan.originalSek),
            principalSek: Math.round(oldLoan.principalSek),
            weeksLeft: Math.max(0, Math.round(oldLoan.weeksLeft)),
            atBankruptcyAt: bk.at
          }
        : (state.economy.carriedDebt ?? undefined);
      return {
        ...fresh,
        medals: state.medals,
        examsTaken: state.examsTaken,
        shop: state.shop,
        kvittLog: state.kvittLog,
        practice: state.practice,
        portfolioSeenEvidenceKeys: state.portfolioSeenEvidenceKeys,
        bankruptcyEvents,
        economy: { ...fresh.economy, carriedDebt }
      };
    }
    case 'TAKE_RESTART_LOAN': {
      // ORDER 411b Punkt 1 (Anders 2026-12-27) — lånet går via bankflödet.
      // Omstartslånet räknas ut i restartLoan.ts ur senaste bankruptcyEvent +
      // nya medaljer sedan dess. Beloppet läggs på kassan och bokförs som
      // restartLoanTaken så det syns i state.
      const events = state.bankruptcyEvents ?? [];
      if (events.length === 0) return state;
      // Idempotent: om spelaren redan tagit omstartslånet efter senaste
      // konkursen, returnera oförändrat state.
      if (state.restartLoanTaken && state.restartLoanTaken.atBankruptcyAt === events[events.length - 1].at) {
        return state;
      }
      const lastBk = events[events.length - 1];
      const offer = restartLoanOffer(state, lastBk);
      if (offer.amountSek === null) return state;
      return {
        ...state,
        cash: state.cash + offer.amountSek,
        restartLoanTaken: { amountSek: offer.amountSek, atDay: state.day.dayNumber, atBankruptcyAt: lastBk.at }
      };
    }
    case 'FORCE_COLLAPSE':
      return forceCollapseAction(state);
    case 'DEV_INJECT_WAITERS': {
      // ORDER 389 dev-only — lägger till N fake waiting-gäster vid luckan.
      // ORDER 389G.4 — sprid position längs kön (väst om vagnen) så
      // TruckGuestFlow kan ge dem queue-platser och alla syns som figurer i
      // scenen (spawn vid (0,0) gjorde att de samlades i vagnens mitt).
      const now = state.simTime;
      const fakeGuests = Array.from({ length: action.count }, (_, i) => ({
        id: `gst-tens-${now.toFixed(0)}-${i + 1}`,
        state: 'waiting' as const,
        satisfaction: 0.7,
        seatIndex: null,
        arrivalTime: now,
        stateTime: now,
        scenarioSource: false,
        position: { x: -1 - i * 0.6, z: 2 },
        targetPosition: { x: -1 - i * 0.6, z: 2 },
        moveProgress: 1,
        hadWelcomeDrink: false,
        lastCheckbackAt: null,
        walkAwayOnArrival: false,
        stayingOvernight: false
      }));
      return {
        ...state,
        guests: [...state.guests, ...fakeGuests],
        waitingIds: [...state.waitingIds, ...fakeGuests.map((g) => g.id)]
      };
    }
    case 'DEV_SET_TRUCK_PORTIONS': {
      // ORDER 389F k2.7 dev-only — sätt lagret direkt för skärmbilder.
      const portions = Math.max(0, action.portions);
      const inv = state.day.truckInventory ?? { lots: [], startPortions: 0, servedTonight: 0 };
      const newInv = portions === 0
        ? { ...inv, lots: [] }
        : { ...inv, lots: [{ portions, boughtOn: state.day.dayNumber, lastEvening: state.day.dayNumber + 1, perPortionSek: 10 }] };
      return { ...state, day: { ...state.day, truckInventory: newInv } };
    }
    case 'DEV_SET_STATE':
      // ORDER 390 k5 §5 dev-only — ersätt hela state (för skärmbilder).
      return action.state;
    case 'DEV_SEED_EVENING_RESULTS':
      // ORDER 390 k5 §5 dev-only — seed eveningResults utan att röra övrig state.
      return { ...state, economy: { ...state.economy, eveningResults: action.results } };
    case 'DEV_SEED_EXAM_RESULT': {
      // ORDER 387 dev-only — seed bestExamCorrect OCH en bronsmedalj i stensota,
      // så introductionStep(s) returnerar 'bank' och LadderOfferCard öppnar
      // MedaljOverlay utan att spelaren körde provet. Preserverar övrig state.
      if (!state.introduction) return state;
      return {
        ...state,
        introduction: { ...state.introduction, bestExamCorrect: action.correct, practiced: true },
        medals: { ...state.medals, stensota: 'brons' }
      };
    }
    case 'ANSWER_QUESTION':
      return answerProfessionalQuestion(state, action.index);
    case 'ACK_QUESTION_EXPLANATION':
      return ackQuestionExplanation(state);
    case 'START_EXAM':
      return startExam(state, action.pavilionId, action.seed);
    case 'ANSWER_EXAM_QUESTION':
      return answerExamQuestion(state, action.questionId, action.correct, action.score);
    case 'COMPLETE_EXAM':
      return completeExam(state);
    case 'REQUEST_BANK_LOAN':
      return requestBankLoan(state);
    case 'PICK_ACTIVITY':
      return pickActivity(state, action.id);
    case 'UNPICK_ACTIVITY':
      return unpickActivity(state, action.id);
    case 'SHORTEN_MENU':
      return shortenMenuAction(state);
    case 'THIN_WINE_LIST':
      return thinWineListAction(state);
    case 'CLOSE_SERVICE':
      return closeServiceAction(state, action.service);
    case 'BUY_STOCK':
      return buyStock(state, action.supplierId, action.ingredientId, action.units);
    case 'BUY_PACKAGE':
      return buyPackage(state, action.packageId);
    case 'BUY_ITEMS':
      return buyItems(state, action.items, action.discount);
    case 'BUY_TRUCK_PACK':
      return buyTruckPack(state, action.pack);
    case 'BUY_TRUCK_ITEM_PACK':
      return buyTruckItemPack(state, action.item, action.pack);
    case 'DISCARD_TRUCK_LOT':
      return discardTruckLotAction(state, action.item, action.boughtOn, action.lastEvening);
    case 'ACKNOWLEDGE_GENVAG':
      return { ...state, economy: { ...state.economy, genvagAcknowledged: true } };
    case 'RESET_TO_EXAM': {
      // ORDER 396 Del 4 — "Gå till Måltidens hus" från GenvagsSida.
      // Rulla tillbaka foodtruck-öppningen; ladder behålls men nollställs
      // via omstart (undefined). Spelaren tar sig till provet igen.
      const loan = state.economy.loan;
      const cashBack = (state.economy.tookShortcut && loan) ? -loan.originalSek : 0;
      return {
        ...state,
        cash: state.cash + cashBack,
        economy: {
          ...state.economy,
          businessClass: null,
          truckSpot: undefined,
          tookShortcut: false,
          genvagAcknowledged: false,
          loan: null
        },
        ladder: undefined
      };
    }
    case 'ACCEPT_SHORTCUT_TOP_UP': {
      // ORDER 388 A §4 — banken fyller på mellanskillnaden efter genvägen.
      if (!state.economy.tookShortcut || state.economy.shortcutTopUpTaken) return state;
      const topUp = foodtruckLoanTopUpSek(state);
      if (topUp <= 0) return state;
      const currentLoan = state.economy.loan;
      const nextLoan = currentLoan
        ? { ...currentLoan, originalSek: currentLoan.originalSek + topUp, principalSek: currentLoan.principalSek + topUp }
        : { originalSek: topUp, principalSek: topUp, weeksLeft: 52 };
      return {
        ...state,
        cash: state.cash + topUp,
        economy: { ...state.economy, loan: nextLoan, shortcutTopUpTaken: true }
      };
    }
    case 'TOGGLE_LOYALTY_CARD': {
      // ORDER 394 Del 5 beslut 3 — stamgästkortet som stående beslut. Ingen
      // effekt på gameplay än (effektvärden saknas i D17-spec); state-fältet
      // finns så panelen kan visa på/av och rapporten kan läsa det.
      const active = !state.economy.loyaltyCardActive;
      return {
        ...state,
        economy: {
          ...state.economy,
          loyaltyCardActive: active,
          loyaltyCardSinceDay: active ? state.day.dayNumber : null
        }
      };
    }
    case 'SPEND_ON_CAMPAIGN':
      return spendOnCampaign(state, action.channel, action.amountSek);
    case 'BOOK_GUEST_CHEF':
      return bookGuestChef(state, action.kind, action.chefName, action.dayNumber);
    case 'CANCEL_GUEST_CHEF':
      return cancelGuestChef(state);
    case 'BUY_SHORT_DATE':
      return buyShortDate(state);
    case 'DECLINE_SHORT_DATE':
      return state.day.shortDateOffer ? { ...state, day: { ...state.day, shortDateOffer: null } } : state;
    case 'TENSION_RUSH_BUY':
      return tensionRushBuy(state);
    case 'TENSION_TELL_QUEUE':
      return tensionTellQueue(state);
    case 'TENSION_HALF_PORTION':
      return tensionHalfPortion(state);
    case 'MARK_REVIEWS_READ':
      return state.reviewInbox
        ? { ...state, reviewInbox: { ...state.reviewInbox, unread: 0 } }
        : state;
    case 'MARK_PORTFOLIO_SEEN': {
      // ORDER 370B.5 — slå ihop de aktuella nycklarna med listan över sedda så att
      // "Ny"-brickan bara visas första gången.
      const seen = new Set(state.portfolioSeenEvidenceKeys ?? []);
      for (const k of action.keys) seen.add(k);
      return { ...state, portfolioSeenEvidenceKeys: [...seen] };
    }
    case 'RETURN_ITEMS':
      return returnItems(state, action.items);
    case 'COMPOSE_MENU':
      return composeMenu(state, action.dishes);
    default:
      return state;
  }
}

// ORDER 047 §8 — dev-only shortcut. Fires fireCollapse if we're in a
// running service post-prep with no collapse already latched. No-op
// otherwise (during morning/afternoon/evening/opening/prep the
// collapse mechanic doesn't apply, so this action does nothing).
// ORDER 075 (M2) — pick a morning activity. Refuses unless period
// is 'morning' AND under the per-day cap AND the activity is
// available (not repeated within the weekly-availability window).
// Cost posts immediately as a negative 'other' ledger line so the
// player sees the till move at pick time; the CapitalDelta effect
// applies at end-of-day.
function pickActivity(state: SimulationState, id: string): SimulationState {
  if (state.day.period !== 'morning') return state;
  // ORDER 313 §2 — låst tills första provet är klarat.
  if (investLocked(state)) return state;
  if (state.day.pickedActivityIds.includes(id)) return state;
  // ORDER 264 — satsningar och paviljongsbesök delar schemaplatserna.
  if (scheduleSlotsLeft(state) <= 0) return state;
  const activity = activityById(id);
  if (!activity) return state;
  // ORDER 334 A — AW bara i källaren och på vardagarna.
  if (!activityAvailable(state, activity)) return state;
  // ORDER 265 — golvet är kreditramen för satsningar (speldesign > Golvet).
  if (state.cash - activity.costSek < -creditLineSek(state)) return state;
  // Weekly gate — reject if this activity was picked within the last
  // WEEKLY_GATE_DAYS days.
  if (activity.availability === 'weekly') {
    const cutoff = state.day.dayNumber - WEEKLY_GATE_DAYS;
    if (state.activityHistory.some((h) => h.id === id && h.pickedOnDay > cutoff)) {
      return state;
    }
  }
  const next: SimulationState = {
    ...state,
    day: {
      ...state.day,
      pickedActivityIds: [...state.day.pickedActivityIds, id]
    },
    activityHistory: [
      ...state.activityHistory,
      { id, pickedOnDay: state.day.dayNumber }
    ]
  };
  // Post upfront cost.
  if (activity.costSek > 0) {
    applyCashCost(next, activity.costSek);
    postLedger(next, {
      category: 'other',
      amount: -activity.costSek,
      cause: strings.ledgerCause.investment(activityName(activity)),
      causeId: id
    });
  }
  return next;
}

// ORDER 075 (M2) — unpick a morning activity. Refunds the upfront
// cost (posts a positive 'other' line balancing the pick-cost line).
// Only allowed during morning (once the day advances past morning
// the pick is committed).
function unpickActivity(state: SimulationState, id: string): SimulationState {
  if (state.day.period !== 'morning') return state;
  if (!state.day.pickedActivityIds.includes(id)) return state;
  const activity = activityById(id);
  if (!activity) return state;
  const next: SimulationState = {
    ...state,
    day: {
      ...state.day,
      pickedActivityIds: state.day.pickedActivityIds.filter((x) => x !== id)
    },
    activityHistory: state.activityHistory.filter(
      (h) => !(h.id === id && h.pickedOnDay === state.day.dayNumber)
    )
  };
  if (activity.costSek > 0) {
    // Refund via cash-delta (not a revenue event); post the balancing
    // ledger line.
    applyCashDelta(next, activity.costSek);
    postLedger(next, {
      category: 'other',
      amount: activity.costSek,
      cause: strings.ledgerCause.investmentRefunded(activityName(activity)),
      causeId: id
    });
  }
  return next;
}

// ORDER 075 (M2) — apply each picked activity's end-of-day effect.
// Called at day rollover just after wages so the ledger reads
// "wage lines → activity effect lines → next morning". Capital
// deltas mutate capitals directly (not via enablers — enabler
// routing is M6/M7 scope).
function applyActivityEffectsOnDayClose(draft: SimulationState, cashCharged = false): void {
  for (const id of draft.day.pickedActivityIds) {
    const activity = activityById(id);
    if (!activity) continue;
    // Economic effect posts as a signed 'other' ledger line.
    if (activity.effect.economic !== 0 && !cashCharged) {
      applyCashDelta(draft, activity.effect.economic);
      postLedger(draft, {
        category: 'other',
        amount: activity.effect.economic,
        cause: strings.ledgerCause.investmentEffect(activityName(activity)),
        causeId: id
      });
    }
    // Social and ecological effects move capitals directly, clamped.
    const s = draft.capitals.values.social + activity.effect.social;
    const e = draft.capitals.values.ecological + activity.effect.ecological;
    draft.capitals = {
      ...draft.capitals,
      values: {
        social: Math.max(0, Math.min(1, s)),
        ecological: Math.max(0, Math.min(1, e))
      }
    };
  }
}

// ---------- ORDER 077 §4 (M4) — menu + kitchen + stock ------------------

// ORDER 275 — computePlatesRemaining bor i stockPackages.ts (samma beräkning).

function buyStock(
  state: SimulationState,
  supplierId: string,
  ingredientId: string,
  units: number
): SimulationState {
  if (state.day.period !== 'morning') return state;
  if (units <= 0 || !Number.isFinite(units)) return state;
  const supplier = findSupplier(supplierId);
  const ingredient = findIngredient(ingredientId);
  if (!supplier || !ingredient) return state;
  if (!ingredient.suppliers.includes(supplierId)) return state;

  // ORDER 259 (VO 2026-09-22): short-delivery-roll får egen slumpström
  // härledd ur seed + ingredientId. Före denna ändring konsumerade
  // `state.rngState` en next() → arrival-schedulet i nästa OPEN_SERVICE
  // förskjöts, vilket ändrade gäst-antalet mellan mätpass som bara
  // skilde sig på om BUY_STOCK dispatchats. Nu bevaras sim-rng
  // oberoende av lager-dispatchar. Samma pattern som anchor-picker
  // (ORDER 238).
  let hash = state.seed;
  for (let i = 0; i < ingredientId.length; i++) {
    hash = ((hash * 31) + ingredientId.charCodeAt(i)) | 0;
  }
  const isoRng = createRng((hash * 2246822519) >>> 0);
  const roll = isoRng.next();
  const received = roll < (1 - supplier.reliability) ? Math.max(0, units - 1) : units;

  const costSek = ingredient.baseCostSek * supplier.priceIndex * units;
  const nextStock = { ...state.stock };
  nextStock[ingredientId] = (nextStock[ingredientId] ?? 0) + received;
  const nextEco = Math.max(0, Math.min(1, state.capitals.values.ecological + supplier.ecoDelta * units));

  const next: SimulationState = {
    ...state,
    // rngState orörd — isolerad stream ovan
    stock: nextStock,
    capitals: {
      ...state.capitals,
      values: { ...state.capitals.values, ecological: nextEco }
    },
    day: {
      ...state.day,
      platesRemaining: computePlatesRemaining(state.menu, nextStock, state.dishPortions)
    }
  };
  // ORDER 259 (VO 2026-09-22): stock-inköp är asset-conversion (kassa
  // → varor), inte servicekostnad. `applyCashDelta` drar bara kassan
  // utan att öka `state.cost`, så `costThisService` (state.cost delta
  // under service-fönstret) inte inkluderar lager-inköp.
  applyCashDelta(next, -costSek);
  postLedger(next, {
    category: 'stock',
    amount: -costSek,
    cause: strings.ledgerCause.purchase(units, ingredient.name, supplier.name),
    causeId: `${supplierId}:${ingredientId}`
  });
  if (received < units) {
    next.eventStream = [
      ...next.eventStream,
      {
        at: state.simTime,
        text: strings.simEvent.shortDelivery(supplier.name, received, units, ingredient.name),
        category: 'ambient',
        causeTag: 'stock_out',
        causeChainId: null,
        sustainability: 'economic',
        kind: 'supplier_short',
        scenarioId: null
      }
    ];
  }
  return next;
}

// ORDER 360R — foodtruckens lager: storpack (20 portioner × 0,85 per portion) eller
// småpack (5 portioner × fullt pris). Går att köpa bara på morgonen när klassen är
// foodtruck. Kassan sjunker direkt och partiet läggs till day.truckInventory med
// inköpsdag och sista kväll (TRUCK_SHELF_EVENINGS, sim/truckInventory.ts).
// ORDER 360T — byn som minns, sim-effekterna. Körs vid dygnsrollovern (ny morgon).
// Två händelser kan fyras: inspektören (en gång i veckan, sannolikheten
// `inspectorRiskPerWeek`) och Åsa-vändpunkter (varje nytt moment en gång).
function applyVillageMemoryOnMorning(draft: SimulationState): void {
  const cal = calendarFor(draft.day.dayNumber);
  // §4 Inspektören: kommer bara en gång i veckan (måndag), med dragningen i villageMemoryLive.
  if (cal.weekday === 'mon' && draft.lastInspectorWeek !== cal.absoluteWeek) {
    const ev = inspectorEvent(draft);
    if (ev) {
      draft.lastInspectorWeek = cal.absoluteWeek;
      draft.reputation = Math.max(0, draft.reputation - ev.reputationHit / 100);
      draft.eventStream = [...draft.eventStream, {
        at: draft.simTime,
        text: ev.outcome === 'pass'
          ? strings.villageMemory.inspector.pass(ev.reputationHit)
          : strings.villageMemory.inspector.fail(ev.reputationHit),
        category: 'ambient', causeTag: 'reviewer', causeChainId: null,
        sustainability: 'social', kind: 'inspection', scenarioId: null
      }];
    }
  }
  // §6 Åsa: nya vändpunkter. En rad per moment, bara första gången.
  const shown = draft.shownAsaMoments ?? [];
  const fresh = newAsaMoments(draft, shown);
  if (fresh.length > 0) {
    draft.shownAsaMoments = [...shown, ...fresh];
    for (const m of fresh) {
      draft.eventStream = [...draft.eventStream, {
        at: draft.simTime,
        text: strings.villageMemory.asaMoment[m],
        category: 'positive', causeTag: null, causeChainId: null,
        sustainability: 'social', kind: 'asa_turning_point', scenarioId: null
      }];
    }
  }
  // §5 Signaturrätten: en rad i strömmen första gången den låses upp.
  if (hasSignatureDish(draft) && !draft.signatureDishNoticed) {
    draft.signatureDishNoticed = true;
    draft.eventStream = [...draft.eventStream, {
      at: draft.simTime,
      text: strings.villageMemory.signature.unlocked,
      category: 'positive', causeTag: null, causeChainId: null,
      sustainability: 'social', kind: 'signature_dish_unlocked', scenarioId: null
    }];
  }
}

function buyTruckPack(state: SimulationState, pack: TruckPack): SimulationState {
  if (state.day.period !== 'morning') return state;
  if (state.economy.businessClass !== 'foodtruck') return state;
  const { portions, costSek } = truckPackDetails(pack);
  if (portions <= 0 || costSek <= 0) return state;
  const inv = state.day.truckInventory ?? { lots: [], startPortions: 0, servedTonight: 0 };
  const nextInv = addTruckLot(inv, pack, state.day.dayNumber);
  const next: SimulationState = {
    ...state,
    day: { ...state.day, truckInventory: nextInv, stockBoughtToday: true }
  };
  applyCashDelta(next, -costSek);
  postLedger(next, {
    category: 'stock',
    amount: -costSek,
    cause: strings.truckStock.ledger(pack === 'large' ? strings.truckStock.largePack : strings.truckStock.smallPack, portions),
    causeId: `truck-pack-${pack}`
  });
  return next;
}

// ORDER 389 1b + ORDER 390 D16 §9 (Anders 2026-12-17) — paket per vara.
// Bröd (shelf 1), korv (shelf 3) och tillbehör (shelf 7) köps var för sig.
// Storlekarna i TRUCK_ITEM_PACKS (balance.ts).
function buyTruckItemPack(state: SimulationState, item: TruckItem, pack: TruckPack): SimulationState {
  if (state.day.period !== 'morning') return state;
  if (state.economy.businessClass !== 'foodtruck') return state;
  const details = truckItemPackDetails(item, pack);
  if (details.units <= 0 || details.costSek <= 0) return state;
  const inv = state.day.truckInventory ?? { lots: [], startPortions: 0, servedTonight: 0 };
  const nextInv = addTruckItemLot(inv, item, pack, state.day.dayNumber);
  const next: SimulationState = {
    ...state,
    day: { ...state.day, truckInventory: nextInv, stockBoughtToday: true }
  };
  applyCashDelta(next, -details.costSek);
  const itemLabel = item === 'korv' ? 'korv' : item === 'bread' ? 'bröd' : 'tillbehör';
  postLedger(next, {
    category: 'stock',
    amount: -details.costSek,
    cause: `Vagnens lager: ${itemLabel}, ${details.units} ${item === 'extras' ? 'portioner tillbehör' : 'st'}`,
    causeId: `truck-item-${item}-${pack}`
  });
  return next;
}

// ORDER 394 Del 2 (Anders 2026-12-17) — Slänga: ett eget Bedöma-val.
// Spelaren slänger ett brödparti (eller annan vara) från kylen. Slängt
// blir svinn med miljöavgift och påverkar svinnandel + ekologiska poäng.
// Avgiften dras direkt från kassan; wasteShare uppdateras vid service-
// close (recentWasteShares i reducer). Här läggs värdet i day.discardedGoodsSek/Fee.
function discardTruckLotAction(
  state: SimulationState,
  item: TruckItem,
  boughtOn: number,
  lastEvening: number
): SimulationState {
  if (state.day.period !== 'morning') return state;
  if (state.economy.businessClass !== 'foodtruck') return state;
  const inv = state.day.truckInventory;
  if (!inv) return state;
  const result = discardTruckLot(inv, { item, boughtOn, lastEvening });
  if (result.wastedPortions === 0 && result.wastedGoodsSek === 0) return state;
  const next: SimulationState = {
    ...state,
    day: {
      ...state.day,
      truckInventory: result.inv,
      discardedGoodsSek: (state.day.discardedGoodsSek ?? 0) + result.wastedGoodsSek,
      discardedFeeSek: (state.day.discardedFeeSek ?? 0) + result.wasteFeeSek
    }
  };
  if (result.wasteFeeSek > 0) {
    applyCashCost(next, result.wasteFeeSek);
    const itemLabel = item === 'korv' ? 'korv' : item === 'bread' ? 'bröd' : 'tillbehör';
    postLedger(next, {
      category: 'waste',
      amount: -result.wasteFeeSek,
      cause: `Slängt ${result.wastedPortions} ${itemLabel}: miljöavgift`,
      causeId: `truck-discard-${item}-${state.day.dayNumber}`
    });
  }
  return next;
}

// ORDER 391B (Anders 2026-12-17) — marknadsföring. Spelaren spenderar ett
// belopp på en kanal på morgonen. Beloppet dras direkt, effekten läggs i
// campaignRoll och verkar CAMPAIGNS.channels[kanal].verkansKvallar framåt.
function spendOnCampaign(state: SimulationState, channel: 'posters' | 'shortVideo' | 'imageFeed' | 'dagbladet', amountSek: number): SimulationState {
  if (state.day.period !== 'morning') return state;
  if (amountSek <= 0) return state;
  if (state.cash < amountSek) return state;
  const today = state.day.dayNumber;
  const nextRoll = [...(state.economy.campaignRoll ?? []), { dayNumber: today, channel, amountSek }];
  const next: SimulationState = {
    ...state,
    economy: { ...state.economy, campaignRoll: nextRoll },
    day: { ...state.day, campaignsToday: [...(state.day.campaignsToday ?? []), { channel, amountSek }] }
  };
  applyCashDelta(next, -amountSek);
  const chLabel = channel === 'posters' ? 'Affischer' : channel === 'shortVideo' ? 'Korta videor' : channel === 'imageFeed' ? 'Bildflödet' : 'Grythyttans Dagblad';
  postLedger(next, {
    category: 'other',
    amount: -amountSek,
    cause: `Marknadsföring: ${chLabel}`,
    causeId: `campaign-${channel}-${today}`
  });
  return next;
}

// ORDER 391D + ORDER 393 Del 3 (Anders 2026-12-17) — boka gästspel. En bokning
// åt gången. Arvodet DRAS INTE vid bokningen — det dras på gästspelskvällen
// (se chargeGuestChefOnEvening, kallas när servicen stänger den dagen).
function bookGuestChef(state: SimulationState, kind: 'campus' | 'star', chefName: string, dayNumber: number): SimulationState {
  if (state.day.period !== 'morning') return state;
  if (state.economy.guestChefBooking) return state; // en åt gången
  if (dayNumber - state.day.dayNumber < GUEST_CHEF.bookLeadEvenings) return state;
  const feeSek = kind === 'campus' ? GUEST_CHEF.campusFeeSek : GUEST_CHEF.starFeeSek;
  if (kind === 'star' && state.reputation < GUEST_CHEF.starReputationThreshold) return state;
  // Check kassan räcker vid bokning (sanity), men ingen debit än.
  if (state.cash < feeSek) return state;
  return {
    ...state,
    economy: { ...state.economy, guestChefBooking: { kind, chefName, dayNumber, bookedOnDay: state.day.dayNumber, feeSek } }
  };
}

// ORDER 391D + ORDER 393 Del 3 — avbokning. Arvodet drogs INTE vid bokning
// (ändrat i ORDER 393), så avbokning tar bara HÄLFTEN som avbokningsavgift
// (cancelFeeShare) av arvodet och lämnar ingen bokning kvar.
function cancelGuestChef(state: SimulationState): SimulationState {
  const booking = state.economy.guestChefBooking;
  if (!booking) return state;
  const eveningsBefore = booking.dayNumber - state.day.dayNumber;
  if (eveningsBefore < GUEST_CHEF.cancelUntilEveningsBefore) return state;
  const cancelFee = Math.round(booking.feeSek * GUEST_CHEF.cancelFeeShare);
  const next: SimulationState = {
    ...state,
    economy: { ...state.economy, guestChefBooking: null }
  };
  if (cancelFee > 0) {
    applyCashDelta(next, -cancelFee);
    postLedger(next, { category: 'other', amount: -cancelFee, cause: `Avbokat gästspel: ${booking.chefName} (halva arvodet)`, causeId: 'guest-chef-cancel' });
  }
  return next;
}

// ORDER 390C (Anders 2026-12-16) — spelaren tackar ja till morgonens
// kort-datum-erbjudande. Partiet håller bara 1 kväll (shelf 1 oavsett
// livsmedel) och kostar (1 − discount) × ordinarie pris.
function buyShortDate(state: SimulationState): SimulationState {
  if (state.day.period !== 'morning') return state;
  if (state.economy.businessClass !== 'foodtruck') return state;
  const offer = state.day.shortDateOffer;
  if (!offer) return state;
  // ORDER 390 k5 §2 — pack 'xlarge' = 2 × large (40 portioner). Vi lägger till
  // storpackarna separat men med samma shortDate-flagga.
  const packsToAdd: Array<'small' | 'large'> = offer.pack === 'xlarge' ? ['large', 'large'] : [offer.pack];
  const totalPortions = packsToAdd.reduce((a, p) => a + truckPackDetails(p).portions, 0);
  const totalCost = packsToAdd.reduce((a, p) => a + truckPackDetails(p).costSek, 0);
  const costSek = Math.round(totalCost * (1 - offer.discount));
  if (state.cash < costSek) return state;
  let nextInv = state.day.truckInventory ?? { lots: [], startPortions: 0, servedTonight: 0 };
  for (const p of packsToAdd) {
    nextInv = addTruckLot(nextInv, p, state.day.dayNumber, { shortDate: true, discount: offer.discount });
  }
  const next: SimulationState = {
    ...state,
    day: {
      ...state.day,
      truckInventory: nextInv,
      stockBoughtToday: true,
      shortDateOffer: null,
      shortDatePurchasedPortions: (state.day.shortDatePurchasedPortions ?? 0) + totalPortions
    }
  };
  applyCashDelta(next, -costSek);
  postLedger(next, {
    category: 'stock',
    amount: -costSek,
    cause: `Kort datum · ${totalPortions} portioner (−${Math.round(offer.discount * 100)} %) · håller 1 kväll · Hyttängens Chark`,
    causeId: 'short-date-buy'
  });
  return next;
}

// ORDER 389C (Anders 2026-12-16) — spelarens drag mitt i kvällen när kön är
// längre än lagret. Vart och ett dispatchas som egen action, en gång per kväll.
// Rushköpet dras på kassan nu men lagret läggs till först när simTime når
// rushBuyArrivesAt (1–3 halvtimmesrutor slumpat). Tick-handlern
// applyPendingRushBuy() i runTick kör tillägget när tiden kommer.
// ORDER 389F kalibrering: leverantören stänger kl. 20.00 (rushBuyLastClock) —
// rush buy avvisas efter den tiden. Leveransens delay är slumpad [1, 3] rutor
// så spelaren inte vet exakt när paketet kommer.
function tensionRushBuy(state: SimulationState): SimulationState {
  if (state.economy.businessClass !== 'foodtruck') return state;
  const inService = state.day.period === 'lunch' || state.day.period === 'dinner';
  if (!inService) return state;
  if (state.day.tensionMoves?.rushBuyAt != null) return state;
  // Leverantören stänger kl. 20.00 — ingen rush buy efter det.
  if (clockMinutes(state) >= TENSION.rushBuyLastClock) return state;
  const { portions, costSek } = truckPackDetails('small');
  const rushCost = Math.round(costSek * TENSION.rushBuyPriceK);
  if (state.cash < rushCost) return state;
  // Slumpad delay inom [1, 3] rutor med fröet + dagnummer + simTime.
  const [lo, hi] = TENSION.rushBuyDelayCells;
  const seed = state.seed ?? 0;
  const roll = (signedKey(seed, `tension|rushbuy|${state.day.dayNumber}|${Math.floor(state.simTime)}`) + 1) / 2; // 0..1
  const cells = Math.max(lo, Math.min(hi, lo + Math.floor(roll * (hi - lo + 1))));
  const arrivesAt = state.simTime + cells * CLOCK.cellMinutes * INCIDENTS.simSecondsPerMinute;
  const next: SimulationState = {
    ...state,
    day: {
      ...state.day,
      tensionMoves: { ...(state.day.tensionMoves ?? {}), rushBuyAt: state.simTime, rushBuyArrivesAt: arrivesAt }
    },
    tensionMovesLog: [...(state.tensionMovesLog ?? []), { day: state.day.dayNumber, move: 'rushBuy' as const, outcome: 'unknown' as const }]
  };
  applyCashDelta(next, -rushCost);
  postLedger(next, {
    category: 'stock',
    amount: -rushCost,
    cause: `Skicka efter mer · ${portions} portioner i småpack (1,5×) · kommer om 30–90 min`,
    causeId: 'tension-rush-buy'
  });
  return next;
}

// ORDER 389C — applyPendingRushBuy: kör i varje sim-tick. Lägger till det
// förkomna småpacketet när simTime passerar rushBuyArrivesAt. Markerar sedan
// arrivesAt=null så det inte tillkommer två gånger.
export function applyPendingRushBuy(draft: SimulationState): void {
  const moves = draft.day.tensionMoves;
  if (!moves || moves.rushBuyArrivesAt == null) return;
  if (draft.simTime < moves.rushBuyArrivesAt) return;
  const inv = draft.day.truckInventory ?? { lots: [], startPortions: 0, servedTonight: 0 };
  draft.day = {
    ...draft.day,
    truckInventory: addTruckLot(inv, 'small', draft.day.dayNumber),
    tensionMoves: { ...moves, rushBuyArrivesAt: null }
  };
}

function tensionTellQueue(state: SimulationState): SimulationState {
  if (state.economy.businessClass !== 'foodtruck') return state;
  if (state.day.tensionMoves?.tellQueueAt != null) return state;
  const waiting = state.guests.filter((g) => g.state === 'waiting');
  // En andel går direkt (toldQueueLeaveShare). De markeras som 'leaving'.
  const leaveN = Math.min(waiting.length, Math.ceil(waiting.length * TENSION.toldQueueLeaveShare));
  const leaveIds = new Set(waiting.slice(0, leaveN).map((g) => g.id));
  const nextGuests = state.guests.map((g) =>
    leaveIds.has(g.id) ? { ...g, state: 'leaving' as const, stateTime: state.simTime } : g
  );
  const nextWaitingIds = state.waitingIds.filter((id) => !leaveIds.has(id));
  return {
    ...state,
    guests: nextGuests,
    waitingIds: nextWaitingIds,
    day: {
      ...state.day,
      tensionMoves: { ...(state.day.tensionMoves ?? {}), tellQueueAt: state.simTime }
    },
    tensionMovesLog: [...(state.tensionMovesLog ?? []), { day: state.day.dayNumber, move: 'tellQueue' as const, outcome: 'unknown' as const }]
  };
}

function tensionHalfPortion(state: SimulationState): SimulationState {
  if (state.economy.businessClass !== 'foodtruck') return state;
  if (state.day.tensionMoves?.halfPortionAt != null) return state;
  // Markerar dispatch-tid och loggar för portfolion. Satisfaction-reduktion
  // + halvt pris appliceras på gäst-nivå i reducer.ts (truck-raden).
  return {
    ...state,
    day: {
      ...state.day,
      tensionMoves: { ...(state.day.tensionMoves ?? {}), halfPortionAt: state.simTime }
    },
    tensionMovesLog: [...(state.tensionMovesLog ?? []), { day: state.day.dayNumber, move: 'halfPortion' as const, outcome: 'unknown' as const }]
  };
}

// ORDER 389C — vid dagens slut: bedöm utfallen för dagens tension-moves.
// ORDER 389F kalibreringsbeslut 2 (2026-12-16): rushBuy är 'good' bara om
// INGEN blev utan efter leveransen (walkedCount === 0). Detta gör dragets
// goda-utfall mer selektivt så Kunnig/Ignorerande kan skilja sig åt.
// Heuristik:
//  - rushBuy: 'good' om walkedCount === 0 (ingen gick utan efter leveransen).
//  - tellQueue: 'good' om minst 3 gäster blev utan (ryktesförlusten halverades
//    och gjorde faktiskt skillnad) — ORDER 389F k4 §3.
//  - halfPortion: 'good' om minst 2 gäster fått halv portion (draget nådde
//    gästerna) — ORDER 389F k4 §3.
export function scoreTensionMoves(draft: SimulationState): void {
  if (!draft.tensionMovesLog || draft.tensionMovesLog.length === 0) return;
  const walked = draft.day.walkedCount ?? 0;
  const halfServed = draft.day.tensionMoves?.halfPortionServed ?? 0;
  const today = draft.day.dayNumber;
  draft.tensionMovesLog = draft.tensionMovesLog.map((e) => {
    if (e.day !== today || e.outcome !== 'unknown') return e;
    let good = false;
    if (e.move === 'rushBuy') good = walked === 0;
    else if (e.move === 'tellQueue') good = walked >= 3;
    else if (e.move === 'halfPortion') good = halfServed >= 2;
    return { ...e, outcome: good ? 'good' : 'bad' };
  });
}

function composeMenu(
  state: SimulationState,
  dishes: readonly { dishId: string; price: number }[]
): SimulationState {
  if (state.day.period !== 'morning') return state;
  const entries: SimulationState['menu'] = [];
  for (const d of dishes) {
    const dish = findDish(d.dishId);
    if (!dish) continue;
    if (!(d.price > 0 && Number.isFinite(d.price))) continue;
    // Freeze ingredient cost at compose time — use the min-supplier
    // estimate as a proxy; when the player has bought from a specific
    // supplier the estimate is at least a lower bound. Guarantees
    // DoD 1's "every dish has an ingredient cost" > 0.
    const ingredientCostSek = dish.recipe.reduce((sum, r) => {
      const ing = findIngredient(r.ingredientId);
      if (!ing) return sum;
      // Pick cheapest available supplier the player has stock from,
      // else the ingredient's base cost × cheapest-supplier index.
      let unitCost = Infinity;
      for (const supId of ing.suppliers) {
        const sup = findSupplier(supId);
        if (!sup) continue;
        const c = ing.baseCostSek * sup.priceIndex;
        if (c < unitCost) unitCost = c;
      }
      if (!Number.isFinite(unitCost)) unitCost = ing.baseCostSek;
      return sum + unitCost * r.units;
    }, 0);
    entries.push({ dishId: d.dishId, price: d.price, ingredientCostSek });
  }
  return {
    ...state,
    menu: entries,
    day: {
      ...state.day,
      platesRemaining: computePlatesRemaining(entries, state.stock, state.dishPortions),
      stockOutEvents: []
    }
  };
}

// ORDER 079 §2 (M4a) — attractiveness-weighting constant. K = 2 gives
// ±50 % pricing swings producing ~⅓ / ~3× demand swings. Named so a
// future retune touches one place.
const ATTRACTIVENESS_K = 2;

// ORDER 079 §3 (M4a) — probability a guest whose target dish is out
// substitutes to the cheapest still-available dish, versus walking.
// 30/70 split; harsher than a real restaurant so DoD 2 can force both
// outcomes in a modest-length script.
const SUBSTITUTE_PROBABILITY = 0.30;

// ORDER 079 §4 (M4a) — reputation hits on the two out-of-stock outcomes.
const REP_HIT_SUBSTITUTE = 0.02;
const REP_HIT_WALKOUT    = 0.05;

// Attractiveness weight per menu entry: exp(−(Δprice / suggested) × K).
// Zero-safe if suggestedPrice is 0 (returns 1 = neutral).
function attractivenessWeight(price: number, suggestedPrice: number): number {
  if (!(suggestedPrice > 0)) return 1;
  const delta = (price - suggestedPrice) / suggestedPrice;
  return Math.exp(-delta * ATTRACTIVENESS_K);
}

// Pick a dish from the full menu, weighted by attractiveness. Returns
// the picked MenuEntry (regardless of whether stock is available for
// it — the "wanted" dish; the stock check happens in the caller).
function pickTargetDish(
  menu: SimulationState['menu'],
  rngRoll: number
): SimulationState['menu'][number] | null {
  if (menu.length === 0) return null;
  const weights: number[] = [];
  let total = 0;
  for (const m of menu) {
    const dish = findDish(m.dishId);
    const w = dish ? attractivenessWeight(m.price, dish.suggestedPrice) : 1;
    weights.push(w);
    total += w;
  }
  if (!(total > 0)) return menu[0];
  let x = rngRoll * total;
  for (let i = 0; i < menu.length; i++) {
    x -= weights[i];
    if (x <= 0) return menu[i];
  }
  return menu[menu.length - 1];
}

// The four possible outcomes at the pay tick under M4 + M4a.
// ORDER 258 — served/substituted returnerar nu även `ingredientCostSek`
// från menyns frozen värde (per rätt, inte flat per minut).
export type DrawOutcome =
  | { kind: 'served';    dishId: string; price: number; ingredientCostSek: number }
  | { kind: 'substituted'; targetDishId: string; servedDishId: string; price: number; ingredientCostSek: number }
  | { kind: 'walked';    targetDishId: string }
  | { kind: 'no-menu'    };

// Draw one dish for a paying guest under M4 + M4a. Picks a target
// dish via attractiveness weighting over the full menu, then routes
// to serve / substitute / walk based on stock. Mutates draft.stock,
// draft.day.platesRemaining, and fires the stock_out ambient line
// exactly once per dish per service via draft.day.stockOutEvents.
//
// Two independent RNG rolls per call:
//   - `targetRoll` picks which dish the guest wants (attractiveness
//     weighting over the full menu).
//   - `substituteRoll` decides substitute-vs-walk when the target is
//     out of stock. Independent from targetRoll so the 30/70 split
//     converges to its actual probabilities over a sample.
export function drawMenuDishForGuest(
  draft: SimulationState,
  guestId: string,
  simTime: number,
  targetRoll: number,
  substituteRoll: number
): DrawOutcome {
  if (draft.menu.length === 0) return { kind: 'no-menu' };
  // ORDER 275 — i klasser med paket väljer gästen en rätt här och en dryck
  // för sig (stockPackages.ts drawDrinkForGuest).
  const dishMenu = usesPackages(draft) ? draft.menu.filter((m) => findDish(m.dishId)?.kind !== 'drink') : draft.menu;
  if (dishMenu.length === 0) return { kind: 'no-menu' };

  // ORDER 079 §2 — weighted target pick over the full menu.
  const target = pickTargetDish(dishMenu, targetRoll);
  if (!target) return { kind: 'no-menu' };
  const targetDish = findDish(target.dishId);
  if (!targetDish) return { kind: 'no-menu' };

  const targetOut = (draft.day.platesRemaining[target.dishId] ?? 0) === 0;

  // Helper: serve the dish, decrement stock, fire stock_out if the
  // draw hits zero. Shared between the target-available and
  // substitute paths.
  const serve = (entry: SimulationState['menu'][number]): void => {
    const dish = findDish(entry.dishId);
    if (!dish) return;
    const nextStock = { ...draft.stock };
    for (const r of dish.recipe) {
      nextStock[r.ingredientId] = (nextStock[r.ingredientId] ?? 0) - r.units;
    }
    draft.stock = nextStock;
    draft.day.platesRemaining = computePlatesRemaining(draft.menu, nextStock, draft.dishPortions);
    // Fire stock_out (M4 DoD 3 mechanic) for any menu dish whose plate
    // count just hit 0 and hasn't fired yet this service.
    for (const m of draft.menu) {
      if ((draft.day.platesRemaining[m.dishId] ?? 0) === 0
        && !draft.day.stockOutEvents.includes(m.dishId)) {
        const runOutDish = findDish(m.dishId);
        if (!runOutDish) continue;
        draft.day.stockOutEvents = [...draft.day.stockOutEvents, m.dishId];
        draft.eventStream = [
          ...draft.eventStream,
          {
            at: simTime,
            text: strings.simEvent.ranOut(runOutDish.name),
            category: 'ambient',
            causeTag: 'stock_out',
            causeChainId: null,
            sustainability: 'economic',
            kind: 'dish_ran_out',
            scenarioId: null
          }
        ];
      }
    }
  };

  if (!targetOut) {
    serve(target);
    void guestId;
    return { kind: 'served', dishId: target.dishId, price: target.price, ingredientCostSek: target.ingredientCostSek };
  }

  // Target is out. Substitute vs walk per §3.
  // Substitute candidates = available dishes (plates > 0) EXCLUDING
  // the target. Pick the cheapest.
  const candidates = dishMenu.filter(
    (m) => m.dishId !== target.dishId
      && (draft.day.platesRemaining[m.dishId] ?? 0) > 0
  );

  // No available substitute → forced walkout.
  if (candidates.length === 0) {
    const before = draft.reputation;
    draft.reputation = clampReputation(draft.reputation - REP_HIT_WALKOUT);
    logRepDelta(draft, 'walkout', draft.reputation - before); // ORDER 256
    draft.day.walkedCount = (draft.day.walkedCount ?? 0) + 1;
    draft.eventStream = [
      ...draft.eventStream,
      {
        at: simTime,
        text: strings.simEvent.guestLeftMissing(targetDish.name),
        category: 'ambient',
        causeTag: 'stock_out',
        causeChainId: null,
        sustainability: 'social',
        kind: 'guest_walked',
        scenarioId: null
      }
    ];
    return { kind: 'walked', targetDishId: target.dishId };
  }

  // Substitute-vs-walk roll — independent RNG draw supplied by the
  // caller so the 30/70 split converges to its actual probabilities.
  if (substituteRoll < SUBSTITUTE_PROBABILITY) {
    // Substitute to cheapest available.
    const cheapest = candidates.reduce(
      (acc, m) => (m.price < acc.price ? m : acc),
      candidates[0]
    );
    const cheapestDish = findDish(cheapest.dishId);
    if (!cheapestDish) return { kind: 'walked', targetDishId: target.dishId };
    serve(cheapest);
    const beforeSub = draft.reputation;
    draft.reputation = clampReputation(draft.reputation - REP_HIT_SUBSTITUTE);
    logRepDelta(draft, 'substitute', draft.reputation - beforeSub); // ORDER 256
    draft.day.substitutedCount = (draft.day.substitutedCount ?? 0) + 1;
    draft.eventStream = [
      ...draft.eventStream,
      {
        at: simTime,
        text: strings.simEvent.substituted(targetDish.name, cheapestDish.name),
        category: 'ambient',
        causeTag: 'stock_out',
        causeChainId: null,
        sustainability: 'social',
        kind: 'guest_substituted',
        scenarioId: null
      }
    ];
    return {
      kind: 'substituted',
      targetDishId: target.dishId,
      servedDishId: cheapest.dishId,
      price: cheapest.price,
      ingredientCostSek: cheapest.ingredientCostSek
    };
  }

  // Walk.
  const beforeWalk = draft.reputation;
  draft.reputation = clampReputation(draft.reputation - REP_HIT_WALKOUT);
  logRepDelta(draft, 'walkout', draft.reputation - beforeWalk); // ORDER 256
  draft.day.walkedCount = (draft.day.walkedCount ?? 0) + 1;
  draft.eventStream = [
    ...draft.eventStream,
    {
      at: simTime,
      text: strings.simEvent.guestLeftMissing(targetDish.name),
      category: 'ambient',
      causeTag: 'stock_out',
      causeChainId: null,
      sustainability: 'social',
      kind: 'guest_walked',
      scenarioId: null
    }
  ];
  return { kind: 'walked', targetDishId: target.dishId };
}

// ORDER 104 §Q1 — START_EXAM. Skapar currentExam om (a) inget aktivt
// prov, (b) slot finns kvar, (c) paviljong-id är känd. Provet lever
// tills COMPLETE_EXAM dispatchas — spelaren kan lämna paviljongen
// och komma tillbaka (§Q1: "provet är rummet"). Slot förbrukas när
// provet STARTAS, inte när det slutförs — annars kunde start-avbryt-
// spam ge obegränsad övning.
function startExam(
  state: SimulationState,
  pavilionId: string,
  seed: number
): SimulationState {
  // Guards. Alla returnerar state oförändrat om något villkor bryts —
  // no-op istället för Error, så UI-lager kan dispatcha optimistiskt
  // utan try/catch.
  if (state.currentExam !== null) return state;
  if (state.examSlotsUsed >= MAX_EXAM_SLOTS_PER_ROUND) return state;
  if (!(ALL_PAVILION_IDS as readonly string[]).includes(pavilionId)) return state;

  const questions = selectQuestionsForExam(
    pavilionId as PavilionId,
    EXAM_QUESTION_BANK,
    seed
  );
  // Paviljong utan matchande frågor: coverageErrors ska ha fångat det,
  // men försvara även här — no-op så inget krasch/oanvändbart state.
  if (questions.length === 0) return state;

  return {
    ...state,
    currentExam: {
      pavilionId,
      questionIds: questions.map((q) => q.id),
      answers: [],
      startedAt: state.simTime
    },
    examSlotsUsed: state.examSlotsUsed + 1
  };
}

// ORDER 104 §Q1 — ANSWER_EXAM_QUESTION. Lägger till svar på nästa
// obesvarad fråga i provet. Refuseras om ingen currentExam eller om
// alla frågor redan besvarats. `correct` + `score` är beräknade av
// UI-lagret via scoreQuestion i questionFormats.ts.
function answerExamQuestion(
  state: SimulationState,
  questionId: string,
  correct: boolean,
  score: number
): SimulationState {
  if (state.currentExam === null) return state;
  const nextIndex = state.currentExam.answers.length;
  if (nextIndex >= state.currentExam.questionIds.length) return state;
  // Om questionId inte matchar nästa förväntade fråga (UI-lager
  // trasslat) — no-op så state förblir konsistent.
  if (state.currentExam.questionIds[nextIndex] !== questionId) return state;
  return {
    ...state,
    currentExam: {
      ...state.currentExam,
      answers: [...state.currentExam.answers, { questionId, correct, score }]
    }
  };
}

// ORDER 104 §Q1 + §Q2 — COMPLETE_EXAM. Rensar currentExam och
// dispatchar krediter för varje rätt svar via ACCUMULATE_KNOWLEDGE-
// vägen (samma reducer, återanvänder logiken). Refuseras om ingen
// currentExam eller om det finns obesvarade frågor.
//
// Kreditformeln är enkel per §Q2: 1 kredit per rätt svar på frågans
// axel + spår. Inga trösklar, ingen bonus.
function completeExam(state: SimulationState): SimulationState {
  if (state.currentExam === null) return state;
  if (state.currentExam.answers.length < state.currentExam.questionIds.length) {
    return state;
  }
  const grants = computeExamCredits(state.currentExam.answers, EXAM_QUESTION_BANK);
  // Applicera varje credit sekventiellt via reducern så invariant
  // (knowledgeCredits[axis] = tracks-summan) hålls.
  let next: SimulationState = { ...state, currentExam: null };
  for (const grant of grants) {
    next = reducer(next, {
      type: 'ACCUMULATE_KNOWLEDGE',
      axis: grant.axis,
      amount: grant.amount,
      ...(grant.track !== undefined ? { track: grant.track } : {})
    });
  }
  return next;
}

// ORDER 109 — M7b bankmötet. Läser knowledgeCredits genom
// resolveBankMeeting, skriver outcome:t till state.bankMeetingOutcome
// (repeat-dispatch skriver över — spelaren kan ha ackumulerat mer)
// och adderar loanAmountSek till state.cash + ledger vid beviljande.
//
// §4.5 upprätthålls: enda gränssnittet mellan krediter och cash. Vi
// LÄSER credits, vi SKRIVER cash. Ingen omvandling åt andra hållet,
// ingen kredit-siffra i ledger-cause (bara business-tier + belopp).
function requestBankLoan(state: SimulationState): SimulationState {
  const outcome = resolveBankMeeting(state.knowledgeCredits);
  const outcomeState: BankMeetingOutcomeState = {
    klass: outcome.klass,
    loanTier: outcome.loanTier,
    loanAmountSek: outcome.loanAmountSek,
    granted: outcome.granted,
    noLoanReason: outcome.noLoanReason,
    pointedPavilion: outcome.pointedPavilion,
    messageKey: outcome.messageKey,
    heldAt: state.simTime
  };
  if (!outcome.granted) {
    // Avslag: skriv bara outcome. Ingen cash-rörelse, ingen ledger-rad
    // (banken har inte flyttat pengar). Spelaren går tillbaka till
    // paviljongerna via outcome.pointedPavilion; UI läser fältet.
    return { ...state, bankMeetingOutcome: outcomeState };
  }
  // Beviljande: cash + ledger. Vi jobbar mot ett draft-objekt eftersom
  // postLedger + applyCashDelta muterar in-place; samma pattern som
  // buyStock och scenariernas ekonomilinjer.
  // ORDER 291 — lånet är inte kvällens resultat: dygnets utgångskassa flyttas lika mycket.
  const draft: SimulationState = { ...state, bankMeetingOutcome: outcomeState, day: { ...state.day, cashAtDayStart: (state.day.cashAtDayStart ?? state.cash) + outcome.loanAmountSek } };
  applyCashDelta(draft, outcome.loanAmountSek);
  postLedger(draft, {
    category: 'other',
    amount: outcome.loanAmountSek,
    cause: strings.ledgerCause.bankLoan(outcome.loanTier),
    causeId: `bank-loan-${outcome.loanTier}`
  });
  // ORDER 110 — R4 realiserar bankmötets tilldelning. Byt verksamhet om
  // outcome:t pekar på en annan än den aktuella; capacity följer med enligt
  // capacityForBusiness(). `nearEpisteme`/`noLoan` mappar till null (spelaren
  // stannar där hen är) men når inte denna gren eftersom avslag returnerats
  // ovan. Samma dispatch två gånger på samma profil = no-op på businessClass.
  const nextBusiness = businessFromBankKlass(outcome.klass);
  if (nextBusiness !== null && nextBusiness !== draft.businessClass) {
    draft.businessClass = nextBusiness;
    draft.policies = {
      ...draft.policies,
      capacity: capacityForBusiness(nextBusiness, draft.policies.staffCount)
    };
  }
  return draft;
}

function forceCollapseAction(state: SimulationState): SimulationState {
  const period = state.day.period;
  if (period !== 'lunch' && period !== 'dinner') return state;
  if (state.day.openingEndsAt !== null) return state;
  if (state.day.doorsOpenAt !== null) return state;
  if (state.day.serviceCollapsed) return state;
  // fireCollapse mutates the draft in place; give it a shallow copy
  // of everything it touches so the reducer stays pure at the outer
  // boundary. Same pattern advanceTick uses.
  const draft: SimulationState = {
    ...state,
    day: { ...state.day },
    team: { ...state.team, members: state.team.members.map((m) => ({ ...m })) },
    eventStream: [...state.eventStream],
    events: [...state.events],
    consequenceEvents: [...state.consequenceEvents]
  };
  fireCollapse(draft, closeOpenBills);
  return draft;
}

// ---------- ORDER 049 §5.3 — scale-down actions ------------------------
//
// All three are morning-only (per Vision Owner) so the player commits
// to the scale-down as a considered morning decision, not a mid-service
// panic. Reversible — dispatching the same action while active un-scales.
// Cost (quality drift down) is applied continuously via targetQuality*
// in quality.ts reading state.scaleDown flags + policies.

const INGREDIENT_STEP_DOWN: Record<IngredientTier, IngredientTier> = {
  premium: 'utvald',
  utvald:  'grund',
  grund:   'grund'   // already at floor — no-op
};

function shortenMenuAction(state: SimulationState): SimulationState {
  if (state.day.period !== 'morning') return state;
  // If already shortened, restore the pre-shorten tier.
  if (state.scaleDown.menuShortenedFrom !== null) {
    return {
      ...state,
      policies: { ...state.policies, ingredientTier: state.scaleDown.menuShortenedFrom },
      scaleDown: { ...state.scaleDown, menuShortenedFrom: null }
    };
  }
  // Not shortened yet — step down and stash the original.
  const from = state.policies.ingredientTier;
  const to = INGREDIENT_STEP_DOWN[from];
  if (to === from) return state; // already at floor
  return {
    ...state,
    policies: { ...state.policies, ingredientTier: to },
    scaleDown: { ...state.scaleDown, menuShortenedFrom: from }
  };
}

function thinWineListAction(state: SimulationState): SimulationState {
  if (state.day.period !== 'morning') return state;
  const currentlyReduced = state.scaleDown.wineListReduced;
  // ORDER 331 A — reducing turns welcomeDrink off and remembers what it was; restoring gives back that value
  // (förut slogs den alltid på, fast den är avstängd från början, model.ts). Slogs den på medan listan var tunn
  // (walk-in-of-five B) står den kvar.
  if (currentlyReduced) {
    const { welcomeDrinkBefore, ...rest } = state.scaleDown;
    return {
      ...state,
      policies: { ...state.policies, welcomeDrink: state.policies.welcomeDrink || (welcomeDrinkBefore ?? false) },
      scaleDown: { ...rest, wineListReduced: false }
    };
  }
  return {
    ...state,
    policies: { ...state.policies, welcomeDrink: false },
    scaleDown: { ...state.scaleDown, wineListReduced: true, welcomeDrinkBefore: state.policies.welcomeDrink }
  };
}

function closeServiceAction(
  state: SimulationState,
  service: 'lunch' | 'dinner'
): SimulationState {
  if (state.day.period !== 'morning') return state;
  const key = service === 'lunch' ? 'closedLunch' : 'closedDinner';
  return {
    ...state,
    scaleDown: { ...state.scaleDown, [key]: !state.scaleDown[key] }
  };
}

// ---------- ORDER 043 v3 §10 step 1 — day / period transitions ---------------

function clampServiceLength(mins: number): number {
  return Math.max(
    SERVICE_LENGTH_MIN_MINUTES,
    Math.min(SERVICE_LENGTH_MAX_MINUTES, Math.round(mins))
  );
}

// ORDER 264 — kredit för ett rätt svar (paviljong eller quiz), via
// ACCUMULATE_KNOWLEDGE så att axel- och spårsummorna hålls i synk.
function creditQuestion(
  state: SimulationState,
  axis: KnowledgeAxis,
  track: YrkesSpar | null,
  amount: number
): SimulationState {
  return reduce(state, {
    type: 'ACCUMULATE_KNOWLEDGE',
    axis,
    amount,
    ...(track !== null ? { track } : {})
  });
}

// ORDER 350L — Kunskapsstegen avslutas: rykte + publicitet (guestBuzz) i proportion till nådda steg.
// Inga krediter (konstitutionen: kunskap stegras i paviljongerna, Teatern delar ut rykte och gäster).
// ORDER 370B.2 (Anders 2026-12-09, beslut 1): den som stannar behåller belöningen för det högsta
// steg hon nått — belöningen räknas direkt mot stepReached, inte mot närmaste säkra steg. Den som
// klickar sig till platina får belöningen för KS_NUM_STEPS (= 9, guld-taket i v1 enligt beslut 2).
function rewardKunskapsstegen(state: SimulationState, stepReached: number): SimulationState {
  const reward = Math.max(0, Math.min(stepReached, KS_NUM_STEPS));
  // safeStep behålls för UI och för falltillbaka-punkt om spelaren återupptar körningen,
  // men används inte längre för att räkna belöningen (ORDER 370B.2).
  const safe = nextSafeStep(stepReached);
  const repBoost = Math.min(1, state.reputation + STEG_REWARD.reputationPerStep * reward);
  // Buzz på de närmaste tre servicedagarna (STEG_REWARD.guestBuzzDays).
  const d = state.day.dayNumber;
  const { from, until } = nextServiceDays(d, STEG_REWARD.guestBuzzDays);
  const factor = STEG_REWARD.guestBuzzPerStep * reward;
  const buzz = factor > 0
    ? [...(state.guestBuzz ?? []), { fromDay: from, untilDay: until, factor, nameIndex: -1 }]
    : state.guestBuzz;
  return {
    ...state,
    reputation: repBoost,
    guestBuzz: buzz,
    kunskapsstegen: {
      ...state.kunskapsstegen!,
      step: stepReached,
      safeStep: safe,
      completed: true,
      stepReached,
      lastCorrect: null
    }
  };
}

// De närmaste servicedagarna (speglar sim/guestTypes.ts privata helpers).
function nextServiceDays(day: number, n: number): { from: number; until: number } {
  let d = day;
  let from = 0;
  for (let found = 0; found < n; ) {
    d += 1;
    if (!calendarFor(d).isServiceDay) continue;
    if (found === 0) from = d;
    found += 1;
  }
  return { from, until: d };
}

// ORDER 264 — quizens avdrag vid fel svar ("fel svar kostar en").
// Dras från frågans spår och därefter från axelns övriga spår; krediter
// går aldrig under noll. Medaljer rörs inte.
function debitQuestion(
  state: SimulationState,
  axis: KnowledgeAxis,
  track: YrkesSpar | null,
  amount: number
): SimulationState {
  const tracks = { ...state.knowledgeTracks[axis] };
  let left = amount;
  const order: (keyof AxisTracks)[] = [track ?? 'untagged', 'untagged', 'sommellerie', 'kok'];
  for (const key of order) {
    const take = Math.min(left, tracks[key]);
    tracks[key] -= take;
    left -= take;
  }
  const total = tracks.untagged + tracks.sommellerie + tracks.kok;
  return {
    ...state,
    knowledgeCredits: { ...state.knowledgeCredits, [axis]: total },
    knowledgeTracks: { ...state.knowledgeTracks, [axis]: tracks }
  };
}

// ORDER 263 (Nexus v1 etapp 1) — kvällens service. Speldesign > Tiden:
// dagen har tre faser, morgon, service och kväll. Lunchen hoppas över
// och middagen öppnas med v1-längden.
function startService(state: SimulationState): SimulationState {
  if (!calendarFor(state.day.dayNumber).isServiceDay) return state;
  // ORDER 265 — utan verksamhet, eller med kvällen stängd, finns ingen
  // service. Kontrolleras före lunchhoppet så att tillståndet står orört.
  if (state.economy.businessClass === null) return state;
  // ORDER 296 — krogen har stängt (RISK): säsongen är slut.
  if (isClosed(state)) return state;
  if (state.scaleDown.closedDinner) return state;
  if (state.day.period !== 'morning' && state.day.period !== 'afternoon') return state;
  // ORDER 277 — menyn och dryckeslistan måste sättas innan servicen kan
  // starta: minst en rätt och en dryck i lager (klasser med paket).
  if (!stockReadiness(state).ready) return state;
  // ORDER 285 — gårdagens rester utan svar går till sopbilen när dörrarna
  // öppnar; ett besvarat kort stängs.
  let base = state;
  if (state.salvage) {
    const d: SimulationState = { ...state };
    discardUnresolvedSalvage(d);
    base = { ...d, salvage: d.salvage && d.salvage.resolved === 'discarded' ? d.salvage : null };
  }
  // ORDER 332 G — en plats som inte är öppen den veckan blir Torget innan bokningen läses.
  if (base.economy.businessClass === 'foodtruck' && !truckSpotOpen(playerTruckSpotOf(base), base.day.dayNumber)) {
    base = { ...base, economy: { ...base.economy, truckSpot: 'torget' } };
  }
  // ORDER 287a — bokningsboken låses när dörrarna öppnar, så som morgonen
  // visade den.
  const booked = { ...base, day: { ...base.day, booking: bookingFor(base) } };
  const fromAfternoon = booked.day.period === 'morning' ? skipLunch(booked) : booked;
  const opened = openService(fromAfternoon, 'dinner', SERVICE.simMinutes);
  if (opened === fromAfternoon || opened.day.doorsOpenAt === null) return opened;
  // ORDER 332 G — platsens avgift när dörrarna har öppnat.
  const paid: SimulationState = { ...opened };
  applyTruckSpotAtDoors(paid);
  // ORDER 270 — kvällens händelser. Klasser med händelsebank får
  // händelser i stället för scenarierna vid dörren ("Dagens scenarier
  // flyttar in som händelser"); övriga behåller scenarierna tills deras
  // bank är skriven.
  const endsAt = opened.day.periodStartAt + SERVICE.simMinutes * 60;
  // ORDER 278 — slumpens händelser i kväll (klasser med paket).
  // ORDER 280 — och lagret när dörrarna öppnar (Designs L1).
  let withChance = usesPackages(paid) ? recordStockAtOpen(planChance(paid, opened.day.doorsOpenAt, endsAt)) : paid;
  // ORDER 360R — foodtruckens lager vid öppning: nollställ servedTonight och
  // skriv startPortions. Rensar också klockslaget för "vagnen stängde" från
  // föregående kväll.
  if (withChance.economy.businessClass === 'foodtruck' && withChance.day.truckInventory) {
    withChance = {
      ...withChance,
      day: {
        ...withChance.day,
        truckInventory: recordTruckStockAtOpen(withChance.day.truckInventory),
        truckSoldOutAt: null
      }
    };
  }
  const planned = planIncidents(withChance, withChance.day.doorsOpenAt ?? opened.day.doorsOpenAt, endsAt);
  if (!planned.incidents?.enabled) return planned;
  return { ...planned, day: { ...planned.day, scenariosPlanned: 0, scenarioTriggerTimes: [] } };
}

// ORDER 270 — händelsens kredit bokförs som frågornas (axel och spår i synk).
function applyCreditChange(state: SimulationState, credit: CreditChange | null): SimulationState {
  if (!credit || credit.amount === 0) return state;
  return credit.amount > 0
    ? creditQuestion(state, credit.axis, credit.track, credit.amount)
    : debitQuestion(state, credit.axis, credit.track, -credit.amount);
}

// De tre kunskapsformerna (potten i kvitt eller dubbelt bokförs per form;
// butiken drar en kredit i taget från formen med flest).
const BACK_AXES: KnowledgeAxis[] = ['episteme', 'techne', 'phronesis'];

function settlePotCredits(state: SimulationState): SimulationState {
  const due = state.incidents!.potCreditsDue!;
  let s: SimulationState = { ...state, incidents: { ...state.incidents!, potCreditsDue: undefined } };
  for (const a of BACK_AXES) if ((due[a] ?? 0) > 0) s = creditQuestion(s, a, null, due[a]!);
  return s;
}

// ORDER 296 — hovmästarens beslut och handgrepp (sim/hostPins.ts), bara
// under servicen.
function hostAction(state: SimulationState, action: Extract<SimAction, { type: 'HOST_PIN_ANSWER' | 'HOST_SEAT' | 'HOST_COMP' | 'HOST_UPSELL' | 'HOST_MOVE' }>): SimulationState {
  if (state.day.period !== 'dinner') return state;
  const draft: SimulationState = { ...state, day: { ...state.day }, guests: state.guests.map((g) => ({ ...g })), ledger: [...state.ledger], waitingIds: [...state.waitingIds], seatedIds: [...state.seatedIds] };
  switch (action.type) {
    case 'HOST_PIN_ANSWER': answerPin(draft, action.id, action.answer); break;
    case 'HOST_SEAT': seatPartyNow(draft, action.key, action.seats); break;
    case 'HOST_COMP': comp(draft, action.key, action.what); break;
    case 'HOST_UPSELL': upsell(draft, action.key, action.what); break;
    case 'HOST_MOVE': moveHelp(draft, action.zone); break;
  }
  return draft;
}

// ORDER 296 → ORDER 350D (Anders 2026-12-03) — butiken: medaljen öppnar,
// krediterna är en NIVÅ (inte dras av), kronor betalar. Före 350D drogs
// price-krediter en i taget från den tyngsta axeln; nu är price en gräns.
// Krediterna minskar aldrig.
//
// PROVISORISKT (350D): orden säger "en kunskapsform" (per-axel). Här
// används tills vidare sum-gränsen som tidigare räknade; en följdorder
// tilldelar axel per förmåga och ändrar till per-axel-tröskel.
function shopBuy(state: SimulationState, id: string): SimulationState {
  const spec = SHOP.abilities[id];
  const shop = shopOf(state);
  if (!spec || shop.owned.includes(id) || !abilityUnlocked(state, id)) return state;
  if (creditsOf(state) < spec.price) return state;
  // Ingen debit — krediterna står kvar (ORDER 350D §1).
  const s: SimulationState = { ...state, shop: { owned: [...shop.owned, id], slot: shop.slot } };
  return setSlot(s, id, true);
}

// ORDER 307 → ORDER 350D — leverantören öppnas med medaljen och krediterna
// (som nivå, inte avdrag). Krediterna minskar aldrig.
function buySupplier(state: SimulationState, id: string): SimulationState {
  const sid = id as GoodsSupplierId;
  if (!GOODS_SUPPLIER_IDS.includes(sid) || sid === 'grossisten' || supplierOwned(state, sid) || !supplierUnlocked(state, sid)) return state;
  const price = supplierPrice(sid);
  if (creditsOf(state) < price) return state;
  // Ingen debit — ORDER 350D §1.
  return { ...state, goodsSuppliers: [...(state.goodsSuppliers ?? []), sid] };
}

// ORDER 307 → ORDER 350D — krediterna öppnar utrustningen (en nivå, inte
// avdrag). Priset i kronor står kvar (`priceSek`, dras i BUY_EQUIPMENT).
function openEquipment(state: SimulationState, id: string): SimulationState {
  const eid = id as EquipmentId;
  if (!EQUIPMENT_IDS.includes(eid) || equipmentOpened(state, eid) || !equipmentUnlocked(state, eid)) return state;
  const price = equipmentSpec(eid).credits;
  if (creditsOf(state) < price) return state;
  // Ingen debit — ORDER 350D §1.
  return { ...state, equipmentOpened: [...(state.equipmentOpened ?? []), eid] };
}

// … och kassan köper den.
function buyEquipment(state: SimulationState, id: string): SimulationState {
  const eid = id as EquipmentId;
  if (!EQUIPMENT_IDS.includes(eid) || equipmentOwned(state, eid) || !equipmentOpened(state, eid)) return state;
  const price = equipmentSpec(eid).priceSek;
  if (state.cash < price) return state;
  const next: SimulationState = { ...state, ledger: [...state.ledger], equipment: [...(state.equipment ?? []), eid], equipmentBoughtOnDay: { ...state.equipmentBoughtOnDay, [eid]: state.day.dayNumber } };
  applyCashDelta(next, -price);
  postLedger(next, { category: 'other', amount: -price, cause: strings.shopTabs.equipmentLedger(strings.shopTabs.equipment[eid].name), causeId: `equipment:${eid}` });
  return next;
}

// ORDER 263 — söndagen är stängd: morgonen (fyra schemaplatser) följs
// direkt av kvällen, och dagen rullar till måndag som vanligt.
function closeDay(state: SimulationState): SimulationState {
  // ORDER 265 — en servicedag där spelaren stängt kvällen (skala ner,
  // ORDER 049 §5.3) avslutas också utan service; annars fastnar dagen.
  // ORDER 315b del 2 — under ombyggnaden är krogen stängd.
  const eveningClosed = state.scaleDown.closedDinner || state.economy.businessClass === null || refitClosedToday(state);
  if (calendarFor(state.day.dayNumber).isServiceDay && !eveningClosed) return state;
  if (state.day.period !== 'morning' && state.day.period !== 'afternoon') return state;
  return {
    ...state,
    economy: dayEnd(state.economy, dayEndHeadroom(state)),
    day: { ...state.day, period: 'evening', periodStartAt: state.simTime }
  };
}

// ORDER 265 — nedgraderingens varning i kvällsberättelsen (speldesign >
// Nedgradering: "två dagars varning i kvällsberättelsen").
function withEconomyWarning(account: EveningAccount | null, economy: SimulationState['economy']): EveningAccount | null {
  if (!account || !economy.warning) return account;
  return { ...account, paragraph: `${account.paragraph} ${strings.economy.warnings[economy.warning]}` };
}

// ORDER 265 — byte av verksamhet vid veckoavräkningen (eller vilken
// morgon som helst utan verksamhet): bara till en klass som går att välja.
function chooseClass(state: SimulationState, to: BusinessClassId): SimulationState {
  if (!canChangeClassToday(state)) return state;
  const option = classOptions(state).find((o) => o.id === to);
  if (!option || option.status !== 'available') return state;
  // ORDER 267 — bankmötet i introduktionen öppnar den första verksamheten.
  // ORDER 315b — i introduktionen öppnas den första verksamheten bara genom
  // Åsas erbjudande om foodtrucken (LADDER_TAKE, sim/ladder.ts openFoodtruck).
  if (state.introduction) return state;
  return changeClass(state, to, false);
}

function openService(
  stateIn: SimulationState,
  service: 'lunch' | 'dinner',
  lengthMinutes: number
): SimulationState {
  // ORDER 263 — ingen service på en stängd dag (söndag).
  if (!calendarFor(stateIn.day.dayNumber).isServiceDay) return stateIn;
  // ORDER 275 — menyn är det som finns i lagret (klasser med paket), både
  // till lunch och middag.
  const state = menuAtServiceStart(stateIn);
  // Guard: lunch can only open from morning, dinner from afternoon.
  // Any other phase → no-op. Prevents the UI from opening dinner
  // during a running lunch service etc.
  const expectedPhase: DayPeriod = service === 'lunch' ? 'morning' : 'afternoon';
  if (state.day.period !== expectedPhase) return stateIn;
  // ORDER 049 §5.3 — refuse OPEN_SERVICE when the corresponding
  // scale-down flag is set. The player must restore the service
  // (dispatch CLOSE_SERVICE again with the same key) before opening.
  if (service === 'lunch'  && state.scaleDown.closedLunch)  return stateIn;
  if (service === 'dinner' && state.scaleDown.closedDinner) return stateIn;
  const length = clampServiceLength(lengthMinutes);
  // Deterministic scenario count + schedule from the current rng
  // state — same seed + same open sequence yields the same rhythm.
  // The schedule is shifted by PREP_DURATION_SEC so no scenario
  // fires during the mise en place window; the head-space buffer
  // in scheduleScenarioTriggerTimes then applies on top.
  const rng = createRng(state.rngState);
  // ORDER 045 — generate the evening's weather first so subsequent
  // calculations (waiting count, scenario schedule) see a stable
  // weather record. World factors roll after weather; both feed
  // waitingAtOpening below.
  // ORDER 319c — vid spelarens vagn stämmer byns väder med vagnens (sim/truckLife.ts).
  const weather = truckVillageWeather(state, generateWeather(rng));
  const worldFactors = generateWorldFactors(rng);
  const scenariosPlanned = planScenariosForService(length, rng);
  // Opening runs first, then prep, then service. Scenario schedule
  // shifted by opening + prep so no scenario fires while the doors
  // are still closed.
  // ORDER 263 (ORDER 171) — dörrarnas öppningstid räknas här, en gång.
  // Tidigare räknades den på tre ställen: fältet (prepEndsAt) tog
  // hänsyn till mise en place, men scenarioschemat och morgonbeslutens
  // utfall lade alltid till PREP_DURATION_SEC. För food trucken (utan
  // mise en place) hamnade de därför 120 s efter att dörrarna öppnat.
  const prepSec = businessHasMiseEnPlace(state.businessClass) ? PREP_DURATION_SEC : 0;
  const doorsOpenAt = state.simTime + OPENING_DURATION_SEC + prepSec;
  const serviceWindowMinutes = Math.max(
    1,
    length - (OPENING_DURATION_SEC + prepSec) / 60
  );
  const scenarioTriggerTimes = scheduleScenarioTriggerTimes(
    scenariosPlanned,
    doorsOpenAt,
    serviceWindowMinutes,
    rng
  );
  // Waiting count stacks reputation × weather (in waitingAtOpeningCount)
  // × world-factor waiting mult (here), capped again at the same 6-guest
  // ceiling.
  const waitingCap = 6;
  const baseWaiting = waitingAtOpeningCount(state.reputation, weather);
  // ORDER 298 — de bokade till öppningen står vid dörren (balance.ts OPENING),
  // så att kvällen inte börjar med en tom krog.
  const waitingAtOpening = Math.max(
    OPENING.minPartiesAtDoor,
    Math.min(waitingCap, Math.round(baseWaiting * worldFactorWaitingMultiplier(worldFactors)))
  );
  const bookingAtOpen = state.day.booking;
  const conceptAtOpen = bookingAtOpen && bookingAtOpen.dayNumber === state.day.dayNumber ? bookingAtOpen.concept ?? null : null;
  const day: DayState = {
    ...state.day,
    period: service,
    periodStartAt: state.simTime,
    currentServiceLengthMinutes: length,
    doorsOpenMinutes: serviceWindowMinutes,
    scenariosPlanned,
    scenariosFiredThisService: 0,
    scenarioTriggerTimes,
    // Opening panel for OPENING_DURATION_SEC, then prep for
    // PREP_DURATION_SEC. Arrivals + scenarios gated until både close
    // (se advanceTick + arrivalProbability).
    // ORDER 111 — hasMiseEnPlace-konsument. Food truck (och andra
    // verksamheter utan mise en place) hoppar över prep-fasen: kupén
    // öppnar när opening-panelen är över, gäster kan komma direkt.
    // Restaurant + Värdshus (hasMiseEnPlace=true) behåller det befintliga
    // prep-fönstret.
    openingEndsAt: state.simTime + OPENING_DURATION_SEC,
    doorsOpenAt,
    prepIgnoranceCount: 0,
    // ORDER 043 Addendum B prep floor — two guaranteed prep events
    // per service, at ~35 s and ~85 s past prep-start (~45 s and
    // ~95 s past OPEN_SERVICE, which sits before opening). Kinds
    // rotate across services via a coarse dayNumber+service mod so
    // consecutive services don't spotlight the same axis.
    prepFloorSchedule: buildPrepFloorSchedule(
      state.simTime + OPENING_DURATION_SEC,
      state.day.dayNumber,
      service
    ),
    weather,
    waitingAtOpening,
    doorsOpenedThisService: false,
    partiesTonight: 0,
    tastingPartiesTonight: 0,
    // ORDER 334 B — stamgästerna räknas från noll varje kväll.
    regularsTonight: 0,
    emptyRoomMinutes: 0,
    emptyRoomLift: 0,
    occupancyMinutes: 0,
    servedMinutes: 0,
    consequence: null,
    roomMoodLift: 0,
    worldFactors,
    // ORDER 046 §1 — new service opens with a clean collapse slate.
    serviceCollapsed: false,
    collapseAxis: null,
    // ORDER 046 §3 — snapshot the ledger at service start so the
    // evening account can compute this service's net by subtraction
    // without needing to instrument revenue / cost accumulation.
    revenueAtServiceStart: state.revenue,
    costAtServiceStart: state.cost,
    reputationAtServiceStart: state.reputation,
    // ORDER 394 Del 1 — nollställ kvällens operativa rykte-ackumulator.
    eveningRepOpDelta: 0,
    // ORDER 309b — ryktet i kvällens koncept när servicen öppnar (bokningen
    // låses före openService i startService). Klasserna utan koncept: null.
    conceptReputationAtServiceStart: conceptAtOpen ? reputationByTier(state)[conceptAtOpen] : null,
    // ORDER 228 (etapp A) — snapshot kunskapskapitalet så
    // kvällsavräkningen kan visa dagens delta per axel. Deep-copy för
    // att undvika share med state.knowledgeCredits.
    knowledgeCreditsAtServiceStart: { ...state.knowledgeCredits },
    // ORDER 289 — kvällens rad till rådet efter kvällen börjar om.
    foodOutClock: null,
    soldOutGuests: 0,
    // ORDER 234 — nollställ anchor-fråge-räknarna per service.
    // Räknarna är per-service (samma pattern som scenariosFired-
    // ThisService); frågelistan lever över hela dagen.
    anchorQuestionsFiredThisService: 0,
    lastAnchorQuestionAt: null,
    // ORDER 235 — nollställ anchor-buffers "efter"-halva.
    lastScenarioAt: null,
    // ORDER 050 §7 step 3 (2026-08-10) — fresh accumulators for this
    // service; posted + reset at service-close transition.
    serviceIngredientAccrued: 0,
    idleCostAccrued: 0,
    serviceCovers: 0,
    // ORDER 047 §6 — preserve morningPolicyChanges through the service
    // so the evening account can read them. Cleared on evening→morning
    // transition. Passed through explicitly since {...state.day} would
    // preserve them anyway, but this is the anchor point for the note.
    morningPolicyChanges: state.day.morningPolicyChanges
  };
  // ORDER 047 §5/§4 — reset per-service tallies at service open. The
  // stream-count reading is per-evening; the fired-scenario dedup is
  // per-service. lastServiceOpenerId carries across services (set at
  // first fire in this service, read at the next service's first draw).
  //
  // ORDER 047 §6 — schedule a pendingOutcome per morningPolicyChange
  // to fire ~4 s past doors-open so the stream names the change as it
  // lands. Uses the same pendingOutcome machinery as scenario outcomes.
  const policyOutcomes = state.day.morningPolicyChanges.map((text) => ({
    dueAt: doorsOpenAt + 4,
    text,
    sustainability: 'social' as const,
    scenarioId: 'morning-policy'
  }));
  // ORDER 258 — nollställ dev-only departure-log vid service-öppning.
  if (import.meta.env.DEV && typeof globalThis !== 'undefined') {
    (globalThis as unknown as { __nxRepDepartureLog?: unknown[] }).__nxRepDepartureLog = [];
  }
  const opened: SimulationState = {
    ...state,
    day: { ...day, happyAtServiceStart: state.metrics.happyDeparturesTotal ?? 0, minStationsReadiness: undefined },
    rngState: rng.state,
    streamThemeCounts: { economic: 0, social: 0, ecological: 0 },
    firedScenarioIds: [],
    pendingOutcomes: [...state.pendingOutcomes, ...policyOutcomes],
    // ORDER 115 rev 2 — nollställ per-service give-up-räknare vid
    // service-öppning. Räknaren används av service-close för att
    // avgöra om servicen var "clean" (uteplats-kandidat B).
    metrics: {
      ...state.metrics,
      giveUpsThisService: 0,
      droppedTasksThisService: 0,
      // ORDER 256 — nollställ rykteschannel-ackumulator vid service-öppning.
      reputationBreakdown: {
        queueStrain: 0, teamStrain: 0, giveUp: 0, happy: 0, unhappy: 0,
        walkout: 0, substitute: 0, collapse: 0, ceilingDrift: 0, other: 0
      }
    }
  };
  // ORDER 266 — kommer det en recensent i kväll? (speldesign > Händelser)
  onServiceOpen(opened);
  return opened;
}

// ORDER 043 Addendum B — two guaranteed prep events per service.
// Slot times are fixed at 35 s and 85 s past prep-start (leaving
// 30 s of "quiet" head and tail so the floor doesn't feel metronomic).
// Kinds are rotated across services by (dayNumber + service parity)
// so consecutive services don't foreground the same axis.
const PREP_FLOOR_OFFSETS_SEC = [35, 85] as const;
const PREP_KINDS: readonly ('prep_kitchen' | 'prep_room' | 'prep_delivery')[] = [
  'prep_kitchen',
  'prep_room',
  'prep_delivery'
];
function buildPrepFloorSchedule(
  prepStartAt: number,
  dayNumber: number,
  service: 'lunch' | 'dinner'
): { dueAt: number; kind: 'prep_kitchen' | 'prep_room' | 'prep_delivery' }[] {
  const parity = service === 'lunch' ? 0 : 1;
  const baseIdx = (dayNumber - 1) * 2 + parity;
  return PREP_FLOOR_OFFSETS_SEC.map((offset, i) => ({
    dueAt: prepStartAt + offset,
    kind: PREP_KINDS[(baseIdx + i) % PREP_KINDS.length]
  }));
}

function skipLunch(state: SimulationState): SimulationState {
  if (state.day.period !== 'morning') return state;
  return {
    ...state,
    day: {
      ...state.day,
      period: 'afternoon',
      periodStartAt: state.simTime,
      currentServiceLengthMinutes: null,
      scenariosPlanned: 0,
      scenariosFiredThisService: 0,
      scenarioTriggerTimes: [],
      openingEndsAt: null,
      doorsOpenAt: null,
      prepIgnoranceCount: 0,
      prepFloorSchedule: [],
      weather: null,
      waitingAtOpening: 0,
      doorsOpenedThisService: false,
      worldFactors: [],
      serviceCollapsed: false,
      collapseAxis: null,
      revenueAtServiceStart: null,
      costAtServiceStart: null,
      reputationAtServiceStart: null,
      knowledgeCreditsAtServiceStart: null,
      serviceIngredientAccrued: 0,
      idleCostAccrued: 0,
      serviceCovers: 0
    }
  };
}

// Called from advanceTick — handles the automatic transitions that
// don't require a player action:
//   lunch     → afternoon (after chosen length elapses)
//   dinner    → evening   (after chosen length elapses)
//   evening   → morning of next day (after a short close pause)
// morning + afternoon stay put until the player opens a service or
// skips lunch. This satisfies v3 §2's rule that the player, not the
// clock, decides how long each service runs.
//
// ORDER 046 §3 — bumped 15 → 30 to hold the evening account panel.
// The account fades in at evening start, holds for ~25 s, fades over
// ~5 s; anything shorter would rush the reading.

// ORDER 050 §7 step 3 (2026-08-10) — post the per-service summary
// lines that aggregate mid-service per-guest revenue and per-tick
// ingredient into single readable book entries. Cash has already
// moved during the service; these lines are book recaps, not
// movers, so we do NOT call any applyCash* helper here — postLedger
// alone appends the row. `prev` is the pre-transition state, read
// for the accumulators (which the transition just reset on the
// next.day object).
// ORDER 050 §7 step 3 (2026-08-10) — self-explanatory scenario
// ledger cause. The row should read as English prose the player
// recognises from the room ("Walk-in of five: seated the party"),
// not as a code identifier ("Scenario: walk-in-of-five (A)"). The
// mapping is per (scenarioId, choice) for cycle-1's three scenarios;
// unmapped combinations fall back to a legible generic form.
const SCENARIO_LEDGER_TITLE: Record<string, string> = {
  'walk-in-of-five': 'Five guests without a booking',
  'time-pressure': 'Late booking from a delegation',
  'moral-dilemma': 'Fish with a broken cold chain'
};

const SCENARIO_LEDGER_CHOICE: Record<string, string> = {
  'walk-in-of-five|A': 'seated the party',
  'walk-in-of-five|B': 'four at the table and one at the bar',
  'walk-in-of-five|C': 'turned them away at the door',
  'time-pressure|A': 'ran the menu tonight',
  'time-pressure|B': 'moved it to tomorrow',
  'time-pressure|C': 'declined the booking',
  'moral-dilemma|A': 'served the fish',
  'moral-dilemma|B': 'changed the dish',
  'moral-dilemma|C': 'remade the plate'
};

// ORDER 273 — role ids stay Swedish identifiers; the text reads the English label.
function roleText(role: keyof typeof strings.team.roleLabel): string {
  return strings.team.roleLabel[role].toLowerCase();
}

function scenarioLedgerCause(
  scenarioId: string | undefined,
  choice: 'A' | 'B' | 'C'
): string {
  const title = scenarioId && SCENARIO_LEDGER_TITLE[scenarioId]
    ? SCENARIO_LEDGER_TITLE[scenarioId]
    : scenarioId
      ? `Event: ${scenarioId}`
      : 'Event';
  const choiceKey = scenarioId ? `${scenarioId}|${choice}` : '';
  const choiceLabel = SCENARIO_LEDGER_CHOICE[choiceKey] ?? `choice ${choice}`;
  return `${title}: ${choiceLabel}`;
}

// postServiceSummaryLines moved to cashReading.ts under ORDER 074 so
// both the natural-close path (this file's tickDayTransitions) and
// the collapse-close path (collapse.ts:fireCollapse) can share it.
// Previously duplicated logic omission in collapse silently dropped
// revenue + ingredient ledger lines for every collapsed service.

// ORDER 111 §4 — frukost-passets varaktighet (Värdshus). Enkel form:
// 30 sim-sekunder efter dygnsrollover väcks sleeping-gästerna och
// skickas till leaving; passet avslutas och period skiftar till morning.
// Djupare mekanik (spelaraktivitet, prissättning per natt, service-events)
// hör till senare arbete (§7 avgränsning).
const BREAKFAST_DURATION_SEC = 30;

// ORDER 291 — gästens betalning, i servicen när gästen går till kassan och
// när servicen stänger för de gäster som ännu sitter kvar (closeOpenBills).
// ORDER 291 (provspel: "Gästtyperna betalar lika") — notan per plånbok i
// klasserna utan lagerpaket (balance.ts GUEST_TYPES.legacyBillFactor).
function legacyBillFactor(guest: Guest): number {
  return GUEST_TYPES.legacyBillFactor[guest.guestType ? GUEST_TYPES.wallet[guest.guestType] : 'normal'];
}

function payGuest(draft: SimulationState, guest: Guest, revenueMult: number, inLunch: boolean, inDinner: boolean): void {
    // ORDER 291 — efter kvällens stängning betalar ingen: notorna togs vid
    // stängningen (closeOpenBills), och kvällens resultat står still medan
    // spelaren läser skärmarna.
    if (draft.day.period === 'evening' && !inDinner) return;
    // ORDER 077 §4 (M4) — if a menu is composed, the guest orders
    // from it and pays the dish price (drawing recipe from stock).
    // If every menu dish is out or menu is empty, fall back to the
    // legacy policies-based revenue path so pre-M4 tests still hold.
    let rev: number;
    // ORDER 258 — per-rätt ingredient-cost lagras vid draw, används
    // nedan vid samma paying-tick. Menyns frozen `ingredientCostSek`.
    // Vid legacy no-menu-branch är per-rätt-cost 0 (paras ej gäster
    // till specifik rätt). Flat 4|7|12/min borttagen i costPerMinuteToTick.
    let ingredientCostSek = 0;
    // ORDER 275 — klasser med paket: gästen beställer ur lagret, och
    // portionerna är betalda vid köpet (ingen kostnad vid betalningen).
    // ORDER 277 — beställningen följer gästens kost och plånbok
    // (guestOrders.ts). Finns inget som passar går gästen utan att betala.
    const packaged = usesPackages(draft);
    if (packaged) {
      // ORDER 278 — beställningen lades vid bordet; en gäst utan
      // beställning (till exempel mitt i en laddning) beställer nu.
      let bill = guest.order?.revenueSek ?? null;
      if (bill === null) {
        const orderRng = createRng(draft.rngState);
        const order = orderForGuest(draft, guest, () => orderRng.next());
        draft.rngState = orderRng.state;
        bill = order.kind === 'lost' ? 0 : order.revenueSek;
      }
      if (bill <= 0) {
        if (!guest.order) draft.day.walkedCount = (draft.day.walkedCount ?? 0) + 1;
        return;
      }
      // ORDER 290 — rätt och fel svar vid bordet höjer eller sänker notan.
      // ORDER 303 B/D — och kunskapens lyft i stämningen (gästens och rummets,
      // sim/guestMood.ts) flyttar vad gästen beställer: ett rum som har sett
      // fel svar beställer mindre, ett som har sett rätt beställer mer.
      const lift = (guest.moodLift ?? 0) + (draft.day.roomMoodLift ?? 0);
      // ORDER 311 — ett rum som sett fel svar beställer mindre, gånger kvällens
      // koncepts moodDownFactor (mildare i enkel).
      const tonight = draft.day.booking?.dayNumber === draft.day.dayNumber ? draft.day.booking?.concept : null;
      const down = CONSEQUENCES.moodBillPerLift * (tonight ? CONCEPT.moodDownFactor[tonight] : 1);
      rev = bill * revenueMult * Math.max(0, 1 + (guest.billBonus ?? 0) + (lift < 0 ? down : CONSEQUENCES.moodBillPerLiftUp) * lift);
      // ORDER 307 — betalningsviljan ovanpå plånboken (turisterna).
      if (guest.guestType) rev *= GUEST_TYPES.payFactor[guest.guestType];
      // ORDER 307b — notan efter kvällens koncept (balance.ts CONCEPT.billFactor).
      const concept = draft.day.booking?.dayNumber === draft.day.dayNumber ? draft.day.booking?.concept : null;
      if (concept) rev *= CONCEPT.billFactor[concept];
      // ORDER 315a — stegets nota (bistron högre än vinbaren).
      rev *= ladderBillFactor(draft);
      // ORDER 350C2 — vinbarens menyrader höjer notan per gäst för vinbar-klassens steg (vinbar och
      // bistro, som delar businessClass). Bistrons nota × 1,35 (LADDER.steps.bistro.billFactor)
      // multipliceras ovanpå; kunskapen som öppnade raderna följer med spelaren uppåt i stegen.
      if (draft.economy.businessClass === 'vinbar') rev *= menuRowsBillFactor(draft, 'vinbaren');
      // ORDER 303 B — en nöjd gäst vid bord räknas i byns placering.
      if (guestMoodValue(guest, draft.day.roomMoodLift ?? 0) >= MOOD_BALANCE.threshold.content) draft.day.contentTonight = (draft.day.contentTonight ?? 0) + 1;
    } else if (draft.menu.length > 0 && draft.economy.businessClass !== 'foodtruck') {
      // ORDER 315b — foodtrucken har luckans meny (FOODTRUCK.billSek), inte vinbarens.
      const rng = createRng(draft.rngState);
      const targetRoll = rng.next();
      const substituteRoll = rng.next();
      draft.rngState = rng.state;
      const draw = drawMenuDishForGuest(draft, guest.id, draft.simTime, targetRoll, substituteRoll);
      // ORDER 079 §3 (M4a) — four outcomes: served / substituted /
      // walked / no-menu. Served + substituted pay a price; walked
      // + no-menu produce no revenue (and drawMenuDishForGuest
      // already fired the ambient line + rep hit).
      if (draw.kind === 'served' || draw.kind === 'substituted') {
        // ORDER 291 — plånboken ger olika notor även utan lagerpaket.
        rev = draw.price * revenueMult * legacyBillFactor(guest);
        ingredientCostSek = draw.ingredientCostSek;
      } else {
        return;
      }
    } else {
      // ORDER 291 — food trucken och ölkrogen utan meny: samma plånbok.
      // ORDER 315b — foodtruckens nota är fast (FOODTRUCK.billSek), och varorna
      // en andel av den.
      const truck = draft.economy.businessClass === 'foodtruck';
      // ORDER 360R — vagnens lager räknas ned per betald gäst. Är lagret tomt stänger
      // vagnen: ryktet faller (CONSEQUENCES.street.perWrong × 2), klockslaget skrivs,
      // gästen räknas som walked och går inte att betala.
      if (truck && draft.day.truckInventory) {
        const result = takeOneTruckPortion(draft.day.truckInventory, draft.day.dayNumber);
        draft.day = { ...draft.day, truckInventory: result.inv };
        // ORDER 390 k5 §1 — gårdagens bröd sänker nöjdhet på portionen.
        // Räkna också i day.staleBreadServed (bokslut: "N portioner med gårdagens bröd").
        if (result.staleBread) {
          guest.satisfaction = Math.max(0, guest.satisfaction * TRUCK_INVENTORY.staleBreadSatisfaction);
          draft.day = { ...draft.day, staleBreadServed: (draft.day.staleBreadServed ?? 0) + 1 };
        }
        if (!result.taken) {
          if (!draft.day.truckSoldOutAt) {
            const clock = formatClock(clockMinutes(draft));
            draft.day = { ...draft.day, truckSoldOutAt: clock, foodOutClock: draft.day.foodOutClock ?? clock };
            // ORDER 303 C — ordet på gatan: dubbel dos när vagnen tömts (kvällsstängning,
            // inte bara ett fel svar). Gäster som kommer senare vänder på grund av det.
            // ORDER 389C — "Säg till kön" halverar ryktesförlusten (TENSION.toldQueueRepK).
            // ORDER 393 Del 3 (Anders 2026-12-17) — expectation ×2 om gästen kom
            // för gästspelskvällen.
            const toldK = draft.day.tensionMoves?.tellQueueAt != null ? TENSION.toldQueueRepK : 1;
            const expK = guest.cameForGuestChef ? GUEST_CHEF.expectationPenaltyFactor : 1;
            spreadWord(draft, CONSEQUENCES.street.perWrong * 2 * toldK * expK);
            draft.eventStream = [...draft.eventStream, {
              at: draft.simTime,
              text: strings.truckStock.tonightOut(clock),
              category: 'ambient', causeTag: 'stock_out', causeChainId: null,
              sustainability: 'economic', kind: 'dish_ran_out', scenarioId: null
            }];
          }
          draft.day.soldOutGuests = (draft.day.soldOutGuests ?? 0) + 1;
          draft.day.walkedCount = (draft.day.walkedCount ?? 0) + 1;
          return;
        }
        // Beslut 2026-12-18 (ORDER 399), baslinje, kalibreras. En REN portion
        // vid luckan (ingen gårdagens bröd) lyfter nöjdheten så "happy"-
        // signalen fungerar för vagnen. Spelstarten 0,72 + 0,15 = 0,87
        // > HAPPY_THRESHOLD (0,85). Gårdagens bröd behåller "unhappy"-
        // signalen (0,612 < 0,65), och halv-portion efter lyftet går också
        // under unhappy-tröskeln (0,87 × 0,7 = 0,609).
        if (!result.staleBread) {
          guest.satisfaction = Math.min(1, guest.satisfaction + 0.15);
        }
      }
      rev = (truck ? FOODTRUCK.billSek : revenuePerGuest(draft.policies)) * revenueMult * legacyBillFactor(guest);
      // ORDER 389C — "Dela de sista": halva portioner ger halvt pris och
      // nöjdheten per gäst sjunker med TENSION.halfPortionSatisfactionK (0,7).
      // ORDER 389F k4 §2 (Anders 2026-12-16) — bara de sista portionerna
      // (`halfPortionMax`, startvärde 5) blir 2 × halfPortionMax halva. Räknas
      // bara när lagret är nere på halfPortionMax eller mindre, och max så
      // många halva gäster får halv portion (day.halfPortionServed).
      if (truck && draft.day.tensionMoves?.halfPortionAt != null) {
        const servedSoFar = draft.day.tensionMoves?.halfPortionServed ?? 0;
        const cap = TENSION.halfPortionMax * 2;
        const leftNow = draft.day.truckInventory ? draft.day.truckInventory.lots.reduce((a, l) => a + (l.item === 'korv' || l.item === 'bread' || !l.item ? l.portions : 0), 0) / 2 : 0;
        if (servedSoFar < cap && leftNow <= TENSION.halfPortionMax * 2) {
          rev *= 0.5;
          guest.satisfaction = Math.max(0, guest.satisfaction * TENSION.halfPortionSatisfactionK);
          draft.day = {
            ...draft.day,
            tensionMoves: { ...(draft.day.tensionMoves ?? {}), halfPortionServed: servedSoFar + 1 }
          };
        }
      }
      // ORDER 350C2 — menyraderna vid vagnen höjer notan per gäst (balance.ts MENU_ROWS.vagnen).
      if (truck) rev *= menuRowsBillFactor(draft, 'vagnen');
      // ORDER 360J §1 — spelarens pris per rätt läses också vid vagnen: snittförhållandet
      // player/suggested multipliceras på notan. Så "sätt priset" påverkar också foodtruckens
      // intäkt per gäst. Läses från economy.menuPrices, oavsett om state.menu är ifylld.
      if (truck) rev *= foodtruckPriceFactor(draft);
      // ORDER 319b del 2 — efter ett rätt svar till en nyfiken blir köpet större (sim/curious.ts).
      if (truck && guest.fromCurious) rev *= 1 + (guest.billBonus ?? 0);
      // ORDER 360T §5 — signaturrätten höjer notan ett steg när spelaren har låst upp den.
      if (truck) rev *= signatureBillFactor(draft);
      if (truck) {
        // ORDER 360R — när vagnens lager är aktivt är råvaran redan betald vid inköpet;
        // den fasta goodsShare-andelen hoppas över så att dyrare storpack-inköp syns i kassan
        // i stället för dubbelräknas per gäst.
        if (!draft.day.truckInventory) {
          // ORDER 350C2 — menyraderna påverkar också råvarukostnaden (legacy-utan-lager).
          ingredientCostSek = rev * FOODTRUCK.goodsShare * menuRowsCostFactor(draft, 'vagnen');
        }
        // ORDER 315b — kvällens gäster i foodtrucken är de som handlat vid
        // luckan (som gästerna vid borden i vinbaren: byn, bandet och
        // kvällens tal), och en nöjd gäst räknas i byns placering.
        if (!guest.seatedTonight) {
          guest.seatedTonight = true;
          draft.day = { ...draft.day, seatedTonight: (draft.day.seatedTonight ?? 0) + 1 };
        }
        if (guestMoodValue(guest, draft.day.roomMoodLift ?? 0) >= MOOD_BALANCE.threshold.content) draft.day.contentTonight = (draft.day.contentTonight ?? 0) + 1;
      }
    }
    // ORDER 269 — Stensöta höjer intäkten per gäst via dryck.
    rev *= drinkRevenueFactor(draft);
    // ORDER 278 — dricksen efter gästens nöjdhet, och betalningen i
    // strömmen. ORDER 280 (Designs H1): dricksen går till personalens
    // pott och aldrig till kassan.
    if (packaged) {
      // ORDER 279 — rätt svar i raketer vid gästens bord höjer dricksen.
      const tip = Math.round(rev * (tipShare(guest.satisfaction) + (guest.tipBonus ?? 0)));
      // ORDER 280 — Designs H1: betalningen och dricksen som två rader.
      const t = tableOf(guest);
      const tt = t === null ? strings.feed.guest : String(t);
      streamOrderLine(draft, strings.feed.pay(tt), 'guest_paid', { feed: 'paid', table: t, amountSek: Math.round(rev) });
      if (tip > 0) streamOrderLine(draft, strings.feed.tipLine(tt), 'guest_tip', { feed: 'tip', table: t, amountSek: tip });
      draft.day.tipsSek = (draft.day.tipsSek ?? 0) + tip;
      // ORDER 303 E — god dricks lyfter personalens ork.
      tipStamina(draft, tip);
      draft.staffTipPotSek = (draft.staffTipPotSek ?? 0) + tip;
    }
    // ORDER 050 §3 (2026-08-10) — paired write: revenue accumulator
    // + cash till stay in sync via applyCashRevenue. serviceRevenue
    // panel arrays continue to receive the kSEK share.
    applyCashRevenue(draft, rev);
    // ORDER 287a — kvällens intäkt per gästtyp.
    recordTypeRevenue(draft, guest, rev);
    // ORDER 319b — notan från en gäst som kom via en nyfiken.
    recordCuriousRevenue(draft, guest, rev);
    // ORDER 290 — notorna i kväll, och klockslaget när kvällskassan passerar insatsen.
    if (inDinner) {
      draft.day = { ...draft.day, billsTonight: (draft.day.billsTonight ?? 0) + 1 };
      if (passedStake(draft)) draft.day = { ...draft.day, tillPassedAt: formatClock(clockMinutes(draft)) };
    }
    // ORDER 258 — debitera per-rätt ingredient-cost vid samma paying-
    // tick som revenue. Bokförs vid BETALNING (rekognosering i register
    // §5: en gäst som lämnar utan att betala kostar ingenting idag —
    // förslag om flytt till servering väntar VO-beslut).
    if (ingredientCostSek > 0) {
      applyCashCost(draft, ingredientCostSek);
      draft.day.serviceIngredientAccrued += ingredientCostSek;
      // ORDER 291 — råvarorna för det som såldes, till skärmen efter servicen.
      draft.day.ingredientPaidTonight = (draft.day.ingredientPaidTonight ?? 0) + ingredientCostSek;
    }
    const revKsek = rev / 1000;
    if (inLunch) draft.serviceRevenueToday.lunch += revKsek;
    else if (inDinner) draft.serviceRevenueToday.dinner += revKsek;
    // ORDER 050 §7 step 3 (2026-08-10) — cover count for the
    // per-service ledger summary. One increment per completed
    // payment during a service; enriches the revenue line's cause.
    if (inLunch || inDinner) draft.day.serviceCovers += 1;
    // ORDER 073 (M3) — post-service straggler payments. A guest
    // whose 'paying' transition lands on the very tick that
    // period flipped to evening still has applyCashRevenue fire,
    // but serviceRevenueToday no longer accumulates for them
    // (inLunch / inDinner false). Without this ledger line the
    // aggregate 'revenue' line at the next service close would
    // undercount the straggler's contribution, breaking DoD 3
    // reconciliation. Posts one 'other' line per straggler.
    if (!inLunch && !inDinner) {
      postLedger(draft, {
        category: 'other',
        amount: rev,
        cause: strings.ledgerCause.latePayment,
        causeId: guest.id
      });
    }
}

// ORDER 291 (provspel av 4795192) — när servicen stänger betalar de gäster
// som sitter kvar med en beställning, så att kvällens kassa, resultatet och
// kassan nästa morgon är samma tal (förut betalade de efter stängning, och
// kvällens resultat ändrades medan skärmen var öppen).
function closeOpenBills(draft: SimulationState): void {
  const revenueMult = worldFactorRevenueMultiplier(draft.day.worldFactors);
  for (const guest of draft.guests) {
    // Den som har beställt betalar: vid bordet, under serveringen och
    // medan maten äts. I klasserna med paket är beställningen lagd vid
    // bordet (guest.order); utan paket beställer gästen när hen betalar.
    const ordered = usesPackages(draft) ? Boolean(guest.order) : guest.state === 'ordering';
    if (guest.state !== 'dining' && guest.state !== 'serving' && !((guest.state === 'seated' || guest.state === 'ordering') && ordered)) continue;
    if (usesPackages(draft) && !guest.order) continue;
    guest.state = 'paying';
    guest.stateTime = draft.simTime;
    payGuest(draft, guest, revenueMult, false, true);
  }
}

export function tickDayTransitions(state: SimulationState): SimulationState {
  const { day, simTime } = state;
  // ORDER 111 §4 — frukost-pass. Endast värdshus når hit (dygnsrollovern
  // sätter period='breakfast' bara när businessHasOvernight + sleeping-
  // gäster fanns). Efter fast varaktighet, väck alla sleeping-gäster
  // (→ leaving) och skifta till morning.
  if (day.period === 'breakfast') {
    if (simTime - day.periodStartAt >= BREAKFAST_DURATION_SEC) {
      const wokeGuests = state.guests.map((g) =>
        g.state === 'sleeping'
          ? { ...g, state: 'leaving' as const, stateTime: simTime, stayingOvernight: false }
          : g
      );
      // Sleeping-gäster fanns i seatedIds (samma seat de betalade på);
      // rensa dem när de går till leaving.
      const wokeIds = state.guests
        .filter((g) => g.state === 'sleeping')
        .map((g) => g.id);
      return {
        ...state,
        guests: wokeGuests,
        seatedIds: state.seatedIds.filter((id) => !wokeIds.includes(id)),
        day: {
          ...day,
          period: 'morning',
          periodStartAt: simTime
        }
      };
    }
    return state;
  }
  if (day.period === 'lunch' && day.currentServiceLengthMinutes !== null) {
    const endsAt = day.periodStartAt + day.currentServiceLengthMinutes * 60;
    if (simTime >= endsAt) {
      // ORDER 115 rev 2 — service-close-metrics: uppdatera
      // consecutiveCleanServices (uteplats-kandidat B). Om denna
      // service hade noll give-ups → räknaren +1; annars nollställ.
      const cleanService = state.metrics.giveUpsThisService === 0;
      const nextConsecutive = cleanService ? state.metrics.consecutiveCleanServices + 1 : 0;
      // Clear agency hires + offer at lunch close, same as dinner.
      const next: SimulationState = {
        ...state,
        team: removeAgencyMembers(state.team),
        agencyOffer: null,
        metrics: {
          ...state.metrics,
          consecutiveCleanServices: nextConsecutive,
          giveUpsThisService: 0, droppedTasksThisService: 0
          // ORDER 256 — reputationBreakdown bevaras genom service-close.
          // Nollställs bara vid OPEN_SERVICE så mätning kan läsa summan
          // efter service utan att förlora den vid rollover.
        },
        day: {
          ...day,
          period: 'afternoon',
          periodStartAt: simTime,
          currentServiceLengthMinutes: null,
          scenariosPlanned: 0,
          scenariosFiredThisService: 0,
          scenarioTriggerTimes: [],
          openingEndsAt: null,
          doorsOpenAt: null,
          prepIgnoranceCount: 0,
          prepFloorSchedule: [],
          weather: null,
          waitingAtOpening: 0,
          doorsOpenedThisService: false,
          worldFactors: [],
          serviceCollapsed: false,
          collapseAxis: null,
          revenueAtServiceStart: null,
          costAtServiceStart: null,
          reputationAtServiceStart: null,
          knowledgeCreditsAtServiceStart: null,
          serviceIngredientAccrued: 0,
          idleCostAccrued: 0,
          serviceCovers: 0
        }
      };
      // ORDER 050 §7 step 3 (2026-08-10) — post per-service summary
      // lines. Revenue in raw SEK (serviceRevenueToday is in kSEK
      // for the panel; multiply back). Both cash-recap lines, not
      // cash movers (the till already moved per-guest / per-tick).
      postServiceSummaryLines(next, 'lunch', state);
      // ORDER 117 §5.1 — värdekvot-mening i strömmen efter lunch-close.
      postValueQuotaLine(next, 'lunch');
      // ORDER 117 §3.1 — uppdatera fördröjd effektiv värdekvot.
      // Måste ske EFTER metrics-uppdateringen ovan så asymmetriska
      // steget läser färsk state; nästa service:s ankomsttakt är
      // baserad på den nya effectiveValueQuota.
      updateEffectiveValueQuota(next);
      return next;
    }
  }
  if (day.period === 'dinner' && day.currentServiceLengthMinutes !== null) {
    const endsAt = day.periodStartAt + day.currentServiceLengthMinutes * 60;
    if (simTime >= endsAt) {
      // ORDER 291 — gästerna som sitter kvar betalar när servicen stänger.
      closeOpenBills(state);
      // ORDER 389C — bedöm utfallet för dagens tension-moves innan loggen
      // läses av portfolion vid nästa morgon.
      scoreTensionMoves(state);
      // ORDER 046 §3 — snapshot the evening account BEFORE the day
      // fields are cleared. The account reads day.revenueAtServiceStart
      // and friends; if we cleared them first, every account would
      // fall to the mediocre-by-default branch.
      const eveningAccount = computeEveningAccount(state);
      // ORDER 115 rev 2 — samma metrics-uppdatering som lunch-close.
      // consecutiveCleanServices måste räknas per stängd service, inte
      // per dag; annars skulle en clean lunch följt av en clean middag
      // bara räknas som en "clean service" istället för två.
      const cleanService = state.metrics.giveUpsThisService === 0;
      const nextConsecutive = cleanService ? state.metrics.consecutiveCleanServices + 1 : 0;
      // ORDER 043 v3 §10 step 5 — clear any agency hires + any
      // standing agency offer at service close. Agency members are
      // scoped to the single service; the offer is stale after
      // close and would surface next service if not cleared.
      const next: SimulationState = {
        ...state,
        team: removeAgencyMembers(state.team),
        agencyOffer: null,
        // ORDER 291 punkt 10 — ett scenario eller en fråga som väntar på
        // svar när servicen stänger läggs undan, så att rutan inte blir
        // kvar bakom skärmarna efter servicen.
        scenario: ['subject', 'situation', 'question', 'question-explanation'].includes(state.scenario.phase)
          ? { ...state.scenario, phase: 'idle', active: false, awaitingChoice: false, pendingQuestion: null }
          : state.scenario,
        eveningAccount: withEconomyWarning(eveningAccount, dayEnd(state.economy, dayEndHeadroom(state))),
        economy: dayEnd(state.economy, dayEndHeadroom(state)),
        metrics: {
          ...state.metrics,
          consecutiveCleanServices: nextConsecutive,
          giveUpsThisService: 0, droppedTasksThisService: 0
          // ORDER 256 — reputationBreakdown bevaras genom service-close.
          // Nollställs bara vid OPEN_SERVICE så mätning kan läsa summan
          // efter service utan att förlora den vid rollover.
        },
        day: {
          ...day,
          period: 'evening',
          periodStartAt: simTime,
          currentServiceLengthMinutes: null,
          scenariosPlanned: 0,
          scenariosFiredThisService: 0,
          scenarioTriggerTimes: [],
          openingEndsAt: null,
          doorsOpenAt: null,
          prepIgnoranceCount: 0,
          prepFloorSchedule: [],
          weather: null,
          waitingAtOpening: 0,
          doorsOpenedThisService: false,
          worldFactors: [],
          serviceCollapsed: false,
          collapseAxis: null,
          revenueAtServiceStart: null,
          costAtServiceStart: null,
          reputationAtServiceStart: null,
          knowledgeCreditsAtServiceStart: null,
          serviceIngredientAccrued: 0,
          idleCostAccrued: 0,
          serviceCovers: 0
        }
      };
      // ORDER 394 Del 1 — klampa kvällens operativa rykte-ändring till
      // ±REPUTATION.eveningCap (0,10). Allvarliga händelser (incidents,
      // chef-förväntan) ligger utanför accumulatorn och lämnas intakta.
      reconcileEveningReputationCap(next);
      // ORDER 388 C — Campus: kväll på campus med ≥ 70 % nöjda gäster ger
      // en portfoliopost "Visade kunskap". Högst en per vecka.
      if (next.economy.businessClass === 'foodtruck' && next.economy.truckSpot === 'campus') {
        const seated = next.day.seatedTonight ?? 0;
        const content = next.day.contentTonight ?? 0;
        const satisfaction = seated > 0 ? content / seated : 0;
        if (satisfaction >= 0.7) {
          const log = next.economy.campusEvidenceLog ?? [];
          const week = calendarFor(next.day.dayNumber).week;
          const hasThisWeek = log.some((d) => calendarFor(d).week === week);
          if (!hasThisWeek) {
            next.economy = { ...next.economy, campusEvidenceLog: [...log, next.day.dayNumber] };
          }
        }
      }
      // ORDER 266 — en kväll utan returer, recensentens omdöme och
      // stationernas skick (inspektion nästa morgon). Kvällens
      // redovisning räknar in ryktets förändring från händelserna.
      onServiceClose(next, state, eveningAccount.branch);
      // ORDER 270 — kvällens lärdom ur kvällens händelser. En händelse som
      // står öppen när servicen tar slut beslutas av personalen.
      const closingCredit = closeIncidents(next);
      // ORDER 280 — sopbilen kommer när servicen stänger (Designs S1).
      settleWaste(next);
      // ORDER 360R — foodtruckens svinn vid stängning: partier vars sista kväll
      // har passerat går till sopbilen (värdet skrivs i kassaboken och eventet i
      // strömmen), resten står kvar till nästa dag.
      // ORDER 396 Del 1 (Anders 2026-12-18) — RÄTTELSE: fånga servedCostSek
      // FÖRE settleTruckWaste, eftersom settle returnerar ny inv utan fältet.
      // Tidigare läste wasteShare 0 i täljaren för consumed, vilket gjorde
      // kvoten = 1 vid varje svinn (rapporterad snitt 0,39-0,60 i ORDER 394/395).
      const consumedSekTonight = next.day.truckInventory?.servedCostSek ?? 0;
      if (next.economy.businessClass === 'foodtruck' && next.day.truckInventory) {
        // ORDER 390C (Anders 2026-12-16) — kort-datum: shortDatePurchasedPortions
        // sattes vid BUY_SHORT_DATE. Sålt = inköpt − slängt (allt kort datum
        // har shelf 1, så kvarvarande blir slängt vid settleTruckWaste).
        const shortDatePurchasedToday = next.day.shortDatePurchasedPortions ?? 0;
        const settled = settleTruckWaste(next.day.truckInventory, next.day.dayNumber);
        next.day = { ...next.day, truckInventory: settled.inv };
        next.lastTruckWaste = settled.waste;
        const shortDateWasted = settled.waste.shortDateWastedPortions;
        const shortDateSoldFinal = Math.max(0, shortDatePurchasedToday - shortDateWasted);
        next.day = { ...next.day, shortDateSoldPortions: shortDateSoldFinal, shortDateWastedPortions: shortDateWasted };
        // Nollställ för nästa kväll (inköpet bokförs bara en gång).
        if (shortDatePurchasedToday > 0) {
          next.day = { ...next.day, shortDatePurchasedPortions: 0 };
        }
        // ORDER 389F kalibreringsbeslut 4 §1b (Anders 2026-12-16) — varukostnaden
        // för det som slängs (wastedGoodsSek) räknas redan som dagens kostnad
        // eftersom inköpet drogs vid BUY_TRUCK_PACK. Här läggs miljöavgiften
        // (TRUCK_WASTE) ovanpå — pickup-avgift + andel av varukostnaden.
        if (settled.waste.wasteFeeSek > 0) {
          applyCashCost(next, settled.waste.wasteFeeSek);
          postLedger(next, { category: 'waste', amount: -settled.waste.wasteFeeSek, cause: strings.waste.ledger, causeId: 'truck-waste-fee' });
          const m = next.eveningAccount?.metrics;
          if (m) next.eveningAccount = { ...next.eveningAccount!, metrics: { ...m, cost: m.cost + settled.waste.wasteFeeSek, result: m.result - settled.waste.wasteFeeSek } };
          next.eventStream = [...next.eventStream, {
            at: next.simTime,
            text: strings.truckStock.wasteLine(settled.waste.wastedPortions, strings.service.meters.sek(settled.waste.wasteFeeSek.toLocaleString(numberLocale()))),
            category: 'ambient', causeTag: 'stock_out', causeChainId: null,
            sustainability: 'ecological', kind: 'stock_waste', scenarioId: null
          }];
        }
        // ORDER 392 del 1 (Anders 2026-12-17) — ekologiska poäng följer svinnandelen.
        // Svinnandel per kväll = inköpsvärdet slängt / inköpsvärdet förbrukat + slängt
        // (kr). Glidande snitt över ECOLOGICAL.wasteShareWindowEvenings. Målnivå:
        // ≤ wasteShareBest → 1,0; ≥ wasteShareWorst → 0,0; linjärt. Flyttar
        // approachRate av avståndet mot målnivån. Räddat kort datum +
        // shortDateRescueBonus per sålt parti, efter rörelsen. Tak 1,0.
        {
          // ORDER 396 Del 1 — använd consumedSekTonight (capturad före settle)
          // för att svinnandelen ska bli rätt (var tidigare alltid ~1 pga.
          // att settleTruckWaste droppar servedCostSek).
          const consumedSek = consumedSekTonight;
          // ORDER 394 Del 2 — DISCARD_TRUCK_LOT lägger varukostnad på dagens
          // slängda, utöver vad settleTruckWaste sedan hittar (oftast noll då
          // partiet redan är borta). Summera båda så eko och svinnandel fångar
          // slängt gårdagens bröd.
          const wastedSek = (settled.waste.wastedGoodsSek ?? 0) + (next.day.discardedGoodsSek ?? 0);
          const totalSek = consumedSek + wastedSek;
          const wasteShare = totalSek > 0 ? wastedSek / totalSek : 0;
          const window = next.economy.recentWasteShares ?? [];
          const nextWindow = [...window, wasteShare].slice(-ECOLOGICAL.wasteShareWindowEvenings);
          const avgShare = nextWindow.length > 0
            ? nextWindow.reduce((a, s) => a + s, 0) / nextWindow.length
            : 0;
          const range = ECOLOGICAL.wasteShareWorst - ECOLOGICAL.wasteShareBest;
          const target = avgShare <= ECOLOGICAL.wasteShareBest
            ? 1
            : avgShare >= ECOLOGICAL.wasteShareWorst
              ? 0
              : 1 - (avgShare - ECOLOGICAL.wasteShareBest) / range;
          const current = next.capitals.values.ecological;
          let nextEco = current + (target - current) * ECOLOGICAL.approachRate;
          // Räddat kort datum: en bonus PER SÅLT PARTI (inte per portion) efter
          // rörelsen. shortDateSoldFinal ≥ 1 om partiet såldes helt eller delvis.
          if (shortDateSoldFinal > 0) {
            nextEco = Math.min(1, nextEco + ECOLOGICAL.shortDateRescueBonus);
            next.eventStream = [...next.eventStream, {
              at: next.simTime,
              text: `Kort datum: ${shortDateSoldFinal} av ${shortDatePurchasedToday} sålda · räddad mat · ekologiskt +${ECOLOGICAL.shortDateRescueBonus.toFixed(2)}`,
              category: 'ambient', causeTag: null, causeChainId: null,
              sustainability: 'ecological', kind: 'stock_waste', scenarioId: null
            }];
          }
          next.capitals.values.ecological = Math.max(0, Math.min(1, nextEco));
          next.economy = { ...next.economy, recentWasteShares: nextWindow };
          next.day = { ...next.day, wasteShare };
        }
      }
      // ORDER 391D + ORDER 393 Del 3 (Anders 2026-12-17) — gästspel-arvodet
      // dras på gästspelskvällen, inte vid bokningen. Syns i den kvällens
      // bokslut, sprids inte ut. Bokningen rensas efter betalning.
      {
        const chefBooking = next.economy.guestChefBooking;
        if (chefBooking && chefBooking.dayNumber === next.day.dayNumber) {
          applyCashCost(next, chefBooking.feeSek);
          postLedger(next, {
            category: 'other',
            amount: -chefBooking.feeSek,
            cause: `Gästspel: ${chefBooking.chefName} (${chefBooking.kind === 'campus' ? 'Campus' : 'stjärnkock'})`,
            causeId: `guest-chef-fee-${next.day.dayNumber}`
          });
          const m = next.eveningAccount?.metrics;
          if (m) next.eveningAccount = { ...next.eveningAccount!, metrics: { ...m, cost: m.cost + chefBooking.feeSek, result: m.result - chefBooking.feeSek } };
          next.economy = { ...next.economy, guestChefBooking: null };
        }
      }
      // ORDER 289 — kvällens första skärm: sopbilen när den kom, annars
      // kvällens resultat.
      // ORDER 290 — kvällskassan vid stängning och överföringen till
      // företagskontot (eveningEconomy.ts); utan sopbil börjar kvällen där.
      next.day = { ...next.day, tillAtClose: tillSek(state) };
      // ORDER 292 — dygnets kostnader dras vid stängningen, före överföringen.
      chargeDayEnd(next);
      // ORDER 316 — kvällens dilemma till fikat efter stängning.
      // ORDER 315b del 2 — Åsas erbjudande vid dörren; den kvällen inget fika (D7).
      if (offerAtClose(next)) next.fika = next.fika ? { ...next.fika, tonight: null } : next.fika;
      else planFika(next);
      next.day = { ...next.day, transfer: eveningTransfer(next), eveningStep: next.lastWaste && next.lastWaste.dayNumber === next.day.dayNumber && next.lastWaste.fractions ? 'waste' : 'transfer' };
      // ORDER 390 k5 §5 (Anders 2026-12-16) — eveningResults har nu fler fält:
      // köksprocent, kort datum, svinn, gårdagens bröd — så historiken kan
      // visa köksprocent per kväll och markera kvällar med kort datum (D16 bild 08).
      {
        const tr = next.day.transfer!;
        // ORDER 396 Del 1 — truckInventory.servedCostSek har rensats av
        // settleTruckWaste när koden når hit; läs consumedSekTonight om
        // det finns, annars fall tillbaka på tr.variableSek.
        const consumed = typeof consumedSekTonight === 'number' && consumedSekTonight > 0
          ? consumedSekTonight
          : (next.day.truckInventory?.servedCostSek ?? tr.variableSek);
        const wasteGoods = next.lastTruckWaste?.dayNumber === day.dayNumber ? next.lastTruckWaste.wastedGoodsSek ?? 0 : 0;
        const kp = tr.revenueSek > 0 ? (consumed + wasteGoods + tr.wasteFeeSek) / tr.revenueSek : 0;
        // ORDER 391 Del 4 (D17b bild 04) — kvällens satsning + merintäkt.
        // Merintäkten jämför kvällens resultat mot snittet för samma veckodag
        // de senaste tre veckorna utan satsning; innan tre finns, mot vad
        // som finns. Returnerar null om ingen satsning gjordes.
        const satsning = (() => {
          const chefBooking = state.economy.guestChefBooking;
          const hadChef = !!(chefBooking && chefBooking.dayNumber === day.dayNumber);
          const picked = next.day.pickedActivityIds?.[0] ?? null;
          if (!picked && !hadChef) return null;
          const weekday = calendarFor(day.dayNumber).weekday;
          const prior = (state.economy.eveningResults ?? [])
            .filter((r) => calendarFor(r.dayNumber).weekday === weekday && !r.activityId)
            .slice(-3);
          const baseline = prior.length > 0 ? prior.reduce((a, r) => a + r.resultSek, 0) / prior.length : 0;
          const paid = Math.round(tr.resultSek - baseline);
          if (hadChef && chefBooking) {
            return { id: `chef-${chefBooking.kind}`, name: `Gästspel · ${chefBooking.chefName}`, paid };
          }
          return { id: picked!, name: picked!, paid };
        })();
        // ORDER 394 Del 5 (D17b bild 02-03) — gästspels-artikeln skrivs
        // kvällar då en bokning löstes in. Framgång räknas som avgSat ≥ 0,80
        // + minst 30 serverade; annars misslyckande.
        const chefBookingNow = state.economy.guestChefBooking;
        const wasChefNight = !!(chefBookingNow && chefBookingNow.dayNumber === day.dayNumber);
        const guestChefArticle = wasChefNight && chefBookingNow ? (() => {
          const seatedTonight = next.day.seatedTonight ?? 0;
          const content = next.day.contentTonight ?? 0;
          const avgSat = seatedTonight > 0 ? content / seatedTonight : 0;
          const success = seatedTonight >= 30 && avgSat >= 0.80;
          const ratingStars = success ? (avgSat >= 0.92 ? 5 : avgSat >= 0.85 ? 4 : 3) : (avgSat >= 0.65 ? 2 : 1);
          const reputationDelta = Math.round((next.reputation - (state.day.reputationAtServiceStart ?? next.reputation)) * 100);
          return {
            chefName: chefBookingNow.chefName,
            dish: 'röding med pepparrot',
            success,
            ratingStars,
            reputationDelta
          };
        })() : undefined;
        const record = {
          dayNumber: day.dayNumber,
          resultSek: tr.resultSek,
          revenueSek: tr.revenueSek,
          wasteFeeSek: tr.wasteFeeSek,
          kitchenPercent: kp,
          shortDatePurchasedPortions: next.day.shortDatePurchasedPortions ?? 0,
          shortDateSoldPortions: next.day.shortDateSoldPortions ?? 0,
          shortDateWastedPortions: next.day.shortDateWastedPortions ?? 0,
          staleBreadServed: next.day.staleBreadServed ?? 0,
          // ORDER 392 del 1 — svinnandel per kväll.
          wasteShare: next.day.wasteShare ?? 0,
          activityId: satsning?.id,
          activityName: satsning?.name,
          activityPaidSek: satsning?.paid,
          guestChefArticle
        };
        next.economy = { ...next.economy, eveningResults: [...(next.economy.eveningResults ?? []), record].slice(-EVENING_ECONOMY.forecastEvenings) };
        // ORDER 403 Del 1C (Anders 2026-12-20) — verksamhetens värde räknas
        // EN GÅNG efter varje servicekväll och cachas på state. UI läser från
        // cachen i stället för att räkna om under kvällen (då skulle värdet
        // tickat med kassan).
        const bv = businessValue(next);
        next.economy = { ...next.economy, lastBusinessValue: { dayNumber: next.day.dayNumber, ...bv } };
      }
      // ORDER 391 beslut 2 (Anders 2026-12-16) — per-kväll-historik för
      // "samma dag förra veckan"-raden i förberedelsen. seatedTonight = servade,
      // walkedCount = gäster som blev utan. demanded = served + walked.
      {
        const seated = next.day.seatedTonight ?? 0;
        const walked = next.day.walkedCount ?? 0;
        const weekday = calendarFor(day.dayNumber).weekday;
        next.economy = {
          ...next.economy,
          eveningHistory: [
            ...(next.economy.eveningHistory ?? []),
            { dayNumber: day.dayNumber, weekday, demanded: seated + walked, served: seated, walked }
          ].slice(-28) // håll 4 veckor tillbaka
        };
      }
      if (next.eveningAccount?.metrics) {
        next.eveningAccount = {
          ...next.eveningAccount,
          metrics: {
            ...next.eveningAccount.metrics,
            reputationDelta: next.eveningAccount.metrics.reputationDelta + (next.reputation - state.reputation)
          }
        };
      }
      // ORDER 287a — gästen med socialt kapital som satt kvar vid stängning,
      // och kvällens hållbarheter som nivåer 0–10.
      settleSocialGuestAtClose(next);
      next.sustainabilityLevels = {
        dayNumber: day.dayNumber,
        levels: sustainabilityLevelsFor(state, next),
        previous: state.sustainabilityLevels?.levels ?? null
      };
      // ORDER 267 — kvällen till veckans lista (söndagstidningen).
      next.economy = recordEvening(state, next);
      // ORDER 288 — rivalernas rykte efter kvällen i byn.
      next.competition = settleVillage(state, next.economy.weekEvenings?.at(-1)?.village ?? []);
      // ORDER 342 C — kvällarna i rad som kvarterets största gästgrupp valt en annan krog (sim/village.ts), på samma
      // läge som kvällens resultat läser.
      next.economy = { ...next.economy, misfitStreak: misfitStreakAfterEvening(next) };
      postServiceSummaryLines(next, 'dinner', state);
      // ORDER 117 §5.1 — värdekvot-mening i strömmen efter middag-close.
      postValueQuotaLine(next, 'dinner');
      // ORDER 117 §3.1 — uppdatera fördröjd effektiv värdekvot (samma
      // som lunch-close, ovanför).
      updateEffectiveValueQuota(next);
      return applyCreditChange(next, closingCredit);
    }
  }
  if (day.period === 'evening') {
    // ORDER 264 (F17) — kvällen varar EVENING.simSeconds och slutar
    // tidigare när spelaren väljer det. ORDER 270 — kvällens lärdom står
    // under samma tid (den väntade förut bara medan quizen pågick).
    const eveningOver =
      day.eveningEndRequested === true || simTime - day.periodStartAt >= EVENING.simSeconds;
    if (eveningOver) {
      // Day advance — charge structural cost for the closing day
      // (every non-agency member pays their dailyCost) and roll to
      // the next morning. §10 "structural cost locked over multiple
      // days" is honoured by the per-day charge continuing for the
      // contract duration.
      // ORDER 047 §2 — half-regression toward the baseline morale.
      // A run of good evenings stays high; a bad run doesn't spiral
      // permanently. Formula: morale = baseline + (morale - baseline)
      // × 0.5. From 1.0 → 0.875; from 0.0 → 0.375; from 0.75 stays.
      const regressed =
        MORALE_DAILY_REGRESSION_TARGET +
        (state.morale - MORALE_DAILY_REGRESSION_TARGET) * 0.5;
      // ORDER 049 §5.2 — flush the day's lunch/dinner buckets into
      // the rolling arrays and reset today. Kept at ROLLING_WINDOW
      // entries so the valuation.monthlyNetRunRate reads a stable
      // 14-day (approx) window regardless of session length.
      const nextRollingLunch = [
        ...state.serviceRevenueRolling.lunch,
        state.serviceRevenueToday.lunch
      ].slice(-ROLLING_WINDOW);
      const nextRollingDinner = [
        ...state.serviceRevenueRolling.dinner,
        state.serviceRevenueToday.dinner
      ].slice(-ROLLING_WINDOW);
      // ORDER 050 §3 (2026-08-10) — daily wages paired with the till.
      // Preexisting gap: `chargeStructuralCost` only updated
      // `team.paidStructuralCost`, leaving state.cash/state.cost
      // ignorant of the wage bill. Fixed here as part of the cash
      // refactor: sum non-agency dailyCost and post via applyCashCost.
      // §7 step 3 — one ledger line per non-agency member per day so
      // the book names who was paid.
      // ORDER 268 — lön bara på servicedagar, efter kvällens intäkt
      // (dailyWagesSek läser dagen som slutar; söndag ingen lön).
      const wageTotal = dailyWagesSek(state);
      // ORDER 111 §4 — Värdshus: dygnsrollovern behåller gäster med
      // stayingOvernight-flaggan; alla andra gäster (och andra
      // verksamheter) rensas till en tom kväll så nya dagen börjar
      // från en klar tavla. hasOvernight-konsumenten här: bara
      // verksamheter med `businessHasOvernight` läser fältet.
      // Restaurang/foodtruck: gäster rensas oavsett (deras
      // stayingOvernight kan aldrig vara true — service.ts skriver den
      // bara i värdshus-grenen).
      const guestsAfterRollover = businessHasOvernight(state.businessClass)
        ? state.guests.filter((g) => g.stayingOvernight === true)
        : [];
      // ORDER 111 §4 — Värdshus + övernattande gäster → morgon startar i
      // frukost-passet istället för direkt morning. Restaurant/foodtruck
      // (samt värdshus utan sleeping-gäster) startar som vanligt i
      // 'morning'. Frukost avslutas när tickBreakfast fört alla sleeping-
      // gäster till leaving (fast varaktighet BREAKFAST_DURATION_SEC).
      const startInBreakfast =
        businessHasOvernight(state.businessClass) &&
        guestsAfterRollover.some((g) => g.state === 'sleeping');
      // ORDER 275/280 — osåld mat blir svinn. Sopbilen kom när servicen
      // stängde (settleWaste); en dag utan service avräknas här.
      const wasteDraft: SimulationState = { ...state, ledger: [...state.ledger] };
      settleWaste(wasteDraft);
      // ORDER 316 — ett dilemma som står obesvarat när kvällen tar slut: Gå hem.
      goHomeFika(wasteDraft);
      const nextForDay: SimulationState = {
        ...wasteDraft,
        guests: guestsAfterRollover,
        // Rensa waitingIds + seatedIds för allt utom överlevande gäster.
        // Sleeping-gäster behåller seatIndex och räknas som seated här
        // (i den enkla formen — riktiga rum hör till senare arbete).
        waitingIds: state.waitingIds.filter((id) =>
          guestsAfterRollover.some((g) => g.id === id)
        ),
        seatedIds: state.seatedIds.filter((id) =>
          guestsAfterRollover.some((g) => g.id === id)
        ),
        team: wageTotal > 0 ? chargeStructuralCost(state.team) : state.team,
        // ORDER 046 §3 — evening account is scoped to a single evening;
        // clear when the new day begins so the panel doesn't linger
        // into morning where the investment panel needs the room.
        eveningAccount: null,
        // ORDER 264 — ett avslutat besök hör till dagen. ORDER 270 —
        // kvällens lärdom likaså.
        // ORDER 320 — kvällens situationer sparas som förra kvällens innan loggen töms (sim/incidents.ts
        // previousEvening: samma situation kommer inte två kvällar i rad om det finns andra).
        ...(state.incidents ? { incidents: { ...state.incidents, previousEvening: state.incidents.serviceEndsAt !== null ? state.incidents.log.map((r) => r.id) : state.incidents.previousEvening ?? [], serviceEndsAt: null, lesson: null, log: [], lastOutcome: null, turnedTonight: false } } : {}),
        pavilionVisit: state.pavilionVisit?.result ? null : state.pavilionVisit,
        // ORDER 380C §3 (Anders 2026-12-10) — orphanat inspektion-läge rensas vid
        // dygnsrollover. Tidigare kunde ett avbrutet inspektionsflöde ligga kvar så att
        // morgonpanelerna fick D14d-köket som bakgrund.
        inspektion: null,
        morale: regressed,
        // Per-service tallies reset with the day.
        streamThemeCounts: { economic: 0, social: 0, ecological: 0 },
        firedScenarioIds: [],
        // ORDER 049 §5.2 — rolling revenue flush.
        serviceRevenueToday: { lunch: 0, dinner: 0 },
        serviceRevenueRolling: { lunch: nextRollingLunch, dinner: nextRollingDinner },
        // ORDER 049 §2.1 knowledge decay — every enabler tally drops
        // a fixed % per night. Rhythm not reaction: the player must
        // refill via questions to hold the ceiling.
        // ORDER 266 (F27) — ingen nattlig avklingning: kunskap går inte
        // förlorad (speldesign > Spelslingan), och i v1 finns inga frågor
        // under servicen som fyller på dem.
        // ORDER 269 — krediterna fyller enablers (knowledgeInService.ts).
        enablers: enablersWithCredits(state),
        // ORDER 077 §4 (M4) — menu clears at day rollover (fresh
        // morning compose). Stock persists across days per ORDER 051
        // §4 (leftover-stock persistence); ageing deferred to M4b.
        // ORDER 275 — i klasser med paket blir osåld mat svinn vid dagens
        // slut; drycken står sig (stockPackages.ts wasteAtDayEnd).
        menu: [],
        stock: wasteDraft.stock,
        lastWaste: wasteDraft.lastWaste,
        packagesBoughtToday: [],
        day: {
          ...initialDay(),
          dayNumber: day.dayNumber + 1,
          period: startInBreakfast ? 'breakfast' : 'morning',
          periodStartAt: simTime,
          // ORDER 230 — snapshotta det nya dygnets startvärden INNAN
          // wages/idle-cost/aktivitetseffekter appliceras nedan
          // (rad 1503-1541). Referensen är alltså "sim vid nya dagens
          // gryning"; dagens löner räknas därför som dagens kostnad i
          // metrics.cost, vilket matchar §DoD:s intent "dagens tal ska
          // gälla dagen" (VO 2026-09-21). Kunskapskapitalet deep-copy:
          // as, samma pattern som *AtServiceStart-snapshotet.
          revenueAtDayStart: state.revenue,
          costAtDayStart: state.cost,
          reputationAtDayStart: state.reputation,
          knowledgeCreditsAtDayStart: { ...state.knowledgeCredits },
          capitalsAtDayStart: { social: state.capitals.values.social, ecological: state.capitals.values.ecological },
          cashAtDayStart: state.cash,
          // ORDER 390 k5 §4 BUG-FIX (Anders 2026-12-17) — foodtruckens lager
          // carriar över dygnsgränsen med sin hållbarhet (bröd 1 kväll,
          // korv 3, tillbehör 7). Utan detta förlorade över-inköp sina
          // portioner utan att räknas som svinn (settleTruckWaste körs vid
          // servicens slut, men initialDay() nollställde truckInventory vid
          // dygnsrollover). Nu överlever de lots som settleTruckWaste höll
          // kvar (lastEvening > day).
          ...(state.day.truckInventory ? { truckInventory: state.day.truckInventory } : {})
        }
      };
      // ORDER 291 — kurserna (kompetens) är investeringar: summan för veckan
      // står i veckoavräkningen, inte i kvällens resultat.
      const coursesToday = coursesSekToday(state);
      if (coursesToday > 0) {
        nextForDay.economy = { ...nextForDay.economy, weekCoursesSek: (nextForDay.economy.weekCoursesSek ?? 0) + coursesToday };
      }
      // ORDER 292 — lönerna, räntan och satsningarnas följd i kronor drogs
      // när servicen stängde (chargeDayEnd); en dag utan service dras här.
      const charged = Boolean(state.day.dayEndCharged);
      if (!charged) chargeWages(nextForDay, state);
      // ORDER 073 (M3) — post the day's accumulated idle-period cost
      // (staff cost during morning / opening / prep / afternoon /
      // evening) as one 'other' line. Bookkeeping is idle-period cost
      // is the same crew getting paid; only the service-period portion
      // is in the 'ingredient' line. Without this the ledger under-
      // counts by ~100-200 SEK/day and DoD 3 reconciliation fails.
      const idleAccrued = state.day.idleCostAccrued ?? 0;
      if (idleAccrued > 0.5) {
        postLedger(nextForDay, {
          category: 'other',
          amount: -idleAccrued,
          cause: strings.ledgerCause.idleStaff(state.day.dayNumber)
        });
      }
      // ORDER 075 (M2) — apply picked-activity end-of-day effects.
      // Uses state.day.pickedActivityIds (pre-rollover) since
      // initialDay() reset them on nextForDay. Effects post to
      // ledger + move capitals.
      const preRolloverDay = state.day;
      // Mutate nextForDay in place — same pattern as postLedger.
      nextForDay.day = { ...nextForDay.day, pickedActivityIds: preRolloverDay.pickedActivityIds };
      applyActivityEffectsOnDayClose(nextForDay, charged);
      // Clear again after effect application so the new day starts
      // clean.
      nextForDay.day = { ...nextForDay.day, pickedActivityIds: [] };
      // ORDER 266 — självläkning, inspektion och samtal från banken.
      onNewMorning(nextForDay, state.economy.warning);
      // ORDER 331 B — den extra handen som fikats svar betalade.
      applyFikaHand(nextForDay);
      // ORDER 303 E — natten: orken vilar upp sig, trivseln följer dricksen och kurserna.
      nextForDay.staff = staffNight(state, nextForDay);
      // ORDER 303 C — Recensioner i morse: gårdagens kväll och nattens ändring.
      const freshReview = buildMorningReview(state, nextForDay);
      nextForDay.day = { ...nextForDay.day, morningReview: freshReview };
      // ORDER 360S — lokaltidningen samlar gårdagens recension; inkorgen räknas som
      // ny (unread + 1) så att knappen "lyser" tills spelaren öppnar den.
      if (freshReview) {
        const inbox = nextForDay.reviewInbox ?? { entries: [], unread: 0 };
        const already = inbox.entries.some((e) => e.dayNumber === freshReview.dayNumber);
        nextForDay.reviewInbox = already
          ? inbox
          : { entries: [...inbox.entries, freshReview], unread: inbox.unread + 1 };
      }
      // ORDER 360T — byn som minns, sim-effekterna: inspektören en gång i veckan,
      // Åsas vändpunkter som nya händelser i strömmen.
      applyVillageMemoryOnMorning(nextForDay);
      // ORDER 315b del 2 — gårdagens nivå till morgonens bricka (D7).
      nextForDay.day = { ...nextForDay.day, conceptYesterday: conceptTonight(state) };
      // ORDER 265 — v1-lånets ränta varje dygn, och veckoavräkningen när
      // söndagen (den stängda dagen) börjar.
      if (!charged) postDailyInterest(nextForDay);
      // ORDER 291 — morgonens kassa noteras efter gårdagens löner, ränta,
      // satsningarnas följd och veckoavräkningen, så att dagens resultat bara
      // räknar dagens egna pengar (förut räknades lönerna två gånger).
      const settled = !calendarFor(nextForDay.day.dayNumber).isServiceDay ? settleWeek(nextForDay) : nextForDay;
      // ORDER 315a — kraven för nästa steg vid dagens slut: Åsas erbjudande.
      const offered = offerAtNight(settled);
      return { ...offered, day: { ...offered.day, cashAtDayStart: offered.cash } };
    }
  }
  return state;
}

function setCapital(
  state: SimulationState,
  capital: StoredCapitalKey,
  value: number
): SimulationState {
  const clamped = Math.max(0, Math.min(1, value));
  return {
    ...state,
    capitals: {
      ...state.capitals,
      values: { ...state.capitals.values, [capital]: clamped }
    }
  };
}

// ---------- ORDER 043 v3 §10 step 5 — agency-offer machinery ------------

function activeGuestCount(state: SimulationState): number {
  return state.guests.filter(
    (g) =>
      g.state === 'arriving' ||
      g.state === 'waiting' ||
      g.state === 'seated' ||
      g.state === 'ordering' ||
      g.state === 'dining' ||
      g.state === 'paying'
  ).length;
}

// Runs inside advanceTick. Mutates draft in place — sets/clears the
// strain tracker, fires an offer, or expires an unanswered offer
// into an implicit decline.
function tickAgencyStrain(draft: SimulationState): void {
  const period = draft.day.period;

  // Outside a service, reset the tracker and drop any orphaned offer.
  if (period !== 'lunch' && period !== 'dinner') {
    if (draft.team.strainSinceSimTime !== null) {
      draft.team = { ...draft.team, strainSinceSimTime: null };
    }
    return;
  }

  const now = draft.simTime;
  const load = activeGuestCount(draft) / teamCapacity(draft.team);
  const tracker = draft.team.strainSinceSimTime;

  // Expire an unanswered offer into an implicit decline. The social
  // cost applies either way — the team read the silence.
  if (draft.agencyOffer && now >= draft.agencyOffer.expiresAt) {
    draft.capitals = {
      ...draft.capitals,
      values: {
        ...draft.capitals.values,
        social: Math.max(0, draft.capitals.values.social - AGENCY_DECLINE_SOCIAL_COST)
      }
    };
    draft.agencyOffer = null;
  }

  if (load >= AGENCY_OFFER_LOAD_THRESHOLD) {
    if (tracker === null) {
      draft.team = { ...draft.team, strainSinceSimTime: now };
    } else if (
      now - tracker >= AGENCY_OFFER_SUSTAINED_SEC &&
      draft.agencyOffer === null
    ) {
      // Fire the offer. Role is the axis the strain has been loudest
      // on — cycle 1 keeps it simple and offers a lärling-shaped
      // hire (generic hand). A future order could pick the role that
      // best relieves the current bottleneck.
      draft.agencyOffer = {
        role: 'lärling',
        moneyCost: AGENCY_HIRE_COST,
        socialCostIfDeclined: AGENCY_DECLINE_SOCIAL_COST,
        offeredAt: now,
        expiresAt: now + AGENCY_OFFER_WINDOW_SEC
      };
      draft.team = { ...draft.team, strainSinceSimTime: null };
    }
  } else if (tracker !== null) {
    // Load dropped below threshold — reset the tracker so a fresh
    // sustained window is required before the next offer.
    draft.team = { ...draft.team, strainSinceSimTime: null };
  }
}

function acceptAgency(state: SimulationState): SimulationState {
  if (state.agencyOffer === null) return state;
  const team = addAgencyMember(state.team, state.day.dayNumber);
  // ORDER 047 §2 — accepting help lifts morale; the team registers
  // that management moves when they're drowning.
  // ORDER 050 §3 (2026-08-10) — single money line, paired write via
  // applyCashCost so revenue/cost/cash stay in sync. The previous
  // double-hit (state.cost += 800 AND capitals.values.economic -= 0.04)
  // collapsed here into one honest number.
  const next: SimulationState = {
    ...state,
    team,
    agencyOffer: null,
    events: [
      ...state.events,
      {
        at: state.simTime,
        kind: 'system',
        text: strings.simEvent.agencyIn
      }
    ]
  };
  applyCashCost(next, AGENCY_HIRE_COST);
  postLedger(next, {
    category: 'agency',
    amount: -AGENCY_HIRE_COST,
    cause: strings.ledgerCause.agency(roleText(state.agencyOffer.role)),
    causeId: state.agencyOffer.role
  });
  bumpMorale(next, MORALE_AGENCY_ACCEPT_BUMP);
  return next;
}

function declineAgency(state: SimulationState): SimulationState {
  if (state.agencyOffer === null) return state;
  // ORDER 047 §2 — declining help drops morale, mirroring the
  // existing social-capital cost.
  const next: SimulationState = {
    ...state,
    agencyOffer: null,
    capitals: {
      ...state.capitals,
      values: {
        ...state.capitals.values,
        social: Math.max(0, state.capitals.values.social - AGENCY_DECLINE_SOCIAL_COST)
      }
    },
    events: [
      ...state.events,
      {
        at: state.simTime,
        kind: 'system',
        text: strings.simEvent.agencyDeclined
      }
    ]
  };
  bumpMorale(next, -MORALE_AGENCY_DECLINE_HIT);
  return next;
}

// ---------- ORDER 043 v3 §10 step 5 — morning hire / fire ---------------
//
// §11 point 1's acceptance criterion — "the team decision mattered,
// and its cost was felt during service" — requires a hiring surface.
// This is it. Only fires during the morning phase; hires start with
// their role's default competence and a fresh 7-day contract. Firing
// pays out remaining contract days as a lump-sum buyout so a spam
// hire-then-fire chain isn't free.
//
// No hard team-size cap; economic capital + ongoing dailyCost are
// the natural bounds. A 6-role team is expensive; a lärling-only
// team is cheap but reads badly in the stream (kock competence
// collapses).

const TEAM_MAX_MEMBERS = 6; // guard against absurd hiring

function hireTeamMember(state: SimulationState, role: StaffRole): SimulationState {
  if (state.day.period !== 'morning') return state;
  if (state.team.members.length >= TEAM_MAX_MEMBERS) return state;
  const member = makeTeamMember(role, state.day.dayNumber);
  return {
    ...state,
    // ORDER 316 — fikat: beskedet om schemat.
    teamChangedDay: state.day.dayNumber,
    team: {
      ...state.team,
      members: [...state.team.members, member]
    },
    events: [
      ...state.events,
      {
        at: state.simTime,
        kind: 'system',
        text: strings.simEvent.hired(roleText(role), member.contractEndsDay)
      }
    ]
  };
}

function fireTeamMember(state: SimulationState, memberId: string): SimulationState {
  if (state.day.period !== 'morning') return state;
  const member = state.team.members.find((m) => m.id === memberId);
  if (!member) return state;
  // Buyout = remaining contract days × dailyCost. Fired the day
  // after the contract ends → buyout 0. Fired mid-contract → the
  // days you promised to pay for are paid up-front.
  const remainingDays = Math.max(0, member.contractEndsDay - state.day.dayNumber);
  const buyout = remainingDays * member.dailyCost;
  const next: SimulationState = {
    ...state,
    teamChangedDay: state.day.dayNumber,
    team: {
      ...state.team,
      members: state.team.members.filter((m) => m.id !== memberId),
      paidStructuralCost: state.team.paidStructuralCost + buyout
    },
    events: [
      ...state.events,
      {
        at: state.simTime,
        kind: 'system',
        text:
          buyout > 0
            ? `Let go ${roleText(member.role)} — buyout ${buyout} SEK (${remainingDays} days left on the contract).`
            : `Let go ${roleText(member.role)} — the contract had ended.`
      }
    ]
  };
  // ORDER 050 §3 (2026-08-10) — paired cash write via applyCashCost.
  // §7 step 3 — one ledger line per buyout so the book shows what
  // was paid to whom for how many days remaining.
  if (buyout > 0) {
    applyCashCost(next, buyout);
    postLedger(next, {
      category: 'buyout',
      amount: -buyout,
      cause: strings.ledgerCause.severance(roleText(member.role), remainingDays),
      causeId: member.id
    });
  }
  return next;
}

// ---------- ORDER 043 enabler transitions ---------------------------------
// (placeWager / clearWager retired under ORDER 050 §5, 2026-08-10.)

function recordEnablerEvent(
  state: SimulationState,
  enabler: EnablerKey,
  register: Register,
  amount: number,
  scenarioId: string | null
): SimulationState {
  // Amount clamped to a positive envelope so a scenario cannot silently
  // burn an enabler downward — §3.3 says enabler competence grows from
  // how the player plays; regression via the reducer is out of shape.
  const clean = Math.max(0, Math.min(1, amount));
  if (clean === 0) return state;
  const previous = state.enablers[enabler];
  const updated = {
    ...previous,
    // Derived tally kept in step with the history append (§8: growth
    // never shown as a score; the tally exists only so reads are cheap).
    [register]: previous[register] + clean,
    history: [
      ...previous.history,
      { at: state.simTime, register, amount: clean, scenarioId }
    ]
  };
  return {
    ...state,
    enablers: { ...state.enablers, [enabler]: updated }
  };
}

function advanceTick(state: SimulationState): SimulationState {
  // We mutate a shallow-cloned draft to keep the reducer approachable.
  const draft: SimulationState = {
    ...state,
    staff: state.staff.map((s) => ({ ...s, position: { ...s.position }, targetPosition: { ...s.targetPosition } })),
    guests: state.guests.map((g) => ({ ...g, position: { ...g.position }, targetPosition: { ...g.targetPosition } })),
    waitingIds: [...state.waitingIds],
    seatedIds: [...state.seatedIds],
    rolling: {
      revenue: [...state.rolling.revenue],
      satisfaction: [...state.rolling.satisfaction],
      workload: [...state.rolling.workload],
      waste: [...state.rolling.waste]
    },
    scenario: { ...state.scenario, visibleGuestIds: [...state.scenario.visibleGuestIds] },
    events: state.events,
    eventStream: [...state.eventStream],
    pendingOutcomes: [...state.pendingOutcomes],
    team: { ...state.team, members: state.team.members.map((m) => ({ ...m })) },
    agencyOffer: state.agencyOffer ? { ...state.agencyOffer } : null,
    village: {
      residents: state.village.residents.map((r) => ({ ...r }))
    },
    district: {
      pedestrians: state.district.pedestrians.map((p) => ({ ...p }))
    },
    delivery: { ...state.delivery },
    eco: {
      econ: { ...state.eco.econ },
      social: { ...state.eco.social },
      ecolog: { ...state.eco.ecolog }
    }
  };

  const rng = createRng(draft.rngState);
  const tickSeconds = 0.2;
  draft.simTime += tickSeconds;
  // ORDER 390C + k5 §2 (Anders 2026-12-16) — morgonens erbjudande om kort datum.
  // Sannolikheten styrs av leverantörens överskott: tabell per veckodag × väder
  // (SHORT_DATE.offerChance). Storleken 20 eller 40 (packPortions20/40, som
  // storpack-ekvivalent). Rolla en gång per morgon.
  if (draft.economy.businessClass === 'foodtruck' && draft.day.period === 'morning' && draft.day.shortDateOffer === undefined) {
    const weekday = calendarFor(draft.day.dayNumber).weekday;
    const precipitation = draft.day.weather?.precipitation ?? 'clear';
    const chanceByDay = SHORT_DATE.offerChance[weekday];
    const chance = chanceByDay?.[precipitation] ?? SHORT_DATE.offerChanceDefault;
    const offerRoll = rng.next();
    if (offerRoll < chance) {
      const packRoll = rng.next();
      // ORDER 390 k5 §2 — 20 (en storpack) eller 40 (dubbelt, leverantörens
      // stora överskott). Vi använder "large" (20) / "xlarge" (40 = två large).
      const bigPack = packRoll < SHORT_DATE.largePackShare;
      const portions = bigPack ? SHORT_DATE.packPortions40 : SHORT_DATE.packPortions20;
      draft.day = { ...draft.day, shortDateOffer: { pack: bigPack ? 'xlarge' : 'large', portions, discount: SHORT_DATE.discount } };
    } else {
      draft.day = { ...draft.day, shortDateOffer: null };
    }
  }
  // ORDER 303 E — personalens ork sjunker under kvällen med öppna dörrar.
  // ORDER 316 — rättat: doorsOpenAt nollas när dörrarna öppnat, så orken
  // sjönk aldrig (personalen stod på 1,0 hela kvällen). doorsOpenedThisService
  // är sant från dörrarna öppnar tills servicen stänger.
  if ((draft.day.period === 'dinner' || draft.day.period === 'lunch') && draft.day.doorsOpenedThisService) drainStamina(draft, tickSeconds);
  draft.tick += 1;

  // Village cosmetics.
  for (const r of draft.village.residents) {
    r.progress = (r.progress + r.speed * tickSeconds) % 1;
  }
  for (const p of draft.district.pedestrians) {
    p.progress = (p.progress + p.speed * tickSeconds) % 1;
  }
  if (draft.delivery.active) {
    draft.delivery.progress += DELIVERY.progressPerSecond * tickSeconds;
    if (draft.delivery.progress >= 1) {
      draft.delivery.active = false;
      draft.delivery.progress = 0;
      // ORDER 043 §6 ecological phenomenon: cooldown between deliveries
      // stretches when ecological capital is low. Formula chosen so
      // ecological ≈ 0.55 (initial) reproduces the pre-ORDER-043 60-sec
      // baseline, ecological = 1 halves it to ~36 sec, ecological = 0
      // extends to ~84 sec. The van's absence between arrivals IS the
      // reading; the rhythm of appearance is what the player watches.
      // ORDER 043 §6 ecological cadence + ORDER 045 world factor —
      // vägarbeten multiplies the cooldown base by 1.4× (the
      // supplier's route is disrupted).
      const ecological = draft.capitals.values.ecological;
      const cooldownBase =
        60 *
        (1.4 - 0.8 * ecological) *
        worldFactorDeliveryMultiplier(draft.day.worldFactors);
      draft.delivery.cooldown = cooldownBase + rng.range(0, 30);
    }
  } else {
    draft.delivery.cooldown -= tickSeconds;
    if (draft.delivery.cooldown <= 0) {
      draft.delivery.active = true;
      draft.delivery.progress = 0;
    }
  }

  // ORDER 299b — kunskapens lyft på stämningen klingar av (sim/guestMood.ts).
  decayMoodLift(draft, tickSeconds * GAME_MINUTES_PER_SIM_SECOND);
  // ORDER 339 C — ett halvtomt rum sänker stämningen (balance.ts EMPTY_ROOM).
  emptyRoomTick(draft, tickSeconds * GAME_MINUTES_PER_SIM_SECOND);

  // ORDER 389G §8 (Anders 2026-12-16) — byns walkers som simuleringens
  // tillstånd. Reducern föder, flyttar och materialiserar sim.guests via
  // tickVillageWalkers; VillageLife (scenen) läser och ritar bara. Harnessen
  // och spelet går nu samma väg, deterministiskt över bildfrekvens och tab.
  if (!draft.scenario.awaitingChoice) {
    tickVillageWalkers(draft, tickSeconds * GAME_MINUTES_PER_SIM_SECOND);
  }

  // Regular arrivals.
  // ORDER 187 — maybeSpawnGuest returnerar en LIST (0-3 gäster) för att
  // stödja sällskap (par/trio). Alla member i partiet har samma partyId
  // så findFreeSeat kan hålla dem på samma seat-grupp.
  if (!draft.scenario.awaitingChoice) {
    const arrival = admitToQueue(draft, maybeSpawnGuest(draft, rng));
    for (const g of arrival.admitted) {
      draft.guests.push(g);
    }
    // ORDER 265 — dagens ankomster mot marknadens tak.
    // De som vänder vid en full kö räknas som ankomster (de tog sin plats ur
    // byns flöde) men väljer en annan krog.
    if (arrival.all > 0) {
      draft.day = { ...draft.day, arrivalsToday: (draft.day.arrivalsToday ?? 0) + arrival.all };
      // ORDER 389F.1 — räkna ankomster per halvtimmesruta vid vagnen.
      if (draft.economy.businessClass === 'foodtruck') {
        const cellMin = CLOCK.cellMinutes;
        const startMin = SITTING.serviceStartHour * INCIDENTS.minutesPerHour;
        const cellIdx = Math.max(0, Math.floor((clockMinutes(draft) - startMin) / cellMin));
        const cells = { ...(draft.day.truckCellArrivals ?? {}) };
        cells[cellIdx] = (cells[cellIdx] ?? 0) + arrival.all;
        draft.day = { ...draft.day, truckCellArrivals: cells };
      }
    }
    // ORDER 292 — rusningens vågor (rush.ts): sällskap som når dörren nu.
    const wave = admitToQueue(draft, tickRush(draft, rng, arrivalAttraction(draft)));
    for (const g of wave.admitted) draft.guests.push(g);
    if (wave.all > 0) {
      draft.day = { ...draft.day, arrivalsToday: (draft.day.arrivalsToday ?? 0) + wave.all };
    }
    // ORDER 298b — golvet på tio sällskap och provsmakningen på torget
    // (arrivals.ts pacedArrivals), utöver marknadens tak.
    const paced = pacedArrivals(draft);
    for (const [list, counter] of [[paced.floor, 'partiesTonight'], [paced.tasting, 'tastingPartiesTonight']] as const) {
      const extra = admitToQueue(draft, list, counter);
      for (const g of extra.admitted) draft.guests.push(g);
      if (extra.all > 0) draft.day = { ...draft.day, arrivalsToday: (draft.day.arrivalsToday ?? 0) + extra.all };
    }
  }

  // Scenario spawning.
  const scenarioGuest = scenarioSpawnStep(draft);
  if (scenarioGuest) {
    draft.scenario.spawnedRemaining -= 1;
    draft.scenario.nextSpawnAt = draft.simTime + 2.2;
    // ORDER 314 — gästerna som en situation släpper in går också genom kön
    // med taket (QUEUE_CAP): med 4–6 situationer per kväll stod annars fler
    // sällskap i kön än taket (order296bBalans).
    const parties = new Set(draft.guests.filter((g) => g.state === 'waiting' || g.state === 'arriving').map((g) => g.partyId ?? g.id));
    if (parties.size < QUEUE_CAP.maxParties) {
      draft.guests.push(scenarioGuest);
      draft.scenario.visibleGuestIds.push(scenarioGuest.id);
    } else {
      draft.day = { ...draft.day, turnedAwayFull: (draft.day.turnedAwayFull ?? 0) + 1 };
    }
  }
  // ORDER 287a — varje gäst som kom får sin typ ur kvällens bokningsbok, och
  // miljardären kommer på sin tid när han valt krogen.
  assignGuestTypes(draft);
  maybeBillionaireArrives(draft);

  // Move / advance guests and staff.
  tickGuests(draft);
  tickStaff(draft);
  // ORDER 389C — småpacket från "Skicka efter mer" kommer efter sin delay.
  applyPendingRushBuy(draft);
  // ORDER 278 — i klasser med paket beställer gästen när maten beställs
  // (dining), så att beställningen syns i strömmen i stunden och lagret
  // går ner då. Hittar gästen inget går hen direkt. Utan meny (en service
  // öppnad utan inköp, som i äldre tester via OPEN_SERVICE) beställer
  // gästen vid betalningen som i ORDER 277.
  if (usesPackages(draft) && draft.menu.length > 0 && (draft.day.period === 'lunch' || draft.day.period === 'dinner')) {
    for (const guest of draft.guests) {
      if (guest.state !== 'dining' || guest.stateTime !== draft.simTime || guest.order) continue;
      const orderRng = createRng(draft.rngState);
      const order = orderForGuest(draft, guest, () => orderRng.next());
      draft.rngState = orderRng.state;
      if (order.kind === 'lost' || order.revenueSek <= 0) {
        draft.day.walkedCount = (draft.day.walkedCount ?? 0) + 1;
        // ORDER 287a — gästen med socialt kapital gick utan mat.
        settleSocialGuest(draft, guest, true);
        guest.order = { dishId: null, drinks: [], revenueSek: 0 };
        draft.seatedIds = draft.seatedIds.filter((id) => id !== guest.id);
        guest.state = 'leaving';
        guest.stateTime = draft.simTime;
        guest.seatIndex = null;
        guest.targetPosition = { x: 0, z: 8 };
        guest.moveProgress = 0;
        continue;
      }
      // ORDER 287a — miljardären kan bjuda salen på champagne; det läggs på
      // hans nota.
      const treat = guest.guestType === 'billionaire' ? billionaireTreat(draft, guest) : 0;
      guest.order = { dishId: order.dishId, drinks: order.drinks, revenueSek: order.revenueSek + treat };
      // ORDER 280 — Designs H1: "Bord 12 · 1 × Oxfilé · 2 glas Barolo", beloppet på väg.
      const t = tableOf(guest);
      streamOrderLine(draft, strings.feed.order(t === null ? strings.feed.guest : String(t), orderFeedLines(order)), 'guest_ordered', { feed: 'ordered', table: t, amountSek: order.revenueSek });
    }
  }

  // ORDER 078 (M5) — service rhythm reading, refreshed each tick
  // during lunch/dinner. Read by the staff-puck colour ring in
  // the room (not a numeric panel). Null outside service so the
  // ring only appears when the room is actually serving.
  if (draft.day.period === 'lunch' || draft.day.period === 'dinner') {
    draft.day = {
      ...draft.day,
      serviceRhythm: computeServiceRhythm(draft.staff.map((s) => s.workload ?? 0))
    };
  } else if (draft.day.serviceRhythm !== null) {
    draft.day = { ...draft.day, serviceRhythm: null };
  }

  // Payment triggers revenue. ORDER 045 world-factor revenue mult
  // (betalningsvilja): konjunktur uppgång/nedgång shifts +10 / −15 %,
  // festival crowd +5 %, hockey crowd −10 % (casual + price-sensitive).
  //
  // ORDER 049 §5.2 — also accumulate the payment into the day's
  // service-type bucket (lunch or dinner) so the rolling arrays can
  // report the split for the panel + goodwill run-rate. Same event,
  // no extra tick cost.
  const revenueMult = worldFactorRevenueMultiplier(draft.day.worldFactors);
  const inLunch = draft.day.period === 'lunch';
  const inDinner = draft.day.period === 'dinner';
  for (const guest of draft.guests) {
    if (guest.state === 'paying' && guest.stateTime === draft.simTime) payGuest(draft, guest, revenueMult, inLunch, inDinner);
  }
  // Accumulate cost — paired write to till.
  const tickCost = (costPerMinuteToTick(draft) * tickSeconds) / 60;
  applyCashCost(draft, tickCost);
  // ORDER 050 §7 step 3 (2026-08-10) — per-service ingredient
  // accumulator; posted as one 'ingredient' ledger line at
  // service close (lunch→afternoon or dinner→evening). ORDER 073
  // (M3): cost outside service is also accumulated, posted as a
  // single 'other' line at day rollover, so state.cost is fully
  // ledger-attributable (was drifting per-day previously; test
  // caught it).
  if (draft.day.period === 'lunch' || draft.day.period === 'dinner') {
    draft.day.serviceIngredientAccrued += tickCost;
  } else {
    draft.day.idleCostAccrued = (draft.day.idleCostAccrued ?? 0) + tickCost;
  }

  // ORDER 049 §5.2 — daily loan interest. Accrues once per calendar
  // day (guarded by lastAccrualDay so the same tick can't charge it
  // twice). ORDER 050 §3 (2026-08-10) — paired write to till.
  // §7 step 3 — one ledger line per accrual day.
  if (draft.loan.principal > 0 && draft.day.dayNumber > draft.loan.lastAccrualDay) {
    const daysToCharge = draft.day.dayNumber - draft.loan.lastAccrualDay;
    // principal is in kSEK-scale; convert to raw kr for the cost
    // ledger which sits in kr.
    const interestKr =
      draft.loan.principal * draft.loan.interestRatePerDay * daysToCharge * 1000;
    applyCashCost(draft, interestKr);
    postLedger(draft, {
      category: 'interest',
      amount: -interestKr,
      cause:
        daysToCharge === 1
          ? `Loan interest (day ${draft.day.dayNumber})`
          : `Loan interest (days ${draft.loan.lastAccrualDay + 1}–${draft.day.dayNumber})`
    });
    draft.loan = { ...draft.loan, lastAccrualDay: draft.day.dayNumber };
  }

  // ORDER 049 §5.2 — quality drift. Runs every tick in every period;
  // half-life ~15 sim-min so a bad service dents but doesn't sink,
  // and a good week visibly climbs.
  tickQualityDrift(draft);

  // Sustainability.
  tickSustainability(draft);

  // ORDER 043 v3 §4 reputation loop — continuous per-tick pressure
  // from queue length + team strain. Runs after tickGuests so the
  // waiting queue reflects this tick's arrivals + departures, not the
  // previous tick's state.
  tickReputationDrift(draft);
  // ORDER 266 — stationernas lägsta nivå under servicen (inspektion).
  if (draft.day.period === 'lunch' || draft.day.period === 'dinner') trackHygiene(draft);

  // ORDER 049 §2.1 knowledge-ceiling drift — recomputes reputation
  // ceiling from episteme enablers and pulls the live reading toward
  // it. Runs every period so morning study visibly lifts the ceiling
  // before the doors open.
  tickReputationCeilingDrift(draft);

  // ORDER 115 rev 2 — uteplats auto-unlock. Foodtruck-tillväxt inom
  // verksamhetsklassen: när aktiv tröskel (default HAPPY_TOTAL ≥ 40)
  // nås en enda gång sätts policies.hasUteplats = true permanent.
  // Skrivs på draft i place — nästa tick ser flaggan som satt och
  // shouldUnlockUteplats returnerar false (no-op) tills state
  // återställs. Log-event så spelaren ser händelsen i strömmen.
  if (shouldUnlockUteplats(draft)) {
    draft.policies = { ...draft.policies, hasUteplats: true };
    draft.events = [
      ...draft.events,
      { at: draft.simTime, kind: 'scenario', text: strings.simEvent.terrace }
    ];
  }

  // ORDER 043 Addendum A service event stream — ambient rolls +
  // pending-outcome emission. Also runs after tickGuests so `loadOf`
  // reads the current active-guest count for the strain multiplier,
  // and after reputation drift so a large queue that just triggered
  // rep drift also feeds this tick's ambient probability.
  tickEventStream(draft, rng);

  // ORDER 045 opening-window end. When the 10-s opening panel expires
  // the day rolls into prep — no visible state change other than the
  // opening panel closing; arrivals + scenarios are still gated by
  // doorsOpenAt (see arrivalProbability + the scheduled-scenario
  // check below).
  if (
    draft.day.openingEndsAt !== null &&
    draft.simTime >= draft.day.openingEndsAt
  ) {
    draft.day = { ...draft.day, openingEndsAt: null };
  }

  // ORDER 043 Addendum A prep-window end. Runs after tickEventStream
  // so this tick's prep events are already counted. If prep just
  // ended AND the team fumbled enough during it, schedule a
  // carryover bottleneck ~13 min into service — the mise en place
  // sin coming home to roost.
  //
  // ORDER 045 — doors open at prep-end. The guests who were waiting
  // outside during the opening + prep window spawn now, as arrivals.
  // They start at their arrival slots (the "waiting outside"
  // vocabulary) and the room's normal state machine takes them from
  // there.
  if (
    draft.day.doorsOpenAt !== null &&
    draft.simTime >= draft.day.doorsOpenAt
  ) {
    if (draft.day.prepIgnoranceCount >= PREP_CARRYOVER_THRESHOLD) {
      draft.pendingOutcomes = [
        ...draft.pendingOutcomes,
        {
          dueAt: draft.simTime + PREP_CARRYOVER_OFFSET_SEC,
          text: getLanguage() === 'sv' ? SERVICE_REPORT_PREP_CARRYOVER_SV : SERVICE_REPORT_PREP_CARRYOVER,
          sustainability: 'social',
          scenarioId: 'prep-carryover',
          flavor: 'prep-carryover'
        }
      ];
    }
    // Doors-open guest spawn — fires exactly once per service via
    // the doorsOpenedThisService flag.
    if (!draft.day.doorsOpenedThisService && draft.day.waitingAtOpening > 0) {
      const walkAwayCeil = walkAwayProbability(draft);
      // ORDER 265 — de som väntar vid dörren räknas också mot marknadens tak.
      const waitingAllowed = Math.max(0, Math.min(draft.day.waitingAtOpening, dailyGuestCap(draft) - poolArrivals(draft.day)));
      draft.day = { ...draft.day, arrivalsToday: (draft.day.arrivalsToday ?? 0) + waitingAllowed, partiesTonight: (draft.day.partiesTonight ?? 0) + waitingAllowed };
      for (let i = 0; i < waitingAllowed; i++) {
        const walkAway = rng.chance(walkAwayCeil);
        draft.guests.push(makeGuest(draft.simTime, false, walkAway));
      }
    }
    // ORDER 078 (M5) — mise en place readiness fixed at doors-open,
    // plus the after-countdown line. Fires exactly once per service
    // via the same doorsOpenedThisService flag; §2 + §4 of the
    // report gate.
    const firstDoorOpen = !draft.day.doorsOpenedThisService;
    if (firstDoorOpen) {
      // ORDER 290 — kvällens insats när dörrarna öppnar, med köksdriften
      // under resten av servicen, och kassan då (överföringens utgångsläge).
      const serviceLeftMin = Math.max(0, draft.day.periodStartAt + SERVICE.simMinutes * 60 - draft.simTime) / 60;
      draft.day = { ...draft.day, stake: eveningStake(draft, costPerMinuteToTick(draft) * serviceLeftMin), stakeShownAt: draft.simTime, cashAtDoorsOpen: draft.cash };
      // ORDER 296 — mise en place efter inköpen: det som inte hanns före
      // öppning sänker readiness och står kvar som eftersläp.
      const readiness = applyMiseAtDoors(draft, computePrepReadinessFromState(draft));
      const weakest = weakestPrepItem(readiness);
      const line = afterCountdownLine(readiness);
      draft.day = { ...draft.day, prepReadiness: readiness };
      // causeTag priority: if the prep was thin, tag 'short_prep'
      // (the door-open line names why); otherwise tag 'doors_open'
      // (the line names the transition itself). Both count as
      // specific under M6 DoD 2.
      const doorTag = weakest && weakest.readiness < 0.4 ? 'short_prep' : 'doors_open';
      draft.eventStream = [
        ...draft.eventStream,
        {
          at: draft.simTime,
          text: line,
          category: 'ambient',
          causeTag: doorTag,
          causeChainId: null,
          sustainability: 'social',
          kind: 'doors_open',
          scenarioId: null
        }
      ];
    }
    draft.day = {
      ...draft.day,
      doorsOpenAt: null,
      doorsOpenedThisService: true
    };
  }

  // ORDER 043 v3 §10 step 5 — agency-offer strain tracking and
  // offer expiry. Runs after tickEventStream so this tick's load
  // reflects the current active guests. The offer itself is UI-
  // driven (ACCEPT_AGENCY / DECLINE_AGENCY); this tick fires the
  // offer and expires it into an implicit decline.
  tickAgencyStrain(draft);

  // ORDER 046 §1 — collapse roll. Runs after agency strain (so the
  // same tick that fires an offer can also fire the collapse; the
  // team asking for help mid-strain is not immune from the roll).
  // Guarded internally to post-opening + post-prep service and to
  // once-per-service; on fire, force-transitions period to evening.
  // Uses a tick-derived RNG so downstream random draws aren't shifted.
  tickCollapseRoll(draft, closeOpenBills);

  // ORDER 047 §2 — morale drift toward mean-satisfaction-derived
  // target. Guarded internally to post-opening + post-prep service
  // with active seated guests; a dead room applies no drift so an
  // empty evening doesn't reset morale to a neutral middle.
  tickMoraleDrift(draft);

  // ORDER 270 — följden av ett fel val pågår till nästa händelse, och
  // kvällens nästa händelse öppnas när dess tid har kommit.
  tickOngoing(draft, tickSeconds);
  // ORDER 296b — DJ:ns sena runda när musiken börjar.
  tickDjRound(draft);
  // ORDER 296 — eftersläpet i förberedelsen arbetas ned.
  tickPrepBacklog(draft, tickSeconds);
  // ORDER 296 — hovmästarens nålar.
  tickPins(draft, tickSeconds);
  // ORDER 319b — de nyfikna vid foodtruckens lucka.
  tickCurious(draft, tickSeconds);
  // ORDER 319c — livet vid vagnen: medhjälparens rundor med marschallerna och borden.
  tickTruck(draft, tickSeconds);
  maybeOpenIncident(draft, tickSeconds);
  maybeChance(draft);

  // ORDER 043 v3 step 5b — scheduled scenario firing.
  //
  // Fires when: service is running (lunch / dinner), there are still
  // fires remaining in the schedule, the head fire time is due, and
  // the previous scenario has settled (or none has ever fired). The
  // last gate means resolve → settle → next-trigger is serialised;
  // scenarios never overlap the response window.
  //
  // hasAutoTriggered is retained for backward compat with tests but
  // no longer gates: the schedule is the authority now.
  const scheduled = draft.day.scenarioTriggerTimes;
  const period = draft.day.period;
  const canFire = period === 'lunch' || period === 'dinner';
  const scenarioIdle =
    draft.scenario.phase === 'idle' || draft.scenario.phase === 'settled';
  if (
    canFire &&
    scenarioIdle &&
    scheduled.length > 0 &&
    draft.simTime >= scheduled[0]
  ) {
    // ORDER 226 (Fas 3) — auto-firen filtrerar till phase='service'
    // så ekonomi/planeringsscenarier (time-pressure) inte längre
    // fyras under service. Manuell TRIGGER_SCENARIO-action är
    // oförändrat ofiltrerad. Om triggerScenario returnerar state
    // oförändrad (null-pick, inget service-phase-scenario matchar
    // ens efter fallback — bör inte ske i Cycle-1 då 2 av 3
    // scenarier är service-phase) konsumerar vi ändå scheme-slot
    // så schemat progresserar; annars vore vi fast på samma tid.
    const nextDraft = triggerScenario(draft, /* auto */ true, 'service');
    // ORDER 226 (Fas 3) — triggerScenario returnerar state med
    // scenario.phase='subject' när något fyrades, annars oförändrad
    // scenario-fas ('idle' eller 'settled' — det som scenarioIdle
    // guardade). scenarioId är olämpligt som marker eftersom det
    // överlever över dygnsrollover (state.scenario nollställs inte
    // vid dagsbyte, se reducer.ts:1489-1494). `phase` speglar
    // faktisk fyrning per tick.
    const scenarioFired = nextDraft.scenario.phase === 'subject';
    if (scenarioFired) {
      nextDraft.day = {
        ...nextDraft.day,
        scenarioTriggerTimes: scheduled.slice(1),
        scenariosFiredThisService: draft.day.scenariosFiredThisService + 1,
        // ORDER 235 — anchor-buffer "efter"-halva: markera senaste
        // scenario-fyra. Anchor-pickern skippar i 3 min efter.
        lastScenarioAt: draft.simTime
      };
      return nextDraft;
    }
    // Ingen scenario att fyra — konsumera slot ändå så framtida ticks
    // inte re-kollar samma slot i evighet. `scenariosFiredThisService`
    // ökar inte (vi fyrade inget), men schedule minskar med en så
    // DevPanel-räknaren `scenarios=fired/planned` visar när schemat
    // har fönster som passerats utan fire. Behåll rngState-progressen
    // från triggerScenarion (theme-draget konsumerade rng).
    return {
      ...nextDraft,
      day: {
        ...nextDraft.day,
        scenarioTriggerTimes: scheduled.slice(1)
      }
    };
  }

  // ORDER 234 — anchor-fråge-picker. Läser deriveActiveAnchors
  // (ORDER 225 pure function) + rate-limits, väljer en fråga att
  // fyra om något ankare matchar. Går inte via scenariokedjan;
  // resultatet skrivs direkt till `draft.scenario.pendingQuestion`
  // och phase = 'question' (samma phase som scenariofrågor så
  // ScenarioOverlay renderar samma).
  //
  // Gated identiskt som scenario-auto-firen: canFire (lunch/dinner)
  // + scenarioIdle + inget pendingQuestion. Om ett scenario är
  // aktivt eller en scenariofråga väntar hoppar pickern över
  // — pågående scenario blockerar (VO 2026-09-21).
  //
  // **VIKTIGT: helper:n läser `draft.scenario.phase` FÄRSKT.** Den
  // lokala `scenarioIdle`-variabeln (rad ~2205) beräknades ovan innan
  // scenariot eventuellt fyrade på samma tick; om vi använde den
  // skulle pickern kunna skriva 'question' ovanpå ett just-fyrat
  // scenarios 'subject' och bryta scenariotrigger-testerna.
  // getAnchorPickerStatus tar draft direkt så phase är alltid färskt.
  // **ORDER 235 — asymmetrisk buffer (VO 2026-09-21).** Scenarier har
  // företräde. Anchor-pickern får inte fyra:
  //   * inom 3 min FÖRE nästa schemalagda scenario, ELLER
  //   * inom 3 min EFTER senaste scenario-auto-fire.
  // Scenariots auto-fire gate:as INTE av anchor-frågor (auto-fire-
  // blocket ovan hoppar över hela om phase != idle så scenariots
  // slot konsumeras inte när en anchor-fråga är öppen). Om
  // scenariot väntar på att anchor-frågan ACK:as fyras det direkt
  // efter — sloten konsumeras aldrig utan att fyras.
  // ORDER 237 — buffer sänkt från 180 till 90 sek per VO 2026-09-21
  // efter ORDER 235-mätpasset (1 anchor-fråga per 15-min dinner var
  // för lågt; 3-min-bufferten var för bred). 90s = scenariot får
  // 3 min "eget utrymme" (90s före + 90s efter) medan anchor-frågor
  // får plats både före och mellan scenarier även när dessa ligger
  // 3 min isär.
  // ORDER 248 (uppföljning ORDER 246) — reducer:s gate är nu ETT anrop
  // till `getAnchorPickerStatus(draft)` istället för en lokal upprepning
  // av samma villkor. Helper:n definierar regeln; reducer:n verkställer
  // den. Om regeln ändras behövs bara en ändring, inte två synkade.
  //
  // Helper:n täcker alla gate-villkor (anchorEnabled, canFire,
  // scenario-idle, !nextScenarioSoon, !inScenarioAftermath,
  // pendingQuestion, max, min-gap). Reducer behöver bara aktiva-
  // anchors-villkoret ovanpå (det är candidate-existens, inte del av
  // rate-limit-regeln).
  if (getAnchorPickerStatus(draft).open) {
    const activeAnchors = deriveActiveAnchors(draft);
    if (activeAnchors.length > 0) {
      // ORDER 238 — egen rng-ström för pickern, härledd ur seed + tick.
      // Följer samma mönster som `senderRng` (reducer.ts:2521) men med
      // multiplikatorer bytta ordning så streams inte kolliderar vid
      // samma (seed, tick). Sim-rng (`state.rngState`) rörs INTE av
      // pickern — inte vid null-pick (ORDER 237) och inte vid faktisk
      // fyra (ORDER 238). Anchor-frågor kan därmed inte ändra
      // simuleringens utfall (ambient events, arrivals, service-rytm).
      const anchorPickerSeed =
        ((draft.tick + 1) * 2246822519) ^ (draft.seed * 2654435761);
      const anchorPickerRng = createRng(anchorPickerSeed >>> 0);
      const picked = pickAnchorQuestion(draft, activeAnchors, anchorPickerRng);
      if (picked !== null) {
        draft.scenario = {
          ...draft.scenario,
          phase: 'question',
          pendingQuestion: picked
        };
      }
    }
  }

  // Transition scenario from 'resolving' → 'settled' after the
  // consequence window; surface the mentor comment as an event and on
  // the scenario record so MentorComment can render it in-world.
  if (
    draft.scenario.phase === 'resolving' &&
    draft.scenario.choiceAt !== null &&
    draft.simTime - draft.scenario.choiceAt >= SCENARIO_SETTLE_AFTER
  ) {
    const comment = mentorCommentFor(
      draft.scenario.scenarioId,
      draft.scenario.choice
    );
    draft.scenario = {
      ...draft.scenario,
      phase: 'settled',
      mentorComment: comment,
      mentorCommentAt: draft.simTime
    };
    draft.events = [
      ...draft.events,
      { at: draft.simTime, kind: 'scenario', text: strings.simEvent.mentor(comment) }
    ];
  }

  // ORDER 287a — gäster som kom senare i ticken (dörrarna, raketerna).
  assignGuestTypes(draft);
  draft.rngState = rng.state;
  // ORDER 043 v3 step 1 — auto-transition day periods based on
  // elapsed sim-time in a running service. Runs last so scenario /
  // sustainability side-effects for the tick have already landed.
  return tickDayTransitions(draft);
}

function costPerMinuteToTick(state: SimulationState): number {
  // ORDER 258 (VO 2026-09-22 beslut §B alt A): flat ingredient-post
  // (4|7|12 SEK/min per ingredientTier) BORTTAGEN. Ingredient bokförs nu
  // per serverad rätt (menyns frozen `ingredientCostSek`, 16-113 SEK
  // för kvarterskrogen) vid guest-paying-transitionen. `base` (9 ×
  // staffCount) + `wastePenalty` kvar som "kitchen operating overhead"
  // — INTE mat, utan personal-driven-tid + spillspenalti. Mätning
  // efter fix visar om denna post underskattar total; VO kalibrerar
  // separat om behövs.
  // ORDER 268 — utan verksamhet finns inget kök och ingen personal.
  if (state.economy.businessClass === null && !state.introduction) return 0;
  // ORDER 291/292 — köksdriften är en kostnad under servicen (insatsen räknar
  // den så). Utanför servicen rullar kassan inte (provspel av 316b4c3).
  if (state.day.period !== 'lunch' && state.day.period !== 'dinner') return 0;
  const base = 9 * state.policies.staffCount;
  const wastePenalty = state.waste * 0.4;
  return base + wastePenalty;
}

// ORDER 072 → M1 defence — validate patch enum fields before merging.
// Test harnesses can (and did — the M1 verification test hit this in
// its first run) accidentally pass a legal-looking-but-unrecognised
// value like `pricing: 'mellan'` instead of `'medel'`, and the whole
// cost / revenue chain silently NaN-poisons via
// `REVENUE_BASE[undefined] × INGREDIENT_MULT[…] = NaN`. Guard here
// so invalid patches throw at dispatch time.
const VALID_PRICING: readonly string[] = ['låg', 'medel', 'hög'];
const VALID_INGREDIENT: readonly string[] = ['grund', 'utvald', 'premium'];
const VALID_TRAINING: readonly number[] = [1, 2, 3];

function applyPolicyPatch(state: SimulationState, patch: Partial<Policies>): SimulationState {
  if (patch.pricing !== undefined && !VALID_PRICING.includes(patch.pricing)) {
    throw new Error(`SET_POLICY invalid pricing="${patch.pricing}"; expected one of ${VALID_PRICING.join(' | ')}`);
  }
  if (patch.ingredientTier !== undefined && !VALID_INGREDIENT.includes(patch.ingredientTier)) {
    throw new Error(`SET_POLICY invalid ingredientTier="${patch.ingredientTier}"; expected one of ${VALID_INGREDIENT.join(' | ')}`);
  }
  if (patch.trainingLevel !== undefined && !VALID_TRAINING.includes(patch.trainingLevel)) {
    throw new Error(`SET_POLICY invalid trainingLevel="${patch.trainingLevel}"; expected one of ${VALID_TRAINING.join(' | ')}`);
  }
  const policies = { ...state.policies, ...patch };
  const needsStaffRebuild = patch.staffCount && patch.staffCount !== state.policies.staffCount;
  const nextStaff = needsStaffRebuild ? makeStaff(policies.staffCount) : state.staff;
  const event = {
    at: state.simTime,
    kind: 'policy' as const,
    text: describePolicyPatch(patch)
  };
  // ORDER 047 §6 — if the change lands during morning, remember it
  // as an observer-voice sentence so tonight's stream can name it and
  // the evening account can reference it. Actual policy changes only;
  // no-op patches (setting the same value) are filtered.
  const changeLine =
    state.day.period === 'morning'
      ? observerVoiceForPolicyChange(state.policies, patch)
      : null;
  const morningPolicyChanges = changeLine
    ? [...state.day.morningPolicyChanges, changeLine]
    : state.day.morningPolicyChanges;
  return {
    ...state,
    policies,
    staff: nextStaff,
    events: [...state.events, event],
    day: { ...state.day, morningPolicyChanges }
  };
}

// ORDER 047 §6 — synthesise a one-line observer-voice sentence for a
// meaningful policy change. Returns null when the change is a no-op
// (setting the same value) or when the patch doesn't include a field
// the player recognises as an investment axis.
function observerVoiceForPolicyChange(
  before: Policies,
  patch: Partial<Policies>
): string | null {
  const lines: string[] = [];
  const V = strings.policyVoice;
  if (patch.trainingLevel !== undefined && patch.trainingLevel !== before.trainingLevel) {
    lines.push(patch.trainingLevel > before.trainingLevel ? V.trainingUp : V.trainingDown);
  }
  if (patch.pricing && patch.pricing !== before.pricing) {
    lines.push(patch.pricing === 'låg' ? V.pricesLow : patch.pricing === 'hög' ? V.pricesHigh : V.pricesMid);
  }
  if (patch.ingredientTier && patch.ingredientTier !== before.ingredientTier) {
    lines.push(patch.ingredientTier === 'grund' ? V.supplyBasic : patch.ingredientTier === 'premium' ? V.supplyPremium : V.supplySelected);
  }
  if (lines.length === 0) return null;
  return lines.join(', ') + '.';
}

function describePolicyPatch(patch: Partial<Policies>): string {
  const parts: string[] = [];
  if (patch.staffCount !== undefined) parts.push(`staff ${patch.staffCount}`);
  if (patch.trainingLevel !== undefined) parts.push(`training ${patch.trainingLevel}`);
  if (patch.service) parts.push(`concept ${patch.service}`);
  if (patch.pricing) parts.push(`price ${patch.pricing}`);
  if (patch.capacity !== undefined) parts.push(`seats ${patch.capacity}`);
  if (patch.ingredientTier) parts.push(`purchasing ${patch.ingredientTier}`);
  if (patch.welcomeDrink !== undefined)
    parts.push(`welcome drink ${patch.welcomeDrink ? 'on' : 'off'}`);
  if (patch.localSourcing !== undefined)
    parts.push(`local suppliers ${patch.localSourcing ? 'on' : 'off'}`);
  return strings.policyVoice.changed(parts.join(', '));
}

function triggerScenario(
  state: SimulationState,
  auto: boolean,
  phaseFilter?: 'service' | 'morning' | 'evening'
): SimulationState {
  // Enters phase 'subject' — the party is at the door, awaiting the
  // player's difficulty wager (§4.3) and response (§4.2). `auto` is
  // unused now; both manual and auto triggers set hasAutoTriggered
  // to true so the auto-check in advanceTick can't re-fire and reset
  // an in-progress scenario back to `subject`.
  void auto;
  // ORDER 043 v3 §7 chain — draw the theme *before* the player sees
  // the scenario. Weakness-weighted with damping (see themeSelection.ts).
  // Consumes rng state so the same seed + same open sequence yields
  // the same chain.
  const rng = createRng(state.rngState);
  // ORDER 047 §5 — pass streamThemeCounts so the theme draw is biased
  // (not forced) toward what the ambient stream has been reporting on
  // during this service. Reset at OPEN_SERVICE (in openService).
  const drawnTheme = drawNextTheme(state, rng, state.streamThemeCounts);
  // ORDER 047 §4 — dedup within service, avoid the previous service's
  // opener. pickScenarioSpecFiltered falls back to the preferred spec
  // if the pool exhausts (density > pool size), so the wager loop
  // never stalls.
  //
  // ORDER 226 (Fas 3) — auto-firen skickar phaseFilter='service' så
  // ekonomi/planeringsscenarier (time-pressure, phase='morning') inte
  // fyras under service. Manuell dispatch (action-baserad) skickar
  // ingen filter → oförändrat beteende för tester och playtest-'5'.
  // Returnerar null om phase-filtret uttömmer poolen; state lämnas då
  // oförändrad så anroparen kan konsumera scheme-slot utan att fyra.
  const scenarioSpec = phaseFilter
    ? pickScenarioSpecFiltered(
        drawnTheme,
        state.firedScenarioIds,
        state.lastServiceOpenerId,
        phaseFilter
      )
    : pickScenarioSpecFiltered(
        drawnTheme,
        state.firedScenarioIds,
        state.lastServiceOpenerId
      );
  if (scenarioSpec === null) {
    // ORDER 226 — inget scenario matchade phaseFilter. Låt state stå
    // stilla; anroparen (advanceTick) hanterar scheme-slot-konsumtionen.
    // rng-state har konsumerat theme-draget — det är avsiktligt så att
    // efterföljande auto-triggers får en ny theme-siffra i stället för
    // att fastna på samma draget-och-avvisade tema.
    return { ...state, rngState: rng.state };
  }
  // ORDER 048 §4 — pick the sender at trigger time. Uses a DERIVED
  // rng (hashed from state.seed × state.tick × scenario spec id) so
  // downstream arrival randomness is not shifted — the queue-monotonicity
  // regression in day.test.ts is sensitive to a single extra rng draw.
  // Deterministic per (seed, tick, spec).
  const senderSeed =
    ((state.tick + 1) * 2654435761) ^ (state.seed * 2246822519);
  const specIdHash = scenarioSpec.id
    .split('')
    .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 0);
  const senderRng = createRng((senderSeed ^ specIdHash) >>> 0);
  const sender = pickScenarioSender(scenarioSpec, state.team, senderRng);
  const scenario = {
    ...state.scenario,
    hasAutoTriggered: true,
    active: true,
    phase: 'subject' as const,
    difficulty: null as null,
    awaitingChoice: false,
    choice: null as null,
    choiceAt: null as null,
    spawnedRemaining: 0,
    nextSpawnAt: 0,
    visibleGuestIds: [],
    drawnTheme,
    scenarioId: scenarioSpec.id,
    senderRole: sender ? sender.role : null,
    senderMemberId: sender ? sender.memberId : null,
    // ORDER 237 fix: null:a ev. orphan anchor-fråga när nytt scenario
    // stampar över. Utan detta överlever pendingQuestion (från anchor-
    // pickern) in i scenario-'subject'-fasen, och när harnessen/
    // spelaren ANSWER:ar hamnar den i answerAnchorQuestion-vägen
    // istället för scenariopathen — scenariots outcome-events skapas
    // aldrig och cause-chains bryts (m6.test.ts:75 fångade detta med
    // 90s-buffer och anchor-fyra före TRIGGER_SCENARIO t=500).
    pendingQuestion: null,
    mentorComment: null,
    mentorCommentAt: null
  };
  // First scenario of the service becomes next service's opener-to-avoid.
  const isFirstOfService = state.firedScenarioIds.length === 0;
  return {
    ...state,
    scenario,
    rngState: rng.state,
    firedScenarioIds: [...state.firedScenarioIds, scenarioSpec.id],
    lastServiceOpenerId: isFirstOfService
      ? scenarioSpec.id
      : state.lastServiceOpenerId,
    events: [
      ...state.events,
      {
        at: state.simTime,
        kind: 'scenario' as const,
        // ORDER 048 §4 — subject-body prefixed with the sender's role
        // ("Värden: ..."). Non-auto (dev-triggered) replays keep the
        // debug marker so it reads distinctly from a real fire.
        text: auto
          ? sender
            ? `${SENDER_PREFIX[sender.role]}: ${scenarioSpec.subjectBody}`
            : scenarioSpec.subjectBody
          : 'The scenario is replayed (developer mode)'
      }
    ]
  };
}

// ORDER 048 §5 (2026-08-10 amendment) — the previous two-step
// advance (subject → difficulty → situation) was collapsed when the
// confidence question was retired. Now the CTA on the subject card
// takes the scenario straight to situation. awaitingChoice flips to
// true so the arrivals suspension takes effect while the player
// decides.
function advanceToSituation(state: SimulationState): SimulationState {
  if (state.scenario.phase !== 'subject') return state;
  return {
    ...state,
    scenario: {
      ...state.scenario,
      phase: 'situation',
      awaitingChoice: true
    }
  };
}

function resolveScenario(
  state: SimulationState,
  choice: ScenarioChoice
): SimulationState {
  const scenario = { ...state.scenario };
  scenario.awaitingChoice = false;
  // ORDER 048 §5 — phase decided AFTER we look up the choiceSpec
  // below. If a professionalQuestion is attached, the flow inserts
  // a 'question' phase between 'resolving' and 'settled'.
  scenario.phase = 'resolving';
  scenario.choice = choice;
  scenario.choiceAt = state.simTime;

  // Look up the scenario spec chosen at trigger. Falls back to
  // walk-in-of-five if for some legacy reason scenarioId wasn't
  // set — cycle-1 tests pre-dating the spec pattern rely on this.
  const spec = scenario.scenarioId
    ? scenarioById(scenario.scenarioId)
    : scenarioById('walk-in-of-five');
  const choiceSpec = spec?.choices[choice] ?? null;

  // Spawn effects from spec (party arriving, refusal partial-approach
  // etc). Zero-spawn scenarios (time-pressure, moral-dilemma) leave
  // the room's puck layer untouched.
  scenario.spawnedRemaining = choiceSpec?.spawnedRemaining ?? 0;
  scenario.nextSpawnAt = state.simTime + (choiceSpec?.nextSpawnAtOffset ?? 0);

  // Walk-in-of-five's B flips welcomeDrink on (adds staff task /
  // satisfaction lift). Kept inline as it's a scenario-specific
  // policy nudge — a future order could generalise via a
  // policyPatch field on ScenarioChoiceSpec.
  let policies = state.policies;
  if (spec?.id === 'walk-in-of-five' && choice === 'B') {
    policies = { ...policies, welcomeDrink: true };
  }

  // Reputation nudge for walk-in-of-five's C (refusal in front of
  // the entrance registers publicly). Other scenarios' refusals
  // don't have this specific rep hit — their consequence flows
  // through the capital delta + wager loop instead.
  let reputation = state.reputation;
  if (spec?.id === 'walk-in-of-five' && choice === 'C') {
    reputation = clampReputation(reputation - 0.03);
  }

  // ORDER 048 §6 — meter-threshold amplifier. Hoisted above the
  // capital-write block so the outcome-scheduling block (below) can
  // also read amplifierFires + amp.extraOutcome. Reads as "you took
  // this shortcut when the capital could least afford it."
  const amp = choiceSpec?.belowThreshold;
  // ORDER 050 §3 (2026-08-10) — belowThreshold reads through the
  // axis-agnostic capitalReadingFor helper so an amplifier tied to
  // economic looks at the derived [0,1] view over state.cash.
  const amplifierFires =
    !!amp && capitalReadingFor(state, amp.capital) < amp.min;
  const rawThemeMult = amplifierFires ? amp!.amplifyThemeDelta : 1;
  const rawSecondaryMult = amplifierFires ? amp!.amplifySecondary : 1;
  // ORDER 049 §2.1: phronesis softens only the amplifier EXCESS
  // (the multiplier over the nominal ×1). "Att döma rätt räddar dig
  // när det brister" — the nominal consequence of the choice stands,
  // but the pressed-below-threshold penalty is what wisdom mitigates.
  const soften = amplifierFires ? phronesisSofteningGeneral(state) : 1;
  const themeMult = 1 + (rawThemeMult - 1) * soften;
  const secondaryMult = 1 + (rawSecondaryMult - 1) * soften;

  // ORDER 043 v3 §7 chain — capital movement on the drawn theme +
  // wager payout. capitalSign now comes from the spec so scenarios
  // can weight A/B/C differently (a moral-dilemma A might read as
  // -1 while walk-in-of-five A reads as +1).
  let capitals = state.capitals;
  let themeHistory = state.capitals.themeHistory;
  // Themed delta accumulator in SEK — applied via applyCashDelta on
  // the returned draft below when the drawn theme is 'economic'.
  let themedCashDelta = 0;
  const drawn = scenario.drawnTheme;
  if (drawn) {
    const capitalSign = choiceSpec?.capitalSign ?? CHOICE_CAPITAL_SIGN[choice];
    const nextValues = { ...state.capitals.values };
    if (drawn === 'economic') {
      // ORDER 050 §3 (2026-08-10) — economic-themed scenarios move
      // the till in SEK, not a [0,1] scalar. Signed by capitalSign
      // and scaled by the phronesis-softened themeMult.
      // ORDER 268 — en enhet av klassens veckointäkt (balance.ts SCENARIO_CASH).
      themedCashDelta += scenarioUnitSek(state) * capitalSign * themeMult;
    } else {
      const themedDelta = SCENARIO_CAPITAL_DELTA * capitalSign;
      nextValues[drawn] = clampCapital(nextValues[drawn] + themedDelta * themeMult);
    }
    // ORDER 048 §3 — apply secondary sustainability writes to social/
    // ecological (economic writes moved to cashWrites under ORDER 050
    // §3, 2026-08-10). Fired AFTER the themed delta so a scenario
    // whose theme AND secondary both touch the same capital compose
    // in the right order.
    if (choiceSpec?.secondaryWrites) {
      for (const w of choiceSpec.secondaryWrites) {
        nextValues[w.capital] = clampCapital(nextValues[w.capital] + w.delta * secondaryMult);
      }
    }
    // ORDER 050 §3 — cash writes for two-way trades that touch money.
    // Amplifier (secondaryMult) applies to the excess above ×1 same
    // shape as the [0,1] axes so pressed scenarios feel expensive on
    // the till too.
    // ORDER 268 — valets kassa i enheter (balance.ts SCENARIO_CASH.choiceUnits).
    themedCashDelta += scenarioUnitSek(state) * scenarioChoiceUnits(scenario.scenarioId, choice) * secondaryMult;
    themeHistory = [...themeHistory, drawn].slice(-THEME_HISTORY_LIMIT);
    capitals = {
      ...state.capitals,
      values: nextValues,
      themeHistory
    };
  }

  // ORDER 043 v3 §10 step 5 hand-authored register writes per
  // response. Enabler-history evidence is the primary unit of the
  // portfolio (§8); it's what a future scenario will draw from,
  // never a numeric readout. Amounts clamped by the enabler write
  // logic below (mirrors recordEnablerEvent behaviour).
  let enablers = state.enablers;
  if (choiceSpec) {
    enablers = { ...enablers };
    for (const w of choiceSpec.registerWrites) {
      const amount = Math.max(0, Math.min(1, w.amount));
      if (amount === 0) continue;
      const previous = enablers[w.enabler];
      enablers[w.enabler] = {
        ...previous,
        [w.register]: previous[w.register] + amount,
        history: [
          ...previous.history,
          {
            at: state.simTime,
            register: w.register,
            amount,
            scenarioId: spec?.id ?? null
          }
        ]
      };
    }
  }

  // ORDER 048 §2.2 — immediate plain-voice outcome fired ~0.5 s
  // after the player answers. The connection between choice and
  // effect must be visible; the plain sentence names the specific
  // consequence in the room. Observer-voice `outcomes[]` array is
  // no longer scheduled during service (§2.3 relocation).
  const outcomeTheme = drawn ?? spec?.sustainability ?? 'social';
  const newOutcomes: typeof state.pendingOutcomes = [];
  if (choiceSpec?.immediateOutcome) {
    newOutcomes.push({
      dueAt: state.simTime + 0.5,
      text: choiceSpec.immediateOutcome,
      sustainability: outcomeTheme,
      scenarioId: spec?.id ?? 'unknown'
    });
  }
  // ORDER 048 §6 — when the amplifier fires and the spec provided an
  // extraOutcome line, append it at t+12 s. Amplifier lines are still
  // observer voice by design — they read as the proprietor noticing
  // "this particular choice bit harder than usual", which is
  // reflective, not a report. Marginal exception to §2's relocation.
  if (amplifierFires && amp?.extraOutcome) {
    newOutcomes.push({
      dueAt: state.simTime + 12,
      text: amp.extraOutcome,
      sustainability: outcomeTheme,
      scenarioId: spec?.id ?? 'unknown'
    });
  }

  // ORDER 047 §2 — scenario answer moves morale. A/B (engage) lifts;
  // C on a demanding scenario (refuse in a way that costs) drops.
  // capitalSign carries the intent: +1 = engage, −0.5 = refuse. A
  // future scenario spec can override via a per-choice moraleDelta.
  const capitalSign = choiceSpec?.capitalSign ?? 0;
  const moraleDelta =
    capitalSign > 0
      ? MORALE_SCENARIO_ENGAGE_BUMP
      : capitalSign < 0
        ? -MORALE_SCENARIO_REFUSE_HIT
        : 0;

  // ORDER 048 §5 — if the choice attached a professionalQuestion,
  // switch phase to 'question' and stash a PendingQuestion for the
  // overlay to render. The scenario's normal outcome pending events
  // still schedule; the mentor comment (via SCENARIO_SETTLE_AFTER)
  // still fires. The question is a beat on top, not a replacement.
  //
  // ORDER 049 §7 step 3 (2026-08-10) — the choice may carry either a
  // hand-authored ProfessionalQuestion or a BankQuestionRef. Bank
  // refs resolve here via pickBankQuestion; the deterministic index
  // is state.seed × state.tick × choice so replays of the same fire
  // pull the same bank entry.
  const pqSpec = choiceSpec?.professionalQuestion ?? null;
  if (pqSpec && spec) {
    if ('fromBank' in pqSpec) {
      const senderFilter = pqSpec.fromBank.senderRole;
      // Bank pool restricted to non-lärling senders. If the spec
      // requested lärling (rare/none in cycle 1) the pool falls back
      // to any sender — see pickBankQuestion's filter behaviour.
      const bankSender: BankSender | null =
        senderFilter && senderFilter !== 'lärling'
          ? (senderFilter as BankSender)
          : null;
      const idx =
        (state.seed | 0) ^
        (state.tick | 0) ^
        (choice.charCodeAt(0) | 0) ^
        (spec.id.length | 0);
      const bankQ = pickBankQuestion(pqSpec.fromBank.register, bankSender, idx);
      if (bankQ) {
        scenario.phase = 'question';
        scenario.pendingQuestion = {
          body: bankQ.question,
          options: bankQ.options.map((o) => ({
            label: o.label,
            // Phronesis options lack `correct` (see BankOption docs);
            // scenario slots only draw episteme/techne so this fallback
            // is defensive — if a phronesis pick slipped through, the
            // player would find all options counted as wrong.
            correct: o.correct ?? false
          })),
          senderRole: bankQ.sender,
          scenarioId: spec.id,
          choice,
          sourceBankId: bankQ.id,
          sourceArticleTitle: bankQ.articleTitle,
          sourceArticleUrl: bankQ.articleUrl,
          sourceCitation: bankQ.citation
        };
      }
    } else {
      scenario.phase = 'question';
      scenario.pendingQuestion = {
        body: pqSpec.body,
        options: pqSpec.options.map((o) => ({
          label: o.label,
          correct: o.correct,
          consequenceLine: o.consequenceLine
        })),
        senderRole: pqSpec.senderRole ?? scenario.senderRole,
        scenarioId: spec.id,
        choice
      };
    }
  }

  const nextState: SimulationState = {
    ...state,
    scenario,
    policies,
    reputation,
    capitals,
    enablers,
    pendingOutcomes: [...state.pendingOutcomes, ...newOutcomes],
    events: [
      ...state.events,
      {
        at: state.simTime,
        kind: 'scenario' as const,
        text: strings.simEvent.scenarioChose(String(choice))
      }
    ]
  };
  // ORDER 050 §3 (2026-08-10) — apply the accumulated economic
  // scenario movement to the till. Positive = revenue-shaped (five
  // extra covers), negative = cost-shaped (the wine that broke).
  // §7 step 3 — one ledger line per scenario resolution so the book
  // names what shifted and by how much. The cause reads as English
  // prose the player recognises rather than a code identifier.
  // ORDER 269 — med medaljer i Kalastorget ger det bästa svaret mer.
  if (themedCashDelta > 0 && choice === bestChoice(scenario.scenarioId)) themedCashDelta *= bestAnswerFactor(state);
  // ORDER 268 — veckans scenariokassa hålls inom ±20 % av klassens
  // normala veckointäkt (Vision Owner 2026-09-26).
  themedCashDelta = clampScenarioCash(state, themedCashDelta);
  if (themedCashDelta !== 0) {
    nextState.economy = { ...nextState.economy, weekScenarioCashSek: (nextState.economy.weekScenarioCashSek ?? 0) + themedCashDelta };
    applyCashDelta(nextState, themedCashDelta);
    postLedger(nextState, {
      category: 'scenario',
      amount: themedCashDelta,
      cause: scenarioLedgerCause(spec?.id, choice),
      ...(spec?.id ? { causeId: spec.id } : {})
    });
  }
  bumpMorale(nextState, moraleDelta);
  // ORDER 076 (M6) — record the drawn capital on the day so the
  // evening account paragraph can pick a capital-flavoured variant.
  // Last-scenario-wins if multiple resolve in one day; that's the
  // right reading (the last theme is the one still in the room's
  // head at close).
  if (drawn) {
    nextState.day = { ...nextState.day, drawnCapital: drawn, lastScenarioChoice: choice };
  } else {
    nextState.day = { ...nextState.day, lastScenarioChoice: choice };
  }
  return nextState;
}

// ORDER 048 §5 — answer to the current professional question. Right
// answer: enabler write (+ optional correctLine at t+4 s). Wrong
// answer: per-option consequenceLine at t+4 s, plus a decay to the
// same enabler tally the correct answer would have paid (ORDER 049
// §2.1, 2026-08-09: knowledge that failed is the knowledge that
// regresses; capital falls indirectly via the ceiling chain).
// ORDER 234 — kredit-storleken vid rätt svar på en anchor-fråga.
// Läst från `scenarios.ts:317` (walk-in-of-five choice C):
// `correctEnablerWrite: { enabler: 'cultural', register: 'episteme',
// amount: 0.05 }`. Samma storlek gäller alla bank-fråge-bärande
// scenariovalen (scenarios.ts:413, :555). VO 2026-09-21 villkor 1:
// "kredit per rätt svar ska ha samma storlek som ett rätt svar på en
// bankfråga i scenario ger i dag". Bank-vägen skriver till `enablers`;
// anchor-vägen skriver till `knowledgeCredits` via ACCUMULATE_KNOWLEDGE.
// Numeriska storleken hålls identisk mellan lagerena.
const ANCHOR_CORRECT_CREDIT = 0.05;

function answerAnchorQuestion(
  state: SimulationState,
  pq: PendingQuestion,
  index: number
): SimulationState {
  const opt = pq.options[index];
  if (!opt) return state;

  // ORDER 234 — anchor-frågan RÖR INTE scenario-fält (VO villkor 2):
  //   * state.day.scenariosFiredThisService — orört
  //   * state.day.lastScenarioChoice — orört
  //   * state.day.revenueAtServiceStart/cost/rep/kc — orört
  // Bara state.scenario.pendingQuestion + phase uppdateras.

  // Vid rätt svar: dispatcha ACCUMULATE_KNOWLEDGE med 0.05-krediten på
  // frågans axis + optional track (från q.spar). Går via reducern så
  // knowledgeTracks-invariant och capitals-effekter hanteras enhetligt.
  let next = state;
  if (opt.correct && pq.axis !== undefined) {
    next = reducer(next, {
      type: 'ACCUMULATE_KNOWLEDGE',
      axis: pq.axis,
      amount: ANCHOR_CORRECT_CREDIT,
      ...(pq.track !== undefined ? { track: pq.track } : {})
    });
  }

  // Rate-limit-räknarna uppdateras nu vid ANSWER (inte vid pick), så
  // en obesvarad fråga (om spelaren stänger fliken innan svar) inte
  // förbrukar en slot permanent. `firedAnchorQuestionIdsToday` markerar
  // frågan så samma fråga inte upprepas samma dag.
  const questionId = pq.sourceBankId; // ORDER 234 lagrar q.id här
  const prevFiredIds = next.day.firedAnchorQuestionIdsToday ?? [];
  const firedIds = questionId ? [...prevFiredIds, questionId] : prevFiredIds;
  const prevFiredCount = next.day.anchorQuestionsFiredThisService ?? 0;

  return {
    ...next,
    day: {
      ...next.day,
      anchorQuestionsFiredThisService: prevFiredCount + 1,
      lastAnchorQuestionAt: next.simTime,
      firedAnchorQuestionIdsToday: firedIds
    },
    scenario: {
      ...next.scenario,
      phase: 'question-explanation',
      pendingQuestion: {
        ...pq,
        lastAnswerIndex: index,
        lastAnswerCorrect: opt.correct
      }
    }
  };
}

function ackQuestionExplanation(state: SimulationState): SimulationState {
  // ORDER 234 — stänger explanation-modalen efter anchor-fråga.
  // Anchor-frågor är inte scenariofasen, så vi går tillbaka till 'idle'
  // (inte 'settled') och rensar pendingQuestion. Scenariofrågor följer
  // fortsatt sin ordinära resolving → settled-väg och passerar inte
  // hit — kontroll via `pq.anchorId`-guard.
  if (state.scenario.phase !== 'question-explanation') return state;
  const pq = state.scenario.pendingQuestion;
  if (!pq || pq.anchorId === undefined) return state;
  return {
    ...state,
    scenario: {
      ...state.scenario,
      phase: 'idle',
      pendingQuestion: null
    }
  };
}

function answerProfessionalQuestion(
  state: SimulationState,
  index: number
): SimulationState {
  const pq = state.scenario.pendingQuestion;
  if (state.scenario.phase !== 'question' || !pq) return state;
  const opt = pq.options[index];
  if (!opt) return state;

  // ORDER 234 — anchor-fråga vs scenariofråga-diskriminator.
  // ORDER 236 fix: kolla `pq.axis !== undefined` istället för
  // `pq.anchorId !== undefined`. Alla anchor-frågor (från
  // `toPendingQuestion` i `anchorQuestionPicker.ts`) sätter `axis`;
  // scenariofrågor gör inte det. Detta täcker även frågor med
  // `phase='morning'/'evening'` eller `phase='service' utan anchorId`
  // (guest_complaint-väntande) — de skulle annars falla ner i
  // scenariopathen och returnera state oförändrad (bekräftat via
  // ORDER 236:s alla-40-tester).
  if (pq.axis !== undefined) {
    return answerAnchorQuestion(state, pq, index);
  }

  // Scenariofrågor har alltid scenarioId + choice satt (ORDER 048 §5).
  if (pq.scenarioId === undefined || pq.choice === undefined) return state;
  const spec = scenarioById(pq.scenarioId);
  const questionSpec = spec?.choices[pq.choice]?.professionalQuestion ?? null;
  // ORDER 049 §7 step 3 (2026-08-10) — hand-authored questions carry
  // a correctLine on the spec; bank picks do not (the citation stream
  // line does the equivalent work). Detect by shape.
  const authoredCorrectLine =
    questionSpec && !('fromBank' in questionSpec)
      ? questionSpec.correctLine
      : undefined;
  const enablerWrite = questionSpec?.correctEnablerWrite ?? null;
  // ORDER 049 §7 step 3 (2026-08-10) — citation stream line for bank
  // picks. Fires regardless of right/wrong so the player sees where
  // the answer comes from and can follow the link. Skipped for
  // hand-authored questions (no citation to show).
  const citationLine =
    pq.sourceArticleTitle && pq.sourceArticleUrl
      ? `Source: ${pq.sourceArticleTitle} — ${pq.sourceArticleUrl}`
      : null;

  let capitals = state.capitals;
  let enablers = state.enablers;
  const newOutcomes: typeof state.pendingOutcomes = [];

  if (opt.correct) {
    // Enabler write for the correct answer.
    if (enablerWrite) {
      const w = enablerWrite;
      const amount = Math.max(0, Math.min(1, w.amount));
      if (amount > 0) {
        const prev = enablers[w.enabler];
        enablers = {
          ...enablers,
          [w.enabler]: {
            ...prev,
            [w.register]: prev[w.register] + amount,
            history: [
              ...prev.history,
              { at: state.simTime, register: w.register, amount, scenarioId: pq.scenarioId }
            ]
          }
        };
      }
    }
    // Positive outcome line for the room, if the spec provided one.
    if (authoredCorrectLine) {
      newOutcomes.push({
        dueAt: state.simTime + 4,
        text: authoredCorrectLine,
        sustainability: spec?.sustainability ?? 'social',
        scenarioId: pq.scenarioId
      });
    }
  } else {
    // Wrong. Per-option consequence line first (specific room
    // consequence of the exact wrong answer), then the choice-level
    // capital hit.
    if (opt.consequenceLine) {
      newOutcomes.push({
        dueAt: state.simTime + 4,
        text: opt.consequenceLine,
        sustainability: spec?.sustainability ?? 'social',
        scenarioId: pq.scenarioId
      });
    }
    // ORDER 049 §2.1 (Vision Owner 2026-08-09): wrong answers now
    // decay the same enabler tally the question was probing, not
    // capital. Capital falls indirectly — the ceiling drops, drift
    // pulls quality and reputation with it, revenue follows. This
    // makes "brister kan inte kompenseras mellan områden" mechanical:
    // knowledge that failed is precisely the knowledge that regresses.
    if (enablerWrite) {
      const w = enablerWrite;
      // Symmetric magnitude: a wrong answer costs the same tally the
      // right answer would have paid. Kept simple; §5 tuning may
      // later scale wrong-costs to be steeper than right-gains once
      // playtest shows the shape.
      const cost = Math.max(0, Math.min(1, w.amount));
      if (cost > 0) {
        const prev = enablers[w.enabler];
        enablers = {
          ...enablers,
          [w.enabler]: {
            ...prev,
            [w.register]: Math.max(0, prev[w.register] - cost),
            history: [
              ...prev.history,
              { at: state.simTime, register: w.register, amount: -cost, scenarioId: pq.scenarioId }
            ]
          }
        };
      }
    }
  }

  // Citation follow-up, right or wrong. Sits ~2 s after the outcome
  // line so the player reads the answer before the source.
  if (citationLine) {
    newOutcomes.push({
      dueAt: state.simTime + 6,
      text: citationLine,
      sustainability: spec?.sustainability ?? 'social',
      scenarioId: pq.scenarioId
    });
  }

  // Phase back to 'resolving' so the standard settle → 'settled'
  // continues. Clear pendingQuestion. `choiceAt` is unchanged so the
  // SCENARIO_SETTLE_AFTER window continues from the original choice
  // — the question is part of the resolve, not a reset.
  const scenario = {
    ...state.scenario,
    phase: 'resolving' as const,
    pendingQuestion: null
  };
  return {
    ...state,
    scenario,
    capitals,
    enablers,
    pendingOutcomes: [...state.pendingOutcomes, ...newOutcomes]
  };
}

function clampCapital(v: number): number {
  return Math.max(CAPITAL_MIN, Math.min(CAPITAL_MAX, v));
}

// ORDER 048 §5 (2026-08-10 amendment) — mentor comment simplified
// after the confidence question retired. One line per choice, no
// difficulty-keyed variants. Fallback holds a legacy per-choice
// string for tests that trigger without a scenarioId.
function mentorCommentFor(
  scenarioId: string | null,
  choice: ScenarioChoice | null
): string {
  if (!choice) {
    return 'The evening moved on — we\'ll look at how it played out next time.';
  }
  const spec = scenarioId ? scenarioById(scenarioId) : null;
  if (spec) {
    return spec.choices[choice].mentor;
  }
  return strings.scenario.mentor[choice];
}

// ORDER 296b — kön har ett tak (balance.ts QUEUE_CAP). Ett sällskap som når
// dörren när kön redan har maxParties sällskap väljer en annan krog: det
// kommer inte in och kostar inget rykte, men räknas i day.turnedAwayFull.
function admitToQueue(draft: SimulationState, arriving: Guest[], counter: 'partiesTonight' | 'tastingPartiesTonight' = 'partiesTonight'): { admitted: Guest[]; all: number } {
  if (arriving.length === 0) return { admitted: arriving, all: 0 };
  // ORDER 298b — kvällens sällskap mot golvet (provsmakningens för sig).
  const arrivingParties = new Set(arriving.map((g) => g.partyId ?? g.id)).size;
  draft.day = { ...draft.day, [counter]: (draft.day[counter] ?? 0) + arrivingParties };
  const parties = new Set<string>();
  for (const g of draft.guests) if (g.state === 'waiting' || g.state === 'arriving') parties.add(g.partyId ?? g.id);
  const admitted: Guest[] = [];
  let turned = 0;
  for (const g of arriving) {
    const key = g.partyId ?? g.id;
    if (parties.has(key) || parties.size < QUEUE_CAP.maxParties) { parties.add(key); admitted.push(g); }
    else turned++;
  }
  if (turned > 0) draft.day = { ...draft.day, turnedAwayFull: (draft.day.turnedAwayFull ?? 0) + turned };
  return { admitted, all: arriving.length };
}

// ORDER 339 C — ett halvtomt rum: från EMPTY_ROOM.fromMinute, med dörrarna öppna, räknas beläggningen (seatedIds mot
// isSeatedCapacity). ORDER 340 D — det tomma rummets del av stämningen (day.emptyRoomLift) går mot EMPTY_ROOM.floor när
// färre än threshold av platserna är upptagna och tillbaka mot 0 annars; ändringen läggs på rummets stämning
// (roomMoodLift, inom MOOD_BALANCE.liftMax). Vagnen har inga platser.
export function emptyRoomTick(draft: SimulationState, gameMinutes: number): void {
  if (draft.day.period !== 'dinner' || !draft.day.doorsOpenedThisService || !businessHasSeats(draft.businessClass)) return;
  if (clockMinutes(draft) < EMPTY_ROOM.fromMinute) return;
  const cap = isSeatedCapacity(draft);
  if (cap <= 0) return;
  const occ = Math.min(1, draft.seatedIds.length / cap);
  const day = { ...draft.day, occupancyMinutes: (draft.day.occupancyMinutes ?? 0) + occ * gameMinutes, servedMinutes: (draft.day.servedMinutes ?? 0) + gameMinutes };
  const empty = occ < EMPTY_ROOM.threshold;
  if (empty) day.emptyRoomMinutes = (day.emptyRoomMinutes ?? 0) + gameMinutes;
  const was = day.emptyRoomLift ?? 0;
  const target = empty ? EMPTY_ROOM.floor : 0;
  const step = EMPTY_ROOM.liftPerGameMinute * gameMinutes;
  const now = Math.abs(target - was) <= step ? target : was + Math.sign(target - was) * step;
  if (now !== was) {
    const max = MOOD_BALANCE.liftMax;
    day.emptyRoomLift = now;
    day.roomMoodLift = Math.max(-max, Math.min(max, (day.roomMoodLift ?? 0) + (now - was)));
  }
  draft.day = day;
}
