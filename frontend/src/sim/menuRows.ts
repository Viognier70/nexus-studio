// ORDER 350C2 (Anders 2026-12-03) — menyraderna: en rad öppnas av medalj + nivå, och dess
// effekter (balance.ts MENU_ROWS[].billFactor och costFactor) multipliceras in i vagnens och
// vinbarens revenue-räkning. Tills ett UI finns väljs de öppnade raderna automatiskt upp till
// slot-gränsen (vagnen 3, vinbaren 4).

import type { SimulationState } from '../strategic/types';
import { MEDAL_LEVELS, MENU_ROWS } from './balance';
import { calendarFor } from './calendar';

// Lokal kopia av tillSek-formeln (strategic/simulation/eveningEconomy.ts) för att
// undvika cirkelberoende: sim/menuRows.ts → eveningEconomy.ts → sim/*.ts. Samma
// semantik: kvällskassan = state.revenue sedan servicen började, annars day.tillAtClose.
function tonightRevenueSek(state: SimulationState): number {
  const start = state.day.revenueAtServiceStart;
  if (start === null || start === undefined) return state.day.tillAtClose ?? 0;
  return state.revenue - start;
}

type MenuRow = typeof MENU_ROWS.vagnen[number] | typeof MENU_ROWS.vinbaren[number];

function medalRank(level: string | undefined): number {
  return level ? (MEDAL_LEVELS as readonly string[]).indexOf(level) + 1 : 0;
}

function rowUnlocked(state: SimulationState, row: MenuRow): boolean {
  const reqs = Array.isArray(row.requires) ? row.requires : [row.requires];
  return reqs.every((r) => medalRank(state.medals[r.pavilion as keyof typeof state.medals]) >= medalRank(r.level));
}

// ORDER 391E — en rad med weekdayGate='weekend' är bara aktiv fredag och lördag.
function rowActiveThisDay(state: SimulationState, row: MenuRow): boolean {
  const gate = (row as { weekdayGate?: string }).weekdayGate;
  if (!gate) return true;
  const w = calendarFor(state.day.dayNumber).weekday;
  if (gate === 'weekend') return w === 'fri' || w === 'sat';
  return true;
}

/** Rader som är öppna och på menyn. Spelarens val från `economy.menuRows[kind]` först; annars de
 *  första slotCount öppna raderna (auto). */
export function effectiveMenuRows(state: SimulationState, kind: 'vagnen' | 'vinbaren'): readonly MenuRow[] {
  const all = MENU_ROWS[kind] as readonly MenuRow[];
  const slots = kind === 'vagnen' ? MENU_ROWS.vagnenSlots : MENU_ROWS.vinbarenSlots;
  const chosen = state.economy?.menuRows?.[kind] ?? null;
  const unlocked = all.filter((r) => rowUnlocked(state, r));
  if (chosen && chosen.length > 0) {
    // Behåll ordningen i chosen; bara de som är öppna och aktiva i dag; max slots.
    return chosen
      .map((id) => unlocked.find((r) => r.id === id))
      .filter((r): r is MenuRow => !!r && rowActiveThisDay(state, r))
      .slice(0, slots);
  }
  return unlocked.filter((r) => rowActiveThisDay(state, r)).slice(0, slots);
}

/** Produkten av billFactor över aktiva rader. 1 om inga rader. */
export function menuRowsBillFactor(state: SimulationState, kind: 'vagnen' | 'vinbaren'): number {
  return effectiveMenuRows(state, kind).reduce((f, r) => f * r.billFactor, 1);
}

/** Produkten av costFactor över aktiva rader. */
export function menuRowsCostFactor(state: SimulationState, kind: 'vagnen' | 'vinbaren'): number {
  return effectiveMenuRows(state, kind).reduce((f, r) => f * r.costFactor, 1);
}

/** ORDER 350Q (Anders 2026-12-04) — är en specifik menyrad aktiv just nu?
 *  Används av allergihanteringen (vagnen-allergener) för att ge gäster med allergi vagnen-liknande
 *  effekt: ryktet rörs inte vid "inget passar"-fall, sällskapet stannar kvar.  */
export function menuRowActive(state: SimulationState, kind: 'vagnen' | 'vinbaren', rowId: string): boolean {
  return effectiveMenuRows(state, kind).some((r) => r.id === rowId);
}

/** ORDER 370B.4 (Anders 2026-12-09) — en rad per aktiv menyrad i kvällens resultat.
 *  Antal = antal betalda notor i kväll (varje bill får del av raderna när de är aktiva).
 *  Extra kronor = (billFactor - 1) × genomsnittsnotan × antal; en interpreterbar uppskattning
 *  av den intäkt raden stod för utöver baslinjen. billFactor < 1 ger negativ extra (billigare
 *  rätt drar ner notan men lockar sin gästgrupp — extra-värdet visar hur mycket notan sjönk).
 */
export interface MenuRowBreakdownEntry {
  id: string;
  name: string;
  count: number;
  extraSek: number;
}

export function menuRowBreakdown(state: SimulationState, kind: 'vagnen' | 'vinbaren'): MenuRowBreakdownEntry[] {
  const rows = effectiveMenuRows(state, kind);
  const bills = state.day.billsTonight ?? 0;
  if (bills <= 0 || rows.length === 0) return [];
  // Kvällens totala intäkt i kronor — samma formel som tillSek, inline för att
  // undvika cirkelberoende.
  const revSek = tonightRevenueSek(state);
  const avgBill = bills > 0 ? revSek / bills : 0;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    count: bills,
    extraSek: Math.round((r.billFactor - 1) * avgBill * bills)
  }));
}
