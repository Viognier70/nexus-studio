// ORDER 409 Del 3 — F1 Para ihop. Spelaren klickar en vänster-item sedan
// en höger-item för att skapa ett par. Ikonen under byggs upp när alla par
// stämmer. Enkel skiss som ersätts när D21 del 2 levererar.

import { useState } from 'react';
import type { FormResult } from './types';
import type { ParaIhopTask } from './types';

export interface ParaIhopFormProps {
  task: ParaIhopTask;
  lang: 'sv' | 'en';
  onSubmit: (result: FormResult) => void;
}

export function ParaIhopForm({ task, lang, onSubmit }: ParaIhopFormProps) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [leftPick, setLeftPick] = useState<string | null>(null);

  const total = task.pairs.length;
  const done = Object.keys(selections).length;

  function toggleLeft(left: string) {
    setLeftPick((cur) => (cur === left ? null : left));
  }
  function pickRight(right: string) {
    if (!leftPick) return;
    setSelections((s) => ({ ...s, [leftPick]: right }));
    setLeftPick(null);
  }
  function submit() {
    const correctCount = task.pairs.reduce((a, p) => a + (selections[p.left] === p.right ? 1 : 0), 0);
    const correct = correctCount / task.pairs.length;
    onSubmit({ correct, selected: selections, correctSolution: Object.fromEntries(task.pairs.map((p) => [p.left, p.right])) });
  }

  return (
    <div className="nx nx-safe-area nx-form-para-ihop" data-testid="form-para-ihop" data-form="F1">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <div className="nx-label">{lang === 'sv' ? 'Vänster' : 'Left'}</div>
          {task.pairs.map((p) => (
            <button
              key={p.left}
              type="button"
              className="nx-btn nx-btn-ghost"
              data-active={leftPick === p.left}
              data-matched={selections[p.left] != null}
              style={{ width: '100%', marginBottom: 6 }}
              onClick={() => toggleLeft(p.left)}
            >
              {p.left}
              {selections[p.left] != null && ` → ${selections[p.left]}`}
            </button>
          ))}
        </div>
        <div>
          <div className="nx-label">{lang === 'sv' ? 'Höger' : 'Right'}</div>
          {task.pairs.map((p) => (
            <button
              key={p.right}
              type="button"
              className="nx-btn nx-btn-ghost"
              disabled={Object.values(selections).includes(p.right)}
              style={{ width: '100%', marginBottom: 6 }}
              onClick={() => pickRight(p.right)}
            >
              {p.right}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
        <button
          type="button"
          className="nx-btn nx-btn-primary"
          disabled={done !== total}
          onClick={submit}
          data-testid="form-para-ihop-submit"
        >
          {lang === 'sv' ? 'Lämna in' : 'Submit'}
        </button>
      </div>
    </div>
  );
}
