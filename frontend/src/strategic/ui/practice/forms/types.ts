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

/** F2 Sortera — en lista, spelaren sorterar i rätt ordning (chronologisk,
 * alfabetisk, stigande/fallande) baserat på prompt. */
export interface SorteraTask extends BaseTask {
  form: 'F2';
  items: string[];
  correctOrder: string[];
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

/** F9 Rusningen — tidspressad miniatyr av kvällens topprush: spelaren
 * prioriterar bland händelser. Rendering kommer i egen iteration (3D-scen). */
export interface RusningenTask extends BaseTask {
  form: 'F9';
  // TBD — D21 del 2 levererar specifikationen.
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
  | DilemmaTask;
