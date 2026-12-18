// ORDER 311 (Anders 2026-10-06) — står kassan under noll i säsongens sista
// bokslut räknas det som konkurs, och krogen stänger.
//
// ORDER 400 (Anders 2026-12-18) — ingen fast speltid; säsongsslut-triggern
// är borttagen. "3 bokslut under noll i rad" (closeAfterWeeksBelowZero) är
// enda konkurs-triggern kvar. Testet dokumenterar den nya regeln.
import { describe, expect, it } from 'vitest';
import { settleWeek, isClosed } from '../economy';
import { RISK, SEASON } from '../balance';
import { makeInitialState } from '../../strategic/simulation/model';
import type { SimulationState } from '../../strategic/types';

function atWeek(week: number, cash: number): SimulationState {
  const s = makeInitialState(1);
  return { ...s, medals: { stensota: 'brons', metodkoket: 'brons', kalastorget: 'brons' }, cash, day: { ...s.day, dayNumber: 7 * week } };
}

describe('ORDER 400 — ingen säsongsslut-konkurs längre', () => {
  it('kassan under noll i vad som tidigare var sista bokslutet: ingen konkurs', () => {
    expect(RISK.closeBelowZeroAtSeasonEnd).toBe(false);
    const s = settleWeek(atWeek(SEASON.weeks, -50_000));
    // Före ORDER 400: closedNow === true. Nu: false eftersom säsongens slut
    // inte längre triggar stängning.
    expect(s.economy.lastSettlement?.closedNow).toBe(false);
    expect(isClosed(s)).toBe(false);
  });

  it('kassan över noll i gammalt sista bokslutet: krogen står kvar (oförändrat)', () => {
    const s = settleWeek(atWeek(SEASON.weeks, 500_000));
    expect(s.economy.lastSettlement?.closedNow).toBe(false);
  });

  it('tre bokslut under noll i rad stänger fortfarande (enda konkurs-triggern kvar)', () => {
    // settle en, två, tre veckor under noll — stängning på den tredje.
    let s = atWeek(1, -10_000);
    s = settleWeek(s);
    expect(isClosed(s)).toBe(false);
    s = { ...s, cash: -10_000, day: { ...s.day, dayNumber: 14 } };
    s = settleWeek(s);
    expect(isClosed(s)).toBe(false);
    s = { ...s, cash: -10_000, day: { ...s.day, dayNumber: 21 } };
    s = settleWeek(s);
    expect(isClosed(s)).toBe(true);
    expect(s.economy.risk?.closedReason).toBe('inRow');
  });
});
