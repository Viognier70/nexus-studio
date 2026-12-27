// ORDER 166 §2 — konkurrenter som data + shareFactor-beräkning.
//
// Fyra NPC-verksamheter i Grythyttan som drar från samma ankomstström
// som spelaren. Varje konkurrent bär namn, verksamhetsklass, rykte och
// en byggnad ur ORDER 164:s kandidatlistor. Inte fler än nödvändigt —
// varje monterad klass (kvarterskrogen, ölkrogen, vinbaren) ska ha
// någon att mäta sig mot per §2.1.
//
// Ingen simulering: `reputation` är författad data, inte något som
// körs (§3 explicit). Ingen personal, ingen meny, ingen kassa. Rendering
// skjuts till egen order — dessa nämns aldrig i vyn.
//
// **shareFactor** i `arrivals.ts` läser den här modulens
// `computeShareFactor(playerReputation, playerClass, competitors)` och
// multiplicerar in i `perMinute`-kedjan. Bandet är avgränsat per
// SHARE_FACTOR_FLOOR / SHARE_FACTOR_CEIL nedan — en dålig start ska
// inte bli en spiral utan väg tillbaka (§2.2 tredje punkten).

import type { BusinessClass } from '../business/businessClass';

export interface Competitor {
  id: string;
  name: string;
  businessClass: BusinessClass;
  /** Rykte 0..1, samma skala som spelarens `state.reputation`.
      ORDER 167: kan röra sig per `motion` nedan. Startvärdet är
      baseline mot vilken NPC:n driver tillbaka. */
  reputation: number;
  /** OSM way-id ur ORDER 164:s kandidatlistor — byggnaden som
      konkurrenten "bor" i, för framtida rendering. Inte konsumerad
      av sim-lagret; hålls som data för spårbarhet. */
  buildingId: string;
  /**
   * ORDER 167 §2 — konkurrentens rörelsemodell. Rörelsen förklaras i
   * en mening: **konkurrenten driver mot ett mål som förskjuts av
   * spelarens rykte, med per-NPC lärhastighet, clamp:at till ett
   * per-NPC rimlighetsband.**
   *
   * `target(day) = baseline + adaptSensitivity × (playerReputation − baseline)`
   * `next(day)   = clamp(current + learnRate × (target − current), MOTION_FLOOR, MOTION_CEIL)`
   *
   * - `baseline` — NPC:ns "naturliga" nivå. Om spelaren försvinner (rykte
   *   = baseline) driver konkurrenten tillbaka hit.
   * - `adaptSensitivity` (0..1) — hur mycket NPC:n "sneglar på spelaren".
   *   Känslig konkurrent: värdet högt, målet dras med spelaren. Trög
   *   konkurrent: värdet lågt, målet ligger nära baseline.
   * - `learnRate` (0..1) — hur snabbt NPC:n rör sig mot sitt mål per
   *   dag. Trög NPC: låg learnRate, ändras långsamt. Snabb NPC: hög
   *   learnRate.
   *
   * §2.3-krav (fältet ska vara olika): minst en trög (låg learnRate)
   * och minst en känslig (hög adaptSensitivity) i AI_COMPETITORS.
   */
  motion: {
    baseline: number;
    adaptSensitivity: number;
    learnRate: number;
  };
}

// ---------- bandet ----------

/**
 * Undre gräns för shareFactor. En spelare med rykte 0 mot ett fält av
 * NPC:er med rykte 1 kappas hit, inte längre — annars blir en dålig
 * start en spiral utan väg tillbaka (ORDER 166 §2.2). Motsvarar att
 * ~55 % av ankomstströmmen fortfarande når spelaren även i värsta
 * konkurrensläge. Kombinerat med reputationArrivalMultiplier-golvet
 * (0.6) betyder det att ett katastrofalt rykte drar en ankomstström
 * på ca 0.55 × 0.6 = 33 % av bas-nivån — märkbart, men inte tom.
 */
export const SHARE_FACTOR_FLOOR = 0.55;

/**
 * Övre gräns för shareFactor. En spelare med rykte 1 mot ett fält av
 * NPC:er med rykte 0 kappas hit. Motsvarar att spelaren drar 40 %
 * fler gäster än field-baseline när hen är klart bäst. Kombinerat
 * med reputationArrivalMultiplier-taket (1.4) blir absolut peak
 * ca 1.4 × 1.4 = ~2× baslinjen — signal utan att bli meningslöst
 * enkelt (peak innebär också att spelaren redan har rep=1, vilket
 * i sig är svårt).
 */
