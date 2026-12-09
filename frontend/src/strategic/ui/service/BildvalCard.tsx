// ORDER 370C §1 / ORDER 377 (Anders 2026-12-09) — UI för bildval-formatet: ett rutnät med bilder,
// spelaren markerar en eller flera. Namnen under bilderna visas först efter svaret — spelaren ska
// känna igen föremålet, inte läsa svaret på etiketten. Flera-rätta-frågor har knappen aktiv så fort
// minst en bild är markerad.

import { useState } from 'react';
import type { BildvalQuestion } from '../../knowledge/questionFormats';
import { scoreQuestion } from '../../knowledge/questionFormats';
import { bildLabelSv, bildPngUrl } from '../../../content/bildval/bildsamling';
import { strings } from '../../../content/strings';

interface Props {
  question: BildvalQuestion;
  onSubmit?: (score: number, selected: number[]) => void;
}

export function BildvalCard({ question, onSubmit }: Props) {
  const t = strings.knowledge.bildval;
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [submitted, setSubmitted] = useState<null | { score: number; selected: number[] }>(null);
  const multiCorrect = question.items.filter((i) => i.correct).length > 1;

  const toggle = (i: number) => {
    if (submitted) return;
    const next = new Set(selected);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setSelected(next);
  };

  const submit = () => {
    const picks = [...selected].sort((a, b) => a - b);
    const score = scoreQuestion(question, { format: 'bildval', selected: picks });
    setSubmitted({ score, selected: picks });
    onSubmit?.(score, picks);
  };

  return (
    <div className="nx nx-bildval-card" data-testid="bildval-card">
      <h3>{question.prompt}</h3>
      <p className="nx-small nx-muted" data-testid="bildval-hint">{multiCorrect ? t.hintMulti : t.hintSingle}</p>
      <div
        data-testid="bildval-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.min(question.items.length, 3)}, 1fr)`,
          gap: 12,
          margin: '12px 0'
        }}
      >
        {question.items.map((item, i) => {
          const isSelected = selected.has(i);
          const state: 'open' | 'hit' | 'miss' | 'wrong' | 'other' = !submitted
            ? 'open'
            : item.correct
              ? (isSelected ? 'hit' : 'miss')
              : (isSelected ? 'wrong' : 'other');
          const borderColor =
            state === 'hit' ? '#4a7a3a'
            : state === 'wrong' ? '#8a3a3a'
            : state === 'miss' ? '#4a7a3a'
            : isSelected ? '#c9a24a'
            : 'rgba(255,255,255,.15)';
          const borderStyle = state === 'miss' ? 'dashed' : 'solid';
          return (
            <button
              key={item.imageId}
              type="button"
              disabled={submitted !== null}
              onClick={() => toggle(i)}
              data-testid={`bildval-item-${i}`}
              data-image-id={item.imageId}
              data-selected={isSelected}
              data-state={state}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: 8,
                background: isSelected ? 'rgba(201,162,74,.12)' : 'rgba(255,255,255,.04)',
                border: `2px ${borderStyle} ${borderColor}`,
                borderRadius: 6,
                cursor: submitted ? 'default' : 'pointer',
                color: 'inherit',
                font: 'inherit'
              }}
            >
              <img
                src={bildPngUrl(item.imageId)}
                alt={submitted ? bildLabelSv(item.imageId) : ''}
                style={{
                  width: '100%',
                  height: 120,
                  objectFit: 'contain',
                  background: 'rgba(255,255,255,.02)'
                }}
              />
              {submitted && (
                <div style={{ marginTop: 6, textAlign: 'center' }}>
                  <div className="nx-small">{bildLabelSv(item.imageId)}</div>
                  {state === 'hit' && (
                    <span className="nx-small" style={{ color: '#4a7a3a', fontWeight: 700 }}>✓ {t.correctBadge}</span>
                  )}
                  {state === 'wrong' && (
                    <span className="nx-small" style={{ color: '#8a3a3a', fontWeight: 700 }}>✗ {t.wrongBadge}</span>
                  )}
                  {state === 'miss' && (
                    <span className="nx-small" style={{ color: '#4a7a3a', fontWeight: 700 }}>
                      {multiCorrect ? t.missedMultiBadge : t.missedSingleBadge}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
      {!submitted ? (
        <button
          type="button"
          className="nx-button"
          onClick={submit}
          disabled={selected.size === 0}
          data-testid="bildval-submit"
        >
          {t.submit}
        </button>
      ) : (
        // ORDER 377.3 (Anders 2026-12-09, D13b §4) — förklaringen står på ett papper under
        // rutnätet. Mässing/papper-tonerna följer samma palett som de andra svarskorten.
        <div
          className="nx-bildval-result"
          data-testid="bildval-result"
          style={{
            marginTop: 12,
            padding: '12px 14px',
            background: 'rgba(245,234,213,.08)',
            border: '1px solid rgba(185,138,60,.4)',
            borderRadius: 4,
            boxShadow: '0 2px 4px rgba(0,0,0,.2)'
          }}
        >
          <p style={{ margin: 0 }}>
            <strong style={{ color: '#b98a3c' }}>{t.scoreLabel}:</strong> {(submitted.score * 100).toFixed(0)}%
          </p>
          <p className="nx-small" style={{ marginTop: 6, marginBottom: 0 }}>{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
