// ORDER 400 Del 4.3 (Anders 2026-12-18, beslut avsnitt 5) — Åsa ger råd efter
// spelarens inriktning. Kock/måltidskreatör → Metodköket. Sommelier → Stensöta.
// Har spelaren inte valt: Åsa nämner alla platser i Måltidens hus.

import { describe, expect, it } from 'vitest';
import { TABLE, pickLang } from '../../content/nexusStrings';
import { beginIntroduction } from '../introduction';
import { makeNewGameState } from '../../strategic/simulation/model';
import { reducer } from '../../strategic/simulation/reducer';

describe('ORDER 400 Del 4.3 — Åsas råd efter inriktning', () => {
  it('SET_PLAYER_FOCUS sparar inriktningen i player.focus', () => {
    const s = beginIntroduction(makeNewGameState(1), { name: 'A', consent: true });
    expect(s.player?.focus).toBeUndefined();
    const kock = reducer(s, { type: 'SET_PLAYER_FOCUS', focus: 'kock' });
    expect(kock.player?.focus).toBe('kock');
    const somm = reducer(kock, { type: 'SET_PLAYER_FOCUS', focus: 'sommelier' });
    expect(somm.player?.focus).toBe('sommelier');
    const noChoice = reducer(somm, { type: 'SET_PLAYER_FOCUS', focus: null });
    expect(noChoice.player?.focus).toBeNull();
  });

  it('SET_PLAYER_FOCUS på state utan player är no-op (ingen crash)', () => {
    const s = makeNewGameState(1);
    expect(s.player).toBeUndefined();
    const next = reducer(s, { type: 'SET_PLAYER_FOCUS', focus: 'kock' });
    expect(next.player).toBeUndefined();
  });

  it('practiceByFocus finns för alla tre inriktningar, sv och en', () => {
    const sv = pickLang(TABLE, 'sv').introduction.practiceByFocus;
    const en = pickLang(TABLE, 'en').introduction.practiceByFocus;
    expect(sv.kock).toMatch(/Metodköket/);
    expect(sv.maltidskreator).toMatch(/Metodköket/);
    expect(sv.sommelier).toMatch(/Stensöta/);
    expect(en.kock).toMatch(/Metodköket/);
    expect(en.maltidskreator).toMatch(/Metodköket/);
    expect(en.sommelier).toMatch(/Stensöta/);
  });

  it('fallback-raden (ingen inriktning vald) nämner alla fem platser', () => {
    const sv = pickLang(TABLE, 'sv').introduction.steps.practice;
    for (const place of ['Metodköket', 'Stensöta', 'Måltidsbiblioteket', 'Gastronomiska teatern', 'Kalastorget']) {
      expect(sv, place).toContain(place);
    }
  });

  it('kock/måltidskreatör-raderna pekar INTE på Stensöta; sommelier-raden pekar INTE på Metodköket', () => {
    const sv = pickLang(TABLE, 'sv').introduction.practiceByFocus;
    expect(sv.kock).not.toMatch(/Stensöta/);
    expect(sv.maltidskreator).not.toMatch(/Stensöta/);
    expect(sv.sommelier).not.toMatch(/Metodköket/);
  });
});
