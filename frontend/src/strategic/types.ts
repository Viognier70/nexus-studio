export type ViewLabel = 'grythyttan' | 'kvarteret' | 'vinbaren';

// ORDER 043 v3 §10 step 5 (per Addendum A §A.6 order): the team.
// Four roles, three of them permanent (värd/servitör/kock) and one
// junior (lärling) that plays a floor role but with low competence.
// StaffMember (below) is the *visual* puck on the floor; TeamMember
// (further down) is the *economic* record — cost, competence,
// contract. The two layers are kept separate so a role swap or an
// agency hire during service doesn't require re-shuffling positions.
export type StaffRole = 'värd' | 'servitör' | 'kock' | 'lärling';

// Competence axes per member. Mapped to the event stream's cause
// sources: scientific → kitchen technique (kock reads high, others
// low); cultural → hospitality + supplier relationships (värd high,
// servitör mid); practical → house-standard execution (all
// contribute). Deliberately three axes to keep the model legible
// without collapsing into a single "skill" number.
export interface RoleCompetence {
  scientific: number;
  cultural: number;
  practical: number;
}

export type GuestState =
  | 'arriving'
  | 'waiting'
  | 'seated'
  | 'ordering'
  // ORDER 115 rev 2 — Food truck. Mellan `ordering` (staff tar order)
  // och `paying` (transaktion klar) ligger en 2,5-sekunders SERVING-
  // fas där prop-överlämningen syns i bild. Personalens servePose
  // peak:as här; carrying-fältet sätts vid inträde till 'serving'.
  // Utan denna fas skulle överlämningen vara instantan — VO 2026-08-17
  // "en överlämning som inte syns är ingen överlämning".
  // Bara giltig när `businessClass === 'foodtrucken'`.
  | 'serving'
  | 'dining'
  | 'paying'
  // ORDER 111 §4 — Värdshus. Gäst som stannar över får denna state
  // efter paying, istället för att gå direkt till 'leaving'. Överlever
  // dygnsrollovern och plockas upp av frukost-passet nästa morgon.
  // Bara giltig när `state.businessClass === 'gästgiveriet'`.
  | 'sleeping'
  // ORDER 115 §4.5 — Food truck. Gäst som fått sin mat vid uteplats
  // äter i bild innan avfärd. Bara giltig när `policies.hasUteplats`
  // är sann OCH `businessClass === 'foodtrucken'`. Utan uteplats går
  // gästen paying → leaving direkt.
  | 'eating'
  | 'leaving'
  | 'declined';

export type TaskType =
  | 'greet'
  | 'seat'
  | 'order'
  | 'serve'
  | 'decant'
  | 'flambe'
  | 'clear'
  | 'welcomeDrink'
  // ORDER 098 — kort besök vid bordet under dining. Löser dining-hålet:
  // gästen sitter och äter genererar återkommande tillsyn, så personalen
  // står inte idle med fullt rum. Inte låst bakom `service='formell'` —
  // hela poängen med ordern (LOAD_CHAIN_TRACE_2026-08-15.md §rotorsak).
  | 'checkback'
  // ORDER 137 — bakgrundsarbete (mise en place, disk, påfyllning,
  // städning). Uppgifter personalen utför när inga direkta gäst-
  // uppgifter finns. Namngivna (inte fill-konstant per §2.1), avbryts
  // av direkta uppgifter (§2.2), verksamhetsspecifika (§2.3): foodtruck
  // och ölkrogen har dem inte, restaurang och värdshus har alla fyra.
  // `targetGuestId` är alltid `null` för dessa; findBackgroundTask och
  // beginBackgroundTask i service.ts hanterar dem separat från gäst-
  // uppgifterna.
  | 'misEnPlace'
  | 'dish'
  | 'restock'
  | 'clean';

// ORDER 102 — R1 kunskapskapital. Vektor (episteme/techne/phronesis),
// inte skalär, per R3-rapport §1.2. Byggs upp av paviljongerna (R2) och
// post-service-quiz (R6); läses av bankmötet (M7b) via businessProfile.ts.
export type KnowledgeAxis = 'episteme' | 'techne' | 'phronesis';

export interface KnowledgeCredits {
  episteme: number;
  techne: number;
  phronesis: number;
}

// ORDER 105 — yrkesspår som märkning på befintliga krediter, inte som
// nya axlar. Techne har två paviljonger (Stensöta = sommellerie,
// Metodköket = kok) — två spelare med identisk axel-profil kan ha olika
// kompetens beroende på var de övat. Måltidbiblioteket och Kalastorget
// är spårlösa (ingen `track`-parameter till ACCUMULATE_KNOWLEDGE).
//
// Strukturvalet: `KnowledgeCredits` ovan behåller formen `{episteme,
// techne, phronesis}` oförändrad (DoD 2: ORDER 102:s 23 tester ska
// passera oförändrade), och spårnedbrytningen läggs som ett separat
// top-level-fält `knowledgeTracks` på `SimulationState`. Reducern
// håller invarianten att axis-totalen i `knowledgeCredits` = summan
// untagged + sommellerie + kok i `knowledgeTracks`.
export type YrkesSpar = 'sommellerie' | 'kok';

// Per-axel-bruk: hur mycket av axeln som är spårlöst respektive märkt
// per spår. Invariant: knowledgeCredits[axis] = untagged + sommellerie
// + kok. Reducern håller invarianten via ACCUMULATE_KNOWLEDGE.
export interface AxisTracks {
  untagged: number;
  sommellerie: number;
  kok: number;
}

// Spårnedbrytning per axel. Lever bredvid `knowledgeCredits` på
// `SimulationState`; läses av `readSpar()` i businessProfile.ts.
export interface KnowledgeTracks {
  episteme: AxisTracks;
  techne: AxisTracks;
  phronesis: AxisTracks;
}

// ORDER 104 §Q1 — provstate. Provet är rummet: en spelare som lämnar
// paviljongen mitt i provet kommer tillbaka till samma prov. State
// persistar tills COMPLETE_EXAM dispatchas. Ingen ABORT_EXAM — provet
// ligger kvar.
//
// `pavilionId` är strängen från `pavilions.ts:PavilionId` (håller
// types-modulen fri från paviljong-katalogen; katalogen importerar
// från typerna, inte tvärtom).
export interface ExamState {
  pavilionId: string;
  questionIds: readonly string[];   // deterministiskt vald ordning
  answers: readonly {
    questionId: string;
    correct: boolean;
    // ORDER 104 §Q2 — 1 kredit per rätt svar. `score` kvar för
    // framtida delpoäng (situations-format) — reducern läser bara
    // `correct` i R2, men strukturen bär score också för R7:s
    // svårighetskurva-arbete.
    score: number;
  }[];
  startedAt: number;   // simTime när START_EXAM dispatchades
}

// ORDER 109 — M7b bankmötet. Outcome-formen lever i types.ts så
// SimulationState kan referera den utan att dra in bankMeeting.ts
// (som i sin tur importerar KnowledgeCredits härifrån — cirkulär
// import annars). Den fulla logiken för hur outcome:t byggs finns i
// simulation/bankMeeting.ts:resolveBankMeeting.
export type BankMeetingKlass =
  | 'kvarterskrogen'
  | 'foodtrucken'
  | 'nearEpisteme'
  | 'balanced'
  | 'noLoan';

export type BankLoanTier =
  | 'none'
  | 'foodtrucken'
  | 'restaurant-small'
  | 'restaurant-full';

export type BankNoLoanReason = 'under-floor' | 'episteme-sector';

export type BankMessageKey =
  | 'grantRestaurant'
  | 'grantFoodtruck'
  | 'grantWide'
  | 'rejectPractice'
  | 'rejectField';

export interface BankMeetingOutcomeState {
  klass: BankMeetingKlass;
  loanTier: BankLoanTier;
  loanAmountSek: number;
  granted: boolean;
  noLoanReason: BankNoLoanReason | null;
  // Paviljong-id som sträng (paviljong-katalogen deklarerar `PavilionId`
  // som mängd av strängar; typkontroll upprätthålls där outcome:t byggs
  // — types.ts håller sig fri från knowledge/-mappen).
  pointedPavilion: string | null;
  messageKey: BankMessageKey;
  // simTime när mötet hölls, så en repeat-request kan sortera / avgöra
  // om outcome:t är "färskt". Skrivs av reducern.
  heldAt: number;
}

// ORDER 110 — R4: verksamhetsklassen. En klass ovanför Restaurant.tsx
// som avgör vad som byggs och simuleras. Full config-katalog i
// strategic/business/businessClass.ts; typen ligger här för att
// SimulationState och SimAction kan referera den utan cirkulär import.
// `'gästgiveriet'` = fjärde klassen (från bankmötets internal 'balanced',
// spelartext "Värdshuset") per §2.
// ORDER 125 §3 — ölkrogen tillagd som fjärde verksamhetsklass (brewpub-
// rum med tjugo platser + bryggeri i samma lokal). Namn med å för
// konsekvens med 'gästgiveriet' som också bär svenska tecken.
export type BusinessClass = 'kvarterskrogen' | 'foodtrucken' | 'gästgiveriet' | 'ölkrogen' | 'vinbaren';

export type ServiceConcept = 'vardaglig' | 'formell';
export type PricingTier = 'låg' | 'medel' | 'hög';
export type IngredientTier = 'grund' | 'utvald' | 'premium';

export interface Policies {
  staffCount: 2 | 3 | 4;
  trainingLevel: 1 | 2 | 3;
  service: ServiceConcept;
  pricing: PricingTier;
  capacity: number;
  ingredientTier: IngredientTier;
  welcomeDrink: boolean;
  localSourcing: boolean;
  // ORDER 115 §4 — Food truck-uteplats. När sann får paying-gäst
  // gå till 'eating' innan 'leaving' (istället för direkt 'leaving').
  // Tröskeln för att köpa uteplatsen sätts INTE av agenten — VO
  // beslutar (§4.3). Valfri för bakåtkompat: existerande fixtures
  // behöver inte omdefinieras.
  hasUteplats?: boolean;
  // ORDER 238 — anchor-fråge-picker på/av-flagga. Default true
  // (undefined = true) för produktion; test-fixturer kan sätta false
  // för att stänga av pickern och verifiera att sim-utfallet är
  // identiskt (RNG-isolation). Valfri för bakåtkompat.
  anchorQuestionsEnabled?: boolean;
  // ORDER 265 — marknadens tak på dagens gäster (speldesign > Marknaden).
  // På som standard (undefined = på). Stängs av bara i tester av rummets
  // mekanik som kör äldre passlängder; spelaren når inte växeln.
  marketCapEnabled?: boolean;
}

export interface Vec2 {
  x: number;
  z: number;
}

export interface StaffMember {
  id: string;
  role: StaffRole;
  workload: number;
  taskType: TaskType | null;
  taskProgress: number;
  taskDuration: number;
  targetGuestId: string | null;
  position: Vec2;
  targetPosition: Vec2;
  moveProgress: number;
  /**
   * ORDER 211 (C1) — uppgiftskö per personal. Direkt-tasks (greet, seat,
   * welcomeDrink, order, serve, checkback, decant, flambe, clear) schemaläggs
   * hit av `scheduleTasks(state)` innan tickStaff. När `taskType === null`
   * plockar tickStaff `taskQueue[0]` och kör `beginStaffTask`. Kön är per
   * personal — två servitörer har varsin. Fördelningen mellan personal
   * sker i schemaläggaren (round-robin över köns-djup i C1; roll-baserad
   * i C2).
   *
   * `workload` (samma fält som tidigare, samma skala 0..1) HÄRLEDS nu från
   * kö-djup: `min(1, (taskQueue.length + (taskType ? 1 : 0)) / QUEUE_CAPACITY)`.
   * Rate-modellen (+0.05 / -0.03 / bg-approach) ersätts av kö-mätning.
   * Se ORDER 211-registerraden §3 för kalibreringens grund.
   *
   * Bg-tasks från ORDER 137 hamnar INTE i kön — de startas separat när
   * kön är tom (samma pattern som gamla `pickBackgroundTaskFor`). ORDER
   * 137 §2.3-listorna oförändrade i C1.
   */
  taskQueue: TaskAssignment[];
  // ORDER 303 E — orken och trivseln (0–1) och kunskapsområdena (sim/staffCondition.ts).
  stamina?: number;
  wellbeing?: number;
  skills?: string[];
}

/**
 * ORDER 211 (C1) — en task-post i personalens kö.
 *
 *   id             stabil sträng. För guest-tasks `<guest.id>:<type>:<simTime>`,
 *                  för bg-tasks `<staff.id>:<type>:<simTime>`. Duplikatkontroll
 *                  i schemaläggaren.
 *   type           TaskType. ORDER 213: bg-tasks (misEnPlace/dish/restock/clean)
 *                  ligger också i kön som TaskAssignment, sorterade efter guest-
 *                  tasks. Så backlog av prep syns som kö-djup och därmed i workload.
 *   targetGuestId  gästen tasken syftar på. `null` för bg-tasks (ORDER 213).
 *   scheduledAt    simTime då kön fick posten. För FIFO-ordning inom kön
 *                  och för mätning av väntetid (C2).
 */
export interface TaskAssignment {
  id: string;
  type: TaskType;
  targetGuestId: string | null;
  scheduledAt: number;
}

// ORDER 043 team member — the economic record for hiring, cost,
// competence, and contract. Runs alongside StaffMember (visual puck
// on the floor). One TeamMember can correspond to one StaffMember,
// but the two lifecycles are independent: agency staff mid-service
// add a TeamMember without a StaffMember (no visual puck for cycle
// 1), and a future scenario could remove a StaffMember for the
// duration of a shift without cancelling the TeamMember's contract.
export interface TeamMember {
  id: string;
  role: StaffRole;
  competence: RoleCompetence;
  // Structural cost — the business pays this amount per operating
  // day (day-advance in reducer) for the duration of the contract.
  // "Locked over multiple days" per Vision Owner: a hired role
  // must be paid until contractEndsDay, even if you regret it.
  dailyCost: number;
  hiredOnDay: number;
  contractEndsDay: number;
  // Agency hires join for a single service and disappear at close.
  // isAgency=true bypasses the day-advance cost accumulation (they
  // have their own one-time cost paid at hire).
  isAgency: boolean;
}

export interface TeamState {
  members: TeamMember[];
  // Structural cost paid so far (running total in "credits").
  // Displayed nowhere for the player — the effect of cost is felt
  // via the economic capital, which absorbs the accumulation.
  paidStructuralCost: number;
  // ORDER 043 v3 §10 step 5 agency-offer strain tracker. Null when
  // load is below AGENCY_OFFER_LOAD_THRESHOLD; simTime of the
  // first tick when strain crossed threshold otherwise. When
  // (simTime − strainSinceSimTime) ≥ AGENCY_OFFER_SUSTAINED_SEC an
  // offer fires and the tracker resets to null.
  strainSinceSimTime: number | null;
}

// ORDER 043 v3 §10 step 5 agency staff offer. Fires when strain
// (activeGuests / teamCapacity) exceeds AGENCY_OFFER_THRESHOLD for
// AGENCY_OFFER_SUSTAINED_SEC continuous seconds. Player can accept
// (costs money, adds a temporary TeamMember) or decline (costs
// social capital — the team suffers under strain without help,
// which is a legible cost even in the same evening).
export interface AgencyOffer {
  role: StaffRole;              // which role the strain read as needing
  moneyCost: number;            // one-time hire cost
  socialCostIfDeclined: number; // capital delta if player declines
  offeredAt: number;            // simTime
  expiresAt: number;            // simTime — offer window
}

