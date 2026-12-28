// ORDER 409 Del 1 (Anders 2026-12-26) — datamodellen för övning + prov.
//
// Övning och prov är två olika spelformer:
//   - Övning sker per UNDERKATEGORI, i rundor om 5 uppgifter, ger evidens
//     men INGA krediter. Övning är alltid öppen.
//   - Prov BLANDAR underkategorierna. Godkänt = 6 av 8. Ger krediter +
//     medalj. Låses vid <6 rätt tills spelaren har klarat övningsrunda med
//     ≥4 av 5 i varje underkategori där hen svarade fel. Ett klarat prov
//     kan inte göras om.
//
// Underkategorierna för alla fem paviljonger läggs in, även om bara
// Stensöta och Gastronomiska teatern får innehåll i första omgången.
// Övriga visas som silhuetter.

import type { PavilionId } from '../../knowledge/pavilions';

/**
 * Spelformerna F1–F10 enligt D21 del 2.
 * - F1 Para ihop, F2 Sortera, F3 Lägg i ordning, F4 Jordgloben (sommelier),
 * - F5 Lägg på plats, F6 Det blinda glaset, F7 Räkna, F8 Vad är fel?,
 * - F9 Rusningen, F10 Dilemmat.
 */
export type FormId = 'F1' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8' | 'F9' | 'F10';

/** De tre kunskapsformerna enligt ORDER 400 (kanon). */
export type KnowledgeForm = 'veta' | 'gora' | 'bedoma';

/**
 * Krav på upplåsning av provet. Vid <6 rätt låses provet; det låses upp
 * när spelaren har klarat en övningsrunda med ≥4 av 5 i varje underkategori
 * där hen svarade fel. `wrongSubcategoryIds` fylls vid låsning av provet.
 */
export interface ExamLockRequirement {
  /** Underkategorier som spelaren svarade fel på i senaste prov-försöket. */
  wrongSubcategoryIds: string[];
}

/** En underkategori under en paviljong. */
export interface Subcategory {
  id: string;
  pavilionId: PavilionId;
  nameSv: string;
  nameEn: string;
  /** Spelformerna som används i denna underkategori (ORDER 409 Del 3). */
  forms: FormId[];
  /** Om underkategorin är låst med krav. Sätts bara för specialfall; de
   * flesta underkategorier är öppna från början. */
  lockedUntil?: ExamLockRequirement;
}

/**
 * Resultat per underkategori som lagras i SimulationState och används för
 * portföljens evidens och för prov-upplåsningen.
 */
export interface PracticeResult {
  subcategoryId: string;
  /** Antal genomförda rundor (en runda = 5 uppgifter). */
  rounds: number;
  /** Totalt antal rätt och fel över alla rundor. */
  correct: number;
  wrong: number;
  /** Senaste rundans resultat: antal rätt av 5. Används för låsnings-
   * upplåsningen (≥4 = godkänd runda) och för status 'svag'/'säker'. */
  lastRoundCorrect: number;
  /** Näst-senaste rundans antal rätt. ORDER 409 iter 2 (Anders 2026-12-26):
   * används för status 'säker' (två senaste rundor ≥4 av 5). `null` tills
   * två rundor finns. */
  prevRoundCorrect: number | null;
  /** Datum för senaste rundan (ISO-sträng), null om ingen genomförd. */
  lastRoundAt: string | null;
}

/** Status för ett prov. */
export type ExamStatus =
  | { kind: 'open' }
  | { kind: 'locked'; lock: ExamLockRequirement }
  | { kind: 'passed'; medal: 'brons' | 'silver' | 'guld'; passedAt: string };

/**
 * Prov-tillstånd per paviljong + nivå. Nyckeln `${pavilionId}:${level}`
 * används i SimulationState.exams.
 */
export interface ExamState {
  key: string; // `${pavilionId}:${level}`
  pavilionId: PavilionId;
  level: 'brons' | 'silver' | 'guld';
  status: ExamStatus;
}

/**
 * Grundkatalog över underkategorier per paviljong. Fylls på i takt med att
 * Design och Anders godkänner innehållet. Alla fem paviljonger finns med;
 * de utan innehåll visas som "Kommer snart"-silhuetter.
 */
