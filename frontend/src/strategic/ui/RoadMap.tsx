// ORDER 385 (Anders 2026-12-14, D14a §5) — Kartan över vägen.
//
// "Vägen mot stjärnan": foodtruck → vinbar → bistro → ? → ? → stjärnan.
// Spelarens egna steget i guld, nästa i skugga med sitt krav, bortom i ?.
// A1: "Det som är låst är hemligt, men nästa steg syns." progressionRules.ts
// styr vad som räknas som spelarens aktuella phase; LADDER.playable listar
// de tre som faktiskt finns (foodtruck/vinbar/bistro). Allt efter bistro är
// "?" tills orderstepen för resten har landat.
//
// Två vägar från Måltidens hus till foodtrucken (A1 D14a §5):
//   - Kunskapsvägen: bronsprovet → större lån, fler hjulet-val, bättre plats
//   - Genvägen: utan medalj → litet lån, hjulet avgör köket, sämre plats
//
// Reglerna är ordentligt i A1 men själva lånbelopp-skillnaderna sitter inte
// än i sim/economy.ts; det här UI:t visar vägvalen som konceptuell karta.
// Specifika belopp kommer när ladder-öppningen för "Genvägen" har landat.

import { strings } from '../../content/strings';
import { LADDER } from '../../sim/balance';
import { ladderStep } from '../../sim/ladderStep';
import { upgradeDepositSek } from '../../sim/economy';
import { numberLocale } from '../../content/language';
import { useSimSelector } from '../simulation/SimulationProvider';
import type { PlayableStep } from '../../sim/ladderStep';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface StepNode {
  id: string;
  state: 'done' | 'here' | 'next' | 'later' | 'star';
  name: string;
  requirement: string | null;
}

export function RoadMap({ open, onClose }: Props) {
  // ORDER 384 prestanda — bara det vi faktiskt visar.
  const currentStep = useSimSelector((s) => ladderStep(s));
  const medals = useSimSelector((s) => s.medals);
  const m = strings.d14a.map;

  if (!open) return null;

  const kr = (n: number) => Math.round(n).toLocaleString(numberLocale());
  const steps: StepNode[] = [];
  const playable = [...LADDER.playable] as readonly string[];
  const currentIdx = currentStep ? playable.indexOf(currentStep) : -1;

  // Playable (faktiska) steg: foodtruck → vinbar → bistro
  const stepNames: Record<string, string> = {
    foodtruck: m.truck,
    vinbar: m.vinbar,
    bistro: m.bistro
  };

  playable.forEach((id, i) => {
    let state: StepNode['state'];
    let requirement: string | null = null;
    if (i < currentIdx) state = 'done';
    else if (i === currentIdx) state = 'here';
    else if (i === currentIdx + 1) {
      state = 'next';
      // Krav för nästa steg: medaljer + depositsek.
      const spec = LADDER.steps[id as PlayableStep];
      if (spec?.businessClass) {
        const depositSek = upgradeDepositSek(spec.businessClass, medals);
        // {medals} kan inte extraheras exakt ur LADDER; vi säger "nästa medalj"
        // tills ladder-reqs har sin egen formulering. Belopp kommer ur spel.
        requirement = m.req('nästa medalj', kr(depositSek));
      }
    } else state = 'later';
    steps.push({ id, state, name: stepNames[id] ?? id, requirement });
  });

  // Tre "?"-steg före stjärnan.
  for (let i = 0; i < 3; i++) {
    steps.push({ id: `unknown-${i}`, state: 'later', name: m.unknown, requirement: null });
  }

  // Stjärnan — slutmålet.
  steps.push({ id: 'star', state: 'star', name: m.starTarget, requirement: null });

  return (
    <div className="nx nx-roadmap-backdrop" role="dialog" aria-modal="true" aria-label={m.title} data-testid="road-map">
      <div className="nx nx-roadmap-panel">
        <header className="nx-roadmap-head">
          <div className="nx-label nx-accent-text">{m.title}</div>
          <p className="nx-small nx-muted">{m.sub}</p>
        </header>

        {/* Två vägar från Måltidens hus till foodtrucken */}
        {currentIdx <= 0 && (
          <section className="nx-roadmap-routes">
            <div className="nx-roadmap-route" data-route="knowledge">
              <div className="nx-label">{m.knowledge}</div>
              <p className="nx-small">{m.knowledgeLine}</p>
            </div>
            <div className="nx-roadmap-route" data-route="shortcut">
              <div className="nx-label">{m.shortcut}</div>
              <p className="nx-small">{m.shortcutLine}</p>
            </div>
          </section>
        )}

        {/* Kedjan av steg */}
        <ol className="nx-roadmap-steps" data-testid="road-map-steps">
          {steps.map((s) => (
            <li key={s.id} data-state={s.state} data-testid={`road-step-${s.id}`}>
              <div className="nx-roadmap-dot">{s.state === 'done' ? '✓' : s.state === 'here' ? '●' : s.state === 'star' ? '★' : ''}</div>
              <div className="nx-roadmap-name">{s.name}</div>
              {s.state === 'here' && <div className="nx-roadmap-tag">{m.here}</div>}
              {s.state === 'next' && s.requirement && <div className="nx-roadmap-tag nx-small">{s.requirement}</div>}
              {s.state === 'later' && !s.requirement && <div className="nx-roadmap-tag nx-small nx-muted">{m.unknownLine}</div>}
            </li>
          ))}
        </ol>

        <footer className="nx-roadmap-foot">
          <button type="button" className="nx-btn" data-testid="road-map-close" onClick={onClose}>{m.close}</button>
        </footer>
      </div>
    </div>
  );
}
