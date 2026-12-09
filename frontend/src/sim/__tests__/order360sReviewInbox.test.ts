// ORDER 360S — lokaltidningen: gamla recensioner samlas i state.reviewInbox,
// räknaren unread ökar varje ny morgon, MARK_REVIEWS_READ nollställer den.

import { describe, expect, it } from 'vitest';
import { makeNewGameState } from '../../strategic/simulation/model';
import { reducer } from '../../strategic/simulation/reducer';
import { playDay, startInFoodtruck } from '../../strategic/testHarness/weekHarness';

describe('ORDER 360S — recensioner samlas och räknas som olästa', () => {
  it('unread räknas upp när en ny morgon-recension byggs; MARK_REVIEWS_READ nollställer', () => {
    let s = startInFoodtruck(1);
    // Spela några dagar så att morgon-recensioner byggs.
    for (let d = 0; d < 3; d++) {
      s = playDay(s, { truckStock: 'behov' }).state;
    }
    // Minst en morgon-recension ska finnas i inkorgen.
    expect(s.reviewInbox).toBeDefined();
    expect(s.reviewInbox!.entries.length).toBeGreaterThan(0);
    const unread = s.reviewInbox!.unread;
    expect(unread).toBeGreaterThan(0);
    // MARK_REVIEWS_READ nollställer unread men bevarar listan.
    const after = reducer(s, { type: 'MARK_REVIEWS_READ' });
    expect(after.reviewInbox!.unread).toBe(0);
    expect(after.reviewInbox!.entries.length).toBe(s.reviewInbox!.entries.length);
  });

  it('nya spel har tom inkorg', () => {
    const s = makeNewGameState(42);
    expect(s.reviewInbox?.entries.length ?? 0).toBe(0);
    expect(s.reviewInbox?.unread ?? 0).toBe(0);
  });

  it('MARK_REVIEWS_READ på tom state är no-op', () => {
    const s = makeNewGameState(1);
    const after = reducer(s, { type: 'MARK_REVIEWS_READ' });
    expect(after).toBe(s);
  });
});
