// ORDER 387 (Anders 2026-12-14, D14b §3) — namnsidan.
// Layouten ordagrant från Designs prototyp (isName-grenen, rad 118–144).
// Vänster kort: "Din foodtruck: svensk grill" + inmatning + förslag + knapp.
// Höger skylt: dalablå skylt med namnet och köket under.

import { useState } from 'react';
import { useLanguage } from '../../content/language';
import { strings } from '../../content/strings';
import { useBusiness } from './BusinessContext';
import { useSimState } from '../simulation/SimulationProvider';
import { TRUCK_CUISINES } from '../../sim/balance';
import './namn.css';

interface Props {
  forceCuisineName?: string;
  onDone?: (name: string) => void;
}

// Fyra namnförslag per språk (Designs prototyp).
const IDEAS = {
  sv: ['Grillstugan', 'Torgets Grill', 'Korv & Kärlek', 'Glöden'],
  en: ['Grillstugan', 'Torget Grill', 'The Ember', 'Sausage & Soul']
};

export function NamnOverlay({ forceCuisineName, onDone }: Props) {
  const lang = useLanguage();
  const sim = useSimState();
  const { setName } = useBusiness();
  const d14b = strings.d14b;
  const [draft, setDraft] = useState<string>('');

  const cuisineId = sim.economy.foodtruckCuisine ?? TRUCK_CUISINES.defaultCuisineId;
  const cuisineSpec = TRUCK_CUISINES.list.find((c) => c.id === cuisineId);
  const cuisineName = forceCuisineName ?? cuisineSpec?.name[lang] ?? cuisineId;

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed.length === 0) return;
    if (onDone) onDone(trimmed);
    else setName(trimmed);
  };

  const signText = draft || d14b.name.placeholder;
  // Textstorlek som i Designs prototyp: min(5.6cqh, 92 / max(10, len) cqh)
  const signLen = Math.max(10, signText.length);
  const signFs = Math.min(5.6, 92 / signLen).toFixed(2);
  const ideasForLang = IDEAS[lang];

  return (
    <div className="nx nx-namn-overlay" role="dialog" aria-modal="true" data-testid="namn-overlay">
      <div className="nx-namn-bg" />
      <div className="nx-namn-stage">
        {/* Vänster: kort med inmatning och förslag */}
        <div className="nx-namn-card">
          <div className="nx-namn-card-row">
            <span className="nx-namn-cuisine-badge" aria-hidden>
              <svg viewBox="0 0 24 24"><path d="M4 11h16a8 8 0 0 1-16 0ZM8 21l2-4M16 21l-2-4M9 7c0-1 1-1 1-2M14 7c0-1 1-1 1-2" fill="none" stroke="#fbf4e6" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="nx-namn-card-text">
              <span className="nx-namn-line1">{d14b.name.line1(cuisineName.toLowerCase())}</span>
              <span className="nx-namn-line2">{d14b.name.line2}</span>
            </span>
          </div>
          <span className="nx-namn-q">{d14b.name.q}</span>
          <input
            type="text"
            className="nx-namn-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, 24))}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } e.stopPropagation(); }}
            placeholder={d14b.name.placeholder}
            maxLength={24}
            data-testid="namn-input"
            autoFocus
          />
          <div className="nx-namn-ideas-row">
            <span className="nx-namn-ideas-label">{d14b.name.ideas}</span>
            {ideasForLang.map((idea) => (
              <button
                key={idea}
                type="button"
                className="nx-namn-idea-btn"
                data-active={draft === idea}
                onClick={() => setDraft(idea)}
                data-testid={`namn-idea-${idea}`}
              >
                {idea}
              </button>
            ))}
          </div>
          <div className="nx-namn-cta-row">
            <button type="button" className="nx-btn-primary-game" disabled={draft.trim().length === 0} data-testid="namn-ok" onClick={commit}>
              {d14b.name.ok}
            </button>
            <span className="nx-namn-note">{d14b.name.note}</span>
          </div>
        </div>

        {/* Höger: skylt-preview */}
        <div className="nx-namn-sign-wrap">
          <span className="nx-namn-sign-kicker">{d14b.name.sign}</span>
          <div className="nx-namn-sign">
            <span className="nx-namn-sign-name" style={{ fontSize: `${signFs}cqh` }}>{signText}</span>
            <span className="nx-namn-sign-cuisine">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M4 11h16a8 8 0 0 1-16 0ZM8 21l2-4M16 21l-2-4M9 7c0-1 1-1 1-2M14 7c0-1 1-1 1-2" fill="none" stroke="#f0cd82" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {cuisineName}
            </span>
          </div>
          <div className="nx-namn-sign-posts">
            <span /><span />
          </div>
        </div>
      </div>
    </div>
  );
}
