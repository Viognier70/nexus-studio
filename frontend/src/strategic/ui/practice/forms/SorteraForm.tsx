// ORDER 414b Del 1 (Anders 2026-12-29) — F2 Sortera är nu gruppsortering.
// Två eller flera grupper sida vid sida; spelaren drar varje kort till rätt
// grupp. Ordningen inom gruppen spelar ingen roll. Dragstöd via HTML5
// drag-and-drop, med knapp-fallback för touch/tangentbord.
//
// Bakåtkompatibelt: om uppgiften bara har `items` + `correctOrder` (äldre
// linjär sortering) faller vi tillbaka till den tidigare up/down-sorteraren.

import { useMemo, useState } from 'react';
import type { FormResult, SorteraTask } from './types';

export interface SorteraFormProps { task: SorteraTask; lang: 'sv' | 'en'; onSubmit: (r: FormResult) => void; }

const UNSORTED = '__unsorted__';

export function SorteraForm({ task, lang, onSubmit }: SorteraFormProps) {
  // Gruppsortering är standard; faller tillbaka till linjär bara om
  // `groups` saknas och `items`/`correctOrder` finns.
  if (task.groups) return <GroupSortera task={task} lang={lang} onSubmit={onSubmit} />;
  return <LinjarSortera task={task} lang={lang} onSubmit={onSubmit} />;
}

