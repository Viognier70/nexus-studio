// ORDER 404 Del 3 (Anders 2026-12-20, D19) — takt, sällskap och skala.
//
// Baserat på D19 LEVERANSNOT.md > "Takten" och "Skalan". Anders beslut
// 2026-12-20 har stängt öppna frågor 0–5:
//   0. Sällskap går i samma fart men inte i samma steg.
//   1. Turister: egen radarfärg (kepsen/solhatten). Bybor: grå prick (kassen).
//   2. Gatornas bredd: huvudgator 7 m, lokala gator 5 m, gångvägar 2,5 m,
//      trottoarer 2 m.
//   3. Vagnens mått gäller foodtrucken. Vinbaren är ett hus.
//   5. 300–600 trianglar per figur.

import type { GuestTypeId } from './figureParams';

// --- Takten -----------------------------------------------------------------

// Fart i m/s per typ. Varje människa slumpar en fart inom spannet när figuren
// skapas. Stressad och Flanerar är lägen som overrider typens default.
export const PACE_RANGE: Record<GuestTypeId, readonly [number, number]> = {
  student: [1.3, 1.5],
  medel: [1.2, 1.4],
  hog: [1.2, 1.4],
  bybo: [1.0, 1.3],
  turist: [0.8, 1.1]
};
// Lägen som overrider. "stressad" går snabbt med telefon i handen; "flanerar"
// korta steg med händerna på ryggen.
export const MODE_PACE = {
  stressad: [1.6, 1.9] as const,
  flanerar: [0.7, 0.9] as const
};
// Turister stannar ibland för att fota eller titta på karta — 2–5 s.
export const TURIST_PAUSE_SEC: readonly [number, number] = [2, 5];

// Stegfrekvens i steg/s. Alla typer delar spann, men varje människa får sitt
// eget värde (och sin egen fas) när figuren skapas, så inga två sätter ner
// foten samtidigt (D19 LEVERANSNOT § Takten 2).
export const STEP_FREQ_RANGE: readonly [number, number] = [1.7, 2.1];

/** Steglängd i meter: farten delat med frekvensen. */
export function strideLength(paceMs: number, stepFreqHz: number): number {
  return paceMs / Math.max(0.01, stepFreqHz);
}

// --- Sällskap ---------------------------------------------------------------

// Fördelning av sällskapsstorlekar (D19 § Takten 5).
// Totalt = 1.00: 55 % ensam, 25 % par, 12 % familj, 8 % grupp om 3–4.
export const PARTY_DISTRIBUTION: ReadonlyArray<readonly [number, number]> = [
  [1, 0.55],
  [2, 0.25],
  [3, 0.12], // familj med barn (2 vuxna + 1 barn räknas som 3; se note)
  [4, 0.08]  // grupp om 4
];

/** Välj sällskapsstorlek ur fördelningen med en slumpkälla. */
export function pickPartySize(rand: () => number): 1 | 2 | 3 | 4 {
  const r = rand();
  let acc = 0;
  for (const [n, p] of PARTY_DISTRIBUTION) {
    acc += p;
    if (r <= acc) return n as 1 | 2 | 3 | 4;
  }
  return 1;
}

// Avstånd inom sällskapet (meter mellan grannpar). Varje figur håller sin
// egen position ±0,3–0,6 m så sällskapet aldrig känns som en formation.
export const PARTY_SPACING = {
  pair: [0.4, 0.6] as const,    // paret går 0,5 m isär (±0,1)
  family: [0.4, 1.5] as const,  // familjen 0,4–1,5 m
  group: [0.3, 0.8] as const    // gruppen 0,3–0,8 m
};

/** Sällskapets fart = den långsammaste medlemmens fart (§ Takten 3). */
export function partyPace(memberPacesMs: readonly number[]): number {
  return Math.min(...memberPacesMs);
}

/**
 * Varje medlem har sitt eget steg och sin egen fas (§ Takten 3 + Anders beslut
 * 2026-12-20: "sällskap går i samma fart men inte i samma steg"). phase ∈ [0,1).
 */
export function individualStepPhase(rand: () => number): number {
  return rand();
}

// --- Trottoarpolitik --------------------------------------------------------

/** Varje människa håller sin sidoposition på trottoaren inom ±0,6 m. */
export const SIDE_JITTER_M = 0.6;

/** Minimiavstånd framåt till nästa person (den som går fortare går om). */
export const MIN_SPACING_FORWARD_M = 1.2;

// --- Skalan — riktiga mått (meter) ------------------------------------------

/** Foodtruckens mått enligt D19 § Skalan + Anders beslut 2026-12-20 (vagnens
 *  mått gäller foodtrucken; vinbaren är ett hus och ska inte dela dessa). */
export const FOODTRUCK_DIMS = {
  length: 6.5,
  width: 2.4,
  height: 3.0,
  cabHeight: 1.7,
  hatchWidth: 3.4,
  hatchBottom: 1.1,  // över marken
  hatchTop: 2.05,
  counterHeight: 1.1,
  awningProjection: 0.9
} as const;

/** Vuxen- och barnhöjder (D19 § Skalan, matchar ORDER 057 tolerensband). */
export const PERSON = {
  adultHeight: [1.55, 1.9] as const,
  childHeight: [1.0, 1.3] as const,
  shoulderWidth: 0.5
} as const;

/** Kön vid luckan: 0,8–0,9 m mellan personerna → fyra i kö = ~2,55 m (lika
 *  långt som vagnens längsida). */
export const QUEUE_SPACING_M: readonly [number, number] = [0.8, 0.9];

/** Gatubredd per klassificering (Anders beslut 2026-12-20, öppen fråga 2).
 *  Källa: kartdatans väg-taggar i content/villageNetwork.ts. Spelet läser
 *  bredden ur denna tabell, inte ur D19:s förslag (6/2). */
export const STREET_WIDTH_M = {
  huvudgata: 7.0,    // major: through-traffic + sidewalks
  lokalgata: 5.0,    // local: residential + sidewalks
  gangvag: 2.5,      // pedestrian-only
  trottoar: 2.0      // walkway alongside a street
} as const;

/** Övrig inventarie — lyktstolpe, bänk, bord, träd (D19 § Skalan). */
export const INVENTORY = {
  lyktstolpe: { height: 4.5 },
  bank: { length: 1.6, seatHeight: 0.45 },
  bord: { diameter: 0.8 },
  trad: { height: 6.0 }
} as const;

// --- 3D-detaljnivå ----------------------------------------------------------

/** 300–600 trianglar per figur (Anders beslut 2026-12-20, öppen fråga 5).
 *  Mål-fönstret för budget-check: `trianglesPerFigure ∈ [300, 600]`. */
export const TRIANGLE_BUDGET: readonly [number, number] = [300, 600];
