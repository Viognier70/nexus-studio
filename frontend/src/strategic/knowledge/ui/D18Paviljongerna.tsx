// ORDER 401 Del 4 (Anders 2026-12-18 16:14, godkänt) — Paviljongerna i
// Måltidens hus enligt D18 bild 14. Alla fem platser syns samtidigt utan
// rullning i alla fyra format (5 kolumner liggande, 5 rader på telefon).
// Åsas rad överst (per playerFocus). Längst ned: Till Hyttebanken.

import { strings } from '../../../content/strings';
import { useSimState } from '../../simulation/SimulationProvider';
import type { PlayerFocus } from '../../types';
import './d18-paviljongerna.css';

interface Props { onClose: () => void }

type PavId = 'bibliotek' | 'teatern' | 'metodkoket' | 'stensota' | 'kalastorget';

const PAVS: readonly PavId[] = ['bibliotek', 'teatern', 'metodkoket', 'stensota', 'kalastorget'];
const PAV_FORM: Record<PavId, 'veta' | 'gora' | 'bedoma'> = {
  bibliotek: 'veta', teatern: 'veta', metodkoket: 'gora', stensota: 'gora', kalastorget: 'bedoma'
};
const PAV_NAME: Record<PavId, string> = {
  bibliotek: 'Måltidsbiblioteket',
  teatern: 'Gastronomiska teatern',
  metodkoket: 'Metodköket',
  stensota: 'Stensöta',
  kalastorget: 'Kalastorget'
};

export function D18Paviljongerna({ onClose }: Props) {
  const sim = useSimState();
  const p = strings.d18.pavilions;
  const focus: PlayerFocus | null = sim.player?.focus ?? null;
  const asaLine = focus === 'kock' || focus === 'maltidskreator'
    ? p.asa.kock
    : focus === 'sommelier'
      ? p.asa.sommelier
      : p.asa.notChosen;

  // Medal-status per plats: läs ur sim.medals.
  const medalFor = (id: PavId): string | null => {
    const m = sim.medals?.[id as keyof typeof sim.medals];
    return m ?? null;
  };

  return (
    <div className="nx nx-d18-pav" role="dialog" aria-modal="true" data-testid="d18-paviljongerna">
      <div className="nx-d18-pav-head">
        <h2 className="nx-d18-pav-heading">{p.heading}</h2>
        <button type="button" className="nx-d18-pav-close" data-testid="d18-pav-close" onClick={onClose} aria-label="Stäng">×</button>
      </div>

      <div className="nx-d18-pav-asa" data-testid="d18-pav-asa" data-focus={focus ?? 'none'}>
        {asaLine}
      </div>

      <div className="nx-d18-pav-grid">
        {PAVS.map((id) => {
          const medal = medalFor(id);
          const form = PAV_FORM[id];
          return (
            <div key={id} className="nx-d18-pav-card" data-form={form} data-testid={`d18-pav-${id}`}>
              <div className="nx-d18-pav-icon" aria-hidden>{form === 'veta' ? 'V' : form === 'gora' ? 'G' : 'B'}</div>
              <div className="nx-d18-pav-name">{PAV_NAME[id]}</div>
              <div className="nx-d18-pav-form">{form === 'veta' ? 'Veta' : form === 'gora' ? 'Göra' : 'Bedöma'}</div>
              <div className="nx-d18-pav-test">{p.tests[id]}</div>
              <div className="nx-d18-pav-status" data-has-medal={!!medal}>
                {medal ? medal : p.status.noTest}
              </div>
              <button type="button" className="nx-d18-pav-go" data-testid={`d18-pav-go-${id}`}>
                {p.status.go}
              </button>
            </div>
          );
        })}
      </div>

      <div className="nx-d18-pav-foot">
        <button type="button" className="nx-d18-pav-bank" data-testid="d18-pav-to-bank" onClick={onClose}>
          {p.toBank}
        </button>
      </div>
    </div>
  );
}
