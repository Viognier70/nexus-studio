// ORDER 107 — fyra fråge-format för R2 paviljongernas prov och R6
// post-service-quiz. Ingen fritext, ingen språkmodell i frågevägen
// (§2 determinism/försvarbarhet/kostnad).
//
// Alla format är rena datastrukturer + rena score-funktioner. Samma
// indata ger samma poäng — testbart i fixed-seed-harnessen. Ingen
// Math.random, inget nätanrop, ingen nexusStrings.ts-koppling. Innehållet
// (Vision Owner §5) läses in från JSON eller inline modul; formaten
// här specificerar bara skalet.
//
// Axel- och spårmärkning per ORDER 105: varje fråga bär en axel
// (episteme/techne/phronesis) som ackumuleras vid rätt svar, och ett
// valfritt spår (sommellerie/kok, `null` = spårlöst för Bibliotek
// och Kalastorget).

import type { KnowledgeAxis, YrkesSpar } from '../types';
import type { AnchorId } from '../simulation/anchors';

// ORDER 229 — bronsprogressionens fyra nivåer (från ORDER "En hel dag"
// §0 beslut 1). Golvvärdena per nivå (`FLOOR.medalValue` i
// `src/sim/balance.ts`, ORDER 262) kopplas mot spelarens
// högsta nådda nivå per paviljong; varje fråga bär vilken nivå den hör
// till så picker + progression kan filtrera. Silver–platina får sitt
// innehåll skrivet i egen omgång.
export type QuestionLevel = 'brons' | 'silver' | 'guld' | 'platina';

// ORDER 231 — frågelokal union för FRÅGESTÄLLARE-fältet. Skiljer sig
// från `StaffRole` (som är `värd | servitör | kock | lärling`) genom
// att inkludera `sommelier` och `gäst` — två roller som Stensötas tio
// bronsfrågor behöver men som inte finns i sim:s team-modell.
// **StaffRole rörs INTE av den här utökningen** (VO 2026-09-21) —
// utökningen är strikt fråge-lokal så scenarier / task-typer / STATION_
// MAP i sim inte påverkas. En framtida presentations-lager tolkar
// `askerRole` för prefix ("Sommelieren:", "Gästen:") oavsett om rollen
// existerar i team.members eller ej.
export type QuestionAsker =
  | 'kock'
  | 'sommelier'
  | 'gäst'
  | 'värd'
  | 'servitör'
  | 'lärling';

// ORDER 229 — ankartagg per fråga. `phase` matchar `ScenarioPhase` från
// scenarios.ts (ORDER 226): 'service' | 'morning' | 'evening'.
// `station` är en fri sträng idag (STATION_MAP i businessRoom.ts är
// under omdop av Design — 'taps'/'barkeep'/'brew' etc; en fast enum vore
// bräcklig innan namnen är låsta). `rawText` bevarar källfilens
// ANKARE-formulering för audit-spårning (per ORDER 160-principen — vad
// modulen påstår ska kunna spåras tillbaka till källan).
//
// ORDER 231 — nytt fält `anchorId?: AnchorId` för koreografi-ankaren
// från ORDER 225 (`greet | order | setDown | requestCheck | pay`).
// Sätts på frågor vars rå-ankare naturligt bindes till ett av dessa
// koreografi-ögonblick (t.ex. Stensötas "när beställningen tas upp"
// → `order`). `station` fortsätter användas för Fas 2 `staff_at_
// station`-eventet — de två fälten är parallella koppling-mekanismer,
// en framtida picker läser en av dem beroende på event-typ.
export interface QuestionAnchor {
  phase: 'service' | 'morning' | 'evening';
  anchorId?: AnchorId;
  station?: string;
  rawText: string;
}

// Fyra format per ORDER 107 §3. `gestaltning` är den omarbetade
// varianten som visar tre färdiga gestaltningar och låter spelaren
// välja mellan dem (i stället för fritext, §3.4).
export type QuestionFormat = 'flerval' | 'situation' | 'parning' | 'gestaltning' | 'ordning' | 'bildval';

