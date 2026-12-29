// ORDER 262 (Nexus v1 etapp 0) — alla tal i spelet på ett ställe.
//
// Källa: `documentation/foundation/vision/NEXUS_SPELDESIGN_V1.md`.
// Varje grupp bär `section`, rubriken i speldesignen där talen står
// ("Rubrik > Underrubrik"). Testet `__tests__/balance.test.ts` läser
// speldesignen och hävdar att
//   1. varje `section` finns som rubrik i speldesignen,
//   2. varje tal i speldesignen finns här (eller står i testets lista
//      över tal som inte är spelvärden, med skäl),
//   3. ingen fil under `src/sim/` utom den här innehåller talvärden.
//
// Procent lagras som andelar (5 % → 0.05). Tal som speldesignen inte
// anger men som ordern kräver bär `openQuestion` med nummer i
// `documentation/architecture/NEXUS_V1_OPPNA_FRAGOR.md`. De är valda
// närmast speldesignen och går att ändra här utan annan kodändring.

import type { PavilionId } from '../strategic/knowledge/pavilions';
import type { KnowledgeAxis, StaffRole } from '../strategic/types';
import type { DistrictId, PremisesId, TruckSpotId } from './districts';

// Medaljnivåer i stigande ordning. Index + 1 = antal medaljsteg
// (Ekonomin > Marknaden: "brons är ett steg och platina fyra").
export const MEDAL_LEVELS = ['brons', 'silver', 'guld', 'platina'] as const;
export type MedalLevel = (typeof MEDAL_LEVELS)[number];

// ---------------------------------------------------------------------
// Tiden
// ---------------------------------------------------------------------

export const SEASON = {
  section: 'Tiden',
  weeks: 8,                    // "En säsong är åtta veckor"
  playthroughHours: 8,         // "En genomspelning tar omkring åtta timmar"
  realHoursPerWeek: 1          // "en timme per spelvecka"
} as const;

export const DAY = {
  section: 'Tiden',
  // Tid i verkligheten per fas, i minuter [min, max].
  realMinutes: {
    morning: [2, 3],
    service: [4, 5],
    evening: [1, 2]
  },
  scheduleSlots: 2,            // Morgon: "Fyller två platser i dagens schema"
  sundayScheduleSlots: 4       // "fyra schemaplatser i stället för två"
} as const;

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export const WEEK = {
  section: 'Tiden',
  daysPerWeek: 7,              // mermaid: "Veckan 7 dagar"
  serviceDays: 6,              // "sex servicedagar och en söndag"
  // Veckan börjar på måndag; spelets dag 1 är måndag vecka 1.
  weekdays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as readonly Weekday[],
  closedDay: 'sun' as Weekday,
  // Gästfaktor per veckodag. Speldesignen: "Måndag är lugn, fredag och
  // lördag är tunga. Söndagen är stängd." Talen är valda.
  openQuestion: 'F1',
  guestFactor: {
    mon: 0.7,
    tue: 0.8,
    wed: 0.9,
    thu: 1.0,
    fri: 1.3,
    sat: 1.4,
    sun: 0
  } as Record<Weekday, number>
} as const;

// ORDER 263 — kvällens service i v1. Speldesignen anger 4–5 minuter i
// verkligheten; simuleringen går i standardfarten 2× (`ui/SpeedToggle.tsx`),
// så servicen är 5 × 2 = 10 simulerade minuter, räknat från att
// servicen öppnas (opening och mise en place ingår). Spelaren väljer
// inte längden. Talet är valt.
const DEFAULT_SIM_SPEED = 2;
export const SERVICE = {
  section: 'Tiden',
  openQuestion: 'F11',
  defaultSimSpeed: DEFAULT_SIM_SPEED,
  simMinutes: DAY.realMinutes.service[1] * DEFAULT_SIM_SPEED
} as const;

// ORDER 264 — kvällen. Speldesignen anger 1–2 minuter i verkligheten
// för kvällsberättelsen och quizen; i standardfarten blir det 2 × 60 × 2
// = 240 simulerade sekunder innan nästa morgon börjar av sig själv.
// Spelaren kan gå vidare tidigare, och kvällen väntar medan quizen pågår.
const SECONDS_PER_MINUTE = 60;
export const EVENING = {
  section: 'Tiden',
  openQuestion: 'F17',
  simSeconds: DAY.realMinutes.evening[1] * SECONDS_PER_MINUTE * DEFAULT_SIM_SPEED
} as const;

export type HolidayId = 'midsommar' | 'grythyttedagarna' | 'vinprovning' | 'kraftskiva';

export interface Holiday {
  id: HolidayId;
  week: number;
  // Veckodagar högtiden gäller. Speldesignen anger vecka, inte dag.
  days: readonly Weekday[];
  guestFactor: number;
  // Förskjutning av efterfrågan: 'lunchAndDrink', 'tourists', 'wine',
  // 'finale'. Läses av marknaden i etapp 3.
  demand: 'lunchAndDrink' | 'tourists' | 'wine' | 'finale';
  // Speldesignen: veckorna 3 och 5 "är förslag som kan bytas mot
  // riktiga evenemang".
  fixed: boolean;
}

// ORDER 280 — klockan (Designs K1, leveransen kassan och kvällen): tio
// halvtimmesrutor från 18 till 23, rusningen 19.30–21.00 och sopbilen
// 23.40. Minuter efter servicens start.
export const CLOCK = {
  section: 'Tiden',
  cells: 10,
  cellMinutes: 30,
  rushFromMinutes: 90,
  rushToMinutes: 180,
  pickupAfterCloseMinutes: 40
} as const;

export const HOLIDAYS = {
  section: 'Tiden',
  openQuestion: 'F2',
  list: [
    { id: 'midsommar', week: 1, days: ['fri', 'sat'], guestFactor: 1.5, demand: 'lunchAndDrink', fixed: true },
    { id: 'grythyttedagarna', week: 3, days: ['fri', 'sat'], guestFactor: 1.6, demand: 'tourists', fixed: false },
    { id: 'vinprovning', week: 5, days: ['thu', 'fri', 'sat'], guestFactor: 1.2, demand: 'wine', fixed: false },
    { id: 'kraftskiva', week: 8, days: ['sat'], guestFactor: 1.8, demand: 'finale', fixed: true }
  ] as readonly Holiday[]
} as const;

// ---------------------------------------------------------------------
// Kunskapen
// ---------------------------------------------------------------------

export const PAVILIONS = {
  section: 'Kunskapen > Paviljongerna',
  // Teatern öppnas "när spelaren har silver i två paviljonger".
  theatreUnlock: { level: 'silver' as MedalLevel, pavilions: 2 },
  // Teaterns frågor "kombinerar två områden".
  theatreAreasPerQuestion: 2
} as const;

export const PRACTICE = {
  section: 'Kunskapen > Öva och pröva',
  questions: 5,                // "Fem frågor med förklaring efter varje svar"
  scheduleSlotsPerVisit: 1,     // "Ett besök i en paviljong kostar en schemaplats"
  // ORDER 409 Del 5 (Anders 2026-12-26) — tröskelvärden för övningsrummet.
  // Status på en underkategori efter rundor: `svag` (senaste <3), `ovad`
  // (en runda), `saker` (två senaste ≥4 av 5). Svag går före säker.
  roundSize: 5,                 // uppgifter per övningsrunda
  rundorPassThreshold: 4,       // ≥ 4 av 5 = godkänd runda
  sakerLookback: 2,             // antalet senaste rundor för "säker"
  svagMaxRatt: 3,               // senaste < 3 rätt = "svag"
  examPassThreshold: 6,         // ≥ 6 av 8 på provet = godkänt
  examSize: 8,                  // 8 frågor i provet
  // Beslut Anders 2026-12-29: 20 s per uppgift i F9 Rusningen.
  rusningenTimeMs: 20000
} as const;

export const EXAM = {
  section: 'Kunskapen > Öva och pröva',
  questionsDrawn: 8,           // "Åtta frågor dras ur nivåns tio"
  questionsPerLevel: 10,
  correctToPass: 6,            // "Sex rätt ger medaljen"
  // ORDER 270 (provspel 2026-09-27): "Proven på tid: 30 sekunder per
  // fråga. Hinner spelaren inte svara räknas det som fel. Övningen är
  // utan tid och visar förklaringen." Verklig tid.
  secondsPerQuestion: 30
} as const;

// Frågebanken: "fyra alternativ".
export const OPTIONS_PER_QUESTION = 4;
export const QUESTION_BANK = {
  section: 'Kunskapen > Frågebanken',
  optionsPerQuestion: OPTIONS_PER_QUESTION,
  bronzePlaceholderQuestions: 40   // "bronsbankens 40 frågor"
} as const;

export const MEDALS = {
  section: 'Kunskapen > Medaljerna',
  levels: MEDAL_LEVELS          // brons, silver, guld, platina
} as const;


// ---------------------------------------------------------------------
// Ekonomin
// ---------------------------------------------------------------------

export const FLOOR = {
  section: 'Ekonomin > Golvet',
  // Värde per medaljnivå: "ingen 0, brons 15, silver 30, guld 55, platina 90".
  medalValue: { none: 0, brons: 15, silver: 30, guld: 55, platina: 90 } as Record<MedalLevel | 'none', number>,
  // G = 0,6 × huvudpaviljongens värde + 0,4 × snittet av övriga
  mainPavilionWeight: 0.6,
  otherPavilionsWeight: 0.4,
  // "G kan aldrig bli högre än 90." Procent av klassens normala veckointäkt.
  maxPercent: 90,
  // Golvet anges i procent; andel = procent / 100.
  percentBase: 100
} as const;

// ORDER 280 — hyran och lönerna (Vision Owner 2026-09-29): "Inför en
// veckohyra per klass, dragen vid veckoavräkningen och synlig i
// tidningen, och visa lönerna som en veckorad i avräkningen. Kalibrera
// hyran så att den rimliga spelaren går plus med ungefär 5–10 % av
// veckointäkten, och den svaga spelaren nedgraderas inom två till tre
// veckor." Hyran per klass i kronor i veckan; vinbaren är kalibrerad
// (reports/order280/rent-calibration.json), de andra klasserna har samma
// andel av sin normala veckointäkt tills deras paket är skrivna (F53).
// ORDER 285 — gårdagens rester (Vision Owner 2026-09-29, tredje
// provspelet: "Svinnet ska kunna användas nästa dag, med frågor om hur
// råvarorna tas tillvara"). Den rätt som hade flest osålda portioner läggs
// undan i kylrummet, om de var minst minPortions; en fråga på morgonen
// avgör. Rätt svar: portionerna går att sälja och den ekologiska
// hållbarheten stiger per portion. Fel svar eller inget svar före
// öppning: sopbilen tar dem (kilo × taxan, utan ny hämtningsavgift) och
// den ekologiska sjunker. Talen är valda (F55).
export const SALVAGE = {
  section: 'Servicen > Kvällens resultat',
  openQuestion: 'F55',
  minPortions: 3,
  ecologicalPerPortion: 0.004,
  ecologicalWrongPerPortion: 0.002
} as const;

// ORDER 287a — de tre hållbarheterna som nivåer 0–10 med förra kvällens
// nivå (documentation/game-design/FORSLAG_HALLBARHETERNA_0_10.md, godkänt
// av Vision Owner 2026-09-29 med villkoret att den ekonomiska marginalen
// räknar med morgonens inköp). Nivån räknas ur kvällen:
// - social: 10 × (andelen av kvällens gäster som gick nöjda × socialHappy
//   + personalens ork vid stängning × socialMorale);
// - ekonomisk: dagens marginal (kassans förändring över dagen mot kvällens
//   intäkt), där economicFloor är nivå 0 och economicCeil nivå 10;
// - ekologisk: 10 × (1 − osålda portioner till sopbilen / portionerna vid
//   öppning), minus ecologicalLeftoverPenalty om gårdagens rester gick till
//   sopbilen.
export const SUSTAINABILITY_LEVELS = {
  section: 'Servicen > Kvällens resultat',
  max: 10,
  socialHappy: 0.7,
  socialMorale: 0.3,
  economicFloor: -0.25,
  economicCeil: 0.35,
  ecologicalLeftoverPenalty: 1
} as const;

// ORDER 284 — 0,15 → 0,17 efter portionsboken (stockPackages.ts
// dishPortions): mindre svinn gav den rimliga spelaren 11,8 % vid 0,15
// (reports/order284/rent-check.json vid 0,17: 9,9 %; week-players.json: 5,0 %).
// ORDER 288 (F59, Vision Owner 2026-10-01: "kalibrera vinsten mot målet
// 5–10 % när rivalerna delar gästerna") — 0,17 → 0,32 med rivalerna och
// bussen i byn: 0,30 gav den rimliga spelaren 9,8 % och 0,35 5,8 %
// (reports/order288/rent-calibration.json, 20 frön); 0,32 ligger i målet.
export const RENT = {
  section: 'Ekonomin > Hyran och lönerna',
  openQuestion: 'F59',
  shareOfNormalWeeklyRevenue: 0.32,
  // ORDER 294 (Vision Owner 2026-10-02): "första och andra veckan ligger på den
  // gamla nivån (17 %), därefter full hyra (32 %)". Säsongens veckor 1–2.
  // ORDER 303c (Anders 2026-10-05: "Halva ska stänga 30–50 % av
  // säsongerna … välj spak själv, till exempel … de fasta kostnaderna") —
  // ingen hyra säsongens fyra första veckor (förut 17 % veckorna 1–2). En
  // spelare som har hälften rätt hinner då längre innan kassan går under
  // noll, utan att startkassan höjs (Vision Owner 2026-10-02: "Startkassan
  // sänks kraftigt"). reports/order303c/kalib/H3.
  introShareOfNormalWeeklyRevenue: 0,
  introWeeks: 4,
  reasonableResultShare: [0.05, 0.1] as readonly number[],
  weakDowngradeWeeks: [2, 3] as readonly number[]
} as const;

export const LOAN = {
  section: 'Ekonomin > Lånet',
  amortisationWeeks: 8,        // "amorteras lika under säsongens åtta veckor"
  // "med fem procents ränta". Tolkning: 5 % av lånebeloppet över
  // säsongen, fördelat lika per vecka.
  interestRate: 0.05,
  openQuestion: 'F3'
} as const;

// ORDER 411 Del A (Anders 2026-12-27) — revansch efter konkurs. När
// verksamheten stängt och spelaren klarat ett nytt prov (ny paviljong eller
// nästa nivå) öppnar Hyttebanken ett omstartslån. Omstartslånet är alltid
// under det första lånet (10 000–40 000 kr, LADDER). Spärren verifieras i
// test. Formel: baseSek + newMedals × perExtraMedalSek, tak maxSek.
export const RESTART_LOAN = {
  section: 'Ekonomin > Lånet > Revansch efter konkurs',
  /** Grundbelopp för omstartslånet (kr). */
  baseSek: 5000 as number | null,
  /** Tillägg per nytt godkänt prov sedan konkursen (kr). */
  perExtraMedalSek: 5000 as number | null,
  /** Tak för omstartslånet (kr). */
  maxSek: 15000 as number | null,
  /** Spärr: omstartslånet är alltid mindre än det första lånet på samma
   *  meriter. Skalfaktor relativt första lånets erbjudna belopp. */
  mustBeBelowFirstLoanShare: 1.0
} as const;

// ORDER 288 — byn och konkurrensen (Vision Owner 2026-10-01: "Rivaler som
// styrs av datorn: Torgkrogen, Pizzeria Grytan, Sjöboden och Hotellets
// matsal, med eget namn, egen mat, egna priser, eget rykte och egna
// stjärnor, plus food trucks som parkerar på olika platser varje kväll. De
// drar gäster från samma gemensamma flöde som du."). Logiken ur Designs
// nexus-leverans-2026-10-01-byn-och-gasterna (Byn och gasterna.html PREF,
// choose; byTruckar.js SPOTS, TRUCKS, EVENINGS), talen omräknade till
// spelets notor (GUESTS.walletSek) och valda (F63). sim/village.ts läser dem.
// ORDER 313 §9 — Byn just nu: pilen jämför placeringen nu med placeringen för trendWindowMin
// spelminuter sedan (ORDER 318: den senaste kvarten, Designs D6 VILLAGE_NOW).
// sim/villageNow.ts läser den.
export const VILLAGE_NOW = { trendWindowMin: 15 } as const;

