import { TOTAL_SEATS } from '../business/interiorLayout';
import { INTERIOR, RESIDENT_SPLINES } from '../content/layout';
import { RISK } from '../../sim/balance';
import { MORALE_INITIAL } from './morale';
import { initialTeam } from './team';
import { LOAN, SERVICE } from '../../sim/balance';
import { initialEconomy, V1_CLASS_TO_ROOM } from '../../sim/economy';
import { initialIncidents } from '../../sim/incidents';
import { initialServiceEvents } from '../../sim/serviceEvents';
import type {
  CapitalState,
  DayState,
  DeliveryVehicle,
  EnablerKey,
  EnablerRecord,
  Guest,
  Pedestrian,
  Policies,
  Resident,
  ScenarioState,
  SimulationState,
  StaffMember,
  StaffRole
} from '../types';

export const DEFAULT_SEED = 20260719;

// capacity derives from the interior layout's TOTAL_SEATS rather than
// being restated here.  Per APPROXIMATION_REGISTER 2026-08-08 §5 (the
// three-way capacity drift) and §6 (AABB-vs-OBB), the reducer's number
// and the visual layer's seat count must have a single source; this
// import is that source.
export const DEFAULT_POLICIES: Policies = {
  staffCount: 3,
  trainingLevel: 2,
  service: 'vardaglig',
  pricing: 'medel',
  capacity: TOTAL_SEATS,
  ingredientTier: 'utvald',
  welcomeDrink: false,
  localSourcing: true,
  // ORDER 264 (F15) — inga frågor mitt i servicen i v1; frågorna kommer
  // i paviljongerna och i quizen efter servicen. Tester som prövar
  // ankarfrågorna (ORDER 225–248) slår på dem uttryckligen.
  anchorQuestionsEnabled: false
};

// ORDER 156 — fjärde platsen var 'servitör' (dubblerad) och 'lärling'
// saknades helt. Per Vision Owner 2026-08-30: "två buggar, inte ett
// designval". makeStaff(4) ger nu 1 värd + 1 servitör + 1 kock + 1
// lärling som initial team.
const STAFF_ROLE_ORDER: StaffRole[] = ['värd', 'servitör', 'kock', 'lärling'];

export function makeStaff(count: 2 | 3 | 4): StaffMember[] {
  const staff: StaffMember[] = [];
  for (let i = 0; i < count; i++) {
    const role = STAFF_ROLE_ORDER[i];
    const home = INTERIOR.staffHomes[role];
    staff.push({
      id: `staff-${i}`,
      role,
      workload: 0,
      taskType: null,
      taskProgress: 0,
      taskDuration: 0,
      targetGuestId: null,
      position: { ...home },
      targetPosition: { ...home },
      moveProgress: 1,
      // ORDER 211 (C1) — tom kö vid start; scheduleTasks fyller den per tick.
      taskQueue: []
    });
  }
  return staff;
}

const PEDESTRIAN_ROLES: Pedestrian['role'][] = [
  'boende',
  'student',
  'besökare',
  'gäst',
  'leverantör'
];
const PEDESTRIAN_DESTS: Pedestrian['destination'][] = [
  'vinbar',
  'café',
  'bageri',
  'hotell',
  'campus'
];

export function seedResidents(count: number): Resident[] {
  const list: Resident[] = [];
  for (let i = 0; i < count; i++) {
    list.push({
      id: `res-${i}`,
      splineId: i % RESIDENT_SPLINES.length,
      progress: (i / count) % 1,
      speed: 0.02 + (i % 5) * 0.006
    });
  }
  return list;
}

export function seedPedestrians(count: number): Pedestrian[] {
  const list: Pedestrian[] = [];
  for (let i = 0; i < count; i++) {
    const role = PEDESTRIAN_ROLES[i % PEDESTRIAN_ROLES.length];
    const dest = PEDESTRIAN_DESTS[i % PEDESTRIAN_DESTS.length];
    list.push({
      id: `ped-${i}`,
      role,
      intent: '',
      destination: dest,
      splineId: i % RESIDENT_SPLINES.length,
      progress: (i * 0.11) % 1,
      speed: 0.03 + (i % 4) * 0.008
    });
  }
  return list;
}