export const SHARE_FACTOR_CEIL = 1.4;

/** Neutralvärde — spelaren ligger i mitten av fältet. */
export const SHARE_FACTOR_NEUTRAL = 1.0;

// ---------- ORDER 167 — rörelsemodellens clamp-band ----------

/**
 * Undre rimlighetsgräns för en konkurrents rykte. Under detta räknas
 * NPC:n praktiskt taget som frånvarande. §DoD 3-krav (ORDER 167):
 * en konkurrent som driver mot noll är inte längre konkurrent — bandet
 * håller.
 */
export const MOTION_REP_FLOOR = 0.30;

/**
 * Övre rimlighetsgräns. En konkurrent som driver mot 1,0 blir en
 * osårbar rival som spelaren inte kan komma i närheten av — hela
 * poängen med ORDER 166:s SHARE_FACTOR_CEIL skulle förloras. Bandet
 * håller så fältet finns kvar som något spelaren kan mäta sig mot.
 */
export const MOTION_REP_CEIL = 0.85;

// ---------- klass-närhet (§2.3) ----------

/**
 * En kvarterskrog konkurrerar hårdare med en annan kvarterskrog än
 * med ett gästgiveri (§2.3). Vikten är hur mycket den andra klassens
 * rykte påverkar spelarens shareFactor:
 *
 *   1.0 = samma klass — full konkurrens om samma gäster
 *   0.6 = närbesläktad (mat/dryck-tyngd i samma spann)
 *   0.4 = perifer överlappning
 *   0.2 = olika tempo / anledning att komma
 *
 * Matrisen är författad på Vision Owner-nivå per §2.3 —
 * "hur mycket avgörs av den som bygger". Tal-magnituden är kalibrerad
 * så att en spelare-kvarterskrog vs 2 kvarterskrogar + 1 vinbar
 * ger tydligt annat utfall än vs 3 gästgiverier. Testet i
 * `competitors.test.ts` bevisar det (§DoD 5).
 */
const CLASS_SIMILARITY: Record<BusinessClass, Record<BusinessClass, number>> = {
  kvarterskrogen: {
    kvarterskrogen: 1.0,
    ölkrogen:       0.6,
    vinbaren:       0.4,
    gästgiveriet:   0.5,
    foodtrucken:    0.4
  },
  ölkrogen: {
    kvarterskrogen: 0.6,
    ölkrogen:       1.0,
    vinbaren:       0.7,
    gästgiveriet:   0.4,
    foodtrucken:    0.3
  },
  vinbaren: {
    kvarterskrogen: 0.4,
    ölkrogen:       0.7,
    vinbaren:       1.0,
    gästgiveriet:   0.4,
    foodtrucken:    0.2
  },
  gästgiveriet: {
    kvarterskrogen: 0.5,
    ölkrogen:       0.4,
    vinbaren:       0.4,
    gästgiveriet:   1.0,
    foodtrucken:    0.3
  },
  foodtrucken: {
    kvarterskrogen: 0.4,
    ölkrogen:       0.3,
    vinbaren:       0.2,
    gästgiveriet:   0.3,
    foodtrucken:    1.0
  }
};

export function classSimilarity(
  playerClass: BusinessClass,
  competitorClass: BusinessClass
): number {
  return CLASS_SIMILARITY[playerClass][competitorClass];
}

// ---------- fältet ----------

