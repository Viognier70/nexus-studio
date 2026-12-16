// ORDER 389G follow-up (Anders 2026-12-16) — radarns prick, byns figur och
// sim.guest är samma person. Walker-id i scenen = sim.guest.id = radar-prickens
// walkerKey. Testet bevisar att pendingTruckArrivals-bufferten dränneras
// utanför reducern (i rAF-loopen) och att ADMIT_TRUCK_WALKERS skapar sim.guests
// med walker.key som id.

import { describe, expect, it } from 'vitest';
import { reducer } from '../../../simulation/reducer';
import { startInFoodtruck, tickUntil } from '../../../testHarness/weekHarness';
import { pushTruckArrival, drainTruckArrivals } from '../villageLive';

describe('ORDER 389G follow-up — byns walker materialiseras som sim.guest med samma id', () => {
  it('pushTruckArrival köar en walker, drainTruckArrivals returnerar den en gång', () => {
    // Rensa eventuell rest från tidigare test.
    drainTruckArrivals();
    pushTruckArrival('student:18:4', 'student', 1);
    pushTruckArrival('middle:18:7:home', 'middle', 2);
    const drained = drainTruckArrivals();
    expect(drained).toHaveLength(2);
    expect(drained[0]).toEqual({ id: 'student:18:4', type: 'student', n: 1 });
    expect(drained[1]).toEqual({ id: 'middle:18:7:home', type: 'middle', n: 2 });
    // En andra drain är tom.
    expect(drainTruckArrivals()).toHaveLength(0);
  });

  it('ADMIT_TRUCK_WALKERS spawnar sim.guests med walker-id och sätter flaggan', () => {
    let s = startInFoodtruck(42);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'large' });
    s = reducer(s, { type: 'START_SERVICE' });
    s = tickUntil(s, (x) => x.day.period === 'dinner');
    expect(s.day.period).toBe('dinner');
    expect(s.economy.businessClass).toBe('foodtruck');

    const walkerKey = 'player:student:3';
    const before = s.guests.length;
    s = reducer(s, { type: 'ADMIT_TRUCK_WALKERS', arrivals: [{ id: walkerKey, type: 'student', n: 1 }] });

    expect(s.guests.length).toBe(before + 1);
    // Nyaste gästen har walker-id.
    const added = s.guests.filter((g) => g.id === walkerKey);
    expect(added).toHaveLength(1);
    expect(added[0].state).toMatch(/waiting|arriving/);
    // Flaggan ska vara satt så maybeSpawnGuest skippar för foodtruck.
    expect(s.day.truckByVillageLife).toBe(true);
  });

  it('ett sällskap med n=3 ger tre sim.guests med id baserade på walker.key', () => {
    let s = startInFoodtruck(43);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'large' });
    s = reducer(s, { type: 'START_SERVICE' });
    s = tickUntil(s, (x) => x.day.period === 'dinner');

    const walkerKey = 'player:middle:5';
    const before = s.guests.length;
    s = reducer(s, { type: 'ADMIT_TRUCK_WALKERS', arrivals: [{ id: walkerKey, type: 'middle', n: 3 }] });

    const added = s.guests.filter((g) => g.id.startsWith(walkerKey));
    expect(added.length).toBe(3);
    expect(s.guests.length - before).toBe(3);
    expect(added.map((g) => g.id).sort()).toEqual([`${walkerKey}-0`, `${walkerKey}-1`, `${walkerKey}-2`]);
  });

  it('flaggan truckByVillageLife persisterar genom kommande ticks', () => {
    let s = startInFoodtruck(44);
    s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
    s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'large' });
    s = reducer(s, { type: 'START_SERVICE' });
    s = tickUntil(s, (x) => x.day.period === 'dinner');

    s = reducer(s, { type: 'ADMIT_TRUCK_WALKERS', arrivals: [{ id: 'first', type: 'student', n: 1 }] });
    expect(s.day.truckByVillageLife).toBe(true);

    // Flera ticks senare ska flaggan kvarstå.
    for (let i = 0; i < 10; i++) s = reducer(s, { type: 'TICK', dt: 0.1 });
    expect(s.day.truckByVillageLife).toBe(true);
  });
});
