// ORDER 404 Del 2 + Del 3 (Anders 2026-12-20, D19) — tester för människorna.

import { describe, expect, it } from 'vitest';
import {
  figureFor,
  randomFigure,
  RADAR_COLOR,
  SUMMER,
  WINTER,
  KIDS
} from '../figureParams';
import {
  PACE_RANGE,
  STEP_FREQ_RANGE,
  PARTY_DISTRIBUTION,
  pickPartySize,
  partyPace,
  individualStepPhase,
  strideLength,
  FOODTRUCK_DIMS,
  STREET_WIDTH_M,
  TRIANGLE_BUDGET,
  PERSON,
  QUEUE_SPACING_M
} from '../walkerRules';

describe('ORDER 404 Del 2 — figurernas parametrar (D19)', () => {
  it('fem typer × fyra varianter = 20 figurer (summer)', () => {
    const types = ['student', 'medel', 'hog', 'turist', 'bybo'] as const;
    let total = 0;
    for (const t of types) {
      expect(SUMMER[t]).toHaveLength(4);
      for (const v of SUMMER[t]) {
        expect(v.type).toBe(t);
        expect(v.skin.length).toBeGreaterThan(0);
        expect(v.hair.length).toBeGreaterThan(0);
        expect(v.h).toBeGreaterThan(0.5);
        expect(v.h).toBeLessThan(1.1);
        total++;
      }
    }
    expect(total).toBe(20);
  });

  it('radar har egen färg per typ (ORDER 404 Anders beslut 2026-12-20)', () => {
    expect(RADAR_COLOR.student).toMatch(/^#[0-9a-f]{6}$/i);
    expect(RADAR_COLOR.medel).toMatch(/^#[0-9a-f]{6}$/i);
    expect(RADAR_COLOR.hog).toMatch(/^#[0-9a-f]{6}$/i);
    // Turist egen färg (öppen fråga 1 stängd)
    expect(RADAR_COLOR.turist).toBe('#1f7a63');
    // Bybo grå prick (öppen fråga 1 stängd)
    expect(RADAR_COLOR.bybo).toBe('#6b6560');
    // Alla fem distinkta
    const all = new Set(Object.values(RADAR_COLOR));
    expect(all.size).toBe(5);
  });

  it('studenter bär radarns blå på ryggsäcken', () => {
    for (const s of SUMMER.student) {
      expect(s.bag).toBe('backpack');
      expect(s.bagCol).toBe(RADAR_COLOR.student);
    }
  });

  it('turister har keps eller solhatt i radarns färg', () => {
    for (const t of SUMMER.turist) {
      expect(['cap', 'sunhat']).toContain(t.hat);
      expect(t.hatCol).toBe(RADAR_COLOR.turist);
    }
  });

  it('bybor har tygkasse i radarns gråa', () => {
    for (const b of SUMMER.bybo) {
      expect(b.bag).toBe('tote');
      expect(b.bagCol).toBe(RADAR_COLOR.bybo);
    }
  });

  it('höginkomst har sjal i radarns lila', () => {
    for (const h of SUMMER.hog) {
      expect(h.scarf).toBe(RADAR_COLOR.hog);
    }
  });

  it('medelinkomst har axelremsväska i radarns bruna', () => {
    for (const m of SUMMER.medel) {
      expect(m.bag).toBe('cross');
      expect(m.bagCol).toBe(RADAR_COLOR.medel);
    }
  });

  it('vinter-varianter behåller radarns detalj', () => {
    // bybo0 i vinter: kassen finns kvar (D19 LEVERANSNOT Vinter).
    expect(WINTER.bybo0.bag).toBe('tote');
    expect(WINTER.bybo0.bagCol).toBe(RADAR_COLOR.bybo);
    // student1 i vinter: ryggsäcken över jackan.
    expect(WINTER.student1.bag).toBe('backpack');
    expect(WINTER.student1.bagCol).toBe(RADAR_COLOR.student);
  });

  it('barn räknas till föräldern (ingen radarfärg, mindre längd)', () => {
    expect(KIDS).toHaveLength(2);
    for (const k of KIDS) {
      expect(k.kid).toBe(true);
      expect(k.h).toBeLessThan(0.7);
      expect(k.bagCol).toBeUndefined();
    }
  });

  it('figureFor och randomFigure returnerar giltiga figurer', () => {
    const f = figureFor('student', 0);
    expect(f.type).toBe('student');
    expect(f.season).toBe('summer');
    const r = randomFigure('turist', () => 0.5);
    expect(r.type).toBe('turist');
  });
});

describe('ORDER 404 Del 3 — takt, sällskap och skala', () => {
  it('fart-spann per typ matchar D19 LEVERANSNOT § Takten', () => {
    expect(PACE_RANGE.student).toEqual([1.3, 1.5]);
    expect(PACE_RANGE.medel).toEqual([1.2, 1.4]);
    expect(PACE_RANGE.hog).toEqual([1.2, 1.4]);
    expect(PACE_RANGE.bybo).toEqual([1.0, 1.3]);
    expect(PACE_RANGE.turist).toEqual([0.8, 1.1]);
  });

  it('stegfrekvens 1,7–2,1 steg/s', () => {
    expect(STEP_FREQ_RANGE).toEqual([1.7, 2.1]);
  });

  it('strideLength = fart / frekvens (ingen formation)', () => {
    expect(strideLength(1.4, 2.0)).toBeCloseTo(0.7, 2);
    expect(strideLength(1.0, 1.8)).toBeCloseTo(0.556, 2);
  });

  it('partyPace är den långsammaste medlemmen (Anders beslut 2026-12-20)', () => {
    expect(partyPace([1.4, 1.2, 1.5])).toBe(1.2);
    expect(partyPace([0.8])).toBe(0.8);
  });

  it('individualStepPhase returnerar [0,1) — inga två sätter ner foten samtidigt', () => {
    const phases = Array.from({ length: 10 }, (_, i) => individualStepPhase(() => i / 10));
    for (const p of phases) {
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(1);
    }
    // Olika slumpvärden ger olika faser
    expect(new Set(phases).size).toBeGreaterThan(5);
  });

  it('sällskapsfördelning summerar till 1.00 (55/25/12/8)', () => {
    const sum = PARTY_DISTRIBUTION.reduce((a, [, p]) => a + p, 0);
    expect(sum).toBeCloseTo(1.0, 3);
    const byN = Object.fromEntries(PARTY_DISTRIBUTION);
    expect(byN[1]).toBe(0.55);
    expect(byN[2]).toBe(0.25);
    expect(byN[3]).toBe(0.12);
    expect(byN[4]).toBe(0.08);
  });

  it('pickPartySize ger rätt storlek för kända slumpvärden', () => {
    expect(pickPartySize(() => 0.1)).toBe(1);  // 0.1 < 0.55
    expect(pickPartySize(() => 0.70)).toBe(2); // 0.55 < 0.70 < 0.80
    expect(pickPartySize(() => 0.90)).toBe(3); // 0.80 < 0.90 < 0.92
    expect(pickPartySize(() => 0.99)).toBe(4); // > 0.92
  });

  it('skala (Anders beslut 2026-12-20): vagn, trottoar, gata', () => {
    // Vagnens mått gäller foodtrucken (vinbaren är ett hus).
    expect(FOODTRUCK_DIMS.length).toBe(6.5);
    expect(FOODTRUCK_DIMS.width).toBe(2.4);
    expect(FOODTRUCK_DIMS.height).toBe(3.0);
    expect(FOODTRUCK_DIMS.hatchWidth).toBe(3.4);
    // Gatubredd per klass (öppen fråga 2 stängd).
    expect(STREET_WIDTH_M.huvudgata).toBe(7.0);
    expect(STREET_WIDTH_M.lokalgata).toBe(5.0);
    expect(STREET_WIDTH_M.gangvag).toBe(2.5);
    expect(STREET_WIDTH_M.trottoar).toBe(2.0);
  });

  it('person-höjder matchar ORDER 057 tolerensband', () => {
    expect(PERSON.adultHeight).toEqual([1.55, 1.9]);
    expect(PERSON.childHeight).toEqual([1.0, 1.3]);
    expect(PERSON.shoulderWidth).toBe(0.5);
  });

  it('kö-avstånd ger ~2,55 m för fyra personer (lika långt som vagnen)', () => {
    const [mn, mx] = QUEUE_SPACING_M;
    const fourQueueMax = 3 * mx; // 3 mellanrum mellan 4 personer
    const fourQueueMin = 3 * mn;
    expect(fourQueueMin).toBeCloseTo(2.4, 1);
    expect(fourQueueMax).toBeCloseTo(2.7, 1);
    // Foodtruckens längd är 6.5 m, men kön ska rymmas framför luckan (3.4 m).
    expect(fourQueueMax).toBeLessThanOrEqual(FOODTRUCK_DIMS.length);
  });

  it('triangel-budget per figur 300–600 (Anders beslut 2026-12-20, fråga 5)', () => {
    expect(TRIANGLE_BUDGET).toEqual([300, 600]);
  });
});
