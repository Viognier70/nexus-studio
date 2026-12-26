// ORDER 409 Del 3 — F3 Lägg i ordning. Som Sortera men över en process
// (steg 1 → steg 2 → ...). Samma UX.
import { useState } from 'react';
import type { FormResult, OrdningTask } from './types';

export interface OrdningFormProps { task: OrdningTask; lang: 'sv' | 'en'; onSubmit: (r: FormResult) => void; }

export function OrdningForm({ task, lang, onSubmit }: OrdningFormProps) {
  const [order, setOrder] = useState<string[]>([...task.steps]);
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };
  const submit = () => {
    const correct = order.every((it, i) => it === task.correctOrder[i]) ? 1 : 0;
    onSubmit({ correct, selected: order, correctSolution: task.correctOrder });
  };
  return (
    <div className="nx nx-safe-area" data-testid="form-ordning" data-form="F3">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      {/* ORDER 410 Del 2 fynd 2 (Anders 2026-12-26) — "Dra eller använd pilarna".
          Dragstöd flaggat: pilarna fungerar; drag läggs till i egen iteration. */}
      <p className="nx-small nx-muted" data-testid="form-ordning-hint">
        {lang === 'sv' ? 'Dra eller använd pilarna för att flytta steget.' : 'Drag or use the arrows to move the step.'}
      </p>
      <ol style={{ listStyle: 'none', padding: 0, margin: '16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {order.map((it, i) => (
          <li key={it} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, border: '1px solid var(--nx-rule)', borderRadius: 8, background: 'var(--w-paper, #f5ead5)', color: 'var(--w-ink, #2a1c13)' }}>
            <span style={{ flex: 1 }}><strong>Steg {i + 1}.</strong> {it}</span>
            <button type="button" className="nx-btn nx-btn-ghost" onClick={() => move(i, -1)} disabled={i === 0} data-testid={`form-ordning-up-${i}`}>↑</button>
            <button type="button" className="nx-btn nx-btn-ghost" onClick={() => move(i, 1)} disabled={i === order.length - 1} data-testid={`form-ordning-down-${i}`}>↓</button>
          </li>
        ))}
      </ol>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="nx-btn nx-btn-primary" onClick={submit} data-testid="form-ordning-submit">{lang === 'sv' ? 'Lämna in' : 'Submit'}</button>
      </div>
    </div>
  );
}
