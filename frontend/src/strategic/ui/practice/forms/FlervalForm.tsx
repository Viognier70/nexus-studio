// ORDER 414 Del 2 (Anders 2026-12-28) — FV Flerval. Fyra alternativ, ett
// rätt, och förklaringen visas efteråt. Alternativen blandas varje gång
// (seedad shuffle så att samma uppgift ger samma ordning per mount).
// Byggd som enkel variant av F8-stilen, utan scen-bild.

import { useMemo, useState } from 'react';
import type { FlervalTask, FormResult } from './types';

export interface FlervalFormProps {
  task: FlervalTask;
  lang: 'sv' | 'en';
  onSubmit: (r: FormResult) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function FlervalForm({ task, lang, onSubmit }: FlervalFormProps) {
  const options = useMemo(() => shuffle(task.options), [task.id]);
  const [picked, setPicked] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  const submit = () => {
    if (!picked || answered) return;
    setAnswered(true);
  };

  const next = () => {
    const correct = picked === task.correctOptionId ? 1 : 0;
    onSubmit({ correct, selected: picked, correctSolution: task.correctOptionId });
  };

  const isCorrect = answered && picked === task.correctOptionId;

  return (
    <div className="nx nx-safe-area" data-testid="form-flerval" data-form="FV">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      <div style={{ margin: '16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {options.map((o, i) => {
          const isPicked = picked === o.id;
          const isRight = answered && o.id === task.correctOptionId;
          const isWrong = answered && isPicked && o.id !== task.correctOptionId;
          return (
            <button
              key={o.id}
              type="button"
              data-active={isPicked}
              data-state={isRight ? 'right' : isWrong ? 'wrong' : isPicked ? 'picked' : ''}
              onClick={() => !answered && setPicked(o.id)}
              disabled={answered}
              className="nx-btn nx-btn-ghost"
              style={{ textAlign: 'left', borderColor: isPicked ? 'var(--w-gold, #e8b93a)' : undefined }}
              data-testid={`form-flerval-opt-${o.id}`}
            >
              <span style={{ display: 'inline-block', width: 20, marginRight: 8, opacity: 0.6 }}>
                {'ABCD'[i]}
              </span>
              {lang === 'sv' ? o.label.sv : o.label.en}
            </button>
          );
        })}
      </div>
      {answered && task.explanation && (
        <p className="nx-small" data-testid="form-flerval-feedback" data-correct={String(isCorrect)} style={{ padding: 12, borderRadius: 8, background: 'var(--w-paper, #f5ead5)', color: 'var(--w-ink, #2a1c13)' }}>
          <b>{isCorrect ? (lang === 'sv' ? 'Rätt.' : 'Right.') : (lang === 'sv' ? 'Fel.' : 'Wrong.')}</b>{' '}
          {lang === 'sv' ? task.explanation.sv : task.explanation.en}
        </p>
      )}
      {answered && !task.explanation && (
        <p className="nx-small" data-testid="form-flerval-feedback" data-correct={String(isCorrect)}>
          <b>{isCorrect ? (lang === 'sv' ? 'Rätt.' : 'Right.') : (lang === 'sv' ? 'Fel.' : 'Wrong.')}</b>
        </p>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        {!answered ? (
          <button
            type="button"
            className="nx-btn nx-btn-primary"
            disabled={!picked}
            onClick={submit}
            data-testid="form-flerval-submit"
          >
            {lang === 'sv' ? 'Svara' : 'Answer'}
          </button>
        ) : (
          <button
            type="button"
            className="nx-btn nx-btn-primary"
            onClick={next}
            data-testid="form-flerval-next"
          >
            {lang === 'sv' ? 'Nästa' : 'Next'}
          </button>
        )}
      </div>
    </div>
  );
}