/**
 * AI-drivna NPC-verksamheter. Fyra st: två kvarterskrogar (spelet
 * börjar oftast där, alltså två rivaler i samma klass), en ölkrog,
 * en vinbar. Ryktena spridda 0,50–0,70 så field-genomsnittet ligger
 * nära default-spelarrykte 0,60 — shareFactor för en median-spelare
 * blir därmed nära 1,0.
 *
 * **Byggnadsvalen är preliminära och omprövbara.** Tabellen nedan
 * dokumenterar valen och deras grund. `buildingId` renderas inte i
 * dag — id:t hålls som data för att en framtida rendering-order har
 * en startpunkt. **Vilka byggnader konkurrenterna faktiskt bor i är
 * Vision Owner-beslut som skjuts till den ordern**; ORDER 166 valde
 * bara footprints som passerar ORDER 164:s OBB-fits-test för
 * respektive klass. Ingen gestaltningsbedömning gjord här; ingen
 * närhet-till-spelaren-viktning; ingen historisk läslighet.
 *
 * | NPC-id                     | Klass          | Rykte | Byggnad          | Motiv (bara storlek) |
 * |----------------------------|----------------|-------|------------------|----------------------|
 * | `npc-kvarnkrogen`          | kvarterskrogen | 0,55  | `w611766162`     | 58,95 × 12,78 m (ORDER 164, `yes`) |
 * | `npc-prästgatans-krog`     | kvarterskrogen | 0,70  | `w611624852`     | 55,72 × 15,53 m (ORDER 164, `yes`) |
 * | `npc-bergsmansöl`          | ölkrogen       | 0,50  | `w870510857`     | 47,55 × 14,24 m (ORDER 164, `residential`) |
 * | `npc-torgets-vinkällare`   | vinbaren       | 0,65  | `w870510863`     | 49,92 × 19,46 m (ORDER 164, `residential`) |
 *
 * Ändra en rad om senare mätning eller Vision Owner-beslut motiverar
 * det. Radens `id` är namnnyckel; `reputation` är författad; `buildingId`
 * är kandidatens OSM-way. Alla fyra fält är omprövbara utan att
 * shareFactor-beräkningen behöver ändras.
 */
export const AI_COMPETITORS: readonly Competitor[] = [
  // Kvarnkrogen — TRÖG konkurrent (§2.3). Låg learnRate + låg
  // adaptSensitivity: gör lite, sneglar knappt. Rör sig men i
  // sköldpaddstempo. Spelaren kan förbi men driften tillbaka mot
  // baseline är seg — historisk närvaro som håller emot.
  // ORDER 411d (Anders 2026-12-27) — val 2: buildingIds valda så alla fyra
  // skyltar landar i HUD-fri zon på 1280×720 byn-vyn. Tidigare val stod
  // bakom vänster/höger paneler eller i top-banners. Pixel-projektionen
  // (sx ≈ 2.43·x + 0.81·z + 140, sy ≈ −0.30·x + 1.69·z + 179) har mätts
  // mot debug-projektion i RivalDisplays → body.dataset.rivalProj. Mål:
  // skärmkoordinater x∈[400,900], y∈[260,500], spridda minst 150 px.
  {
    id: 'npc-kvarnkrogen',
    name: 'Kvarnkrogen',
    businessClass: 'kvarterskrogen',
    reputation: 0.55,
    buildingId: 'w193810925', // centroid (103.8, 87.9), 110 sqm → skärm (463, 297)
    motion: { baseline: 0.55, adaptSensitivity: 0.20, learnRate: 0.02 }
  },
  {
    id: 'npc-prästgatans-krog',
    name: 'Prästgatans krog',
    businessClass: 'kvarterskrogen',
    reputation: 0.70,
    buildingId: 'w193810965', // centroid (267.7, 108.1), 91 sqm → skärm (878, 282)
    motion: { baseline: 0.70, adaptSensitivity: 0.55, learnRate: 0.07 }
  },
  {
    id: 'npc-bergsmansöl',
    name: 'Bergsmansöl',
    businessClass: 'ölkrogen',
    reputation: 0.50,
    buildingId: 'w193810948', // centroid (230.9, 140.5), 135 sqm → skärm (815, 348)
    motion: { baseline: 0.50, adaptSensitivity: 0.85, learnRate: 0.12 }
  },
  {
    id: 'npc-torgets-vinkällare',
    name: 'Torgets vinkällare',
    businessClass: 'vinbaren',
    reputation: 0.65,
    buildingId: 'w193810967', // centroid (115.1, 163.5), 164 sqm → skärm (552, 421)
    motion: { baseline: 0.65, adaptSensitivity: 0.40, learnRate: 0.05 }
  }
] as const;

/**
 * @deprecated Använd `AI_COMPETITORS`. Alias hålls så följdscript
 * (framtidens `order166-*.mjs`, extern-testkod) inte bryter samtidigt
 * som namnet flyttas till det tydligare AI_COMPETITORS. Radera vid
 * nästa passage genom den här filen om ingen konsument dyker upp.
 */
export const COMPETITORS = AI_COMPETITORS;

// ---------- shareFactor ----------

/**
 * Ryktes-golv för divisionen så en NPC med rykte 0 inte ger en
 * oändlig kvot. Väljs lågt (0,05) — vid rykte under detta räknas
 * konkurrenten praktiskt taget som frånvarande. Motsvarar att en
 * verksamhet ingen känner till inte drar gäster ens från sitt eget
 * kvarter.
 */
