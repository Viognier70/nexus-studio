// ORDER 377 §2 (Anders 2026-12-09, D14d) — Inspektionens manifest.
// Felen och lockbetena är utkast tills Campus Grythyttan har granskat dem.

import manifest from './inspektion.json';

export type InspektionAllvar = 'kritisk' | 'allvarlig' | 'mindre';

export interface InspektionPost {
  /** Postens id (matchar SVG-lagret `fel-{id}` / `lock-{id}`). */
  id: string;
  /** Spelartexten (allt är svenska i källan; engelska byggs senare). */
  sv: string;
  en: string;
  /** Förklaringen i facit. */
  forklaring_sv: string;
  forklaring_en: string;
  /** null för lockbeten; `kritisk` | `allvarlig` | `mindre` för fel. */
  allvar: InspektionAllvar | null;
  /** SVG-lagret som tänds när posten är med i omgången (`fel-...` eller `lock-...`). */
  lager: string;
  /** SVG-lagret som släcks samtidigt; null när felet bara läggs till utan motpart. */
  ratt_lager: string | null;
  /** Klickzonens mitt i SVG-koordinater (viewBox 1600×1000). */
  x: number;
  y: number;
  /** Klickzonens radie. */
  r: number;
  /** True för de tre lockbetena som spelaren inte ska klicka på. */
  lockbete: boolean;
  /** `utkast` tills granskad. */
  status: string;
}

interface InspektionManifest {
  version: string;
  status: string;
  kok: string;
  viewBox: readonly number[];
  svg: string;
  omgang: { min: number; max: number; minKritiska: number };
  /** Lager-id-mönster: grund, fel = `fel-{id}`, ratt = `ratt-{id}` (saknas för vissa), lockbete = `lock-{id}`. */
  lager: { grund: string; fel: string; ratt: string; lockbete: string };
  datumtexter: Record<string, string>;
  allvarsnamn: Record<string, Record<string, string>>;
  poster: readonly InspektionPost[];
}

export const INSPEKTION_MANIFEST = manifest as InspektionManifest;

export const INSPEKTION_POSTS: readonly InspektionPost[] = INSPEKTION_MANIFEST.poster;

export const INSPEKTION_FEL: readonly InspektionPost[] = INSPEKTION_POSTS.filter((p) => !p.lockbete);
export const INSPEKTION_LURES: readonly InspektionPost[] = INSPEKTION_POSTS.filter((p) => p.lockbete);

export function inspektionPostById(id: string): InspektionPost | null {
  return INSPEKTION_POSTS.find((p) => p.id === id) ?? null;
}