export function initialDelivery(): DeliveryVehicle {
  return {
    id: 'delivery-01',
    progress: 0,
    active: false,
    cooldown: 60
  };
}

// ORDER 043 outcome-layer defaults (§3.1). Starting values are neutral-
// positive so the room reads as "working" at first contact rather than
// as an emergency; wager+scenario deltas nudge them from there.
export const INITIAL_CAPITAL_VALUE = 0.55;

// ORDER 392 del 1 (Anders 2026-12-17) — ekologiska poäng startar på ECOLOGICAL.start.
import { ECOLOGICAL } from '../../sim/balance';

export function initialCapitals(): CapitalState {
  return {
    values: {
      social: INITIAL_CAPITAL_VALUE,
      ecological: ECOLOGICAL.start
    },
    themeHistory: []
  };
}

// ORDER 043 enabler-layer defaults (§3.2). Both enablers start at zero
// — a first-time player has demonstrated nothing yet. Growth comes
// only from behavioural evidence written by scenario responses.
export function initialEnablerRecord(): EnablerRecord {
  return {
    episteme: 0,
    techne: 0,
    phronesis: 0,
    history: []
  };
}

export function initialEnablers(): Record<EnablerKey, EnablerRecord> {
  return {
    scientific: initialEnablerRecord(),
    cultural: initialEnablerRecord()
  };
}

// ORDER 043 v3 §2 initial day state. Day 1 begins in the morning —
// business closed, player yet to open any service. simTime starts at
// 0 so periodStartAt = 0 for the initial morning.
export function initialDay(): DayState {
  return {
    dayNumber: 1,
    period: 'morning',
    periodStartAt: 0,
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
    conceptReputationAtServiceStart: null,
    knowledgeCreditsAtServiceStart: null,
    // ORDER 230 — dag-snapshotarna. Sätts av reducern vid dagens
    // start (både i makeInitialState och vid dygnsrollover). Null här
    // eftersom initialDay() returnerar en ren struktur utan sim-
    // referens; makeInitialState fyller på med den initiala staten
    // just efter initialDay-anropet.
    revenueAtDayStart: null,
    costAtDayStart: null,
    reputationAtDayStart: null,
    knowledgeCreditsAtDayStart: null,
    // ORDER 234 — anchor-fråge-picker rate-limits.
    anchorQuestionsFiredThisService: 0,
    lastAnchorQuestionAt: null,
    firedAnchorQuestionIdsToday: [],
    // ORDER 235 — bufferns "efter"-halva mot anchor-pickern.
    lastScenarioAt: null,
    serviceIngredientAccrued: 0,
    idleCostAccrued: 0,
    serviceCovers: 0,
    morningPolicyChanges: [],
    pavilionVisitsToday: [],
    pickedActivityIds: [],
    drawnCapital: null,
    lastScenarioChoice: null,
    platesRemaining: {},
    stockOutEvents: [],
    prepReadiness: {},
    serviceRhythm: null,
    substitutedCount: 0,
    walkedCount: 0
  };
}

export function initialScenario(): ScenarioState {
  return {
    hasAutoTriggered: false,
    active: false,
    phase: 'idle',
    awaitingChoice: false,
    choice: null,
    choiceAt: null,
    spawnedRemaining: 0,
    nextSpawnAt: 0,
    visibleGuestIds: [],
    drawnTheme: null,
    scenarioId: null,
    senderRole: null,
    senderMemberId: null,
    pendingQuestion: null,
    mentorComment: null,
    mentorCommentAt: null
  };
}

// ORDER 267 (Nexus v1 etapp 5) — rummet följer v1-klassen. Spelarens
// nya spel (SimulationProvider, RESET) och laddade sparfiler spelar i
// rummet som V1_CLASS_TO_ROOM anger för klassen; makeInitialState
// behåller kvarterskrogen som rum för de tester som är kalibrerade mot
// det.
export function withRoomForClass(s: SimulationState): SimulationState {
  const cls = s.economy.businessClass;
  if (!cls || s.businessClass === V1_CLASS_TO_ROOM[cls]) return s;
  return { ...s, businessClass: V1_CLASS_TO_ROOM[cls] };
}