// ORDER 108 — källhänvisning per fråga. Strukturerad (inte fritext) så
// APA-strängen kan formateras deterministiskt och paviljongen kan visa
// källan separat från förklaringen. Avsiktligt endast obligatorisk för
// episteme (§coverage nedan); techne bygger på hantverkstradition som
// inte alltid har publicerad källa, phronesis på omdöme där en källa
// vore vilseledande.
export interface QuestionSource {
  author: string;              // 'Gustafsson, I.-B.' eller 'Gustafsson, I.-B., & Öström, Å.'
  year: number;                // 2006
  title: string;               // 'Måltidens fem aspekter — FAMM-modellen'
  publication?: string;        // journal- eller bok-namn; utelämnat för självständiga verk
  doi?: string;                // '10.1080/xxx' — utan URL-prefix
  url?: string;                // fallback när DOI saknas
}

// Gemensamma fält för alla fråge-typer. Spårlöst = `spar: null`
// (Måltidbiblioteket + Kalastorget). Paviljong-id är valfritt eftersom
// samma fråga kan användas av flera paviljonger (t.ex. en episteme-fråga
// kan höra hemma i både Biblioteket och Gastronomiska Teatern).
interface BaseQuestion {
  id: string;
  format: QuestionFormat;
  axis: KnowledgeAxis;
  spar: YrkesSpar | null;
  // Vilken paviljong frågan är knuten till. Tomt = paviljong-agnostisk
  // (t.ex. M7a:s befintliga frågor som kan användas var som helst
  // techne-frågor efterfrågas). Ifylld = frågan är avsedd för den
  // specifika paviljongen.
  pavilion?: string;
  // ORDER 108 — källor. Obligatoriskt i praktiken bara för episteme
  // (coverageReport varnar när tomt); techne/phronesis får ha källor
  // men förväntas inte. En lista eftersom en episteme-fråga kan vila
  // på flera arbeten.
  sources?: readonly QuestionSource[];
  // ORDER 229 — bronsprogressionens nivåstämpel. Valfritt för
  // bakåtkompat med ORDER 107:s template-exempel och ORDER 104:s
  // seed-frågor som skrevs innan nivåstrukturen fanns; nya paviljong-
  // frågor sätter fältet.
  level?: QuestionLevel;
  // ORDER 229 — pedagogisk förklaring per FRAGORNA_TILL_PAVILJONGERNA.md
  // §6: "Spelaren som svarar fel ska förstå varför, inte bara se ett
  // rött kryss." Obligatorisk för nya paviljong-frågor; valfritt på
  // typen för bakåtkompat.
  explanation?: string;
  // ORDER 229 — ankartagg. Se QuestionAnchor ovan. Valfri av samma
  // bakåtkompat-skäl som `level` och `explanation`.
  anchor?: QuestionAnchor;
  // ORDER 229/231 — vem som ställer frågan i rummet. Typ `QuestionAsker`
  // (inte `StaffRole`) för att kunna representera `sommelier` och `gäst`
  // som Stensötas frågor kräver utan att röra sim:s team-modell.
  // Valfri av bakåtkompat med ORDER 107:s templates/seeds; nya frågor
  // sätter fältet explicit.
  askerRole?: QuestionAsker;
}

// §3.1 — flerval. M7a:s befintliga form. Ett rätt alternativ.
// Bär episteme och techne bra; phronesis kollapsar till igenkänning
// (§5 diskuterar detta) så flerval är inte förstahandsval för det.
export interface FlervalQuestion extends BaseQuestion {
  format: 'flerval';
  prompt: string;
  options: string[];       // t.ex. 4 alternativ; minst 2 krävs
  correctIndex: number;    // 0..options.length-1
}

