// ORDER 384E (Anders 2026-12-11, A3) — Kvällens prov: one decisive moment per evening.
//
// A3: "Kvällens prov — one decisive moment per evening, from simulation."
// Spelaren ska uppleva ett enda beslut som bär kvällen. Vi gör det här utan
// att bryta den existerande händelsemekaniken (4–6 raketer per kväll, calibrerad
// mot 314-rapportens 2,5× factor): den FÖRSTA planerade situationen för kvällen
// markeras som "kvällens prov". Kedjade följder räknas inte eftersom de är
// konsekvenser av ett tidigare val.
//
// Nästa steg i ordern (väntar på kalibrering): sätt plannedCount = 1 och låt
// personalen hantera resten. Det är en ekonomirefaktor som kräver 20-seeds-
// körning innan den landar. Den här modulen är beslutstabellen som UI:n läser
// idag och reducern kan börja läsa när kalibreringen är klar.

import type { SimulationState } from '../strategic/types';
import type { ActiveIncident, IncidentsState } from './incidents';

/**
 * Är det här raketen kvällens prov? Den första planerade situationen för
 * kvällen (inte kedjad, inte egen/backed) räknas som kvällens prov.
 */
export function isDecisiveMoment(state: SimulationState, active: ActiveIncident | null): boolean {
  if (!active) return false;
  if (active.chained || active.backed) return false;
  const inc = state.incidents;
  if (!inc) return false;
  // Första planerade i loggen vann provet; har det redan kommit är det
  // inte kvällens prov längre. Om loggen är tom är den aktiva den första.
  const firstPlanned = firstPlannedFired(inc);
  if (firstPlanned === null) return true;
  return firstPlanned === active.id;
}

/**
 * Den id som vann kvällens prov, eller null om ingen planerad situation har
 * fått avgöras ännu. Läs den när du vill veta om "kvällens prov" redan är över.
 */
export function decisiveIdSoFar(inc: IncidentsState): string | null {
  return firstPlannedFired(inc);
}

function firstPlannedFired(inc: IncidentsState): string | null {
  for (const r of inc.log) {
    if (r.kind === 'chained' || r.kind === 'backed') continue;
    // En post i loggen betyder att situationen är avgjord.
    return r.id;
  }
  return null;
}
