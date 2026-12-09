// ORDER 377 (Anders 2026-12-09) — bildsamlingens index. Översätter imageId → svenskt namn + png-url.
// Manifestet (D13c) ligger i public/assets/d13c/ så Vite serverar PNG:erna som statiska filer.

import bildsamlingen from './bildsamlingen.json';

interface BildItem {
  id: string;
  group: string;
  sv: string;
  en: string;
  svg: string;
  png: string;
}

interface BildGroup {
  id: string;
  sv: string;
  en: string;
  ids: string[];
}

interface BildManifest {
  order: string;
  date: string;
  note: string;
  groups: BildGroup[];
  items: BildItem[];
}

const MANIFEST = bildsamlingen as BildManifest;
const BY_ID = new Map<string, BildItem>(MANIFEST.items.map((i) => [i.id, i]));

/** Svenskt namn för en bild; `unknownId` tillbaka om id:t inte finns. */
export function bildLabelSv(id: string): string {
  return BY_ID.get(id)?.sv ?? id;
}

/** URL till PNG:en (relativt Vite:s public-rot). */
export function bildPngUrl(id: string): string {
  const item = BY_ID.get(id);
  if (!item) return '';
  return `/assets/d13c/${item.png}`;
}
