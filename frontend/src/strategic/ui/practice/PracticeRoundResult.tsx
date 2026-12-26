// ORDER 409 Del 2 — skärmen efter en övningsrunda. Fem uppgifter → antal
// rätt (0..5). Godkänd runda = ≥4 rätt (används för prov-upplåsning).
// Ingen kredit ges. Spelaren kan klicka "Igen" för att köra en till runda
// eller "Stäng" för att åter till övningsrummets översikt.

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
      className="nx nx-screen nx-safe-area nx-practice-round"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'sv' ? `Resultat · ${name}` : `Result · ${name}`}
      data-testid="practice-round-result"
      data-passed={String(passed)}
    >
      <header className="nx-practice-head">
        <div className="nx-label nx-accent-text">{lang === 'sv' ? 'Övning' : 'Practice'}</div>
        <h1 className="nx-heading">{name}</h1>
      </header>
      <section className="nx-practice-score" data-passed={String(passed)}>
        <span className="nx-practice-score-num">
          {correct} <small>/ {PRACTICE_ROUND_SIZE}</small>
        </span>
        <span className="nx-practice-score-caption">
          {passed
            ? lang === 'sv'
              ? 'Godkänd runda'
              : 'Round passed'
            : lang === 'sv'
            ? 'Inte godkänd runda ännu'
            : 'Round not yet passed'}
        </span>
      </section>
      <p className="nx-practice-round-note">
        {lang === 'sv'
          ? 'Övning ger evidens i portföljen men inga krediter. En godkänd runda är minst 4 av 5 rätt.'
          : 'Practice gives evidence in your portfolio but no credits. A passed round is at least 4 of 5 correct.'}
      </p>
      <div className="nx-practice-foot">
        <button type="button" className="nx-btn nx-btn-ghost" onClick={onDone} data-testid="practice-round-done">
          {lang === 'sv' ? 'Stäng' : 'Close'}
        </button>
        <button type="button" className="nx-btn nx-btn-primary" onClick={onAgain} data-testid="practice-round-again">
          {lang === 'sv' ? 'Kör en till runda' : 'Run another round'}
        </button>
      </div>
    </div>
  );
}
