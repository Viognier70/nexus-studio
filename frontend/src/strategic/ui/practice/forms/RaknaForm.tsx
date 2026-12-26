// ORDER 409 Del 3 — F7 Räkna. Spelaren matar in ett tal med sin enhet.
// Rätt inom `tolerance` → 1, annars 0.
import { useState } from 'react';
import type { FormResult, RaknaTask } from './types';

export interface RaknaFormProps { task: RaknaTask; lang: 'sv' | 'en'; onSubmit: (r: FormResult) => void; }

export function RaknaForm({ task, lang, onSubmit }: RaknaFormProps) {
  const [v, setV] = useState('');
  const num = Number(v.replace(',', '.'));
  const isValid = v.length > 0 && !Number.isNaN(num);
  const submit = () => {
    const correct = Math.abs(num - task.correctValue) <= task.tolerance ? 1 : 0;
    onSubmit({ correct, selected: num, correctSolution: task.correctValue });
  };
  return (
    <div className="nx nx-safe-area" data-testid="form-rakna" data-form="F7">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      <div style={{ margin: '16px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          type="number"
          step="any"
          value={v}
          onChange={(e) => setV(e.target.value)}
          data-testid="form-rakna-input"
          style={{ flex: 1, padding: 10, fontSize: 18, background: 'var(--w-paper, #f5ead5)', color: 'var(--w-ink, #2a1c13)', border: '1px solid var(--nx-rule)', borderRadius: 6 }}
        />
        <span className="nx-label">{task.unit}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="nx-btn nx-btn-primary" disabled={!isValid} onClick={submit} data-testid="form-rakna-submit">
          {lang === 'sv' ? 'Lämna in' : 'Submit'}
        </button>
      </div>
    </div>
  );
}