// §3.2 — situationsbedömning. Ett scenario + fyra handlingar som
// spelaren rangordnar (bäst till sämst). Poäng fördelas efter hur
// nära spelarens rangordning ligger den avsedda — inte binärt.
// Mäter omdöme utan fritext, per §3.
export interface SituationQuestion extends BaseQuestion {
  format: 'situation';
  scenario: string;
  actions: string[];          // 4 handlingar
  intendedRanking: number[];  // permutation av [0..actions.length-1],
                              // bäst först (t.ex. [2,0,3,1] = index 2
                              // är bäst, index 1 är sämst)
}

// §3.3 — parning. Spelaren kopplar situationer till bemötanden.
// Mäter mönsterigenkänning i det sociala. Antal situationer =
// antal bemötanden (en-till-en).
export interface ParningQuestion extends BaseQuestion {
  format: 'parning';
  situations: string[];
  responses: string[];        // samma längd som situations
  // Rätt par: correctPairs[i] = index i responses som hör till
  // situations[i]. Permutation av [0..situations.length-1].
  correctPairs: number[];
}

// §3.4 — gestaltning (omarbetad). I stället för fritext visas tre
// färdiga gestaltningar; spelaren väljer vilken hen skulle göra.
// Bevarar poängen (pröva hållning, inte fakta) med determinism.
// En gestaltning här kan återanvändas som svagare alternativ i en
// annan fråga (§3.4 sista mening).
export interface GestaltningQuestion extends BaseQuestion {
  format: 'gestaltning';
  scenario: string;
  gestaltningar: string[];   // exakt 3
  intendedIndex: number;     // 0..2
}

// ORDER 350G2 (Anders 2026-12-03) — ordning: ett förlopp med steg som dras i rätt ordning.
// Delpoäng per par som ligger rätt efter varandra. Kritiskt steg: hamnar det fel → poäng 0 för
// hela uppgiften, förklaringen säger varför. Format för Metodkökets/Stensötas förlopp
// (src/content/forlopp/forlopp.sv.json).
export interface OrdningQuestion extends BaseQuestion {
  format: 'ordning';
  prompt: string;
  steps: string[];                 // i rätt ordning (index 0 = första steget)
  criticalIndex?: number;          // index i steps[] för det kritiska steget
  explanation: string;
}

// ORDER 370C §1 / ORDER 377 (Anders 2026-12-09) — bildval. En eller flera bilder i ett rutnät;
// namnen visas först efter svaret. Delpoäng per rätt markerad, avdrag för fel markering när flera
// är rätt. Bilderna kommer från D13c (documentation/leveranser/nexus-leverans-2026-12-09-d13c-
// bildsamlingen); `imageId` matchar manifestet i bildsamlingen.json. items-ordningen används som
// renderingsordning i rutnätet.
export interface BildvalQuestion extends BaseQuestion {
  format: 'bildval';
  prompt: string;
  items: {
    /** Id i bildsamlingen (D13c `items[].id`). */
    imageId: string;
    /** Är den en av de rätta? När fler än en är `true` är det en "flera rätta"-fråga. */
    correct: boolean;
  }[];
  explanation: string;
}

export type Question =
  | FlervalQuestion
  | SituationQuestion
  | ParningQuestion
  | GestaltningQuestion
  | OrdningQuestion
  | BildvalQuestion;

// Spelarens svar per format. Diskriminerad union så score-funktionen
// kan matcha rätt tolkning mot rätt fråga.
export type Answer =
  | { format: 'flerval'; index: number }
  | { format: 'situation'; ranking: number[] }
  | { format: 'parning'; pairs: number[] }
  | { format: 'gestaltning'; index: number }
  | { format: 'ordning'; ordering: number[] }
  | { format: 'bildval'; selected: number[] };

// ---------------------------------------------------------------------------
// Validering — försäkrar att en fråga är välformad innan den används
// i harnessen eller i paviljongen. Kastar Error med förklarande text.
// ---------------------------------------------------------------------------

function isPermutation(arr: number[], length: number): boolean {
  if (arr.length !== length) return false;
  const seen = new Set<number>();
  for (const n of arr) {
    if (!Number.isInteger(n) || n < 0 || n >= length) return false;
    if (seen.has(n)) return false;
    seen.add(n);
  }
  return true;
}

