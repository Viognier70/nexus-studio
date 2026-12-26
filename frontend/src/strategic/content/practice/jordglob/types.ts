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
  /** Analogiska provningen väntar på Anders — plats reserverad. */
  analogTasting: null; // FLAGGAD: bestäms av Anders
}

export interface GlobeQuestion {
  id: string;
  regionId: string;
  prompt: { sv: string; en: string };
  /** Analytisk ledtråd — säger var området ligger (ex. "nära floden"). */
  analytical: { sv: string; en: string };
  /** Analogisk ledtråd — liknar en annan plats spelaren lärt känna. */
  analogical: { sv: string; en: string };
  /** Spelarens handling: "snurra, välj plats, bekräfta". */
  action: 'pick' | 'spin';
  /** Rätt svar = regionens id (eller en lista av ok-kandidater). */
  correctRegionIds: string[];
}

export type Grasp = 'full' | 'half' | 'none';

export interface GlobeResult {
  regionId: string;
  pickedRegionId: string | null;
  grasp: Grasp;
}
