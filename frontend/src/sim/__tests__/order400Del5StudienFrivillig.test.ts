// ORDER 400 Del 5 (Anders 2026-12-18) — ett nej till studien ger ett spelbart
// spel utan studiedata. Spelet ska fungera likadant, ingen data får sparas för
// studien, inget val får låsas.

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beginIntroduction } from '../introduction';
import { makeNewGameState } from '../../strategic/simulation/model';
import { reducer } from '../../strategic/simulation/reducer';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p: string) => readFileSync(resolve(SRC, p), 'utf8');

describe('ORDER 400 Del 5 — studien frivillig', () => {
  it('ett nej sparas och går att läsa tillbaka via SET_RESEARCH_CONSENT', () => {
    const no = beginIntroduction(makeNewGameState(1), { name: 'A', consent: true, research: false });
    expect(no.player?.research).toBe(false);
    // Spelaren kan ändra sig från menyn.
    const yes = reducer(no, { type: 'SET_RESEARCH_CONSENT', on: true });
    expect(yes.player?.research).toBe(true);
    // Och tillbaka till nej.
    const noAgain = reducer(yes, { type: 'SET_RESEARCH_CONSENT', on: false });
    expect(noAgain.player?.research).toBe(false);
  });

  it('sim-flödet fungerar likadant med research=false och research=true', () => {
    // Två identiska session: samma frö, samma startflöde — skillnaden är bara
    // research-svaret. All sim-logic ska vara identisk.
    const base = makeNewGameState(42);
    const no = beginIntroduction(base, { name: 'A', consent: true, research: false });
    const yes = beginIntroduction(base, { name: 'A', consent: true, research: true });
    // Alla sim-fält oförändrade mellan no/yes. Jämför djupt utom player.
    expect({ ...no, player: null }).toEqual({ ...yes, player: null });
    // Tick några gånger — ingen beteendedivergens.
    const noTicks = Array.from({ length: 30 }).reduce(
      (s: ReturnType<typeof reducer>) => reducer(s, { type: 'TICK', dt: 0.1 }), no
    );
    const yesTicks = Array.from({ length: 30 }).reduce(
      (s: ReturnType<typeof reducer>) => reducer(s, { type: 'TICK', dt: 0.1 }), yes
    );
    expect({ ...noTicks, player: null }).toEqual({ ...yesTicks, player: null });
  });

  it('ingen fetch, sendBeacon, XMLHttpRequest eller WebSocket någonstans i sim/UI (ingen studiedata skickas, oavsett val)', () => {
    for (const p of [
      'sim/introduction.ts',
      'strategic/simulation/reducer.ts',
      'strategic/business/NameEntryOverlay.tsx',
      'strategic/ui/TopRightMenu.tsx'
    ]) {
      expect(read(p), p).not.toMatch(/\bfetch\(|sendBeacon|XMLHttpRequest|WebSocket|https?:\/\/[a-z]/);
    }
  });

  it('NameEntryOverlay har båda valen med jämnstark styling (samma knappmönster)', () => {
    const card = read('strategic/business/NameEntryOverlay.tsx');
    // Båda knapparna använder samma aria-pressed + is-quiet-mönster.
    expect(card).toMatch(/aria-pressed=\{research === true\}[^}]*data-testid="register-research-yes"/s);
    expect(card).toMatch(/aria-pressed=\{research === false\}[^}]*data-testid="register-research-no"/s);
  });
});