export function validateQuestion(q: Question): void {
  switch (q.format) {
    case 'flerval':
      if (q.options.length < 2) throw new Error(`flerval ${q.id}: options.length < 2`);
      if (q.correctIndex < 0 || q.correctIndex >= q.options.length)
        throw new Error(`flerval ${q.id}: correctIndex out of range`);
      return;
    case 'situation':
      if (q.actions.length < 2)
        throw new Error(`situation ${q.id}: actions.length < 2`);
      if (!isPermutation(q.intendedRanking, q.actions.length))
        throw new Error(`situation ${q.id}: intendedRanking is not a permutation of [0..${q.actions.length - 1}]`);
      return;
    case 'parning':
      if (q.situations.length !== q.responses.length)
        throw new Error(`parning ${q.id}: situations.length !== responses.length`);
      if (q.situations.length < 2)
        throw new Error(`parning ${q.id}: needs at least 2 pairs`);
      if (!isPermutation(q.correctPairs, q.situations.length))
        throw new Error(`parning ${q.id}: correctPairs is not a permutation of [0..${q.situations.length - 1}]`);
      return;
    case 'gestaltning':
      if (q.gestaltningar.length !== 3)
        throw new Error(`gestaltning ${q.id}: needs exactly 3 gestaltningar (§3.4)`);
      if (q.intendedIndex < 0 || q.intendedIndex >= 3)
        throw new Error(`gestaltning ${q.id}: intendedIndex out of range`);
      return;
    case 'ordning':
      if (q.steps.length < 2) throw new Error(`ordning ${q.id}: steps.length < 2`);
      if (q.criticalIndex !== undefined && (q.criticalIndex < 0 || q.criticalIndex >= q.steps.length))
        throw new Error(`ordning ${q.id}: criticalIndex out of range`);
      return;
    case 'bildval':
      if (q.items.length < 2) throw new Error(`bildval ${q.id}: items.length < 2`);
      if (!q.items.some((i) => i.correct)) throw new Error(`bildval ${q.id}: minst en bild måste vara rätt`);
      return;
  }
}

// ---------------------------------------------------------------------------
// Score-funktioner per format. Alla returnerar [0, 1]. §4.2:
// deterministisk, ingen Math.random, inget nätanrop. Poängen är den
// fraktion av full kredit spelaren tjänar; paviljongen multiplicerar
// med basbeloppet innan `ACCUMULATE_KNOWLEDGE` dispatchas.
// ---------------------------------------------------------------------------

function scoreFlerval(q: FlervalQuestion, a: { index: number }): number {
  return a.index === q.correctIndex ? 1 : 0;
}

// Situationsbedömning: distansbaserad. Ju mer spelarens rangordning
// avviker från avsedd, desto lägre poäng. Metod: absolut skillnad i
// position per action, normaliserat.
//
// Maxdistans över n actions = n*n/2 (helt omvänd ordning). Poängen är
// 1 - actualDistance / maxDistance. Perfekt match → 1. Helt omvänd → 0.
// Ett enda swap-fel bland 4 → mestadels rätt (~0.83).
//
// Denna metric är enkel och deterministisk. Alternativ (Kendall tau,
// Spearman) ger andra fördelningar men samma symmetri. Vi väljer den
// enklaste eftersom §6 DoD kräver "delpoäng, inte binärt" utan att
// specificera metric.
function scoreSituation(q: SituationQuestion, a: { ranking: number[] }): number {
  const n = q.actions.length;
  if (!isPermutation(a.ranking, n)) return 0;
  // Bygg position-lookup för snabb per-action-jämförelse.
  const intendedPos = new Array<number>(n);
  const actualPos = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    intendedPos[q.intendedRanking[i]] = i;
    actualPos[a.ranking[i]] = i;
  }
  let totalDistance = 0;
  for (let action = 0; action < n; action++) {
    totalDistance += Math.abs(intendedPos[action] - actualPos[action]);
  }
  // Maxdistans: när rangordningen är helt omvänd, varje element flyttas
  // (n - 1 - 2*i) för i=0..n-1. Summan = n*n/2 för jämnt n, (n*n-1)/2
  // för udda n. Använd formeln floor(n*n/2).
  const maxDistance = Math.floor((n * n) / 2);
  if (maxDistance === 0) return 1;   // n=1 → alltid perfekt
  return 1 - totalDistance / maxDistance;
}

