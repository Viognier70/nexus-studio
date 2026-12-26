// ORDER 409 Del 5 (Anders 2026-12-26) — Jordgloben, sommelierens vinvärld.
//
// Hierarki: land → distrikt → underdistrikt → by eller läge. Varje nivå
// har id, namn (sv/en), geo-polygon (eller punkt för by/läge), och
// barnrelation.
//
// Kartdata samlas i etapper (se LICENSES_JORDGLOB.md). I första iterationen
// finns bara en handfull länder som exempel. Nya länder och regioner läggs
// till utan kodändring genom att lägga JSON-filer i data/ och registrera
// dem i jordglobRegistry.ts.
//
// **ORDER 409 iter 2 (Anders 2026-12-26):** det dubbla greppet och den
// analogiska provningen tas bort ur jordgloben och provningen. Frågorna
// på platsen är vanliga frågor. `GlobeQuestion` har inte längre
// `analytical`/`analogical`/`action`-fält; `Grasp` + `GlobeResult` tas
// bort; `analogTasting`-platshållaren i Region tas bort. Det dubbla
// greppet i kvällens situationer påverkas inte och ligger kvar där.

export type RegionLevel = 'country' | 'district' | 'subdistrict' | 'village';

export interface RegionPoint {
  /** latitud i grader (−90..90) */
  lat: number;
  /** longitud i grader (−180..180) */
  lon: number;
}

export interface RegionPolygon {
  /** array av yttre ringens punkter (kan senare utvidgas med hål). */
  outer: RegionPoint[];
  /** approx: om geometrin är handritad efter textbeskrivning är denna true. */
  approximate?: boolean;
}

export interface Region {
  id: string;
  level: RegionLevel;
  nameSv: string;
  nameEn: string;
  /** Lokalt namn (på ursprungsspråket); används som underrubrik. */
  nameLocal?: string;
  /** Föräldrarens id. Null för land. */
  parentId: string | null;
  /** Polygon för distrikt+. Country också har polygon (landsgräns). */
  polygon?: RegionPolygon;
  /** Punkt för by/läge; också centroid-fallback om polygon saknas. */
  point?: RegionPoint;
  /** Källor för geodata (strängar som refererar till LICENSES_JORDGLOB.md). */
  sources: string[];
  /** Officiell ursprungsbeteckning (DOP, AVA, GI, etc.) och dess regel-id. */
  denomination?: {
    kind: 'DOP' | 'DOC' | 'DOCG' | 'AVA' | 'GI' | 'WofO' | 'IG' | 'VdP' | 'other';
    id: string;
    url?: string;
  };
  /** Land som är för litet för att synas i jordglobens skala (Malta, Mauritius).
   * Får en markering (till exempel ett ljust spot/pin) så spelaren hittar det.
   * ORDER 409 iter 3 (Anders 2026-12-26): NOT för "låg produktion" — bara
   * fysisk storlek. */
  smallCountry?: boolean;
}

/** Vinets väg — åtta ämneskategorier (se VINVARLDEN_JORDGLOBEN.md). */
export type WineTopic =
  | 'plats'          // klimat, jord, läge, höjd
  | 'odling'         // druvsorter, uppbindning, beskärning, hållbar odling
  | 'kallare'        // jäsning, fat, lagring, mousserande, starkvin
  | 'ursprung'       // beteckningar och klassificering
  | 'historia'       // platsens vinhistoria och traditioner
  | 'producenter'    // faktafrågor om verkliga producenter (ORDER 409 beslut 1)
  | 'mat'            // platsens mat och vad som passar till vinerna
  | 'servering';     // temperatur, glas, dekantering, provningsord

export interface GlobeQuestion {
  id: string;
  regionId: string;
  topic: WineTopic;
  prompt: { sv: string; en: string };
  options: { id: string; label: { sv: string; en: string } }[];
  correctOptionIds: string[];
  /** Kort förklaring som visas efter svaret. */
  explanation: { sv: string; en: string };
  /** Källa (Måltidsbiblioteket-referens, officiell myndighetsreferens). */
  source?: string;
  /** Anders godkännande innan frågan får komma med i prov. */
  approved?: boolean;
  flagged?: boolean;
}

/** Enkel resultat-struktur per besvarad jordglobsplats. */
export interface GlobeResult {
  regionId: string;
  pickedRegionId: string | null;
  correct: boolean;
}
