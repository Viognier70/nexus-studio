// ORDER 409 Del 3 — F6 Det blinda glaset. Ledtrådarna avslöjas en i taget;
// spelaren väljer vilket vin (eller vilken dryck) det är. ORDER 409 iter 2
// LEVERANSNOT: inga poäng — mätaren visar bara antal använda ledtrådar.
import { useState } from 'react';
import type { BlindaGlasetTask, FormResult } from './types';

export interface BlindaGlasetFormProps { task: BlindaGlasetTask; lang: 'sv' | 'en'; onSubmit: (r: FormResult) => void; }

export function BlindaGlasetForm({ task, lang, onSubmit }: BlindaGlasetFormProps) {
  const [reveal, setReveal] = useState(1);
  const [picked, setPicked] = useState<string | null>(null);
  const submit = () => {
    const correct = picked === task.correctOptionId ? 1 : 0;
    onSubmit({ correct, selected: { picked, cluesUsed: reveal }, correctSolution: task.correctOptionId });
  };
  return (
    <div className="nx nx-safe-area" data-testid="form-blinda-glaset" data-form="F6">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      <div data-testid="form-blinda-glaset-mater" className="nx-small nx-muted" style={{ marginBottom: 12 }}>
        {lang === 'sv' ? `Ledtrådar: ${reveal} av ${task.clues.length} · tidigt svar ger ett högre resultat i rundan` : `Clues: ${reveal} of ${task.clues.length} · earlier answer gives a higher round score`}
      </div>
      <ul style={{ padding: 0, listStyle: 'none', margin: '12px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {task.clues.slice(0, reveal).map((c, i) => (
          <li key={i} data-testid={`form-blinda-glaset-clue-${i}`} style={{ padding: 10, background: 'rgba(232,185,58,.08)', borderLeft: '3px solid var(--w-gold, #e8b93a)' }}>
            {lang === 'sv' ? c.sv : c.en}
          </li>
        ))}
      </ul>
      {reveal < task.clues.length && (
        <button type="button" className="nx-btn nx-btn-ghost" onClick={() => setReveal((n) => n + 1)} data-testid="form-blinda-glaset-mer">
          {lang === 'sv' ? 'Visa en till ledtråd' : 'Show another clue'}
        </button>
      )}
      <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {task.options.map((o) => (
          <button
            key={o.id}
            type="button"
            data-active={picked === o.id}
            onClick={() => setPicked(o.id)}
            className="nx-btn nx-btn-ghost"
            style={{ borderColor: picked === o.id ? 'var(--w-gold, #e8b93a)' : undefined }}
            data-testid={`form-blinda-glaset-opt-${o.id}`}
          >
            {lang === 'sv' ? o.label.sv : o.label.en}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="nx-btn nx-btn-primary" disabled={!picked} onClick={submit} data-testid="form-blinda-glaset-submit">{lang === 'sv' ? 'Lämna in' : 'Submit'}</button>
      </div>
    </div>
  );
}
