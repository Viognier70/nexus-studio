// ORDER 409 Del 4 (Anders 2026-12-26) — innehållsregister för övning + prov.
//
// Uppgifterna ligger i datafiler (en per underkategori) som kan fyllas på
// utan kodändring. Denna fil samlar dem och exponerar enkla accessorer.
// Visa en underkategori utan innehåll som "Kommer snart" i stället för
// att dölja den (gjort i PracticeRoom.SubcategoryCard, `data-empty='true'`).

import stensotaVinlander from './data/stensota-vinlander.json';
import gastteaterBestick from './data/gastteater-bestick.json';
import type { AnyTask } from '../../ui/practice/forms/types';

/** Shape of a JSON data file. */
interface TaskDataFile {
  subcategoryId: string;
  note?: string;
  tasks: AnyTask[];
}

const FILES: TaskDataFile[] = [
  stensotaVinlander as TaskDataFile,
  gastteaterBestick as TaskDataFile
];

const BY_SUBCATEGORY = new Map<string, AnyTask[]>();
for (const f of FILES) {
  BY_SUBCATEGORY.set(f.subcategoryId, f.tasks);
}

export function tasksFor(subcategoryId: string): AnyTask[] {
  return BY_SUBCATEGORY.get(subcategoryId) ?? [];
}

export function allTasks(): AnyTask[] {
  const out: AnyTask[] = [];
  for (const [, ts] of BY_SUBCATEGORY) out.push(...ts);
  return out;
}

/** Är det minst en uppgift i underkategorin? Används för att visa
 * "Kommer snart" i grid-kortet. */
export function hasContent(subcategoryId: string): boolean {
  return (BY_SUBCATEGORY.get(subcategoryId)?.length ?? 0) > 0;
}
