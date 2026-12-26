// ORDER 409 Del 3 — F10 Dilemmat. Anders 2026-12-26: inget rätt svar.
// Varje val har sina följder, och de visas efteråt under "Det här hände".
// Formen bär därför inget `correctOptionId`; i stället har varje option
// en egen `consequence`. Scoringen räknar alltid `correct = 1` — ett
// dilemma har inget fel.
import { useState } from 'react';
import type { DilemmaTask, FormResult } from './types';

export interface DilemmaFormProps { task: DilemmaTask; lang: 'sv' | 'en'; onSubmit: (r: FormResult) => void; }

export function DilemmaForm({ task, lang, onSubmit }: DilemmaFormProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const submit = () => {
    setSubmitted(true);
    window.setTimeout(() => onSubmit({ correct: 1, selected: picked, correctSolution: null }), 900);
  };
  const chosen = picked ? task.options.find((o) => o.id === picked) ?? null : null;
  return (
    <div className="nx nx-safe-area" data-testid="form-dilemma" data-form="F10">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      {!submitted ? (
        <>
          <div style={{ margin: '16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {task.options.map((o) => (
              <button
                key={o.id}
                type="button"
                data-active={picked === o.id}
                onClick={() => setPicked(o.id)}
                data-testid={`form-dilemma-opt-${o.id}`}
                className="nx-btn nx-btn-ghost"
                style={{ textAlign: 'left', borderColor: picked === o.id ? 'var(--w-gold, #e8b93a)' : undefined }}
              >
                {lang === 'sv' ? o.label.sv : o.label.en}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="nx-btn nx-btn-primary" disabled={!picked} onClick={submit} data-testid="form-dilemma-submit">
              {lang === 'sv' ? 'Välj' : 'Choose'}
            </button>
          </div>
        </>
      ) : (
        <div data-testid="form-dilemma-feedback" style={{ padding: 16, borderRadius: 8, background: 'var(--w-paper, #f5ead5)', color: 'var(--w-ink, #2a1c13)' }}>
          <div className="nx-label">{lang === 'sv' ? 'Det här hände' : 'Here is what happened'}</div>
          <p style={{ margin: '8px 0 0 0' }}>
            {chosen ? (lang === 'sv' ? chosen.consequence.sv : chosen.consequence.en) : ''}
          </p>
        </div>
      )}
    </div>
  );
}