export interface Guest {
  id: string;
  state: GuestState;
  satisfaction: number;
  seatIndex: number | null;
  arrivalTime: number;
  stateTime: number;
  scenarioSource: boolean;
  position: Vec2;
  targetPosition: Vec2;
  moveProgress: number;
  hadWelcomeDrink: boolean;
  /**
   * ORDER 219 (B) — sant när värden (eller motsvarande roll) faktiskt
   * har genomfört en `greet`-task för gästen. Före ORDER 219 fyrades
   * `greet` aldrig för restaurangs-klasser eftersom `findTaskTarget
   * ('greet')` krävde `state==='arriving' && moveProgress>=1` men
   * tickGuests transitionerade arriving→seated/waiting samma tick som
   * moveProgress nådde 1 (utredning 2026-09-14 §Q3). Nu fyras greet
   * på gäster som är arriving eller waiting OCH inte redan blivit
   * greetade; hasBeenGreeted sätts av completeStaffTask('greet') så
   * en gäst bara blir greetad en gång per besök. Optionell så existerande
   * test-fixturer inte behöver uppdateras — läsare använder `!!guest.
   * hasBeenGreeted`.
   */
  hasBeenGreeted?: boolean;
  // ORDER 098 — simTime för senast utförd checkback (tillsyn) under
  // dining. `null` innan första besöket. `findTaskTarget('checkback')`
  // väljer dining-gäster där `simTime - (lastCheckbackAt ?? stateTime)
  // > CHECKBACK_COOLDOWN_SEC`, så en gäst blir behörig ~var 15:e
  // sekund från dining-inträdet. Nollas inte vid tillståndsbyte —
  // relevant bara i dining, ignoreras av andra staters logik.
  lastCheckbackAt: number | null;
  // ORDER 043 §6 economic-phenomenon flag. When true, the guest walks
  // to the entrance and turns back without sitting — the visible
  // reading of low economic capital ("guests leaving without sitting").
  // Decided at spawn time from the current economic capital value;
  // wired in arrivals.ts via maybeSpawnGuest.
  walkAwayOnArrival: boolean;
  // ORDER 111 §4 — Värdshus-mekaniken. Sätts när en gäst under
  // paying-transitionen (i värdshus) rullas som "stanna över natten".
  // Gästen försätts i state 'sleeping' istället för 'leaving';
  // dygnsrollovern behåller hen istället för att pruna; frukost-passet
  // (nästa morgon) plockar upp hen och slussar till 'leaving'.
  // Valfritt (undefined = false) så existerande testfixturer inte
  // behöver ändras; reducern läser med `?? false`.
  stayingOvernight?: boolean;
  // ORDER 393 Del 3 (Anders 2026-12-17) — sant när gästen kom på
  // gästspelskvällen OCH det fanns en bokning. Används vid rykt-sänkning
  // (GUEST_CHEF.expectationPenaltyFactor × 2 för gästspels-gäster som går
  // utan mat eller blir missnöjda).
  cameForGuestChef?: boolean;
  // ORDER 115 §2 — Food truck. Sätts när staff-task 'order' fullbordas
  // och maten lämnas över. Behåller värdet genom eating/leaving så
  // renderaren kan rita propen i gästens hand hela vägen ut ur scen.
  // Sträng-nyckel (matchar HandProp i ui/foodtruck/archetypes) så det
  // kan matcha arketypens prop OR en generisk foodtruck-portion.
  // Valfritt (undefined = ej mottaget) för bakåtkompat med tester.
  carrying?: string;
  // ORDER 187 — sällskap. `partyId` är en gemensam nyckel för gäster som
  // anländer tillsammans (par eller trio). `findFreeSeat` prioriterar
  // samma seat-grupp (samma bord eller bar-sektion) när en annan
  // party-medlem redan är seated, så en två-top inte splittras mellan
  // bar och långbord. Valfritt (undefined = solo, bakåtkompat med
  // existerande tester + tidigare guests-fixtures).
  partyId?: string;
  // ORDER 278 — gästens beställning, lagd när maten beställs (dining) och
  // betald när gästen betalar (guestOrders.ts). Klasser med paket.
  order?: { dishId: string | null; drinks: string[]; revenueSek: number };
  // ORDER 279 — "rätt svar ger högre dricks": extra andel av notan i
  // dricks, från raketer som gällde gästens bord.
  tipBonus?: number;
  // ORDER 319b — gästen ställde sig i kön efter ett samtal med en nyfiken (eller är vännen).
  fromCurious?: boolean;
  // ORDER 319b del 2 — stamgästen som kommer tillbaka efter ett rätt svar en tidigare kväll.
  curiousRegular?: boolean;
  // ORDER 334 B — stamgästen på Magasinsgatan, med sitt nummer i kvällens ordning (samma figur varje kväll).
  spotRegular?: number;
  // ORDER 319c — platsen där gästen äter vid vagnen (sim/truckLife.ts, nyckel i truckProps.ts EAT_SPOTS),
  // och om gästen lämnade skräp på bordet när det var mycket folk.
  truckSpot?: string;
  truckLitter?: boolean;
  // ORDER 290 — rätt och fel svar vid bordet: notan gånger 1 + billBonus.
  billBonus?: number;
  // ORDER 296 — hovmästarens vinbeslut: flaskan (sommeliern) eller husets vin (Per).
  hostDrink?: 'bottle' | 'house';
  // ORDER 298 — gästen har suttit vid ett bord i kväll (räknas i day.seatedTonight).
  seatedTonight?: boolean;
  // ORDER 299b — stämningens lyft av kunskap: raketsvaren flyttar det, och det
  // klingar av. Stämningen är nöjdheten plus lyftet (sim/guestMood.ts); ekonomin
  // läser bara nöjdheten.
  moodLift?: number;
  partySize?: number;
  // ORDER 260 — timing-diagnostik. Sätts när guest transitionerar in i
  // seated respektive dining. `orderCompleteAtSimTime − seatedAtSimTime`
  // ger tid-till-beställning per gäst — utnyttjad av mätning för att
  // avgöra om ett straff behövs eller inte. Valfria för bakåtkompat
  // med äldre testfixturer.
  seatedAtSimTime?: number;
  orderCompleteAtSimTime?: number;
  // ORDER 287a — gästens typ efter kapital (sim/guestTypes.ts). Sätts när
  // gästen kommer; saknas den (äldre fixturer) gäller plånboken ur fröet.
  guestType?: GuestType;
  // ORDER 292 — vågen gästen kom med (rush.ts), till exempel 'cars'.
  waveId?: string;
}

// ORDER 287a — gästerna med kapital (speldesign > Servicen > Gästerna).
export interface SustainabilityLevels { social: number; economic: number; ecological: number }

// ORDER 307 — turisterna, gourmeterna och affärsfolket vid vår dörr
// (konceptet och varukorgen); 'high' är byns betalningsstarka grupp och
// gästtypen i klasserna utan koncept.
export type GuestType = 'student' | 'middle' | 'high' | 'social' | 'billionaire' | 'tourist' | 'gourmet' | 'business';
export const GUEST_TYPE_IDS: readonly GuestType[] = ['student', 'middle', 'high', 'social', 'billionaire', 'tourist', 'gourmet', 'business'];

// ORDER 287a — kvällens bokningsbok (Designs skärm 1): väntade gäster per
// typ, gästen med socialt kapital, de utan bokning, och om miljardären är
// i byn och väljer spelarens krog. Låses när dörrarna öppnar.
export interface GuestBooking {
  dayNumber: number;
  counts: { student: number; middle: number; high: number };
  // Gästen med socialt kapital: index i strängtabellens namnlista.
  social: { nameIndex: number } | null;
  walkIns: number;
  total: number;
  billionaireInTown: boolean;
  billionaire: boolean;
  // ORDER 292 — gårdagens svar: bokningar per raketens spår (sim/nextDay.ts).
  answers?: Array<{ track: 'sommellerie' | 'kok' | 'service'; n: number }>;
  // ORDER 307 — kvällens koncept ur varukorgen (sim/goods.ts), i klasserna med lagerpaket.
  concept?: import('../sim/goods').Tier | null;
  // ORDER 334 — stamgästerna på Magasinsgatan och byborna på AW i kväll (ingår i counts.middle).
  regulars?: number;
  afterWork?: number;
}

// ORDER 287a — vad miljardären gjorde i kväll.
export interface BillionaireVisit {
  guestId: string;
  billSek: number;
  treated: boolean;
  glasses: number;
}

export type SustainabilityDirection =
  | 'stabil'
  | 'förbättras'
  | 'försämras'
  | 'kritisk';

export interface SustainabilityCondition {
  value: number;
  direction: SustainabilityDirection;
  cause: string | null;
  consequence: string | null;
  lastChangeAt: number;
}

export type ScenarioChoice = 'A' | 'B' | 'C';

// ORDER 042 §3.3: the scenario walks through discrete phases so the
// difficulty wager (§4.3) is captured before the situation is revealed
// (§4.2). `awaitingChoice` is retained as a derived convenience for
// the arrivals suspension check in the reducer and its existing tests;
// it equals `phase === 'situation'`.
//
// ORDER 048 §5 — new 'question' phase inserted BETWEEN 'resolving' and
// 'settled' when the chosen choiceSpec has a professionalQuestion. On
// ANSWER_QUESTION the phase drops back to 'resolving' and continues
// through the normal settle window.
//
// ORDER 048 §5 amendment (2026-08-10): the previous 'difficulty' phase
// (self-reported confidence) is retired. It asked about feeling
// instead of knowledge, arrived without context, and produced no
// outcome. The slot between subject and situation is reserved for
// the real professional questions coming from ORDER 049 §5.1's bank —
// same shape (a beat between framing and choosing), replaced by
// something that actually reads what the player knows.
// ORDER 234 — inline-typerna nedan är re-definierade från sina
// primärmoduler (`../simulation/anchors.ts`, `../knowledge/questionFormats.ts`)
// för att låta `PendingQuestion` bära dem utan att skapa cirkulärt
// import-beroende (types.ts är rot; både source-modulerna importerar
// härifrån). Om unionerna växer måste båda ställena hållas i synk;
// för Cycle-1 är listorna små och stabila.
export type AnchorId =
  | 'greet'
  | 'order'
  | 'setDown'
  | 'requestCheck'
  | 'pay';

export type QuestionAsker =
  | 'kock'
  | 'sommelier'
  | 'gäst'
  | 'värd'
  | 'servitör'
  | 'lärling';

export type ScenarioPhase =
  | 'idle'
  | 'subject'
  | 'situation'
  | 'resolving'
  | 'question'
  // ORDER 234 — post-answer förklarings-fas. Träder mellan 'question'
  // och 'settled' (för scenariofrågor) ELLER 'question' → direkt
  // 'idle' (för anchor-frågor). Renderar överlägget kvar med
  // spelarens val, rätt svar, och FÖRKLARING-texten från
  // QuestionAnchor. Stängs via ACK_QUESTION_EXPLANATION-action.
  | 'question-explanation'
  | 'settled';

// ORDER 048 §5 — the professional question currently awaiting a
// player answer. A subset of the spec's ProfessionalQuestion so
// state stays portable (no function refs, plain-object per §11.1).
//
// ORDER 049 §7 step 3 (2026-08-10) — extended with source-of-truth
// fields so bank-drawn questions carry their citation into the
// overlay and the post-answer stream line. Hand-authored questions
// leave the source-* fields undefined; bank picks populate them.
export interface PendingQuestion {
  body: string;
  options: readonly {
    label: string;
    correct: boolean;
    consequenceLine?: string;
  }[];
  senderRole: StaffRole | null;   // overrides scenario sender for the question
  // ORDER 234 — scenarioId + choice är optionella. För scenariofrågor
  // (ORDER 048 §5) kvarstår de så pathen genom answerProfessionalQuestion
  // kan slå upp specen. För anchor-frågor (ORDER 234) sätts de INTE —
  // frågan står på egna ben, kredit ges direkt via ACCUMULATE_KNOWLEDGE
  // med amount 0.05 (samma storlek som scenario-bank per scenarios.ts:317).
  scenarioId?: string;
  choice?: ScenarioChoice;
  // Bank-only fields. When the question was drawn from the bank,
  // these carry the citation the answer is grounded in per §3.1.
  sourceBankId?: string;
  sourceArticleTitle?: string;
  sourceArticleUrl?: string;
  sourceCitation?: string;
  // ORDER 234 — anchor-fråge-fält. `anchorId` markerar frågan som en
  // anchor-fråga (för routing i answerProfessionalQuestion). `explanation`
  // är FÖRKLARING-texten som visas i phase='question-explanation'.
  // `askerRole` (QuestionAsker, inte StaffRole) täcker 'sommelier' och
  // 'gäst' som scenariofrågors StaffRole inte kan bära; overlay:et
  // läser detta FÖRE senderRole. `axis`+`track` sätter destinationen
  // för ACCUMULATE_KNOWLEDGE-dispatchen vid rätt svar. `lastAnswerIndex`
  // + `lastAnswerCorrect` sätts av ANSWER_QUESTION för
  // 'question-explanation'-fasens rendering.
  anchorId?: AnchorId;
  explanation?: string;
  askerRole?: QuestionAsker;
  axis?: KnowledgeAxis;
  track?: YrkesSpar;
  lastAnswerIndex?: number;
  lastAnswerCorrect?: boolean;
}

export interface ScenarioState {
  hasAutoTriggered: boolean;
  active: boolean;
  phase: ScenarioPhase;
  awaitingChoice: boolean;
  choice: ScenarioChoice | null;
  choiceAt: number | null;
  spawnedRemaining: number;
  nextSpawnAt: number;
  visibleGuestIds: string[];
  // ORDER 047 §6 unused reservation; the actual policy-change list
  // lives on DayState (see morningPolicyChanges).
  // ORDER 043 v3 §7 chain — theme drawn at trigger time (before the
  // player sees the scenario), consumed at resolve to move the themed
  // capital and pay out any standing wager. Null between scenarios
  // and during the resting phases.
  drawnTheme: SustainabilityKey | null;
  // ORDER 043 v3 §10 step 5 — id of the scenario spec chosen at
  // trigger from the drawn theme (see scenarios.ts). The overlay
  // reads strings, choice labels, mentor lines, etc. from the spec.
  // Null between scenarios; set at triggerScenario.
  scenarioId: string | null;
  // ORDER 048 §4 — the team member "sending" this scenario. Role
  // determines the sender-prefix on the subject-body; memberId lets
  // future work (professional questions, evaluate-answer per role)
  // attribute the interaction to a specific person. Null between
  // scenarios and when the team is empty.
  senderRole: StaffRole | null;
  senderMemberId: string | null;
  // ORDER 048 §5 — set when the chosen choiceSpec had a
  // professionalQuestion. Non-null during phase 'question'; cleared
  // on ANSWER_QUESTION. `senderRole` here overrides the scenario
  // sender for the question (e.g. main scenario sender Värden,
  // question sender Kocken for a kitchen question).
  pendingQuestion: PendingQuestion | null;
  // Populated by the reducer when the scenario transitions to
  // `settled`. Rendered as an in-world text bubble by MentorComment;
  // per CAMERA_AND_GAMEPLAY_BIBLE §8.1 this must not be a modal.
  mentorComment: string | null;
  mentorCommentAt: number | null;
}

export interface Resident {
  id: string;
  splineId: number;
  progress: number;
  speed: number;
}

export interface Pedestrian {
  id: string;
  role: 'boende' | 'student' | 'besökare' | 'gäst' | 'leverantör';
  intent: string;
  destination: 'vinbar' | 'café' | 'bageri' | 'hotell' | 'campus';
  splineId: number;
  progress: number;
  speed: number;
}

export interface DeliveryVehicle {
  id: string;
  progress: number;
  active: boolean;
  cooldown: number;
}

// ORDER 043 v3 §2 — the day as the unit of play. Cycle-1 scope
// (v3 §10 step 1): morning / lunch / dinner only; night deferred.
//
// Five phases so each service has its own bracket:
//   morning   — pre-lunch, player picks lunch length (or skips)
//   lunch     — service running
//   afternoon — pre-dinner, player picks dinner length
//   dinner    — service running
//   evening   — brief close, auto-advances to next day's morning
export type DayPeriod =
  | 'morning'
  // ORDER 111 §4 — Värdshus-pass mellan morning och lunch när det finns
  // gäster som stannat över natten (guest.stayingOvernight === true).
  // Enkel form: passet plockar upp sleeping-gäster och slussar dem till
  // 'leaving'. Restaurant/foodtruck hoppar direkt från morning → lunch.
  | 'breakfast'
  | 'lunch'
  | 'afternoon'
  | 'dinner'
  | 'evening';

// Player-chosen service length range per v3 §2 ("between roughly 3
// and 30 minutes"). Kept as a min/max pair here rather than a fixed
// step set so a future order can loosen or step the picker without
// touching the reducer's clamping.
export const SERVICE_LENGTH_MIN_MINUTES = 3;
export const SERVICE_LENGTH_MAX_MINUTES = 30;

// ORDER 045 — weather conditions for a service window. Deterministic
// per (rngState + dayNumber + service) so the same seed yields the
// same evening. Affects arrivals (warm & still lifts demand, cold &
// windy drops it), the derivation of guests already-waiting at the
// doors, and the outdoor-terrace viability call.
export type PrecipitationKind = 'none' | 'drizzle' | 'rain' | 'snow';
export type CloudCover = 'clear' | 'partly' | 'overcast';

export interface WeatherConditions {
  tempC: number;                  // rounded to whole degrees
  windMS: number;                 // rounded to 1 decimal
  precipitation: PrecipitationKind;
  cloudCover: CloudCover;
  // Derived: outdoor terrace viable if warm-ish + not too windy + no rain.
  outdoorViable: boolean;
}

// ORDER 045 outer-world factors. Rare per-service events that
// modulate arrivals, waiting count, revenue, or delivery cadence.
// Each factor has a fire rate (Bernoulli per service) and one or
// two realisations picked when it fires. Kind alone is stored on
// state; labels + multipliers live in worldFactors.ts so state
// stays portable (§11.1).
export type WorldFactorKind =
  | 'konjunktur_uppgang'
  | 'konjunktur_nedgang'
  | 'vagarbeten'
  | 'sasong_turism'
  | 'sasong_semester'
  | 'evenemang_festival'
  | 'evenemang_hockey';

export interface ActiveWorldFactor {
  kind: WorldFactorKind;
}

