// ORDER 360F2 (Anders 2026-12-07) — prissättningen som löfte.
//
// Grundpriset per rätt finns i DISHES[].suggestedPrice. Spelaren kan sätta sitt
// eget pris inom PRICE_BAND (±40 %); priset lagras i economy.menuPrices[dishId].
// Reglerna:
//   - clampPrice tvingar priset in i bandet och avrundar till närmaste 10 kr.
//   - dishPrice returnerar det satta priset om det finns, annars grundpriset.
//   - priceBandSek ger min- och max-pris för en viss rätt (spelartextad som
//     "pris mellan 60 kr och 140 kr" eller liknande).

import { PRICE_BAND } from './balance';
import { findDish } from '../strategic/simulation/m4Catalogue';
import type { EconomyState } from './economy';

/** Pris-intervallet för en rätt: [min, max] i kronor. */
export function priceBandSek(dishId: string): { min: number; max: number; suggested: number } | null {
  const d = findDish(dishId);
  if (!d) return null;
  return {
    min: Math.round(d.suggestedPrice * PRICE_BAND.minMultiplier),
    max: Math.round(d.suggestedPrice * PRICE_BAND.maxMultiplier),
    suggested: d.suggestedPrice
  };
}

/** Clampa till bandet och kvantisera till närmaste stepSek. */
export function clampPrice(dishId: string, priceSek: number): number {
  const band = priceBandSek(dishId);
  if (!band) return priceSek;
  const step = PRICE_BAND.stepSek;
  const quant = Math.round(priceSek / step) * step;
  return Math.max(band.min, Math.min(band.max, quant));
}

/** Spelarens valda pris (eller grundpriset). */
export function dishPrice(economy: Pick<EconomyState, 'menuPrices'>, dishId: string): number {
  const custom = economy.menuPrices?.[dishId];
  const band = priceBandSek(dishId);
  if (!band) return custom ?? 0;
  return custom != null ? clampPrice(dishId, custom) : band.suggested;
}
