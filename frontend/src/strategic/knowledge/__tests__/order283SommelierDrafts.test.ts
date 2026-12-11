// ORDER 283 — innehållet ur Vision Owners tidigare spel Sommelier
// Championship: frågorna som utkast i frågebanken, kriskorten som
// raketutkast, och introduktionen till de tre kunskapsformerna i Måltidens
// hus. Utkasten används inte i spelet förrän Vision Owner granskat dem.

import { describe, expect, it } from 'vitest';
import { DRAFT_META, DRAFT_TEXT_FILES, authoredQuestions, validateBank } from '../questionBank';
import { CRISIS_DRAFTS, CRISIS_DRAFT_FILES, incidentBankFor, validateIncidentBank } from '../../../sim/incidentBank';
import { reducer } from '../../simulation/reducer';
import { makeNewGameState } from '../../simulation/model';
import { strings } from '../../../content/strings';

describe('ORDER 283 — frågorna som utkast', () => {
  // ORDER 350A § 5 — silver- och guldutkasten flyttades från drafts.*
  // till bank.* så spelet läser dem. De sju brons-utkasten ligger kvar
  // här tills de skrivs om enligt M6 (en innehållsorder).
  it('kvarvarande brons-utkast är giltiga på engelska och svenska, alla med status utkast', () => {
    expect(DRAFT_META.length).toBeGreaterThan(0);
    expect(validateBank(DRAFT_META, DRAFT_TEXT_FILES)).toEqual([]);
    for (const q of DRAFT_META) expect(q.status).toBe('utkast');
  });

  it('domänen ger paviljong och axel: vetenskap, hantverk, estetisk gestaltning', () => {
    const want: Record<string, [string, string]> = {
      maltidbiblioteket: ['episteme', 'null'],
      stensota: ['techne', 'sommellerie'],
      kalastorget: ['phronesis', 'null']
    };
    for (const q of DRAFT_META) expect([q.axis, String(q.track)]).toEqual(want[q.pavilion]);
    // Efter ORDER 350A kan paviljongsuppsättningen vara mindre (bara de
    // paviljonger som fortfarande har utkast kvar).
    const found = new Set(DRAFT_META.map((q) => q.pavilion));
    for (const p of found) expect(Object.keys(want)).toContain(p);
  });

  it('forskningen står i fältet reference, utan påhittade länkar', () => {
    const withRef = DRAFT_META.filter((q) => q.reference);
    expect(withRef.length).toBeGreaterThan(0);
    for (const q of withRef) expect(q.reference!.url).toBeNull();
  });

  it('rätt svar fördelas rimligt över alternativen', () => {
    // Med färre utkast kvar är fördelningen känsligare; tröskeln höjs
    // tills vidare till 0.6 (ORDER 350A).
    const at = [0, 1, 2, 3].map((i) => DRAFT_META.filter((q) => q.correctIndex === i).length);
    expect(Math.max(...at) / DRAFT_META.length).toBeLessThanOrEqual(0.6);
  });

  it('kvarvarande utkast som flyttats in i spelet läses som riktiga frågor', () => {
    // Silver/guld-utkasten (somm-*) finns nu i BANK_META via ORDER 350A § 5.
    // Brons-utkasten (som somm-v1, somm-h1 m.fl.) ligger fortfarande kvar i
    // DRAFT_META och ska INTE synas som authored.
    const draftIds = new Set(DRAFT_META.map((q) => q.id));
    const authoredSomm = authoredQuestions().filter((q) => q.id.startsWith('somm-'));
    // Alla "somm-"-frågor i authoredQuestions ska vara flyttade (dvs inte längre i drafts).
    for (const q of authoredSomm) expect(draftIds.has(q.id)).toBe(false);
  });
});

describe('ORDER 283 — kriskorten som raketutkast', () => {
  it('nio raketer med tre steg, giltiga, med status utkast och originalets steg markerat', () => {
    expect(CRISIS_DRAFTS).toHaveLength(9);
    expect(validateIncidentBank(CRISIS_DRAFT_FILES.meta, CRISIS_DRAFT_FILES.text)).toEqual([]);
    for (const meta of CRISIS_DRAFT_FILES.meta.incidents as unknown as { status: string; originalStep: number; reach: string }[]) {
      expect(meta.status).toBe('utkast');
      expect([0, 1, 2]).toContain(meta.originalStep);
      expect(['self', 'zone', 'village']).toContain(meta.reach);
    }
  });

  it('utkasten är inte med i vinbarens bank', () => {
    expect(incidentBankFor('vinbar').some((i) => i.id.startsWith('somm-'))).toBe(false);
  });
});

describe('ORDER 283 — introduktionen i Måltidens hus', () => {
  it('tre kunskapsformer, och den visas en gång', () => {
    // ORDER 301 — ordningen i kunskapsgrunden: att veta, att bedöma, att göra.
    // ORDER 313 §4 — ordningen Episteme, Techne, Phronesis.
    // ORDER 384C (Anders 2026-12-11, A6) — spelets kortform först: Know/Do/Judge
    // (engelska testspråket), Veta/Göra/Bedöma på svenska.
    expect(strings.houseIntro.forms.map((f) => f.name)).toEqual(['Know', 'Do', 'Judge']);
    const s = makeNewGameState(1);
    expect(s.houseIntroSeen ?? false).toBe(false);
    const seen = reducer(s, { type: 'SEE_HOUSE_INTRO' });
    expect(seen.houseIntroSeen).toBe(true);
    expect(reducer(seen, { type: 'SEE_HOUSE_INTRO' })).toBe(seen);
  });
});