export const VILLAGE = {
  section: 'Ekonomin > Byn',
  openQuestion: 'F63',
  // ORDER 296 — byns gäster kommer mellan de här klockslagen (minuter),
  // flest mitt i kvällen (triangelfördelning). Byns figurer (VillageLife) och
  // bandet i HUD:en (sim/villageLive.ts) läser samma fönster.
  arriveFromMinute: 19 * 60 + 5,
  arriveUntilMinute: 22 * 60 + 30,
  // Triangelns topp, som andel av fönstret (mitt i kvällen).
  arrivePeakShare: 0.5,
  // Byns gäster per typ: andelen av dagens pool (MARKET.basePoolPerDay).
  poolMix: { student: 0.3, middle: 0.5, high: 0.2 },
  // Stjärnorna ur ryktet (0–1): 1 + ryktet × 4, avrundat, 1–5.
  stars: { min: 1, max: 5 },
  // Prototypens choose(): smaken gånger (bas + per stjärna × stjärnor).
  // Studenten bryr sig inte om stjärnorna (prototypen: "Stjärnorna spelar
  // minst roll").
  starWeight: { base: 0.4, perStar: 0.35, ignoredBy: ['student'] as readonly string[] },
  // Priset: en nota per gäst över vad typen helst betalar i byn väger
  // (gränsen / notan) upphöjt till priceExponent. Gränserna är på spelets
  // skala: vinbarens nota per gäst är omkring 110–220 kr (veckans intäkt per
  // gäst i reports/order288/village.json), inte plånboken i GUESTS.walletSek
  // som är vad gästen högst kan lägga.
  priceComfortSek: { student: 130, middle: 260, high: 520 },
  priceExponent: 2,
  // Spelarens krog: smaken per rum (prototypens "Vår krog", var, gånger
  // 1,75), och notan när veckan ännu saknar kvällar (sedan veckans intäkt
  // per gäst). Med prototypens tal tog rivalerna en tredjedel av spelarens
  // gäster onsdag–lördag, och fredagens kö försvann (ORDER 267). Gånger 1,75
  // når den rimliga spelaren (brons i tre, ryktet 0,6) kunskapens tak också
  // en lördag; rivalerna tar gäster när ryktet faller eller en rival stiger.
  playerTaste: {
    default: { student: 2.1, middle: 4.2, high: 3.5 },
    // ORDER 350B B5 (Anders 2026-12-03) — M3: mentornVinbar ska sluta över startkapitalet vid
    // Torget. Baseline (reports/order350b6): 26k mot start 82k = förlust 56k. Första iteration
    // 2,9/5,9/5,9 (+40 %) gav bara 28k → otillräckligt. Höjt till 3,5/7,0/7,0 (+67 %) så att
    // vinbaren vid Torget tjänar nog att täcka hyran och amorteringen; de svaga stänger lika
    // mycket som förut (M5 mäts vid vagnen). Rivalernas kvalitet och priser står kvar.
    vinbaren: { student: 3.5, middle: 7.0, high: 7.0 },
    ölkrogen: { student: 5.25, middle: 4.2, high: 1.05 }
  } as Record<string, { student: number; middle: number; high: number }>,
  playerBillSek: 160,
  // Krogarna. reputation är startryktet (0–1); stjärnorna följer ryktet.
  // seats och turns sätter hur många de kan ta en kväll; billSek är notan
  // per gäst. openDays: kvällarna de har öppet.
  // ORDER 315 (Anders 2026-10-06) — level: konkurrentens nivå, Enkel · Mellan ·
  // Exklusiv (nycklarna enkel, bistro, soigne som CONCEPT). Visas i Byn just nu;
  // påverkar inte simuleringen än.
  rivals: [
    { id: 'torgkrogen', level: 'bistro', kind: 'restaurant', reputation: 0.5, billSek: 210, seats: 44, turns: 1.6, taste: { student: 1, middle: 3, high: 1.5 }, openDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
    { id: 'pizzeria-grytan', level: 'enkel', kind: 'restaurant', reputation: 0.1, billSek: 120, seats: 34, turns: 2, taste: { student: 5, middle: 1, high: 0 }, openDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
    { id: 'sjoboden', level: 'bistro', kind: 'restaurant', reputation: 0.3, billSek: 250, seats: 30, turns: 1.4, taste: { student: 2, middle: 2.6, high: 1 }, openDays: ['wed', 'thu', 'fri', 'sat'] },
    { id: 'hotellets-matsal', level: 'soigne', kind: 'restaurant', reputation: 0.75, billSek: 430, seats: 56, turns: 1.2, taste: { student: 0, middle: 0.6, high: 3 }, openDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
    { id: 'grillvagnen', level: 'enkel', kind: 'truck', reputation: 0.3, billSek: 95, seats: 0, turns: 0, taste: { student: 4, middle: 2, high: 0.2 }, openDays: ['tue', 'wed', 'thu', 'fri', 'sat'] },
    { id: 'tacovagnen', level: 'enkel', kind: 'truck', reputation: 0.1, billSek: 85, seats: 0, turns: 0, taste: { student: 4.5, middle: 1.5, high: 0.1 }, openDays: ['wed', 'thu', 'fri', 'sat'] }
  ] as ReadonlyArray<{ id: string; level: 'enkel' | 'bistro' | 'soigne'; kind: 'restaurant' | 'truck'; reputation: number; billSek: number; seats: number; turns: number; taste: { student: number; middle: number; high: number }; openDays: readonly Weekday[] }>,
  // Vagnarna tar så här många gäster en kväll (de äter stående vid luckan).
  truckGuestsPerEvening: 40,
  // Paket 2:s tre platser (byTruckar.js SPOTS), och var vagnarna står varje
  // veckodag (EVENINGS, utökat till hela veckan): olika platser varje kväll.
  truckSpots: ['torget', 'maltidens-hus', 'sjon'] as const,
  truckSchedule: {
    mon: { grillvagnen: 'torget', tacovagnen: 'sjon' },
    tue: { grillvagnen: 'maltidens-hus', tacovagnen: 'torget' },
    wed: { grillvagnen: 'sjon', tacovagnen: 'maltidens-hus' },
    thu: { grillvagnen: 'torget', tacovagnen: 'maltidens-hus' },
    fri: { grillvagnen: 'torget', tacovagnen: 'sjon' },
    sat: { grillvagnen: 'sjon', tacovagnen: 'maltidens-hus' },
    sun: { grillvagnen: 'torget', tacovagnen: 'sjon' }
  } as Record<Weekday, Record<string, 'torget' | 'maltidens-hus' | 'sjon'>>,
  // Rivalens pris en kväll: notan gånger 1 ± detta (fröets slump).
  priceSpread: 0.08,
  // Kvällens intäkt per gäst: notan gånger 1 ± detta.
  billSpread: 0.12,
  // Rivalens rykte efter kvällen: + step × (fullhet − målet) ± brus,
  // inom min–max. Fullheten är gästerna mot platserna gånger sittningarna.
  reputationStep: 0.02,
  reputationTargetFullness: 0.6,
  reputationNoise: 0.015,
  reputationRange: [0.05, 0.95] as readonly number[],
  // Bussen med turister (Vision Owner: "En buss med 30 turister anländer
  // 20.15. De väljer krog efter rykte."). Aviseringen kommer en halvtimme
  // före. De väljer en krog (inte vagnarna) med vikten stjärnor upphöjt
  // till starsExponent, och kommer utöver dagens pool. Sällskapen i bussen.
  bus: { tourists: 30, announceMinute: 1185, arriveMinute: 1215, weekdays: ['fri', 'sat'] as readonly Weekday[], starsExponent: 2, partySizes: [3, 5] as readonly [number, number], type: 'middle' as const },
  // Hur länge aviseringen syns, i spelsekunder.
  noticeSimSeconds: 24
} as const;

// ORDER 332 D–G — kvarteren (Kvarteren, konkurrensen och spellägena, etapp 1; beslut i avsnitt 7, Anders 2026-10-12).
// Spelarens krog ligger på Torget, och Torgets tal är dagens (punkt 7): Torget har alla faktorer 1 och byns
// blandning (VILLAGE.poolMix), så att mätningarna står sig. De andra kvarteren är avvikelser från Torget.
// I etapp 1 står bara foodtrucken i de andra kvarteren (lokalerna kommer i ORDER 333). Rivalerna i VILLAGE.rivals
// är byns krogar och delas av alla kvarter tills de blir AI-krogar per kvarter i etapp 2 (punkt 4).
//
// Så väljer gästen (avsnitt 2): vikten för en krog är smaken × stjärnorna × priset × kvaliteten (sim/village.ts).
//   - Plånboken bestämmer vikten för priset: priceExponent × walletPriceK, och gränsen gästen helst betalar
//     (VILLAGE.priceComfortSek) × walletComfortK. Notan vid vagnen följer kvarterets gäster (doorMix, GUEST_TYPES).
//   - Kräsenheten bestämmer vikten för kvaliteten: exp(pickiness × (kvaliteten − qualityRef)). Torget 0 (dagens
//     modell, där kvaliteten bara syns genom ryktet och stjärnorna). starK skalar stjärnornas vikt (sjön låg).
//   - quality: vad kvarterets gäster läser som kvalitet. 'whole' = rätten, vinet och servicen (qualityFood,
//     qualityDrink, qualityService i rummet; Gästgivaregården väger helheten). 'medals' = medaljerna och proven
//     från Måltidens hus (medaljstegen; Campus väger det som går att visa inom ämnet).
//   - Rivalernas kvalitet efter nivån (rivalQuality).
// pool: kvarterets gäster mot Torgets en vanlig dag (före veckodagen, som WEEK.guestFactor redan bär).
export const DISTRICTS = {
  section: 'Ekonomin > Byn',
  qualityRef: 0.5,
  rivalQuality: { enkel: 0.35, bistro: 0.55, soigne: 0.8 } as Record<'enkel' | 'bistro' | 'soigne', number>,
  // Säsongen i simuleringen är sommaren: vecka 1 midsommar, vecka 8 kräftskivan (HOLIDAYS). Terminen börjar
  // vecka 8 (uppropet); sommarkurserna på campus ger några studenter före det. Sjön är öppen veckorna 1–6.
  termWeeks: [8] as readonly number[],
  // Konferensdagarna på campus (kurs- och konferensdagar), veckor och dagar.
  conference: { weeks: [2, 4, 6, 7] as readonly number[], days: ['tue', 'wed', 'thu'] as readonly Weekday[] },
  // Marknadsdagarna är torgets bästa dagar (punkt 5): högtiderna med turister (HOLIDAYS.demand 'tourists',
  // Grythyttedagarna). Torget har dem redan i kalenderns gästfaktor; de andra kvarteren tappar gäster till torget.
  marketDemand: ['tourists'] as readonly string[],
  list: {
    torget: {
      // ORDER 350B B1 (Anders 2026-12-03): Torget läser kvaliteten lågt. Förut 0 — spelaren märkte inget av sin
      // kunskap här, vilket bröt grundregeln om synliga val. 0,6 är ett startvärde som kalibreras mot målen i § 3.
      pool: 1, doorMix: null, walletPriceK: 1, walletComfortK: 1, pickiness: 0.6, starK: 1, quality: 'whole',
      // ORDER 389F kalibreringsbeslut 2 (Anders 2026-12-16): vädret ska
      // påverka Torget. Sol drar folk ut; regn stannar hemma. Siffror från
      // §F.2 i ordern.
      weekday: null, outOfTermK: 1, termK: 1, seasonByWeek: null, marketK: 1, conferenceK: 1, weatherK: { sun: 1.15, rain: 0.6, wind: 0.85, cool: 0.9 }, openWeeks: null
    },
    student: {
      // Studenter och unga: liten plånbok, låg till medel kräsenhet, terminstid, vardagar och AW.
      // ORDER 334 A — sommarkurserna på campus (Anders 2026-10-22): studenter också utanför terminen. Förut 0,45.
      // ORDER 350B B1 (Anders 2026-12-03): studentkvarteret läser kvaliteten lågt — 0,4, lägre än Torgets 0,6
      // eftersom studenterna är prisvänligare. Förut 0.
      pool: 0.8, doorMix: { student: 0.75, middle: 0.25, high: 0 }, walletPriceK: 1.6, walletComfortK: 0.85, pickiness: 0.4, starK: 1, quality: 'whole',
      weekday: { mon: 1.1, tue: 1.1, wed: 1.15, thu: 1.25, fri: 0.95, sat: 0.7, sun: 0 }, outOfTermK: 0.65, termK: 1.15, seasonByWeek: null, marketK: 0.85, conferenceK: 1, weatherK: null, openWeeks: null
    },
    gastgivaregarden: {
      // Kulturturister och hotellets gäster: stor plånbok, hög kräsenhet (helheten), sommaren och helgen.
      pool: 0.55, doorMix: { student: 0.05, middle: 0.4, high: 0.55 }, walletPriceK: 0.5, walletComfortK: 1.5, pickiness: 3, starK: 1.3, quality: 'whole',
      weekday: { mon: 0.9, tue: 0.9, wed: 0.95, thu: 1, fri: 1.15, sat: 1.25, sun: 0 }, outOfTermK: 1, termK: 1, seasonByWeek: [1.25, 1.3, 1.3, 1.3, 1.25, 1.15, 1, 0.95], marketK: 0.9, conferenceK: 1.1, weatherK: null, openWeeks: null
    },
    campus: {
      // Lärare, konferenser och besökare: medel till stor plånbok, hög kräsenhet inom ämnet (medaljerna och proven).
      pool: 0.5, doorMix: { student: 0.2, middle: 0.35, high: 0.45 }, walletPriceK: 0.8, walletComfortK: 1.2, pickiness: 3, starK: 1, quality: 'medals',
      weekday: { mon: 1.2, tue: 1.25, wed: 1.25, thu: 1.2, fri: 0.85, sat: 0.4, sun: 0 }, outOfTermK: 0.85, termK: 1.15, seasonByWeek: null, marketK: 0.9, conferenceK: 1.9, weatherK: null, openWeeks: null
    },
    sjon: {
      // Familjer, badgäster och båtfolk: medel plånbok, låg kräsenhet. Sommardagar och fint väder (avsnitt 7 punkt 2);
      // nästan tom en regnig vardag. Stängd efter vecka 6.
      pool: 0.45, doorMix: { student: 0.1, middle: 0.75, high: 0.15 }, walletPriceK: 1, walletComfortK: 1, pickiness: 0, starK: 0.6, quality: 'whole',
      weekday: { mon: 0.7, tue: 0.75, wed: 0.8, thu: 0.9, fri: 1.2, sat: 1.6, sun: 0 }, outOfTermK: 1, termK: 1, seasonByWeek: [1.3, 1.4, 1.4, 1.35, 1.25, 1.05, 0, 0], marketK: 0.9, conferenceK: 1, weatherK: { sun: 1.3, rain: 0.35, wind: 0.7, cool: 0.6 }, openWeeks: [1, 2, 3, 4, 5, 6] as readonly number[]
    }
  } as Record<DistrictId, DistrictSpec>,
  // Foodtruckens platser: avgiften per kväll vagnen står där. Torget ingår i veckans tillstånd
  // (FOODTRUCK.pitchFeeWeeklySek), så Torgets tal är dagens.
  // ORDER 333 B — Magasinsgatan (avsnitt 8 punkt 2): gästerna som på torget, en egen avgift. Den lägsta av platserna.
  truckSpotFeeSek: { torget: 0, prastgatan: 150, gastgivaregarden: 350, campus: 250, sjon: 300, magasinsgatan: 100 } as Record<TruckSpotId, number>,
  // ORDER 334 A — lokalens hyra gånger klassens (RENT). Källaren är billigare (Anders 2026-10-22: "lägre hyra").
  premisesRentK: { torget: 1, kallaren: 0.7, salongen: 1, glashornet: 1 } as Record<PremisesId, number>,
  // ORDER 334 B — Magasinsgatan är bybornas gata (Anders 2026-10-22): få gäster, mest bybor, och stamgäster som blir
  // fler för varje kväll vagnen stått där (economy.truckNights). Avgiften står kvar (truckSpotFeeSek).
  //   poolK: gatans gäster mot Torgets samma kväll; doorMix: vilka de är;
  //   regularsPerEvening: stamgäster till per kväll vagnen stått där förut; regularsMax: taket.
  // ORDER 336 C (Anders 2026-10-22): +4 per kväll (förut 2), taket 30; followShare: andelen av kvällens stamgäster som
  //   följer med när spelaren tar över vinbaren och kommer dit varje kväll (economy.followingRegulars).
  // ORDER 337 B (Anders 2026-10-22): taket vid vagnen 20 (förut 30); i kön sjunker inte stamgästernas nöjdhet och de
  //   går inte ur kön (strategic/simulation/service.ts), så deras väntan sänker inte ryktet.
  magasinsgatan: { poolK: 0.35, doorMix: { student: 0.1, middle: 0.85, high: 0.05 }, regularsPerEvening: 4, regularsMax: 20, followShare: 0.5 },
  // Beslut 2026-12-18 (ORDER 388 B §1) — tillstånd per plats. Prästgatan och
  // Magasinsgatan är alltid öppna (null = inget krav). Torget/Campus/Sjön
  // kräver brons (vilken medalj som helst). Gästgivaregården kräver silver
  // (minst en silvermedalj). Används av progressionRules.truckSpotUnlocked.
  truckSpotRequires: {
    torget: 'bronze',
    campus: 'bronze',
    gastgivaregarden: 'silver',
    sjon: 'bronze',
    prastgatan: null,
    magasinsgatan: null
  } as Record<TruckSpotId, 'bronze' | 'silver' | null>,
  // Beslut 2026-12-18 (ORDER 388 C) — kvarterens kapital. Varje plats växer
  // en kapitaltyp; effektvärden under reputation.ts / portfolio.ts /
  // gäst-pool. Magasinsgatans effekt finns redan (regularsPerEvening etc).
  capital: {
    torget: { kind: 'economic' as const, effectKey: null as string | null },
    magasinsgatan: { kind: 'social' as const, effectKey: null as string | null },
    prastgatan: { kind: 'social' as const, effectKey: 'reputationSpreadK', value: 1.5 },
    campus: { kind: 'scientific' as const, effectKey: 'evidencePerWeek', value: 1 },
    gastgivaregarden: { kind: 'cultural' as const, effectKey: 'reviewWeightK', value: 1.5 },
    sjon: { kind: 'ecological' as const, effectKey: 'ecoGuestK', min: 0.9, max: 1.2, k: 0.2, pivotWasteShare: 0.15 }
  } as const
} as const;

// ORDER 350B B2 (Anders 2026-12-03) — stamgästerna följer kvaliteten. Efter varje kväll:
// ryktets ändring (reputationDelta i sim/economy.ts recordEvening) är proxy för kvällens kvalitet.
// Är den över good höjs economy.regularsAdj med 1 (högst +adjMax), under bad sänks den med 1
// (lägst -adjMax). Adj adderas i truckRegularsTonight (vid Magasinsgatan) och i followingRegulars-
// räkningen för restauranger (sim/districts.ts). En god kväll ger fler stamgäster nästa vecka;
// en dålig kväll tar några.
export const QUALITY_REGULARS = {
  section: 'Ekonomin > Byn',
  goodReputationDelta: 0.02,
  badReputationDelta: -0.02,
  adjMax: 10
} as const;

// ORDER 334 A — AW i källaren (Anders 2026-10-22: "byborna på AW"). En satsning på morgonen, bara när krogen står i
// en av lokalerna i premises och bara på vardagarna i days: byborna kommer efter jobbet, guests fler i kvällens tak,
// alla bybor (bokningens mellangrupp).
export const AFTER_WORK = {
  section: 'Ekonomin > Byn',
  activityId: 'after-work',
  costSek: 500,
  guests: 12,
  premises: ['kallaren'] as readonly PremisesId[],
  days: ['mon', 'tue', 'wed', 'thu', 'fri'] as readonly Weekday[]
} as const;

export interface DistrictSpec {
  pool: number;
  doorMix: { student: number; middle: number; high: number } | null;
  walletPriceK: number;
  walletComfortK: number;
  pickiness: number;
  starK: number;
  quality: 'whole' | 'medals';
  weekday: Record<Weekday, number> | null;
  outOfTermK: number;
  termK: number;
  seasonByWeek: readonly number[] | null;
  marketK: number;
  conferenceK: number;
  /** Vädret vid vagnen (TRUCK_WEATHER) gånger kvarterets gäster, utöver TRUCK_WEATHER.footfall. null = 1. */
  weatherK: Record<'sun' | 'rain' | 'wind' | 'cool', number> | null;
  openWeeks: readonly number[] | null;
}

// ORDER 332 D — gästerna på gatan per kvarter (avsnitt 7: "olika gäster på gatorna"; Designs D15 §3, förslag).
// Bara det som syns: vilka gående som går i ett kvarter och hur de rör sig (scene/village/districtStreet.ts,
// scene/OsmPedestrians.tsx; avsnittet i speldesignen är Byn). Simuleringens gäster per krog (VILLAGE, DISTRICTS) ändras inte.
//   mix: andelarna per kvarter (D15 STREET_MIX, oförändrade). family = en vuxen bybo och ett barn hand i hand (D12).
//   parties: antalet sällskap per kvarter i kvarterets eget lager av gående, utöver byns gående (OsmPedestrians,
//     som också tar kvarterets andelar där de går). Sjön har bara sitt eget lager, med antalet ur lake.
//   lake: Sjöns två lägen (D15 LAKE_MODES). walkers = gående på stigen (D15 talet, personer). Läget är
//     sommarhelgen när sjön är öppen (DISTRICTS.list.sjon.openWeeks), dagen är en av busyWeekdays och det inte
//     regnar vid vagnen; annars höstvardagen.
//   style: hur de rör sig (D15 d15Manus.js streetWalkers): farten i m/s per grupp, var fjärde student har bråttom,
//     studenterna i grupper om upp till tre, gourmeterna och konferensfolket i par, turisterna stannar och tittar.
export type StreetGroupKey = 'villager' | 'student' | 'tourist' | 'business' | 'gourmet' | 'family';
export const DISTRICT_STREET = {
  section: 'Ekonomin > Byn',
  source: 'Designs D15 kvarterPlatser.js STREET_MIX och LAKE_MODES, d15Manus.js streetWalkers (förslag)',
  mix: {
    torget: { villager: 0.4, tourist: 0.2, student: 0.2, business: 0.1, gourmet: 0.1 },
    student: { student: 0.75, villager: 0.25 },
    gastgivaregarden: { tourist: 0.55, gourmet: 0.35, villager: 0.1 },
    campus: { business: 0.6, tourist: 0.2, student: 0.2 },
    sjon: { family: 0.55, villager: 0.3, tourist: 0.15 }
  } as Record<DistrictId, Partial<Record<StreetGroupKey, number>>>,
  // Personer i kvarterets eget lager (D15: sju till nio per plats inom 30 m; här för hela kvarteret).
  walkers: { torget: 10, student: 14, gastgivaregarden: 10, campus: 12, sjon: 0 } as Record<DistrictId, number>,
  lake: {
    autumnWeekday: { walkers: 2 },
    summerWeekend: { walkers: 9 },
    busyWeekdays: ['fri', 'sat'] as readonly Weekday[]
  },
  style: {
    speedMps: { villager: 0.85, student: 0.9, tourist: 0.72, business: 0.85, gourmet: 0.85, family: 0.7 } as Record<StreetGroupKey, number>,
    studentHurriedShare: 0.25,
    studentHurriedMps: 1.35,
    partySize: { villager: 1, student: 3, tourist: 1, business: 2, gourmet: 2, family: 2 } as Record<StreetGroupKey, number>,
    // Turisterna stannar och tittar: en paus mitt på vägen var touristStopEveryS, touristStopS lång.
    touristStopEveryS: [8, 16] as readonly [number, number],
    touristStopS: [3, 6] as readonly [number, number],
    // Sällskapet går abreastM isär (D15 d15Manus.js). Familjen hand i hand: barnet childSideM bredvid den vuxna och
    // childAheadM före, så att händerna möts (D12 d12Manus.js CHILD_SIDE, CHILD_AHEAD), och childSizeK av den
    // vuxnas storlek (D12 hm 0,58).
    abreastM: 0.72,
    childSideM: 0.81,
    childAheadM: 0.1,
    childSizeK: 0.58
  }
} as const;

export const MARKET = {
  section: 'Ekonomin > Marknaden',
  baseShareCap: 0.20,          // "20 %"
  shareCapPerMedalStep: 0.03,  // "plus 3 procentenheter per medaljsteg"
  // Tolkning: medaljsteg summeras över alla paviljonger.
  openQuestion: 'F4',
  // ORDER 265 (F21) — Grythyttans gästpool en vanlig dag (gästfaktor 1),
  // före veckodag, högtid och första veckan (kalenderns gästfaktor).
  // Härlett ur reports/order265/normal-weekly-revenue.json: vinbaren
  // spelas i kvarterskrogens rum (F20), som drar 259,5 gäster per vecka
  // (median, result.kvarterskrogen.guestsPerWeek) = 43,25 per servicedag.
  // Taket ska bita vid klassens ingångsnivå (brons i tre = tre steg =
  // 29 %) vid 90 % av det rummet drar: 43,25 × 0,9 / 0,29 ≈ 134. Med fler
  // medaljer släpper taket; utan medaljer har spelaren ingen verksamhet.
  basePoolPerDay: 134,
  // ORDER 339 A (Anders 2026-10-22) — kvällens tak växer med lokalens platser mot klassens vid Torget
  // (sim/premisesScale.ts premisesCapK): taket gånger (platser / Torgets) ^ exponenten. Efterfrågan bestämmer
  // fortfarande hur många som kommer.
  premisesSeatExponent: 2
} as const;

// ORDER 339 C (Anders 2026-10-22: "Ett halvtomt rum: stämningen sjunker när beläggningen är låg") — från klockan
// fromMinute (spelminuter sedan midnatt), med dörrarna öppna, räknas beläggningen (upptagna platser mot rummets).
// Kvällens resultat säger "Rummet kändes tomt" när rummet varit halvtomt minst resultMinutes.
// ORDER 340 D (Anders 2026-10-23: "Det tomma rummet känns: mätaren sjunker tydligt under 30 % beläggning") — det tomma
// rummets del av rummets stämning (day.emptyRoomLift, i MOOD_BALANCE roomMoodLift som mätaren, gästerna och notan läser)
// går mot floor så länge färre än threshold av platserna är upptagna, och tillbaka mot 0 när rummet fylls, med
// liftPerGameMinute. floor −0,2 är mer än ett av mätarens fem steg (MOOD_BALANCE.threshold). Förut −0,08, som mätaren
// inte visade (reports/order339/tomt.json). lookBelow: gästerna tittar ut över de tomma borden under den nivån.
export const EMPTY_ROOM = {
  section: 'Servicen > Gästerna',
  threshold: 0.3,
  fromMinute: 19 * 60,
  liftPerGameMinute: 0.01,
  floor: -0.2,
  resultMinutes: 45,
  lookBelow: -0.05
} as const;

// ORDER 339 B (Anders 2026-10-22: "En större lokal kostar") — hyran följer ytan och laget följer platserna
// (sim/premisesScale.ts). areaM2: lokalens yta som hyrs (D15: källaren 144 m², salongen 236 + köket 59, Flygeln
// cirka 270; Torget vinbarens hus 145). teamExponent: laget (lönerna och tempot) gånger (platser / Torgets) ^ det.
// areaExponent: hyran gånger (yta / Torgets) ^ det. vinbarSeats: vinbarens platser vid Torget (wineBarRoom.ts TOTAL_SEATS).
export const PREMISES_SCALE = {
  section: 'Ekonomin > Byn',
  areaM2: { torget: 145, kallaren: 144, salongen: 295, glashornet: 270 } as Record<PremisesId, number>,
  // Hyran gånger (yta / Torgets) ^ areaExponent.
  areaExponent: 0.3,
  teamExponent: 0.7,
  // Lönerna gånger (platser / Torgets) ^ wageExponent: ett större lag kostar mindre per person än i proportion.
  wageExponent: 0.4,
  vinbarSeats: 20,
  // ORDER 340 C (Anders 2026-10-23: "Laget syns: fler platser ger fler i personalen i rummet") — en servitör till i
  // rummet för var seatsPerExtraServer platser över Torgets för steget, högst maxExtraServers (befintliga figurer).
  seatsPerExtraServer: 10,
  maxExtraServers: 4
} as const;

// ORDER 340 A (Anders 2026-10-23: "Torget är det trygga valet: en flytt kostar inredning (engångssumma eller lån, i
// balance.ts), och Torget har marknadsdagarna och genomströmningen").
//   fitOutSek: inredningen när vinbaren tas över i en annan lokal än Torget (Torget är inrett).
//   fitOutPayment: 'loan' läggs på lånet (amorteras med det, LOAN), 'cash' dras ur kassan vid övertagandet.
//   walkIns: förbipasserande på torget som går in en vanlig kväll, oavsett rykte (Torget har dem, inte lokalerna);
//   marketDayK: så många gånger fler på marknadsdagarna (sim/districts.ts isMarketDay).
export const PREMISES_MOVE = {
  section: 'Ekonomin > Byn',
  fitOutSek: { torget: 0, kallaren: 25000, salongen: 45000, glashornet: 40000 } as Record<PremisesId, number>,
  fitOutPayment: 'loan' as 'loan' | 'cash',
  walkIns: 6,
  marketDayK: 2,
  // ORDER 341 C (Anders 2026-10-23: "Kvällens resultat ska tidigt visa varför en lokal inte passar") — kvällens resultat
  // säger varför när kvarterets största gästgrupp valde spelaren mindre än så här ofta (sim/village.ts premisesMisfit).
  misfitShareBelow: 0.25,
  // ORDER 342 C (Anders 2026-11-02: "när samma gästgrupp går till en annan krog tre kvällar i rad") — så många kvällar i
  // rad (sim/village.ts misfitStreakAfterEvening).
  misfitStreakEvenings: 3
};

// ORDER 265 (F8) — klassernas normala veckointäkt och startlån.
// Speldesignen anger inte beloppen. Intäkten är mätt med veckoharnessen:
// reports/order265/normal-weekly-revenue.json, fältet result.<klass>.median
// (vecka 2–3, frön 11/22/33, utan satsningar). Restaurang och nattklubb
// har ännu inget eget rum (etapp 7 och 10) och mäts i kvarterskrogen.
export const ECONOMY = {
  section: 'Ekonomin > Golvet',
  openQuestion: 'F8',
  normalWeeklyRevenueSek: {
    vinbar: 42090,        // kvarterskrogen — vinbaren spelas i dagens byggda rum tills etapp 5 (F20)
    // ORDER 315b — foodtrucken: omkring 40 000 kr i veckan (förslaget §2:
    // 30 000–50 000 kr). Förut 60 744 kr.
    foodtruck: 40000,     // foodtrucken
    restaurang: 42090,    // kvarterskrogen (platshållare till etapp 7)
    olkrog: 47044,        // ölkrogen
    gastgiveri: 42626,    // gästgiveriet
    nattklubb: 42090      // kvarterskrogen (platshållare till etapp 10)
  },
  // Startlånet = två veckors normal intäkt; amorteringen blir då ungefär
  // en fjärdedel av veckans intäkt under åtta veckor. Talet är valt.
  startLoanWeeksOfRevenue: 2
} as const;

export const RANDOMNESS = {
  section: 'Ekonomin > Slumpen',
  // "den bättre förberedda spelaren vinna ungefär tre veckor av fyra"
  betterPreparedWinShare: 3 / 4,
  simulatedWeeks: 1000         // "mäts med 1 000 simulerade veckor"
} as const;

// ORDER 296 (Vision Owner 2026-10-02, kärnan punkt 2): risken. ORDER 296c:
// talen är låsta. Startkassan kalibrerad så att den som har hälften rätt
// stänger i 30–50 % av säsongerna (7 av 20 med 15 000 kr, mentorns och den
// rimliga spelaren aldrig, reports/order296c/kal-*.json och karnan-slut.json).
//   - startkassan sänks kraftigt; banklånet finansierar lokalen som förut;
//   - bara ränta under säsongen, ingen amortering;
//   - banken sätter ett veckomål på intäkten (andel av klassens normala
//     veckointäkt); två missade mål i rad omförhandlar lånet, och räntan
//     blir dubbel resten av säsongen;
//   - kassan under noll vid tre veckoavräkningar i rad: krogen stänger och
//     säsongen är slut. Det ersätter nedgraderingen (DOWNGRADE) och golvets
//     påfyllnad, som harnessen räknade utan (reports/order296b/karnan-*.json).
export const RISK = {
  section: 'Ekonomin',
  startCashSek: 15000,
  amortiseDuringSeason: false,
  weeklyTargetShareOfNormalRevenue: 0.95,
  renegotiateAfterMissedWeeks: 2,
  renegotiatedInterestFactor: 2,
  closeAfterWeeksBelowZero: 3,
  // ORDER 311 (Anders 2026-10-06): står kassan under noll i säsongens sista
  // bokslut (vecka SEASON.weeks) räknas det som konkurs, och krogen stänger.
  // ORDER 400 (Anders 2026-12-18): ingen fast speltid, så ingen säsongsslut-
  // konkurs. "3 bokslut under noll i rad" (closeAfterWeeksBelowZero) står kvar
  // som enda konkurs-trigger.
  closeBelowZeroAtSeasonEnd: false,
  floorTopUp: false,
  downgrade: false,
  // ORDER 296c (Vision Owner 2026-10-02): "Ta bort den dolda regeln om att
  // låg kassa vänder bort gäster i dörren." Kassan (det ekonomiska kapitalet,
  // cashReading.ts) styr inte längre vilka som vänder vid dörren eller hur
  // många som kommer (arrivals.ts walkAwayProbability, economicArrivalMultiplier).
  cashTurnsAwayGuests: false
} as const;

// ORDER 296 (kärnan punkt 5, Vision Owner 2026-10-02): mise en place efter
// inköpen. "Förberedelsen växer med inköpen och bokningarna, personalen hinner
// en viss mängd före öppning, resten görs under servicen och fördröjer
// gästerna, och spelaren kan ta in en extra hand på morgonen." Spelminuter.
//   behovet = portionerna som förbereds (lagret, högst kvällens bokning)
//             × perPortionMin + bokade gäster × perBookedGuestMin
//   hinns   = personalen × minutesPerStaff (+ den extra handen)
// Det som inte hinns står kvar som eftersläp när dörrarna öppnar: mise en
// place räcker då mindre (readiness gånger hinns / behovet), och personalens
// uppgifter vid borden tar backlogTaskTime så länge eftersläpet finns kvar.
export const MISE_EN_PLACE = {
  section: 'Servicen',
  // Kalibrerat (reports/order296b/karnan-spel.json): vardagarna hinns med
  // laget, fredag och lördag behöver den extra handen. Bokningen ligger över
  // gästerna som kommer, därför halv vikt per bokad gäst.
  perPortionMin: 1,
  perBookedGuestMin: 0.5,
  minutesPerStaff: 25,
  extraHandMin: 40,
  extraHandCostSek: 800,
  backlogTaskTime: 1.3
} as const;

// ORDER 296 — butiken mellan kvällarna (Designs leverans hovmästaren och
// butiken §6, hostShop.ts SHOP och ABILITIES). Medaljen öppnar och förbrukas
// inte; krediterna betalar. Köpta förmågor behålls; bara det som ligger i
// facket gäller nästa kväll. Kraven är Designs förslag (proposedRequires);
// priserna är satta så att en rimlig spelare (omkring 53 krediter i veckan,
// reports/order296b/karnan-spel.json) köper fyra till sex förmågor under
// säsongen. Stjärnan står i STAR (ORDER 296c).
export const SHOP = {
  section: 'Kunskapen',
  slots: 2,
  slotsAtStar: 3,
  abilities: {
    sommBottle: { requires: 'brons', price: 40 },
    wineTasting: { requires: 'guld', price: 110 },
    fastPass: { requires: 'brons', price: 40 },
    leftovers: { requires: 'silver', price: 70 },
    mise: { requires: 'guld', price: 110 },
    menuStory: { requires: 'brons', price: 40 },
    allergen: { requires: 'silver', price: 70 },
    critic: { requires: 'guld', price: 110 },
    regulars: { requires: 'brons', price: 40 },
    birthday: { requires: 'silver', price: 70 },
    lova: { requires: 'guld', price: 110 },
    chefsTable: { requires: 'brons', price: 90 },
    signature: { requires: 'guld', price: 150 }
  } as Record<string, { requires: 'brons' | 'silver' | 'guld' | 'platina'; price: number }>,
  // Förmågornas verkan när de ligger i facket (texterna ab.*.fx).
  effects: {
    sommBottleChance: 0.25,        // sällskapets chans att ta en flaska, utöver GUESTS.bottleChance
    wineTastingSecondDrink: 0.15,  // chansen till ett glas till, utöver STOCK.secondDrinkChance
    fastPassOrderTime: 0.8,        // tiden för köket att få ut maten (uppgiften order)
    leftoversWasteShare: 0.5,      // sopbilens avgift
    miseExtraMin: 25,              // förberedelsen hinner fler minuter före öppning
    menuStoryBill: 0.05,           // notan för den som äter
    regulersPatience: 0.8,         // nöjdheten sjunker långsammare i kön
    regularsArrivals: 0.03,        // fler gäster (marknadens tak)
    birthdayPackageSek: 600,       // tårta och bubbel när födelsedagen kommer
    lovaSocialChance: 0.25,        // chansen att gästen med socialt kapital har bokat, utöver SOCIAL_GUEST
    chefsTableBill: 0.5,           // notan för sällskapet vid kockens bord (ett per kväll, från 20.00)
    chefsTableSatisfaction: 0.1,
    chefsTableFromMinute: 20 * 60,
    signatureBill: 0.05            // notan för den som äter
  }
} as const;

// ORDER 296 (kärnan punkt 1, Vision Owner 2026-10-02): hovmästarens beslut
// under hela servicen, med Designs nålar och handgrepp (leveransen
// hovmästaren och butiken §2–3, hostShop.ts PIN och HANDS). Tiden på en nål
// går i verkliga sekunder och står still under en raket; när den gått ut
// väljer Per det säkra svaret (aldrig förlust, sällan mest).
export const HOST = {
  section: 'Servicen',
  pinSeconds: 12,
  maxOpen: 3,
  // Verkliga sekunder mellan två nya nålar när rummet är fullt (andelen
  // upptagna platser minst fullShare): ett beslut med några sekunders
  // mellanrum. En lugnare kväll gånger quietGapFactor.
  spawnGapSeconds: 6,
  fullShare: 0.8,
  quietGapFactor: 2.5,
  // Mognaden: så många sällskap i kön (dörren); så många vid baren som väntar
  // på sin beställning, igen efter barRepeatSimSeconds; en gäst vid ett bord
  // som inte har beställt (vinlistan); en gäst i kön under otålighetens
  // gräns (QUEUE_MOOD.impatientBelow).
  doorMinQueue: 2,
  barRepeatSimSeconds: 60,
  barMinWaiting: 3,
  // Utfallen.
  seatSatisfaction: 0.05,
  barDrinkSatisfaction: 0.05,
  bottleChance: 0.6,
  bottleDishId: 'house-wine-bottle',
  glassDishId: 'house-wine-glass',
  dessertDishIds: ['dairy-dessert', 'lingon-sorbet'] as readonly string[],
  wineSatisfaction: 0.03,
  helpSimSeconds: 60,
  helpZoneTaskTime: 0.7,
  helpOtherTaskTime: 1.15,
  compGlassSatisfaction: 0.2,
  compCoffeeSatisfaction: 0.12,
  compCoffeeCostSek: 25,
  apologySatisfaction: 0.08,
  upsellChance: 0.5,
  upsellDeclineSatisfaction: -0.02
} as const;

// ORDER 296c (Vision Owner 2026-10-02): stjärnan. "Kräver guld i
// Gastronomiska Teatern och högt rykte och gott serviceomdöme två veckor i
// rad. Den delas ut i söndagstidningen och kan förloras om nivån sjunker under
// en vecka. Stjärnan ger facket en tredje plats." Gränserna är föreslagna:
//   - högt rykte: minst reputationAtLeast vid veckoavräkningen. ORDER 296e
//     (Vision Owner 2026-10-03): 36 av 100 och tre veckor i rad, "stjärnan
//     ska belöna en jämn nivå" (förut 60 och två veckor, därefter 40 och två
//     veckor, ORDER 296d);
//   - gott serviceomdöme: minst judgementAtLeast av veckans raketer klarade
//     (omdömet i servicen), av minst minRocketsInWeek raketer;
//   - tre veckor i rad (weeksToEarn) ger stjärnan, en vecka under någon
//     gräns tar den.
// ORDER 298b (Vision Owner 2026-10-03): gränserna kalibreras mot målen, inte
// fasta tal. Med 0,85 rätt per steg nås stjärnan i minst 70 % av säsongerna,
// i snitt vecka 5–6; med 0,75 i 20–40 %; med 0,6 eller sämre aldrig. Ryktet
// ligger omkring 0,33 också för den skickliga spelaren, så 0,36 höll sällan
// tre veckor; gränsen är 0,20. Omdömet räknas på klarade raketer (0,45), som
// sprider spelarna mer än andelen rätta steg (reports/order298b/stjarna-svep.json;
// kontrollen med gränserna i stjarna-085.json, stjarna-075.json, stjarna-06.json).
export const STAR = {
  section: 'Kunskapen',
  pavilion: 'gastronomiskateatern' as const,
  medal: 'guld' as const,
  reputationAtLeast: 0.2,
  // ORDER 303b — 0,45 före. Med den lägre uppsidan nådde 0,75 rätt per steg
  // stjärnan i 12–20 % av säsongerna; med 0,42 i 25 % (298b:s mål 20–40 %).
  // ORDER 307b — 0,40 (turisterna i bistro): 0,85 når stjärnan i 78 %, 0,75 i 32 %.
  judgementAtLeast: 0.40,
  minRocketsInWeek: 5,
  weeksToEarn: 3
} as const;

// ORDER 298 (Vision Owner, provspel: "kl. 19.37 med status Rusning var
// krogen tom och kvällskassan stod på 0 kr"). Gästerna fördelas över hela
// kvällen (marknadens tak delat på minuterna med öppna dörrar), och bara de
// som väntar vid dörren när den öppnar (reputation × väder) kommer direkt.
// Med lågt rykte eller dåligt väder stod ingen där, och första gästen kom
// efter en halvtimme (reports/order298/kvallen-fore.json). Minst så här
// många sällskap har bokat till öppningen och står vid dörren.
//   - Klockans etikett: Rusning när trycket i rummet (de som sitter och kön
//     mot platserna, sim/incidents.ts roomPressure) är minst rushPressure;
//     Väntar på gäster när ingen är i rummet; annars Lugnt.
//   - Kvällskassans prognos visas efter forecastAfterMinutes minuters service.
export const OPENING = {
  section: 'Servicen',
  minPartiesAtDoor: 2,
  rushPressure: 0.8,
  forecastAfterMinutes: 30
} as const;

// ORDER 298b (Vision Owner 2026-10-03): "Lågt rykte ska fortfarande ge färre
// gäster, men golvet blir 10 sällskap per kväll." Marknaden ger sina gäster
// som förut; när de inte räcker för att nå golvet i tid kommer fler, så att
// partiesPerEvening sällskap har kommit senast reachBeforeCloseMinutes
// spelminuter före stängningen (strategic/simulation/arrivals.ts
// pacedArrivals). Provsmakningens sällskap räknas inte mot golvet.
//   - Lugn kväll: raden "Lugn kväll: ryktet är ännu lågt i byn" står när
//     ryktet drar ner gästerna (dess del av dragningskraften, rykteskurvan
//     gånger andelen mot byns krogar, är under calmReputationFactorBelow) och
//     kvällen blir tunn: dagens tak gånger ryktets del ger färre gäster än
//     calmSeatsShare av rummets platser. Vinbarens rum tar omkring 30 notor en kväll; en
//     kväll med fler än 15 väntade gäster fylls rummet ändå, och
//     provsmakningen gav där ingenting (reports/order298b/kvallarna.json).
export const GUEST_FLOOR = {
  section: 'Ekonomin > Marknaden',
  partiesPerEvening: 10,
  reachBeforeCloseMinutes: 90,
  calmReputationFactorBelow: 1,
  calmSeatsShare: 0.75
} as const;

// ORDER 298b (Vision Owner 2026-10-03): satsningen "Provsmakning på torget".
// "Den kostar pengar … ger fler sällskap samma kväll. Effekten växer med
// spelarens medaljer i Stensöta och Kalastorget." Sällskapen kommer utöver
// marknaden, jämnt över kvällen fram till samma tid som golvet: baseParties
// och partiesPerMedalStep för varje medaljsteg (brons 1 … platina 4) i
// paviljongerna.
// Priset: en lugn kväll ger provsmakningen omkring 820 kr mer i kvällskassan
// med brons i Stensöta och 1 070 kr med silver; en kväll som fylls ändå
// omkring 240–370 kr (reports/order298b/kvallarna.json summary). Med 600 kr lönar den
// sig lite en lugn kväll, mer med medaljerna, och inte när rummet fylls ändå.
export const TASTING = {
  section: 'Ekonomin > Marknaden',
  activityId: 'square-tasting',
  costSek: 600,
  baseParties: 2,
  partiesPerMedalStep: 1,
  pavilions: ['stensota', 'kalastorget'] as readonly ('stensota' | 'kalastorget')[]
} as const;

// ORDER 299 (Vision Owner 2026-10-03, Designs leverans D1 §5 och §7):
// gästernas stämning. Läget kommer ur gränserna nedan (under gränsen gäller
// nästa läge, sämst missnöjd). Gränserna är satta mot en vanlig kväll (vecka 2,
// mån/ons/fre): gästernas nöjdhet ligger i median på 0,72 (startvärdet), 10 %
// under 0,48 och 10 % över 0,87. En ny gäst är därför nöjd; glad är samma gräns
// som rummets glada gäster (reputation.ts HAPPY_THRESHOLD).
//
// ORDER 299b (Vision Owner 2026-10-04): "Stämningen ska kunna lyftas av
// kunskap", utan att ekonomins trappa ändras. Stämningen är gästens nöjdhet
// plus ett lyft av raketsvaren (Guest.moodLift), som ekonomin inte läser.
//   - rocket.table: bordet där svaret gällde, rätt och fel;
//   - rocket.witness: de som såg svaret, inom witnessRadiusM från bordet;
//   - rocket.room: spridningen till rummet, ett lyft för rummet självt (alla i
//     rummet, också de som kommer senare; klingar av roomLiftDecayPerGameMinute);
//   - liftDecayPerGameMinute: lyftet klingar av mot noll;
//   - departure: en gäst som går missnöjd (utan mat eller ur kön) sänker de
//     nära (witness) och rummet (room);
//   - liftMax: lyftet stannar inom ±liftMax.
// Kalibrerat i harness (reports/order299b/stamning-*.json): med 0,85 rätt per
// steg stiger rummets läge minst lika ofta som det sjunker, med 0,6 sjunker det
// oftare, och den slarviga får ett otåligt eller missnöjt rum de flesta kvällar.
//   - decayPerGameMinute: väntan i kön (förut service.ts WAITING_SAT_DROP_PER_SEC
//     = 0,007 per simsekund, oförändrad).
//   - Rummets mätare är medelvärdet per sällskap.
export const MOOD_BALANCE = {
  section: 'Servicen > Gästerna',
  threshold: { delighted: 0.85, content: 0.68, waiting: 0.55, impatient: 0.4 },
  // Fel väger omkring dubbelt så tungt som rätt: då lyfter 0,85 rätt per steg
  // rummet och 0,6 sänker det (0,6 × 0,17 − 0,4 × 0,3 < 0).
  rocket: {
    table: { right: 0.15, wrong: -0.3 },
    witness: { right: 0.1, wrong: -0.2 },
    witnessRadiusM: 3.5,
    room: { right: 0.17, wrong: -0.3 }
  },
  // En gäst som går missnöjd (utan mat, eller som ger upp i kön) syns i
  // rummet: de nära sänks witness, rummet room.
  departure: { witness: -0.1, room: -0.02 },
  liftDecayPerGameMinute: 0.0005,
  // Rummets lyft (rocket.room och departure.room) gäller alla i rummet, också de
  // som kommer senare, och står kvar kvällen ut (det börjar på noll varje kväll).
  roomLiftDecayPerGameMinute: 0,
  liftMax: 0.4,
  decayPerGameMinute: 0.014,
  roomWeighting: 'perParty' as 'perParty' | 'perGuest',
  // Rummets läge byter först när medelvärdet gått så här långt förbi gränsen,
  // så att mätaren inte fladdrar när rummet ligger på en gräns.
  roomHysteresis: 0.02,
  // Mätarens fyllning läggs på de fem stegen mellan gränserna (Designs
  // skärmar: fyllningen står mitt i ett steg). Den syns stiga eller sjunka
  // när den flyttat minst så här många steg sedan sist.
  meterVisibleSteps: 0.2,
  // Efter ett raketsvar visar mätaren svarets följd också när den är liten
  // (Designs konsekvensögonblick: mätaren stiger eller sjunker vid 1,25 s).
  meterVisibleStepsAfterAnswer: 0.02
};

// ORDER 325 (Designs D11 figureFace.ts FACE_D11, Anders 2026-10-10: "sätt gränserna för ansiktena i balance.ts")
// — ansiktenas två skal efter kamerans avstånd till huvudet, i meter. Det nära skalet (ögon, bryn och mun på
// huvudets framsida) syns helt till near.fullUntilM och är borta vid near.goneAtM; det långa (masken över
// hårfästet) tonas in från far.fromM, är helt från far.fullFromM och tonas ut mellan far.fadeFromM och
// far.goneAtM. Avstånden vid Krogen (Z) i vinbaren, bistron och vid vagnen är mätta i spelet
// (frontend/reports/order325/kamera.json, scripts/order325-kamera.mjs) och står i ORDER_325_RAPPORT.md.
// ORDER 326 C (Anders 2026-10-11: "Vagnen: visa det nära ansiktet helt vid Z (12 m), utan övertoning") — det nära
// skalet helt till 14 m (huvudena vid vagnen 9–12 m från kameran), övertoningen 14–17 m; vinbarens och bistrons
// huvuden vid Z (20–28 m) visar det långa helt som förut.
export const FACE_LOD = {
  section: 'Servicen > Gästerna',
  near: { fullUntilM: 14, goneAtM: 17 },
  far: { fromM: 14, fullFromM: 17, fadeFromM: 30, goneAtM: 42 },
  swapMs: 120
} as const;

// ORDER 325 (Designs D11 gestureMap.ts GESTURE_BALANCE) — när gästerna gör vilken gest. Sekunder i simulerad tid
// (servicen: en halv spelminut per simsekund). Valda tal mot kön (QUEUE.patienceSimSeconds 60): klockan efter en
// tredjedel av tålamodet, vinkningen efter två tredjedelar; stämningens egna gester i samma takt som förut (ORDER 299,
// 24–48 s). Simuleringen har inget betyg per rätt; pushPlateBelow läser gästens stämning vid första tuggan, på
// samma skala (MOOD_BALANCE.threshold, otålig 0,4). Gatans andelar och avstånd gäller de som går i byn.
export const GESTURE_BALANCE = {
  section: 'Servicen > Gästerna',
  // ORDER 326 (D11 (46), GESTURE_RULES.wantLadder) — gästen som vill beställa söker först personalens blick
  // (guest.seekEye) från waitWatchS, räcker upp handen (guest.waveStaff) efter seekEyeS till och vinkar stort
  // (guest.waveWaiter) från waitWaveS. Sekunder i spelets tid.
  seekEyeS: 12,
  waitWatchS: 20,
  watchEveryS: 20,
  waitWaveS: 40,
  // ORDER 327 B — signalerna för stegen (scene/wantSignals.ts) och blickkontakten. Spelets tid: en halv spelminut
  // per sekund, så glaset räcker 20 spelminuter. Blickkontakt: personal som går förbi inom eyeContactM med ansiktet
  // mot bordet (inom eyeContactConeRad); den ska vara framme inom eyeContactComeS, annars börjar stegen om.
  glassEmptyS: 40,
  /** ORDER 328 A — gästen har ätit klart så här länge efter att tallriken ställdes fram; då dukar servitören av den. */
  plateEatenS: 50,
  /** X: tallriken undan och glaset tomt så här länge, så vill gästen ha notan. */
  billAfterEmptyS: 20,
  eyeContactM: 4,
  eyeContactConeRad: 0.6,
  /** Y: efter blickkontakten är personalen framme inom så här många sekunder, annars börjar stegen om (ORDER 328 C: 25). */
  eyeContactComeS: 25,
  /** ORDER 328 C — högst så många omstarter per sällskap och vilja; en nick per steg. */
  eyeContactMaxRestarts: 1,
  moodGestureEveryS: 36,
  moodGestureJitter: 12,
  gestureCooldownS: 6,
  /** Så länge efter att rätten ställts fram räknas tuggan som den första. */
  firstBiteWithinS: 8,
  pushPlateBelow: 0.4,
  // Gatan (VillageLife.tsx): stanna vid en annan krogs meny inom stopLookRadiusM med sannolikheten stopLookP (samma
  // som pauserna vid menyn sedan ORDER 302), hälsa på en bekant inom greetRadiusM.
  stopLookP: 0.3, stopLookRadiusM: 9,
  greetP: 0.3, greetRadiusM: 4,
  childShare: { day: 0.12, evening: 0.04 },
  dogShare: 0.08,
  /** Brådskande sent på kvällen: kvällens förlopp (sim/truckLife eveningProgress) över så här. */
  hurryFromE: 0.8,
  /** Gångsättens fart som faktor på sällskapets egen (D11 §5). */
  streetSpeed: { calm: 0.85, hurried: 1.45, child: 0.7, dog: 0.9 }
} as const;

// ORDER 332 B (Designs D12 gestureMap.ts, figureFace.ts och figureLife.ts, leverans 2026-10-11; LEVERANSNOT §2–3 och
// Öppet 1: "Talen … sätter Code i balance.ts") — levande figurer: temperamentet, de tre intensiteterna, svaren,
// livet i vila, varianternas vänsterhand och ansiktets övergångar. Prototypens värden. De är ställda mot kamerans
// uppmätta avstånd (frontend/reports/order325/kamera.json, places.vinbaren[].atZ.headMinM/headMaxM och
// places.vagnen[].atZ): vid vagnen visas det nära ansiktet (FACE_LOD.near), där blicken och övergångarna ritas; i
// vinbaren och bistron visas det långa ansiktet med samma former och samma övergångar. Inget av talen beror av
// avståndet (gesternas storlek är vinklar, ansiktets former är dukens px i båda skalen), så prototypens värden gäller.
// Sekunder i figurernas klocka (simtid, en sekund per sekund i normal fart).
export const FIGURE_LIFE = {
  section: 'Servicen > Gästerna',
  /** Temperamentet (D12 TEMPERAMENT): gestens storlek (amp, figureLife.scalePose), ansiktets intensitet (faceK),
   *  övergången (faceTransS, inom face.transitionS), svarstiden (reactDelayS), svaret på ett skämt (jokeReply) och livet i
   *  vila (sekunder mellan blinkningar och blickar, blickens vinkel i radianer, hur länge den hålls, huvudets drift i
   *  radianer, tyngdbytet för den som står). */
  temperament: {
    calm: { amp: 0.8, faceK: 0.85, faceTransS: 0.5, reactDelayS: 0.45, jokeReply: 'guest.chuckle', blinkEveryS: [3.0, 5.4], glanceEveryS: [3.4, 6.0], glanceYaw: 0.3, glanceHoldS: [1.0, 1.8], drift: 0.035, shiftEveryS: [6, 9] },
    lively: { amp: 1.3, faceK: 1.15, faceTransS: 0.3, reactDelayS: 0.25, jokeReply: 'guest.laugh', blinkEveryS: [2.0, 3.8], glanceEveryS: [1.6, 3.2], glanceYaw: 0.5, glanceHoldS: [0.5, 1.1], drift: 0.06, shiftEveryS: [3, 5] },
    reserved: { amp: 0.6, faceK: 0.7, faceTransS: 0.6, reactDelayS: 0.6, jokeReply: 'guest.smileTurn', blinkEveryS: [3.2, 6.0], glanceEveryS: [4.0, 7.0], glanceYaw: 0.2, glanceHoldS: [0.8, 1.4], drift: 0.022, shiftEveryS: [7, 10] }
  },
  /** Andelen av varje temperament per gästgrupp (D12 TEMPERAMENT_BALANCE.share). null = lika många av varje, som i
   *  prototypen; Design och Anders har inte gett grupperna egna andelar. */
  temperamentShare: {
    student: null as { calm: number; lively: number; reserved: number } | null,
    villager: null as { calm: number; lively: number; reserved: number } | null,
    tourist: null as { calm: number; lively: number; reserved: number } | null,
    gourmet: null as { calm: number; lively: number; reserved: number } | null,
    business: null as { calm: number; lively: number; reserved: number } | null
  },
  /** De tre nivåerna (D12 INTENSITY): klippets tempo och gestens storlek ovanpå temperamentet. */
  intensity: {
    weak: { tempo: 'calm', amp: 0.8 },
    clear: { tempo: 'normal', amp: 1.0 },
    strong: { tempo: 'stressed', amp: 1.2 }
  },
  /** Ansiktets intensitet (D12 FACE_INTENSITY och INTENSITY.faceK, samma tal): hur långt från det vilande ansiktet.
   *  Tydlig = D11:s ritning, stark går förbi den. */
  faceIntensity: { weak: 0.5, clear: 1.0, strong: 1.3 },
  /** Nivån ur trycket 0..1 (D12 INTENSITY_BALANCE): under weakBelow svag, från strongFrom stark. */
  intensityBounds: { weakBelow: 0.34, strongFrom: 0.67 },
  /** Svaren (D12 REACTION_BALANCE): var i guest.tellJoke poängen kommer (klippets u), hur långt isär leendet sprider sig
   *  (sekunder per plats), och hur nära personalen går förbi för att nicka (meter). */
  reaction: { punchU: 0.64, spreadS: 0.35, passNodRadiusM: 1.4 },
  /** Livet i vila (D12 LIFE_RULES): dämpningen under en gest, blicken (ögonen först, huvudet efter till headShare av
   *  vinkeln), en blinkning var blinkOnGlance:e blick och var doubleBlinkEvery:e blinkning dubbel. */
  life: { busyK: 0.3, eyesFirstS: 0.06, headFollowS: 0.3, headShare: 0.6, blinkOnGlance: 3, doubleBlinkEvery: 7 },
  /** Varianterna (D12 VARIANT_RULES.leftHandShare): andelen gäster som gör enhandsgesterna med vänster hand. */
  leftHandShare: 0.2,
  /** Ansiktet (D12 FACE_D12): övergångens ram, blinkningens stängning och öppning, och blickens förskjutning i dukens
   *  px för det nära och det långa skalet. */
  face: { transitionS: { min: 0.3, max: 0.6, default: 0.45 }, blinkS: { close: 0.05, open: 0.09 }, gazePx: { near: 9, far: 14 } },
  /** Spelet (ORDER 332 B): livets schema byggs i fönster om så här många sekunder ur figurens frö, så att en lång kväll
   *  inte bygger hela schemat från noll; blickar som inte hinner klart före fönstrets slut tas bort. */
  windowS: 60,
  /** Spelet (ORDER 332 B): vid vagnens ståbord turas de som står vid samma bord om att prata, ett varv så här många
   *  sekunder (berättelsen 3,8 s, svaren och småskrattet efter, och en paus); D12:s manus har turerna i följd. */
  conversationTurnS: 9
} as const;

export const DOWNGRADE = {
  section: 'Ekonomin > Nedgradering',
  consecutiveNegativeDayEnds: 3, // "under minus veckogolvet vid tre dagsavslut i rad"
  warningDays: 2,                // "två dagars varning i kvällsberättelsen"
  // Vision Owner 2026-09-26 (ORDER 268): "Nedgradering räknas först när
  // kassan är under minus veckogolvet" — golvet är kreditram. Gränsen är
  // så många veckors golv under noll.
  creditLineInWeeksOfFloor: 1,
  // "Vid tvingad nedgradering säljs lokalen för 50 % av inventarievärdet,
  // som blir startkassa i den nya klassen."
  salePriceShareOfInventory: 0.5,
  // Inventarievärdet: speldesignen anger det inte. Startlånet "täcker
  // lokal och inventarier"; inventarierna är hälften av det (F40).
  inventoryShareOfStartLoan: 0.5,
  openQuestion: 'F40'
} as const;

// Vision Owner 2026-09-26 (ORDER 268): "Löner dras bara på servicedagar,
// efter kvällens intäkt. Söndag ingen lön." Speldesign > Ekonomin >
// Nedgradering. Flaggan finns för att regeln ska stå här och inte i logiken.
export const WAGES = {
  section: 'Ekonomin > Nedgradering',
  onlyOnServiceDays: true
} as const;

// Vision Owner 2026-09-26 (ORDER 268): "Efter inget lån ger banken nytt
// lån först efter en hel vecka i Måltidens hus med minst ett prov."
export const NEW_START = {
  section: 'Ekonomin > Lånet',
  daysWithoutBusiness: 7,      // "en hel vecka"
  examsRequired: 1             // "med minst ett prov"
} as const;

// ---------------------------------------------------------------------
// Verksamhetsklasserna
// ---------------------------------------------------------------------

export type BusinessClassId = 'vinbar' | 'foodtruck' | 'restaurang' | 'olkrog' | 'gastgiveri' | 'nattklubb';

// Ett krav: medaljnivå i ett antal paviljonger, varav vissa namngivna.
export interface MedalRequirement {
  level: MedalLevel;
  count: number;
  including: readonly PavilionId[];
}

export interface BusinessClassSpec {
  id: BusinessClassId;
  // Antal platser; `null` = kö (food truck).
  seats: number | null;
  // Huvudpaviljong; 'best' = spelarens bästa (food truck).
  mainPavilion: PavilionId | 'best';
  // Alla krav ska vara uppfyllda.
  requirements: readonly MedalRequirement[];
  upgradeOnly: boolean;
  buildOrder: number;
  // Storlek i nedgraderingskedjan (speldesign > Nedgradering): food truck
  // 1, vinbar och ölkrog 2, restaurang 3, gästgiveri och nattklubb 4. Ett
  // byte till större storlek är en uppgradering.
  sizeRank: number;
  // ORDER 267 (F33) — kravet för spelarens första verksamhet i
  // introduktionen: "Startvalet mellan vinbar och ölkrog styrs av vad
  // spelaren har valt att lära sig." Introduktionen har ett prov; brons
  // i klassens huvudpaviljong räcker för start. Utelämnat = samma krav
  // som annars.
  startRequirements?: readonly MedalRequirement[];
}

export const BUSINESS_CLASSES = {
  section: 'Verksamhetsklasserna',
  // ORDER 291 (provspel av 4795192) — den första verksamheten är vinbar eller
  // food truck (speldesign > Verksamhetsklasserna, beslut 2026-09-30).
  // Ölkrogen byggs i etapp 8 och erbjuds inte förrän den finns.
  firstChoices: ['vinbar', 'foodtruck'] as readonly BusinessClassId[],
  notYetBuilt: ['olkrog'] as readonly BusinessClassId[],
  list: [
    { id: 'vinbar', seats: 20, mainPavilion: 'stensota', upgradeOnly: false, buildOrder: 1, sizeRank: 2,
      requirements: [{ level: 'brons', count: 3, including: ['stensota'] }],
      startRequirements: [{ level: 'brons', count: 1, including: ['stensota'] }] },
    { id: 'foodtruck', seats: null, mainPavilion: 'best', upgradeOnly: false, buildOrder: 2, sizeRank: 1,
      requirements: [{ level: 'brons', count: 1, including: [] }] },
    { id: 'restaurang', seats: 60, mainPavilion: 'metodkoket', upgradeOnly: false, buildOrder: 3, sizeRank: 3,
      requirements: [{ level: 'silver', count: 3, including: [] }] },
    { id: 'olkrog', seats: 20, mainPavilion: 'metodkoket', upgradeOnly: false, buildOrder: 4, sizeRank: 2,
      requirements: [{ level: 'brons', count: 3, including: ['metodkoket'] }],
      startRequirements: [{ level: 'brons', count: 1, including: ['metodkoket'] }] },
    { id: 'gastgiveri', seats: 100, mainPavilion: 'kalastorget', upgradeOnly: true, buildOrder: 5, sizeRank: 4,
      requirements: [{ level: 'guld', count: 3, including: ['kalastorget'] }] },
    { id: 'nattklubb', seats: 150, mainPavilion: 'kalastorget', upgradeOnly: true, buildOrder: 6, sizeRank: 4,
      requirements: [
        { level: 'guld', count: 1, including: ['kalastorget'] },
        { level: 'silver', count: 1, including: ['stensota'] }
      ] }
  ] as readonly BusinessClassSpec[]
} as const;

export const UPGRADE = {
  section: 'Verksamhetsklasserna > Uppgradering',
  // Vision Owner 2026-09-26 (ORDER 268): "Uppgradering kräver
  // kontantinsats 25 % av en veckas golv i nya klassen, resten lånas."
  // Insatsen dras ur kassan; lokalen i övrigt täcks av startlånet.
  depositShareOfWeekFloor: 0.25,
  // "ryktet halveras"
  reputationFactor: 0.5
} as const;

// ORDER 315a — karriärstegen (Anders 2026-10-07, BESLUT del 2; förslaget
// ORDER_315_FORSLAG.md). Stegen i ordning; i v1 spelbara foodtrucken,
// vinbaren och bistron. Bistron byggs om från vinbaren i samma hus och spelas
// i vinbarens klass (rummet och frågebanken) med egna faktorer på notan,
// lönerna och priset. Stjärnan bara från bistron. Åsa förmedlar erbjudandet
// när kraven är uppfyllda vid dagens slut; "Inte än" kostar inget och
// erbjudandet står kvar. Kraven är utgångspunkten för kalibreringen.
export const LADDER = {
  section: 'Verksamhetsklasserna > Uppgradering',
  // ORDER 315b del 2 — Designs D7 (careerPath.ts), godkänd av Anders 2026-10-07:
  // food truck, vinbar, bistro, ölkrog, restaurang, nattklubb, gästgiveri,
  // stjärnkrogen. Restaurangen är kvarterskrogen och stjärnkrogen soigné i
  // klassernas nycklar.
  order: ['foodtruck', 'vinbar', 'bistro', 'olhall', 'kvarterskrog', 'nattklubb', 'gastgiveri', 'soigne'] as const,
  playable: ['foodtruck', 'vinbar', 'bistro'] as const,
  steps: {
    foodtruck: { businessClass: 'foodtruck' as BusinessClassId, building: null as string | null, starsPossible: false, billFactor: 1, wageFactor: 1, revenueFactor: 1 },
    // ORDER 350B B5 (Anders 2026-12-03) — M3: mentornVinbar@torget ska sluta över 82k start.
    // playerTaste-bumparna (3,5/7,0/7,0) räcker inte ensamt (rummet fylls). ORDER 350C2-körningar:
    // billFactor 1,2 gav M3 PASS men M4 FAIL (vinbar > bistro i tre lokaler). 1,15 FAIL i två (kallaren,
    // kallaren-aw med billigare hyra 0,7×). 1,1 kompromissen: M3 PASS, M4 PASS i alla fem lokaler.
    vinbar: { businessClass: 'vinbar' as BusinessClassId, building: 'w869907975' as string | null, starsPossible: false, billFactor: 1.1, wageFactor: 1, revenueFactor: 1 },
    // Bistron: maten i centrum. Notan och lönerna högre än i vinbaren, och
    // priset (insatsen och lånet) räknas på en större veckointäkt.
    // ORDER 340 B (Anders 2026-10-23: "Bistrosteget får aldrig sänka resultatet för den starka spelaren") — notan 1,35
    // (förut 1,15): med 1,15 gav bistron mentorn mindre än vinbaren i fyra lokaler av fem (reports/order340/kal1.json,
    // kal2-bill/). ORDER 341 B — prövades med 1,25 och ombyggnaden över LADDER.refitPaybackWeeks: bistrosteget sänkte
    // då mentorns egna kapital i alla fem lokalerna (reports/order341/notan.json), så notan står kvar på 1,35.
    bistro: { businessClass: 'vinbar' as BusinessClassId, building: 'w869907975' as string | null, rebuildsFrom: 'vinbar', starsPossible: true, billFactor: 1.35, wageFactor: 1.08, revenueFactor: 1.25 }
  },
  // Kraven för steget: kassan vid dagens slut, byns rykte (0–1, 50 av 100 =
  // 0,5) och medaljerna. Bistron: silver i Metodköket och brons i Stensöta.
  // ORDER 412 Del 9 (Anders 2026-12-28) — restaurang och stjärnkrog har null
  // tills Anders bestämmer kraven; kartan visar då "Krav kommer senare" i
  // stället för Designs exempelbelopp. FLAGGAD: bestäms av Anders.
  requirements: {
    vinbar: { cashSek: 30000, reputationAtLeast: 0.5, medalsRequired: [{ pavilion: 'stensota', level: 'brons' }] },
    bistro: { cashSek: 60000, reputationAtLeast: 0.6, medalsRequired: [{ pavilion: 'metodkoket', level: 'silver' }, { pavilion: 'stensota', level: 'brons' }] },
    restaurang: null, // FLAGGAD: bestäms av Anders
    stjarnkrog: null // FLAGGAD: bestäms av Anders
  } as Record<string, { cashSek: number; reputationAtLeast: number; medalsRequired: readonly { pavilion: string; level: MedalLevel }[] } | null>,
  // Köpet: insatsen ur kassan är en andel av stegets veckogolv (som
  // UPGRADE), resten lånas. Ryktet följer med oförändrat (BESLUT del 2, fråga 1).
  depositShareOfWeekFloor: 0.25,
  reputationFactorOnPurchase: 1,
  // Harnessens spelartyp "försiktig" väntar en vecka med erbjudandet.
  carefulWaitDays: 7,
  // ORDER 315b del 2 — Designs D7 (ownerOffer.ts, bistroRefit.ts): bistron är
  // stängd så här många dagar medan vinbaren byggs om, från dagen efter "Ta
  // över". Anders 2026-10-07: tre dagar, och erbjudandekortet säger det i förväg.
  refitDays: 3,
  // ORDER 341 B (Anders 2026-10-23) — bistrons ombyggnad betalas av över så många veckor, längre än säsongens åtta
  // (sim/economy.ts dailyInterestSek, settleWeek). Med RISK.amortiseDuringSeason av betalas under säsongen bara
  // räntan, och den sprids nu över de här veckorna.
  refitPaybackWeeks: 24,
  // ORDER 388 F (Anders 2026-12-18) — banken lånar högst halva stegets pris.
  // Startvärde, kalibreras i harnessen.
  maxLoanShareOfPrice: 0.5
} as const;

// ORDER 342 A (Anders 2026-11-02: "värderingen räknar det spelaren bygger") — verksamhetens värde
// (strategic/simulation/valuation.ts computeValuation) = materiellt värde + nivån + goodwill − skulden, utan golv.
//   Materiellt: inventarierna (startlånet × DOWNGRADE.inventoryShareOfStartLoan, "startlånet täcker lokal och
//   inventarier"), utrustningen (EQUIPMENT priceSek), lokalens inredning (PREMISES_MOVE.fitOutSek) och bistrons
//   ombyggnad (lånets långa del), alla avskrivna rakt över depreciationWeeks från dagen de kom till.
//   depreciationWeeks: samma som ombyggnadens återbetalning (LADDER.refitPaybackWeeks).
//   Nivån: startlånets andra del, lokalen (T0 vagnen, T1 vinbaren och bistron), utan avskrivning.
//   Goodwill: veckans resultat efter hyran (kvällarnas resultat × WEEK.serviceDays − den hela veckohyran, som en
//   köpare betalar också under säsongens hyresfria veckor, RENT.introWeeks), per månad
//   (daysPerMonth / WEEK.daysPerWeek veckor) × goodwillMonths, gånger andelen som följer med verksamheten till en
//   köpare: ryktet + stamgästernas andel av kvällens gäster + bokningarnas andel, högst 1. goodwillMonths = ORDER 049
//   gate 1 (base_multiplier 3,0, godkänd 2026-08-09); daysPerMonth = ORDER 049:s månad (30 dagar).
export const VALUATION = {
  section: 'Ekonomin',
  depreciationWeeks: LADDER.refitPaybackWeeks,
  goodwillMonths: 3,
  daysPerMonth: 30,
  transferShareMax: 1
} as const;

// ORDER 315b — foodtrucken, svensk grill (Anders 2026-10-07, BESLUT del 2;
// förslaget ORDER_315_FORSLAG.md §2). Spelaren står själv vid grillen
// (kocken i laget kostar ingen lön), med en medhjälpare (lärlingens dagslön).
// Notan per gäst är fast; varorna är en andel av notan; platsen och
// tillståndet vid Torget kostar en avgift i veckan i stället för hyra.
// Foodtrucken når förbipasserande: dagens tak på gäster gånger guestCapFactor.
// ORDER 350C (Anders 2026-12-03) — kunskap blir meny: vagnen tre valbara rader, vinbaren fyra.
// Varje rad öppnas av en kunskapsform-nivå (requires: paviljong + nivå). Spelaren väljer vilka
// rader som är på menyn; raderna påverkar nota, kostnad och vilka gäster som lockas.
//
// ORDER 350C2 (Anders 2026-12-03 tillägg) — sim-integration.
//   billFactor: multiplikator på notan per gäst (1 = oförändrad). Multipliceras över valda rader.
//   costFactor: multiplikator på råvarukostnaden per gäst (foodtruck och vinbar).
//   En kunnig spelare med tre väl valda rader ska tjäna tydligt mer än med grundmenyn.
// Spelaren väljer rader i UI; raderna lagras i `economy.menuRows.vagnen/vinbaren`. Tills UI
// finns väljs de öppnade raderna automatiskt (effectiveMenuRows i src/sim/menuRows.ts, upp till
// slot-gränsen).
export const MENU_ROWS = {
  section: 'Verksamhetsklasserna',
  vagnenSlots: 3,
  vinbarenSlots: 4,
  vagnen: [
    {
      id: 'vagnen-surdeg', name: 'Surdegsbröd till korven',
      requires: { pavilion: 'metodkoket', level: 'brons' },
      effect: 'Högre nota för medelgästerna, något högre kostnad',
      guestGroup: 'middle',
      billFactor: 1.04, costFactor: 1.02
    },
    {
      id: 'vagnen-senap', name: 'Egen senap och picklad lök',
      requires: { pavilion: 'metodkoket', level: 'brons' },
      effect: 'Liten höjning av notan för alla, låg kostnad',
      guestGroup: 'all',
      billFactor: 1.03, costFactor: 1.01
    },
    {
      id: 'vagnen-rotfrukt', name: 'Rotfruktskorv (vegetarisk)',
      requires: { pavilion: 'metodkoket', level: 'silver' },
      effect: 'Egen rad med lägre pris, lockar studenter',
      guestGroup: 'student',
      billFactor: 0.95, costFactor: 0.9
    },
    {
      id: 'vagnen-bardricka', name: 'Bärdricka med strävhet (alkoholfri)',
      requires: { pavilion: 'stensota', level: 'brons' },
      effect: 'Dryck till fler gäster, hög marginal',
      guestGroup: 'non-alcohol',
      billFactor: 1.05, costFactor: 1.0
    },
    {
      id: 'vagnen-bergslagen', name: 'Korv med ursprung från Bergslagen',
      requires: { pavilion: 'maltidbiblioteket', level: 'brons' },
      effect: 'Högre nota och kostnad, lockar medel- och högbetalande, ger rykte genom ursprunget',
      guestGroup: 'high',
      billFactor: 1.08, costFactor: 1.06
    },
    {
      id: 'vagnen-allergener', name: 'Tydligt märkta allergener',
      requires: { pavilion: 'kalastorget', level: 'brons' },
      effect: 'Ingen prisändring; gäster med allergi väljer vagnen oftare och allergihändelserna går bättre',
      guestGroup: 'allergy',
      billFactor: 1.0, costFactor: 1.0,
      // ORDER 350Q — vagnen drar fler gäster med allergi (andel ovanpå marknadstaket).
      arrivalBonus: 0.05
    },
    {
      // ORDER 391E (Anders 2026-12-16) — helgmenyn: tar en av vagnens tre menyplatser,
      // bara aktiv fredag och lördag (menuRows.ts honorerar weekdayGate). Högre pris.
      id: 'vagnen-helgmeny', name: 'Helgmeny',
      requires: { pavilion: 'metodkoket', level: 'brons' },
      effect: 'Egen rad fredag och lördag, högre pris; drar fler medelbetalande',
      guestGroup: 'middle',
      billFactor: 1.12, costFactor: 1.05,
      weekdayGate: 'weekend' as const
    },
    {
      // ORDER 391E §3 (Anders 2026-12-16) — avsmakningsmenyn: siluett vid foodtrucken,
      // öppnas i bistron med silver i Metodköket. Fast pris, färre men dyrare gäster.
      id: 'vagnen-avsmakningsmeny', name: 'Avsmakningsmeny',
      requires: { pavilion: 'metodkoket', level: 'silver' },
      effect: 'Fast högre pris; färre men dyrare gäster. Öppnas i bistron.',
      guestGroup: 'high',
      billFactor: 1.35, costFactor: 1.18
    },
    {
      // Beslut 2026-12-18 (ORDER 396), baslinje, kalibreras.
      // Studentkorven: gäller bara gäster av typen student (studentBillSek 59 kr).
      // Övriga gästers nota påverkas inte (billFactor 1,0 för icke-student).
      // Raden tar en menyplats som de andra raderna. Kravet stensota brons
      // (samma som inträdesprovet) så raden är tillgänglig från start.
      // studentTasteK: bonus till spelarens taste.student (tasteK gånger) så
      // priset HJÄLPER. Bara priset räcker inte: student-comfort är 130 kr,
      // så både 59 och pizzeria-grytans 120 kr ligger under och ger
      // priceWeight = 1. Bonusen gör att vagnen kan vinna studenter.
      id: 'vagnen-studentkorv', name: 'Studentkorven',
      requires: { pavilion: 'stensota', level: 'brons' },
      effect: 'Egen rad för studenter: notan blir 59 kr för dem, övriga oförändrat',
      guestGroup: 'student',
      billFactor: 1.0, costFactor: 0.95,
      studentBillSek: 59,
      // Beslut 2026-12-18 (ORDER 397): kalibrerat — 3,0 gav 100 %,
      // 2,0 gav 0 %. Pizza-grytans taste.student = 5,0; player default 2,1.
      // Vid K=2,4: player ≈ 5,0 ≈ pizza → jämnt, slumpen avgör.
      studentTasteK: 2.4
    }
  ] as const,
  vinbaren: [
    {
      id: 'vinbaren-mousserande', name: 'Husets mousserande av traditionell metod (crémant)',
      requires: { pavilion: 'maltidbiblioteket', level: 'brons' },
      effect: 'Högre intäkt per gäst i början av kvällen',
      guestGroup: 'high',
      billFactor: 1.06, costFactor: 1.03
    },
    {
      id: 'vinbaren-glasviner', name: 'Tre glasviner med provningsanteckningar',
      requires: { pavilion: 'stensota', level: 'brons' },
      effect: 'Fler dryckesbeställningar per gäst',
      guestGroup: 'all',
      billFactor: 1.05, costFactor: 1.02
    },
    {
      id: 'vinbaren-ostbricka', name: 'Ostbricka från mild till kraftig',
      requires: [
        { pavilion: 'metodkoket', level: 'brons' },
        { pavilion: 'stensota', level: 'brons' }
      ],
      effect: 'Högre nota, något högre kostnad, sällskap stannar längre',
      guestGroup: 'middle',
      billFactor: 1.07, costFactor: 1.05
    },
    {
      id: 'vinbaren-charkvin', name: 'Vin till charkbrickan',
      requires: { pavilion: 'stensota', level: 'silver' },
      effect: 'Högre intäkt per sällskap',
      guestGroup: 'high',
      billFactor: 1.08, costFactor: 1.03
    },
    {
      id: 'vinbaren-alkoholfri', name: 'Alkoholfri parning',
      requires: { pavilion: 'stensota', level: 'silver' },
      effect: 'Lockar gäster som inte dricker alkohol, utan att sänka notan',
      guestGroup: 'non-alcohol',
      billFactor: 1.03, costFactor: 1.01
    },
    {
      id: 'vinbaren-smaplock', name: 'Säsongens småplock med lokala råvaror',
      requires: { pavilion: 'maltidbiblioteket', level: 'silver' },
      effect: 'Högre nota, högre kostnad, ger rykte',
      guestGroup: 'high',
      billFactor: 1.08, costFactor: 1.06
    }
  ] as const
} as const;

export const FOODTRUCK = {
  section: 'Verksamhetsklasserna',
  billSek: 95,
  goodsShare: 0.35,
  // Beslut 2026-12-19 (ORDER 402): insatsen är exakt genvägens lån.
  // Dras vid LADDER_TAKE (openFoodtruck): genvägens 5 000 kr räcker precis,
  // kunskapsvägens 10 000–40 000 kr ger marginal för inköp och satsningar.
  depositSek: 5000,
  unpaidRoles: ['kock'] as readonly StaffRole[],
  pitchFeeWeeklySek: 1500,
  // ORDER 315c (Anders 2026-10-07) — erbjudandet om vinbaren kräver minst så här många klarade
  // situationer i foodtrucken (halvt grepp räknas som 0,5; sim/ladder.ts truckSituations).
  // 8 → 6 efter harness (Anders 2026-10-07).
  offerMinSituations: 6,
  // ORDER 315c (Anders 2026-10-07) — golvet i tid: erbjudandet om vinbaren kommer tidigast
  // efter så här många kvällar i foodtrucken (sim/ladder.ts truckEvenings). Mål: 0,85 når
  // vinbaren vecka 2–3.
  offerMinEvenings: 10,
  halfGripCounts: 0.5,
  // ORDER 330 G (Anders 2026-10-11) — den extra handen vid vagnen (HIRE_PREP_HAND): Jonas står vid grillen och Nils
  // går längs kön, tar beställningarna och säger hur lång väntan är (fika-vagn-kon svar A). Beställningen tar så här
  // stor del av tiden de kvällarna (service.ts), så att kön går fortare. Rundan längs kön (village/queueWalk.ts):
  // gångfarten, stunden vid varje gäst och avståndet ut från kön, i meter och sekunder.
  extraHandOrderTime: 0.9,
  queueWalk: { speedMps: 1.2, takeS: 3, outM: 0.6 },
  // ORDER 315c — 7 → 4,5: 0,85 tjänar omkring 11 000 kr i veckan (förslaget: 12 000) och ryktet
  // håller sig när kön inte är längre än två hinner med (harness, reports/order315c/).
  guestCapFactor: 4.5,
  // Kön vid luckan per person i laget (strategic/business/businessClass.ts), som förut.
  queuePerStaff: 3,
  // ORDER 350B B3 (Anders 2026-12-03) — en grill och en lucka: taket på serverade gäster per kväll
  // (sim/economy.ts dailyGuestCap). Startvärde 75: de skickliga spelartyperna serverar vid Torget
  // soigne 85 g/kväll, stjarna/enkel 78, mentorn/klok 67 (reports/order342/vagnen; billSek 95 kr).
  // 75 kapar främst soigne och stjarna; mentorn och klok når taket sällan. Kön vid luckan växer
  // som förut när ankomsterna överstiger servicefarten (FOODTRUCK.queuePerStaff × laget, service.ts).
  capPerEvening: 75
} as const;

// ORDER 360E §3 (Anders 2026-12-07) — foodtruckens kök avgörs av lyckohjulet vid namngivningen.
// Datamodellen: 24 fält (ORDER 401 Del 3: finskt-samiskt → finskt + samiskt), men bara
// spelbara kök kan vinnas i v1 (svensk grill). Ett nytt kök görs spelbart genom att
// lägga till en egen frågebank och meny (`playable: true`) — ingen kodändring.
// Nycklarna används som `foodtruckCuisine` i SimulationState och i strängar.
export const TRUCK_CUISINES = {
  section: 'Verksamhetsklasserna',
  // 24 kök. I v1 är bara 'svensk-grill' spelbar; övriga visas som "kommer"
  // och lyckohjulet landar aldrig på dem. Namnen är utkast tills Anders godkänner.
  // Flaggor finns i public/assets/flags/ — se LICENSES.md i mappen.
  list: [
    { id: 'svensk-grill', name: { sv: 'svensk grill', en: 'Swedish grill' }, playable: true, flag: 'se' },
    { id: 'balkan', name: { sv: 'Balkan', en: 'Balkan' }, playable: false, flag: 'region-balkan' },
    { id: 'nordafrikanskt', name: { sv: 'nordafrikanskt', en: 'North African' }, playable: false, flag: 'region-nordafrika' },
    { id: 'mexikanskt', name: { sv: 'mexikanskt', en: 'Mexican' }, playable: false, flag: 'mx' },
    { id: 'brasilianskt', name: { sv: 'brasilianskt', en: 'Brazilian' }, playable: false, flag: 'br' },
    { id: 'thailandskt', name: { sv: 'thailändskt', en: 'Thai' }, playable: false, flag: 'th' },
    { id: 'smorrebrod', name: { sv: 'dansk smørrebrød', en: 'Danish smørrebrød' }, playable: false, flag: 'dk' },
    // ORDER 401 Del 3: Pinchos får baskisk flagga (beslut 2026-12-18 16:14).
    { id: 'pinchos-tapas', name: { sv: 'pinchos och tapas', en: 'pinchos and tapas' }, playable: false, flag: 'basque' },
    { id: 'libanesiskt', name: { sv: 'libanesiskt', en: 'Lebanese' }, playable: false, flag: 'lb' },
    { id: 'indisk-gatumat', name: { sv: 'indisk gatumat', en: 'Indian street food' }, playable: false, flag: 'in' },
    { id: 'vietnamesiskt', name: { sv: 'vietnamesiskt', en: 'Vietnamese' }, playable: false, flag: 'vn' },
    { id: 'japanskt', name: { sv: 'japanskt', en: 'Japanese' }, playable: false, flag: 'jp' },
    { id: 'koreanskt', name: { sv: 'koreanskt', en: 'Korean' }, playable: false, flag: 'kr' },
    { id: 'grekiskt', name: { sv: 'grekiskt', en: 'Greek' }, playable: false, flag: 'gr' },
    { id: 'turkiskt', name: { sv: 'turkiskt', en: 'Turkish' }, playable: false, flag: 'tr' },
    { id: 'etiopiskt', name: { sv: 'etiopiskt', en: 'Ethiopian' }, playable: false, flag: 'et' },
    { id: 'peruanskt', name: { sv: 'peruanskt', en: 'Peruvian' }, playable: false, flag: 'pe' },
    { id: 'karibiskt', name: { sv: 'karibiskt', en: 'Caribbean' }, playable: false, flag: 'region-karibien' },
    { id: 'italienskt', name: { sv: 'italienskt', en: 'Italian' }, playable: false, flag: 'it' },
    { id: 'amerikansk-bbq', name: { sv: 'amerikansk barbecue', en: 'American barbecue' }, playable: false, flag: 'us' },
    { id: 'kinesiska-dumplings', name: { sv: 'kinesiska dumplings', en: 'Chinese dumplings' }, playable: false, flag: 'cn' },
    { id: 'georgiskt', name: { sv: 'georgiskt', en: 'Georgian' }, playable: false, flag: 'ge' },
    // ORDER 401 Del 3 (beslut 2026-12-18 16:14): finskt-samiskt delas i två kök.
    // Samiska köket får samiska flaggan, eget fält på hjulet — samma ställning som de andra.
    { id: 'finskt', name: { sv: 'finskt', en: 'Finnish' }, playable: false, flag: 'fi' },
    // ORDER 402 Del 3 (Anders 2026-12-19): samiska köket spelbart. Menyrader,
    // råvaror och sex bronsfrågor i src/strategic/content/samiskaKoket.ts.
    // Bör granskas av samisk matkunskap innan lansering (Anders uppgift).
    { id: 'samiskt', name: { sv: 'samiskt', en: 'Sámi' }, playable: true, flag: 'sapmi' }
  ] as const,
  // Default när hjulet landar — i v1 alltid svensk grill.
  defaultCuisineId: 'svensk-grill',
  // Antalet val på hjulet efter antal medaljer vid foodtruck-starten (360E §3):
  // 1 medalj → hjulet avgör (ingen valfrihet); 2 medaljer eller 7/8 → ett nytt snurr eller
  // val mellan två; 3 medaljer eller 8/8 → fritt val. Siffrorna är startvärden att kalibrera.
  wheelChoices: { oneMedal: 1, twoMedals: 2, threeMedals: 3 }
} as const;

export type TruckCuisineId = (typeof TRUCK_CUISINES.list)[number]['id'];

// ORDER 360Q (Anders 2026-12-08) — byn som minns: tröskeltal för strategic/village/villageMemory.ts.
// ORDER 360T (Anders 2026-12-09) — nu också sim-effekterna.
export const VILLAGE_MEMORY = {
  section: 'Verksamhetsklasserna',
  staffLearnThreshold: 5,
  signatureRightThreshold: 12,
  inspectorBaseRisk: 0.1,
  inspectorWasteBump: 0.15,
  inspectorWasteOver: 20,
  inspectorMissingMedalBump: 0.1,
  inspectorRiskCap: 0.7,
  upcomingWeeksAhead: 3,
  asaMedalThreshold: 2,
  // ORDER 360T — sim-effekterna.
  // Inspektörens ryktespåverkan när han kommer: grundstraff gånger antalet slarviga veckosvar
  // (fel svar i servicen under föregående vecka). Högst inspectorWorstReputationHit.
  inspectorReputationHit: 3,
  inspectorWorstReputationHit: 10,
  // Antal fel svar som räknas ett steg i inspektörens straff: hit ≈ base × (1 + wrongs / wrongsPerStep).
  inspectorWrongsPerStep: 3,
  // Signaturrätten ger ett kortare, dyrare pass: nota × signatureBillFactor per gäst
  // när hasSignatureDish(state) är sann, och bara den som vinnklasserna låser upp.
  signatureBillFactor: 1.1
} as const;

// ORDER 360L §2 (Anders 2026-12-08) — lån vid foodtruck-start efter inträdesprovet.
// Grundvillkor baseRightsToPass/8: inget lån. Varje extra provsvar (7/8 eller 8/8) och varje
// extra medalj över grundkravet ger ett tillskott upp till maxExtra. Används av
// sim/ladder.ts foodtruckLoanSek.
export const FOODTRUCK_LOAN = {
  section: 'Verksamhetsklasserna',
  // Beslut 2026-12-18 (ORDER 388 A §1): 0 → 10 000 kr. Med stegen nedan ger
  // det 10 000 kr vid 6/8, 15 000 kr vid 7/8, 20 000 kr vid 8/8 och högst
  // 40 000 kr med två extra medaljer.
  baseSek: 10000,
  baseRightsToPass: 6,         // 6 av 8 rätta svar = grundvillkor.
  maxExtraRights: 2,           // 7/8 ger +1, 8/8 ger +2.
  perExtraRightSek: 5000,
  baseMedals: 1,               // Första medaljen = grund.
  maxExtraMedals: 2,           // Extra medalj två och tre ger tillskott.
  perExtraMedalSek: 10000,
  // Beslut 2026-12-18 (ORDER 388 A §2): lånet vid start utan medalj.
  shortcutSek: 5000,
  // Beslut 2026-12-18 (ORDER 388 A §4): banken fyller på mellanskillnaden
  // när genvägs-spelaren får sin första medalj. Erbjudandet gäller en gång.
  topUpAfterShortcut: true
} as const;

/** Spelbara kök (playable: true). I v1: ['svensk-grill']. */
export function playableTruckCuisines(): readonly TruckCuisineId[] {
  return TRUCK_CUISINES.list.filter((c) => c.playable).map((c) => c.id);
}

// ORDER 360F2 (Anders 2026-12-07) — pris som löfte. Spelaren sätter priset per rätt
// inom ett spann kring grundpriset (DISHES[].suggestedPrice). Band ±40 % enligt ordern
// (360F2 §6). Clamp görs där priset läses (sim/pricing.ts dishPrice).
export const PRICE_BAND = {
  section: 'Verksamhetsklasserna',
  // Lägsta tillåtna multiplikator mot grundpriset.
  minMultiplier: 0.6,
  // Högsta tillåtna multiplikator mot grundpriset.
  maxMultiplier: 1.4,
  // Steget i priset per klick (10 kr).
  stepSek: 10
} as const;

// ORDER 360J §2 (Anders 2026-12-08) — pris som löfte: sim-effekten på ankomsten
// OCH på ryktet. Dyrare än grundpriset drar färre gäster (moduleras av ryktet)
// och drar också ned ryktet varje serverad gäst (faller utan kunskap). Billigare
// drar fler (oberoende av ryktet). Används av sim/economy.ts priceAttractFactor
// och strategic/simulation/reducer.ts repHitPriceOverkvalitet.
export const PRICE_ATTRACT = {
  section: 'Verksamhetsklasserna',
  penaltyK: 4.0,         // Vid ratio 1.4 och rep 0.3 ger −112 % (klämmd till golvet).
  bonusK: 0.35,          // Max +14 % vid ratio 0.6.
  minFactor: 0.1,        // Golv för straff (−90 %).
  maxFactor: 1.25,       // Tak för bonus (+25 %).
  // Rykteförändring per serverad gäst när priset är över grundpriset. Summan över
  // kvällen flyttar ryktet; för hög pris över tid sänker det snabbt.
  repDeltaPerHighPricedGuest: -0.002
} as const;

// ORDER 319b (Anders 2026-10-07 och 2026-10-08) — de nyfikna vid foodtruckens lucka (sim/curious.ts,
// Designs D9 curiousMarker.ts och tilläggets curiousCard.ts). En förbipasserande blir nyfiken,
// läser skylten, luktar och tvekar. Ett klick öppnar en fråga ur foodtruckens bank, och svaret avgör:
// rätt ställer sig i kön (ibland med en vän), nästan tvekar och köper kanske, fel går vidare. Utan svar
// går gästen vidare efter windowSeconds. Högst en nyfiken åt gången.
export const CURIOUS = {
  section: 'Servicen',
  // Spelsekunder mellan två nyfikna (efter att den förra har gått eller ställt sig i kön), gånger
  // 1 ± gapJitter ur simtiden. Spelsekunder, så att antalet per kväll inte beror på farten.
  gapSimSeconds: 25,
  gapJitter: 0.5,
  // Andelen som kommer från väster på gångvägen (resten från öster).
  westShare: 0.5,
  // Spelsekunder från att figuren börjar gå (utanför bild, minst 40 m bort) tills den saktar in vid skylten.
  approachSimSeconds: 30,
  // Ingen ny nyfiken när servicen har mindre än så här kvar (spelsekunder).
  minServiceLeftSimSeconds: 90,
  // ORDER 319b.3: den som inte får något svar går vidare efter 20 s (verkliga sekunder från att gästen
  // saktar in; står still medan kortet är öppet).
  windowSeconds: 20,
  // Designs tidslinje efter att gästen saktat in, verkliga sekunder i normalt tempo (curiousClips.ts,
  // tillaggClips.ts): sakta in, gå 3,55 m till skylten i 0,7 m/s, läsa, lukta och peka, titta på
  // klockan. Sedan tvekar gästen till windowSeconds. Kortets fråga följer vad gästen gör (CURIOUS_QUESTIONS.pick).
  phaseSeconds: { slowDown: 1.4, toSign: 5.1, read: 2.6, smell: 2.2, watch: 1.6 },
  // Kortet (curiousCard.ts): tidsbågen, och efter svaret när scenen svarar, när medhjälparen vinkar,
  // när förklaringen kommer och när kortet stängs (sekunder från trycket). In- och uttoning.
  card: { seconds: 8, sceneAtSeconds: 0.35, beckonAtSeconds: 0.7, paperAtSeconds: 0.65, closeAtSeconds: 4, fadeInSeconds: 0.2, fadeOutSeconds: 0.3 },
  // Nästan: gästen tvekar, tittar på klockan och tvekar igen (2,8 + 1,6 + 2,2 s), och ställer sig sedan i
  // kön med okJoinChance.
  okHoldSeconds: 6.6,
  okJoinChance: 0.5,
  // Rätt: ibland kommer en vän med (ORDER 319b.2). Vännen kommer gående från byn.
  friendChance: 0.3,
  // Krediterna är små (ORDER 319b.2): en situations steg ger INCIDENTS.bestAnswerCredit.
  creditRight: 0.25,
  // Anders 2026-10-08: vagnens kapacitet ökas inte; kunskapen syns på tre sätt i stället.
  //   1. Varje köp blir större: den som fått ett rätt svar tar en dryck eller en hel special i stället
  //      för en halv. Notan gånger 1 + rightBillBonus (Guest.billBonus).
  rightBillBonus: 0.35,
  //   2. Gästen kommer tillbaka en senare kväll, som stamgäst, med returnChance. Hen kommer en av de
  //      returnWithinServiceDays närmaste servicedagarna, någon gång före regularLatestShare av kvällen,
  //      och köper lika mycket som efter samtalet.
  returnChance: 0.5,
  returnWithinServiceDays: 3,
  regularLatestShare: 0.8,
  //   3. Ryktet stiger, i ryktets poäng (REPUTATION.scale). En klarad situation ger 1. 0,25 → 0,1 efter
  //      harness: med 0,25 steg ryktet 10 poäng mer i veckan för den som kan än för den som inte klickar
  //      (reports/order319b/nyfikna.json reputationChangePerWeek), lika mycket som tio klarade situationer.
  reputationRight: 0.1,
  // Repliken från luckan (HATCH_LINE): fyra varianter i tur och ordning, så här länge.
  hatchLineSeconds: 3.6,
  hatchLines: 4,
  // ORDER 319b del 2 — de nyfiknas egna frågor (sim/curiousBank.ts, NYFIKNA_FRAGOR_319.md): fyra svar
  // som blandas varje gång. Frågan följer vad gästen gör: en del kommer med barn (childShare), en del
  // ser på priset när de läser skylten (priceShare).
  answersPerQuestion: 4,
  childShare: 0.2,
  priceShare: 0.3
} as const;

// ORDER 319b (Designs D9-tillägg guestBodyLanguage.ts) — kroppsspråket i kön vid vagnen: en blick på
// klockan efter patienceSeconds, sedan var watchEverySeconds, förskjutet per gäst.
export const STREET_QUEUE = {
  section: 'Servicen',
  patienceSeconds: 7,
  watchEverySeconds: 6,
  offsetPerGuestSeconds: 1.5
} as const;

// ORDER 319c (ORDRAR_319_D9.md, Designs D9 truckWeather.ts) — vädret vid vagnen, ett per kväll
// (sim/truckLife.ts). Byns väder slumpas när servicen öppnar och syns inte på morgonen, så vagnen har
// en egen prognos per kväll ur säsongens frö och dagen, som syns på morgonen. Andelen kvällar per
// väder (weights), gästflödet (footfall: gånger ankomsterna, arrivals.ts arrivalAttraction, i stället för
// byns väder) och de nyfikna (curiousGap: gånger tiden mellan två nyfikna; lägre = fler). En regnkväll
// börjar torr, och regnet börjar när kvällens gång e når ett värde mellan rainFromE[0] och rainFromE[1].
// Byns väder vid vagnen samma kväll stämmer med vagnens (village: solen minst sunMinTempC och uppehåll,
// regnet, blåsten minst windMinMS, den svala kvällen högst coolMaxTempC), så att texterna säger samma sak.
export const TRUCK_WEATHER = {
  section: 'Servicen',
  weights: { sun: 0.35, rain: 0.2, wind: 0.2, cool: 0.25 },
  footfall: { sun: 1.15, rain: 0.8, wind: 0.92, cool: 0.97 },
  curiousGap: { sun: 0.8, rain: 1.5, wind: 1.1, cool: 1 },
  rainFromE: [0.15, 0.5] as readonly [number, number],
  village: { sunMinTempC: 16, windMinMS: 8, coolMaxTempC: 9 }
} as const;

// ORDER 332 C (Designs D13 truckRain.js RAIN_QUEUE_BALANCE) — kön vid vagnen i regn. Kön är gästerna som beställer vid
// luckan i den ordning scenen ritar dem (sim/truckLife.ts truckQueueLine). Utan markisen står den som beställer och en
// till torrt under luckans skiva (scene/truckRain.ts RAIN_QUEUE.withoutAwning.sheltered); med markisen sex till
// (withAwning). Den som står i regnet (truckLife.ts rainExposedInQueue) går efter QUEUE.patienceSimSeconds gånger
// patienceRain, och står fler än leaveAt i regnet går den sista i kön (service.ts). Regnet bestämmer hur länge kön står
// kvar, inte humöret hos dem som står kvar under paraplyet: torrt sjunker inte nöjdheten i kön vid vagnen. (Första
// versionen sänkte nöjdheten i regnet, och ryktet föll så att 0,6-raderna aldrig nådde vinbaren: reports/order332/
// efter-f6e7d17e.) Utan ryktets och moralens slag: hen gick ur regnet. Förut (ORDER 319c–331) gjorde
// regnet i kön ingenting: bara footfall.rain 0,8 och curiousGap.rain 1,5.
// Valda tal ur provet strategic/testHarness/__tests__/order332Regn.test.ts (REGN_SEEDS=8), som skriver
// reports/order332/regn.json: en regnkväll i spelarens flöde per frö, utan och med markisen. rows[].kostnadUtanMarkis
// är kostnaden utan markis mot "utan verkan", rows[].markisensVinst markisens vinst. 0,75/10 ger markisen den
// tydligaste vinsten; taket leaveAt står för det mesta av kostnaden. Högre patienceRain och högre leaveAt är mildare.
export const RAIN_QUEUE_BALANCE = {
  section: 'Servicen',
  patienceRain: 0.75,
  leaveAt: 10
} as const;

// ORDER 319c (ORDRAR_319_D9.md punkt 1 och 3, Designs D9 EAT_FLOW) — de som äter vid vagnen. Gästen
// som har fått maten äter vid en ledig plats (sim/truckLife.ts) i eatSimSeconds; utan ledig plats tar
// gästen maten med sig. När det är mycket folk (crowdEaters som äter, eller crowdQueue i kön) lämnar
// gästen med andelen share skräp och servetten på bordet. Medhjälparen städar ett bord i clearSimSeconds
// när kön är högst clearQueueMax och ingen äter vid bordet; så länge står luckan tom. Ett bord med skräp används inte, och varje
// sådant bord gör tiden mellan två nyfikna längre med curiousGapPerTable.
export const TRUCK_SEATING = {
  section: 'Servicen',
  eatSimSeconds: 18,
  // Andelen som äter korv med mos på tallrik vid ståborden (Designs TRUCK.menuMix); de andra korv i bröd.
  plateShare: 0.3,
  litter: { crowdEaters: 3, crowdQueue: 2, share: 0.3, curiousGapPerTable: 0.25 },
  clearQueueMax: 0,
  clearSimSeconds: 8
} as const;

// ORDER 320 (Anders 2026-10-08, ORDER_320_FOODTRUCK_SITUATIONER.md) — när de sex nya situationerna vid
// vagnen kan komma, efter det som syns i bild (sim/truckSituations.ts): regnet de första rainWindowE av
// kvällens gång efter att det börjat; kortläsaren när minst cardAtHatch väntar eller beställer vid luckan
// ("Sex står i kön"); korven som tar slut efter SAUSAGE. Getingarna en solig kväll och hunden när någon äter
// vid ett ståbord; Grillvagnens skylt när Grillvagnen står på torget.
export const TRUCK_SITUATIONS = {
  section: 'Servicen > Händelserna i servicen',
  rainWindowE: 0.12,
  cardAtHatch: 6
} as const;

// ORDER 319c och ORDER 320 (Designs D9 och D10 truckMenu.ts, menu.* med priserna {price}) — vagnens meny på
// skylten, kronor. Anders 2026-10-08: halv special 35 kr och inköpet för en halv special 12 kr
// (goodsHalfSpecial), så som i räkneuppgiften i ft-priset (ORDER_320_FOODTRUCK_SITUATIONER.md); testet
// order320Talen.test.ts fallerar om situationens tal och de här skiljer sig. Vegokorven, läsken och kaffet,
// och de andra raderna, är Codes priser. Den milda senapen har inget pris. Notan per gäst är fortfarande
// FOODTRUCK.billSek; menyn är det spelaren läser.
export const TRUCK_MENU = {
  section: 'Verksamhetsklasserna',
  grilled: 30,
  halfSpecial: 35,
  wrap: 75,
  mash: 50,
  veg: 30,
  soda: 20,
  coffee: 20,
  goodsHalfSpecial: 12
} as const;

// ORDER 320 (Anders 2026-10-08) — Grillvagnens nya pris på halv special (Designs D10 RIVAL.halfSpecial, ft-priset).
export const RIVAL_PRICES = {
  section: 'Verksamhetsklasserna',
  halfSpecial: 25
} as const;

// ORDER 320 (Anders 2026-10-08: "Korven tar slut: situationen utlöses när 12 korvar finns kvar och 9 står i
// kön. Lådan visar 'få kvar' från 12.") — korven vid vagnen en kväll (sim/truckLife.ts). Kvällen börjar med
// perEvening korvar; varje gäst som betalar tar en, eller två (hel special) med andelen fullSpecialShare
// ("ungefär var tredje brukar ta en hel special"). Lådan visar "få kvar" från lowAt, och ft-slut kan komma när
// högst lowAt är kvar och minst queueAtLow står vid luckan. Lådan har boxPlaces platser (Designs D10 SAUSAGE_BOX).
export const SAUSAGE = {
  section: 'Servicen',
  perEvening: 60,
  lowAt: 12,
  queueAtLow: 9,
  fullSpecialShare: 1 / 3,
  perFullSpecial: 2,
  boxPlaces: 20
} as const;

// ORDER 389 (Anders 2026-12-16) — spänningen vid vagnen: lagret och kön.
// Startvärden som kalibreras i harnessen (389E). Kommentarer per nyckel.
export const TENSION = {
  section: 'Servicen > Spänningen',
  // 389B: från så här många portioner kvar räknas lagret ned portion för portion,
  // siffran blir större och stapeln pulserar svagt. Startvärde 10.
  countdownFrom: 10,
  // 389B: uppskattningens "slut runt HH.MM" räknas på takten de senaste N minuterna.
  rateWindowMinutes: 30,
  // 389F.5: uppskattningen gäller först när minst så här många portioner har sålts
  // den kvällen. Före det visas ingen uppskattning, och testspelaren skickar inte efter mer.
  estimateMinSold: 8,
  // 389C "Skicka efter mer": småpacket (SMALL_PACK) kostar 1,5 × vanligt pris.
  rushBuyPriceK: 1.5,
  // 389F kalibrering (16 december): leveransen tar 1–3 halvtimmesrutor,
  // slumpat med fröet. Startvärde [1, 3]. (Var: 2 fixerat).
  rushBuyDelayCells: [1, 3] as readonly [number, number],
  // 389F kalibrering: leverantören stänger kl. 20.00. Rush buy efter den
  // tiden avvisas (ingen leverans).
  rushBuyLastClock: 20 * 60, // minuter sedan midnatt
  // 389C "Säg till kön": ryktesförlusten för gäster som blir utan halveras.
  toldQueueRepK: 0.5,
  // 389C "Säg till kön": andel i kön som går direkt (ur lugnet att veta tidigt).
  toldQueueLeaveShare: 0.15,
  // 389C "Dela de sista": halva portioner ger en lägre nöjdhet per gäst.
  halfPortionSatisfactionK: 0.7,
  // 389F k4 §2 (Anders 2026-12-16): Dela de sista gäller bara de sista
  // portionerna — högst `halfPortionMax` fulla portioner (startvärde 5) som
  // blir 2 × halfPortionMax halva (10). Draget kan alltså inte rädda en stor
  // brist. Räknas bara när lagret har gått ned till halfPortionMax eller
  // mindre.
  halfPortionMax: 5,
  // 389F.12: ett gott svar eller recension höjer ryktet, men personerna börjar
  // vända först efter en fördröjning (spelminuter).
  rumourDelayMin: 10,
  // 389F.13: radarns räckvidd i spelminuter (en kvarts gångväg).
  radarHorizonMin: 15,
  // 389F.1: hur många vagnen hinner servera per halvtimmesruta. Startvärde 8
  // med spelaren och medhjälparen; +3 med extra personal. Enforce:as per cell
  // i service/arrivals (uppföljning av 389F.1 — nu bara en referenskonstant).
  servePerCell: 8,
  servePerCellExtra: 3,
  // 389F.2 (Anders 2026-12-16): slumpen per kväll — efterfrågan varierar ±N %,
  // dragen med fröet efter att spelaren har köpt in. Startvärde 0.15.
  // ORDER 389F kalibreringsbeslut 4 §7 (Anders 2026-12-16): sänkt 0.15 → 0.10
  // eftersom den kunniga spelaren låg på Slut 42 % (målet är 10-30 %). Spec
  // tillåter bara den här ändringen när punkt 2-6 inte räckte; andra parametrar
  // (truckDemandK, servePerCell, lånen, multipeln) är oförändrade.
  demandNoise: 0.10,
  // 389F.2: vädret för kvällen har en prognos på morgonen som stämmer i 7 fall
  // av 10. Annars blir vädret ett steg bättre eller sämre än prognosen sade.
  weatherForecastHit: 0.7,
  // 389F.3: skalning av foodtruckens efterfrågan så att snittet per veckodag
  // landar 45–75 på Torget. Startvärde 0.4 (snitt 49–60 per veckodag).
  // §F.7-beslut 16 december: höj INTE — spänningen ska komma från osäkra
  // Skicka efter mer + servePerCell, inte från mer efterfrågan.
  truckDemandK: 0.4
} as const;

// ORDER 319c (Designs D9-tillägg torchLighting.ts) — medhjälparen tänder marschallerna. Rundan börjar
// när kvällens gång passerar fromE och kön är kortare än queueMax, men senast vid latestE. Den tar
// roundSimSeconds (Designs väg, 35,6 m i 1,3 m/s, och sex tändningar à 2,4 s); så länge står luckan tom.
export const TORCH = {
  section: 'Servicen',
  fromE: 0.55,
  queueMax: 4,
  latestE: 0.8,
  roundSimSeconds: 42
} as const;

// ORDER 271 (Vision Owner, FRAGOR §50): rutan utan verksamhet och pengar
// (Design paket 6, X1) visas när spelaren saknar verksamhet och kassan är
// under minsta insats: en fjärdedel av en veckas golv, som kontantinsatsen
// i ORDER 268. Golvet räknas i den billigaste klass spelaren kan starta,
// med minst de medaljer klassens krav begär (utan medaljer är golvet noll).
export const NO_BUSINESS = {
  section: 'Ekonomin > Lånet',
  minimumStakeShareOfWeekFloor: UPGRADE.depositShareOfWeekFloor
} as const;

// ORDER 268 (F37) — personalen följer verksamheten. Speldesignen säger
// att "personalen får följa med" vid uppgradering, men inte hur många
// en mindre klass bär. Vid nedgradering behåller spelaren de roller
// klassen har plats för och resten slutar; utan verksamhet finns ingen
// personal och inga löner. Vid uppgradering följer alla med och de
// roller som saknas anställs. Food trucken är en lucka mot gatan: en
// kock och en lärling. Restaurang och större har samma lag som vinbaren
// tills deras egna spel byggs (etapp 7–10).
export const TEAM_BY_CLASS = {
  section: 'Verksamhetsklasserna > Uppgradering',
  openQuestion: 'F37',
  roles: {
    vinbar: ['värd', 'servitör', 'kock'],
    foodtruck: ['kock', 'lärling'],
    restaurang: ['värd', 'servitör', 'kock'],
    olkrog: ['värd', 'servitör', 'kock'],
    gastgiveri: ['värd', 'servitör', 'kock'],
    nattklubb: ['värd', 'servitör', 'kock']
  } as Record<BusinessClassId, readonly StaffRole[]>
} as const;

// ---------------------------------------------------------------------
// Servicen
// ---------------------------------------------------------------------

// ORDER 270 — Vision Owners beslut 2026-09-26 efter provspelet: servicen
// görs om till en följd av händelser, och action-knappen tas bort.
// Händelserna står som data i `src/content/incidents/` (händelsebanken).
// ORDER 314 (Anders 2026-10-06, beslut A) — allt sker i situationer:
// "Spelaren väljer inte när hon vill prövas. Situationerna uppstår i rummet."
// Inga egna raketer (Stå för ditt svar är borttagen); kvitt eller dubbelt
// finns kvar inne i varje situation (DOUBLE_OR_NOTHING).
export const SITUATIONS = {
  section: 'Servicen > Händelserna i servicen',
  // "4–6 situationer per kväll, aldrig två samtidigt, och minst 8
  // spelminuter mellan dem." Kvällens antal dras i [min, max] per kväll
  // (sim/incidents.ts planIncidents); kedjade följder räknas in.
  minPerEvening: 4,
  maxPerEvening: 6,
  minGapGameMinutes: 8,
  // De första minPerEvening kommer senast på jämnt fördelade tider i
  // kvällens fönster (sim/incidents.ts maybeOpenIncident); resten upp till
  // kvällens antal mognar ur rummets tryck.
  // "Om spelaren inte svarar tar personalen över med sin egen kompetens,
  // alltså kunskapsområdena från 303": personal utan utbildning inom
  // området klarar det sällan (ungefär 0,4), med utbildning oftare. Klarar
  // de det blir följden successShare av det bästa utfallet, utan krediter,
  // utan potten och utan gästerna som ett rätt svar släpper in: "alltid
  // sämre än vad en kunnig spelare åstadkommer". Klarar de det inte blir
  // det som förut: stegets fel och personalens utfall.
  staffSuccessUntrained: 0.4,
  staffSuccessTrained: 0.65,
  staffSuccessShare: 0.5,
  // Situationens andel av sina följder: kassan (utfallen, bordets
  // merbeställning och mindre nota, avec, dricksen), stämningen och
  // nöjdheten, ryktet, orken och ordet på gatan. Med takten ovan får en
  // vecka omkring 2,5 gånger fler situationer än före ordern
  // (reports/order314/kalib/), och kvällens summa hålls ungefär där den var.
  // Krediterna (potten 1 → 3 → 7) och gästerna som går skalas inte; en
  // skala på krediterna ändrade kassan mindre än 3 % (reports/order314/kalib/). Kalibrerad mot tabellen i
  // ORDER_314_RAPPORT.md.
  effectShare: 0.45
} as const;

// ORDER 384E v2 (Anders 2026-12-12, A3) — kvällens prov: vilken raket väljs
// utifrån simuleringens läge. Tröskelvärden och viktningar som scoreIncident
// läser (sim/kvallensProv.ts).
export const KVALLENS_PROV = {
  section: 'Servicen > Händelserna i servicen',
  // Minsta score som krävs för att en rakets signal-matchning ska göra den till
  // kvällens prov; under tröskeln faller vi tillbaka till "första planerade".
  decisiveThreshold: 1,
  // Rykte under denna gräns räknas som "lågt" (kris-raketer vinner).
  reputationLowAt: 0.5,
  // Rykte över denna gräns räknas som "toppen" (closing-raketer vinner).
  reputationTopAt: 0.8,
  // Dagnummer från och med (vecka 5 av 8) räknas som "sen säsong".
  lateSeasonFromDay: 28,
  // Viktning per signal-match.
  scoreInspectionMatchesHygiene: 3,
  scoreCrisisMatchesLowRep: 2,
  scoreClosingMatchesTopRep: 2,
  scoreCraftMatchesWeakStaff: 1,
  scoreCrisisInLateSeason: 1,
  // Baslinjen när ingen signal träffar men raketen ändå är crisis-arc.
  scoreCrisisFallback: 1
} as const;

export const INCIDENTS = {
  section: 'Servicen > Händelserna i servicen',
  // ORDER 293 — gästen som vinglar (Designs manus 3); nekas han i kväll blir
  // tillsynens steg 3 variant A (sim/incidents.ts inspectionVariant).
  drunkIncidentId: 'vb34-vinglar',
  // ORDER 296 — födelsedagen (vb32), som födelsedagspaketet i butiken gäller.
  birthdayIncidentId: 'vb32-fodelsedagen',
  // ORDER 270 (Vision Owner 2026-09-27): "2–4 raketer per kväll, fler
  // fredag och lördag."
  minPerEvening: 2,
  maxPerEvening: 4,
  optionsMin: 3,               // "3–4 svar"
  optionsMax: 4,
  // Varje händelse är en raket med tre steg i samma sammanhang: "Episteme
  // (vad, 15 s), Techne (hur, 20 s), Phronesis (när och varför, 30 s)."
  // Nedräkningen går i verklig tid.
  stepAxes: ['episteme', 'techne', 'phronesis'] as readonly KnowledgeAxis[],
  // ORDER 306b (Anders 2026-10-07) — situationerna i formen analys → upplevelse → handling
  // (form 'triad'): episteme, phronesis, techne.
  stepAxesTriad: ['episteme', 'phronesis', 'techne'] as readonly KnowledgeAxis[],
  // ORDER 306b A3 — tiden per steg efter stegets plats: 20, 30 och 30 s (steg 3 var 20 s i
  // vinbarens gamla ordning, där steg 3 var phronesis med 30 s).
  stepSecondsByIndex: [20, 30, 30] as readonly number[],
  // ORDER 306b A6 / ORDER 320 — andelen gånger gästens replik A lottas (annars B); aldrig samma två gånger i rad.
  guestLineAShare: 0.5,
  // Vision Owner 2026-09-29 (efter rapporterna om felen och kvällens
  // resultat): "episteme 20 sekunder, techne 20 sekunder och phronesis 30
  // sekunder. Omdömet ska ha mest tid." Byggs med ORDER 287a (registret).
  stepSeconds: { episteme: 20, techne: 20, phronesis: 30 } as Record<KnowledgeAxis, number>,
  timeoutCreditPenalty: 1,     // "−1 kredit" när personalen beslutar själv
  // "Fel svar på ett steg ger stegets konsekvens och personalen tar över
  // resten, med sämre utfall." Personalens utfall skalas efter stegen som
  // återstod: fel på episteme ger hela, på techne två tredjedelar, på
  // phronesis en tredjedel. Talen är valda (F43).
  staffShareByFailedStep: [1, 2 / 3, 1 / 3] as readonly number[],
  // ORDER 296b (Vision Owner 2026-10-02: "felsvar ska kosta mindre") — ett
  // fel svars förlust i kassan (stegets följd och personalens utfall) gånger
  // den här andelen. Vinsten av ett rätt svar är oförändrad.
  // ORDER 303 (Anders 2026-10-04: "Följderna är för svaga") — tillbaka till
  // hela förlusten (reports/order303/kalib/V5-*.json).
  wrongCashShare: 1,
  // ORDER 270 (F43) — valda tal.
  openQuestion: 'F43',
  // "fler fredag och lördag": antalet per veckodag, en till under en högtid
  // (inom 2–4).
  perWeekday: { mon: 2, tue: 2, wed: 3, thu: 3, fri: 4, sat: 4, sun: 0 } as Record<Weekday, number>,
  holidayExtra: 1,
  // Kedjade händelser får komma utöver kvällens antal, högst så här många.
  chainExtraMax: 2,
  // En kedjad händelse kommer så här långt efter valet som utlöste den.
  chainDelaySimSeconds: 40,
  // Händelserna läggs jämnt mellan dessa andelar av tiden med öppna
  // dörrar, med lite slump, i bågen öppning → rusning → kris → avslut.
  windowStart: 0.08,
  windowEnd: 0.92,
  jitter: 0.03,
  // ORDER 296c (Vision Owner 2026-10-02): "Raketerna utlöses av det som händer
  // i rummet (de fem händelserna, incidenterna, gästernas situationer), oftare
  // när det är fullt och utan tak på tre per kväll." Ingen plan med ett antal
  // per kväll: i fönstret windowStart–windowEnd mognar en raket med chansen
  // (triggerBase + triggerFull × rummets fullhet) per simsekund, när bankens
  // villkor stämmer (kön, de som sitter, kvällens tid, händelserna), med en
  // paus på minGapSimSeconds efter förra raketen. Rummets tryck = (de som
  // sitter + kön) / platserna, högst pressureMax; chansen växer med trycket i
  // kvadrat, så att ett fullt rum med kö ger klart fler raketer än ett lugnt.
  // Fasen i bågen följer kvällens andel: öppning, rusning från arcRushFrom,
  // kris från arcCrisisFrom, avslut från arcClosingFrom.
  triggerBasePerSimSecond: 0.001,
  triggerFullPerSimSecond: 0.012,
  pressureMax: 1.5,
  minGapSimSeconds: 25,
  arcRushFrom: 0.2,
  arcCrisisFrom: 0.65,
  arcClosingFrom: 0.85,
  // Rummets platser när inget rum är monterat (fullheten).
  fallbackSeats: 20,
  // "Medaljer i den paviljong som hör till stegets axel ger mer tid på
  // just det steget": så här många sekunder per medaljsteg. Från silver
  // stryks dessutom ett fel alternativ i steget (beslutet 2026-09-26).
  extraSecondsPerMedalStep: 5,
  strikeWrongFromMedalSteps: 2,
  // Det bästa svaret i ett steg ger en kredit på stegets axel (quizen efter
  // servicen, som gav krediterna förut, är borttagen).
  bestAnswerCredit: 1,
  // Kvällens bord: platserna i rummet i par; utan sittande gäst ett av
  // så här många bord.
  seatsPerTable: 2,
  fallbackTables: 10,
  // ORDER 271 (Design paket 6, R2/R3): efter ett svar visas rätt och fel i
  // kortet så här många sekunder (verklig tid) innan nästa steg öppnas på
  // full tid, eller kortet stängs.
  revealSeconds: 2.4,
  // ORDER 310b (Anders 2026-10-05: "Det ska dröja, för det är där spänningen
  // finns"; Designs kvitt eller dubbelt, pyramidStake.ts STAKE_MOMENT) —
  // låset och väntan. Ett svar avgörs inte när spelaren trycker: det låses
  // (svaret kan inte ändras, mässingslåset slår igen vid lockSeconds) och
  // avgörs efter verdictSeconds, när gästens reaktion syns. Under väntan står
  // stegets klocka still, och ingenting av svarets följd (rummet, kassan,
  // krediterna, bandet) syns förrän avgörandet kommer. Verkliga sekunder
  // från trycket, som choiceSeconds. Tiden ute avgörs direkt, som förut.
  lockSeconds: 0.9,
  verdictSeconds: 3.8,
  // ORDER 276 (Vision Owner 2026-09-28, provspel): "Raketerna styr
  // gästflödet: fler rätta svar ger fler gäster in i lokalen, som köper
  // mer ur lagret." Varje klarat steg släpper in så här många gäster, och
  // en hel klarad raket så här många till. Ett fel släpper inte in någon.
  // Valda tal (F49).
  // ORDER 303c — 0: bara en klarad raket släpper in en gäst. Stegens gäster
  // vidgade avståndet mellan den som har rätt och den som har hälften rätt
  // (reports/order303c/kalib/G1–G2, S2–S6).
  guestsPerClearedStep: 0,
  guestsOnRocketCleared: 1,
  // ORDER 271 (Vision Owner, FRAGOR §49): vid fel tar den ordinarie
  // personalen i rollen över och lämnar sin uppgift, så att andra bord
  // får vänta synligt. Rollen per steg: kunskapen och hantverket följer
  // spåret (kök → kocken, sommellerie → servitören), omdömet i rummet
  // hör till värden. Så här länge (spelsekunder) är den personen borta
  // från sin uppgift.
  takeoverRole: { kok: 'kock', sommellerie: 'servitör', phronesis: 'värd' } as Record<string, StaffRole>,
  takeoverSimSeconds: 30,
  // Gäster som går efter ett svar går mot samma utgång som i service.ts.
  exitZ: 8,
  // Klockan i händelsernas text och lägen ("20.30").
  minutesPerHour: 60,
  clockDigits: 2,
  // Följden av ett fel val räknas per simulerad minut.
  simSecondsPerMinute: 60
} as const;

export const REPUTATION = {
  section: 'Servicen > Ryktet',
  scale: 100,
  floor: 10,                   // "Ryktet kan inte gå under 10 av 100"
  // ORDER 266 (F26) — återhämtningen. "Det återhämtar sig långsamt av sig
  // självt och snabbare genom händelser." Valda tal, på skalan 0–100.
  openQuestion: 'F26',
  recoveryTarget: 50,          // självläkningen drar mot 50 av 100
  dailyRecovery: 2,            // per dag under målet
  cleanEveningBonus: 3,        // "en kväll utan returer": ingen gav upp
  // Beslut 2026-12-17 (ORDER 394), baslinje, kalibreras. En kvälls
  // operativa rykte-ändring (happy/unhappy + queue/team-strain) klampas
  // till ±eveningCap vid service-close. Allvarliga händelser (mögel,
  // utgången vara såld, gästspel-förväntan ×2) går FÖRBI taket och
  // påverkar ryktet direkt.
  eveningCap: 0.10,
  // Beslut 2026-12-17 (ORDER 394), baslinje. Per-gäst-signalerna sänktes
  // så snittnöjdhet 0,85-0,90 ger ±0,03 på 50-gäst-kväll:
  // 35 happy × 0,0012 = +0,042; 5 unhappy × 0,004 = −0,020; netto ≈ +0,02.
  // Snittnöjdhet ≥ 0,95 ger höjning (fler happy, nästan inga unhappy).
  // Snittnöjdhet ≤ 0,70 ger tydlig sänkning (få happy, många unhappy).
  happyGain: 0.0012,
  unhappyCost: 0.004
} as const;

// ORDER 266 (F29) — kön. Speldesign > Action-knappen: "lugna en gäst som
// väntat länge … en gäst som stannar i stället för att gå". Regeln för
// att ge upp (90 s och nöjdhet under 0,2, ORDER 043) var gjord för pass
// på 15–30 minuter; v1:s dörrar står öppna i knappt åtta, och ingen gav
// upp (mätt 2026-09-25: längsta väntan en vanlig lördag 23 s, en
// högtidslördag 37 s). Mätt en vanlig fredag (53 gäster, brons i tre):
// tålamod 30 s → ryktet 0,60 → 0,47, 45 s → 0,50, 60 s → 0,53, 90 s →
// 0,62. Med 60 s blir det omkring tre gäster på väg att gå en tung kväll,
// lika många som spelarens tre insatser. Valda tal.
export const QUEUE = {
  section: 'Servicen',
  openQuestion: 'F29',
  patienceSimSeconds: 60,
  giveUpSatisfaction: 0.35
} as const;

// ORDER 267 (F31) — sittiden. Speldesignen anger ingen klocka för
// kvällen; servicen räknas som 18–23 i speltid (fem timmar över
// SERVICE.simMinutes), alltså en halv spelminut per simsekund. En gäst
// stannar en bestämd tid från att hon satt sig tills hon betalat; går
// beställningen långsamt blir sittningen längre, aldrig kortare än
// minDiningGameMinutes efter maten (gånger 2 − socialt kapital, ORDER
// 043). Före ORDER 267 fanns ingen sittid: den blev vad personalen
// hann med, 84–174 s beroende på fröet. Vision Owner 2026-09-25:
// 60–90 min för en vinbar. Valda tal.
export const SITTING = {
  section: 'Servicen',
  openQuestion: 'F31',
  serviceStartHour: 18,
  serviceEndHour: 23,
  // ORDER 273 (Designs leverans 2026-09-28 §3): de sista minuterna före
  // stängning visar klockan "Last orders" och en accentfärgad stapel.
  lastOrdersMinutes: 30,
  stayGameMinutes: { vardaglig: 75, formell: 90 },
  minDiningGameMinutes: 10
} as const;

// ORDER 297 (Designs leverans Byn i kvällsljus): kvällens gång e, 0–1, från
// att byn börjar skymma (servicen börjar) till att den sista krogen har stängt
// och de sista har gått (stängningen plus CLOCK.pickupAfterCloseMinutes).
// Byns krogar stänger när servicen slutar. Presentationen (village/
// villageEvening.ts) läser bara e.
export const VILLAGE_EVENING = {
  section: 'Tiden',
  fromMinute: SITTING.serviceStartHour * 60,
  toMinute: SITTING.serviceEndHour * 60 + CLOCK.pickupAfterCloseMinutes,
  // ORDER 376 (Anders 2026-12-09) — när DEV-URL:ens `#period=dinner` tvingar
  // kvällsljuset men sim-tillståndet inte är i middag (visual regression), används
  // detta e-värde (0.5 = mitt i kvällen) i stället för klocktidens linjära värde.
  // Hamnar efter LIGHTS.homes.on-tändning och innan bed-släckning (0.84–1.0).
  forcedDinnerMidpoint: 0.5
} as const;

// ORDER 300 §6 (Anders 2026-10-04): "Förberedelsetiden mellan 18.00 och
// dörröppning visar en tydlig rad om vad spelaren kan göra nu […] Om det inte
// finns något att göra kan klockan gå fortare fram till öppning." Under
// förberedelserna gör personalen mise en place; spelaren kan titta på byn.
// Klockan går minst i speedAtLeast (simulation/consequence.ts effectiveSpeed).
export const PREP_TIME = {
  section: 'Tiden',
  speedAtLeast: 4
} as const;

// Spelminuter per simsekund under servicen (F31).
export const GAME_MINUTES_PER_SIM_SECOND =
  ((SITTING.serviceEndHour - SITTING.serviceStartHour) * 60) / (SERVICE.simMinutes * 60);

// ORDER 267 (F34) — söndagstidningen (speldesign > Ramar för version 1 >
// Veckoavräkningen): "en recension av veckans bästa eller sämsta kväll,
// hur det gick på marknaden, vad banken säger och vilken högtid som
// kommer." Marknaden i ord efter andelen av veckans tak som kom (gäster
// / summan av dagarnas tak). En kväll räknas som full vid samma andel.
// Valda tal.
export const NEWSPAPER = {
  section: 'Ramar för version 1 > Veckoavräkningen',
  openQuestion: 'F34',
  marketShareWords: { full: 0.95, most: 0.7, half: 0.4 }
} as const;

// ORDER 266 (F28) — händelser ur simuleringen, var och en med en orsak
// (speldesign > Händelser). Valda tal.
// ORDER 269 — kunskapen i servicen (Vision Owner 2026-09-26): "Låt
// medaljerna verka: Metodköket sänker köksmisstag och kollapsrisk,
// Stensöta höjer intäkt per gäst via dryck, Kalastorget gör att klagande
// gäster oftare stannar, huvudpaviljongen styr personalens tempo." Och:
// "med medaljer i Kalastorget ger det bästa svaret mer". Talen gäller
// per medaljsteg (brons ett, platina fyra) och är kalibrerade mot
// slumpmålet (reports/order269/randomness.json). Speldesign > Servicen.
export const KNOWLEDGE_IN_SERVICE = {
  section: 'Servicen',
  metodkoket: {
    kitchenMistakeCutPerStep: 0.1,   // köksmissar i strömmen (kitchen_slip)
    collapseCutPerStep: 0.1,         // kollapsrisken per tick
    minFactor: 0.4
  },
  stensota: {
    drinkRevenuePerStep: 0.1         // intäkt per betalande gäst
  },
  kalastorget: {
    giveUpSatisfactionCutPerStep: 0.03, // tröskeln för att ge upp i kön sänks
    patienceSecondsPerStep: 10,         // och tålamodet växer
    bestAnswerBonusPerStep: 0.25        // scenariots bästa svar ger mer
  },
  mainPavilion: {
    tempoCutPerStep: 0.05,           // uppgifternas tid för personalen
    minFactor: 0.7
  },
  // Speldesignen: krediterna samlas av varje rätt svar (F15: inga frågor
  // under servicen i v1; F27: ingen avklingning). De fyller rummets
  // `enablers` (ryktets tak, kvalitetens takt) i samma register, på
  // båda axlarna, och sänker dem aldrig.
  credits: {
    enablerPerCredit: 0.02,
    enablerMax: 1
  },
  openQuestion: 'F42'
} as const;

// ORDER 269 — kollapsen, flyttad från strategic/simulation/collapse.ts
// (ordern: "Flytta först kollapsens och vädrets konstanter till
// balance.ts"). Värdena är oförändrade. Sannolikhet per tick (5 Hz):
// golv + (1 − svagaste axeln) × belastning × förstärkning.
// ORDER 296b — en femtedel av talen från ORDER 046. Kvällen i v1 föll ihop
// 22 % av kvällarna för mentorns spelare (reports/order296b/diag-steg2.json),
// mot ORDER 046:s "ett starkt lag i vila ~1 %, ett svagt under tryck ~9 %".
// Förhållandet mellan golvet och trycket är detsamma.
export const COLLAPSE = {
  section: 'Servicen',
  floorPerTick: 0.000006,
  strainGainPerTick: 0.00005,
  reputationDrop: 0.15
} as const;

// ORDER 269 — vädret, flyttat från strategic/simulation/weather.ts.
// Värdena är oförändrade. Band med vikter (en höstkväll), och hur vädret
// påverkar ankomsterna: temperatur 0,75× vid 6 °C till 1,20× vid 21 °C,
// vind 1,0× vid 0,5 m/s till 0,75× vid 10 m/s, nederbörd enligt tabell.
export const WEATHER = {
  section: 'Servicen',
  tempBands: [
    { min: 6, max: 9, weight: 1 },
    { min: 10, max: 13, weight: 3 },
    { min: 14, max: 17, weight: 4 },
    { min: 18, max: 21, weight: 2 }
  ],
  windBands: [
    { min: 0.5, max: 2.0, weight: 4 },
    { min: 2.0, max: 5.5, weight: 4 },
    { min: 5.5, max: 10.0, weight: 2 }
  ],
  precipWeights: [
    { kind: 'none', weight: 7 },
    { kind: 'drizzle', weight: 2 },
    { kind: 'rain', weight: 1 }
  ],
  cloudWeights: [
    { kind: 'clear', weight: 3 },
    { kind: 'partly', weight: 4 },
    { kind: 'overcast', weight: 3 }
  ],
  outdoorMinTempC: 14,
  outdoorMaxWindMS: 5.5,
  arrival: {
    tempColdC: 6,
    tempWarmC: 21,
    tempMultCold: 0.75,
    tempMultSpan: 0.45,
    windStillMS: 0.5,
    windBlusteryMS: 10,
    windMultSpan: 0.25,
    precipMult: { none: 1.0, drizzle: 0.9, rain: 0.75, other: 0.65 }
  }
} as const;

// Vision Owner 2026-09-26 (ORDER 268): "Scenarierna sammanlagt ger
// högst cirka 20 % av en normal veckointäkt i klassen, åt båda hållen.
// Scenarierna ska krydda veckan, inte bära den." Speldesign > Servicen >
// Händelser. Beloppen var förut fasta kronor i strategic/simulation/
// constants.ts (SCENARIO_CASH_DELTA_SEK 6 000) och scenarios.ts
// (cashWrites 3 000 och 2 000), och gav 21 000–36 000 SEK i veckan.
// En enhet = unitShareOfWeeklyRevenue × klassens normala veckointäkt.
// Kvällens tema (ekonomiskt) ger en enhet × valets tecken; valens egna
// kassaskrivningar står i enheter nedan. Med omkring nio svar i veckan
// ger 0,02 per enhet en rimlig vecka nära taket; taket håller summan.
export const SCENARIO_CASH = {
  section: 'Servicen > Händelser',
  weeklyCapShareOfNormalRevenue: 0.2,
  unitShareOfWeeklyRevenue: 0.02,
  choiceUnits: {
    'walk-in-of-five': { A: 0.5 },
    'moral-dilemma': { A: 1 / 3 }
  } as Record<string, Partial<Record<'A' | 'B' | 'C', number>>>
} as const;

export const EVENTS = {
  section: 'Servicen > Händelser',
  openQuestion: 'F28',
  // Inspektion: stationernas mise en place under denna nivå när
  // servicen stänger ("Dålig hygien leder till inspektion").
  inspectionStationsBelow: 0.4,
  inspectionReputationHit: 5,  // av 100
  inspectionFineSek: 2000,
  // Recensent: ryktet minst detta när servicen öppnar ("gott rykte
  // till en recensent"). Utfallet följer kvällen.
  reviewerReputationAtLeast: 70,
  reviewerReputationChange: 5,
  // ORDER 296 (kärnan punkt 3, "recensenten skriver i tidningen") — under
  // gränsen kommer recensenten ändå ibland: chansen en kväll är bas + ryktet
  // gånger perReputation (omkring en gång i veckan vid ryktet 0,45).
  reviewerChanceBase: 0.06,
  reviewerChancePerReputation: 0.2
} as const;

// ---------------------------------------------------------------------
// Professionell mognad och portfolio
// ---------------------------------------------------------------------

export type MaturityStep = 'novis' | 'praktiker' | 'reflekterande' | 'professionell' | 'expert';

export const MATURITY = {
  section: 'Professionell mognad och portfolio',
  steps: [
    { id: 'novis', medals: [] },
    { id: 'praktiker', medals: [{ level: 'brons', count: 3, including: [] }],
      evidence: { fullWeeksWithoutNegativeCash: 1 } },
    { id: 'reflekterande', medals: [{ level: 'silver', count: 3, including: [] }],
      evidence: { eveningLessonEvenings: 10, weakestAxisImproved: true } },
    { id: 'professionell', medals: [{ level: 'guld', count: 3, including: [] }],
      evidence: { consecutiveWeeksAboveFloorWithoutTopUp: 2, eveningsTurnedByIncidents: 5 } },
    { id: 'expert', medals: [
        { level: 'platina', count: 2, including: [] },
        { level: 'guld', count: 1, including: ['kalastorget'] }
      ],
      evidence: { weeksWithAllThreeCapitalsRising: 1 } }
  ] as readonly {
    id: MaturityStep;
    medals: readonly MedalRequirement[];
    evidence?: Record<string, number | boolean>;
  }[]
} as const;

// ---------------------------------------------------------------------
// Ramar för version 1
// ---------------------------------------------------------------------

export const INTRODUCTION = {
  section: 'Ramar för version 1 > Introduktionen',
  // "står i sin första verksamhet inom 20 minuter"
  minutesToFirstBusiness: 20,
  // "Första veckan har färre gäster". Talet är valt.
  firstWeekGuestFactor: 0.7,
  openQuestion: 'F5'
} as const;

// ORDER 275 — lagret är insatsen (Vision Owner 2026-09-28, provspel).
// Paketen och deras innehåll står i strategic/simulation/packages.ts.
// Valda tal (F48).
export const STOCK = {
  section: 'Servicen > Lagret',
  openQuestion: 'F48',
  // Varje gäst tar en dryck till rätten, och ett andra glas med den här
  // sannolikheten.
  secondDrinkChance: 0.5,
  // ORDER 291 (Vision Owner 2026-09-30: "Varna när spelaren köper mer än
  // dubbelt så mycket som behövs, både mat och dryck"). Behovet är en
  // varmrätt per väntad gäst och 1 + secondDrinkChance glas per gäst.
  overBuyFactor: 2,
  // ORDER 291 — baspaketet följer kvällens bokning: portioner per väntad
  // gäst (rätter och efterrätter), högst paketets storlek och minst en av
  // varje. Utan det gav baspaketet en lugn måndag mer än dubbelt behovet.
  baseCoversPerGuest: 1.3
} as const;

// ORDER 277 — morgonen är insatsen (Vision Owner 2026-09-28, andra
// provspelet): "Menyn och dryckeslistan (viner på glas och flaska, öl,
// alkoholfritt) och mängder måste sättas innan servicen kan starta."
// ORDER 296b — mise en place under kvällen. Förbrukningen per gäst
// (mepConsumption.ts) var kalibrerad för en lunch med omkring 15 gäster
// (ORDER 117); kvällen i v1 har fler, och servetterna, besticken och
// garnityret tog slut efter en tredjedel av gästerna (reports/order296b/
// nojdhet.json, diag-ready.json). Förbrukningen skalas nu med kvällens
// bokning, så att ett förberett kök räcker kvällen.
export const MEP_EVENING = {
  section: 'Servicen',
  calibratedGuests: 15
} as const;

// Servicen startar när minst så här många rätter och drycker finns i
// lager (speldesignen, att bekräfta: mängden är spelarens sak).
export const MORNING_STAKE = {
  section: 'Servicen > Lagret',
  openQuestion: 'F50',
  minDishesToOpen: 1,
  minDrinksToOpen: 1,
  // Kassan räknas ner (och upp) så här länge i gränssnittet, i ms, och
  // förändringar från så här många kronor visas bredvid beloppet.
  cashTickMs: 700,
  cashDeltaMinSek: 20,
  // ORDER 296 (punkt 6, "spelet får inte öppna utan råvaror utan att stoppa
  // och fråga"): räcker lagret till färre än den här andelen av de bokade
  // gästerna stannar spelet och frågar innan dörrarna öppnas.
  askBelowCoverShare: 0.5
} as const;

// ORDER 279 — frågorna och insatsen (Vision Owner 2026-09-28, andra
// provspelet). Speldesign > Servicen > Händelserna i servicen och
// > Insatsen. Valda tal (F52). Insatsen ersattes i ORDER 280 (BACK nedan).
// ORDER 286a — servicen som teater (Designs leverans 2, teaterns grund;
// Vision Owner 2026-09-29). Raketen börjar i rummet: figuren spelar sitt
// raketklipp först, och raketkortet öppnas efter det. Längderna är klippens
// vid normalt tempo (figureClips.ts; ett test kräver att de är lika). Gången
// mot köket spelas lika länge som frågan. Kameran glider in mot figuren till
// distanceM och tillbaka efter svaret. Tempot per anställd följer trycket
// (regissörens stress 0..1): lugnt under calmBelow, stressat från
// stressedFrom.
export const THEATRE = {
  section: 'Servicen > Servicen som teater',
  rocketIntroSeconds: { cutHand: 3.4, smellWine: 4, askPointMenu: 4, walkToKitchen: 4 } as Record<'cutHand' | 'smellWine' | 'askPointMenu' | 'walkToKitchen', number>,
  // ORDER 293 — händelserna som teater (Designs handelserManus.js, takterna
  // `card`): när manuset ställer varje fråga, i sekunder från raketens start.
  // Kortet väntar på uppbyggnaden (introt) och på scenen mellan stegen
  // (svarets visning), så att frågan kommer när scenen har kommit dit.
  eventAskSeconds: {
    'vb32-fodelsedagen': [9.5, 16, 32.5],
    'vb33-vasen': [7, 15, 31],
    'vb34-vinglar': [7, 14.5, 26],
    'vb35-tillsynen-a': [14.5, 22, 38.5],
    'vb35-tillsynen-b': [14.5, 22, 38.5],
    'vb35-tillsynen-c': [14.5, 22, 38.5],
    'vb35-tillsynen-d': [14.5, 22, 38.5],
    'vb36-passet': [7.2, 14.5, 27.5]
  } as Record<string, readonly number[]>,
  // ORDER 319a.4 (Anders 2026-10-07) — förvarningen före foodtruckens kort, i verkliga sekunder:
  // gästen vid luckan spelar askPointMenu (samma längd som klippet), leveransbilen hinner stanna.
  cueSeconds: { guestAtHatch: 4, delivery: 6, rainStarts: 4, wasps: 5, cardReader: 4, stockLow: 4, dog: 5, rivalSign: 5 } as Record<'guestAtHatch' | 'delivery' | 'rainStarts' | 'wasps' | 'cardReader' | 'stockLow' | 'dog' | 'rivalSign', number>,
  // Gästen som pekar har hunnit gå fram i bild: gästerna börjar minst 40 m bort fågelvägen
  // (scene/village/truckGuestFlow.ts TRUCK_GUESTS.minSpawnM), längs gångnätet upp till omkring 70 m,
  // och går 1,4 m/s, alltså inom 50 s i normal fart (reports/order319a/gaster.json cueSettledShare).
  cueGuestSettledSeconds: 50,
  // ORDER 319c — en gäst som äter vid vagnen pekar bara när hen står vid sin plats och inte går därifrån under
  // förvarningen: mellan [0] och [1] spelsekunder in i måltiden (TRUCK_SEATING.eatSimSeconds 18; vägen till den
  // bortersta platsen är omkring 6 m, 4 s; förvarningen 4 s).
  cueEaterWindowSimSeconds: [6, 12] as readonly [number, number],
  camera: { distanceM: 12, glideInSeconds: 1.2, glideOutSeconds: 1.0 },
  /** Bildtexten står så högt över figurens fötter (ovanför huvudet). */
  captionHeightM: 2.1,
  /** Gästen som går mot köket hinner så stor del av vägen till passet under introt. */
  kitchenWalkShare: 0.6,
  tempo: { calmBelow: 0.34, stressedFrom: 0.67 },
  // ORDER 290 — linjen från ringen till uppgiften (ringens mått och färger
  // står i Designs scene/staffRing.ts): streck och mellanrum i meter.
  staffLine: { dashM: 0.18, opacity: 0.55 }
} as const;

export const MENU_ROCKETS = {
  section: 'Servicen > Händelserna i servicen',
  openQuestion: 'F52',
  // "Raketer där gäster frågar om kvällens rätter och drycker, utifrån
  // menyn och dryckeslistan." När en sådan raket kan komma väljs den med
  // den här sannolikheten framför bankens övriga. Menyraketerna är lugnare
  // än bankens övriga (inga gäster som går eller kommer); med 0,5 gav
  // ingen upp i kön en fredag i vecka 2 (order267Pressure), med 0,35 två.
  share: 0.35,
  // "Rätt svar ger högre dricks": varje klarat steg höjer dricksen hos
  // bordets gäster med så här stor andel av notan, och en hel raket med
  // så här mycket till. Gäller alla raketer.
  // ORDER 303b (Anders 2026-10-05: "sänk belöningen för rätt svar") —
  // hälften av förut (0,03 och 0,04; reports/order303b/kalib/V3).
  tipBonusPerClearedStep: 0.015,
  tipBonusOnRocketCleared: 0.02
} as const;

// ORDER 280 — Back your knowledge (Vision Owner 2026-09-29, Designs B1):
// spelaren startar själv en raket, högst så här många per kväll.
// ORDER 305b (Anders 2026-10-05) — säkerheten (Gissar / Tror det / Vet det)
// med sin skala och stegens multiplikator är borttagen: kvitt eller dubbelt
// (DOUBLE_OR_NOTHING) ersätter den i både de egna och de planerade
// raketerna. Valet att gå vidare är säkerheten.
export const BACK = {
  section: 'Servicen > Insatsen',
  openQuestion: 'F53',
  maxPerEvening: 3
} as const;

// ORDER 305 — kvitt eller dubbelt (förslag för beslut, Designs tillägg till
// D5; beslutat 2026-10-05, ORDER 305b). Efter ett rätt steg som inte är det sista
// väljer spelaren: stanna och ta potten, eller satsa den på nästa steg.
// Potten är raketens krediter för bästa svar (med potHoldsCash också bordets
// merbeställning i kronor). Ett rätt steg efter att spelaren gått vidare ger
// potten gånger growth plus stegets egen vinst; ett fel tar hela potten. Den
// som stannar behåller potten, och händelsen slutar där (med
// stopTakesStaffOutcome tar personalen resten med sitt utfall för stegen som
// återstod). Ryktet, gästerna som kommer in, dricksen och stämningen följer
// varje svar som förut: de är rummets reaktion och går inte att ta tillbaka.
// Valet har choiceSeconds verkliga sekunder; när tiden går ut stannar
// spelaren. Förvalen är förslag B (reports/order305: A gav de bästa spelarna
// 133 000–147 000 kr, och den som stannade stängde krogen).
export const DOUBLE_OR_NOTHING = {
  section: 'Servicen > Händelserna i servicen',
  // ORDER 305b (Anders 2026-10-05): förslag B påslaget.
  enabled: true,
  growth: 2,
  potHoldsCash: false,
  // Den som stannar: personalen tar resten med sitt utfall för stegen som
  // återstod (true), eller händelsen slutar där utan mer följd (false).
  // ORDER 306b A2 — personalen gör resten med sin kompetens
  // (SITUATIONS.staffSuccessTrained / Untrained): lyckas de gäller klarad gånger
  // SITUATIONS.staffSuccessShare, annars personalens utfall.
  stopTakesStaffOutcome: true,
  // ORDER 306b A2 — potten efter ett rätt steg: growth × potten + potStep (1 → 3 → 7). Stegets
  // tillskott bokförs på stegets axel (1 episteme, +2 phronesis, +4 techne). Ett ok-svar lämnar
  // potten, ett fel nollar den, och halvt grepp i steg 3 ger potten gånger CONSEQUENCES.halfGrip.
  potStep: 1,
  choiceSeconds: 8,
  // ORDER 305b (Anders 2026-10-05): en raket där spelaren stannar efter
  // steg 2 räknas som klarad i stjärnans andel; efter steg 1 räknas den inte.
  stopCountsAsClearedFrom: 2
};

// ORDER 278 — servicen syns (Vision Owner 2026-09-28, andra provspelet).
// Speldesign > Servicen > Händelseströmmen och > Lagret. Valda tal (F51).
export const SERVICE_STREAM = {
  section: 'Servicen > Händelseströmmen',
  openQuestion: 'F51',
  // Dricksen: andel av notan efter gästens nöjdhet när hen betalar.
  // Nöjdheten på 0–1; under lägsta gränsen ingen dricks.
  tipBands: [
    { minSatisfaction: 0.8, share: 0.12 },
    { minSatisfaction: 0.6, share: 0.06 },
    { minSatisfaction: 0.45, share: 0.02 }
  ] as readonly { minSatisfaction: number; share: number }[],
  // Gästen som ville ha en rätt som tagit slut och fick en annan: så här
  // mycket sjunker nöjdheten (0–1).
  soldOutSatisfaction: -0.15,
  // Slumpens händelser: mellan så här många per kväll, utspridda över
  // tiden med öppna dörrar.
  chanceMin: 2,
  chanceMax: 6,
  // Kvällens intäkt per service förs i tusental kronor (serviceRevenueToday).
  sekPerKsek: 1000,
  // Händelsernas vikt (hur ofta var och en kommer) och verkan.
  chance: {
    glassBroken: { weight: 3, glasses: 1 },
    regularRound: { weight: 2, glasses: 3 },
    birthday: { weight: 1, bottles: 1 },
    walkIns: { weight: 2, guests: 2 },
    neighbour: { weight: 1, satisfaction: -0.04 },
    goodWord: { weight: 1, satisfaction: 0.05 }
  }
} as const;

// ORDER 278 — svinnet kostar (Vision Owner 2026-09-28, andra
// provspelet): "Svinn räknas efter kvällen, en del kan användas nästa
// dag, resten hämtas av sopbilen mot en miljöavgift som växer med
// råvarans pris och mängd." Valda tal (F51).
export const WASTE = {
  section: 'Servicen > Lagret',
  openQuestion: 'F51',
  // Andel av den osålda maten som går att använda nästa dag, per råvara.
  // Det som inte står här blir svinn helt (färsk fisk, örter, sallad).
  carryShare: { 'root-veg': 0.75, lentils: 1, flour: 1, eggs: 0.75, dairy: 0.5, chicken: 0.5, pork: 0.5, lamb: 0.5, game: 0.5, mushrooms: 0.5, berries: 0.5 } as Record<string, number>,
  // ORDER 280 (Designs leverans kassan och kvällen, S1, Vision Owner
  // 2026-09-29): sopbilen tar betalt per kilo plus en hämtningsavgift, och
  // kilona räknas i fyra fraktioner. Talen är Designs (economy.ts WASTE).
  feePerKg: 2.9,
  pickupFeeSek: 420,
  // Osåld mat: kilo per ingrediensenhet, efter enhet (en portion, en nypa
  // örter, ett ägg).
  kgPerUnit: { portion: 0.22, pinch: 0.005, egg: 0.06 } as Record<string, number>,
  // Tallrikssvinn per serverad rätt, och minst så här mycket en kväll.
  plateKgPerServed: 0.06,
  plateKgMin: 3,
  // Glas: tomma flaskor (vin och alkoholfritt i flaska).
  kgPerBottle: 0.55,
  // Kartong och papper från morgonens leveranser, när något köpts.
  cardboardKg: 11,
  // Rådet efter kvällen: minst så här många osålda portioner, avrundat
  // nedåt till ett parti.
  adviceMinPortions: 3,
  // ORDER 318 (Anders 2026-10-07, provspelet: "färsk mat blir svinn efter sin
  // hållbarhet. Oöppnade flaskor blir aldrig svinn, bara öppnade flaskor
  // efter ett par dagar.") — hållbarheten i kvällar, inköpskvällen
  // medräknad: en portion köpt måndag med 2 kvällar säljs måndag och
  // tisdag och blir svinn efter tisdagens service. En rätt håller som sin
  // huvudråvara (den som kostar mest i rätten), om den inte står i
  // dishShelfEvenings. Fisk, kyckling, fläsk, råa rotfrukter (7) och
  // kantareller beslutade av Anders 2026-10-07 (F66); övriga råvaror valda.
  shelfEvenings: {
    'lake-fish': 1, char: 1, 'leaf-veg': 1, herbs: 1,
    chicken: 2, mushrooms: 2,
    pork: 3, lamb: 3, game: 3, dairy: 3, berries: 3,
    'root-veg': 7, brie: 5, munster: 5,
    eggs: 7, jamon: 7, vasterbotten: 14,
    lentils: 30, flour: 30
  } as Record<string, number>,
  // ORDER 318b (Anders 2026-10-07, beslut om F66): rätterna har sin egen
  // hållbarhet, som går före huvudråvarans. Soppan och de tillagade
  // rotfrukterna fick 2–3 kvällar: soppan 3, de rostade rotfrukterna med
  // linser 2 (valt inom ramen).
  dishShelfEvenings: {
    'fish-plate': 1, 'chicken-plate': 2, 'pork-plate': 3,
    'root-soup': 3, 'lentil-plate': 2,
    'dairy-dessert': 2, 'lingon-sorbet': 14, 'chanterelle-toast': 2
  } as Record<string, number>,
  // Det som inte står i listan håller bara inköpskvällen.
  shelfEveningsDefault: 1,
  // En öppnad flaska (vin, alkoholfritt) säljs öppningskvällen och två
  // kvällar till; sedan blir glasen som är kvar i den svinn.
  openBottleEvenings: 3
} as const;

// ORDER 280 — morgonens inköp i partier (Designs leverans kassan och
// kvällen, M1, Vision Owner 2026-09-29): ett klick köper ett parti. Rätter
// i portioner, vin och alkoholfritt i flaskor (fem glas), öl i flaskor
// (ett glas). En hel flaska kostar gästen glasen gånger bottleDiscount.
export const ITEM_BATCH = {
  section: 'Servicen > Lagret',
  openQuestion: 'F53',
  dish: 5,
  bottle: 2,
  beer: 6,
  bottleDiscount: 0.9,
  // Lagret under servicen (Designs L1): Snart slut vid högst så stor andel
  // av kvällens start eller högst så många portioner, och i baren vid högst
  // en flaska kvar (glas).
  lowShare: 0.2,
  lowMinPortions: 3,
  lowGlasses: 5,
  // ORDER 360J §3 (Anders 2026-12-08) — storpack och småpack.
  // Storpaket av rätter: större mängd per inköp till rabatterat pris per portion.
  // "Räcker för flera dagar; tar det slut måste spelaren komplettera med småpack."
  dishLargeMultiplier: 4,       // 4 × dish = 20 portioner i ett storpack.
  dishLargeDiscount: 0.85       // 15 % rabatt per portion i storpack.
} as const;

// ORDER 360R (Anders 2026-12-09) — foodtruckens lager: storpack/småpack vid luckan,
// två kvällars hållbarhet och svinnet vid stängning. Siffrorna styr sim/truckInventory.ts.
//
// ORDER 389F kalibreringsbeslut 4 §1b (Anders 2026-12-16) — lagret delas upp i
// korv, bröd och tillbehör med egen hållbarhet (bröd 1 kväll, korv 3, tillbehör 7).
// En portion = 1 korv + 1 bröd + andel tillbehör. Startvärdet `shelfEvenings`
// nedan är bakåtkompatibelt tak för single-item-lot (används av gamla tester som
// inte har brytit upp lagret än); de nya `shelfEveningsByItem` gäller från 389G.
export const TRUCK_INVENTORY = {
  section: 'Verksamhetsklasserna',
  openQuestion: 'F53',
  shelfEvenings: 2,
  shelfEveningsByItem: { korv: 3, bread: 1, extras: 7 } as Record<string, number>,
  // Varje portion kräver en korv och ett bröd, plus en andel tillbehör. Tillbehör
  // (senap, ketchup) räcker till ett antal portioner.
  extrasPerPortion: 1 / 20,
  // ORDER 390 kalibreringsbeslut 5 §1 (Anders 2026-12-16) — bröd som säljs
  // kvällen efter inköpet (`lot.boughtOn < day`) ger lägre nöjdhet. Startvärde
  // 0,85 (kalibrera inom 0,7-0,9). Korv och tillbehör påverkas inte. Bokslutet
  // visar "N portioner med gårdagens bröd".
  staleBreadSatisfaction: 0.85
} as const;

// ORDER 389 1b + ORDER 390 D16 §9 (Anders 2026-12-17) — paket PER VARA så
// att bröd (shelf 1), korv (shelf 3) och tillbehör (shelf 7) kan köpas var
// för sig. D16 bild 03 visar *+ Storpack* och *+ Småpack* vid varje hylla.
// Startvärden från D16 flagga 9 (exempel), kalibreras i harnessen.
// Tillbehör räknas i portions-ekvivalenter här (60/20 portioner-värt) för
// att matcha hur summary och FIFO räknar "andel per portion".
export const TRUCK_ITEM_PACKS = {
  section: 'Verksamhetsklasserna',
  korv: { large: 40, small: 10 },
  // Beslut 2026-12-17 (ORDER 393): mindre brödförpackning. Bröd är färskvara
  // (shelf 1), så små justeringar behövs oftare. Genomfört i ORDER 395 Del 1.
  bread: { large: 40, small: 5 },
  extras: { large: 60, small: 20 }
} as const;

// ORDER 389F kalibreringsbeslut 4 §1b (Anders 2026-12-16) — miljöavgiften för
// foodtruckens svinn. Avgiften dras från kvällens kassa när något slängs, på
// egen rad i bokslutet (Miljöavgift för svinn). Köksprocenten är (varukostnad
// + svinn + miljöavgift) / intäkt — riktvärde 0,35. Ekologiska poängens regel
// flyttad till ECOLOGICAL (ORDER 392 del 1, Anders 2026-12-17).
export const TRUCK_WASTE = {
  section: 'Verksamhetsklasserna',
  feeShareOfGoods: 0.5,
  pickupFeeSek: 100,
  kitchenPercentTarget: 0.35
} as const;

// ORDER 403 Del 1 (Anders 2026-12-20) — verksamhetens värde räknas efter
// servicen, utifrån prestationen (rörelseresultat, rykte, TG, stabilitet).
// Ersätter 384D-formeln (kassa + 7-dagars snitt × multiplikator). Konstanter
// här med kommentaren "// Beslut 2026-12-20 (ORDER 403), baslinje, kalibreras".
export const BUSINESS_VALUE = {
  section: 'Verksamhetens värde',
  // Multipeln uttrycks i veckor — "hur många veckors vinst en köpare betalar för".
  multipleBaseWeeks: 4, // Beslut 2026-12-20 (ORDER 403), baslinje, kalibreras
  reputationWeightWeeks: 4, // Beslut 2026-12-20 (ORDER 403), baslinje, kalibreras
  tgWeightWeeks: 10, // Beslut 2026-12-20 (ORDER 403), baslinje, kalibreras
  stabilityWeightWeeks: 2, // Beslut 2026-12-20 (ORDER 403), baslinje, kalibreras
  multipleFloorWeeks: 2, // Beslut 2026-12-20 (ORDER 403), baslinje, kalibreras
  multipleCapWeeks: 12, // Beslut 2026-12-20 (ORDER 403), baslinje, kalibreras
  historyWeeks: 4 // Beslut 2026-12-20 (ORDER 403), baslinje, kalibreras
} as const;

// ORDER 392 del 1 (Anders 2026-12-17) — ekologiska poäng följer svinnandelen.
// Ersätter TRUCK_WASTE.ecologicalDropPer5Portions och
// TRUCK_WASTE.ecologicalLiftPerCleanEvening. Målsvinnandel ≤ 5 % → 1,0,
// ≥ 25 % → 0,0, linjärt däremellan. Efter varje servicekväll flyttar poängen
// approachRate (20 %) av avståndet mot målnivån. Räddat kort datum ger
// shortDateRescueBonus efter rörelsen. Start 0,5, vilodagar räknas inte.
// Fönster: glidande snitt av svinnandelen över de senaste N service­kvällarna.
export const ECOLOGICAL = {
  section: 'Verksamhetsklasserna',
  // Beslut 2026-12-17.
  wasteShareWindowEvenings: 6,
  // Beslut 2026-12-17, baslinje, kalibreras.
  wasteShareBest: 0.05,
  // Beslut 2026-12-18 (ORDER 397): samma gräns som sjöns kapital (388C).
  // Var 0,25 — för slapp när svinnandelen räknas rätt (ORDER 396 Del 1).
  wasteShareWorst: 0.15,
  // Beslut 2026-12-17.
  approachRate: 0.2,
  // ORDER 390, behålls (tidigare SHORT_DATE.rescuedEcoPerPortion, samma värde).
  shortDateRescueBonus: 0.02,
  // Beslut 2026-12-17.
  start: 0.5
} as const;

// ORDER 390C (Anders 2026-12-16) — erbjudandet med kort datum. Leverantören
// erbjuder ibland på morgonen ett parti med rabatt som bara håller 1 kväll.
// Såld mat ger ekologiska poäng för räddad mat; osåld blir svinn som annat.
export const SHORT_DATE = {
  section: 'Verksamhetsklasserna',
  // ORDER 390 k5 §2 (Anders 2026-12-16) — sannolikheten styrs av leverantörens
  // överskott: oftare måndag-tisdag (helgens överblivna), efter regn och på
  // svaga kvällar. Tabell per veckodag × väder-kategori.
  // offerChance[weekday][precipitation] returnerar sannolikheten.
  offerChance: {
    mon: { clear: 0.55, overcast: 0.5, drizzle: 0.65, rain: 0.7, snow: 0.6 },
    tue: { clear: 0.45, overcast: 0.4, drizzle: 0.55, rain: 0.6, snow: 0.5 },
    wed: { clear: 0.25, overcast: 0.22, drizzle: 0.35, rain: 0.4, snow: 0.3 },
    thu: { clear: 0.20, overcast: 0.18, drizzle: 0.30, rain: 0.35, snow: 0.25 },
    fri: { clear: 0.15, overcast: 0.15, drizzle: 0.25, rain: 0.30, snow: 0.20 },
    sat: { clear: 0.10, overcast: 0.10, drizzle: 0.20, rain: 0.25, snow: 0.15 },
    sun: { clear: 0.20, overcast: 0.22, drizzle: 0.30, rain: 0.35, snow: 0.25 }
  } as Record<string, Record<string, number>>,
  // Fallback om väder saknas (används vid stängd kväll i utvärderingar).
  offerChanceDefault: 0.3,
  // Rabatten mot ordinarie pris (0,4 = 40 % av).
  discount: 0.4,
  // ORDER 392 del 1 (Anders 2026-12-17) — per-portion-värdet BORTTAGET.
  // Räddat kort datum ger nu en fast bonus PER SÅLT PARTI (inte per portion),
  // via ECOLOGICAL.shortDateRescueBonus. Fältet behålls för bakåtkomp.
  rescuedEcoPerPortion: 0.02,
  // Mängden i erbjudandet: 20 (ordinarie storpack) eller 40 (dubbelt) per
  // ORDER 390 k5 §2. Tidigare 5/20 — justerat för att leverantörens överskott
  // ska vara meningsfullt att avstå/köpa.
  packPortions20: 20,
  packPortions40: 40,
  // Andel av erbjudandena som gäller det stora paketet (40 portioner).
  largePackShare: 0.3
} as const;

// ORDER 390D (Anders 2026-12-17) — händelsen "Strömavbrott i kylen".
// Gränsen för när korv som stått i strömavbrutet kyl är säker att sälja i
// kväll. FLAGGAD: värde och källa bestäms av Anders. Händelsen får inte slå
// på förrän maxTempC och maxMinutes har satta värden. Säljer spelaren ändå,
// och korven låg över gränsen, kommer en gästklagan i bokslutet och en
// notis i Grythyttans Dagblad efteråt; ryktet sjunker.
export const FRIDGE_OUTAGE = {
  section: 'Verksamhetsklasserna',
  // FLAGGAD: värde och källa bestäms av Anders.
  maxTempC: null as number | null,
  // FLAGGAD: värde och källa bestäms av Anders.
  maxMinutes: null as number | null,
  // FLAGGAD: värde och källa bestäms av Anders (ryktesdropp vid gästklagan
  // för såld korv över gränsen).
  reputationDrop: null as number | null
} as const;

// ORDER 390D (Anders 2026-12-17) — händelsen "Mögel på ett brödparti".
// Nöjdheten hos en gäst som får mögligt bröd (gästen hittar möglet).
export const MOLD = {
  section: 'Verksamhetsklasserna',
  // Multiplicerar gästens nöjdhet när gästen hittar mögel på brödet.
  guestSatisfaction: 0.3
} as const;

// ORDER 391B (Anders 2026-12-16) — marknadsföringskampanjer. Fyra kanaler
// som når olika gästgrupper, med avtagande effekt per belopp och förväntan
// som höjer missnöjet när servicen brister. Spelet varnar inte: korten visar
// bara kostnaden, följderna syns efteråt i bokslutet och historiken.
export const CAMPAIGNS = {
  section: 'Verksamhetsklasserna > Satsningar',
  // Avtagande-effekt-faktorn (CAMPAIGNS.expectationK): gäster som kommit via
  // en annons är mer besvikna om servicen brister (missnöjet × 1,3).
  expectationK: 1.3,
  // Startvärden per kanal (channel: { targets, verkansKvällar, costSek, scale, maxLyft }):
  // - targets: vilken gästgrupp kanalen når
  // - verkansKvällar: hur många kvällar effekten håller
  // - costSek: startkostnad
  // - scale: avtagande-skala (effekt = maxLyft × (1 − e^(−belopp/scale)))
  // - maxLyft: max andel extra gäster som kanalen kan dra
  channels: {
    // Beslut 2026-12-18 (ORDER 397), baslinje, kalibreras — reaches: vilka
    // gästtyper kanalen når. Lyftet multipliceras på spelarens vikt för de
    // typerna i bestVenueForGuestType, inte på byns marknad.
    posters: { targets: ['student', 'middle', 'high'] as const, reaches: ['student', 'middle', 'high'] as const, verkansKvallar: 4, costSek: 200, scale: 400, maxLyft: 0.25, deliveryDaysAfter: 0 },
    shortVideo: { targets: ['student'] as const, reaches: ['student'] as const, verkansKvallar: 2, costSek: 300, scale: 400, maxLyft: 0.55, deliveryDaysAfter: 0 },
    imageFeed: { targets: ['middle'] as const, reaches: ['middle'] as const, verkansKvallar: 3, costSek: 400, scale: 600, maxLyft: 0.36, deliveryDaysAfter: 0 },
    dagbladet: { targets: ['high'] as const, reaches: ['high'] as const, verkansKvallar: 4, costSek: 900, scale: 1200, maxLyft: 0.54, deliveryDaysAfter: 1 }
  },
  // Beslut 2026-12-18 (ORDER 397), baslinje, kalibreras — en liten del av
  // kampanjens lyft (20 %) höjer fortfarande byns totala efterfrågan. Resten
  // (80 %) flyttar spelarens vikt i bestVenueForGuestType.
  marketShareOfLift: 0.2
} as const;

// ORDER 391A (Anders 2026-12-16) — spelarens satsningar (aktiviteter).
// Samlas i D14b-panelen Satsningar. Nyhetsvärdet avgör hur effektiv samma
// aktivitet är över flera kvällar: upprepning ger `noveltyDecay` av förra
// gången, återhämtar sig efter en vecka.
export const EVENTS_PLAYER = {
  section: 'Verksamhetsklasserna > Satsningar',
  // Nyhetsvärdet: samma aktivitet flera kvällar i rad drar 70 % av förra gången.
  noveltyDecay: 0.7,
  // Återhämtning: full effekt efter N kvällar utan aktiviteten.
  noveltyRecoveryEvenings: 7,
  // ORDER 391C (Anders 2026-12-16) — kostnaderna för de medelstora
  // satsningarna vid vagnen. Baslinje, kalibreras i harnessen.
  themeEveningSek: 1200,
  studentEveningSek: 400,
  producerCollabSek: 800,
  truckMusicSek: 600,
  popupKalastorgetSek: 1500
} as const;

// ORDER 391D (Anders 2026-12-16) — gästspel (gästkock, stjärnkock). Bokas i
// förväg mot ett arvode; drar fler gäster i gruppen hög; gör de inflytelserika
// gästerna vanligare (A3). Utfallet slår åt båda håll.
export const GUEST_CHEF = {
  section: 'Verksamhetsklasserna > Satsningar',
  // Campus/Måltidens hus-kock vid foodtrucken: 3 kvällar förväg, 3 000 kr.
  campusFeeSek: 3000,
  // Stjärnkock vid vinbaren: 15 000 kr, kräver rykte + silver Metodköket.
  starFeeSek: 15000,
  // Bokningstid: tidigast om N kvällar.
  bookLeadEvenings: 3,
  // Inflytelserika gäster blir N gånger vanligare under gästspelskvällen.
  influentialBoost: 3,
  // Avbokning fram till N kvällar före kvällen, mot halva arvodet.
  cancelUntilEveningsBefore: 2,
  cancelFeeShare: 0.5,
  // Föreslagen rykteströskel för stjärnkocken (justeras efter harness).
  starReputationThreshold: 0.75,
  // Beslut 2026-12-17 (ORDER 393), baslinje, kalibreras. Kännedom:
  // gästspelets ökning beror på marknadsföring under N senaste dagarna.
  // Utan marknadsföring ger gästspelet liftWithoutMarketing × full ökning.
  // Med minst fullAwarenessSek över awarenessWindowDays → full ökning.
  // Linjärt däremellan.
  awarenessWindowDays: 3,
  liftWithoutMarketing: 0.3,
  fullAwarenessSek: 600,
  // Beslut 2026-12-17 (ORDER 393), baslinje, kalibreras. Gäster som kommer
  // för gästspelet förväntar sig mer. Går de utan mat eller blir missnöjda,
  // sjunker ryktet × expectationPenaltyFactor mer än för en vanlig gäst.
  expectationPenaltyFactor: 2
} as const;

// ORDER 277 — gästerna har kost och plånbok (Vision Owner 2026-09-28,
// andra provspelet): "Gästerna får kost (till exempel vegetarian, vegan,
// allergi) och plånbok. Saknas ett alternativ tappar man försäljning och
// rykte, och ett sällskap kan lämna." Valda tal (F50).
export const GUESTS = {
  section: 'Servicen > Gästerna',
  openQuestion: 'F50',
  // Andel av gästerna med varje kost; resten äter allt.
  dietShare: { vegetarian: 0.12, vegan: 0.05 },
  // Andel med en allergi (oberoende av kosten).
  allergyShare: { lactose: 0.08, gluten: 0.05 },
  // Andel som inte dricker alkohol.
  noAlcoholShare: 0.12,
  // Plånboken per sällskap: andel och vad en gäst högst betalar för rätt
  // och dryck, i kronor.
  walletShare: { tight: 0.3, normal: 0.5, generous: 0.2 },
  // ORDER 287a — miljardärens plånbok (gold) och smak: det dyraste.
  walletSek: { tight: 300, normal: 520, generous: 1100, gold: 8000 },
  // Så mycket av plånboken går högst till rätten; resten till drycken.
  dishShareOfWallet: 0.7,
  // Smaken för pris: vikten för en rätt är pris upphöjt till detta.
  // Den snåla väljer billigt, den generösa dyrt.
  priceTaste: { tight: -1, normal: 0, generous: 1, gold: 4 },
  // Ett generöst sällskap med minst två gäster beställer en flaska med
  // den här sannolikheten, när flaskan finns. Flaskan räcker till bordet.
  bottleChance: 0.6,
  minPartyForBottle: 2,
  // Saknas ett alternativ för gästen (kost, allergi, alkoholfritt eller
  // plånbok): ryktet sjunker så här mycket (skala 0–1), och sällskapet
  // går med den här sannolikheten.
  missingOptionReputation: 0.02,
  missingDrinkReputation: 0.01,
  partyLeavesChance: 0.5,
  // Nöjdheten hos gästen som bara fick en dryck (plånboken räckte inte).
  drinkOnlySatisfaction: -0.2
} as const;

// ORDER 287a — gästerna med kapital (speldesign > Servicen > Gästerna,
// Vision Owner 2026-09-29 och 2026-09-30). Varje gäst har en typ med eget
// ekonomiskt och socialt kapital. Typen ger plånboken (GUESTS.walletSek),
// hur länge gästen sitter och vad hen förväntar sig. Färgerna står i
// Designs WARM.guest. Talen är valda (F57) och prövade mot hyrans mål för
// den rimliga spelaren (RENT.reasonableResultShare, ORDER_287a_RAPPORT.md):
// med sittiden 1,4 och förväntan −0,08 föll andelen från 8,2 % till 3,7 %.
export const GUEST_TYPES = {
  section: 'Servicen > Gästerna',
  openQuestion: 'F57',
  // Plånboken per typ (nycklar i GUESTS.walletSek).
  // ORDER 307 — turisterna, gourmeterna och affärsfolket (konceptet och varukorgen).
  wallet: { student: 'tight', middle: 'normal', high: 'generous', social: 'normal', billionaire: 'gold', tourist: 'normal', gourmet: 'generous', business: 'generous' },
  // ORDER 291 (provspel av 4795192: "Gästtyperna betalar lika") — i klasserna
  // utan lagerpaket (food truck, ölkrogen) väljer gästen ur menyn utan
  // plånbok; notan gånger detta per plånbok. Med andelarna 0,2/0,55/0,25
  // blir snittet 1,05.
  legacyBillFactor: { tight: 0.8, normal: 1, generous: 1.35, gold: 3 },
  // Sittiden gånger detta: studenten tar platsen en lång stund.
  stayFactor: { student: 1.25, middle: 1, high: 1, social: 1, billionaire: 1, tourist: 1, gourmet: 1, business: 1 },
  // Nöjdheten vid ankomst plus detta: höginkomsttagaren förväntar sig mer.
  satisfactionOffset: { student: 0, middle: 0, high: -0.05, social: 0, billionaire: -0.05, tourist: 0, gourmet: -0.05, business: -0.05 },
  // Bokningsboken: andelen av kvällens väntade gäster per typ (studenter,
  // medelinkomst, höginkomst) efter rummet. Resten av klasserna läser
  // `default`. Andelen utan bokning står i walkInShare.
  share: {
    default: { student: 0.2, middle: 0.55, high: 0.25 },
    ölkrogen: { student: 0.4, middle: 0.45, high: 0.15 }
  } as Record<string, { student: number; middle: number; high: number }>,
  // ORDER 403 (Anders 2026-12-20) — tourist och resident ligger UTANFÖR share-
  // tabellen. Turister är gäster men har NULL-andel tills Anders ger värde
  // (D19 lämnade frågan öppen). Bybor materialiseras ALDRIG som gäster;
  // de genereras som walkers-only i villageWalkers.ts.
  touristShare: { default: null as number | null, ölkrogen: null as number | null } as Record<string, number | null>,
  residentShare: { default: null as number | null } as Record<string, number | null>,
  walkInShare: 0.15,
  // När typen brukar komma, i spelminuter efter att servicen börjat
  // (18.00). Före den tiden kommer inga bokade gäster av typen.
  arrivesAfterMinutes: { student: 0, middle: 30, high: 60, social: 90, billionaire: 120, tourist: 30, gourmet: 60, business: 60 },
  // ORDER 307 (ORDER 304 §4, Anders 2026-10-05) — betalningsviljan ovanpå
  // plånboken (notan gånger detta när gästen betalar; gourmeterna och
  // affärsfolket har den generösa plånboken), och förlåtelsen: ett fel svars
  // rykte inom kvällens koncept gånger detta, efter bordets gästtyp.
  payFactor: { student: 1, middle: 1, high: 1, social: 1, billionaire: 1, tourist: 1.1, gourmet: 1, business: 1 },
  forgiveness: { student: 0.6, middle: 1, high: 1, social: 1, billionaire: 1, tourist: 1, gourmet: 1.8, business: 1.4 }
} as const;

// ORDER 307 (ORDER 304, Anders 2026-10-05: förslaget godkänt i sin helhet) —
// konceptet ur varukorgen. Konceptet (enkel, bistro, soigné) räknas när
// dörrarna öppnar ur det som står på menyn i kväll: varornas nivå, vägd med
// värdet (portioner kvar × pris), och utrustningen i rummet som lyfter mot
// sin nivå (equipmentWeight per sak). Gränserna på skalan 0–2.
//   - Gästblandningen per koncept: byns tre grupper (studenter, medel och de
//     betalningsstarka), och vid vår dörr blir en del av medelgruppen turister
//     och de betalningsstarka gourmeter eller affärsfolk.
//   - Ryktet per koncept (state.reputationByTier) flyttas av varje svar i
//     kvällens koncept (felen gånger gästernas förlåtelse) och drar mot
//     krogens rykte varje dag. De betalningsstarka kommer fullt när konceptets
//     rykte är minst highFullAt; under det i proportion, och platsen går till
//     studenter och bybor.
//   - Bistro har dagens blandning, så att baspaketet (bistro) spelar som förut.
export const CONCEPT = {
  section: 'Verksamhetsklasserna',
  tierValue: { enkel: 0, bistro: 1, soigne: 2 },
  bistroFrom: 0.6,
  soigneFrom: 1.4,
  equipmentWeight: 0.15,
  share: {
    enkel: { student: 0.4, middle: 0.5, high: 0.1 },
    bistro: { student: 0.2, middle: 0.55, high: 0.25 },
    soigne: { student: 0.05, middle: 0.35, high: 0.6 }
  },
  // ORDER 307b (Anders 2026-10-05: "Låt turisterna komma till bistron") — 0,3.
  touristOfMiddle: { enkel: 0.1, bistro: 0.3, soigne: 0.3 },
  gourmetOfHigh: { enkel: 0.3, bistro: 0.5, soigne: 0.55 },
  // Per koncept: krogarnas rykte ligger omkring 0,3 för den som svarar väl
  // (reports/order303c); soigné kräver mest.
  // Bistro 0: med 0,2 kom färre krävande gäster till den som alltid svarar
  // fel, och den blev 1:a en kväll vecka 3. Konceptets rykte styr soigné.
  // ORDER 307b — soigné 1,0: de betalningsstarka kommer i proportion till
  // soigné-ryktet, så att den som svarar fel i soigné tappar dem.
  highFullAt: { enkel: 0, bistro: 0, soigne: 1 },
  // ORDER 307b (Anders 2026-10-05: "varje koncept ska gå att driva för den
  // som kan"; spakar: lägre personalkostnad och billigare varor i enkel,
  // högre pris och betalningsvilja i soigné). Personalens dagslön gånger
  // wageFactor efter kvällens koncept; varornas inköpspris gånger
  // goodsCostFactor efter varans nivå; notan gånger billFactor efter kvällens
  // koncept (reports/order307b/kalib).
  // Kalibrerat mot Anders mål (reports/order307b/kalib/B0–V11b, slutkörningen i efter/).
  // Soigné har dyrare råvaror och mer personal (fler händer vid borden) men
  // högre notor; notan skalar med intäkten och gynnar den som kan.
  // ORDER 311 (säsongens sista bokslut räknas) — kalibrerat igen (reports/order311/kalib/W1–Z2).
  // ORDER 311b (Anders 2026-10-06): bistrons personal tillbaka mot 1,0 (0,96), så att
  // den som har 0,85 rätt slutar på 90 000–100 000 kr (reports/order311b/kalib).
  // ORDER 314 — med situationernas takt (4–6 per kväll) tjänar bistron och
  // soigné mer: bistro 0,96 → 1,04 och soigné 1,4 → 2,1, så att bistro med
  // 0,85 och soigné med 0,85 åter ligger i sina mål (reports/order314/kalib/,
  // ORDER_314_RAPPORT.md).
  wageFactor: { enkel: 0.71, bistro: 1.04, soigne: 2.1 },
  goodsCostFactor: { enkel: 0.81, bistro: 1, soigne: 1.8 },
  // Soigné 1,68: soigné med 0,85 tjänar minst 10 % mer än den kloka i bistron.
  billFactor: { enkel: 0.94, bistro: 1.005, soigne: 1.68 },
  // Ett fel svars förlust i kassan gånger detta (304: hårdare följder av fel i högre klass).
  wrongFactor: { enkel: 0.75, bistro: 1, soigne: 1.5 },
  // ORDER 311 — rummets mindre beställningar efter fel svar (CONSEQUENCES.moodBillPerLift)
  // gånger detta efter kvällens koncept.
  // ORDER 314 — enkel 0,4 → 0,15: med situationernas takt stängde enkel med
  // 0,6 rätt nästan alla säsonger (målet 30–55 %, reports/order314/kalib/).
  moodDownFactor: { enkel: 0.15, bistro: 1, soigne: 1.25 },
  // ORDER 307b — 0,05 (förut 0,1): konceptets rykte minns längre.
  reputationDriftPerDay: 0.05
} as const;

// ORDER 307 (ORDER 304 §6) — krogens leverantörer. Grossisten är öppen från
// start; de andra öppnas med en medalj och krediter i butiken. Varorna är
// rätter och drycker i morgonens inköp (frågorna per vara väntar på ORDER 306).
// Cigarrerna står i vinhandlarens lista men säljs först med humidorn och
// dess händelse.
export const GOODS_SUPPLIERS = {
  section: 'Verksamhetsklasserna',
  fiskaren: { pavilion: 'metodkoket', medal: 'brons', credits: 20 },
  vinhandlaren: { pavilion: 'stensota', medal: 'silver', credits: 40 },
  ostaffinoren: { pavilion: 'kalastorget', medal: 'brons', credits: 30 },
  charkuteristen: { pavilion: 'metodkoket', medal: 'silver', credits: 40 }
} as const;

// ORDER 307 (ORDER 304 §6) — utrustningen köps för kassan när medaljen öppnat
// den, står i rummet och lyfter konceptet mot sin nivå. Avecvagnen öppnar avec
// (Anders 2026-10-05: "Avec kommer tillbaka som något man investerar i"):
// när raketen klaras stannar bordet för avec, avecShare av notan. Händelserna
// som utrustningen öppnar (flambering, ostvagnen …) kommer med frågorna i ORDER 306.
export const EQUIPMENT = {
  section: 'Verksamhetsklasserna',
  // ORDER 304 §6: "Krediterna köper tillgången, och kassan köper saken" —
  // credits öppnar (en gång), priceSek köper.
  // ORDER 307b — förmågan Vinkylen är borttagen; utrustningen ger dess verkan:
  // nöjdheten hos den som dricker vin (satisfaction).
  vinkyl: { tier: 'soigne', priceSek: 15000, pavilion: 'stensota', medal: 'brons', credits: 20, satisfaction: 0.04 },
  flamberingsvagn: { tier: 'soigne', priceSek: 12000, pavilion: 'metodkoket', medal: 'silver', credits: 40 },
  ostvagn: { tier: 'bistro', priceSek: 9000, pavilion: 'kalastorget', medal: 'silver', credits: 30 },
  avecvagn: { tier: 'bistro', priceSek: 8000, pavilion: 'stensota', medal: 'silver', credits: 30, avecShare: 0.2 },
  humidor: { tier: 'soigne', priceSek: 14000, pavilion: 'stensota', medal: 'guld', credits: 60 },
  // ORDER 332 C (Designs D13 STUGAN.awning.item) — markisen över kön vid foodtruckens vagn, Grillstugan. Bara i
  // foodtruckens butik (truck). Syns på vagnen när den är köpt; i regn står kön torrt under den (scene/truckRain.ts
  // RAIN_QUEUE, RAIN_QUEUE_BALANCE nedan). Pris: foodtrucken tjänar omkring 11 000 kr i veckan (FOODTRUCK.guestCapFactor)
  // och platsen kostar 1 500 kr i veckan; 4 500 kr är tre veckors platsavgift, under hälften av en veckas vinst och
  // billigare än vinbarens billigaste utrustning (avecvagnen, 8 000 kr). Regnet kommer ungefär var femte kväll
  // (TRUCK_WEATHER.weights.rain). Kravet: brons i Kalastorget, paviljongen för kön och gästernas tålamod
  // (knowledgeInService.ts queuePatienceSeconds), och 10 krediter (hälften av vinkylens 20). tier enkel: räknas inte i
  // varukorgens nivå (goods.ts basketLevel hoppar över vagnens utrustning).
  queueAwning: { tier: 'enkel', priceSek: 4500, pavilion: 'kalastorget', medal: 'brons', credits: 10, truck: true }
} as const;

// ORDER 290 — kvällens ekonomi (Vision Owner 2026-09-30, provspel):
// kvällskassan från noll, kvällens insats när dörrarna öppnas (råvaror,
// personal, DJ, satsningar, kompetens) och linjen för break-even; efter
// servicen täckningsbidrag, täckningsgrad och resultat som överförs till
// företagskontot, och prognosen i veckor. Valda tal (F58).
export const EVENING_ECONOMY = {
  section: 'Ekonomin > Hyran och lönerna',
  openQuestion: 'F58',
  // DJ som satsning: kostnaden, och fler gäster i kväll (marknadens tak
  // gånger 1 + djGuestShare). Lönar sig en fullsatt kväll, inte en lugn.
  djCostSek: 1500,
  // ORDER 296b — DJ:n drar inte längre fler gäster: en full kväll vänder dem
  // vid kön, och en lugn kväll betalade de DJ:n (reports/order296b/steg4.json).
  djGuestShare: 0,
  // ORDER 296b (Vision Owner 2026-10-02: "DJ och springare ska löna sig när
  // de används klokt … men inte när de används varje kväll"). DJ:n börjar
  // spela 21.00, och då beställer varje gäst som sitter ett glas till (den
  // sena rundan): det lönar sig när rummet är fullt, inte en lugn kväll.
  djFromMinute: 21 * 60,
  // Varje gäst tar den första drycken i listan som finns i lagret; vinet
  // för DJ-kvällen köps till på morgonen (tillägget med husets vin).
  djRoundDishIds: ['house-wine-glass', 'beer-pairing', 'fine-wine-glass', 'alcohol-free-glass'] as readonly string[],
  djRoundGlassesPerGuest: 1,
  // Musiken drar mest när den är något särskilt: de första DJ-kvällarna i
  // veckan ger hela rundan, därefter beställer den här andelen av gästerna.
  djFullRoundsPerWeek: 2,
  djLaterRoundShare: 0.4,
  djWinePackageId: 'vinbar-house-wine',
  // Springaren: personalens uppgifter vid borden (ta upp beställningen,
  // bära ut och duka av) tar den här andelen av tiden. Borden blir lediga
  // tidigare och kön kortare; det lönar sig vid stor bokning.
  runnerActivityId: 'runner-shift',
  runnerTableTaskTime: 0.6,
  // Springarens pris för en kväll: lönar sig vid stor bokning (torsdag–
  // lördag), inte en lugn kväll (reports/order296b/steg5.json).
  runnerCostSek: 1200,
  // Satsningar som räknas som kompetens i kvällens insats.
  competenceActivities: ['train-service', 'wine-tasting'] as readonly string[],
  // Kortet med kvällens insats står så här länge (verkliga sekunder).
  stakeCardSeconds: 9,
  // Prognosen räknas på så här många av de senaste kvällarna.
  forecastEvenings: 6
} as const;

// ORDER 290 — svarens följd i rummet (Vision Owner 2026-09-30): rätt svar
// ger fler gäster (INCIDENTS.guestsPerClearedStep) och högre nota vid
// bordet; fel svar ger lägre nota, missnöjda gäster och gäster som går.
// Valda tal (F58).
export const ANSWER_EFFECTS = {
  section: 'Servicen > Händelserna i servicen',
  openQuestion: 'F58',
  rightBillShare: 0.06,
  wrongBillShare: -0.06,
  wrongSatisfaction: -0.08,
  wrongGuestsLeave: 1,
  // Hur länge händelsen står över bordet i rummet (spelsekunder).
  reactionSimSeconds: 6,
  // ORDER 292 (Vision Owner 2026-10-01: "raketkortet visar vad som står på
  // spel i kronor och gäster") — en gäst som inte har beställt än räknas
  // med kvällens snittnota, och utan notor i kväll med det här beloppet.
  stakeDefaultBillSek: 350,
  // ORDER 292 (provspel av 316b4c3: "gästen beställer mer, beloppet flyger
  // till kvällskassan") — ett rätt svar: bordet beställer ett glas till av
  // den här drycken, ur lagret och till listans pris. Finns den inte i lagret
  // gäller rightBillShare av bordets nota.
  rightExtraDishId: 'house-wine-glass'
} as const;

// ORDER 303 D (Anders 2026-10-04, provspel: "Fel svar slutar nästan alltid
// med att gästen går utan att betala … borde få fler och mer varierade
// följder") — följden av ett svar efter hur allvarligt felet är. Graden läses
// ur raketens egen data: felets nöjdhetseffekt (fail.effects.satisfaction),
// eller grovt om felet skickar ut gäster (fail.room.leave) eller kostar
// ryktet (fail.effects.reputation ≤ graveReputationAtMost).
//   - lätt: mindre dricks;
//   - medel: bordet beställer mindre (ingen flaska till, ingen dessert), gästen
//     klagar och personalen lägger tid på att lugna (orken sjunker);
//   - grovt: gästen går utan att betala (som ORDER 292 gjorde vid varje fel).
// Rätt svar har skalan uppåt: mer dricks per klarat steg, en flaska till, och
// när raketen klaras med säkerheten "vet det" stannar bordet för avec.
// reputation är poäng på skalan 0–100 och går till morgonens recension.
// ORDER 303 C — samma kväll sprids ordet till gatan: varje fel svar sänker
// krogens dragningskraft för sällskapen som inte valt än (street), varje
// klarad raket höjer den; ordet klingar av under kvällen.
export const CONSEQUENCES = {
  section: 'Servicen > Händelserna i servicen',
  // ORDER 306b A2 — halvt grepp i steg 3: potten och klarads följder gånger den här andelen.
  halfGrip: 0.5,
  graveSatisfactionAtMost: -0.2,
  mediumSatisfactionAtMost: -0.1,
  graveReputationAtMost: -2,
  wrong: {
    mild: { tipShare: -0.1, billShare: 0, satisfaction: -0.04, reputation: -1.5, staffMorale: 0 },
    medium: { tipShare: -0.1, billShare: -0.5, satisfaction: -0.08, reputation: -3, staffMorale: -0.03 },
    // tableShareLeaving: andelen av bordet som går utan att betala (minst en gäst).
    grave: { tipShare: 0, billShare: 0, satisfaction: -0.08, reputation: -6, staffMorale: -0.05, tableShareLeaving: 1 }
  },
  right: {
    stepReputation: 0.3,
    clearedReputation: 1,
    // ORDER 303b — 0,2 före (reports/order303b/kalib/V3). ORDER 303c — 0.
    avecShare: 0
  },
  street: { perWrong: -0.08, perCleared: 0.04, min: -0.4, max: 0.2, decayPerGameMinute: 0.004 },
  // ORDER 303 B — notan följer kunskapens lyft i stämningen (MOOD_BALANCE:
  // gästens moodLift och rummets roomMoodLift, inom ±liftMax): notan gånger
  // 1 + moodBillPerLift × lyftet när lyftet är negativt, och
  // 1 + moodBillPerLiftUp × lyftet när det är positivt (uppåt mindre, så att
  // den skickliga spelarens kassa inte skenar; reports/order303/kalib).
  moodBillPerLift: 1.4,
  // ORDER 303b (Anders 2026-10-05) — uppsidan sänkt från 0,9: de bästa
  // spelarna slutar säsongen på 70 000–90 000 kr (reports/order303b/kalib/V1–V4).
  // ORDER 303c — 0: de hyresfria veckorna lyfter alla, och uppsidan tas bort
  // så att de bästa stannar inom 70 000–90 000 kr (reports/order303c/kalib/H3).
  moodBillPerLiftUp: 0,
  // ORDER 303 B — placeringen i byn räknas på kvällens nöjda gäster vid bord:
  // hos oss gästerna vars stämning var minst nöjd när de betalade
  // (MOOD_BALANCE.threshold.content); hos konkurrenterna gästerna gånger en
  // nöjd andel efter deras rykte (rivalContentBase + rivalContentPerReputation × ryktet).
  rivalContentBase: 0.4,
  rivalContentPerReputation: 0.6
} as const;

// ORDER 303 E (Anders 2026-10-04) — personalens ork och trivsel, och
// kunskapen i personalen (sim/staffCondition.ts).
//   - Orken (0–1) sjunker under kvällen (per spelminut med öppna dörrar) och
//     när en gäst klagar, och stiger med god dricks; natten ger vilan.
//   - Trivseln (0–1) följer dricksen, satsningarna på personalen (kurserna på
//     morgonen) och hur ofta de står i en händelse de inte har kunskap för;
//     den drar långsamt mot sitt vilovärde.
//   - Låg ork eller trivsel: personalen går saktare (uppgifternas tid gånger
//     1 + slowAtZero × bristen under slowBelow), och ett rätt svar ger mindre
//     (effekten gånger effectAtZero + (1 − effectAtZero) × min(ork, trivsel)).
//   - Kunskapsområdena: vin (raketernas spår sommellerie), mat (kök) och
//     service. Saknar personalen området tvekar de: ett fel svar blir ett
//     steg allvarligare (CONSEQUENCES).
export const STAFF_CONDITION = {
  section: 'Servicen > Personalen',
  stamina: { start: 1, drainPerGameMinute: 0.0008, complaint: -0.06, perTipSek: 0.0002, afterNight: 1 },
  wellbeing: { start: 0.75, restingValue: 0.75, driftPerDay: 0.1, perTipSekEvening: 0.00003, perTraining: 0.06, perHesitation: -0.03 },
  slowBelow: 0.5,
  slowAtZero: 0.6,
  // Tvekan gör ett lätt fel till medel; med hesitationToGrave också medel till grovt.
  hesitationToGrave: 0,
  effectAtZero: 0.4,
  skillsByRole: { värd: ['service'], servitör: ['service'], kock: ['mat'], lärling: [] } as Record<string, readonly string[]>,
  // Morgonens satsningar som lär personalen ett område och lyfter trivseln.
  trainingActivities: { 'train-service': 'service', 'wine-tasting': 'vin', 'guest-chef': 'mat' } as Record<string, string>,
  areaByTrack: { sommellerie: 'vin', kok: 'mat' } as Record<string, string>
} as const;

// ORDER 316 — fikat efter stängning (Anders 2026-10-07, BESLUT del 1): ett
// dilemma från en i personalen, högst ett per kväll, utlöst av något som hänt.
// Talen är förslaget i utkastet, godtagna som utgångspunkt för kalibreringen.
// En "poäng" trivsel är wellbeingPerPoint på skalan 0–1 (STAFF_CONDITION),
// en poäng lojalitet loyaltyPerPoint. Den som frågade påverkas dubbelt.
export const FIKA = {
  section: 'Servicen > Personalen',
  wellbeingPerPoint: 0.03,
  loyaltyPerPoint: 0.05,
  loyaltyStart: 0.6,
  // Väl grundat, delvis grundat, svagt grundat.
  wellbeing: { well: 2, partly: 1, weakly: -2 },
  loyalty: { well: 1, partly: 0, weakly: -1 },
  credits: { well: 3, partly: 1, weakly: 0 },
  // "Gå hem": hela laget −1 i trivsel.
  goHomeWellbeing: -1,
  // ORDER 329 B — vanligt fika: passar inget dilemma kvällen sitter laget ändå en stund. Hela laget +1 i trivsel.
  plainWellbeing: 1,
  // Samma dilemma tidigast efter två veckor (BESLUT del 1, fråga 2).
  repeatAfterDays: 14,
  // Utlösarna (sim/fika.ts triggerHolds). Orken och trivseln satta efter vad
  // spelet når vid stängning (reports/order316/utlosare.json): orken
  // 0,92–1,0 och trivseln 0,75–0,99 i vinbaren. Trivseln under vilovärdet
  // (STAFF_CONDITION.wellbeing.restingValue 0,75), så att ett vanligt lag inte räknas.
  tipsAtLeastSek: 600,
  lowWellbeingBelow: 0.7,
  lowStaminaBelow: 0.94,
  tiredTeamBelow: 0.95,
  // Ekonomin i dilemmana (content/fika/dilemmas.ts economy).
  economy: {
    discardGoodsSek: 900,
    discardSomeGoodsSek: 600,
    extraHandSek: 500,
    // ORDER 331 B — svaret som kostar för en extra hand ger den extra handen de
    // närmaste kvällarna med service ("de första kvällarna"): samma som
    // HIRE_PREP_HAND (day.prepHand), betald av fikats kostnad.
    extraHandEvenings: 2,
    // Tillsynen kommer oftare de närmaste kvällarna: andelen av kvällens
    // situationer som blir tillsynen när den kan komma.
    inspectionEvenings: 3,
    inspectionShare: 0.35,
    // Risken att den som frågade säger upp sig eller blir sjuk: lojaliteten
    // sjunker kraftigt (poäng utöver nivåns).
    quitRiskLoyalty: -3
  }
} as const;

// ORDER 287a — gästen med socialt kapital sprider ryktet (speldesign >
// Servicen > Gästerna: "drar fler gäster om de behandlas väl"). Nöjd när
// hen går: fler gäster de närmaste kvällarna (marknadens tak gånger
// 1 + buzzGood); missnöjd eller om hen ger upp: färre. Valda tal (F57).
export const SOCIAL_GUEST = {
  section: 'Servicen > Gästerna',
  openQuestion: 'F57',
  // Sannolikheten att en gäst med socialt kapital har bokat en servicedag.
  chancePerEvening: 0.5,
  goodFrom: 0.7,
  badBelow: 0.5,
  buzzGood: 0.15,
  buzzBad: -0.12,
  buzzEvenings: 3
} as const;

// ORDER 287a — miljardären i enkel form (Vision Owner 2026-09-30: "klädd
// i guld. Syns i söndagstidningen under Sett på stan, väljer ibland en
// krog, köper det dyraste och kan bjuda hela salen på champagne").
// Han är i byn fredag och lördag. Chansen att han väljer spelarens krog
// en av de kvällarna växer med ryktet. Champagnen hälls ur det dyraste
// vinet i lagret, ett glas per gäst i rummet. Valda tal (F57).
export const BILLIONAIRE = {
  section: 'Servicen > Gästerna',
  openQuestion: 'F57',
  inTown: ['fri', 'sat'] as readonly Weekday[],
  chooseBase: 0.1,
  chooseByReputation: 0.4,
  treatChance: 0.5,
  treatSatisfaction: 0.1
} as const;

export const SAVING = {
  section: 'Ramar för version 1 > Sparande',
  slots: 3,                    // "Tre sparplatser per spelare"
  // ORDER 263 — sparfilens formatversion. Höjs när sparfilens form
  // ändras; äldre filer visas då som "sparat i en äldre version" (F12),
  // utom de som står i migratableVersions och går att föra över.
  // ORDER 267 — version 2: vinbaren spelas i vinbarens rum. En fil i
  // version 1 laddas med rummet satt efter klassen (save.ts migrate).
  // ORDER 270 — version 3: händelserna i servicen ersätter action-knappen
  // och quizen. Filer i version 1 och 2 förs över (save.ts migrate).
  formatVersion: 3,
  migratableVersions: [1, 2]
} as const;

// ORDER 292 — rusningarna (Vision Owner 2026-10-01: "gäster i sällskap kommer
// i vågor (bilarna 19.30, bussen), en kö bildas vid dörren med tålamod som
// sjunker, och spelaren väljer vem som får bord först"). En våg tar sin andel
// av kvällens gäster (marknadens tak gånger rummets dragningskraft), och det
// jämna flödet minskas lika mycket. Måndag och tisdag är lugna (speldesign >
// Tiden), så vågorna kommer från onsdag. Klockslaget i minuter efter midnatt.
// Valda tal (F61).
// ORDER 293 — kön vid dörren (Designs vardagens koreografi, LEVERANSNOT §6:
// "tålamodet väljer klippet: queueCalm över ett gränsvärde, queueImpatient
// under det och queueLeaving när gästen går. Gränserna hör hemma i
// balance.ts."). Tålamodet är 0–1 (wineBarDirector.ts guestPatience). Talen är
// de som rummet använt sedan ORDER 286a (figureActs WAIT_THRESHOLDS). När
// värden pratar med ett sällskap i kön är det lugnt så här många sekunder.
export const QUEUE_MOOD = {
  section: 'Servicen',
  openQuestion: 'F65',
  impatientBelow: 0.55,
  leavingBelow: 0.2,
  hostCalmSeconds: 6
} as const;

// ORDER 296b — kön har ett tak (Designs Byn i kvällsljus: "Kön är högst sju
// sällskap; den som kommer när det är fullt väljer en annan krog"). Utan
// taket stod fredagens kö med bussens turister långt över rummets platser,
// och de som gav upp i kön sänkte ryktet för den rimliga spelaren
// (reports/order296b/nojdhet-efter-mep.json, diag-ready-efter.json).
export const QUEUE_CAP = {
  section: 'Servicen',
  maxParties: 7
} as const;

// ORDER 297 (Designs leverans Byn i kvällsljus, villageQueue.balance.ts): kön
// vid spelarens dörr i byn. Platserna är rummets köplatser (wineBarRoom.ts
// queueSpots, sju: dörrmattan och trottoaren), och kön är aldrig längre än
// platserna (QUEUE_CAP). Ett sällskap som kommer när kön är full väljer en
// annan krog i byn (scene/village/VillageLife.tsx). Leveransen lät Code sätta
// talen; de är desamma som servicens, så att byn och rummet är lika:
//   - seats: när ett sällskap ställer sig i kö, rummets platser (vinbaren 20);
//   - patienceSimSeconds: servicens tålamod (QUEUE; kunskapens tillägg läggs
//     på i knowledgeInService.ts queuePatienceSeconds);
//   - impatientBelow: när kön blir otålig (QUEUE_MOOD).
export const VILLAGE_QUEUE = {
  section: 'Servicen',
  openQuestion: 'F29',
  seats: BUSINESS_CLASSES.list.find((c) => c.id === 'vinbar')?.seats ?? 0,
  patienceSimSeconds: QUEUE.patienceSimSeconds,
  impatientBelow: QUEUE_MOOD.impatientBelow,
  maxParties: QUEUE_CAP.maxParties
} as const;

export const RUSH = {
  section: 'Servicen',
  openQuestion: 'F61',
  waves: [
    { id: 'cars', atMinute: 1170, share: 0.2, type: 'high', partySizes: [2, 4], weekdays: ['wed', 'thu', 'fri', 'sat'] },
    // ORDER 288 — bussen är byns: turisterna väljer krog efter rykte
    // (VILLAGE.bus, sim/village.ts busTonight) och kommer utöver poolen.
    // Andelen 0: det jämna flödet minskas inte.
    { id: 'bus', atMinute: 1215, share: 0, type: 'middle', partySizes: [3, 5], weekdays: ['fri', 'sat'], village: true }
  ] as ReadonlyArray<{ id: string; atMinute: number; share: number; type: 'student' | 'middle' | 'high'; partySizes: readonly [number, number]; weekdays: readonly Weekday[]; village?: boolean }>,
  // Sällskapen i en våg kommer inom så här många spelsekunder.
  spreadSimSeconds: 8,
  // Klasser med matsal och bokningsbok har rusningar (vinbaren).
  classes: ['vinbaren'] as readonly string[]
} as const;

// ORDER 292 — följder nästa dag (Vision Owner 2026-10-01: "Bokningsboken visar
// vad gårdagens svar gav, till exempel '3 bokningar tack vare gårdagens
// vin'"). En raket som klaras helt ger bokningar till nästa servicedag, en
// fälld raket kostar. Raderna i bokningsboken efter raketens spår. Valda tal (F61).
export const NEXT_DAY = {
  section: 'Servicen',
  openQuestion: 'F61',
  bookingsPerClearedRocket: 2,
  bookingsLostPerFailedRocket: 1
} as const;

// ORDER 330 H — leveransbilens fart: andel av turen per simsekund (förut inbyggt i reducer.ts, ORDER 042). Scenens tur
// efter morgonens inköp (DeliveryVan.tsx) kör i samma fart.
export const DELIVERY = { section: 'Byn', progressPerSecond: 0.08 } as const;

// ORDER 377 §2 (Anders 2026-12-09, D14d LEVERANSNOT) — Inspektionen i Metodköket.
// Spelaren letar hygien- och rutinfel i köket mot tid. En omgång har 8–10 fel (minst 2 kritiska)
// och tre lockbeten som alltid finns kvar. Poäng per fel efter allvar; avdrag per klickat lockbete.
// Klarad kräver: alla kritiska fel hittade, minst klaradMinScorePct % av möjlig poäng, och högst
// klaradMaxLures lockbete klickade. Klarad sänker inspektörens risk ett steg veckan.
// ORDER 412 Del 2 (Anders 2026-12-27) — snurrets fyra steg i jordgloben.
// Spänningen kommer bara från rörelse och tempo, ingen text säger åt spelaren
// vad den ska känna. Alla tider här så att de går att justera.
export const JORDGLOB_SPIN = {
  section: 'Paviljongerna',
  /** Steg 1: snurret. Full fart, länderna flimrar förbi ett i taget under
   *  den fasta topp-markören. */
  spinMs: 2200,
  /** Antal fulla varv under spinMs. */
  spinFullRotations: 5,
  /** Hur länge ett land under topp-markören lyser vid flimret. */
  flashMs: 80,
  /** Steg 2: inbromsningen. Gradvis stopp (3–4 s). De sista 2–3 länderna
   *  glider förbi så långsamt att man hinner tro att globen stannar. */
  decelMs: 3800,
  /** Antal varv under inbromsningen (allt långsammare). */
  decelRotations: 2,
  /** Steg 3: världsdelen. Globen stannar, landet lyser, kameran zoomar lugnt
   *  in på världsdelen. Hur länge zoomen tar. */
  continentZoomMs: 1500,
  /** Hur länge världsdelens namn visas innan steget vidare. */
  continentShowMs: 1800,
  /** Steg 4: landet. Kameran zoomar vidare. Hur länge zoom-animationen tar. */
  countryZoomMs: 2000,
  /** Fördröjning innan landets namn visas (namnet dyker upp när zoomen är klar). */
  countryNameDelayMs: 1200,
  /** Diskret tickande ljud på/av (spelaren kan slå av). */
  tickingEnabled: true,
  /** Ljudets starthastighet (ticks/sekund) under snurret; glesnar till 0 vid
   *  slutet av inbromsningen. */
  tickingStartHz: 12,
  tickingEndHz: 0.6
} as const;

export const INSPEKTION = {
  section: 'Paviljongerna',
  // Tiden i spelsekunder (klockan på skärmen räknar ned).
  timeSeconds: 90,
  // Poäng per allvarsgrad.
  pointsKritisk: 3,
  pointsAllvarlig: 2,
  pointsMindre: 1,
  // Avdrag per klickat lockbete.
  lurePenalty: 2,
  // Omgångens storlek per manifestets `omgang`-regel: 8–10 fel, minst 2 kritiska.
  roundMin: 8,
  roundMax: 10,
  roundMinKritiska: 2,
  // Klarad-tröskel: all kritiska hittade, ≥ 70 % av möjlig poäng, ≤ 1 lockbete klickat.
  klaradMinScorePct: 70,
  klaradMaxLures: 1,
  // Inspektörens risk sänks ett steg veckan efter klarad; 0,1 drag av basrisken
  // (VILLAGE_MEMORY.inspectorBaseRisk 0,1 — ett steg = en hel basrisk-sänkning).
  klaradInspectorRiskDrop: 0.1
} as const;
