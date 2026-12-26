// ORDER 409 Del 3 — F9 Rusningen. Tidspressad miniatyr: en kö av händelser
// som spelaren prioriterar genom att klicka. Klarar man allt inom tid →
// correct = 1, annars delpoäng. Enkel skiss; D21 del 2 levererar riktig.
import { useEffect, useState } from 'react';
import type { FormResult, RusningenTask } from './types';

export interface RusningenFormProps { task: RusningenTask & { events?: { id: string; label: { sv: string; en: string } }[]; timeMs?: number }; lang: 'sv' | 'en'; onSubmit: (r: FormResult) => void; }

export function RusningenForm({ task, lang, onSubmit }: RusningenFormProps) {
  const events = task.events ?? [];
  const timeMs = task.timeMs ?? 20000;
  const [handled, setHandled] = useState<Set<string>>(new Set());
  const [t0] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);
  const elapsed = now - t0;
  const timeLeft = Math.max(0, timeMs - elapsed);
  const over = timeLeft === 0;
  const submit = () => {
    const correct = events.length > 0 ? handled.size / events.length : 0;
    onSubmit({ correct, selected: [...handled], correctSolution: events.map((e) => e.id) });
  };
  useEffect(() => { if (over) submit(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [over]);
  return (
    <div className="nx nx-safe-area" data-testid="form-rusningen" data-form="F9">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      <div className="nx-label" data-testid="form-rusningen-time" style={{ marginBottom: 12 }}>
        {lang === 'sv' ? `Tid kvar: ${Math.ceil(timeLeft / 1000)} s` : `Time left: ${Math.ceil(timeLeft / 1000)} s`}
      </div>
      <ul style={{ padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {events.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              className="nx-btn nx-btn-ghost"
              disabled={handled.has(e.id)}
              onClick={() => setHandled((s) => new Set(s).add(e.id))}
              data-testid={`form-rusningen-${e.id}`}
              style={{ width: '100%', textAlign: 'left' }}
            >
              {handled.has(e.id) ? '✓ ' : ''}{lang === 'sv' ? e.label.sv : e.label.en}
            </button>
          </li>
        ))}
      </ul>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="nx-btn nx-btn-primary" onClick={submit} data-testid="form-rusningen-submit">
          {lang === 'sv' ? 'Lämna in' : 'Submit'}
        </button>
      </div>
    </div>
  );
}