function GroupSortera({ task, lang, onSubmit }: SorteraFormProps) {
  const groups = task.groups!;
  const groupNames = useMemo(() => Object.keys(groups), [task.id]);
  const allCards = useMemo(() => {
    const cards: string[] = [];
    for (const g of groupNames) for (const c of groups[g]) cards.push(c);
    // shuffle så spelaren inte får ledtråd av ordningen
    const a = [...cards];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }, [task.id]);

  // placering: card → gruppnamn (eller UNSORTED)
  const [placement, setPlacement] = useState<Record<string, string>>(() => {
    const p: Record<string, string> = {};
    for (const c of allCards) p[c] = UNSORTED;
    return p;
  });

  const [picked, setPicked] = useState<string | null>(null);

  const moveTo = (card: string, group: string) => {
    setPlacement((p) => ({ ...p, [card]: group }));
    setPicked(null);
  };

  const onDragStart = (e: React.DragEvent, card: string) => {
    e.dataTransfer.setData('text/plain', card);
    e.dataTransfer.effectAllowed = 'move';
  };
  const onDrop = (e: React.DragEvent, group: string) => {
    e.preventDefault();
    const card = e.dataTransfer.getData('text/plain');
    if (card) moveTo(card, group);
  };
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const correctGroup = (card: string): string | null => {
    for (const g of groupNames) if (groups[g].includes(card)) return g;
    return null;
  };

  const sortedCount = allCards.filter((c) => placement[c] !== UNSORTED).length;
  const total = allCards.length;

  const submit = () => {
    let correctCount = 0;
    for (const c of allCards) if (placement[c] === correctGroup(c)) correctCount++;
    const score = correctCount / total;
    const solution: Record<string, string> = {};
    for (const c of allCards) solution[c] = correctGroup(c) ?? '';
    onSubmit({ correct: score, selected: placement, correctSolution: solution });
  };

  const cardsInGroup = (g: string) => allCards.filter((c) => placement[c] === g);
  const cardsUnsorted = allCards.filter((c) => placement[c] === UNSORTED);

  return (
    <div className="nx nx-safe-area" data-testid="form-sortera" data-form="F2" data-mode="groups">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      <p className="nx-small nx-muted" data-testid="form-sortera-hint">
        {lang === 'sv' ? 'Dra kortet till rätt grupp, eller markera och klicka gruppen.' : 'Drag the card to the right group, or select and click the group.'}
      </p>

      {/* Osorterade kort */}
      <div
        data-testid="form-sortera-unsorted"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, minHeight: 56, padding: 10, border: '1px dashed var(--nx-rule)', borderRadius: 8 }}
      >
        {cardsUnsorted.length === 0 ? (
          <span className="nx-small nx-muted">{lang === 'sv' ? 'Alla kort placerade.' : 'All cards placed.'}</span>
        ) : (
          cardsUnsorted.map((c) => (
            <button
              key={c}
              type="button"
              draggable
              onDragStart={(e) => onDragStart(e, c)}
              onClick={() => setPicked((cur) => (cur === c ? null : c))}
              data-active={picked === c}
              className="nx-btn nx-btn-ghost"
              data-testid={`form-sortera-card-${c}`}
              style={{ padding: '6px 12px', minHeight: 0, width: 'auto', borderColor: picked === c ? 'var(--w-gold, #e8b93a)' : undefined }}
            >
              {c}
            </button>
          ))
        )}
      </div>

      {/* Grupperna sida vid sida */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${groupNames.length}, 1fr)`, gap: 12, marginTop: 16 }}>
        {groupNames.map((g) => (
          <div
            key={g}
            data-testid={`form-sortera-group-${g}`}
            onDrop={(e) => onDrop(e, g)}
            onDragOver={onDragOver}
            onClick={() => { if (picked) moveTo(picked, g); }}
            style={{ padding: 10, border: '1px solid var(--nx-rule)', borderRadius: 8, background: 'var(--w-paper, #f5ead5)', color: 'var(--w-ink, #2a1c13)', minHeight: 120, cursor: picked ? 'pointer' : 'default' }}
          >
            <div className="nx-label" style={{ marginBottom: 8 }}>{g}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {cardsInGroup(g).map((c) => (
                <button
                  key={c}
                  type="button"
                  draggable
                  onDragStart={(e) => onDragStart(e, c)}
                  onClick={(e) => { e.stopPropagation(); moveTo(c, UNSORTED); }}
                  data-testid={`form-sortera-placed-${c}`}
                  className="nx-btn nx-btn-ghost"
                  style={{ padding: '4px 10px', minHeight: 0, width: '100%', textAlign: 'left' }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="nx-small nx-muted" style={{ marginTop: 10 }}>
        {lang === 'sv' ? `${sortedCount} av ${total} placerade` : `${sortedCount} of ${total} placed`}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button
          type="button"
          className="nx-btn nx-btn-primary"
          onClick={submit}
          disabled={sortedCount !== total}
          data-testid="form-sortera-submit"
        >
          {lang === 'sv' ? 'Lämna in' : 'Submit'}
        </button>
      </div>
    </div>
  );
}

// Äldre linjär sortering (behålls för eventuella uppgifter som är rena
// up/down-sorteringar).
function LinjarSortera({ task, lang, onSubmit }: SorteraFormProps) {
  const items = task.items ?? [];
  const correct = task.correctOrder ?? items;
  const [order, setOrder] = useState<string[]>([...items]);
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };
  const submit = () => {
    const isCorrect = order.every((it, i) => it === correct[i]) ? 1 : 0;
    onSubmit({ correct: isCorrect, selected: order, correctSolution: correct });
  };
  return (
    <div className="nx nx-safe-area" data-testid="form-sortera" data-form="F2" data-mode="linear">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      <ol style={{ listStyle: 'none', padding: 0, margin: '16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {order.map((it, i) => (
          <li key={it} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, border: '1px solid var(--nx-rule)', borderRadius: 8, background: 'var(--w-paper, #f5ead5)', color: 'var(--w-ink, #2a1c13)' }}>
            <span style={{ flex: 1 }}><strong>{i + 1}.</strong> {it}</span>
            <button type="button" className="nx-btn nx-btn-ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label="upp" data-testid={`form-sortera-up-${i}`}>↑</button>
            <button type="button" className="nx-btn nx-btn-ghost" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label="ned" data-testid={`form-sortera-down-${i}`}>↓</button>
          </li>
        ))}
      </ol>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="nx-btn nx-btn-primary" onClick={submit} data-testid="form-sortera-submit">{lang === 'sv' ? 'Lämna in' : 'Submit'}</button>
      </div>
    </div>
  );
}
