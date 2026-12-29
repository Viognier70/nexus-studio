// ORDER 414 Del 2 (Anders 2026-12-28) — F9 Rusningen. Ordningsuppgift med
// synlig klocka: spelaren sorterar händelserna i prioritetsordning innan
// tiden rinner ut. Baserat på F3 Lägg i ordning (OrdningForm). Om task.timeMs
// är null visas "Tid saknas"-flagga och en fallback-tid används (20 s).
import { useEffect, useRef, useState } from 'react';
import type { FormResult, RusningenTask } from './types';

const FALLBACK_TIME_MS = 20000;

export interface RusningenFormProps {
  task: RusningenTask;
  lang: 'sv' | 'en';
  onSubmit: (r: FormResult) => void;
}

export function RusningenForm({ task, lang, onSubmit }: RusningenFormProps) {
  const timeMs = task.timeMs ?? FALLBACK_TIME_MS;
  const timeFlag = task.timeMs == null;
  const [order, setOrder] = useState<string[]>([...task.steps]);
  const [submitted, setSubmitted] = useState(false);
  const [t0] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const submittedRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  const elapsed = now - t0;
  const timeLeft = Math.max(0, timeMs - elapsed);
  const over = timeLeft === 0;

  const move = (i: number, dir: -1 | 1) => {
    if (submittedRef.current) return;
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const correct = order.every((it, i) => it === task.correctOrder[i]) ? 1 : 0;
    setSubmitted(true);
    window.setTimeout(
      () => onSubmit({ correct, selected: order, correctSolution: task.correctOrder }),
      900
    );
  };

  useEffect(() => {
    if (over && !submittedRef.current) submit();
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [over]);

  const isCorrect = order.every((it, i) => it === task.correctOrder[i]);

  return (
    <div className="nx nx-safe-area" data-testid="form-rusningen" data-form="F9">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      <div
        className="nx-label"
        data-testid="form-rusningen-time"
        data-time-flag={String(timeFlag)}
        style={{ marginBottom: 12 }}
      >
        {timeFlag
          ? lang === 'sv'
            ? `Tid saknas (fallback ${Math.ceil(timeLeft / 1000)} s)`
            : `Time missing (fallback ${Math.ceil(timeLeft / 1000)} s)`
          : lang === 'sv'
          ? `Tid kvar: ${Math.ceil(timeLeft / 1000)} s`
          : `Time left: ${Math.ceil(timeLeft / 1000)} s`}
      </div>
      <p className="nx-small nx-muted">
        {lang === 'sv' ? 'Dra eller använd pilarna. Lämna in innan tiden är ute.' : 'Drag or use the arrows. Submit before time runs out.'}
      </p>
      <ol style={{ listStyle: 'none', padding: 0, margin: '16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {order.map((it, i) => (
          <li key={it} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, border: '1px solid var(--nx-rule)', borderRadius: 8, background: 'var(--w-paper, #f5ead5)', color: 'var(--w-ink, #2a1c13)' }}>
            <span style={{ flex: 1 }}><strong>{i + 1}.</strong> {it}</span>
            <button type="button" className="nx-btn nx-btn-ghost" onClick={() => move(i, -1)} disabled={i === 0 || submitted} data-testid={`form-rusningen-up-${i}`}>↑</button>
            <button type="button" className="nx-btn nx-btn-ghost" onClick={() => move(i, 1)} disabled={i === order.length - 1 || submitted} data-testid={`form-rusningen-down-${i}`}>↓</button>
          </li>
        ))}
      </ol>
      {submitted && task.explanation && (
        <p className="nx-small" data-testid="form-rusningen-feedback" data-correct={String(isCorrect)} style={{ padding: 12, borderRadius: 8, background: 'var(--w-paper, #f5ead5)', color: 'var(--w-ink, #2a1c13)' }}>
          <b>{isCorrect ? (lang === 'sv' ? 'Rätt.' : 'Right.') : (lang === 'sv' ? 'Fel.' : 'Wrong.')}</b>{' '}
          {lang === 'sv' ? task.explanation.sv : task.explanation.en}
        </p>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="nx-btn nx-btn-primary" disabled={submitted} onClick={submit} data-testid="form-rusningen-submit">
          {lang === 'sv' ? 'Lämna in' : 'Submit'}
        </button>
      </div>
    </div>
  );
}