export function makeNewGameState(seed: number = DEFAULT_SEED, policies?: Parameters<typeof makeInitialState>[1]): SimulationState {
  return withRoomForClass(makeInitialState(seed, policies));
}

export function makeInitialState(
  seed: number = DEFAULT_SEED,
  policies: Policies = DEFAULT_POLICIES
): SimulationState {
  const staff = makeStaff(policies.staffCount);
  const base: SimulationState = {
    seed,
    rngState: seed >>> 0,
    tick: 0,
    simTime: 0,
    // ORDER 047 §7 — default sim speed 2× so a full evening fits
    // in half the real time. Scenario overlays + evening-account
    // fade use wall-clock timing (below), so speed does not
    // shrink the player's reading window.
    speed: SERVICE.defaultSimSpeed,   // ORDER 263 — balance.ts (SERVICE)
    policies,
    staff,
    guests: [],
    completedGuests: 0,
    // ORDER 115 rev 2 — uteplats-tröskelmetrics
    metrics: {
      happyDeparturesTotal: 0,
      giveUpsThisService: 0,
      consecutiveCleanServices: 0,
      // ORDER 212 (C2) — räknare för scheduler-drops per service.
      droppedTasksThisService: 0
    },
    // ORDER 117 §3.1 — fördröjd rykte-effekt av värdekvoten.
    // Startar neutralt (1.0) så nyöppnad verksamhet inte får negativ
    // push innan värdekvoten hunnit läsas.
    effectiveValueQuota: 1.0,
    waitingIds: [],
    seatedIds: [],
    revenue: 0,
    cost: 0,
    // ORDER 050 §3 (2026-08-10) — literal cash in kronor. Starts at
    // 120 kSEK (T2 grandfather; see loan below) so ~three weeks of
    // runway is on the till on day 1. Cash writes are paired with
    // revenue/cost writes at every mechanic so the invariant
    // `cash = INITIAL_CASH_SEK + revenue − cost + scenario deltas`
    // holds by construction.
    // ORDER 296 — läses när spelet skapas (RISK.startCashSek), så att testerna
    // av de äldre reglerna kan sätta den förra startkassan (legacyEconomy.ts).
    cash: RISK.startCashSek,
    // ORDER 050 §7 step 3 (2026-08-10) — ledger starts empty; the
    // first line usually appears on day 1's first daily loan-interest
    // accrual or first scenario resolution.
    ledger: [],
    // ORDER 075 (M2) — activity pick history (weekly-availability gate).
    activityHistory: [],
    // ORDER 076 (M6) — active event-stream cause chains.
    activeCauseChains: [],
    // ORDER 077 §4 (M4) — empty menu and empty pantry at fresh state.
    // COMPOSE_MENU + BUY_STOCK populate them in the morning.
    menu: [],
    stock: {},
    waste: 0,
    reputation: 0.6,
    // Starts above the base ceiling (0.55) so day-1 shows a small
    // visible gap between "what the house is" (0.6) and "what the
    // house can be" (0.75). Ceiling recomputes each tick from
    // enablers; 0.75 is a benign starting point that lets the drift
    // system settle without forcing an immediate crash.
    reputationCeiling: 0.75,
    // ORDER 102 — R1 kunskapskapital. Alla tre axlar noll vid start.
    // Byggs upp av R2 paviljongerna och R6 post-service-quiz.
    knowledgeCredits: { episteme: 0, techne: 0, phronesis: 0 },
    // ORDER 105 — spårnedbrytning per axel. Noll vid start; hålls i
    // synk med knowledgeCredits av reducern via ACCUMULATE_KNOWLEDGE.
    knowledgeTracks: {
      episteme: { untagged: 0, sommellerie: 0, kok: 0 },
      techne: { untagged: 0, sommellerie: 0, kok: 0 },
      phronesis: { untagged: 0, sommellerie: 0, kok: 0 }
    },
    // ORDER 104 — R2 prov-state. Inget aktivt prov vid start;
    // examSlotsUsed återställs när R7 (omgångsslingan) landar och
    // definierar när ett nytt varv börjar.
    currentExam: null,
    examSlotsUsed: 0,
    // ORDER 264 — medaljer, paviljongsbesök och kvällens quiz.
    medals: {},
    pavilionVisit: null,
    // ORDER 109 — M7b bankmötet. Null tills spelaren begär lån via
    // REQUEST_BANK_LOAN; sätts av reducern via resolveBankMeeting.
    // Repeat-request skriver över.
    bankMeetingOutcome: null,
    // ORDER 110 — R4 verksamhetsklassen. Default 'kvarterskrogen' matchar
    // existerande sim-antaganden (TOTAL_SEATS = 16, matsal, mise en
    // place). Bankmötet mappar techne → 'foodtrucken' och balanced →
    // 'gästgiveriet' vid beviljande.
    businessClass: 'kvarterskrogen',
    eco: {
      econ: {
        value: 0.55,
        direction: 'stabil',
        cause: null,
        consequence: null,
        lastChangeAt: 0
      },
      social: {
        value: 0.65,
        direction: 'stabil',
        cause: null,
        consequence: null,
        lastChangeAt: 0
      },
      ecolog: {
        value: 0.6,
        direction: 'stabil',
        cause: null,
        consequence: null,
        lastChangeAt: 0
      }
    },
    rolling: {
      revenue: [],
      satisfaction: [],
      workload: [],
      waste: []
    },
    scenario: initialScenario(),
    day: initialDay(),
    capitals: initialCapitals(),
    enablers: initialEnablers(),
    consequenceEvents: [],
    eventStream: [],
    pendingOutcomes: [],
    team: initialTeam(),
    agencyOffer: null,
    village: { residents: seedResidents(28) },
    district: { pedestrians: seedPedestrians(14) },
    delivery: initialDelivery(),
    events: [],
    eveningAccount: null,
    // ORDER 047 §2/§4/§5 — fresh morale + empty per-service tallies.
    morale: MORALE_INITIAL,
    streamThemeCounts: { economic: 0, social: 0, ecological: 0 },
    firedScenarioIds: [],
    lastServiceOpenerId: null,
    // ORDER 049 §5.2 — quality readings start at "godtagbar" (0.55),
    // rolling revenue empty (venture just opened), loan grandfathered
    // to a T2-shaped default until §5.1 bank meeting is built,
    // scale-down all off.
    //
    // ORDER 052 §8 → M1 accepted 2026-08-12: the "all three quality
    // axes read identical" complaint is not a bug in the initial
    // state (0.55 mid-band is honest for a brand-new venture) but a
    // rendering-density concern once the axes remain identical past
    // day 1. Axes will diverge from the first service tick onward
    // (quality.ts:tickQuality drives food/drink/service on their
    // own inputs). Deferred as a UI-legibility refinement.
    qualityFood: 0.55,
    qualityDrink: 0.55,
    qualityService: 0.55,
    serviceRevenueToday: { lunch: 0, dinner: 0 },
    serviceRevenueRolling: { lunch: [], dinner: [] },
    // ORDER 265 — det gamla lånet (ORDER 049) ersätts av v1-lånet i
    // `economy.loan` (src/sim/economy.ts). Huvudsumman är noll så att
    // den dagliga räntan på 2 400 kSEK inte längre dras; fältet står
    // kvar för valuation.ts och äldre tester.
    loan: {
      principal: 0,
      interestRatePerDay: 0,
      lastAccrualDay: 1
    },
    // ORDER 265 (F23) — tills introduktionen byggs (etapp 5) börjar ett
    // nytt spel som vinbar med vinbarens startlån, amorterat över
    // säsongens åtta veckor.
    // ORDER 400 (Anders 2026-12-18) — ingen fast speltid; lånet amorteras
    // över LOAN.amortisationWeeks (fast 8 veckor) oavsett när det tas.
    economy: initialEconomy('vinbar', LOAN.amortisationWeeks, 0),
    // ORDER 266 — action-knappen och händelserna ur simuleringen.
    incidents: initialIncidents(),
    serviceEvents: initialServiceEvents(),
    scaleDown: {
      menuShortenedFrom: null,
      wineListReduced: false,
      closedLunch: false,
      closedDinner: false
    }
  };
  // ORDER 230 — seed dag-start-snapshotarna med initialtillståndet så
  // dag 1:s kvällsavräkning har rätt referens. Vid dagsrollover ersätts
  // dessa av reducern med det nya dygnets startvärden (före wages
  // charges så dagens löner räknas som dagens kostnad).
  base.day = {
    ...base.day,
    revenueAtDayStart: base.revenue,
    costAtDayStart: base.cost,
    reputationAtDayStart: base.reputation,
    knowledgeCreditsAtDayStart: { ...base.knowledgeCredits },
    capitalsAtDayStart: { social: base.capitals.values.social, ecological: base.capitals.values.ecological },
    cashAtDayStart: base.cash
  };
  return base;
}

