// ORDER 409 Del 3 — F8 Vad är fel? Spelaren pekar ut fel i en scen.
// Enkel skiss: felen listas och spelaren klickar de hen tror är fel.

import { useState } from 'react';
import type { FormResult, VadArFelTask } from './types';

export interface VadArFelFormProps {
  task: VadArFelTask;
  lang: 'sv' | 'en';
  onSubmit: (result: FormResult) => void;
}

export function VadArFelForm({ task, lang, onSubmit }: VadArFelFormProps) {
  const [picked, setPicked] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }
  function submit() {
    const allErrorIds = new Set(task.errors.map((e) => e.id));
    let correctCount = 0;
    for (const id of picked) if (allErrorIds.has(id)) correctCount++;
    // Delpoäng: andelen rätt identifierade minus straff för fel-klick (max 0).
    const falsePositives = [...picked].filter((id) => !allErrorIds.has(id)).length;
    const score = Math.max(0, (correctCount - falsePositives) / allErrorIds.size);
    onSubmit({ correct: score, selected: [...picked], correctSolution: [...allErrorIds] });
  }

  return (
    <div className="nx nx-safe-area nx-form-vad-ar-fel" data-testid="form-vad-ar-fel" data-form="F8">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      {/* Scen-bilden visas här när D20 del A är levererad. För nu: text-lista. */}
      <p className="nx-small nx-muted">{lang === 'sv' ? 'Markera det du tror är fel' : 'Mark what you think is wrong'}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
        {task.errors.map((e) => (
          <label key={e.id} style={{ display: 'flex', gap: 8, padding: 10, border: '1px solid var(--nx-rule)', borderRadius: 8 }}>
            <input
              type="checkbox"
              checked={picked.has(e.id)}
              onChange={() => toggle(e.id)}
              data-testid={`form-vad-ar-fel-${e.id}`}
            />
            <span>{lang === 'sv' ? e.label.sv : e.label.en}</span>
          </label>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
        <button
          type="button"
          className="nx-btn nx-btn-primary"
          disabled={picked.size === 0}
          onClick={submit}
          data-testid="form-vad-ar-fel-submit"
        >
          {lang === 'sv' ? 'Lämna in' : 'Submit'}
        </button>
      </div>
    </div>
  );
}
