// ORDER 409 Del 3 (Anders 2026-12-26) — spelformerna F1–F10 som
// återanvändbara komponenter. Varje form implementerar ett gränssnitt så
// routern (och tester) kan hantera dem enhetligt.

import type { FormId } from '../../../content/practice/types';

/** Resultat från en form-runda. `correct` = 1 om rätt, 0 om fel. Vissa former
 * kan ge delpoäng (0..1) men det godkända villkoret är ≥4 av 5 oavsett. */
export interface FormResult {
  correct: number; // 0..1
  selected: unknown; // vad spelaren valde, form-specifikt
  correctSolution: unknown; // vad som var rätt
}

/** Grundgränssnitt för alla uppgifter. Specifika former utökar med egna fält. */
export interface BaseTask {
  id: string;
  form: FormId;
  subcategoryId: string;
  prompt: { sv: string; en: string };
  /** Anders har godkänt uppgiften (går att visa i prov); annars bara i övning. */
  approved?: boolean;
  /** Markerad som "// FLAGGAD: bestäms av Anders" — visas med flagga tills Anders svarar. */
  flagged?: boolean;
}

/** F1 Para ihop — två kolumner (vänster + höger), spelaren drar strängar
 * eller klickar sig till par. Alla par måste matchas för correct=1. */
export interface ParaIhopTask extends BaseTask {
  form: 'F1';
  pairs: { left: string; right: string }[];
}

/** F2 Sortera — ORDER 414b (Anders 2026-12-29): gruppsortering. Spelaren
 * drar varje kort till rätt grupp. Ordningen inom gruppen spelar ingen roll.
 * `groups` är nyckel → kort-labels (t.ex. `{ "Gröna": ["Chardonnay", …],
 * "Blå": ["Pinot Noir", …] }`). Två eller flera grupper tillåtna.
 * Bakåtkompatibelt: `items`/`correctOrder` tillåts för eventuella äldre
 * uppgifter som fortfarande är linjär sortering, men nya skrivs med
 * `groups`. */
export interface SorteraTask extends BaseTask {
  form: 'F2';
  /** Modern form: gruppsortering. */
  groups?: Record<string, string[]>;
  /** Äldre linjär sortering (behålls för bakåtkompatibilitet). */
  items?: string[];
  correctOrder?: string[];
}

/** F3 Lägg i ordning — likt F2 men sekventiellt (steg i en process). */
export interface OrdningTask extends BaseTask {
  form: 'F3';
  steps: string[];
  correctOrder: string[];
}

/** F5 Lägg på plats — uppgifter som pekar på en zon i en bild (D20 del A
 * levererar bilderna). För besticken och glasen används det. */
export interface LaggPaPlatsTask extends BaseTask {
  form: 'F5';
  imageId: string; // D20 bildsamlingen
  zones: { id: string; label: { sv: string; en: string }; x: number; y: number; w: number; h: number }[];
  items: { id: string; label: { sv: string; en: string }; correctZoneId: string }[];
}

/** F6 Det blinda glaset — en lista beskrivande egenskaper, spelaren
 * identifierar vilket vin/glas det är. */
export interface BlindaGlasetTask extends BaseTask {
  form: 'F6';
  clues: { sv: string; en: string }[];
  options: { id: string; label: { sv: string; en: string } }[];
  correctOptionId: string;
}

/** F7 Räkna — en talmässig fråga där spelaren skriver in ett tal eller väljer
 * ur ett intervall (ex. temperatur, ABV, pris). */
export interface RaknaTask extends BaseTask {
  form: 'F7';
  unit: string; // °C, %, kr, etc.
  correctValue: number;
  tolerance: number; // tillåten avvikelse
}

/** F8 Vad är fel? — en scen med flera fel, spelaren pekar ut dem. */
export interface VadArFelTask extends BaseTask {
  form: 'F8';
  sceneImageId: string;
  errors: { id: string; label: { sv: string; en: string }; x: number; y: number }[];
}

/** F9 Rusningen — ORDER 414 Del 2 (Anders 2026-12-28): tidspressad variant
 * av F3 Lägg i ordning. Spelaren sorterar händelser i prioritetsordning
 * inom en synlig klocka. `timeMs` kan vara null om tiden ännu inte är
 * beslutad — då visas "Tid saknas" med flagga. */
export interface RusningenTask extends BaseTask {
  form: 'F9';
  steps: string[];
  correctOrder: string[];
  /** Tid i ms. `null` → tiden saknas i balance.ts, visas med flagga. */
  timeMs: number | null;
  /** Visas efter varje uppgift under "Det här hände". */
  explanation?: { sv: string; en: string };
}

/** FV Flerval — ORDER 414 Del 2 (Anders 2026-12-28): fyra alternativ, ett
 * rätt. Alternativen blandas varje gång. Förklaringen visas efteråt. Enkel
 * variant av F8-stilen, utan scen-bild. */
export interface FlervalTask extends BaseTask {
  form: 'FV';
  options: { id: string; label: { sv: string; en: string } }[];
  correctOptionId: string;
  explanation?: { sv: string; en: string };
}

/** F4 Kartan — ORDER 414 Del 2 (Anders 2026-12-28): spelaren pekar ut en
 * plats på en karta. För S5.5 är rätt svar Champagnes id i jordglobens
 * data för Frankrike. `countryId` pekar ut vilket lands regioner som
 * visas (från wine-regions.json). */
export interface KartanTask extends BaseTask {
  form: 'F4';
  countryId: string;
  correctRegionId: string;
  explanation?: { sv: string; en: string };
}

/** F10 Dilemmat — en etisk/praktisk fråga. Anders 2026-12-26: inget rätt
 * svar. Varje val har sina följder, och de visas efteråt under "Det här
 * hände". F10 får därför inte ha `correctOptionId`; varje option bär sin
 * egen `consequence` (sv/en). `consequence` är obligatoriskt för alla
 * alternativ. Validatorn (`validateTasks`) underkänner uppgifter som
 * innehåller `correctOptionId` eller `correctSolution` på F10. */
export interface DilemmaOption {
  id: string;
  label: { sv: string; en: string };
  consequence: { sv: string; en: string };
}

export interface DilemmaTask extends BaseTask {
  form: 'F10';
  options: DilemmaOption[];
}

/** F4 Jordgloben — sommelierens vinvärld. Egen komponent i Del 5
 * (JordglobView), inte här. */

export type AnyTask =
  | ParaIhopTask
  | SorteraTask
  | OrdningTask
  | LaggPaPlatsTask
  | BlindaGlasetTask
  | RaknaTask
  | VadArFelTask
  | RusningenTask
  | DilemmaTask
  | FlervalTask
  | KartanTask;