let guestCounter = 0;
let partyCounter = 0;
export function nextGuestId(scenario = false): string {
  guestCounter += 1;
  return `${scenario ? 'grp' : 'gst'}-${guestCounter}`;
}
export function nextPartyId(): string {
  partyCounter += 1;
  return `party-${partyCounter}`;
}

// ORDER 263 — id-räknarna är en del av tillståndet (`state.idCounters`)
// så att ett sparat spel fortsätter exakt likadant efter laddning och
// nya gäster aldrig får samma id som gäster i rummet. Reducern läser in
// räknarna när en åtgärd börjar (`loadIdCounters`) och skriver tillbaka
// dem när den är klar (`readIdCounters`). Räknaren sätts aldrig under
// ett id som redan finns bland gästerna, så gäster som skapats utanför
// reducern (testfixturer) inte krockar med nya.
function idNumber(id: string | undefined): number {
  const m = id ? /-(\d+)$/.exec(id) : null;
  return m ? Number(m[1]) : 0;
}
export function loadIdCounters(state: SimulationState): void {
  let guest = state.idCounters?.guest ?? 0;
  let party = state.idCounters?.party ?? 0;
  for (const g of state.guests) {
    guest = Math.max(guest, idNumber(g.id));
    party = Math.max(party, idNumber(g.partyId));
  }
  guestCounter = guest;
  partyCounter = party;
}
export function readIdCounters(): { guest: number; party: number } {
  return { guest: guestCounter, party: partyCounter };
}

export function makeGuest(
  simTime: number,
  scenario = false,
  walkAwayOnArrival = false,
  party?: { id: string; size: number }
): Guest {
  return {
    id: nextGuestId(scenario),
    state: 'arriving',
    satisfaction: 0.72,
    seatIndex: null,
    arrivalTime: simTime,
    stateTime: simTime,
    scenarioSource: scenario,
    position: { x: 0, z: 8 },
    targetPosition: { x: INTERIOR.entrance.x, z: INTERIOR.entrance.z },
    moveProgress: 0,
    hadWelcomeDrink: false,
    // ORDER 219 (B) — värden har inte hunnit greeta ännu.
    hasBeenGreeted: false,
    lastCheckbackAt: null,
    walkAwayOnArrival,
    // ORDER 111 §4 — default false; sätts av reducern (paying-transitionen)
    // när businessClass = 'gästgiveriet' och gästen rullas att stanna över.
    stayingOvernight: false,
    // ORDER 187 — party-koppling. Solo gäster har ingen partyId (undefined);
    // par/trio har samma partyId från maybeSpawnGuest, konsumeras av
    // findFreeSeat för att hålla ihop sällskap på samma seat-grupp.
    partyId: party?.id,
    partySize: party?.size ?? 1
  };
}
