// ORDER 386 (Anders 2026-12-14, D15 §C1) — Menyraden.
//
// En fast rad med fem knappar: Kartan, Måltidens hus, Din verksamhet, Byn
// och Portfolion. En panel i taget (per ORDER 384A §7). Varje panel har
// Stäng (uppe till höger på panelen), och Stäng tar spelaren tillbaka till
// kvällen.
//
// Anpassning:
//   - ≥ 1280 × 720:   raden lodrätt längs vänsterkanten
//   - < 1280 × 720:   raden vågrätt längs nederkanten
// Kamerans knappar står alltid vid högerkanten och krockar aldrig med raden.
//
// Props: callbacks för varje panel. Om currentOpen anger vilken som är öppen
// så lyser dess knapp i guld.

import { strings } from '../../content/strings';

type RailKey = 'karta' | 'hus' | 'verk' | 'byn' | 'port';

interface Props {
  currentOpen?: RailKey | null;
  onOpenKarta: () => void;
  onOpenHus: () => void;
  onOpenVerk: () => void;
  onOpenByn: () => void;
  onOpenPort: () => void;
}

function Icon({ k }: { k: RailKey }) {
  // Enkla inline-SVG-ikoner tills Designs ikoner levereras.
  const s = 20;
  switch (k) {
    case 'karta':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M9 3 3 5v16l6-2 6 2 6-2V3l-6 2-6-2z"/><path d="M9 3v16M15 5v16"/></svg>;
    case 'hus':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>;
    case 'verk':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>;
    case 'byn':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>;
    case 'port':
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4h8v2M3 12h18"/></svg>;
  }
}

export function MenuRail({ currentOpen, onOpenKarta, onOpenHus, onOpenVerk, onOpenByn, onOpenPort }: Props) {
  const r = strings.d15.rail;
  const items: { key: RailKey; label: string; onClick: () => void }[] = [
    { key: 'karta', label: r.karta, onClick: onOpenKarta },
    { key: 'hus', label: r.hus, onClick: onOpenHus },
    { key: 'verk', label: r.verk, onClick: onOpenVerk },
    { key: 'byn', label: r.byn, onClick: onOpenByn },
    { key: 'port', label: r.port, onClick: onOpenPort }
  ];
  return (
    <nav className="nx nx-menu-rail" data-testid="menu-rail" aria-label={r.karta}>
      {items.map((it) => (
        <button
          key={it.key}
          type="button"
          className="nx-menu-rail-btn"
          data-key={it.key}
          data-active={currentOpen === it.key}
          data-testid={`menu-rail-${it.key}`}
          onClick={it.onClick}
          aria-pressed={currentOpen === it.key}
        >
          <Icon k={it.key} />
          <span className="nx-menu-rail-label">{it.label}</span>
        </button>
      ))}
    </nav>
  );
}
