// ORDER 350G2 (Anders 2026-12-03) — UI för ordning-formatet: spelaren ordnar stegen i rätt
// ordning. Delpoäng per par som ligger rätt efter varandra; ett kritiskt steg fail:ar hela
// uppgiften.
// ORDER 350M (Anders 2026-12-04) — spelartexten flyttad till strings.knowledge.ordning.
// ORDER 360M §1 (Anders 2026-12-08) — dra-och-släpp. Pilarna tas bort (HTML5 drag-and-drop)
// med tangentbord som fallback (sortable via Tab + Enter/Mellanslag för att välja/släppa).

import { useState, type DragEvent } from 'react';
import type { OrdningQuestion } from '../../knowledge/questionFormats';
import { scoreQuestion } from '../../knowledge/questionFormats';
import { strings } from '../../../content/strings';

interface Props {
  question: OrdningQuestion;
  onSubmit?: (score: number, ordering: number[]) => void;
}

export function OrdningCard({ question, onSubmit }: Props) {
  const t = strings.knowledge.ordning;
  // Initialt: steg i omvänd ordning (så spelaren måste ordna om).
  const [ordering, setOrdering] = useState<number[]>(() => [...Array(question.steps.length).keys()].reverse());
  const [submitted, setSubmitted] = useState<null | { score: number; ordering: number[] }>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  // Tangentbords-fallback: Enter/Mellanslag väljer en rad; nästa Enter/Mellanslag släpper den på hovrade raden.
  const [keyboardPicked, setKeyboardPicked] = useState<number | null>(null);

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= ordering.length) return;
    const next = [...ordering];
    const [picked] = next.splice(from, 1);
    next.splice(to, 0, picked);
    setOrdering(next);
  };

  const onDragStart = (pos: number) => (e: DragEvent<HTMLLIElement>) => {
    setDragFrom(pos);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(pos));
  };
  const onDragOver = (pos: number) => (e: DragEvent<HTMLLIElement>) => {
    e.preventDefault();
    setDragOver(pos);
  };
  const onDrop = (pos: number) => (e: DragEvent<HTMLLIElement>) => {
    e.preventDefault();
    if (dragFrom !== null) move(dragFrom, pos);
    setDragFrom(null);
    setDragOver(null);
  };

  const onKey = (pos: number) => (e: React.KeyboardEvent<HTMLLIElement>) => {
    if (submitted) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (keyboardPicked === null) setKeyboardPicked(pos);
      else {
        move(keyboardPicked, pos);
        setKeyboardPicked(null);
      }
    } else if (e.key === 'Escape') {
      setKeyboardPicked(null);
    } else if (e.key === 'ArrowDown' && keyboardPicked !== null) {
      e.preventDefault();
      move(keyboardPicked, Math.min(ordering.length - 1, pos + 1));
      setKeyboardPicked(Math.min(ordering.length - 1, pos + 1));
    } else if (e.key === 'ArrowUp' && keyboardPicked !== null) {
      e.preventDefault();
      move(keyboardPicked, Math.max(0, pos - 1));
      setKeyboardPicked(Math.max(0, pos - 1));
    }
  };

  const submit = () => {
    const score = scoreQuestion(question, { format: 'ordning', ordering });
    setSubmitted({ score, ordering });
    onSubmit?.(score, ordering);
  };

  return (
    <div className="nx nx-ordning-card" data-testid="ordning-card">
      <h3>{question.prompt}</h3>
      <p className="nx-small nx-muted" data-testid="ordning-hint">{t.dragHint}</p>
      <ol style={{ listStyle: 'none', padding: 0 }} data-testid="ordning-list">
        {ordering.map((originalIndex, pos) => {
          const picked = keyboardPicked === pos || dragFrom === pos;
          const over = dragOver === pos && dragFrom !== null && dragFrom !== pos;
          // ORDER 370B.3 (Anders 2026-12-09) — det kritiska steget får sitt eget utseende först
          // när svaret visas. Före svaret ser alla steg likadana ut — spelaren får inte se
          // ledtråden "det här är det viktiga steget" förrän efter svaret.
          const isCritical = submitted !== null && question.criticalIndex === originalIndex;
          // ORDER 377.3 (Anders 2026-12-09, D13b §1) — det lyfta kortet får mässingskant,
          // skugga och 1,2° lutning; den streckade raden som öppnar sig markeras där kortet
          // landar.
          const lifted = picked && !submitted;
          const landing = over && !submitted;
          return (
            <li
              key={originalIndex}
              data-testid={`ordning-step-${pos}`}
              data-original-index={originalIndex}
              data-critical={isCritical}
              data-lifted={lifted}
              draggable={!submitted}
              tabIndex={submitted ? -1 : 0}
              onDragStart={onDragStart(pos)}
              onDragOver={onDragOver(pos)}
              onDrop={onDrop(pos)}
              onDragLeave={() => setDragOver(null)}
              onKeyDown={onKey(pos)}
              style={{
                display: 'flex',
                alignItems: 'center',
                // ORDER 384A §8 (Anders 2026-12-11) — större dragyta. Provspelet
                // 2026-12-11: ostvagnen gick inte att dra på pekskärm. Minst 48 px (≈ 44 px
                // är WCAG-minimum för touch); padding 14 ger ~54 px höjd. Pilknapparna
                // ger ett alternativ som fungerar både på touch och tangentbord.
                minHeight: 54,
                padding: '14px 8px',
                marginBottom: 6,
                background: isCritical
                  ? 'rgba(201,162,74,.28)'
                  : lifted ? 'rgba(201,162,74,.22)' : landing ? 'rgba(201,162,74,.08)' : 'rgba(255,255,255,.05)',
                border: isCritical
                  ? '1px solid #c9a24a'
                  : lifted ? '1px solid #b98a3c' : landing ? '1px dashed #c9a24a' : '1px solid transparent',
                borderLeft: isCritical ? '4px solid #c9a24a' : undefined,
                borderRadius: 4,
                cursor: submitted ? 'default' : 'grab',
                outline: 'none',
                transform: lifted ? 'rotate(1.2deg)' : undefined,
                boxShadow: lifted ? '0 6px 14px rgba(0,0,0,.35)' : undefined,
                opacity: landing ? 0.65 : 1,
                transition: 'transform 80ms ease-out, box-shadow 80ms ease-out, background 80ms ease-out'
              }}
            >
              <span style={{ minWidth: 24, color: '#c9a24a' }}>{pos + 1}.</span>
              <span style={{ flex: 1 }}>{question.steps[originalIndex]}</span>
              {isCritical && (
                <span
                  data-testid="ordning-critical-badge"
                  style={{ fontSize: 11, color: '#c9a24a', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginRight: 8 }}
                >
                  {t.criticalBadge}
                </span>
              )}
              {/* ORDER 384A §8 — pilknappar: alternativ som fungerar både på touch och tangentbord. */}
              {!submitted && (
                <>
                  <button
                    type="button"
                    data-testid={`ordning-up-${pos}`}
                    aria-label={t.moveUp}
                    disabled={pos === 0}
                    onClick={(e) => { e.stopPropagation(); move(pos, pos - 1); }}
                    style={{
                      minWidth: 44, minHeight: 44, marginLeft: 4,
                      border: '1px solid rgba(201,162,74,.35)',
                      background: 'transparent', color: '#c9a24a',
                      borderRadius: 4, cursor: pos === 0 ? 'default' : 'pointer',
                      opacity: pos === 0 ? 0.4 : 1, fontSize: 16, lineHeight: 1
                    }}
                  >↑</button>
                  <button
                    type="button"
                    data-testid={`ordning-down-${pos}`}
                    aria-label={t.moveDown}
                    disabled={pos === ordering.length - 1}
                    onClick={(e) => { e.stopPropagation(); move(pos, pos + 1); }}
                    style={{
                      minWidth: 44, minHeight: 44, marginLeft: 4,
                      border: '1px solid rgba(201,162,74,.35)',
                      background: 'transparent', color: '#c9a24a',
                      borderRadius: 4, cursor: pos === ordering.length - 1 ? 'default' : 'pointer',
                      opacity: pos === ordering.length - 1 ? 0.4 : 1, fontSize: 16, lineHeight: 1
                    }}
                  >↓</button>
                </>
              )}
              {!submitted && <span style={{ opacity: 0.5, fontSize: 14, marginLeft: 8 }} aria-hidden>⋮⋮</span>}
            </li>
          );
        })}
      </ol>
      {!submitted ? (
        <button type="button" className="nx-button" onClick={submit} data-testid="ordning-submit">{t.submit}</button>
      ) : (
        <div className="nx-ordning-result" data-testid="ordning-result">
          <p><strong>{t.scoreLabel}:</strong> {(submitted.score * 100).toFixed(0)}%</p>
          <p className="nx-small">{question.explanation}</p>
          {submitted.score === 0 && question.criticalIndex !== undefined && (
            <p className="nx-warning">{t.criticalWrong}</p>
          )}
        </div>
      )}
    </div>
  );
}
