// ORDER 300b — början, efter Anders beslut 2026-10-05: samtyckestextens
// andra stycke (forskningen), regel 1 med "i rad", och skripten utan bussen.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { TABLE, pickLang } from '../../content/nexusStrings';
import { beginIntroduction } from '../introduction';
import { makeNewGameState } from '../../strategic/simulation/model';
import { reducer } from '../../strategic/simulation/reducer';
import { RISK } from '../balance';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SCRIPTS = resolve(SRC, '../scripts');
const read = (p: string) => readFileSync(resolve(SRC, p), 'utf8');

describe('ORDER 300b — början', () => {
  it('ORDER 400 Del 5 — samtyckestexten är platshållare tills Anders text landar, båda valen jämnstarka', () => {
    const sv = pickLang(TABLE, 'sv').introduction.register;
    const en = pickLang(TABLE, 'en').introduction.register;
    // Platshållare — ingen färdig text ska smyga sig in.
    expect(sv.consentBody).toMatch(/\[Anders text:/);
    expect(sv.researchBody).toMatch(/\[Anders text:/);
    expect(en.consentBody).toMatch(/\[Anders text:/);
    expect(en.researchBody).toMatch(/\[Anders text:/);
    // "Nej tack, jag vill bara spela" är lika tydligt formulerat som ja-valet.
    expect(sv.researchYes).toBe('Ja, jag vill delta i studien');
    expect(sv.researchNo).toBe('Nej tack, jag vill bara spela');
    expect(en.researchYes).toBe('Yes, I want to take part in the study');
    expect(en.researchNo).toBe('No thanks, I just want to play');
    // UTKAST-markering ska stå kvar så det är tydligt att texten saknas.
    expect(read('content/nexusStrings.ts')).toMatch(/UTKAST — Anders text saknas/);
    const card = read('strategic/business/NameEntryOverlay.tsx');
    expect(card).toMatch(/reg\.researchBody/);
    expect(card).toMatch(/data-testid="register-research-yes"/);
    expect(card).toMatch(/data-testid="register-research-no"/);
    expect(card).toMatch(/register-research-draft/);
  });

  it('svaret sparas i speltillståndet, skilt från underskriften, och kan ändras i menyn', () => {
    const yes = beginIntroduction(makeNewGameState(1), { name: 'Anders', consent: false, research: true });
    expect(yes.player).toEqual({ name: 'Anders', consent: false, research: true });
    const no = reducer(yes, { type: 'SET_RESEARCH_CONSENT', on: false });
    expect(no.player).toEqual({ name: 'Anders', consent: false, research: false });
    expect(reducer(no, { type: 'SET_RESEARCH_CONSENT', on: true }).player?.research).toBe(true);
    // Utan registrering finns inget svar att ändra.
    const none = makeNewGameState(1);
    expect(reducer(none, { type: 'SET_RESEARCH_CONSENT', on: true }).player).toBeUndefined();
    const menu = read('strategic/ui/TopRightMenu.tsx');
    expect(menu).toMatch(/data-testid="menu-research"/);
    expect(menu).toMatch(/type: 'SET_RESEARCH_CONSENT', on/);
  });

  it('ingen data skickas: kortet, menyn, introduktionen och reducern gör inga nätverksanrop', () => {
    for (const p of ['strategic/business/NameEntryOverlay.tsx', 'strategic/ui/TopRightMenu.tsx', 'sim/introduction.ts', 'strategic/simulation/reducer.ts']) {
      expect(read(p)).not.toMatch(/\bfetch\(|sendBeacon|XMLHttpRequest|WebSocket|https?:\/\//);
    }
  });

  it('regel 1: "Klarar du veckans mål blir krogen kvar. Tre bokslut under noll i rad, och den stänger."', () => {
    const r = pickLang(TABLE, 'sv').rules;
    const w = r.numberWord[RISK.closeAfterWeeksBelowZero];
    expect(r.rule1(w[0].toUpperCase() + w.slice(1))).toBe('Klarar du veckans mål blir krogen kvar. Tre bokslut under noll i rad, och den stänger.');
    const e = pickLang(TABLE, 'en').rules;
    expect(e.rule1('Three')).toBe("Meet the week's target and the restaurant stays. Three settlements below zero in a row, and it closes.");
  });

  it('inget skript börjar längre med bussen', () => {
    for (const f of readdirSync(SCRIPTS).filter((x) => x.endsWith('.mjs'))) {
      const s = readFileSync(resolve(SCRIPTS, f), 'utf8');
      expect(s, f).not.toMatch(/\.bus-stage|\.end-buttons/);
    }
  });
});
