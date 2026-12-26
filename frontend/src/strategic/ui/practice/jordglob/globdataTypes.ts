// ORDER 409 iter 6 (Anders 2026-12-26) — typer för `public/assets/jordglob/globdata.json`.
//
// Filen är producerad av Designs D21 del 3 v3 (`globdata.py` + Natural
// Earth). Den har två nivåer:
//
// 1. Jordglobsnivå: `points`, `world`, `nWine` — alla 78 vinländer +
//    tre små-landspunkter (Malta, Mauritius, Luxemburg).
// 2. Frankrike-specifikt: `france`, `districts`, `subs`, `villages` —
//    platshållare för det ena land där prototypen visar hela zoom-vägen.
//    När fler länder har distrikt läggs de till som `districts.<countryId>`
//    senare (se LICENSES_JORDGLOB.md).

export type Lon = number;
export type Lat = number;

export type GeoJsonPolygon = { type: 'Polygon'; coordinates: number[][][] };
export type GeoJsonMultiPolygon = { type: 'MultiPolygon'; coordinates: number[][][][] };
export type GeoJsonGeom = GeoJsonPolygon | GeoJsonMultiPolygon;

export interface GlobdataCountry {
  id: string;
  n: [string, string]; // [sv, en]
  w: 0 | 1;
  st: string; // 'ny' | 'ovad' | 'svag' | 'saker' | ''
  g: GeoJsonGeom;
}

export interface GlobdataPoint {
  id: string;
  n: [string, string];
  p: [Lon, Lat];
  st: string;
}

export interface GlobdataRegion {
  n: [string, string]; // [sv, en]
  g: GeoJsonGeom;
  c: [Lon, Lat]; // centroid
}

export interface Globdata {
  points: GlobdataPoint[];
  nWine: number;
  world: GlobdataCountry[];
  /** Specialfallet Frankrike — landsgräns i hög upplösning. */
  france: GeoJsonGeom;
  /** Huvuddistrikt i Frankrike (bourgogne, bordeaux, …). */
  districts: Record<string, GlobdataRegion>;
  /** Underdistrikt i Bourgogne (nuits, beaune, …). */
  subs: Record<string, GlobdataRegion>;
  /** Byar i Côte de Nuits (gevrey, morey, …). */
  villages: Record<string, GlobdataRegion>;
}