// ORDER 043 Addendum B — one guaranteed prep event slot. Two of
// these are scheduled per service at fixed offsets into the prep
// window. `kind` is chosen at OPEN_SERVICE (round-robin across the
// three prep kinds); polarity is decided at fire time from team
// competence for that kind's axis.
export interface PrepFloorSlot {
  dueAt: number;
  kind: 'prep_kitchen' | 'prep_room' | 'prep_delivery';
}

export interface DayState {
  dayNumber: number;               // 1-indexed
  period: DayPeriod;
  periodStartAt: number;           // simTime when this period began
  // Set at OPEN_SERVICE; cleared at close. Null between services and
  // during morning/afternoon/evening.
  currentServiceLengthMinutes: number | null;
  // Random count computed at OPEN_SERVICE, weighted by service length
  // (v3 §2 "scenario count is random, weighted by service length —
  // never a fixed cadence"). Consumed by scenarioTriggerTimes below.
  scenariosPlanned: number;
  scenariosFiredThisService: number;
  // ORDER 043 v3 step 5b — scheduled scenario firing times (absolute
  // simTime), spread across the service window with jitter so cadence
  // is felt as rhythm rather than metronome. Populated at OPEN_SERVICE
  // from scenariosPlanned; consumed head-first as advanceTick fires
  // each scenario. Cleared on any period transition + on SKIP_LUNCH.
  scenarioTriggerTimes: number[];
  // ORDER 045 opening image — set at OPEN_SERVICE to simTime +
  // OPENING_DURATION_SEC. Weather + waiting-count briefing sits
  // over the room during this window. When simTime crosses this
  // timestamp, the opening ends and prep begins.
  openingEndsAt: number | null;
  // ORDER 171/263 — ögonblicket dörrarna öppnar (hette prepEndsAt).
  // Sätts vid OPEN_SERVICE till simTime + OPENING_DURATION_SEC +
  // PREP_DURATION_SEC för klasser med mise en place, annars utan prep.
  // Prep-fasen är [openingEndsAt, doorsOpenAt]: inga ankomster, inga
  // scenarier. Nollas när dörrarna öppnat; carryover-kontrollen körs då.
  // Samma ögonblick, ett namn — som ORDER 144 (två matsalar) och 149.
  doorsOpenAt: number | null;
  // ORDER 267 — minuter med öppna dörrar denna service (längden minus
  // öppningsbilden och mise en place). Marknadens gäster för dagen
  // fördelas över dem (arrivals.ts arrivalProbability).
  doorsOpenMinutes?: number;
  // Number of ignorance-tagged prep events fired during the current
  // prep window. Read at prep-end to decide whether to schedule a
  // carryover bottleneck event ~13 min into service.
  prepIgnoranceCount: number;
  // ORDER 043 Addendum B — the prep floor. Two guaranteed prep
  // events per service, scheduled at fixed offsets into the prep
  // window. Polarity picked at fire time from team competence for
  // the kind's axis: > 0.5 → positive (prep going well), else →
  // ignorance (prep going wrong). Ensures a strong team's mise en
  // place doesn't read as silent. Consumed head-first.
  prepFloorSchedule: PrepFloorSlot[];
  // ORDER 045 — the evening's weather. Generated at OPEN_SERVICE.
  weather: WeatherConditions | null;
  // Number of guests already outside when the opening panel appears,
  // derived from reputation × weather × world factors. They spawn as
  // arrivals the moment the prep window closes ("doors open").
  waitingAtOpening: number;
  // Set once at prep-end so the door-opening waiting-spawn only fires
  // once, not every tick after prep closes.
  doorsOpenedThisService: boolean;
  // ORDER 045 outer-world factors — 0-N per service, rolled at
  // OPEN_SERVICE. Empty on most evenings; the outer world reports
  // in ~37 % of services (any factor firing). Cleared on close.
  worldFactors: ActiveWorldFactor[];
  // ORDER 047 §6 — policy changes made during THIS morning (cleared
  // on day advance, kept alive through the day's services so the
  // evening account can reference them). Each entry is a hand-written
  // observer-voice line synthesised at SET_POLICY time. Consumed:
  //   - at OPEN_SERVICE, one pendingOutcome per change fires ~5 s
  //     past prep-end so the stream names the change when it lands.
  //   - at evening account, prepends a sentence about the morning
  //     change (if any) to the branch's paragraph.
  morningPolicyChanges: string[];
  // ORDER 264 — paviljongsbesök i dag. Varje besök tar en schemaplats
  // (speldesign > Öva och pröva), delade med morgonens satsningar.
  pavilionVisitsToday?: PavilionKey[];
  // ORDER 264 — spelaren har valt att gå vidare till nästa morgon.
  eveningEndRequested?: boolean;
  // ORDER 289 — kvällens skärm i tur och ordning: sopbilen, kvällens
  // resultat, lärdomen, berättelsen. Sätts när servicen stänger; går bara
  // framåt (EVENING_STEP), så att en omritning eller ett dubbelklick inte
  // hoppar över kvällens resultat (provspel av 285).
  eveningStep?: 'waste' | 'transfer' | 'result' | 'compare' | 'lesson' | 'story' | 'fika' | 'offer' | 'shop' | null;
  // ORDER 265 — dagens ankomster, mot marknadens tak (dailyGuestCap).
  arrivalsToday?: number;
  // ORDER 288 — turisterna från bussen (ingår i arrivalsToday men inte i
  // byns pool, sim/village.ts poolArrivals), och byns avisering.
  touristsToday?: number;
  // Byns händelser i kväll som redan har hänt (bussens avisering och val).
  villageEvents?: string[];
  villageNotice?: { kind: 'busAnnounce' | 'busChose'; at: number; tourists: number; venueId: string | null; arriveMinute: number } | null;
  // ORDER 266 — nöjda gäster totalt när servicen öppnade (kvällsberättelsen).
  happyAtServiceStart?: number;
  // ORDER 266 — stationernas lägsta mise en place under kvällen (hygien,
  // inspektion). Nollställs när servicen öppnar.
  minStationsReadiness?: number;
  // ORDER 046 §1 — set true when a collapse roll fires during this
  // service. Blocks the collapse tick from firing twice in the same
  // service; read by the evening-account panel to pick the collapsed
  // branch. Cleared on service open.
  serviceCollapsed: boolean;
  // Which competence axis was weakest at the moment of collapse
  // (scientific / cultural / practical). Null when no collapse has
  // fired this service. Consumed by the evening-account panel and
  // future scenarios that want to reference the specific failure.
  collapseAxis: 'scientific' | 'cultural' | 'practical' | null;
  // ORDER 046 §3 — snapshots of state.revenue and state.cost at
  // OPEN_SERVICE, so the evening-account panel can compute this
  // service's net take by subtraction. Null between services.
  revenueAtServiceStart: number | null;
  costAtServiceStart: number | null;
  // ORDER 050 §7 step 3 (2026-08-10) — running total of tick-driven
  // ingredient/staff-per-minute cost accrued during the current
  // service. Reset to 0 at OPEN_SERVICE; posted as one 'ingredient'
  // ledger line at lunch→afternoon / dinner→evening close, then
  // reset. Distinct from state.cost (which also carries agency,
  // wage, interest, buyout) so the ledger line is clean.
  serviceIngredientAccrued: number;
  // ORDER 073 (M3) — idle-period ingredient/staff cost accrued
  // outside service (morning, opening, prep, afternoon, evening).
  // Posted as one 'other' ledger line at day rollover and reset.
  // Necessary for DoD 3 reconciliation: state.cost accumulates all
  // tick cost regardless of period; without this the ledger would
  // undercount by the per-day idle cost (~100-200 SEK/day).
  idleCostAccrued: number;
  // ORDER 050 §7 step 3 (2026-08-10) — cover count for the current
  // service. Incremented each time a guest transitions into 'paying';
  // read at service close to enrich the revenue ledger line's cause
  // text ("Lunch revenue (28 covers)"). Reset with serviceIngredientAccrued.
  serviceCovers: number;
  // Reputation at the moment OPEN_SERVICE was dispatched — the
  // evening account uses this to say "kvällen bevarade ryktet" vs
  // "ryktet gick tillbaka" without surfacing the number itself.
  reputationAtServiceStart: number | null;
  // ORDER 394 Del 1 (Anders 2026-12-17) — ackumulerad operativ ryktesändring
  // under kvällen (happy/unhappy-gäster + queue/team-strain). Serious events
  // (inspektion, mögel, utgången vara, gästspel-förväntan) räknas inte in.
  // Vid service-close klampas till ±REPUTATION.eveningCap och eventuell
  // excess revertas från state.reputation. Nollställs vid OPEN_SERVICE.
  eveningRepOpDelta?: number;
  // ORDER 309b — ryktet i kvällens koncept (state.reputationByTier[booking.concept],
  // skalan 0–1) när servicen öppnade. Recensioner i morse visar "Ryktet som
  // bistro" ur det. Null i klasserna utan koncept och innan servicen öppnat;
  // står kvar efter stängningen (till nästa dag) så att morgonen kan läsa det.
  conceptReputationAtServiceStart?: number | null;
  // ORDER 228 (etapp A) — snapshot av kunskapskapital vid OPEN_SERVICE
  // så kvällsavräkningen kan visa dagens förändring per axel (per DoD
  // A.1: "förändring i kunskapskapital"). Null mellan services, samma
  // som revenue/cost/reputation-snapshotarna. Optionellt fält för
  // bakåtkompat med test-fixturer skrivna före ORDER 228.
  knowledgeCreditsAtServiceStart?: KnowledgeCredits | null;
  // ORDER 230 — snapshot vid dagens start (rollover → morning). Läses
  // av computeMetrics för kvällsavräkningen så "dagens tal" täcker
  // BÅDA services + idle-kostnaderna mellan dem, till skillnad från
  // *AtServiceStart som skrivs över vid dinnerns OPEN_SERVICE och
  // därför bara reflekterar dinner-delen (bekräftat i rekognosering
  // 2026-09-21: lunchens 5 355 kr försvinner ur metrics för seed=42).
  // *AtServiceStart lämnas orörda — de används fortfarande av
  // pickBranch (`eveningAccount.ts:47-64`) som fattar branch-val per
  // service, inte per dag.
  revenueAtDayStart?: number | null;
  costAtDayStart?: number | null;
  reputationAtDayStart?: number | null;
  knowledgeCreditsAtDayStart?: KnowledgeCredits | null;
  // ORDER 285 — social och ekologisk hållbarhet vid dygnets gryning, till
  // kvällens resultat (eveningResult.ts).
  capitalsAtDayStart?: { social: number; ecological: number } | null;
  // ORDER 285 — kassan vid dygnets gryning: kvällens resultat visar kassans
  // förändring, med morgonens inköp (som kvällsavräkningen räknar som tillgång).
  cashAtDayStart?: number | null;
  // ORDER 292 — lönerna, räntan och satsningarnas följd är dragna vid stängningen.
  dayEndCharged?: boolean;
  // ORDER 289 — när köket tog slut på mat (klockslag) och hur många gäster
  // som gick utan mat, till rådet efter kvällen.
  foodOutClock?: string | null;
  soldOutGuests?: number;
  // ORDER 234 — anchor-fråge-picker rate-limit-räknare.
  // `anchorQuestionsFiredThisService` reset:as vid OPEN_SERVICE (samma
  // sitrs som `scenariosFiredThisService`); räknar bara anchor-frågor,
  // rör INTE scenariosFiredThisService (VO 2026-09-21 villkor 2).
  // `lastAnchorQuestionAt` = simTime för senaste anchor-fråga; används
  // av pickern för 3-min-gap. `firedAnchorQuestionIdsToday` reset:as
  // vid dygnsrollover; hindrar att samma fråga upprepas samma dag.
  // Alla tre optionella för bakåtkompat med testfixturer skrivna före
  // ORDER 234.
  anchorQuestionsFiredThisService?: number;
  lastAnchorQuestionAt?: number | null;
  firedAnchorQuestionIdsToday?: readonly string[];
  // ORDER 235 — simTime för senaste scenario-auto-fire. Läses av
  // anchor-pickern för 3-min-buffer EFTER scenario ("scenariot har
  // företräde, inget ankare inom 3 min efter"). Sätts i advanceTick
  // vid scenario-auto-fire (INTE vid manuell TRIGGER_SCENARIO — den
  // vägen är för tester och playtest-tangent, oberoende av picker-
  // gaten). Reset:as vid OPEN_SERVICE + dygnsrollover. Optionellt
  // för bakåtkompat.
  lastScenarioAt?: number | null;
  // ORDER 075 (M2) — today's picked activity ids. Set in the morning
  // via PICK_ACTIVITY; cleared at day rollover. Length capped at
  // MAX_ACTIVITIES_PER_DAY = 3 in the reducer.
  pickedActivityIds: string[];
  // ORDER 076 (M6) — capital drawn by the last resolved scenario
  // this day. Read by computeEveningAccount → pickParagraph so
  // the evening account paragraph reflects which theme moved.
  drawnCapital: SustainabilityKey | null;
  // ORDER 076 (M6) — choice made on the last resolved scenario this
  // day. Same drawn capital reads differently depending on whether
  // the proprietor engaged the demanding way (A), the generous way
  // (B), or sidestepped (C); the paragraph selector uses this to
  // produce A/B/C textual divergence at same seed.
  lastScenarioChoice: 'A' | 'B' | 'C' | null;
  // ORDER 077 §4 (M4) — plates-remaining reading per dish on today's
  // menu. Recomputed after every stock draw. Read by
  // PlatesRemainingPanel + the running-out check at guest-pay tick.
  platesRemaining: Record<string, number>;
  // ORDER 077 §4 (M4) — dish ids that ran out this service. Used to
  // stop the running-out event firing more than once per dish per
  // service (§7 report gate). Cleared at OPEN_SERVICE.
  stockOutEvents: string[];
  // ORDER 078 (M5) — per-item mise en place readiness in [0, 1],
  // fixed at doors-open per the report gate §2 formula. Empty
  // before doors open (morning / opening / prep); populated for
  // the whole service. Cleared at OPEN_SERVICE. Five items:
  // ice, napkins, cutlery, stations, garnish.
  prepReadiness: Record<string, number>;
  // ORDER 078 (M5) — service rhythm reading in {green, amber, red},
  // recomputed each tick during service as the worst puck this
  // tick (min-over-staff loads mapped to colour). Read by the
  // staff-puck colour ring in the room, not by any panel. Null
  // outside service.
  serviceRhythm: 'green' | 'amber' | 'red' | null;
  // ORDER 079 §3 (M4a) — per-service counters for substitute and
  // walkout events. Persistent across the ring-buffered eventStream
  // (which purges at 40 entries) so the DoD assertion and any
  // future ledger/analytics panel can read a stable count. Reset
  // at day rollover with the rest of DayState.
  substitutedCount: number;
  walkedCount: number;
  // ORDER 296b — gäster som kom när kön var full och valde en annan krog.
  turnedAwayFull?: number;
  // ORDER 296b — DJ:ns sena runda: när, hur många glas och vad den sålde.
  djRoundAt?: number | null;
  djRoundGlasses?: number;
  djRoundSek?: number;
  // ORDER 296 — mise en place efter inköpen (sim/miseEnPlace.ts): den extra
  // handen på morgonen, och behovet, det som hanns och eftersläpet (spelminuter).
  prepHand?: boolean;
  /** ORDER 332 C — gäster som gick ur kön vid vagnen i regnet i kväll (service.ts, balance.ts RAIN_QUEUE_BALANCE). */
  truckRainLeavers?: number;
  /** ORDER 331 C — det värden bjöd på eller sålde in (sim/hostPins.ts), till scenen: bärs till bordet. */
  hostCarries?: { id: string; guestIds: string[]; carry: 'glass' | 'plate' }[];
  /** ORDER 331 B — den extra handen kommer från fikats svar (redan betald). */
  prepHandFromFika?: boolean;
  prepNeedMin?: number;
  prepCapacityMin?: number;
  prepBacklogMin?: number;
  // ORDER 298 — gästerna som satt vid ett bord i kväll: det som räknas i
  // ekonomin, byn och bandet (det som räknas ska synas).
  seatedTonight?: number;
  // ORDER 303 C — kvällens svar till morgonens recension (Recensioner i
  // morse), och ordet på gatan samma kväll (−/+ dragningskraft, klingar av).
  answerReviews?: AnswerReview[];
  // ORDER 303 B — gästerna som var minst nöjda när de betalade (placeringen i byn).
  contentTonight?: number;
  // ORDER 303 C — gårdagens kväll som byn såg den (sim/morningReview.ts).
  morningReview?: import('../sim/morningReview').MorningReview | null;
  streetWord?: number;
  streetWordAt?: number;
  // ORDER 298b — kvällens sällskap mot golvet (balance.ts GUEST_FLOOR), och
  // provsmakningens sällskap som har kommit (räknas inte mot golvet).
  partiesTonight?: number;
  tastingPartiesTonight?: number;
  // ORDER 296 — kockens bord i kväll: sällskapets nyckel (förmågan chefsTable).
  chefsTableParty?: string | null;
  // ORDER 296 — hovmästarens Ge bord: bordet spelaren valde för sällskapet.
  seatHint?: { key: string; seats: readonly number[] } | null;
  // ORDER 296 — hovmästarens nålar och den flyttade personalen (sim/hostPins.ts).
  pins?: import('../sim/hostPins').PinsState;
  // ORDER 319b — de nyfikna vid foodtruckens lucka (sim/curious.ts), och notorna från dem i kväll.
  curious?: import('../sim/curious').CuriousState;
  curiousRevenueSek?: number;
  // ORDER 319b del 2 — varav stamgästerna som kom tillbaka.
  curiousRegularRevenueSek?: number;
  // ORDER 334 B — stamgästerna som kommit till vagnen i kväll (strategic/simulation/guestTypes.ts).
  regularsTonight?: number;
  // ORDER 339 C — beläggningen i kväll: spelminuterna rummet varit halvtomt, och beläggningen summerad över minuterna
  // (medel = occupancyMinutes / servedMinutes), från EMPTY_ROOM.fromMinute.
  emptyRoomMinutes?: number;
  // ORDER 340 D — det tomma rummets del av rummets stämning (roomMoodLift), mellan EMPTY_ROOM.floor och 0.
  emptyRoomLift?: number;
  occupancyMinutes?: number;
  servedMinutes?: number;
  // ORDER 319c — livet vid vagnen i kväll: vädret, skräpet på borden och medhjälparens rundor (sim/truckLife.ts).
  truck?: import('../sim/truckLife').TruckDayState;
  helpZone?: { zone: 'bar' | 'floor' | 'lounge'; until: number } | null;
  // ORDER 296 — gästen med socialt kapital som gick missnöjd till en rival.
  socialWalkout?: { rivalId: string; at: number; nameIndex: number } | null;
  // ORDER 296 — födelsedagspaketet sålt i kväll (förmågan birthday).
  birthdayPackageSek?: number;
  // ORDER 277 — sällskap som har en flaska på bordet i kväll (den räcker
  // till hela bordet). Nollas med resten av dagen.
  bottlePartyIds?: string[];
  // ORDER 278 — kvällens dricks i kronor, och tidpunkterna (spelsekunder)
  // för slumpens händelser i kväll.
  tipsSek?: number;
  chanceTimes?: number[];
  // ORDER 280 — till sopbilen: serverade rätter, glas ur flaskor, om
  // något köpts i dag, och om svinnet redan är avräknat.
  portionsServed?: number;
  bottleGlassesPoured?: number;
  stockBoughtToday?: boolean;
  // ORDER 360R — foodtruckens lager (portioner i partier med inköpsdag och sista kväll;
  // sim/truckInventory.ts). Används bara när economy.businessClass === 'foodtruck'.
  truckInventory?: import('../sim/truckInventory').TruckInventory;
  // ORDER 360R — klockslaget när vagnens lager tog slut och ryktet föll (till bokslutet).
  truckSoldOutAt?: string | null;
  // ORDER 389F.1 (Anders 2026-12-16) — kapaciteten per halvtimmesruta: antal
  // gäster som anlänt till vagnen i varje cell (index 0..CLOCK.cells-1).
  truckCellArrivals?: Record<number, number>;
  // ORDER 389G follow-up (Anders 2026-12-16) — sätts när VillageLife har pushat
  // minst en truckarrival denna kväll. Då skippar maybeSpawnGuest sin egen
  // spawn för foodtruck, så byn-flödet är ensam källa (pricken, figuren och
  // gästen är samma person; 389F §9-10).
  truckByVillageLife?: boolean;
  // ORDER 390C (Anders 2026-12-16) — morgonens kort-datum-erbjudande från
  // leverantören. Dras per morgon med sannolikhet SHORT_DATE.offerChance.
  // Spelaren kan köpa via BUY_SHORT_DATE-actionen. Nollställs vid dagsrollover.
  // ORDER 390 k5 §2 — pack 'large' (20) eller 'xlarge' (40). portions är
  // explicit så vi inte behöver rekonstruera ur truckPackDetails.
  shortDateOffer?: { pack: 'small' | 'large' | 'xlarge'; portions?: number; discount: number } | null;
  // Portioner köpta som kort datum i dag (sätts vid BUY_SHORT_DATE).
  shortDatePurchasedPortions?: number;
  // Kort-datum-portioner sålda och slängda i kväll (för bokslut och harness).
  shortDateSoldPortions?: number;
  shortDateWastedPortions?: number;
  // ORDER 390 k5 §1 (Anders 2026-12-16) — portioner serverade med gårdagens bröd
  // (bread lot bought on an earlier day). Visas i bokslutet som "N portioner
  // med gårdagens bröd". Satisfaction × TRUCK_INVENTORY.staleBreadSatisfaction.
  staleBreadServed?: number;
  // ORDER 392 del 1 (Anders 2026-12-17) — kvällens svinnandel (inköpsvärde
  // slängt / förbrukat + slängt, i kr). Visas i bokslutet som fakta bredvid
  // köksprocenten. Räknas i reducern efter settleTruckWaste.
  wasteShare?: number;
  // ORDER 394 Del 2 (Anders 2026-12-17) — portioner/kostnad som spelaren
  // själv slängt i morse (DISCARD_TRUCK_LOT). Räknas in i wasteShare vid
  // service-close så att slängt gårdagens bröd syns i eko och svinnandel.
  discardedGoodsSek?: number;
  discardedFeeSek?: number;
  // ORDER 393 Del 1 (Anders 2026-12-17) — walker-omval: när en walker byter
  // venue via bestVenueForGuestType. switchedFromPlayer = planerade för spelaren
  // men valde rival. switchedToPlayer = planerade för rival men valde spelaren.
  // Gör gäst-invarianten synlig: plannedWalkers = seated + walked +
  // switchedFromPlayer − switchedToPlayer.
  switchedFromPlayer?: number;
  switchedToPlayer?: number;
  // ORDER 391B (Anders 2026-12-17) — aktiva marknadsföringskanaler denna
  // kväll. Varje post anger kanal, totalt spenderat idag (kr) och vilken dag
  // kampanjen bokfördes. Effekten verkar flera kvällar enligt
  // CAMPAIGNS.channels[kanal].verkansKvallar.
  campaignsToday?: { channel: 'posters' | 'shortVideo' | 'imageFeed' | 'dagbladet'; amountSek: number }[];
  // ORDER 389G §8 (Anders 2026-12-16) — byns walkers som simuleringens
  // tillstånd. Reducern (tickVillageWalkers i sim/villageWalkers.ts) föder,
  // flyttar, låter omval ske, och materialiserar sim.guests. VillageLife läser
  // och ritar bara. Så harnessen och spelet går samma väg och kvällen blir
  // deterministisk över bildfrekvens och tab-visibility (Vision kvarteren §5).
  villagePlan?: import('../sim/villageWalkers').SimWalkerPlan[];
  villagePlanForDay?: number;
  villagePlanConsumed?: number;
  villageWalkers?: import('../sim/villageWalkers').SimWalker[];
  villageArrived?: Record<string, number>;
  villageWalkersLastRunAtMin?: number;
  // ORDER 389 (Anders 2026-12-16) — spelarens drag mitt i kvällen (389C).
  // Varje drag kan göras en gång per kväll och har en kostnad/följd (balance.ts TENSION).
  tensionMoves?: {
    rushBuyAt?: number | null;          // simTime när Skicka efter mer dispatchades
    rushBuyArrivesAt?: number | null;   // simTime då småpacket kommer (delay i halvtimmesrutor)
    tellQueueAt?: number | null;        // simTime när Säg till kön dispatchades
    halfPortionAt?: number | null;      // simTime när Dela de sista dispatchades
    // ORDER 389F k4 §2 — antal gäster som fått halv portion sedan halfPortionAt.
    // Max 2 × TENSION.halfPortionMax (10). När taket nås slutar halveringen.
    halfPortionServed?: number;
  };
  // ORDER 318 — dagens inköp per vara: portioner per rätt, glas per dryck
  // (morgonens Inköp i dag; det som står i lager sedan förut räknas inte).
  boughtToday?: Record<string, number>;
  // ORDER 315b del 2 — gårdagens nivå (varukorgen), så att morgonen kan visa
  // brickan "Från i dag: {nivå}" när nivån ändras (Designs D7 venueTier.ts).
  conceptYesterday?: 'enkel' | 'bistro' | 'soigne' | null;
  wasteSettled?: boolean;
  // ORDER 280 — lagret när dörrarna öppnade (rättens portioner, dryckens
  // glas) och den nivå varningen senast gällde (Designs L1).
  stockAtOpen?: Record<string, number>;
  stockWarned?: Record<string, 'low' | 'out'>;
  // ORDER 287a — kvällens bokningsbok, gästerna och intäkten per typ,
  // gästen med socialt kapital och miljardären.
  booking?: GuestBooking;
  guestTypeArrivals?: Partial<Record<GuestType, number>>;
  guestTypeRevenue?: Partial<Record<GuestType, number>>;
  // ORDER 291 — notorna per gästtyp i kväll (snittnotan = intäkt / notor).
  guestTypeBills?: Partial<Record<GuestType, number>>;
  socialGuest?: { guestId: string; outcome: 'good' | 'bad' | 'neutral' | null } | null;
  billionaireVisit?: BillionaireVisit | null;
  // ORDER 290 — kvällens ekonomi: insatsen när dörrarna öppnade, kassan
  // då, kvällskassan vid stängning och överföringen till företagskontot.
  stake?: EveningStake | null;
  stakeShownAt?: number | null;
  cashAtDoorsOpen?: number | null;
  tillAtClose?: number | null;
  transfer?: EveningTransfer | null;
  // ORDER 290 (Designs serviceläget) — notorna i kväll, och klockslaget när
  // kvällskassan passerade insatsen.
  billsTonight?: number;
  tillPassedAt?: string | null;
  // ORDER 291 — råvarorna som betalas när gästen betalar (klasser utan paket).
  ingredientPaidTonight?: number;
  // ORDER 290 — händelser i rummet efter svaren (över bordet).
  roomReactions?: RoomReaction[];
  // ORDER 299 — det senaste raketsvarets ögonblick (konsekvensögonblicket).
  consequence?: ConsequenceMoment | null;
  // ORDER 299b — rummets eget lyft av kunskap: gäller alla i rummet, också de
  // som kommer senare, och klingar av långsamt (sim/guestMood.ts).
  roomMoodLift?: number;
  // ORDER 292 — rusningarna (rush.ts): vågorna som börjat, sällskapen på väg
  // till dörren, aviseringen om den senaste vågen och sällskapet spelaren
  // valt att ge bord först (partyId eller gästens id).
  wavesStarted?: string[];
  wavePending?: Array<{ waveId: string; size: number; type: GuestType; at: number }>;
  waveNotice?: { waveId: string; at: number; guests: number; parties: number } | null;
  queuePriority?: string | null;
}

