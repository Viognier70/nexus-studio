// ORDER 389 (Anders 2026-12-16) — spänningen vid vagnen. Testerna säger att
// TENSION-konstanterna finns, att de tre dragen kan göras en gång per kväll,
// och att bokslutets största orsak byter ord enligt D14c.

import { describe, expect, it } from 'vitest';
import { reducer, applyPendingRushBuy } from '../reducer';
import { biggestCause } from '../eveningAccount';
import { makeNewGameState } from '../model';
import { TENSION, CLOCK } from '../../../sim/balance';
import { addTruckLot, emptyTruckInventory } from '../../../sim/truckInventory';
import type { SimulationState } from '../../types';

function openFoodtruckInService(seed = 42): SimulationState {
  // Minimalt setup: foodtruck öppen, dinner-period, ett litet lager och några väntande.
  const s0 = makeNewGameState(seed);
  const s: SimulationState = {
    ...s0,
    economy: { ...s0.economy, businessClass: 'foodtruck' },
    day: {
      ...s0.day,
      period: 'dinner',
      truckInventory: addTruckLot(emptyTruckInventory(), 'small', s0.day.dayNumber)
    }
  };
  return s;
}

describe('ORDER 389 — TENSION-konstanterna finns i balance.ts', () => {
  it('har de sju nycklarna som dragen räknas med', () => {
    expect(TENSION.countdownFrom).toBeGreaterThan(0);
    expect(TENSION.rateWindowMinutes).toBeGreaterThan(0);
    expect(TENSION.rushBuyPriceK).toBeGreaterThan(1);
    // ORDER 389F kalibrering: nu [lo, hi]-par i stället för fixerat värde.
    expect(TENSION.rushBuyDelayCells[0]).toBeGreaterThan(0);
    expect(TENSION.rushBuyDelayCells[1]).toBeGreaterThanOrEqual(TENSION.rushBuyDelayCells[0]);
    expect(TENSION.toldQueueRepK).toBeLessThan(1);
    expect(TENSION.toldQueueLeaveShare).toBeGreaterThan(0);
    expect(TENSION.halfPortionSatisfactionK).toBeGreaterThan(0);
    expect(TENSION.halfPortionSatisfactionK).toBeLessThan(1);
  });
});

describe('ORDER 389C — de tre dragen kan göras en gång per kväll', () => {
  it('TENSION_RUSH_BUY: drar kassan 1.5× direkt men lagret kommer vid arrivesAt, andra gången ingen effekt', () => {
    const s1 = openFoodtruckInService();
    const cash0 = s1.cash;
    const inv0 = s1.day.truckInventory!.lots.reduce((a, l) => a + l.portions, 0);
    const s2 = reducer(s1, { type: 'TENSION_RUSH_BUY' });
    const cash1 = s2.cash;
    const invAtDispatch = s2.day.truckInventory!.lots.reduce((a, l) => a + l.portions, 0);
    // Kassan dras direkt. Lagret är orört (väntar på arrivesAt).
    expect(cash1).toBeLessThan(cash0);
    expect(invAtDispatch).toBe(inv0);
    expect(s2.day.tensionMoves?.rushBuyAt).not.toBeNull();
    expect(s2.day.tensionMoves?.rushBuyArrivesAt).toBeGreaterThan(s1.simTime);
    // Andra dispatch har ingen effekt.
    const s3 = reducer(s2, { type: 'TENSION_RUSH_BUY' });
    expect(s3.cash).toBe(s2.cash);
  });

  it('TENSION_RUSH_BUY: arrivesAt ligger inom [lo, hi] × CLOCK.cellMinutes × 60 fram i tiden', () => {
    const s1 = openFoodtruckInService();
    const s2 = reducer(s1, { type: 'TENSION_RUSH_BUY' });
    const arrivesAt = s2.day.tensionMoves?.rushBuyArrivesAt;
    const [lo, hi] = TENSION.rushBuyDelayCells;
    expect(arrivesAt).toBeGreaterThanOrEqual(s1.simTime + lo * CLOCK.cellMinutes * 60);
    expect(arrivesAt).toBeLessThanOrEqual(s1.simTime + hi * CLOCK.cellMinutes * 60);
  });

  it('TENSION_RUSH_BUY: lagret växer när applyPendingRushBuy körs efter arrivesAt', () => {
    const s1 = openFoodtruckInService();
    const inv0 = s1.day.truckInventory!.lots.reduce((a, l) => a + l.portions, 0);
    const s2 = reducer(s1, { type: 'TENSION_RUSH_BUY' });
    const draft: SimulationState = { ...s2, simTime: (s2.day.tensionMoves?.rushBuyArrivesAt ?? 0) + 1, day: { ...s2.day } };
    applyPendingRushBuy(draft);
    const inv1 = draft.day.truckInventory!.lots.reduce((a, l) => a + l.portions, 0);
    expect(inv1).toBeGreaterThan(inv0);
    // arrivesAt är nullat så det inte tillkommer igen.
    expect(draft.day.tensionMoves?.rushBuyArrivesAt).toBeNull();
  });

  it('TENSION_TELL_QUEUE: registrerar dispatchtid, idempotent', () => {
    const s1 = openFoodtruckInService();
    const s2 = reducer(s1, { type: 'TENSION_TELL_QUEUE' });
    expect(s2.day.tensionMoves?.tellQueueAt).not.toBeNull();
    const t2 = s2.day.tensionMoves?.tellQueueAt;
    const s3 = reducer(s2, { type: 'TENSION_TELL_QUEUE' });
    expect(s3.day.tensionMoves?.tellQueueAt).toBe(t2);
  });

  it('TENSION_HALF_PORTION: registrerar dispatchtid, idempotent', () => {
    const s1 = openFoodtruckInService();
    const s2 = reducer(s1, { type: 'TENSION_HALF_PORTION' });
    expect(s2.day.tensionMoves?.halfPortionAt).not.toBeNull();
    const t2 = s2.day.tensionMoves?.halfPortionAt;
    const s3 = reducer(s2, { type: 'TENSION_HALF_PORTION' });
    expect(s3.day.tensionMoves?.halfPortionAt).toBe(t2);
  });
});

describe('ORDER 389D — bokslutets största orsak', () => {
  // Testsviten läser engelskan (src/test/testLanguage.ts, CLAUDE.md regel 7).
  it('foodtruck som sålde slut: namnger klockslaget och gästerna som gick, föreslår storpack', () => {
    const s1 = openFoodtruckInService();
    const s: SimulationState = {
      ...s1,
      day: { ...s1.day, truckSoldOutAt: '21.40', walkedCount: 18 }
    };
    const cause = biggestCause(s);
    expect(cause).toMatch(/Sold out at 21\.40/);
    expect(cause).toMatch(/18 guests turned away/);
    expect(cause).toMatch(/One more large pack/);
  });

  it('foodtruck som räckte med marginal (≤5 kvar): "Enough – N portions left"', () => {
    const s1 = openFoodtruckInService();
    // Lagret kvar: 2 portioner (av ursprungliga 5).
    let inv = emptyTruckInventory();
    inv = addTruckLot(inv, 'small', s1.day.dayNumber);
    inv = { ...inv, lots: inv.lots.map((l) => ({ ...l, portions: 2 })) };
    const s: SimulationState = {
      ...s1,
      day: { ...s1.day, truckInventory: inv, truckSoldOutAt: null }
    };
    const cause = biggestCause(s);
    expect(cause).toMatch(/Enough/);
    expect(cause).toMatch(/2 portions left/);
    expect(cause).toMatch(/23\.00/);
  });
});
