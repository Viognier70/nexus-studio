// ORDER 342 C (Anders 2026-11-02: "Gör en sparfil och visa raden i spelarens flöde") — vinbaren i källaren spelas med
// veckoharnessen (weekHarness.ts playDay, utan nästa steg, raketerna obesvarade) från övertagandet vecka 3 i säsong 1 tills raden om lokalen kommer i kväll:
//   save-lokalen-rad.json: morgonen efter två kvällar då kvarterets största gästgrupp valde en annan krog
//                          (economy.misfitStreak), så att den tredje kvällen ger raden (cause streak);
//   save-lokalen-hyran.json: måndagsmorgonen efter en vecka då kvällarna inte täckte hyran (economy.rentUncovered).
// Filerna skrivs bara med WRITE_REPORTS=1 (reports/order342/), och läses av scripts/order342-bilder.mjs.
import { describe, expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { reducer } from '../../strategic/simulation/reducer';
import { calendarFor, firstDayOfWeek } from '../calendar';
import { PREMISES_MOVE } from '../balance';
import { makeSaveFile } from '../save';
import { playDay, startInFoodtruck } from '../../strategic/testHarness/weekHarness';
import type { SimulationState } from '../../strategic/types';

const WRITE = process.env.WRITE_REPORTS === '1';
const SEEDS = [11, 22, 33, 44, 55];

describe.skipIf(!WRITE)('ORDER 342 C — sparfilerna med raden om lokalen', () => {
  it('källaren: raden kommer i kväll, av tre kvällar i rad och av hyran', { timeout: 1800000 }, () => {
    const found: Record<string, { seed: number; day: number; week: number; weekday: string; detail: unknown }> = {};
    const dir = resolve(process.cwd(), 'reports', 'order342');
    mkdirSync(dir, { recursive: true });
    for (const seed of SEEDS) {
    if (Object.keys(found).length >= 2) break;
    const s0 = startInFoodtruck(seed, firstDayOfWeek(3));
    const offer = { to: 'vinbar' as const, depositSek: 0, loanSek: 0, state: 'offered' as const, offeredOnDay: s0.day.dayNumber };
    let s: SimulationState = reducer({ ...s0, day: { ...s0.day, period: 'morning' }, ladder: { ...s0.ladder!, offer } }, { type: 'LADDER_TAKE', premises: 'kallaren' });
    expect(s.economy.premises).toBe('kallaren');
    // Säsong 1 (calendarFor börjar om veckorna i nästa säsong).
    while (calendarFor(s.day.dayNumber).season === 1 && Object.keys(found).length < 2) {
      const cal = calendarFor(s.day.dayNumber);
      const streak = s.economy.misfitStreak;
      if (!found.streak && cal.isServiceDay && streak && streak.evenings === PREMISES_MOVE.misfitStreakEvenings - 1 && streak.premises === 'kallaren') {
        writeFileSync(resolve(dir, 'save-lokalen-rad.json'), JSON.stringify(makeSaveFile(s, 'Vinbaren i källaren', 'auto')) + '\n');
        found.streak = { seed, day: s.day.dayNumber, week: cal.week, weekday: cal.weekday, detail: streak };
      }
      const rent = s.economy.rentUncovered;
      if (!found.rent && cal.weekday === 'mon' && rent && rent.week === cal.week - 1 && rent.premises === 'kallaren') {
        writeFileSync(resolve(dir, 'save-lokalen-hyran.json'), JSON.stringify(makeSaveFile(s, 'Vinbaren i källaren', 'auto')) + '\n');
        found.rent = { seed, day: s.day.dayNumber, week: cal.week, weekday: cal.weekday, detail: rent };
      }
      // Spelaren svarar inte på raketerna (scenarioAnswer ignore), som harnessens svaga spelartyper.
      s = playDay(s, { ladder: 'never', scenarioAnswer: 'ignore' }).state;
    }
    }
    writeFileSync(resolve(dir, 'sparfiler.json'), JSON.stringify({ definition: 'ORDER 342 C. Sparfilerna (de första fröna i SEEDS där raden kom, säsong 1, vinbaren i källaren från vecka 3, weekHarness playDay med ladder never och scenarioAnswer ignore): streak = morgonen då economy.misfitStreak har misfitStreakEvenings − 1 kvällar, rent = måndagsmorgonen efter en vecka då kvällarna inte täckte hyran (economy.rentUncovered).', found }, null, 2) + '\n');
    expect(found.streak).toBeDefined();
  });
});
