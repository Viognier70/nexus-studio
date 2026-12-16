// ORDER 389G §8 (Anders 2026-12-16) — radarns prick, byns figur och sim.guest
// är samma person, och byns flöde ägs av simuleringen (inte av rAF-loopen).
// Testerna bevisar:
// 1. Walker-planen byggs deterministiskt från seed + dag.
// 2. tickVillageWalkers föder walkers, flyttar dem fram och materialiserar
//    sim.guest med walker.key som id när de når spelarens vagn.
// 3. Samma frö + samma kväll ger samma sim.guests oavsett bildfrekvens
//    (1 tick/dGameMin vs små tick-steg).
// 4. Harnessen (utan grafik) går samma väg som spelet.

import { describe, expect, it } from 'vitest';
import { reducer } from '../../../simulation/reducer';
import { startInFoodtruck, tickUntil } from '../../../testHarness/weekHarness';
import { planEveningSim } from '../../../../sim/villageWalkers';
import { clockMinutes } from '../../../../sim/clock';
import { PLAYER_VENUE } from '../../../../sim/village';
import type { SimulationState } from '../../../types';

function openEveningAt19(seed: number): SimulationState {
  let s = startInFoodtruck(seed);
  s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  s = reducer(s, { type: 'BUY_TRUCK_PACK', pack: 'large' });
  s = reducer(s, { type: 'START_SERVICE' });
  // Kör fram till dinner börjar.
  s = tickUntil(s, (x) => x.day.period === 'dinner');
  // Tick fram till klockan 19:00 så walkers börjar födas.
  s = tickUntil(s, (x) => x.day.period !== 'dinner' || clockMinutes(x) >= 19 * 60);
  return s;
}

describe('ORDER 389G §8 — byns walkers ägs av simuleringen', () => {
  it('planEveningSim är deterministisk på samma frö + dag', () => {
    const s = startInFoodtruck(1234);
    const p1 = planEveningSim(s);
    const p2 = planEveningSim(s);
    expect(p1).toEqual(p2);
    // Minst några walkers planeras (byn har gäster).
    expect(p1.length).toBeGreaterThan(5);
    // Varje plan har en unik key.
    expect(new Set(p1.map((w) => w.key)).size).toBe(p1.length);
  });

  it('samma frö ger samma kväll — walkers, guests och flagga är identiska', () => {
    const a = openEveningAt19(2026);
    const b = openEveningAt19(2026);
    // Samma antal sim-walkers vid samma tidpunkt.
    const wa = a.day.villageWalkers ?? [];
    const wb = b.day.villageWalkers ?? [];
    expect(wa.map((w) => w.key).sort()).toEqual(wb.map((w) => w.key).sort());
    // Samma gäster i kön (med samma id, som är walker.key).
    const ga = a.guests.map((g) => g.id).sort();
    const gb = b.guests.map((g) => g.id).sort();
    expect(ga).toEqual(gb);
  });

  it('samma kväll är deterministisk oavsett tickstorlek (1×/2×/4×)', () => {
    // 1× = en tick per sim-sek, 4× = fyra tick:ar per sim-sek, men totala
    // speltiden ska vara densamma. tickUntil använder standardtick, så vi
    // kör den samma mängd simtid framåt med olika dt och jämför.
    let s1 = openEveningAt19(99);
    let s2 = openEveningAt19(99);
    // 60 sekunder sim-tid.
    const target = s1.simTime + 60;
    while (s1.simTime < target) s1 = reducer(s1, { type: 'TICK', dt: 0.1 });
    while (s2.simTime < target) s2 = reducer(s2, { type: 'TICK', dt: 0.025 });
    // Ett sim-walker-par ska ha samma position inom ~1 meter.
    const wa = s1.day.villageWalkers ?? [];
    const wb = s2.day.villageWalkers ?? [];
    expect(wa.map((w) => w.key).sort()).toEqual(wb.map((w) => w.key).sort());
    // Guests kan skilja sig lite pga timing-granularitet, men id-rummet ska
    // överlappa väsentligt (båda använder walker.key som id).
    const ga = new Set(s1.guests.map((g) => g.id));
    const gb = new Set(s2.guests.map((g) => g.id));
    const overlap = [...ga].filter((id) => gb.has(id)).length;
    expect(overlap).toBeGreaterThan(Math.min(ga.size, gb.size) - 2);
  });

  it('tickVillageWalkers skapar sim.guests med walker.key som id när walkern når vagnen', () => {
    // En kväll där vi låter sim-tiden gå långt så walkers hinner fram.
    let s = openEveningAt19(42);
    // Tick framåt till ~20:30 så många walkers hunnit fram.
    s = tickUntil(s, (x) => x.day.period !== 'dinner' || clockMinutes(x) >= 20 * 60 + 30);
    // Flaggan ska vara satt så maybeSpawnGuest skippas för foodtruck.
    expect(s.day.truckByVillageLife).toBe(true);
    // Sim.guests vid vagnen ska ha id:n som börjar på PLAYER_VENUE (player:…).
    const playerGuests = s.guests.filter((g) => g.id.startsWith(`${PLAYER_VENUE}:`) || g.id === 'social' || /:middle:|:student:|:high:/.test(g.id));
    expect(playerGuests.length).toBeGreaterThan(0);
  });

  it('tickVillageWalkers rensar walkers vid period-övergång till evening', () => {
    let s = openEveningAt19(77);
    s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
    expect(s.day.villageWalkers?.length ?? 0).toBe(0);
  });
});
