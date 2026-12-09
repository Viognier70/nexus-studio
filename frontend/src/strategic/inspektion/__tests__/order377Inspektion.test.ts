// ORDER 377 §2 (Anders 2026-12-09, D14d LEVERANSNOT) — Inspektionen i Metodköket.

import { describe, expect, it } from 'vitest';
import { inspektionRound, resolveClick, scoreInspektion } from '../engine';
import { INSPEKTION } from '../../../sim/balance';
import { INSPEKTION_FEL, INSPEKTION_LURES, INSPEKTION_POSTS } from '../../../content/inspektion/inspektion';
import { reducer } from '../../simulation/reducer';
import { makeInitialState } from '../../simulation/model';
import { inspectorRiskPerWeek } from '../../village/villageMemory';
import { calendarFor } from '../../../sim/calendar';

describe('ORDER 377 §2 — Inspektionens manifest (D14d)', () => {
  it('innehåller 16 fel och 3 lockbeten (LEVERANSNOT)', () => {
    expect(INSPEKTION_POSTS.length).toBe(19);
    expect(INSPEKTION_FEL.length).toBe(16);
    expect(INSPEKTION_LURES.length).toBe(3);
  });

  it('varje fel har allvar, varje lockbete saknar allvar', () => {
    for (const p of INSPEKTION_FEL) expect(p.allvar).not.toBeNull();
    for (const p of INSPEKTION_LURES) expect(p.allvar).toBeNull();
  });

  it('minst 2 kritiska fel finns i manifestet (för omgångens minKritiska)', () => {
    const krit = INSPEKTION_FEL.filter((p) => p.allvar === 'kritisk');
    expect(krit.length).toBeGreaterThanOrEqual(INSPEKTION.roundMinKritiska);
  });
});

describe('ORDER 377 §2 — inspektionRound(seed)', () => {
  it('ger 8–10 fel med minst 2 kritiska (deterministiskt)', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const r = inspektionRound(seed);
      expect(r.fel.length).toBeGreaterThanOrEqual(INSPEKTION.roundMin);
      expect(r.fel.length).toBeLessThanOrEqual(INSPEKTION.roundMax);
      expect(r.critical).toBeGreaterThanOrEqual(INSPEKTION.roundMinKritiska);
      expect(r.lures.length).toBe(3);
    }
  });

  it('samma frö → samma omgång', () => {
    const a = inspektionRound(42);
    const b = inspektionRound(42);
    expect(a.fel.map((p) => p.id)).toEqual(b.fel.map((p) => p.id));
  });
});

describe('ORDER 377 §2 — resolveClick', () => {
  it('klick inom ett fels zon → fel-träff', () => {
    const r = inspektionRound(1);
    const p = r.fel[0];
    expect(resolveClick(r, p.x, p.y)).toMatchObject({ kind: 'fel', id: p.id });
  });

  it('klick inom ett lockbetes zon → lure', () => {
    const r = inspektionRound(1);
    const p = r.lures[0];
    expect(resolveClick(r, p.x, p.y)).toMatchObject({ kind: 'lure', id: p.id });
  });

  it('klick utanför alla zoner → miss', () => {
    const r = inspektionRound(1);
    // (0,0) är hörnet; ingen zon ligger där.
    expect(resolveClick(r, 0, 0).kind).toBe('miss');
  });
});

describe('ORDER 377 §2 — scoreInspektion', () => {
  const round = inspektionRound(7);

  it('alla fel hittade utan lockbeten → full poäng, klarad', () => {
    const all = round.fel.map((p) => p.id);
    const res = scoreInspektion(round, { hits: all, lures: [], misses: 0, seconds: 45 });
    expect(res.score).toBe(round.maxScore);
    expect(res.allCritical).toBe(true);
    expect(res.passed).toBe(true);
  });

  it('70 % poäng + alla kritiska + 1 lockbete klickat → klarad (gränsvärdena)', () => {
    const krit = round.fel.filter((p) => p.allvar === 'kritisk').map((p) => p.id);
    // Lägg till så många fler fel vi orkar så vi når 70 % tillsammans med straffet.
    const rest = round.fel.filter((p) => p.allvar !== 'kritisk').map((p) => p.id);
    const need = INSPEKTION.klaradMinScorePct / 100 * round.maxScore + INSPEKTION.lurePenalty;
    const pickedIds: string[] = [...krit];
    for (const id of rest) {
      const picked = scoreInspektion(round, { hits: pickedIds, lures: [round.lures[0].id], misses: 0, seconds: 60 });
      if (picked.score >= need) break;
      pickedIds.push(id);
    }
    const res = scoreInspektion(round, { hits: pickedIds, lures: [round.lures[0].id], misses: 0, seconds: 60 });
    expect(res.passed).toBe(true);
  });

  it('missad kritisk → ej klarad även med full icke-kritisk poäng', () => {
    const skipOneKrit = round.fel.filter((p) => p.allvar !== 'kritisk' || p !== round.fel.find((q) => q.allvar === 'kritisk'));
    const res = scoreInspektion(round, { hits: skipOneKrit.map((p) => p.id), lures: [], misses: 0, seconds: 60 });
    expect(res.allCritical).toBe(false);
    expect(res.passed).toBe(false);
  });

  it('två lockbeten klickade → ej klarad (klaradMaxLures = 1)', () => {
    const all = round.fel.map((p) => p.id);
    const res = scoreInspektion(round, { hits: all, lures: round.lures.slice(0, 2).map((p) => p.id), misses: 0, seconds: 60 });
    expect(res.passed).toBe(false);
  });
});

describe('ORDER 377 §2 — reducer: INSPEKTION_START/CLICK/END/CLOSE', () => {
  it('start lägger en inspektion på state; end stänger den och skriver i inspektionLog', () => {
    let s = makeInitialState(3);
    s = reducer(s, { type: 'INSPEKTION_START' });
    expect(s.inspektion).not.toBeNull();
    expect(s.inspektion!.result).toBeNull();
    // Klicka på ett fel.
    const round = inspektionRound(s.inspektion!.seed);
    const p = round.fel[0];
    s = reducer(s, { type: 'INSPEKTION_CLICK', x: p.x, y: p.y });
    expect(s.inspektion!.hits).toContain(p.id);
    s = reducer(s, { type: 'INSPEKTION_END', seconds: 45 });
    expect(s.inspektion!.result).not.toBeNull();
    expect(s.inspektionLog?.length).toBe(1);
    s = reducer(s, { type: 'INSPEKTION_CLOSE' });
    expect(s.inspektion).toBeNull();
  });

  it('klarad inspektion sänker inspektörens risk den veckan', () => {
    let s = makeInitialState(3);
    s = reducer(s, { type: 'INSPEKTION_START' });
    const round = inspektionRound(s.inspektion!.seed);
    // Klicka på alla fel.
    for (const p of round.fel) {
      s = reducer(s, { type: 'INSPEKTION_CLICK', x: p.x, y: p.y });
    }
    const riskBefore = inspectorRiskPerWeek(s);
    s = reducer(s, { type: 'INSPEKTION_END', seconds: 60 });
    expect(s.inspektion!.result?.passed).toBe(true);
    expect(s.inspektionPassedWeek).toBe(calendarFor(s.day.dayNumber).absoluteWeek);
    const riskAfter = inspectorRiskPerWeek(s);
    expect(riskAfter).toBeLessThan(riskBefore);
  });
});
