// ORDER 360F2 — pris som löfte: band ±40 %, clampning, dishPrice läser spelarens pris.

import { describe, expect, it } from 'vitest';
import { PRICE_BAND } from '../balance';
import { clampPrice, dishPrice, priceBandSek } from '../pricing';

describe('ORDER 360F2 — prisbandet', () => {
  it('bandet är ±40 % kring grundpriset och är kvantiserat till 10 kr', () => {
    const b = priceBandSek('chicken-plate');
    expect(b).not.toBeNull();
    expect(b!.suggested).toBe(175);
    expect(b!.min).toBe(Math.round(175 * PRICE_BAND.minMultiplier));
    expect(b!.max).toBe(Math.round(175 * PRICE_BAND.maxMultiplier));
  });

  it('clampPrice klämmer under och över och kvantiserar', () => {
    expect(clampPrice('chicken-plate', 0)).toBe(Math.round(175 * PRICE_BAND.minMultiplier));
    expect(clampPrice('chicken-plate', 10000)).toBe(Math.round(175 * PRICE_BAND.maxMultiplier));
    // 173 kr → avrundas till 170 kr (steg 10).
    expect(clampPrice('chicken-plate', 173)).toBe(170);
  });

  it('dishPrice returnerar grundpriset när spelaren inte satt något', () => {
    expect(dishPrice({ menuPrices: undefined }, 'chicken-plate')).toBe(175);
    expect(dishPrice({ menuPrices: {} }, 'chicken-plate')).toBe(175);
  });

  it('dishPrice returnerar spelarens pris clampat', () => {
    expect(dishPrice({ menuPrices: { 'chicken-plate': 200 } }, 'chicken-plate')).toBe(200);
    // Utanför bandet → clampas.
    expect(dishPrice({ menuPrices: { 'chicken-plate': 500 } }, 'chicken-plate')).toBe(Math.round(175 * PRICE_BAND.maxMultiplier));
  });

  it('okänd dishId ger null i priceBandSek', () => {
    expect(priceBandSek('nonexistent')).toBeNull();
  });
});