const REPUTATION_EPS = 0.05;

/**
 * Formen: **ratio mot vägd fältgenomsnitt**, klippt mot bandet.
 *
 *   shareFactor = clamp(
 *     (playerRep + eps) / (weightedFieldRep + eps),
 *     FLOOR, CEIL
 *   )
 *
 * `weightedFieldRep` = sum(competitor.reputation × classSimilarity) /
 *                       sum(classSimilarity). En kvarterskrog i
 *                       spelaren mäts alltså tyngre mot en annan
 *                       kvarterskrog än mot ett gästgiveri.
 *
 * Vid tomt fält (inga konkurrenter) returneras SHARE_FACTOR_NEUTRAL —
 * ingen jämförelse går att göra, spelaren står ensam.
 *
 * Vid identiskt fält (alla NPC:er har samma rykte som spelaren)
 * returneras 1,0 — spelaren ligger i mitten och drar sin egen
 * andel av ankomstströmmen som förut.
 *
 * Vid extremer klipps mot FLOOR / CEIL. En återhämtning ur golvet
 * behöver bara komma över den nedre klipp-tröskeln för att
 * shareFactor ska börja stiga igen — spiralen är därför inte
 * asymptotisk.
 */
export function computeShareFactor(
  playerReputation: number,
  playerClass: BusinessClass,
  competitors: readonly Competitor[] = AI_COMPETITORS
): number {
  if (competitors.length === 0) return SHARE_FACTOR_NEUTRAL;

  let weightedSum = 0;
  let totalWeight = 0;
  for (const c of competitors) {
    const w = classSimilarity(playerClass, c.businessClass);
    weightedSum += c.reputation * w;
    totalWeight += w;
  }
  if (totalWeight === 0) return SHARE_FACTOR_NEUTRAL;

  const weightedFieldRep = weightedSum / totalWeight;
  const ratio =
    (playerReputation + REPUTATION_EPS) /
    (weightedFieldRep + REPUTATION_EPS);

  return Math.max(
    SHARE_FACTOR_FLOOR,
    Math.min(SHARE_FACTOR_CEIL, ratio)
  );
}

/**
 * Diagnos-helpers för DevPanel: läs bandsträffar utan att räkna om
 * hela shareFactor i renderaren.
 */
export function shareFactorAtFloor(f: number): boolean {
  return f <= SHARE_FACTOR_FLOOR + 1e-6;
}
export function shareFactorAtCeiling(f: number): boolean {
  return f >= SHARE_FACTOR_CEIL - 1e-6;
}

// ---------- ORDER 167 §2 — rörelsemodell ----------

/**
 * ORDER 167 §2 — en dags rörelse per konkurrent.
 *
 * **Rörelsen i en mening:** konkurrenten driver mot ett mål som
 * förskjuts av spelarens rykte, med per-NPC lärhastighet, clamp:at
 * till ett per-NPC rimlighetsband.
 *
 * Formeln, per NPC:
 *
 *     target = baseline + adaptSensitivity × (playerRep − baseline)
 *     next   = clamp(current + learnRate × (target − current),
 *                    MOTION_REP_FLOOR, MOTION_REP_CEIL)
 *
 * §2.2 spelaren ska inte kunna springa ifrån permanent: fältets
 * medelvärde släpar efter men följer efter (adaptSensitivity > 0).
 * §2.2 taket ska inte bli gummivägg: konkurrenterna når inte 1,0
 * (MOTION_REP_CEIL = 0,85), och spelarens rykte kan alltid överstiga
 * fältet — bara inte oändligt mycket.
 * §2.3 fältet olika: se AI_COMPETITORS-per-rad motion-värden.
 *
 * Pure function. Returnerar ny array; ingen mutation av indata.
 *
 * @param competitors  Nuvarande fält.
 * @param playerReputation  Spelarens rykte den här dagen (0..1).
 * @returns Nytt fält där varje konkurrents `reputation` uppdaterats
 *          efter en dags rörelse.
 */
export function evolveCompetitors(
  competitors: readonly Competitor[],
  playerReputation: number
): Competitor[] {
  return competitors.map((c) => {
    const target =
      c.motion.baseline +
      c.motion.adaptSensitivity * (playerReputation - c.motion.baseline);
    const drift = c.motion.learnRate * (target - c.reputation);
    const next = Math.max(
      MOTION_REP_FLOOR,
      Math.min(MOTION_REP_CEIL, c.reputation + drift)
    );
    return { ...c, reputation: next };
  });
}
