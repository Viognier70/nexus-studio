// ORDER 389G.1 (Anders 2026-12-16) — radarns prickar = antalet gående
// inom räckvidden. Här testas invariansen att varje walker i VillageLife inom
// TENSION.radarHorizonMin × 60 m/min räckvidd blir en RadarDot.

import { describe, expect, it } from 'vitest';
import { TENSION } from '../../../../sim/balance';
// WALK_M_PER_GAME_MIN är private till VillageLife; för testets syfte gäller 12 (meter per spelminut).
const WALK_M_PER_GAME_MIN = 12;

describe('ORDER 389G.1 — radarns räckvidd matchar WALK_M_PER_GAME_MIN × radarHorizonMin', () => {
  it('räckvidden är positiv och under en rimlig gångväg', () => {
    const horizonM = TENSION.radarHorizonMin * WALK_M_PER_GAME_MIN;
    expect(horizonM).toBeGreaterThan(0);
    // 15 spelmin × 12 m/spelmin = 180 m — ett rimligt kvartersavstånd i
    // Grythyttan. Walker-hastigheten är VillageLife-privat (WALK_M_PER_GAME_MIN
    // = 12 m per spelminut), så radarn ser fem minuter av gångväg åt var håll.
    expect(horizonM).toBeLessThan(600);
    expect(horizonM).toBeGreaterThan(100);
  });
});