// ORDER 290 — kvällens ekonomi (strategic/simulation/eveningEconomy.ts).
export type StakeKey = 'ingredients' | 'staff' | 'dj' | 'investments' | 'competence' | 'interest';
export interface EveningStake { lines: { key: StakeKey; sek: number }[]; total: number }
export interface EveningTransfer {
  dayNumber: number;
  // Försäljningen: kvällskassan (notorna och raketernas kassa), och antalet notor.
  revenueSek: number;
  bills: number;
  // Råvarorna: allt som köptes i morse.
  variableSek: number;
  contributionSek: number;
  contributionRatio: number;
  // Resten av insatsen: personal (med köksdriften och räntan), DJ, kompetens
  // och satsningar; och hur många som var i tjänst.
  fixedSek: number;
  // ORDER 384A §1 (Anders 2026-12-11) — `agency` visas som egen rad i kvällens kassa
  // (TransferScreen). Förut låg extrapersonalens kostnad gömd i `staff`, och spelaren
  // såg "Personal 2 i tjänst · 770 kr" även när hon ringt in en extra medarbetare.
  rest: { staff: number; agency: number; dj: number; investments: number; incidents: number; waste: number };
  // ORDER 291 — kurserna (satsningarna som är kompetens) är investeringar,
  // inte kvällskostnader (Vision Owner 2026-09-30). De står under resultatet.
  coursesSek: number;
  staffOnShift: number;
  resultSek: number;
  wasteFeeSek: number;
  breakEvenSek: number;
  passedAt: string | null;
  accountMorningSek: number;
  accountBeforeSek: number;
  accountAfterSek: number;
  transferSek: number;
}

// ORDER 290 — en händelse i rummet efter ett svar: gäster som kommer in och
// en högre nota, eller en lägre nota och gäster som går.
export interface RoomReaction {
  at: number;
  kind: 'up' | 'down';
  table: number | null;
  guestIds: string[];
  text: string;
  // ORDER 292 — beloppet: rätt svar, bordets extra beställning (in i
  // kvällskassan nu); fel svar, notan som gick förlorad med gästen som gick.
  amountSek?: number;
  // ORDER 292 — gästen som gick vid fel svar (den tomma stolen).
  leftGuestId?: string | null;
  // ORDER 299 — vad som hände, för raden som binder ihop svaret med gästens
  // reaktion: ett glas till, mer på notan, en gäst går, bordet beställer
  // mindre, eller gäster i kön går. guestsIn = gästerna som släpptes in.
  // ORDER 303 D — 'tips': mindre dricks (lätt fel); 'complaint': bordet
  // beställer mindre och klagar (medel); 'avec': bordet stannar för avec.
  detail?: 'glass' | 'more' | 'leaves' | 'less' | 'queue' | 'tips' | 'complaint' | 'avec';
  guestsIn?: number;
  left?: number;
  // ORDER 299 — gästerna som såg svaret (sim/guestMood.ts moveWitnesses).
  witnessIds?: string[];
}

// ORDER 299 (Vision Owner 2026-10-03, konsekvensögonblicket; Designs D1 §6):
// de sekunderna efter ett raketsvar. Spelet går ned till normal hastighet,
// kameran går in på bordet och gästerna reagerar. `at` är svarets simtid.
export interface ConsequenceMoment {
  at: number;
  kind: 'right' | 'wrong';
  table: number | null;
  tableGuestIds: string[];
  witnessIds: string[];
}

// ORDER 077 §4 (M4) — supplier, ingredient, and dish domain types.
// See M4_MENU_KITCHEN_STOCK_REPORT_ORDER_077.md §2–§4 for the
// authored catalogues and axis semantics.
export interface Supplier {
  id: string;
  name: string;
  priceIndex: number;      // multiplier on ingredient base cost
  quality: number;         // [0,1]
  reliability: number;     // [0,1]; P(short-delivery) = 1 - reliability
  ecoDelta: number;        // signed additive delta on ecological cap per unit
}

export interface Ingredient {
  id: string;
  name: string;
  baseCostSek: number;
  unit: string;
  suppliers: readonly string[];   // supplier ids this ingredient can be sourced from
  // ORDER 277 — gästernas kost läses ur recepten: köttet, fisken och det
  // vegetariska i en rätt (utelämnat = veganskt), och allergenerna.
  diet?: 'meat' | 'fish' | 'vegetarian';
  allergen?: Allergen;
}

// ORDER 277 — allergierna som gästerna kan ha (speldesign > Gästerna).
export type Allergen = 'lactose' | 'gluten';
// ORDER 277 — kosten: vad en rätt är, och vad en gäst äter.
export type DishDiet = 'meat' | 'fish' | 'vegetarian' | 'vegan';
// ORDER 277 — dryckeslistan: viner på glas och flaska, öl, alkoholfritt.
export type DrinkKind = 'wine-glass' | 'wine-bottle' | 'beer' | 'alcohol-free';

export interface DishRecipe {
  ingredientId: string;
  units: number;
}

export interface Dish {
  id: string;
  name: string;
  recipe: readonly DishRecipe[];
  suggestedPrice: number;         // SEK
  // ORDER 275 — en dryck säljs vid sidan av rätten (en per gäst) och
  // blir inte svinn vid dagens slut. Utelämnat = rätt.
  kind?: 'dish' | 'drink';
  // ORDER 277 — dryckens sort på dryckeslistan, och hur många glas en
  // flaska räcker till (ett bord delar på den).
  drink?: DrinkKind;
  glassesPerBottle?: number;
}

// One entry per dish on today's menu. `ingredientCostSek` frozen at
// COMPOSE_MENU time so mid-day supplier changes don't shift the
// plate's economics retroactively.
export interface MenuEntry {
  dishId: string;
  price: number;
  ingredientCostSek: number;
}

// ----- ORDER 043 two-layer capital model ----------------------------------
//
// Outcomes vs enablers per ORDER_043_CAPITAL_WAGER_AND_CONSEQUENCE_CHAIN.md §3.
//
// **Portability contract.** All types below must round-trip through
// JSON without loss (`LEARNING_AND_SCENARIO_ARCHITECTURE.md` §11.1
// "portfolio is a portable format from the outset"). No Map, no class
// instances, no function fields, no ref cycles. Plain-object records
// only. Timestamps use `simTime` (a monotonic sim-seconds counter),
// never `Date.now()` or `performance.now()` — see §11.1 constraint 4
// (time does not depend on the player being logged in) and LQ-04.

