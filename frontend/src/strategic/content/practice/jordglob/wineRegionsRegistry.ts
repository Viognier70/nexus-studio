// ORDER 411b Punkt 5 (Anders 2026-12-27) — register över distrikt och
// underdistrikt per vinland.
//
// Namnen är offentliga ursprungsbeteckningar. Geometrier (polygoner)
// införs i följdorder från EU PDO-databasen (Candiago m.fl. 2022,
// CC BY 4.0) och UC Davis AVA (CC0). Tills dess använder spelet listan
// här för att visa distrikten + underdistrikten i jordglobens zoom-vy
// som text, utan karta.

import wineRegions from './data/wine-regions.json';

export interface SubDistrict {
  id: string;
  nameSv: string;
  nameEn: string;
}

export interface District {
  id: string;
  nameSv: string;
  nameEn: string;
  subs: SubDistrict[];
}

export interface CountryRegions {
  nameSv: string;
  nameEn: string;
  source: string;
  districts: District[];
}

interface WineRegionsFile {
  note?: string;
  sources?: Record<string, { citation?: string; url?: string; doi?: string; dataDoi?: string; license?: string }>;
  countries: Record<string, CountryRegions>;
}

const DATA: WineRegionsFile = wineRegions as unknown as WineRegionsFile;

export const WINE_REGION_SOURCES = DATA.sources ?? {};

export function countryRegions(countryId: string): CountryRegions | null {
  return DATA.countries[countryId] ?? null;
}

export function hasCountryRegions(countryId: string): boolean {
  return !!DATA.countries[countryId];
}

/** Totalt antal distrikt + underdistrikt för ett land (för rapportering). */
export function regionCount(countryId: string): { districts: number; subs: number } {
  const c = DATA.countries[countryId];
  if (!c) return { districts: 0, subs: 0 };
  let subs = 0;
  for (const d of c.districts) subs += d.subs.length;
  return { districts: c.districts.length, subs };
}

export function listCountriesWithRegions(): string[] {
  return Object.keys(DATA.countries);
}
