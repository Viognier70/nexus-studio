// ORDER 387 (Anders 2026-12-14, D14b §1) — medaljsidan efter inträdesprovet.
// Layouten ordagrant från Designs prototyp `D14b - Medalj och forberedelse.dc.html`,
// isMedal-grenen (rad 29–75). Data in: provresultat (6/7/8), medaljer, lån.
//
// Visas när bestExamCorrect är satt och spelaren står inför "Ta foodtrucken".
// "Ta foodtrucken" dispatchar LADDER_TAKE.

import { useLanguage } from '../../content/language';
import { strings } from '../../content/strings';
import { foodtruckLoanSek } from '../../sim/ladder';
import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { depositSek } from '../../sim/ladder';
import type { SimulationState } from '../types';
import './medalj.css';

interface Props {
  // Dev-override: tvinga visa med givet poäng + språk även utan sim-tillstånd.
  forceScore?: 6 | 7 | 8;
  onTake?: () => void;
  onPractice?: () => void;
}

export function MedaljOverlay({ forceScore, onTake, onPractice }: Props) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  const d14b = strings.d14b;

  // Poäng: forceScore prioriteras. Annars sim.introduction.bestExamCorrect.
  const score = forceScore ?? (sim.introduction?.bestExamCorrect ?? 6);
  const modeK: 'decide' | 'two' | 'free' = score >= 8 ? 'free' : score === 7 ? 'two' : 'decide';
  const loan = forceScore
    ? ({ 6: 10000, 7: 15000, 8: 20000 })[forceScore] ?? 10000
    : foodtruckLoanSek(sim);
  // Vinbarens krav från balance.ts (via sim/ladder.ts depositSek) — "kräver 2
  // silvermedaljer och N kr" betyder att N räknas som om spelaren hade silver i
  // vinbarens huvudpaviljong (stensota) och en till.
  const synthesizedMedals: SimulationState['medals'] = { stensota: 'silver', maltidbiblioteket: 'silver' };
  const vinbarCost = depositSek('vinbar', synthesizedMedals);
  const kr = (n: number) => n.toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-GB').replace(/,/g, ' ');

  const sv = lang === 'sv';

  // Områdena och miss-mönstret: exempel per Designs prototyp (LEVERANSNOT flaggar som exempel).
  const AREAS: Array<[keyof typeof d14b.area, 'veta' | 'gora' | 'bedoma', number]> = [
    ['servering', 'gora', 2],
    ['vin', 'veta', 2],
    ['temp', 'veta', 1],
    ['hygien', 'gora', 1],
    ['gast', 'bedoma', 2]
  ];
  const miss: Array<[string, number]> = score === 6 ? [['vin', 1], ['temp', 1]] : score === 7 ? [['temp', 1]] : [];
  const FORM_COL: Record<string, string> = { veta: '#2f4b6e', gora: '#7a4e1a', bedoma: '#4f6b45' };

  const modeLabel = modeK === 'free' ? strings.d15.wheel.modeFree : modeK === 'two' ? strings.d15.wheel.modeTwo : strings.d15.wheel.modeDecide;

  const handleTake = () => {
    if (onTake) return onTake();
    dispatch({ type: 'LADDER_TAKE' });
  };

  const medalsText = sv ? '2 silvermedaljer' : '2 silver medals';
  const nextStepText = d14b.medal.nextStep(medalsText, kr(vinbarCost));

  return (
    <div className="nx nx-medalj-overlay" role="dialog" aria-modal="true" data-testid="medalj-overlay">
      <div className="nx-medalj-bg" />
      <div className="nx-medalj-stage">

        {/* Vänster kolumn: bronsmedaljen + områdena */}
        <div className="nx-medalj-left">
          <span className="nx-medalj-kicker">{d14b.medal.kicker}</span>
          <div className="nx-medalj-headrow">
            <span className="nx-medalj-bronze"><span className="nx-medalj-bronze-text">{d14b.medal.bronze}</span></span>
            <span className="nx-medalj-head">
              <span className="nx-medalj-score">{d14b.medal.score(score, 8)}</span>
              <span className="nx-medalj-areas-label">{d14b.medal.areas}</span>
            </span>
          </div>
          <div className="nx-medalj-areas">
            {AREAS.map(([k, f, n]) => {
              const m = (miss.find((x) => x[0] === k) || [k, 0])[1];
              const ok = n - m;
              const formLabel = f === 'veta' ? d14b.form.veta : f === 'gora' ? d14b.form.gora : d14b.form.bedoma;
              const formGr = f === 'veta' ? d14b.form.vetaGr : f === 'gora' ? d14b.form.goraGr : d14b.form.bedomaGr;
              const tag = m ? d14b.medal.weak : d14b.medal.good;
              return (
                <div key={k} className="nx-medalj-area" data-ok={m === 0}>
                  <span className="nx-medalj-area-name">{d14b.area[k]}</span>
                  <span className="nx-medalj-area-form">
                    <span style={{ color: FORM_COL[f] }}>{formLabel}</span>
                    <span className="nx-medalj-area-gr">{formGr}</span>
                  </span>
                  <span className="nx-medalj-area-dots">
                    {Array.from({ length: n }).map((_, i) => (
                      <span key={i} className="nx-medalj-dot" data-filled={i < ok} />
                    ))}
                  </span>
                  <span className="nx-medalj-area-tag" data-weak={m > 0}>{tag}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Höger topp: "Det här ger resultatet" */}
        <div className="nx-medalj-gives">
          <span className="nx-medalj-gives-title">{d14b.medal.gives}</span>
          <div className="nx-medalj-gives-row">
            <span className="nx-medalj-gives-icon">
              <svg viewBox="0 0 24 24"><path d="M3 10l9-6 9 6M5 10v8M19 10v8M9 10v8M15 10v8M3 21h18" fill="none" stroke="#2a1c13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="nx-medalj-gives-text">{d14b.medal.loan(kr(loan))}</span>
          </div>
          <div className="nx-medalj-gives-row">
            <span className="nx-medalj-gives-icon">
              <svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" fill="none" stroke="#2a1c13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="nx-medalj-gives-text">{d14b.medal.wheel(modeLabel.toLowerCase())}</span>
          </div>
          <div className="nx-medalj-gives-row">
            <span className="nx-medalj-gives-icon">
              <svg viewBox="0 0 24 24"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11ZM12 12a2 2 0 1 0 0-.1" fill="none" stroke="#2a1c13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="nx-medalj-gives-text">{d14b.medal.pitch}</span>
          </div>
        </div>

        {/* Höger botten: Åsa + knappar + nästa steg siluett */}
        <div className="nx-medalj-asa">
          <div className="nx-medalj-asa-row">
            <span className="nx-medalj-asa-portrait" role="img" aria-label="Åsa" />
            <span className="nx-medalj-asa-text">{d14b.medal.next}</span>
          </div>
          <div className="nx-medalj-asa-actions">
            <button type="button" className="nx-btn-primary-game" data-testid="medalj-take" onClick={handleTake}>
              {d14b.medal.take}
              <svg viewBox="0 0 24 24" className="nx-arrow-icon"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="#2a1c13" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" className="nx-btn-ghost-game" data-testid="medalj-practise" onClick={onPractice}>
              {d14b.medal.practise}
            </button>
          </div>
          <div className="nx-medalj-nextstep">
            <svg viewBox="0 0 24 24" className="nx-medalj-nextstep-icon"><path d="M8 3h8c0 5-1 8-4 8s-4-3-4-8ZM12 11v8M8 21h8" fill="none" stroke="#8a8076" strokeWidth="2" strokeLinecap="round" /></svg>
            <span>{nextStepText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
