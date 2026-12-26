// ORDER 409 Del 3 — F5 Lägg på plats. Spelaren pekar på zoner i en bild
// (D20 del A-levererar). Varje item har en korrekt zon; spelaren
// klickar först på ett item, sedan på zonen den tror är rätt.
import { useState } from 'react';
import type { FormResult, LaggPaPlatsTask } from './types';

export interface LaggPaPlatsFormProps { task: LaggPaPlatsTask; lang: 'sv' | 'en'; onSubmit: (r: FormResult) => void; }

export function LaggPaPlatsForm({ task, lang, onSubmit }: LaggPaPlatsFormProps) {
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const place = (zoneId: string) => {
    if (!activeItem) return;
    setPlacements((s) => ({ ...s, [activeItem]: zoneId }));
    setActiveItem(null);
  };
  const done = Object.keys(placements).length === task.items.length;
  const submit = () => {
    let right = 0;
    for (const it of task.items) if (placements[it.id] === it.correctZoneId) right++;
    onSubmit({ correct: right / task.items.length, selected: placements, correctSolution: Object.fromEntries(task.items.map((it) => [it.id, it.correctZoneId])) });
  };
  return (
    <div className="nx nx-safe-area" data-testid="form-lagg-pa-plats" data-form="F5">
      <h2 className="nx-heading">{lang === 'sv' ? task.prompt.sv : task.prompt.en}</h2>
      {/* Scen: zonerna som klickbara rutor. Bilden (task.imageId) laddas
       * i senare iteration när D20 är integrerad. */}
      <div style={{ position: 'relative', background: 'var(--w-walnut-700, #3a2e24)', aspectRatio: '16 / 9', margin: '12px 0', borderRadius: 8 }}>
        {task.zones.map((z) => (
          <button
            key={z.id}
            type="button"
            onClick={() => place(z.id)}
            data-testid={`form-lagg-pa-plats-zone-${z.id}`}
            style={{ position: 'absolute', left: `${z.x * 100}%`, top: `${z.y * 100}%`, width: `${z.w * 100}%`, height: `${z.h * 100}%`, border: '2px dashed var(--w-gold, #e8b93a)', background: Object.values(placements).includes(z.id) ? 'rgba(232,185,58,0.35)' : 'rgba(255,255,255,0.08)', color: 'var(--w-cream, #f4e6cc)', borderRadius: 6, cursor: activeItem ? 'pointer' : 'default' }}
          >
            {lang === 'sv' ? z.label.sv : z.label.en}
            {Object.entries(placements).find(([, zid]) => zid === z.id)?.[0] && <div style={{ fontSize: 10 }}>{Object.entries(placements).find(([, zid]) => zid === z.id)?.[0]}</div>}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {task.items.map((it) => (
          <button
            key={it.id}
            type="button"
            data-active={activeItem === it.id}
            data-placed={placements[it.id] != null}
            onClick={() => setActiveItem(activeItem === it.id ? null : it.id)}
            data-testid={`form-lagg-pa-plats-item-${it.id}`}
            className="nx-btn nx-btn-ghost"
            style={{ borderColor: activeItem === it.id ? 'var(--w-gold, #e8b93a)' : undefined }}
          >
            {lang === 'sv' ? it.label.sv : it.label.en}
            {placements[it.id] != null && ' ✓'}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="nx-btn nx-btn-primary" disabled={!done} onClick={submit} data-testid="form-lagg-pa-plats-submit">{lang === 'sv' ? 'Lämna in' : 'Submit'}</button>
      </div>
    </div>
  );
}