export const SUBCATEGORIES: Subcategory[] = [
  // ---------- Stensöta (sommelier) — ORDER 411b Punkt 3 (Anders 2026-12-27) ----------
  // Tio underkategorier enligt Anders beslut 2026-12-27. Bestick hör till
  // Gastronomiska teatern (service) — behålls i gastteater.bestick. Befintliga
  // frågor flyttas till rätt underkategori; inga nya frågor skrivs i denna
  // order.
  {
    id: 'stensota.provning-sensorik',
    pavilionId: 'stensota',
    nameSv: 'Provning och sensorik',
    nameEn: 'Tasting and sensory',
    forms: ['F6', 'F1']
  },
  {
    id: 'stensota.druvsorter',
    pavilionId: 'stensota',
    nameSv: 'Druvsorter',
    nameEn: 'Grape varieties',
    forms: ['F1', 'F2']
  },
  {
    id: 'stensota.vitikultur-hallbarhet',
    pavilionId: 'stensota',
    nameSv: 'Vitikultur och hållbarhet',
    nameEn: 'Viticulture and sustainability',
    forms: ['F1', 'F8']
  },
  {
    id: 'stensota.vinifiering-mousserande',
    pavilionId: 'stensota',
    nameSv: 'Vinifiering och mousserande',
    nameEn: 'Vinification and sparkling',
    forms: ['F1', 'F2']
  },
  {
    id: 'stensota.klassiska-vinlander',
    pavilionId: 'stensota',
    nameSv: 'Klassiska vinländer',
    nameEn: 'Classical wine countries',
    forms: ['F1', 'F2', 'F4']
  },
  {
    id: 'stensota.nya-varlden-norden',
    pavilionId: 'stensota',
    nameSv: 'Nya världen och Norden',
    nameEn: 'The New World and the Nordics',
    forms: ['F1', 'F2', 'F4']
  },
  {
    id: 'stensota.etiketter-ursprung',
    pavilionId: 'stensota',
    nameSv: 'Etiketter och ursprung',
    nameEn: 'Labels and origin',
    forms: ['F1', 'F2']
  },
  {
    id: 'stensota.mat-dryck',
    pavilionId: 'stensota',
    nameSv: 'Mat och dryck',
    nameEn: 'Food and drink',
    forms: ['F1', 'F2']
  },
  {
    id: 'stensota.vinservice-glas',
    pavilionId: 'stensota',
    nameSv: 'Vinservice och glas',
    nameEn: 'Wine service and glasses',
    forms: ['F5', 'F1']
  },
  {
    id: 'stensota.starkvin-sprit-ol-alkoholfritt',
    pavilionId: 'stensota',
    nameSv: 'Starkvin, sprit, öl och alkoholfritt',
    nameEn: 'Fortified wine, spirits, beer and non-alcoholic',
    forms: ['F1', 'F8']
  },

  // ---------- Gastronomiska teatern (service) ----------
  // ORDER 412 Del 5 (Anders 2026-12-27) — nio underkategorier per briefen.
  // Bestick och dukning hör hit. FORSLAG_OVNINGSSPEL_PER_PAVILJONG.md finns
  // inte i repot — FLAGGAT i rapporten. Utbudet nedan är den naturliga
  // lista servicens delmoment ger: dukning, bestick, vinservering,
  // gästbemötande, meny-rekommendationer, dessertvagn/ost, kassa, klagomål,
  // språk och ton.
  {
    id: 'gastteater.dukning',
    pavilionId: 'gastronomiskateatern',
    nameSv: 'Dukning och mise en place',
    nameEn: 'Table setting and mise en place',
    forms: ['F5', 'F8']
  },
  {
    id: 'gastteater.bestick',
    pavilionId: 'gastronomiskateatern',
    nameSv: 'Besticken till rätten',
    nameEn: 'Cutlery to the dish',
    forms: ['F5']
  },
  {
    id: 'gastteater.vinservering',
    pavilionId: 'gastronomiskateatern',
    nameSv: 'Vinservering',
    nameEn: 'Wine service',
    forms: ['F3', 'F1']
  },
  {
    id: 'gastteater.gastbemotande',
    pavilionId: 'gastronomiskateatern',
    nameSv: 'Gästbemötande',
    nameEn: 'Guest handling',
    forms: ['F10', 'F9']
  },
  {
    id: 'gastteater.meny-rekommendation',
    pavilionId: 'gastronomiskateatern',
    nameSv: 'Meny och rekommendationer',
    nameEn: 'Menu and recommendations',
    forms: ['F1', 'F10']
  },
  {
    id: 'gastteater.dessert-ost',
    pavilionId: 'gastronomiskateatern',
    nameSv: 'Dessertvagnen och osten',
    nameEn: 'Dessert trolley and cheese',
    forms: ['F1', 'F5']
  },
  {
    id: 'gastteater.kassa-nota',
    pavilionId: 'gastronomiskateatern',
    nameSv: 'Kassa och nota',
    nameEn: 'Checkout and bill',
    forms: ['F7', 'F8']
  },
  {
    id: 'gastteater.klagomal',
    pavilionId: 'gastronomiskateatern',
    nameSv: 'Klagomål och återkoppling',
    nameEn: 'Complaints and feedback',
    forms: ['F10']
  },
  {
    id: 'gastteater.sprak-ton',
    pavilionId: 'gastronomiskateatern',
    nameSv: 'Språk och ton',
    nameEn: 'Language and tone',
    forms: ['F1', 'F10']
  },

  // ---------- Metodköket (kock) — ORDER 412 Del 9 (Anders 2026-12-28) ----------
  // Tolv underkategorier per FORSLAG_OVNINGSSPEL_PER_PAVILJONG.md. Alla visas
  // som silhuetter med "Kommer snart" tills Anders godkänner frågorna.
  {
    id: 'metodkoket.knivteknik',
    pavilionId: 'metodkoket',
    nameSv: 'Knivteknik och snitt',
    nameEn: 'Knife skills and cuts',
    forms: ['F1', 'F8']
  },
  {
    id: 'metodkoket.grundmetoder',
    pavilionId: 'metodkoket',
    nameSv: 'Grundmetoder',
    nameEn: 'Fundamental methods',
    forms: ['F1', 'F2']
  },
  {
    id: 'metodkoket.fonder-sasser',
    pavilionId: 'metodkoket',
    nameSv: 'Fonder, buljonger och grundsåser',
    nameEn: 'Stocks, broths and mother sauces',
    forms: ['F1', 'F3']
  },
  {
    id: 'metodkoket.ravaror-sasong',
    pavilionId: 'metodkoket',
    nameSv: 'Råvaror och säsong',
    nameEn: 'Produce and seasons',
    forms: ['F2', 'F4']
  },
  {
    id: 'metodkoket.fisk-skaldjur',
    pavilionId: 'metodkoket',
    nameSv: 'Fisk och skaldjur',
    nameEn: 'Fish and shellfish',
    forms: ['F3', 'F8']
  },
  {
    id: 'metodkoket.kott-vilt',
    pavilionId: 'metodkoket',
    nameSv: 'Kött och vilt',
    nameEn: 'Meat and game',
    forms: ['F1']
  },
  {
    id: 'metodkoket.gront',
    pavilionId: 'metodkoket',
    nameSv: 'Grönsaker och baljväxter',
    nameEn: 'Vegetables and legumes',
    forms: ['F1', 'F2']
  },
  {
    id: 'metodkoket.brod-bakning',
    pavilionId: 'metodkoket',
    nameSv: 'Bröd och bakning',
    nameEn: 'Bread and baking',
    forms: ['F3', 'F7']
  },
  {
    id: 'metodkoket.smak-balans',
    pavilionId: 'metodkoket',
    nameSv: 'Smak och balans',
    nameEn: 'Flavour and balance',
    forms: ['F1', 'F10']
  },
  {
    id: 'metodkoket.livsmedelssakerhet',
    pavilionId: 'metodkoket',
    nameSv: 'Livsmedelssäkerhet',
    nameEn: 'Food safety',
    forms: ['F2', 'F5', 'F8']
  },
  {
    id: 'metodkoket.kalkyl-portion',
    pavilionId: 'metodkoket',
    nameSv: 'Kalkyl och portionering',
    nameEn: 'Costing and portioning',
    forms: ['F7']
  },
  {
    id: 'metodkoket.varldens-kok',
    pavilionId: 'metodkoket',
    nameSv: 'Världens kök',
    nameEn: 'World cuisines',
    forms: ['F1', 'F4']
  },

  // ---------- Måltidsbiblioteket (teori) — ORDER 412 Del 9 ----------
  // Åtta underkategorier per FORSLAG. Silhuetter tills Anders godkänner.
  {
    id: 'maltidbib.maltidskunskap',
    pavilionId: 'maltidbiblioteket',
    nameSv: 'Måltidskunskap',
    nameEn: 'Meal studies',
    forms: ['F1', 'F2']
  },
  {
    id: 'maltidbib.historia-kultur',
    pavilionId: 'maltidbiblioteket',
    nameSv: 'Matens historia och kultur',
    nameEn: 'Food history and culture',
    forms: ['F3', 'F4']
  },
  {
    id: 'maltidbib.naring-halsa',
    pavilionId: 'maltidbiblioteket',
    nameSv: 'Näring och hälsa',
    nameEn: 'Nutrition and health',
    forms: ['F2', 'F7']
  },
  {
    id: 'maltidbib.livsmedelskemi',
    pavilionId: 'maltidbiblioteket',
    nameSv: 'Livsmedelskemi',
    nameEn: 'Food chemistry',
    forms: ['F1']
  },
  {
    id: 'maltidbib.sensorik-teori',
    pavilionId: 'maltidbiblioteket',
    nameSv: 'Sensorik i teorin',
    nameEn: 'Sensory theory',
    forms: ['F1']
  },
  {
    id: 'maltidbib.hallbara-system',
    pavilionId: 'maltidbiblioteket',
    nameSv: 'Hållbara livsmedelssystem',
    nameEn: 'Sustainable food systems',
    forms: ['F2', 'F7']
  },
  {
    id: 'maltidbib.ekonomi-foretag',
    pavilionId: 'maltidbiblioteket',
    nameSv: 'Ekonomi och företagande',
    nameEn: 'Business and economy',
    forms: ['F1', 'F7']
  },
  {
    id: 'maltidbib.forskning-kallkritik',
    pavilionId: 'maltidbiblioteket',
    nameSv: 'Forskning och källkritik',
    nameEn: 'Research and source criticism',
    forms: ['F2', 'F8']
  },

  // ---------- Kalastorget (bedöma) — ORDER 412 Del 9 ----------
  // Åtta underkategorier per FORSLAG. Alla situationer är F10 Dilemmat: inga
  // rätta svar, bara följder efteråt. Silhuetter tills Anders godkänner.
  {
    id: 'kalastorget.gasten',
    pavilionId: 'kalastorget',
    nameSv: 'Gästen',
    nameEn: 'The guest',
    forms: ['F10']
  },
  {
    id: 'kalastorget.allergi-sakerhet',
    pavilionId: 'kalastorget',
    nameSv: 'Allergier och säkerhet',
    nameEn: 'Allergies and safety',
    forms: ['F10']
  },
  {
    id: 'kalastorget.personalen',
    pavilionId: 'kalastorget',
    nameSv: 'Personalen',
    nameEn: 'The staff',
    forms: ['F10']
  },
  {
    id: 'kalastorget.etik-arlighet',
    pavilionId: 'kalastorget',
    nameSv: 'Etik och ärlighet',
    nameEn: 'Ethics and honesty',
    forms: ['F10']
  },
  {
    id: 'kalastorget.ansvarsfull-servering',
    pavilionId: 'kalastorget',
    nameSv: 'Ansvarsfull servering',
    nameEn: 'Responsible serving',
    forms: ['F10']
  },
  {
    id: 'kalastorget.ekonomi-press',
    pavilionId: 'kalastorget',
    nameSv: 'Ekonomi under press',
    nameEn: 'Economy under pressure',
    forms: ['F10']
  },
  {
    id: 'kalastorget.hallbarhet-lonsamhet',
    pavilionId: 'kalastorget',
    nameSv: 'Hållbarhet mot lönsamhet',
    nameEn: 'Sustainability vs profit',
    forms: ['F10']
  },
  {
    id: 'kalastorget.krisledning',
    pavilionId: 'kalastorget',
    nameSv: 'Krisledning',
    nameEn: 'Crisis management',
    forms: ['F10']
  }
];