// The three outcomes — what is earned, staked, lost, invested (§3.1).
export type SustainabilityKey = 'economic' | 'social' | 'ecological';

// The two enablers — derived from behaviour, never purchased (§3.2, §3.3).
export type EnablerKey = 'scientific' | 'cultural';

// Aristotelian registers scored on every scenario response (§5).
export type Register = 'episteme' | 'techne' | 'phronesis';

// A single write into an enabler's behavioural evidence — the primary
// unit of the portfolio (§8: "a portfolio may later show what the
// player has done — as a history to revisit, never as a dashboard").
// Running tallies are derived from this log; the log is authoritative.
export interface EnablerEvent {
  at: number;                    // simTime — see portability contract above
  register: Register;
  amount: number;                // magnitude of the exercise (small positive)
  scenarioId: string | null;     // the scenario that generated it, or null
}

export interface EnablerRecord {
  // Derived running tally per register, computed from `history`.
  // NEVER shown to the player as scores (§8). Present in state so the
  // reducer + tests can read the current level cheaply without
  // re-summing the history each frame.
  episteme: number;
  techne: number;
  phronesis: number;
  history: EnablerEvent[];
}

// ORDER 050 §5 (2026-08-10) — WagerState + WagerHistoryEntry retired
// with the theme-wager mechanic. Grep history for `WagerState` if
// archaeology is needed.

// ORDER 050 §7 step 3 — the ledger. Every discrete money-touching
// mechanic appends a line so the player can open the business account
// (Fortnox-analogue view) and see "where did the money go" without
// help. Per-service revenue and ingredient posts happen ONCE per
// completed service (Vision Owner 2026-08-10: "Ledgern är en bok,
// inte en logg. Per service.") — per-guest granularity would flood
// the book. Fine-grained cash mutations (per-guest revenue, per-tick
// ingredient cost) still move state.cash immediately; only the
// summary posts to the ledger, so the ledger view has readable
// rhythm without losing cash accuracy at any moment.
export type LedgerCategory =
  | 'revenue'             // guest payments, aggregated per completed service
  | 'wage'                // team member daily cost, one line per member per day
  | 'agency'              // agency staff for tonight, at accept
  | 'ingredient'          // per-service tick-cost aggregate
  | 'interest'            // daily loan interest accrual
  | 'scenario'            // scenario cash writes (themed + secondary)
  | 'buyout'              // fired team member contract buyout
  | 'stock'               // ORDER 077 §4 (M4) — ingredient purchase from a supplier
  | 'floor'               // ORDER 265 — golvets påfyllnad vid veckoavräkningen
  | 'amortisation'        // ORDER 265 — lånets amortering vid veckoavräkningen
  | 'waste'               // ORDER 278 — sopbilens miljöavgift för svinnet
  | 'bet'                 // ORDER 279 — (utgått i ORDER 280: insatsen rör aldrig kassan)
  | 'rent'                // ORDER 280 — veckohyran vid veckoavräkningen
  | 'other';              // fallback with mandatory descriptive cause

export interface LedgerLine {
  at: number;             // simTime (monotonic seconds; portable per §11.1)
  day: number;            // state.day.dayNumber at post time
  period: DayPeriod;      // period at post time
  category: LedgerCategory;
  amount: number;         // signed SEK (positive = into the till, negative = out)
  cause: string;          // human-readable, English (e.g. "Lunch revenue (28 covers)")
  causeId?: string;       // stable identifier: member id, scenario id, etc.
  runningCash: number;    // cash on hand AFTER this line — makes each row self-explanatory when read out of context
}

// One consequence event per sustainability in cycle 1 (§6, §10).
// `staff_resigns` fires when social ≤ threshold, `supplier_drops` when
// ecological ≤ threshold, `regulars_stop` when economic ≤ threshold.
// The kind names the physical event in the room; the trigger is
// purely capital-value driven.
export type ConsequenceEventKind =
  | 'staff_resigns'
  | 'supplier_drops'
  | 'regulars_stop';

export interface ConsequenceEvent {
  kind: ConsequenceEventKind;
  capital: SustainabilityKey;    // which capital drove it (redundant with kind but explicit)
  firedAt: number;               // simTime
  active: boolean;               // still shaping the next scenario?
}

// Non-economic capitals stored as [0,1] scalars. Economic is no
// longer stored — see state.cash (SEK). SustainabilityKey stays as
// three entries because scenarios still draw a theme from all three;
// the economic case reads through `economicReadingNormalised(state)`
// per ORDER 050 §3 (2026-08-10).
export type StoredCapitalKey = 'social' | 'ecological';

export interface CapitalState {
  // Outcome values in [0, 1] for social and ecological. Economic
  // moved to state.cash (SEK) under ORDER 050 §3.
  values: Record<StoredCapitalKey, number>;
  // Themes drawn by the last N scenarios — needed for the ORDER 043
  // §4 damping rule (consecutive-recurrence cap). Kept short (~6
  // entries).
  themeHistory: SustainabilityKey[];
}

// ORDER 043 Addendum A — the service event stream.
//
// Short written notices that appear as things happen in the room:
// weighted by team competence (ignorance-events) and team load
// (strain-events). See eventStream.ts for the mechanics and
// eventStream.sv.ts for the sentence banks.
//
// Three categories:
//   ambient  — rolled per tick from base rates × ignorance × strain
//   outcome  — hand-authored per (scenario, choice), fires
//              deterministically 6 s and 18 s after RESOLVE_SCENARIO
//              to fill the space between choice and mentor comment.
//   positive — verksamhet som går bra. Fills calm periods, absence
//              during a lull is itself a signal (Vision Owner
//              2026-08-08: "frånvaro betyder att något är fel").
//              Fires only during service, gated by calmness × team
//              competence — a weak or strained team gets no positives.
export type EventStreamCategory = 'ambient' | 'outcome' | 'positive';
// ORDER 076 (M6) — expanded from 3-value tag to a labelled cause
// vocabulary. Names aligned to the pre-existing `CauseKey` in
// content/serviceReport.ts (ORDER 052 §9 step 1) so
// eventStream.ts's `detectCause` output can be assigned directly.
// The three legacy values (`ignorance`, `strain`, `both`) are
// retained as fallbacks so existing wiring keeps firing during
// migration.
// See M6_CAUSE_AWARE_TEXTURE_REPORT_ORDER_076.md §1.
export type EventStreamCauseTag =
  | 'scale_down'
  | 'morning_change'
  | 'short_prep'
  | 'thin_team'
  | 'low_competence'
  | 'ingredient_tier_grund'
  | 'poor_morale'
  // New M6 conditions not detected by the pre-existing detectCause
  | 'weather_adverse'
  | 'world_factor_negative'
  // ORDER 077 §4 (M4) — stock ran out for a dish on the menu.
  // Fires per-dish, once per service (dish is removed from the
  // running menu after firing so it does not spam).
  | 'stock_out'
  // ORDER 078 (M5) — the door-open marker line. Not a symptom;
  // the event names its own condition (service just started).
  // Counts as specific under M6 DoD 2 coverage.
  | 'doors_open'
  // ORDER 296 — recensenten (morgonens tidning och förvarningen).
  | 'reviewer'
  // Legacy fallbacks (three-value tag from earlier eventStream defs)
  | 'ignorance'
  | 'strain'
  | 'both';

export interface EventStreamEntry {
  at: number;                 // simTime
  text: string;               // hand-authored Swedish
  category: EventStreamCategory;
  causeTag: EventStreamCauseTag | null;   // null for outcome
  // ORDER 076 (M6) — short opaque id linking consecutive events
  // triggered by the same underlying condition within ≤ 20 sim-s.
  // Enables the autonomous DoD 3 assertion "chain of ≥ 3 events
  // shares one causeChainId." Null for legacy / one-off events.
  causeChainId: string | null;
  sustainability: SustainabilityKey;
  kind: string;               // ambient event kind name, or 'outcome'
  scenarioId: string | null;  // set for outcome events
  // ORDER 280 — Designs H1: raden i händelserna (beställt, betalt, dricks,
  // en rätt som var slut, en varning om lagret), bordet och beloppet.
  feed?: 'ordered' | 'paid' | 'tip' | 'miss' | 'warn';
  table?: number | null;
  amountSek?: number;
  // ORDER 285 — slumpens händelse: vad den sålde (kvällens händelselogg).
  chanceSek?: number;
  // ORDER 285 — klockslaget då händelsen skedde (som raketernas context.clock).
  clock?: string;
}

// ORDER 046 §3 — evening account, captured at evening period start.
export type EveningAccountBranch =
  | 'collapsed'
  | 'high_wager_win'
  | 'high_wager_loss'
  | 'good'
  | 'thin'
  | 'mediocre';

export interface EveningAccount {
  branch: EveningAccountBranch;
  // 3–5 sentences, plain-authored Swedish in observer voice. Rendered
  // in EveningAccountPanel as a block; no per-sentence styling.
  paragraph: string;
  presentedAt: number;   // simTime — start of fade-in
  // ORDER 228 (etapp A) — dagens tal, spårbara till vad som hände.
  // DoD A.1: kvällsavräkningen ska visa intäkt, kostnad, resultat,
  // förändring i rykte, förändring i kunskapskapital. Beräknas ur
  // day.<something>AtServiceStart vs state.<something> vid stängning.
  // Optionellt för bakåtkompat med test-fixturer skrivna före ORDER
  // 228 som konstruerar EveningAccount-objekt direkt.
  metrics?: EveningAccountMetrics;
}

export interface EveningAccountMetrics {
  // SEK. Snapshot-diffar mot state.revenue / state.cost vid OPEN_SERVICE.
  revenue: number;
  cost: number;
  // Nettoresultat = revenue − cost. Kan vara negativt.
  result: number;
  // Rykte-delta = state.reputation − day.reputationAtServiceStart.
  reputationDelta: number;
  // Kunskapskapital-delta per axel.
  knowledgeDelta: KnowledgeCredits;
}

export interface PendingOutcome {
  dueAt: number;              // simTime when this outcome should emit
  text: string;
  sustainability: SustainabilityKey;
  scenarioId: string;
  // ORDER 043 Addendum A prep-carryover — emit as ambient bottleneck
  // rather than as a scenario outcome. Defaults to 'outcome' (the
  // scenario-response case). 'prep-carryover' is used when a weak
  // mise en place scheduled a bottleneck event ~13 min into service.
  flavor?: 'outcome' | 'prep-carryover';
}

// ORDER 264 (Nexus v1 etapp 2) — kunskapen i spelarens händer.
// Speldesign > Kunskapen: medaljer per paviljong (brons → platina, kan
// aldrig förloras), besök som Öva eller Prov, quizen efter servicen.
export type MedalLevelId = 'brons' | 'silver' | 'guld' | 'platina';
export type PavilionKey =
  | 'maltidbiblioteket'
  | 'kalastorget'
  | 'stensota'
  | 'metodkoket'
  | 'gastronomiskateatern';

export interface QuestionAnswerRecord {
  questionId: string;
  chosenIndex: number;
  correct: boolean;
  // ORDER 350J — förlopp (ordning-formatet): spelarens ordning över stegen och den uppnådda poängen [0,1].
  ordering?: number[];
  // ORDER 377 — bildval: spelarens markerade bilder (index i items[]).
  selected?: number[];
  score?: number;
}

export interface PavilionVisitState {
  pavilion: PavilionKey;
  mode: 'practice' | 'exam';
  level: MedalLevelId;
  questionIds: string[];
  answers: QuestionAnswerRecord[];
  // Sant medan förklaringen till det senaste svaret visas.
  showingExplanation: boolean;
  // Satt när alla frågor är besvarade.
  result: null | { correct: number; total: number; passed: boolean | null; medalAwarded: MedalLevelId | null };
}