// Parning: fraktionen av rätt par. Deterministisk och additiv.
// 4 av 4 rätt → 1.0. 2 av 4 → 0.5. 0 av 4 → 0.
function scoreParning(q: ParningQuestion, a: { pairs: number[] }): number {
  const n = q.situations.length;
  if (a.pairs.length !== n) return 0;
  let correct = 0;
  for (let i = 0; i < n; i++) {
    if (a.pairs[i] === q.correctPairs[i]) correct += 1;
  }
  return correct / n;
}

// Gestaltning: binär match. Samma struktur som flerval, andra
// framing — "vilken skulle jag göra" i stället för "vilken är rätt".
function scoreGestaltning(q: GestaltningQuestion, a: { index: number }): number {
  return a.index === q.intendedIndex ? 1 : 0;
}

// ORDER 350G2 — ordning: delpoäng per par som ligger rätt efter varandra. Kritiskt steg som
// hamnar fel → poäng 0 för hela uppgiften.
function scoreOrdning(q: OrdningQuestion, a: { ordering: number[] }): number {
  const n = q.steps.length;
  if (a.ordering.length !== n) return 0;
  if (!isPermutation(a.ordering, n)) return 0;
  // Kritiskt steg: om det inte ligger på sitt avsedda index, hela uppgiften underkänd.
  if (q.criticalIndex !== undefined && a.ordering[q.criticalIndex] !== q.criticalIndex) return 0;
  // Delpoäng per par (i, i+1) som ligger rätt efter varandra (dvs. a[i]+1 === a[i+1]).
  let correctPairs = 0;
  for (let i = 0; i < n - 1; i++) {
    if (a.ordering[i] + 1 === a.ordering[i + 1]) correctPairs++;
  }
  return correctPairs / (n - 1);
}

// ORDER 370C §1 / ORDER 377 — bildval. Delpoäng per rätt markerad bild. Fel markering drar av.
// En rätt fråga (en bild är rätt): rätt vald → 1, fel vald → 0. Flera-rätta-fråga: andel av de
// rätta valda minus andel av de fel-valda; nedklippt till [0, 1]. Missade rätta räknas som
// bortfall (noll poäng för det alternativet).
function scoreBildval(q: BildvalQuestion, a: { selected: number[] }): number {
  const correctSet = new Set(q.items.map((_, i) => i).filter((i) => q.items[i].correct));
  const selectedSet = new Set(a.selected);
  if (correctSet.size === 0) return 0;
  let hits = 0;
  let misses = 0;
  for (const i of selectedSet) {
    if (correctSet.has(i)) hits++;
    else misses++;
  }
  const wrongTotal = q.items.length - correctSet.size;
  const hitShare = hits / correctSet.size;
  const missShare = wrongTotal > 0 ? misses / wrongTotal : 0;
  return Math.max(0, Math.min(1, hitShare - missShare));
}

// Union-typad score. Diskriminerar via format-fältet.
export function scoreQuestion(q: Question, a: Answer): number {
  if (q.format !== a.format) {
    throw new Error(`scoreQuestion: format mismatch — question=${q.format} answer=${a.format}`);
  }
  switch (q.format) {
    case 'flerval':      return scoreFlerval(q, a as { index: number });
    case 'situation':    return scoreSituation(q, a as { ranking: number[] });
    case 'parning':      return scoreParning(q, a as { pairs: number[] });
    case 'gestaltning':  return scoreGestaltning(q, a as { index: number });
    case 'ordning':      return scoreOrdning(q, a as { ordering: number[] });
    case 'bildval':      return scoreBildval(q, a as { selected: number[] });
  }
}
