// ORDER 414 Del 1 (Anders 2026-12-28) — innehållsregister för övning + prov.
//
// Uppgifterna ligger i datafiler (en per underkategori) som kan fyllas på
// utan kodändring. De 93 frågorna i FRAGOR_OMGANG1_STENSOTA_OCH_TEATERN.md
// är godkända av Anders 2026-12-28, markerade `approved: true`.
//
// Filtret `approved === true` är själva kontrollen. Lägg aldrig en uppgift
// i provet eller övningen utan att den är approved.

import stensotaProvning from './data/stensota-provning.json';
import stensotaDruvsorter from './data/stensota-druvsorter.json';
import stensotaVitikultur from './data/stensota-vitikultur.json';
import stensotaVinifiering from './data/stensota-vinifiering.json';
import stensotaVinlander from './data/stensota-vinlander.json';
import stensotaNyaVarlden from './data/stensota-nya-varlden.json';
import stensotaEtiketter from './data/stensota-etiketter.json';
import stensotaMatDryck from './data/stensota-mat-dryck.json';
import stensotaGlas from './data/stensota-glas.json';
import stensotaOvrigaDrycker from './data/stensota-ovriga-drycker.json';
import gastteaterBestickKuvert from './data/gastteater-bestick-kuvert.json';
import gastteaterGlasBordet from './data/gastteater-glas-bordet.json';
import gastteaterServeringssatt from './data/gastteater-serveringssatt.json';
import gastteaterUppdukning from './data/gastteater-uppdukning.json';
import gastteaterServettbrytning from './data/gastteater-servettbrytning.json';
import gastteaterMenynsSprak from './data/gastteater-menyns-sprak.json';
import gastteaterSpecialkost from './data/gastteater-specialkost.json';
import gastteaterGastensResa from './data/gastteater-gastens-resa.json';
import gastteaterServeringTryck from './data/gastteater-servering-tryck.json';
import type { AnyTask } from '../../ui/practice/forms/types';

/** Shape of a JSON data file. */
interface TaskDataFile {
  subcategoryId: string;
  note?: string;
  tasks: AnyTask[];
}

const FILES: TaskDataFile[] = [
  stensotaProvning as unknown as TaskDataFile,
  stensotaDruvsorter as unknown as TaskDataFile,
  stensotaVitikultur as unknown as TaskDataFile,
  stensotaVinifiering as unknown as TaskDataFile,
  stensotaVinlander as unknown as TaskDataFile,
  stensotaNyaVarlden as unknown as TaskDataFile,
  stensotaEtiketter as unknown as TaskDataFile,
  stensotaMatDryck as unknown as TaskDataFile,
  stensotaGlas as unknown as TaskDataFile,
  stensotaOvrigaDrycker as unknown as TaskDataFile,
  gastteaterBestickKuvert as unknown as TaskDataFile,
  gastteaterGlasBordet as unknown as TaskDataFile,
  gastteaterServeringssatt as unknown as TaskDataFile,
  gastteaterUppdukning as unknown as TaskDataFile,
  gastteaterServettbrytning as unknown as TaskDataFile,
  gastteaterMenynsSprak as unknown as TaskDataFile,
  gastteaterSpecialkost as unknown as TaskDataFile,
  gastteaterGastensResa as unknown as TaskDataFile,
  gastteaterServeringTryck as unknown as TaskDataFile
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