export interface SimulationState {
  seed: number;
  rngState: number;
  // ORDER 263 — senast utdelade gäst- och sällskaps-id. Del av
  // tillståndet så att ett laddat spel fortsätter exakt (model.ts
  // loadIdCounters). Valfri så äldre fixturer utan fältet fungerar.
  idCounters?: { guest: number; party: number };
  tick: number;
  simTime: number;
  speed: 0 | 1 | 2 | 4;
  policies: Policies;
  staff: StaffMember[];
  guests: Guest[];
  completedGuests: number;
  // ORDER 115 rev 2 — Uteplats-tröskelmetrics. Tre kandidater för
  // auto-upplåsning per §4.3; VO väljer via `DEFAULT_UTEPLATS_THRESHOLD`
  // i businessClass.ts. Alla tre spåras oberoende så byte av kandidat
  // inte kräver kod-ändring, bara constant-swap.
  //   * happyDeparturesTotal — kumulativt antal happy-departures
  //     (satisfaction ≥ HAPPY_THRESHOLD 0.75). Ackumuleras aldrig
  //     nedåt; permanent räknare.
  //   * giveUpsThisService — antal walk-outs under nuvarande service.
  //     Nollställs vid OPEN_SERVICE. Läses av service-close för att
  //     avgöra om servicen var "clean".
  //   * consecutiveCleanServices — hur många service-omgångar i rad
  //     utan give-ups. Nollställs vid varje service med give-ups > 0.
  //     Uppdateras vid service-close.
  metrics: {
    happyDeparturesTotal: number;
    giveUpsThisService: number;
    consecutiveCleanServices: number;
    /**
     * ORDER 212 (C2) — antal tasks schemaläggaren VILLE lägga i en kö
     * men ingen kompatibel roll hade plats (kö full ELLER ingen staff
     * med matchande roll finns). Ackumuleras per service och nollställs
     * vid OPEN_SERVICE. Läses av ORDER 134-svepet och playtest-panel
     * som signal på "vi har mer att göra än vi klarar av" — ett svar
     * på VO:s C2-fråga "vad händer när ingen är ledig".
     */
    droppedTasksThisService: number;
    /**
     * ORDER 256 — mätning av rykteschannelen. Bara ackumulator; ingen
     * logik-ändring. Alla platser där state.reputation ändras skriver
     * ALSO till denna breakdown (via logRepDelta i reputation.ts).
     * Nollställs vid OPEN_SERVICE. Optionellt fält — testfixturer utan
     * detta fältet läser 0 för alla kanaler.
     */
    reputationBreakdown?: {
      queueStrain: number;
      teamStrain: number;
      giveUp: number;
      happy: number;
      unhappy: number;
      walkout: number;      // REP_HIT_WALKOUT från reducer 687/740
      substitute: number;   // REP_HIT_SUBSTITUTE från reducer 716
      collapse: number;
      ceilingDrift: number; // reputation.ts:208 tickReputationCeilingDrift
      other: number;
    };
  };
  // ORDER 117 §3.1 — fördröjd rykte-effekt av värdekvoten.
  // Uppdateras vid service-close via asymmetrisk låg-pass-filter:
  // effektiv rör sig mot momentan V med olika tidkonstanter beroende på
  // riktning. VO-beslut 2026-08-18: "Ned 2 dagar, upp 3. Rykte tappas
  // snabbare än det byggs." Down step = 1/4 (4 services = 2 dagar),
  // up step = 1/6 (6 services = 3 dagar). Se `valueQuota.ts:
  // updateEffectiveValueQuota` för implementering och `arrivals.ts` för
  // hur den läses in i arrival-probability. Initialvärde 1.0 (neutralt)
  // så nyöppnad verksamhet inte får negativ push innan värdekvoten
  // hunnit läsas.
  effectiveValueQuota: number;
  waitingIds: string[];
  seatedIds: string[];
  revenue: number;
  cost: number;
  waste: number;
  reputation: number;
  // ORDER 049 §2.1 knowledge-ceiling model — reputation has a soft
  // ceiling raised by episteme enablers (culinary + hospitality
  // theory learned). The current `reputation` value drifts toward
  // this ceiling at a rate modulated by techne enablers. Direct
  // writes (queue strain, happy/unhappy departure) may still push
  // above the ceiling briefly; drift pulls back. See reputation.ts.
  reputationCeiling: number;
  // ORDER 102 — R1 kunskapskapital. Vektor med tre axlar; skrivs bara
  // via ACCUMULATE_KNOWLEDGE. Ingen summa/genomsnitt exponeras — formen
  // läses som helhet i businessProfile.ts:readProfile().
  knowledgeCredits: KnowledgeCredits;
  // ORDER 305b — portfolion: varje val i kvitt eller dubbelt (gick vidare
  // och hade rätt eller fel, stannade med rätt), hela säsongen (sim/incidents.ts).
  kvittLog?: import('../sim/incidents').KvittEntry[];
  // ORDER 319b — portfolion: varje svar till en nyfiken gäst vid foodtruckens lucka, hela säsongen.
  curiousLog?: import('../sim/curious').CuriousEntry[];
  // ORDER 319b del 2 — de som fick ett rätt svar och kommer tillbaka en senare kväll (sim/curious.ts).
  curiousRegulars?: import('../sim/curious').CuriousRegular[];
  // ORDER 389C (Anders 2026-12-16) — spelarens drag mitt i kvällen. Varje rad är
  // ett drag spelaren gjorde en kväll, med kvällens utfall ('good' om valet
  // hjälpte spelaren, 'bad' annars). Läses av portfolion som evidens (phronesis
  // för Säg till kön och Dela de sista, techne för Skicka efter mer).
  tensionMovesLog?: Array<{
    day: number;
    move: 'rushBuy' | 'tellQueue' | 'halfPortion';
    outcome: 'good' | 'bad' | 'unknown';
  }>;
  // ORDER 105 — spårnedbrytning per axel. Läses av readSpar(); används
  // av R4 för att skilja verksamheter med identisk axel-profil (vinbar
  // vs restaurang) utan att växa vektorn ovan. Invariant: för varje axis,
  // knowledgeCredits[axis] = knowledgeTracks[axis].(untagged+sommellerie+kok).
  knowledgeTracks: KnowledgeTracks;
  // ORDER 104 — R2 paviljongerna. Prov-mekanik.
  // `currentExam` = null när inget prov pågår; ExamState när spelaren
  // har startat ett prov (persistar mellan besök i paviljongen — provet
  // är rummet). `examSlotsUsed` räknar konsumerade slots denna varv;
  // återställs när R7 (omgångsslingan) landar och definierar när ett
  // nytt varv börjar. R2 sätter MAX_EXAM_SLOTS_PER_ROUND = 3 som
  // rimlig default per M2-pattern; kalibreras när R3 §7 (antal varv)
  // svaras.
  currentExam: ExamState | null;
  // ORDER 264 — högsta medalj per paviljong. Skrivs bara via
  // `awardMedal` (knowledge/pavilionVisit.ts), som aldrig sänker.
  medals: Partial<Record<PavilionKey, MedalLevelId>>;
  // ORDER 264 — pågående paviljongsbesök (Öva eller Prov), annars null.
  pavilionVisit: PavilionVisitState | null;
  // ORDER 343 D (via 350A) — frågor som spelaren har sett i övning per
  // paviljong. Provet drar osedda först och fyller på med sedda som
  // reserv. Delat per paviljong-id; silver–platina slås inte samman med
  // brons eftersom id:na har `@level`-suffix (`questionBank.ts:214`).
  // Saknas i sparfiler från före 350A, och tolkas då som att ingen
  // övning är gjord (alla frågor räknas som osedda).
  pavilionPracticeSeenIds?: Partial<Record<PavilionKey, string[]>>;
  // ORDER 350D §4 (Anders 2026-12-03) — frågor som har besvarats rätt tidigare. Nästa gång samma
  // fråga dyker upp får spelaren förklaringen men inga krediter. Delat per paviljong-id.
  // Saknas i sparfiler från före 350D2: då är alla frågor "första gången".
  correctlyAnsweredIds?: Partial<Record<PavilionKey, string[]>>;
  // ORDER 350D §5 (Anders 2026-12-03) — paviljong+nivå som har provats i dag (dagens dayNumber;
  // nollställs vid dagsbyte). Ett prov per nivå och paviljong per dag. Saknas i äldre sparfiler.
  pavilionExamsToday?: { dayNumber: number; attempts: Partial<Record<PavilionKey, string[]>> };
  // ORDER 350H2 (Anders 2026-12-03) — Kunskapsstegen i Teatern. En körning i veckan; nio steg
  // från brons till platina. Belöningen är rykte + publicitet, inte krediter.
  // ORDER 350L (Anders 2026-12-04) — full körning: nio frågor, Stanna/Gå vidare efter varje rätt,
  // tillbaka till säkra steget vid fel, rykte + buzz vid avslut.
  kunskapsstegen?: {
    weekStarted: number;
    step: number;
    safeStep: number;
    completed: boolean;
    questionIds?: string[];
    // Senaste svarets utfall: null = väntar på svar; true/false = svarat, förklaring visas.
    lastCorrect?: boolean | null;
    // Stegen spelaren nådde innan avslut (för belöning). Sätts samtidigt som completed.
    stepReached?: number;
  };
  // ORDER 350K (Anders 2026-12-04) — Dagens vin: ett försök per dag, sex gissningar.
  // Första lösningen någonsin ger krediter på T. Loggen räknar snittet för portföljen.
  dagensVinLog?: { dayNumber: number; guesses: number; solved: boolean }[];
  // ORDER 343 D (via 350A) — hur många frågor som drogs ur sedda-
  // reserven i prov per paviljong, ackumulerat. Mäts så rapporten kan
  // räkna hur ofta reserven används. Saknas i äldre sparfiler.
  pavilionExamReserveUsed?: Partial<Record<PavilionKey, number>>;
  // ORDER 267 (Nexus v1 etapp 5) — introduktionen (speldesign > Ramar
  // för version 1 > Introduktionen). Satt från att spelaren kliver av
  // bussen tills banken öppnat hennes första verksamhet; saknas annars.
  // Stegen härleds i sim/introduction.ts.
  // ORDER 315b — truckDeclined: spelaren har svarat "Inte än" på foodtrucken.
  // ORDER 360L §2 — bestExamCorrect är det bästa antalet rätta svar i inträdesprovet
  // (Stensöta). Används för att räkna lån vid foodtruck-start (sim/ladder.ts foodtruckLoanSek).
  introduction?: { practiced: boolean; truckDeclined?: boolean; bestExamCorrect?: number } | null;
  // ORDER 313 §2 — spelaren börjar från noll: satsningarna, butiken och
  // "Stå för ditt svar" är låsta tills första provet är klarat (en medalj).
  // Sätts när ett nytt spel börjar (sim/introduction.ts beginIntroduction);
  // saknas i spel och fixturer från före ORDER 313, som då inte låses.
  startLocked?: boolean;
  // ORDER 313 §2 — Åsas replik när låset släppts har visats.
  unlockSaid?: boolean;
  // ORDER 317 — dagen låset släppte (Designs D6: brickan "Öppet nu" den morgonen).
  startUnlockedDay?: number;
  // ORDER 300 §4 — spelaren skriver in sig efter startskärmen: namnet och
  // samtycket (Vision Owner 2026-09-30: "ankomsten frågar efter spelarens
  // namn och efter samtycke"). Saknas i spel som började före ORDER 300.
  player?: PlayerRegistration;
  // ORDER 300 §5 — regelkortet har visats (första morgonen).
  rulesSeen?: boolean;
  // ORDER 265 — v1-ekonomin: klass, lån, veckoavräkning, nedgradering
  // (src/sim/economy.ts).
  economy: import('../sim/economy').EconomyState;
  // ORDER 270 — händelserna i servicen och kvällens lärdom (ersätter
  // action-knappen och quizen efter servicen). ORDER 266 — händelserna
  // ur simuleringen (inspektion, recensent, banken).
  incidents: import('../sim/incidents').IncidentsState;
  serviceEvents: import('../sim/serviceEvents').ServiceEventsState;
  examSlotsUsed: number;
  // ORDER 289 — prov som spelaren har påbörjat (bankens replik vid första
  // mötet väljs efter det, provspel av 285).
  examsTaken?: number;
  // ORDER 109 — M7b bankmötet. Sätts av REQUEST_BANK_LOAN via
  // `resolveBankMeeting`. Persistar tills mötet hålls igen (repeat-
  // dispatch skriver över). Null tills spelaren gått in i mötet.
  // R4 läser fältet för att veta vilken verksamhet spelaren tilldelats.
  //
  // Typen är löst kopplad (importeras separat i callers) för att inte
  // dra in businessProfile/bankMeeting-import i types.ts. Se
  // simulation/bankMeeting.ts:BankMeetingOutcome för fullständig form.
  bankMeetingOutcome: BankMeetingOutcomeState | null;
  // ORDER 110 — R4: den realiserade verksamheten. Default 'kvarterskrogen'
  // (spelet börjar som en restaurang; existerande simulation antar det).
  // Ändras när REQUEST_BANK_LOAN dispatchas och bankmötet ger ett utfall
  // som mappas till en annan verksamhet: 'phronesis' → 'kvarterskrogen',
  // 'techne' → 'foodtrucken', 'balanced' → 'gästgiveriet'. `nearEpisteme` och
  // `noLoan` ger ingen förändring — spelaren stannar där hen var.
  //
  // Reducern uppdaterar samtidigt policies.capacity via capacityForBusiness()
  // så bemanning + verksamhet enas i ett värde som hela simulationen
  // (mise en place, checkback, rytm) redan läser.
  businessClass: BusinessClass;
  eco: {
    econ: SustainabilityCondition;
    social: SustainabilityCondition;
    ecolog: SustainabilityCondition;
  };
  rolling: {
    revenue: number[];
    satisfaction: number[];
    workload: number[];
    waste: number[];
  };
  scenario: ScenarioState;
  // ORDER 043 v3 §2 day model. Rounds gate services, service length
  // gates scenario cadence, periods gate what the player can do.
  day: DayState;
  // ORDER 050 §3 (2026-08-10) — literal cash in kronor. Authoritative
  // for economic capital. Every mechanic that used to write
  // capitals.values.economic (scenarios, agency, wager-was) now
  // writes here in SEK. state.revenue and state.cost remain as
  // categorized flow accumulators (revenue-only-writes and cost-only-
  // writes respectively) — paired with cash writes at every mutation
  // so cash = INITIAL_CASH_SEK + revenue - cost + non-flow deltas.
  cash: number;
  // ORDER 050 §7 step 3 — chronological append-only ledger, ring-
  // buffered at LEDGER_MAX_LINES. Feeds the business-account modal
  // (§3.1). Per-service revenue + ingredient lines aggregate the
  // per-tick cash movements; agency / wage / interest / scenario
  // post one line per event. Cash-authoritative — the ledger is a
  // reading of the book, not the source of the till balance.
  ledger: LedgerLine[];
  // ORDER 075 (M2) — weekly-gate history for activities. Records
  // each pick; consulted at PICK_ACTIVITY time to enforce weekly
  // availability. Uncapped — 1 entry per activity pick, small.
  activityHistory: { id: string; pickedOnDay: number }[];
  // ORDER 076 (M6) — active cause chains for the eventStream.
  // Each entry: `causeTag` (which condition), `chainId` (opaque
  // id, base36 tick), `startedAt` (simTime the chain started).
  // Reused within a 20 s window; expire on condition change.
  activeCauseChains: { causeTag: EventStreamCauseTag; chainId: string; startedAt: number }[];
  // ORDER 077 §4 (M4) — today's menu. Set at COMPOSE_MENU; cleared
  // at day rollover so tomorrow's morning is a fresh compose. Each
  // entry freezes the ingredient cost at compose time so a mid-day
  // supplier swap doesn't retroactively shift the plate's economics.
  menu: MenuEntry[];
  // ORDER 077 §4 (M4) — pantry state. Ingredient id → units. Non-
  // negative; drawn down at guest-pay tick when a dish is picked.
  // Unbounded across days (§13 defers ageing to M4b); a slow leak
  // will show up on the reconciliation baseline.
  stock: Record<string, number>;
  // ORDER 284 — köpta portioner per rätt (mat), i klasser med paket. En
  // rätt kan bara säljas ur sina egna portioner, så att rätter som delar
  // råvaror inte tar slut för varandra (stockPackages.ts). Saknas fältet
  // räknas portionerna ur lagret som förut.
  dishPortions?: Record<string, number>;
  // ORDER 318 — portionsbokens partier med inköpsdag och sista kväll, och
  // dagen då den öppna flaskan av varje dryck öppnades (sim/shelfLife.ts).
  dishLots?: import('../sim/shelfLife').DishLots;
  openBottles?: import('../sim/shelfLife').OpenBottles;
  /** ORDER 360R — senaste kvällens avräkning av foodtruck-svinnet, till bokslutet. */
  lastTruckWaste?: import('../sim/truckInventory').TruckWasteSettlement | null;
  // ORDER 285 — gårdagens rester: osålda portioner av en rätt som lagts
  // undan i kylrummet. En fråga på morgonen om hur råvaran tas tillvara
  // avgör om de går att sälja i dag eller går till sopbilen (salvage.ts).
  salvage?: {
    fromDay: number;
    dishId: string;
    portions: number;
    resolved: null | 'right' | 'wrong' | 'discarded';
    optionId?: string | null;
    feeSek?: number;
  } | null;
  // ORDER 275 — paket köpta i dag (morgonens gränssnitt), och gårdagens
  // svinn: osåld mat som kastades vid dagens slut.
  packagesBoughtToday?: string[];
  // ORDER 283 — introduktionen till de tre kunskapsformerna är visad
  // (första besöket i Måltidens hus).
  houseIntroSeen?: boolean;
  // ORDER 280 — personalens dricks (Designs H1: aldrig i kassan), hela
  // säsongen. Kvällens del står i day.tipsSek.
  staffTipPotSek?: number;
  // ORDER 287a — ryktet från gästen med socialt kapital: marknadens tak
  // gånger 1 + factor dag fromDay till untilDay (sim/guestTypes.ts).
  guestBuzz?: { fromDay: number; untilDay: number; factor: number; nameIndex: number }[];
  // ORDER 296b — DJ-kvällarna den här veckan (sim/satsningar.ts).
  djWeek?: { week: number; evenings: number };
  // ORDER 296 — butiken: köpta förmågor (behålls) och facket (gäller nästa kväll).
  shop?: { owned: string[]; slot: string[] };
  // ORDER 307 — krogens leverantörer (utöver grossisten) och utrustningen i
  // rummet (sim/goods.ts), och ryktet per koncept.
  goodsSuppliers?: string[];
  equipment?: string[];
  // ORDER 342 A — dagen utrustningen köptes, för värderingens avskrivning (strategic/simulation/valuation.ts).
  equipmentBoughtOnDay?: Record<string, number>;
  // Utrustning som krediterna har öppnat men kassan ännu inte köpt.
  equipmentOpened?: string[];
  reputationByTier?: Record<import('../sim/goods').Tier, number>;
  // ORDER 315a — karriärstegen: steget, när stegen nåddes och Åsas erbjudande
  // (sim/ladder.ts). Saknas i spel från före ordern (steget läses då ur klassen).
  ladder?: import('../sim/ladderStep').LadderState;
  // ORDER 321 — provspelsläget (?prov, strategic/prov/): vädret varje kväll (null = prognosen) och situationen
  // som tvingas fram den första kvällen. Saknas i det vanliga spelet; ett provspel sparas aldrig (sim/save.ts).
  prov?: { weather: import('../sim/truckLife').TruckWeatherKind | null; incidentId: string | null; incidentDay: number };
  // ORDER 316 — fikat efter stängning: kvällens dilemma, portfolion (loggen
  // över svaren), lojaliteten per person i laget och tillsynens risk
  // (sim/fika.ts). Saknas i spel från före ordern.
  fika?: import('../sim/fika').FikaState;
  // ORDER 316 — dagen då laget senast ändrades (anställning eller uppsägning).
  teamChangedDay?: number;
  // ORDER 296c — stjärnan (balance.ts STAR): hålls den, och veckorna i rad på nivån.
  star?: { held: boolean; weeksQualified: number; earnedWeek: number | null; lostWeek: number | null };
  // ORDER 360S — lokaltidningen (inkorgen): gamla morgon-recensioner sparas här
  // och spelaren öppnar dem själv. `unread` räknas upp varje gång en ny recension
  // läggs till, nollställs när inkorgen öppnas (MARK_REVIEWS_READ).
  reviewInbox?: {
    entries: Array<import('../sim/morningReview').MorningReview>;
    unread: number;
  };
  // ORDER 360T — Åsas vändpunkter som redan visats för spelaren (så att varje moment
  // bara kommer upp en gång). Fylls på i reducer.ts vid dygnsrollovern.
  shownAsaMoments?: Array<import('./village/villageMemory').AsaMomentId>;
  // ORDER 360T — senaste veckan då inspektören dök upp (så att han inte kommer två
  // gånger samma vecka).
  lastInspectorWeek?: number;
  // ORDER 360T — signaturrättens meddelande är redan visat (en gång per spel).
  signatureDishNoticed?: boolean;
  // ORDER 370B.5 — nycklar för evidensrader som spelaren redan har sett i portföljen.
  // Varje nyckel = `${axis}:${text}`. Nya rader (inte i listan) glider in med "Ny"-brickan.
  portfolioSeenEvidenceKeys?: string[];
  // ORDER 410 Del 4.5 (Anders 2026-12-26) — portfolion behåller allt över en
  // konkurs. Konkursen sparas som händelse så att evidensen "vad du gjorde
  // annorlunda efteråt" kan räknas (själva evidenstexten är FLAGGAD, se
  // documentation/architecture/ORDER_410_RAPPORT.md).
  bankruptcyEvents?: import('./simulation/restartLoan').BankruptcyEvent[];
  // ORDER 411b Punkt 1 (Anders 2026-12-27) — omstartslån spelaren tog via
  // bankflödet efter konkurs. Beloppet ligger redan på kassan; raden finns
  // kvar som bevis på att lånet togs och vilket belopp.
  restartLoanTaken?: { amountSek: number; atDay: number; atBankruptcyAt: string };
  // ORDER 377 §2 — Inspektionen i Metodköket. Finns så länge spelaren är i rutan (pågående eller
  // facit); null innan rundan börjat och efter facit stängts. result null medan rundan pågår,
  // satt till poäng + klarad när tiden gått ut eller spelaren lämnat in.
  inspektion?: {
    seed: number;
    startedOnDay: number;
    hits: string[];       // id av hittade fel (unika)
    lures: string[];      // id av klickade lockbeten (unika)
    misses: number;       // rena missar (ingen zon)
    startedAtMs: number;  // Date.now() när rundan startade (för realtidsklockan)
    result: null | {
      seconds: number;
      score: number;
      maxScore: number;
      allCritical: boolean;
      passed: boolean;
    };
  } | null;
  inspektionLog?: Array<{
    dayNumber: number;
    seed: number;
    hits: number;
    total: number;
    allCritical: boolean;
    lures: number;
    seconds: number;
    score: number;
    maxScore: number;
    passed: boolean;
  }>;
  // ORDER 377 §2 — veckan då inspektionen klarades (sänker inspektörens risk den veckan).
  inspektionPassedWeek?: number | null;
  // ORDER 288 — konkurrensen i byn: rivalerna (rykte och vem som styr dem).
  // Saknas i äldre sparfiler; sim/village.ts villageOf ger startläget.
  competition?: import('../sim/village').VillageState;
  // ORDER 292 — gårdagens svar i bokningsboken (sim/nextDay.ts): bokningar
  // per raketens spår till nästa servicedag (positivt tack vare, negativt
  // avbokat).
  answerBookings?: { forDay: number; items: Array<{ track: 'sommellerie' | 'kok' | 'service'; n: number }> } | null;
  // ORDER 287a — kvällens hållbarheter som nivåer 0–10, och förra kvällens
  // (sim/sustainabilityLevels.ts). Sätts när servicen stänger.
  sustainabilityLevels?: {
    dayNumber: number;
    levels: SustainabilityLevels;
    previous: SustainabilityLevels | null;
  } | null;
  lastWaste?: {
    dayNumber: number; units: number; sek: number; kept?: number; feeSek?: number;
    // ORDER 280 — sopbilens kilo och fraktioner, och rådet.
    kg?: number;
    fractions?: { key: 'unsold' | 'plates' | 'glass' | 'cardboard'; kg: number; valueSek: number; count: number }[];
    advice?: { dishId: string; fewer: number; savesSek: number } | null;
    // ORDER 285 — portionerna som lagts undan till morgonens fråga.
    aside?: { dishId: string; portions: number } | null;
    // ORDER 318 — glas i öppnade flaskor som blev svinn.
    openGlasses?: number;
    // ORDER 289 — maten tog slut före stängning: när, hur många blev utan, och
    // hur många portioner mer rådet föreslår.
    shortage?: { clock: string | null; guests: number; more: number } | null;
  } | null;
  // ORDER 043 outcome layer — non-economic capitals the scenarios
  // move (§3.1). Economic moved to `state.cash`. Separate from `eco`
  // above (§8.2's visible sustainability *reading*), which stays
  // as-is for the room-cue prose and is fed by tickSustainability.
  capitals: CapitalState;
  // ORDER 043 enabler layer — competences derived from behaviour,
  // never purchased (§3.2, §3.3). Rendered growth only via §8: a
  // fourth response option, a mentor line reflecting behaviour.
  enablers: Record<EnablerKey, EnablerRecord>;
  // Consequence events fired when a capital crossed its threshold (§6).
  // History + active flag so the next scenario can be shaped by an
  // active event and mentor lines can reference recent history.
  consequenceEvents: ConsequenceEvent[];
  // ORDER 043 Addendum A service event stream. `eventStream` is a
  // ring-buffered recent-events list (bounded); `pendingOutcomes`
  // holds scheduled outcome events waiting to fire at their dueAt.
  eventStream: EventStreamEntry[];
  pendingOutcomes: PendingOutcome[];
  // ORDER 046 §3 — the evening account. Non-null between the moment
  // dinner/lunch ends (natural or collapse) and the moment morning
  // begins. Captured once so the paragraph doesn't shift while the
  // player reads it. `presentedAt` drives the fade-in / fade-out
  // timing in EveningAccountPanel.
  eveningAccount: EveningAccount | null;
  // ORDER 047 §2 — staff morale scalar in [0, 1]. Live feedback layer
  // that couples the room's satisfaction back into the sim's
  // competence: effectiveCompetence(axis) = teamCompetence(axis) ×
  // (0.65 + 0.35 × morale), consumed by event-stream ignorance rates
  // and the collapse formula's `weakest`. Written by scenario
  // resolution, agency accept/decline, stream events, departures,
  // collapse, and a per-tick drift toward `0.5 + 0.5 × meanSat`.
  morale: number;
  // ORDER 047 §5 — per-service running tally of which theme axis the
  // ambient stream has been reporting on. Feeds a stream-weight term
  // into drawNextTheme so the next scenario tends (but is not forced)
  // to match what the room has been showing. Reset at OPEN_SERVICE.
  streamThemeCounts: Record<SustainabilityKey, number>;
  // ORDER 047 §4 — scenario ids fired during the current service, and
  // the opener id from the previous service. Consumed by the scenario
  // selector to avoid repeating within a service and to avoid opening
  // two services in a row on the same content. Cleared at OPEN_SERVICE.
  firedScenarioIds: string[];
  lastServiceOpenerId: string | null;
  // ORDER 049 §5.2 — three slow-rolling quality readings in [0, 1].
  // Each drifts toward its own target derived from policies, team
  // competence and morale. Half-life ~15 sim-minutes. Written to
  // player panel as a word band; consumed by computeValuation via
  // the weakest-link (min) rule per Vision Owner gate 2 answer.
  qualityFood: number;
  qualityDrink: number;
  qualityService: number;
  // ORDER 049 §5.2 — rolling revenue split by service type. Two
  // per-day accumulators flushed to the rolling arrays on
  // evening→morning transition. Rolling arrays capped at 14 entries;
  // consumed by valuation (monthly run-rate) and by the panel
  // (lunch/dinner split).
  serviceRevenueToday: { lunch: number; dinner: number };
  serviceRevenueRolling: { lunch: number[]; dinner: number[] };
  // ORDER 049 §5.2 — the bank loan. principal + daily interest rate.
  // Interest accrues to state.cost each sim-day. Subtracted from
  // valuation. Cycle-1: no repayment schedule — the player owns the
  // debt until they pay it off (button not yet wired; the sell flow
  // will settle it). Initial loan values grandfathered until §5.1
  // bank meeting lands.
  loan: {
    principal: number;                // in kSEK-scale units matching revenue/cost
    interestRatePerDay: number;       // e.g. 0.00025 = ~9 % APR
    lastAccrualDay: number;           // dayNumber; guards double-charge in a tick
  };
  // ORDER 049 §5.3 — scale-down flags. Each is reversible; each
  // costs quality + rep while active. The reducer refuses OPEN_SERVICE
  // when the corresponding closed flag is set. `menuShortenedFrom`
  // records the pre-shorten ingredient tier so the restore knows
  // where to go back to.
  scaleDown: {
    menuShortenedFrom: IngredientTier | null;
    wineListReduced: boolean;
    /** ORDER 331 A — välkomstdrinken innan vinlistan tunnades, så att återställningen ger tillbaka den. */
    welcomeDrinkBefore?: boolean;
    closedLunch: boolean;
    closedDinner: boolean;
  };
  // ORDER 043 v3 §10 team layer — economic record for hiring, cost,
  // competence. Runs alongside `staff` (visual pucks). Cost
  // accumulates on day-advance; competence is read by the event
  // stream weighting and the reputation loop's capacity denominator.
  team: TeamState;
  // ORDER 043 v3 §10 agency-staff mid-service offer. Set when
  // sustained strain triggers an offer; cleared on accept / decline
  // / service close. Player-facing UI reads this to show the offer
  // panel and dispatch ACCEPT_AGENCY / DECLINE_AGENCY.
  agencyOffer: AgencyOffer | null;
  village: {
    residents: Resident[];
  };
  district: {
    pedestrians: Pedestrian[];
  };
  delivery: DeliveryVehicle;
  events: EventLogEntry[];
  // ORDER 409 Del 1 (Anders 2026-12-26) — övningsrummets tillstånd.
  // `practiceResults` är ett resultat per underkategori (rounds, correct,
  // wrong, lastRoundCorrect, prevRoundCorrect, lastRoundAt). `exams` är
  // ett tillstånd per paviljong+nivå (open/locked/passed). Valfri så äldre
  // sparfiler utan fältet fungerar (initialiseras till [] om saknas).
  practice?: {
    results: Array<{
      subcategoryId: string;
      rounds: number;
      correct: number;
      wrong: number;
      lastRoundCorrect: number;
      prevRoundCorrect: number | null;
      lastRoundAt: string | null;
    }>;
    exams: Array<{
      key: string; // `${pavilionId}:${level}`
      pavilionId: string;
      level: 'brons' | 'silver' | 'guld';
      status:
        | { kind: 'open' }
        | { kind: 'locked'; lock: { wrongSubcategoryIds: string[] } }
        | { kind: 'passed'; medal: 'brons' | 'silver' | 'guld'; passedAt: string };
    }>;
  };
}

