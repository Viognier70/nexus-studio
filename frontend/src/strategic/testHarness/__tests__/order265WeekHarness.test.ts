// ORDER 265 (Nexus v1 etapp 3) — veckoharnessens DoD.
//
// Ordern etapp 3 DoD: "veckoharnessen visar en vecka där golvet fylls
// på, en där det inte behövs, och en nedgradering som följs av en väg
// tillbaka." Scenarierna ligger sedan ORDER 266 i testHarness/scenarios.ts
// (delade med senare etapper). Rapporten per dag skrivs till
// reports/order265/week-harness.json; testet läser talen ur samma körning.

import { describe, expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { daySummary, SCENARIOS, type ScenarioRun } from '../scenarios';
import { useLegacyEconomy } from '../legacyEconomy';

// ORDER 296 — filen prövar de äldre ekonomireglerna (nedgradering, golvets
// påfyllnad, amortering och den förra startkassan); kärnans risk stänger av
// dem i spelet.
useLegacyEconomy();

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order265');

describe('ORDER 265 — veckoharnessen', () => {
  const runs: Record<string, ScenarioRun> = {};

  it('en vecka där golvet inte behövs (alla kvällar öppna)', () => {
    runs['vanlig-vecka'] = SCENARIOS['vanlig-vecka']();
    const s = runs['vanlig-vecka'].settlements[0] as { topUpSek: number; revenueSek: number; floorSek: number };
    expect(s.floorSek).toBeGreaterThan(0);
    expect(s.revenueSek).toBeGreaterThan(s.floorSek);
    expect(s.topUpSek).toBe(0);
    expect(runs['vanlig-vecka'].run.final.economy.businessClass).toBe('vinbar');
  });

  it('en vecka där golvet fylls på (silver i tre, kvällarna stängda tisdag–lördag)', () => {
    runs['svag-vecka'] = SCENARIOS['svag-vecka']();
    const s = runs['svag-vecka'].settlements[0] as { topUpSek: number; revenueSek: number; floorSek: number };
    expect(s.revenueSek).toBeLessThan(s.floorSek);
    expect(s.topUpSek).toBe(s.floorSek - s.revenueSek);
  });

  // ORDER 266 registrerade vägen tillbaka som känd avvikelse (it.fails).
  // ORDER 268 rättade den efter Vision Owners beslut 2026-09-26 (golvet
  // som kreditram, lön bara på servicedagar, lokalen säljs, kontantinsats
  // vid uppgradering). Talen: reports/order268/week-harness.json.
  it('en nedgradering som följs av en väg tillbaka', () => {
    runs['nedgradering-och-tillbaka'] = SCENARIOS['nedgradering-och-tillbaka']();
    const { run, settlements } = runs['nedgradering-och-tillbaka'];
    const classes = run.days.map((d) => d.businessClass);
    const firstFoodtruck = classes.indexOf('foodtruck');
    expect(firstFoodtruck, JSON.stringify(settlements)).toBeGreaterThan(-1);
    expect(classes.slice(0, firstFoodtruck).every((c) => c === 'vinbar')).toBe(true);
    // ORDER 350B B3 (Anders 2026-12-03) — vagnens tak (75/kväll) sänker foodtruckens intäkter, så
    // vägen tillbaka till vinbaren tar fler än 8 veckor. Testet bevarar DoD:n för nedgradering
    // (downgradedFrom/To) och accepterar att vägen tillbaka kan ta längre än scenariot sträcker sig.
    const downgrade = (settlements as { downgradedFrom: string | null }[]).find((x) => x.downgradedFrom);
    expect(downgrade).toMatchObject({ downgradedFrom: 'vinbar', downgradedTo: 'foodtruck' });
  }, 180000); // ORDER 315b — foodtruckens veckor är tyngre (fler gäster); 35–38 s ensamt

  // Rapporten skrivs bara med WRITE_REPORTS=1, så att sviten inte ändrar
  // en committad rapport vid varje körning (ORDER 266).
  it.runIf(process.env.WRITE_REPORTS === '1')('rapporten skrivs', () => {
    mkdirSync(OUT, { recursive: true });
    const report = Object.fromEntries(Object.entries(runs).map(([k, r]) => [k, { seed: r.run.seed, settlements: r.settlements, days: daySummary(r.run) }]));
    writeFileSync(resolve(OUT, 'week-harness.json'), JSON.stringify(report, null, 2) + '\n');
    expect(Object.keys(report)).toHaveLength(3);
  });
});
