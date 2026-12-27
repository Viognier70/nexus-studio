// ORDER 410 Del 5.2 (Anders 2026-12-26) — Bokslutet visar hur många gäster
// som gick till varje konkurrent och det viktigaste skälet (pris, rykte eller
// meny), enligt det som simuleringen redan räknar.
//
// Läser från sim/village.ts `whereGuestsWent(state)` som ger per gäst-typ
// vilken krog (venue) som flest valde och varför. Aggregerar per rival-id.
// Skälen mappas från ChoiceReason (`taste|stars|price|quality`) till pris/
// rykte/meny per briefen.
//
// Simuleringen rörs inte. Är en visningslayer.

import { whereGuestsWent, type ChoiceReason } from '../../sim/village';
import type { SimulationState } from '../types';

export type RivalReason = 'pris' | 'rykte' | 'meny';

export interface RivalRow {
  rivalId: string;
  /** Antal gäst-typer där rivalen var topp. Bruttovikt — simuleringen räknar
   *  andelar, inte absoluta gäst-tal per rival. Flaggas som tal utan enhet. */
  topPickedBy: number;
  /** Viktigaste skälet (den vanligaste ChoiceReason där rivalen vann). */
  mainReason: RivalReason;
  /** Flagga om vi inte har en koppling till ett absolut gäst-antal. */
  flagged?: string;
}

const REASON_MAP: Record<ChoiceReason, RivalReason> = {
  taste: 'meny',
  stars: 'rykte',
  price: 'pris',
  quality: 'meny'  // kvalitet räknas som meny (ingredienser + hela måltiden)
};

export function rivalsBokslut(state: SimulationState): RivalRow[] {
  const { rows } = whereGuestsWent(state);
  const byRival = new Map<string, { count: number; reasons: Map<RivalReason, number> }>();
  for (const r of rows) {
    if (r.topId === 'PLAYER_VENUE') continue; // spelaren själv räknas inte som rival
    const entry = byRival.get(r.topId) ?? { count: 0, reasons: new Map() };
    entry.count += 1;
    const reason = REASON_MAP[r.reason];
    entry.reasons.set(reason, (entry.reasons.get(reason) ?? 0) + 1);
    byRival.set(r.topId, entry);
  }
  const out: RivalRow[] = [];
  for (const [rivalId, info] of byRival.entries()) {
    let mainReason: RivalReason = 'meny';
    let best = 0;
    for (const [r, n] of info.reasons.entries()) {
      if (n > best) { best = n; mainReason = r; }
    }
    out.push({
      rivalId,
      topPickedBy: info.count,
      mainReason,
      flagged: 'absolut gäst-antal per rival inte modellerat (simuleringen räknar andelar)'
    });
  }
  // Sortera efter antal gäst-typer som valde rivalen, fallande.
  out.sort((a, b) => b.topPickedBy - a.topPickedBy);
  return out;
}