export interface EventLogEntry {
  at: number;
  kind: 'policy' | 'scenario' | 'guest' | 'system';
  text: string;
}

export type SimAction =
  | { type: 'TICK'; dt: number }
  // ORDER 409 Del 1 (Anders 2026-12-26) — övning och prov.
  | { type: 'PRACTICE_RECORD_ROUND'; subcategoryId: string; correct: number; at: string }
  | { type: 'EXAM_RECORD_RESULT'; pavilionId: string; level: 'brons' | 'silver' | 'guld'; correct: number; wrongSubcategoryIds: string[]; at: string }
  // ORDER 390C (Anders 2026-12-16) — spelaren tackar ja till kort-datum-erbjudandet.
  | { type: 'BUY_SHORT_DATE' }
  // Avstå från erbjudandet (ger ingen effekt men loggas för portfolion).
  | { type: 'DECLINE_SHORT_DATE' }
  // ORDER 292 — spelaren ger ett sällskap i kön bord först (null tar bort valet).
  | { type: 'SEAT_FIRST'; key: string | null }
  // ORDER 288 — rivalen som gränssnitt: vem som styr en rival, och en
  // människas plan för kvällen (sim/village.ts RIVAL_CONTROLLERS).
  | { type: 'SET_RIVAL_CONTROL'; rivalId: string; control: 'computer' | 'human' }
  | { type: 'SET_RIVAL_PLAN'; rivalId: string; plan: import('../sim/village').RivalPlan | null }
  | { type: 'SET_SPEED'; speed: 0 | 1 | 2 | 4 }
  // ORDER 300 §5 — regelkortet första morgonen är läst.
  | { type: 'RULES_SEEN' }
  | { type: 'SET_POLICY'; patch: Partial<Policies> }
  | { type: 'RESOLVE_SCENARIO'; choice: ScenarioChoice }
  | { type: 'TRIGGER_SCENARIO' }
  | { type: 'ADVANCE_SCENARIO_TO_SITUATION' }
  // ORDER 050 §5 (2026-08-10) — the wager actions are retired with
  // the theme-wager mechanic; the stake now lives in each activity's
  // own three-column effects. Grep history for `PLACE_WAGER` if
  // archaeology is needed.
  // ORDER 043 enabler write (§3.3, §5). Records behavioural evidence
  // against a register + enabler as a small positive amount. Only
  // scenario responses generate these; nothing else may.
  | { type: 'RECORD_ENABLER_EVENT'; enabler: EnablerKey; register: Register; amount: number; scenarioId: string | null }
  // ORDER 043 dev-only capital nudge, restricted to non-economic
  // capitals after the ORDER 050 §3 cash refactor. Economic is set
  // via SET_CASH now (also dev-only). Only wired to StrategicApp
  // playtest shortcuts.
  | { type: 'SET_CAPITAL'; capital: StoredCapitalKey; value: number }
  | { type: 'SET_CASH'; valueSek: number }
  // ORDER 102/105 — R1 kunskapskapital + yrkesspår-märkning. Skriver på
  // angiven axel; amount klämmas ≥ 0 i reducern. `track` är valfritt —
  // spårlöst ackumulerar `untagged`-delen av axeln (Måltidbiblioteket +
  // Kalastorget), spårat ackumulerar respektive spår-del (Stensöta →
  // sommellerie, Metodköket → kok, Gastronomiska Teatern → båda om
  // dispatchas två gånger). Inget tak i R1.
  | { type: 'ACCUMULATE_KNOWLEDGE'; axis: KnowledgeAxis; amount: number; track?: YrkesSpar }
  // ORDER 104 §Q1 — R2 prov-mekanik. Tre actions:
  //   START_EXAM: skapar currentExam om (a) slot finns, (b) inget aktivt
  //              prov, (c) paviljong-id är giltig. `seed` används för
  //              deterministisk fråge-selektion.
  //   ANSWER_QUESTION: sparar svar (correct + score) på nästa fråga i
  //                    provet. Refuseras om ingen currentExam eller om
  //                    alla frågor besvarade.
  //   COMPLETE_EXAM: rensar currentExam och (i reducern) dispatchar
  //                  ACCUMULATE_KNOWLEDGE per rätt svar via score-vägen.
  //                  Refuseras om ingen currentExam eller om det finns
  //                  obesvarade frågor.
  | { type: 'START_EXAM'; pavilionId: string; seed: number }
  | { type: 'ANSWER_EXAM_QUESTION'; questionId: string; correct: boolean; score: number }
  | { type: 'COMPLETE_EXAM' }
  // ORDER 109 — M7b bankmötet. Läser knowledgeCredits genom
  // resolveBankMeeting, skriver outcome till state.bankMeetingOutcome
  // och adderar loanAmountSek till state.cash + ledger vid beviljande.
  // Idempotent: kan dispatchas flera gånger — skriver alltid ny outcome
  // (spelaren kan ha ackumulerat mer sedan sist).
  | { type: 'REQUEST_BANK_LOAN' }
  // ORDER 043 v3 §10 step 1 — the round.
  // OPEN_SERVICE is dispatched from the morning/afternoon UI when the
  // player commits to a service length. lengthMinutes clamped to
  // [SERVICE_LENGTH_MIN_MINUTES, SERVICE_LENGTH_MAX_MINUTES].
  | { type: 'OPEN_SERVICE'; service: 'lunch' | 'dinner'; lengthMinutes: number }
  // SKIP_LUNCH advances morning → afternoon without a lunch service.
  // Legitimate play — v3 §2: "not all businesses run lunch".
  | { type: 'SKIP_LUNCH' }
  // ORDER 263 (Nexus v1 etapp 1) — dagen har en service, kvällens. Från
  // morgonen (eller eftermiddagen) öppnas middagen med längden ur
  // balance.ts (SERVICE.simMinutes); lunchen hoppas över. Ingen effekt
  // på en stängd dag.
  | { type: 'START_SERVICE' }
  // ORDER 263 — avslutar en stängd dag (söndag) utan service: morgon →
  // kväll, sedan rullar dagen som vanligt. Ingen effekt på servicedagar.
  | { type: 'CLOSE_DAY' }
  // ORDER 263 — laddar ett sparat spel: ersätter hela tillståndet med
  // det sparade (src/sim/save.ts). Farten behålls från det sparade.
  | { type: 'LOAD_STATE'; state: SimulationState }
  // ORDER 264 (Nexus v1 etapp 2) — paviljongerna och quizen.
  | { type: 'VISIT_PAVILION'; pavilion: PavilionKey; mode: 'practice' | 'exam' }
  | { type: 'ANSWER_VISIT'; chosenIndex: number }
  // ORDER 350J — svar för förlopp (ordning-formatet) i Metodköket och Stensöta.
  | { type: 'ANSWER_VISIT_ORDNING'; ordering: number[] }
  // ORDER 377 — svar för bildval (markerade bilder) i Metodköket och Stensöta.
  | { type: 'ANSWER_VISIT_BILDVAL'; selected: number[] }
  // ORDER 377 §2 — Inspektionen i Metodköket: starta en omgång, klicka, avsluta (tiden gick ut
  // eller spelaren släppte). Fröet kommer från morgonens rngState så rundan är deterministisk.
  | { type: 'INSPEKTION_START' }
  | { type: 'INSPEKTION_CLICK'; x: number; y: number }
  | { type: 'INSPEKTION_END'; seconds: number }
  | { type: 'INSPEKTION_CLOSE' }
  // ORDER 350K — Dagens vin är spelad: antalet gissningar och om det blev rätt.
  | { type: 'DAGENS_VIN_RESULT'; guesses: number; solved: boolean }
  // ORDER 350Q — spelaren sätter menyraderna för vagnen eller vinbaren (max 3/4).
  | { type: 'SET_MENU_ROWS'; kind: 'vagnen' | 'vinbaren'; rowIds: readonly string[] }
  // ORDER 360J §1 — spelaren sätter priset på en rätt (clampas av sim/pricing.ts clampPrice).
  | { type: 'SET_DISH_PRICE'; dishId: string; priceSek: number }
  // ORDER 360L §3 — lyckohjulets val av foodtruckens kök.
  | { type: 'SET_TRUCK_CUISINE'; cuisineId: import('../sim/balance').TruckCuisineId }
  // ORDER 350L — Kunskapsstegen.
  | { type: 'KUNSKAPSSTEGEN_START' }
  | { type: 'KUNSKAPSSTEGEN_ANSWER'; chosenIndex?: number; ordering?: number[] }
  | { type: 'KUNSKAPSSTEGEN_CONTINUE' }
  | { type: 'KUNSKAPSSTEGEN_STAY' }
  | { type: 'KUNSKAPSSTEGEN_CLOSE' }
  | { type: 'NEXT_VISIT_QUESTION' }
  | { type: 'CLOSE_VISIT' }
  | { type: 'ANSWER_INCIDENT'; optionId: string }
  // ORDER 306b A9 — ordningskorten: raden som ligger, och låset (raden bedöms i motorn).
  | { type: 'SET_INCIDENT_ROW'; row: string[] }
  | { type: 'LOCK_INCIDENT_ROW' }
  // ORDER 305 — kvitt eller dubbelt efter ett rätt steg.
  | { type: 'INCIDENT_STOP' }
  // ORDER 307 — butikens flikar: en leverantör (krediter) och utrustning (kassan).
  | { type: 'BUY_SUPPLIER'; id: string }
  | { type: 'OPEN_EQUIPMENT'; id: string }
  | { type: 'BUY_EQUIPMENT'; id: string }
  | { type: 'INCIDENT_GO' }
  | { type: 'END_EVENING' }
  // ORDER 265 — byt verksamhet vid veckoavräkningen (banken).
  | { type: 'CHOOSE_CLASS'; to: import('../sim/balance').BusinessClassId }
  // ORDER 384D del 2 (Anders 2026-12-12, A2) — sälja verksamheten tillbaka till
  // banken; proceeds in i kassan, businessClass → null, lånet nollställs.
  | { type: 'SELL_BUSINESS' }
  | { type: 'BEGIN_INTRODUCTION' }
  // ORDER 300b — spelaren ändrar svaret om forskningen i menyn.
  | { type: 'SET_RESEARCH_CONSENT'; on: boolean }
  // ORDER 400 Del 4.3 — spelaren väljer eller byter inriktning.
  | { type: 'SET_PLAYER_FOCUS'; focus: PlayerFocus | null }
  // ORDER 401 Del 2 — spelaren besöker Hyttebanken, snapshot sparas för Tillbaka-fliken.
  | { type: 'RECORD_BANK_VISIT' }
  | { type: 'SAY_UNLOCKED' }
  // ORDER 266 — rycka in själv (action-knappen).
  // ORDER 043 v3 §10 step 5 agency-staff mid-service offer response.
  | { type: 'ACCEPT_AGENCY' }
  | { type: 'DECLINE_AGENCY' }
  // ORDER 043 v3 §10 step 5 morning hiring — the decision surface
  // §11 point 1 requires. HIRE_TEAM_MEMBER adds a role at the
  // current day's default competence + cost + a fresh 7-day
  // contract. FIRE_TEAM_MEMBER pays out the remaining contract as
  // a buyout so quitting is not free while the contract runs.
  | { type: 'HIRE_TEAM_MEMBER'; role: StaffRole }
  | { type: 'FIRE_TEAM_MEMBER'; memberId: string }
  | { type: 'RESET' }
  // ORDER 296 — krogen har stängt: en ny säsong, med medaljerna och proven kvar.
  | { type: 'RESTART_SEASON' }
  // ORDER 411b Punkt 1 (Anders 2026-12-27) — ta omstartslånet via bankflödet.
  // restartLoan.ts räknar beloppet från senaste bankruptcyEvent + nya medaljer.
  // Beloppet läggs på kassan och registreras i `restartLoanTaken` på state.
  | { type: 'TAKE_RESTART_LOAN' }
  // ORDER 296 — en extra hand till förberedelsen på morgonen.
  | { type: 'HIRE_PREP_HAND' }
  // ORDER 332 G — vagnens plats i kväll (sim/districts.ts TRUCK_SPOT_IDS).
  | { type: 'SET_TRUCK_SPOT'; spot: import('../sim/districts').TruckSpotId }
  // ORDER 296 — butiken: köp en förmåga, lägg i eller ta ur facket.
  | { type: 'SHOP_BUY'; id: string }
  | { type: 'SHOP_SLOT'; id: string; on: boolean }
  // ORDER 296 — hovmästaren: svaret på en nål, och handgreppen.
  | { type: 'HOST_PIN_ANSWER'; id: string; answer: 0 | 1 }
  // ORDER 319b — de nyfikna vid foodtruckens lucka (sim/curious.ts): klicket öppnar kortet, svaret avgör.
  | { type: 'CURIOUS_OPEN'; cold?: boolean }
  | { type: 'CURIOUS_ANSWER'; optionId: string }
  // ORDER 319c — spelaren städar ett bord med skräp vid vagnen (sim/truckLife.ts).
  | { type: 'TRUCK_CLEAR_TABLE'; table: string }
  | { type: 'HOST_SEAT'; key: string; seats?: readonly number[] }
  | { type: 'HOST_COMP'; key: string; what: 'glass' | 'coffee' }
  | { type: 'HOST_UPSELL'; key: string; what: 'dessert' | 'wine' }
  | { type: 'HOST_MOVE'; zone: 'bar' | 'floor' | 'lounge' }
  // ORDER 047 §8 dev-only — force the current service to collapse on
  // the next tick, so the mechanic can be seen, judged and tuned
  // without waiting for the rare RNG roll. Guarded at the caller
  // (StrategicApp keydown handler is import.meta.env.DEV-only);
  // reducer treats it as a normal action so tests can exercise the
  // force path deterministically.
  | { type: 'FORCE_COLLAPSE' }
  // ORDER 387 (Anders 2026-12-16) dev-only — seed inträdesprovets resultat så
  // Åsas foodtruck-erbjudande (LadderOfferCard → MedaljOverlay) kan nås utan
  // att spelaren tar hela provet. Används i scripts/order387-real-flow.mjs för
  // att dokumentera flödesbytet.
  | { type: 'DEV_SEED_EXAM_RESULT'; correct: 6 | 7 | 8 }
  // ORDER 389C (Anders 2026-12-16) — spelarens drag mitt i kvällen när kön
  // är längre än lagret. Var och en en gång per kväll.
  | { type: 'TENSION_RUSH_BUY' }
  | { type: 'TENSION_TELL_QUEUE' }
  | { type: 'TENSION_HALF_PORTION' }
  // ORDER 389 dev-only — injicera N fake waiting-gäster för att verifiera
  // "kön > lager"-läget (TensionRow orange + TensionMovesCard) utan att vänta
  // på organisk kö.
  | { type: 'DEV_INJECT_WAITERS'; count: number }
  // ORDER 389F k2.7 dev-only — sätt truckInventory till ett exakt antal
  // portioner för skärmbilder av "nästan räcker"-läget.
  | { type: 'DEV_SET_TRUCK_PORTIONS'; portions: number }
  // ORDER 390 k5 §5 dev-only — ersätt hela state (för skärmbilder av
  // bokslutet utan att behöva köra en full service).
  | { type: 'DEV_SET_STATE'; state: SimulationState }
  // ORDER 390 k5 §5 dev-only — seeda eveningResults direkt för
  // historik-skärmbilderna (slipper DEV_SET_STATE som triggar React-varningar).
  | { type: 'DEV_SEED_EVENING_RESULTS'; results: NonNullable<import('../sim/economy').EconomyState['eveningResults']> }
  // ORDER 048 §5 — answer to the professional question currently
  // held in state.scenario.pendingQuestion. `index` picks one of
  // the pending options; the reducer looks up correctness against
  // the pending options and fires the right/wrong effects.
  | { type: 'ANSWER_QUESTION'; index: number }
  // ORDER 234 — stänger explanation-modalen efter en anchor-fråga.
  // Övergår scenario.phase från 'question-explanation' till 'idle'
  // och rensar pendingQuestion. No-op om phase inte är
  // 'question-explanation' eller pendingQuestion.anchorId saknas
  // (scenariofrågor följer sin ordinära settle-väg).
  | { type: 'ACK_QUESTION_EXPLANATION' }
  // ORDER 075 (M2) — morning activity pick / unpick. Only fires
  // during period='morning'. Cost posts immediately; effect posts
  // at end-of-day alongside wages. Max 3 picks per day.
  | { type: 'PICK_ACTIVITY'; id: string }
  | { type: 'UNPICK_ACTIVITY'; id: string }
  // ORDER 391B (Anders 2026-12-17) — marknadsföring i fyra kanaler. Spendera
  // ett belopp på en kanal denna morgon. Beloppet räknas av kassan direkt;
  // effekten syns på dagens arrivaler (CAMPAIGNS.channels.X.maxLyft med
  // avtagande effekt enligt scale).
  | { type: 'SPEND_ON_CAMPAIGN'; channel: 'posters' | 'shortVideo' | 'imageFeed' | 'dagbladet'; amountSek: number }
  // ORDER 391D (Anders 2026-12-17) — gästspel-bokning. Bokas 3 kvällar framåt
  // mot arvodet (GUEST_CHEF.campusFeeSek 3000 / .starFeeSek 15000).
  | { type: 'BOOK_GUEST_CHEF'; kind: 'campus' | 'star'; chefName: string; dayNumber: number }
  // Avbokning, fram till GUEST_CHEF.cancelUntilEveningsBefore kvällar innan.
  | { type: 'CANCEL_GUEST_CHEF' }
  // ORDER 049 §5.3 — scale-down actions. Morning-only. Reversible;
  // dispatching the same action while active un-scales.
  //   SHORTEN_MENU toggles the ingredient tier down one step
  //     (premium → utvald, utvald → grund, grund = no-op) and stashes
  //     the pre-shorten value on state.scaleDown.menuShortenedFrom;
  //     dispatching again restores from that stash.
  //   THIN_WINE_LIST toggles state.scaleDown.wineListReduced and turns
  //     policies.welcomeDrink off when engaging; restoring gives back the
  //     value it had before (ORDER 331 A, scaleDown.welcomeDrinkBefore).
  //   CLOSE_SERVICE with service='lunch'|'dinner' toggles the
  //     corresponding closed flag; reducer refuses OPEN_SERVICE while
  //     the flag is set.
  | { type: 'SHORTEN_MENU' }
  | { type: 'THIN_WINE_LIST' }
  | { type: 'CLOSE_SERVICE'; service: 'lunch' | 'dinner' }
  // ORDER 077 §4 (M4) — morning stock purchase. Cost posts to cash
  // immediately + a labelled ledger line (DoD 4). Short-delivery
  // rolled per supplier reliability (§7 report gate).
  | { type: 'BUY_STOCK'; supplierId: string; ingredientId: string; units: number }
  // ORDER 275 — lagret är insatsen: köp ett paket (baspaket eller tillköp).
  | { type: 'BUY_PACKAGE'; packageId: string }
  // ORDER 277 — morgonens inköpslista: portioner per rätt och dryck.
  | { type: 'BUY_ITEMS'; items: Record<string, number>; discount?: number }
  // ORDER 360R — storpack/småpack för foodtrucken (portioner till luckan).
  // 'small' = ITEM_BATCH.dish portioner, 'large' = ITEM_BATCH.dishLargeMultiplier × ITEM_BATCH.dish med rabatt.
  | { type: 'BUY_TRUCK_PACK'; pack: 'small' | 'large' }
  | { type: 'DISCARD_TRUCK_LOT'; item: 'korv' | 'bread' | 'extras'; boughtOn: number; lastEvening: number }
  | { type: 'TOGGLE_LOYALTY_CARD' }
  | { type: 'ACCEPT_SHORTCUT_TOP_UP' }
  | { type: 'ACKNOWLEDGE_GENVAG' }
  | { type: 'RESET_TO_EXAM' }
  // ORDER 389 1b + ORDER 390 D16 §9 (Anders 2026-12-17) — paket per vara.
  // Bröd, korv och tillbehör köps separat enligt TRUCK_ITEM_PACKS.
  | { type: 'BUY_TRUCK_ITEM_PACK'; item: 'korv' | 'bread' | 'extras'; pack: 'small' | 'large' }
  // ORDER 360S — spelaren öppnar lokaltidningen och alla nya recensioner räknas som lästa.
  | { type: 'MARK_REVIEWS_READ' }
  // ORDER 370B.5 — spelaren öppnar portföljen och markerar alla aktuella evidensrader som sedda.
  | { type: 'MARK_PORTFOLIO_SEEN'; keys: readonly string[] }
  // ORDER 280 — ångra ett inköp på morgonen: inköpspriset tillbaka.
  | { type: 'RETURN_ITEMS'; items: Record<string, number> }
  // ORDER 280 — Back your knowledge: spelaren startar själv en raket.
  // ORDER 293 — provspel: köa en raket till kvällens nästa plats (#playtest=1&rocket=…).
  | { type: 'QUEUE_INCIDENT'; incidentId: string }
  // ORDER 285 — gårdagens rester: svaret på frågan, och kortet stängt.
  | { type: 'ANSWER_SALVAGE'; optionId: string }
  | { type: 'CLOSE_SALVAGE' }
  // ORDER 289 — nästa skärm i kvällens flöde.
  | { type: 'EVENING_STEP'; to: 'transfer' | 'result' | 'compare' | 'lesson' | 'story' | 'fika' | 'offer' | 'shop' }
  // ORDER 316 — fikat: spelarens svar på dilemmat, eller Gå hem.
  | { type: 'FIKA_ANSWER'; optionId: 'A' | 'B' | 'C' | 'D' }
  | { type: 'FIKA_GO_HOME' }
  // ORDER 315a — Åsas erbjudande om nästa steg: Ta över eller Inte än.
  // ORDER 333 D — lokalen när vinbaren tas över (sim/districts.ts PREMISES); utan den Torget.
  | { type: 'LADDER_TAKE'; premises?: import('../sim/districts').PremisesId }
  // ORDER 341 C — flytta krogen till en annan lokal på morgonen, mot inredningen (sim/ladder.ts movePremises).
  | { type: 'MOVE_PREMISES'; premises: import('../sim/districts').PremisesId }
  | { type: 'LADDER_DECLINE' }
  // ORDER 283 — spelaren har läst introduktionen i Måltidens hus.
  | { type: 'SEE_HOUSE_INTRO' }
  // ORDER 077 §4 (M4) — morning menu composition. Freezes today's
  // dish list + pricing + ingredient cost per entry. Blocked once
  // service opens (§6 report gate: "set in the morning and stands").
  | { type: 'COMPOSE_MENU'; dishes: readonly { dishId: string; price: number }[] };

