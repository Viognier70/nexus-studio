// ORDER 409 Del 4 (Anders 2026-12-26) — innehållsregister för övning + prov.
//
// Uppgifterna ligger i datafiler (en per underkategori) som kan fyllas på
// utan kodändring.
//
// Anders beslut 2026-12-26 (iter 6): de sju frågor Claude tidigare skrev i
// datafilerna godkänns inte. Claude skriver frågorna, Anders granskar. Tills
// Anders har godkänt visas underkategorierna som "Kommer snart" och
// uppgifterna serveras INTE i övning eller prov. Filerna behålls med
// `approved: false` som mall för formatet.
//
// Filtret `approved === true` är själva kontrollen. Lägg aldrig en uppgift
// i provet eller övningen utan att den är approved.

import stensotaVinlander from './data/stensota-vinlander.json';
import gastteaterBestick from './data/gastteater-bestick.json';
import stensotaProvning from './data/stensota-provning.json';
import stensotaOvrigaDrycker from './data/stensota-ovriga-drycker.json';
import stensotaGlas from './data/stensota-glas.json';
import gastteaterDukning from './data/gastteater-dukning.json';
import gastteaterGastbemotande from './data/gastteater-gastbemotande.json';
import type { AnyTask } from '../../ui/practice/forms/types';

/** Shape of a JSON data file. */
interface TaskDataFile {
  subcategoryId: string;
  note?: string;
  tasks: AnyTask[];
}

const FILES: TaskDataFile[] = [
  stensotaVinlander as unknown as TaskDataFile,
  gastteaterBestick as unknown as TaskDataFile,
  stensotaProvning as unknown as TaskDataFile,
  stensotaOvrigaDrycker as unknown as TaskDataFile,
  stensotaGlas as unknown as TaskDataFile,
  gastteaterDukning as unknown as TaskDataFile,
  gastteaterGastbemotande as unknown as TaskDataFile
];

const BY_SUBCATEGORY = new Map<string, AnyTask[]>();
for (const f of FILES) {
  BY_SUBCATEGORY.set(f.subcategoryId, f.tasks);
}

/** Alla uppgifter för en underkategori — inklusive icke-godkända (för
 * valideringar och mall-ändamål). Används INTE för att välja uppgifter
 * i prov eller övning. */
export function allTasksFor(subcategoryId: string): AnyTask[] {
  return BY_SUBCATEGORY.get(subcategoryId) ?? [];
}

/** Godkända uppgifter för en underkategori. Används i övning och prov. */
export function tasksFor(subcategoryId: string): AnyTask[] {
  return (BY_SUBCATEGORY.get(subcategoryId) ?? []).filter((t) => t.approved === true);
}

/** Alla uppgifter i registret, inklusive icke-godkända. */
export function allTasks(): AnyTask[] {
  const out: AnyTask[] = [];
  for (const [, ts] of BY_SUBCATEGORY) out.push(...ts);
  return out;
}

/** Finns det en godkänd uppgift i underkategorin? Används för att visa
 * "Kommer snart" i grid-kortet. Icke-godkända uppgifter räknas INTE som
 * innehåll. */
export function hasApprovedContent(subcategoryId: string): boolean {
  const ts = BY_SUBCATEGORY.get(subcategoryId);
  if (!ts) return false;
  return ts.some((t) => t.approved === true);
}

/** Bakåtkompatibelt alias, numera samma som `hasApprovedContent`. */
export const hasContent = hasApprovedContent;
