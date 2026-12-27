// ORDER 411c Punkt 2 (Anders 2026-12-27) — register över GeoJSON-polygoner
// för länder utanför Frankrike (som har egen fr-bourgogne.json).
//
// Data-källor:
//   EU PDO (ITA/ESP/PRT): Candiago m.fl. (2022), CC BY 4.0.
//     Figshare 10.6084/m9.figshare.c.5877659.v1.
//   USA: UC Davis AVA Project, CC0.
//     github.com/UCDavisLibrary/ava.
//   Landsgränser: Natural Earth (public domain).
//
// Polygoner är förenklade (max ~60 pts/ring) så filerna är rimliga att
// ladda i webbläsaren. Detaljnivå räcker för zoom-vyn i jordgloben.

import euRegions from './data/eu-regions.geo.json';
import usRegions from './data/us-regions.geo.json';

export interface GeoJsonGeometry {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: number[][][] | number[][][][];
}

export interface GeoSubDistrict {
  nameSv: string;
  nameEn: string;
  g: GeoJsonGeometry;
}

export interface GeoDistrict {
  nameSv: string;
  nameEn: string;
  g: GeoJsonGeometry;
  subs: Record<string, GeoSubDistrict>;
}

export interface GeoCountry {
  nameSv: string;
  nameEn: string;
  districts: Record<string, GeoDistrict>;
}

interface GeoFile {
  note?: string;
  source?: unknown;
  countries: Record<string, GeoCountry>;
}

const DATA: Record<string, GeoCountry> = {
  ...((euRegions as unknown as GeoFile).countries),
  ...((usRegions as unknown as GeoFile).countries)
};

export function getCountryGeo(countryId: string): GeoCountry | null {
  return DATA[countryId] ?? null;
}

export function hasCountryGeo(countryId: string): boolean {
  return !!DATA[countryId];
}

export function listCountriesWithGeo(): string[] {
  return Object.keys(DATA);
}

/** Antal distrikt + underdistrikt per land (för rapportering). */
export function geoRegionCount(countryId: string): { districts: number; subs: number } {
  const c = DATA[countryId];
  if (!c) return { districts: 0, subs: 0 };
  let subs = 0;
  for (const d of Object.values(c.districts)) subs += Object.keys(d.subs).length;
  return { districts: Object.keys(c.districts).length, subs };
}