export interface CameraTarget {
  focus: Vec2;
  distance: number;
  yaw: number;
  pitch: number;
}

export interface CameraState {
  target: CameraTarget;
  actual: CameraTarget;
  label: ViewLabel;
  selection: Selection | null;
}

export type Selection =
  | { kind: 'building'; id: string; label: string; sub: string }
  | { kind: 'person'; role: string; intent: string; destination: string };

export interface BuildingRef {
  id: string;
  label: string;
  sub: string;
  position: Vec2;
}

// ORDER 300 §4 — spelarens namn och samtycket att framstegen sparas.
export interface PlayerRegistration {
  name: string;
  consent: boolean;
  // ORDER 300b — svaret om forskningen (Jag vill delta / Nej tack), skilt
  // från underskriften i liggaren. Sparas bara lokalt i speltillståndet och
  // sparfilen; inget skickas någonstans. Saknas i äldre sparfiler: inget svar,
  // alltså inget deltagande.
  research?: boolean;
  // ORDER 400 Del 4.3 (Anders 2026-12-18) — spelarens inriktning. Åsa ger råd
  // efter den: kock/maltidskreator → Metodköket; sommelier → Stensöta;
  // null/undefined → Åsa nämner alla platser i Måltidens hus.
  focus?: PlayerFocus | null;
}

// ORDER 400 Del 4.3 — spelarens valda inriktning (yrkesspåret).
export type PlayerFocus = 'kock' | 'maltidskreator' | 'sommelier';

// ORDER 303 C — ett svar i kväll, för morgonens recension.
export type ConsequenceSeverity = 'mild' | 'medium' | 'grave';
export interface AnswerReview {
  incidentId: string;
  right: boolean;
  severity: ConsequenceSeverity | null;
  // Ryktet, poäng på skalan 0–100.
  reputation: number;
  table: number | null;
  // ORDER 309 — bordets gästtyp (rösten i Recensioner i morse, D5 morningReviews.ts).
  guestType?: GuestType | null;
  // ORDER 309b — poängen som flyttade ryktet i kvällens koncept (felen gånger
  // förlåtelsen, sim/incidents.ts). Null när kvällen saknar koncept.
  conceptReputation?: number | null;
}
