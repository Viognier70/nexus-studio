// ORDER 414 Del 2 (Anders 2026-12-28) — F4 Kartan. Spelaren väljer rätt
// region i ett land. Regionerna läses från jordglobens wine-regions.json
// via wineRegionsRegistry; rätt svar jämförs mot task.correctRegionId.
// En egentlig karta kommer i egen iteration; här är en listbaserad variant
// i D21-stil (knappar per region, bladade i två kolumner).

import { useMemo, useState } from 'react';
import type { FormResult, KartanTask } from './types';
import { countryRegions } from '../../../content/practice/jordglob/wineRegionsRegistry';

export interface KartanFormProps {
  task: KartanTask;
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

export function KartanForm({ task, lang, onSubmit }: KartanFormProps) {
  const country = countryRegions(task.countryId);
  const regions = useMemo(() => shuffle(country?.districts ?? []), [task.id]);
  const [picked, setPicked] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  if (!country || regions.length === 0) {
    return (
      <div className="nx nx-safe-area" data-testid="form-kartan" data-form="F4" data-empty="true">
        <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
        <p>{lang === 'sv' ? 'Kartan saknas i jordglobens data.' : 'The map is missing from the globe data.'}</p>
        <button
          type="button"
          className="nx-btn nx-btn-primary"
          onClick={() => onSubmit({ correct: 0, selected: null, correctSolution: task.correctRegionId })}
          data-testid="form-kartan-skip"
        >
          {lang === 'sv' ? 'Hoppa över' : 'Skip'}
        </button>
      </div>
    );
  }

  const submit = () => {
    if (!picked || answered) return;
    setAnswered(true);
  };

  const next = () => {
    const correct = picked === task.correctRegionId ? 1 : 0;
    onSubmit({ correct, selected: picked, correctSolution: task.correctRegionId });
  };

  const isCorrect = answered && picked === task.correctRegionId;

  return (
    <div className="nx nx-safe-area" data-testid="form-kartan" data-form="F4">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      <div className="nx-small nx-muted" style={{ marginBottom: 12 }}>
        {lang === 'sv' ? country.nameSv : country.nameEn}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '16px 0' }}>
        {regions.map((r) => {
          const isPicked = picked === r.id;
          const isRight = answered && r.id === task.correctRegionId;
          const isWrong = answered && isPicked && r.id !== task.correctRegionId;
          return (
            <button
              key={r.id}
              type="button"
              data-active={isPicked}
              data-state={isRight ? 'right' : isWrong ? 'wrong' : isPicked ? 'picked' : ''}
              onClick={() => !answered && setPicked(r.id)}
              disabled={answered}
              className="nx-btn nx-btn-ghost"
              style={{ textAlign: 'left', borderColor: isPicked ? 'var(--w-gold, #e8b93a)' : undefined }}
              data-testid={`form-kartan-region-${r.id}`}
            >
              {lang === 'sv' ? r.nameSv : r.nameEn}
            </button>
          );
        })}
      </div>
      {answered && task.explanation && (
        <p className="nx-small" data-testid="form-kartan-feedback" data-correct={String(isCorrect)} style={{ padding: 12, borderRadius: 8, background: 'var(--w-paper, #f5ead5)', color: 'var(--w-ink, #2a1c13)' }}>
          <b>{isCorrect ? (lang === 'sv' ? 'Rätt.' : 'Right.') : (lang === 'sv' ? 'Fel.' : 'Wrong.')}</b>{' '}
          {lang === 'sv' ? task.explanation.sv : task.explanation.en}
        </p>
      )}
      {answered && !task.explanation && (
        <p className="nx-small" data-testid="form-kartan-feedback" data-correct={String(isCorrect)}>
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
            data-testid="form-kartan-submit"
          >
            {lang === 'sv' ? 'Svara' : 'Answer'}
          </button>
        ) : (
          <button
            type="button"
            className="nx-btn nx-btn-primary"
            onClick={next}
            data-testid="form-kartan-next"
          >
            {lang === 'sv' ? 'Nästa' : 'Next'}
          </button>
        )}
      </div>
    </div>
  );
}