/** Map för snabb lookup. */
export const SUBCATEGORIES_BY_ID: Record<string, Subcategory> = Object.fromEntries(
  SUBCATEGORIES.map((s) => [s.id, s])
);

export function subcategoriesFor(pavilionId: PavilionId): Subcategory[] {
  return SUBCATEGORIES.filter((s) => s.pavilionId === pavilionId);
}

/** Vilken kunskapsform en paviljong tilldelar (ORDER 400 kanon). */
export const PAVILION_KNOWLEDGE_FORM: Record<PavilionId, KnowledgeForm[]> = {
  maltidbiblioteket: ['veta'],
  gastronomiskateatern: ['veta'],
  metodkoket: ['gora'],
  stensota: ['gora'],
  kalastorget: ['bedoma']
};

/** ORDER 409 Del 5 (Anders 2026-12-26) — konstanterna läses från balance.ts
 * så att både simuleringen (sim/) och spelets UI (strategic/) läser SAMMA
 * värden. Dessa const-exporter är tunna wrappers över `PRACTICE` i balance.ts. */
import { PRACTICE } from '../../../sim/balance';

export const PRACTICE_ROUND_SIZE = PRACTICE.roundSize;
export const PRACTICE_ROUND_PASS_THRESHOLD = PRACTICE.rundorPassThreshold;
export const PRACTICE_SAKER_LOOKBACK = PRACTICE.sakerLookback;
export const PRACTICE_SVAG_MAX_RATT = PRACTICE.svagMaxRatt;
export const EXAM_SIZE = PRACTICE.examSize;
export const EXAM_PASS_THRESHOLD = PRACTICE.examPassThreshold;

