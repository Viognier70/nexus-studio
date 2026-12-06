// ORDER 350G2 (Anders 2026-12-03) — UI för ordning-formatet: spelaren ordnar stegen i rätt
// ordning (minimal: upp/ner-pilar; ingen drag-drop ännu). Delpoäng per par som ligger rätt
// efter varandra; ett kritiskt steg fail:ar hela uppgiften.
// ORDER 350M (Anders 2026-12-04) — spelartexten flyttad till strings.knowledge.ordning.

import { useState } from 'react';
import type { OrdningQuestion } from '../../knowledge/questionFormats';
import { scoreQuestion } from '../../knowledge/questionFormats';
import { strings } from '../../../content/strings';

interface Props {
  question: OrdningQuestion;
  onSubmit?: (score: number, ordering: number[]) => void;
}

export function OrdningCard({ question, onSubmit }: Props) {
  const t = strings.knowledge.ordning;
  // Initialt: steg i omvänd ordning (så spelaren måste ordna om).
  const [ordering, setOrdering] = useState<number[]>(() => [...Array(question.steps.length).keys()].reverse());
  const [submitted, setSubmitted] = useState<null | { score: number; ordering: number[] }>(null);

  const move = (from: number, dir: -1 | 1) => {
    const to = from + dir;
    if (to < 0 || to >= ordering.length) return;
    const next = [...ordering];
    [next[from], next[to]] = [next[to], next[from]];
    setOrdering(next);
  };

  const submit = () => {
    const score = scoreQuestion(question, { format: 'ordning', ordering });
    setSubmitted({ score, ordering });
    onSubmit?.(score, ordering);
  };

  return (
    <div className="nx nx-ordning-card" data-testid="ordning-card">
      <h3>{question.prompt}</h3>
      <ol style={{ listStyle: 'none', padding: 0 }}>
        {ordering.map((originalIndex, pos) => (
          <li key={originalIndex} style={{ display: 'flex', alignItems: 'center', padding: 6, marginBottom: 4, background: 'rgba(255,255,255,.05)' }}>
            <span style={{ minWidth: 24 }}>{pos + 1}.</span>
            <span style={{ flex: 1 }}>{question.steps[originalIndex]}</span>
            <button type="button" onClick={() => move(pos, -1)} disabled={pos === 0 || !!submitted} aria-label={t.moveUp}>↑</button>
            <button type="button" onClick={() => move(pos, 1)} disabled={pos === ordering.length - 1 || !!submitted} aria-label={t.moveDown}>↓</button>
          </li>
        ))}
      </ol>
      {!submitted ? (
        <button type="button" className="nx-button" onClick={submit}>{t.submit}</button>
      ) : (
        <div className="nx-ordning-result" data-testid="ordning-result">
          <p><strong>{t.scoreLabel}:</strong> {(submitted.score * 100).toFixed(0)}%</p>
          <p className="nx-small">{question.explanation}</p>
          {submitted.score === 0 && question.criticalIndex !== undefined && (
            <p className="nx-warning">{t.criticalWrong}</p>
          )}
        </div>
      )}
    </div>
  );
}
