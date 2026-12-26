// ORDER 409 Del 2 — skärmen efter en övningsrunda. Fem uppgifter → antal
// rätt (0..5). Godkänd runda = ≥4 rätt (används för prov-upplåsning).
// Ingen kredit ges. D21 del 1 v2 styling.

import type { Subcategory } from '../../content/practice/types';
import { PRACTICE_ROUND_PASS_THRESHOLD, PRACTICE_ROUND_SIZE } from '../../content/practice/types';
import './practiceRoom.css';

export interface PracticeRoundResultProps {
  subcategory: Subcategory;
  correct: number;
  lang: 'sv' | 'en';
  onAgain: () => void;
  onDone: () => void;
}

export function PracticeRoundResult({ subcategory, correct, lang, onAgain, onDone }: PracticeRoundResultProps) {
  const passed = correct >= PRACTICE_ROUND_PASS_THRESHOLD;
  const name = lang === 'sv' ? subcategory.nameSv : subcategory.nameEn;
  return (
    <div
      className="nx nx-screen nx-safe-area nx-practice-room nx-practice-result"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'sv' ? `Resultat · ${name}` : `Result · ${name}`}
      data-testid="practice-round-result"
      data-passed={String(passed)}
    >
      <header className="nx-practice-head">
        <div className="nx-ph-left">
          <div className="nx-practice-kick">
            {lang === 'sv' ? 'Övning · Rundans resultat' : 'Practice · Round result'}
          </div>
          <h1 className="nx-practice-title">{name}</h1>
        </div>
        <div className="nx-ph-right">
          <p className="nx-practice-lead">
            {lang === 'sv'
              ? 'En godkänd runda är minst 4 av 5 rätt.'
              : 'A passed round is at least 4 of 5 correct.'}
          </p>
        </div>
      </header>

      <section className="nx-practice-result-big" data-passed={String(passed)}>
        <div className="nx-practice-result-cap">
          {lang === 'sv' ? 'Rundan' : 'The round'}
        </div>
        <div className="nx-practice-result-num">
          {correct} <em>{lang === 'sv' ? 'av' : 'of'} {PRACTICE_ROUND_SIZE}</em>
        </div>
        <div className="nx-practice-result-dots">
          {Array.from({ length: PRACTICE_ROUND_SIZE }).map((_, i) => (
            <span
              key={i}
              className="nx-practice-result-dot"
              data-state={i < correct ? 'ok' : 'bad'}
              aria-hidden
            />
          ))}
        </div>
        <div className="nx-practice-result-caption">
          {passed
            ? lang === 'sv'
              ? 'Godkänd runda'
              : 'Round passed'
            : lang === 'sv'
            ? 'Inte godkänd runda ännu'
            : 'Round not passed yet'}
        </div>
      </section>

      <p className="nx-practice-lead">
        {lang === 'sv'
          ? 'Övning ger evidens i portföljen men inga krediter.'
          : 'Practice gives evidence in your portfolio but no credits.'}
      </p>

      <div className="nx-practice-foot">
        <button type="button" onClick={onDone} data-testid="practice-round-done">
          {lang === 'sv' ? 'Stäng' : 'Close'}
        </button>
        <button
          type="button"
          className="nx-practice-exam-btn"
          style={{ width: 'auto', minHeight: 40 }}
          onClick={onAgain}
          data-testid="practice-round-again"
        >
          {lang === 'sv' ? 'Kör en till runda' : 'Run another round'}
        </button>
      </div>
    </div>
  );
}