/**
 * Räkna om provets status utifrån ett nytt provresultat.
 * - ≥6 rätt → provet är klarat.
 * - <6 rätt → provet låses, kraven lagras så att upplåsningen kan verifieras.
 */
export function examStatusAfterResult(
  wrongSubcategoryIds: string[],
  correctCount: number,
  level: 'brons' | 'silver' | 'guld',
  passedAt: string
): ExamStatus {
  if (correctCount >= EXAM_PASS_THRESHOLD) {
    return {
      kind: 'passed',
      medal: level,
      passedAt
    };
  }
  return {
    kind: 'locked',
    lock: { wrongSubcategoryIds }
  };
}

/**
 * Är provet upplåst givet nuvarande resultat? Provet låses upp när varje
 * fel-besvarad underkategori har en godkänd rundrunda (lastRoundCorrect ≥ 4).
 */
export function isExamUnlocked(
  lock: ExamLockRequirement,
  results: PracticeResult[]
): boolean {
  const byId = new Map(results.map((r) => [r.subcategoryId, r]));
  for (const subId of lock.wrongSubcategoryIds) {
    const r = byId.get(subId);
    if (!r) return false;
    if (r.lastRoundCorrect < PRACTICE_ROUND_PASS_THRESHOLD) return false;
  }
  return true;
}

/** ORDER 409 iter 2 (Anders 2026-12-26) — medaljprogression per paviljong:
 * - Brons är öppet från start.
 * - Silver öppnas när bronsprovet är klarat.
 * - Guld öppnas när silverprovet är klarat.
 * - Platina öppnas när guldprovet är klarat.
 * Används både för att visa låssymbol i övningsrummet och för att hindra
 * `ExamStatus.open` på högre nivåer tills underkravet är uppfyllt. */
export const LEVEL_ORDER: Array<'brons' | 'silver' | 'guld'> = ['brons', 'silver', 'guld'];

export function isLevelAvailable(
  level: 'brons' | 'silver' | 'guld',
  pavilionExams: ExamState[]
): boolean {
  if (level === 'brons') return true;
  const idx = LEVEL_ORDER.indexOf(level);
  if (idx < 0) return false;
  const prev = LEVEL_ORDER[idx - 1];
  const prevExam = pavilionExams.find((e) => e.level === prev);
  return prevExam != null && prevExam.status.kind === 'passed';
}
