// ORDER 350Q (Anders 2026-12-04) — menyvalet.
// Spelaren väljer menyraderna själv (vagn 3, vinbar 4). Varje rad visar pris, råvarukostnad,
// gästgrupp och vilken medalj som öppnade raden. Låsta rader står kvar med kravet.
// Kvällens resultat visar vad varje rad sålde (via effectiveMenuRows i reducern).
// Allergenraden: gäster med allergi väljer vagnen oftare + allergihändelserna går bättre.

import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { strings } from '../../../content/strings';
import { MENU_ROWS, MEDAL_LEVELS, FOODTRUCK } from '../../../sim/balance';
import { effectiveMenuRows } from '../../../sim/menuRows';
import type { SimulationState } from '../../types';

type Kind = 'vagnen' | 'vinbaren';
interface MenuRow {
  readonly id: string;
  readonly name: string;
  readonly requires: { readonly pavilion: string; readonly level: string } | readonly { readonly pavilion: string; readonly level: string }[];
  readonly effect: string;
  readonly guestGroup?: string;
  readonly billFactor: number;
  readonly costFactor: number;
}

function medalRank(level: string | undefined): number {
  return level ? (MEDAL_LEVELS as readonly string[]).indexOf(level) + 1 : 0;
}

function requiresList(row: MenuRow): { pavilion: string; level: string }[] {
  const req = row.requires as { pavilion: string; level: string } | { pavilion: string; level: string }[];
  return Array.isArray(req) ? [...req] : [req];
}

function isUnlocked(state: SimulationState, row: MenuRow): boolean {
  return requiresList(row).every((r) => medalRank(state.medals[r.pavilion as keyof typeof state.medals]) >= medalRank(r.level));
}

export function MenuPickerScreen({ onDone }: { onDone: () => void }) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const t = strings.menuPicker;
  // ORDER 394 Del 5 — URL-shortcut business=foodtruck sätter bara top-level
  // businessClass. Prioritera den när den säger foodtrucken så Menyvalet
  // visar vagnen i playtest utan att behöva byta economy.businessClass.
  const cls = sim.businessClass === 'foodtrucken' ? 'foodtruck' : sim.economy.businessClass;
  const kind: Kind = cls === 'foodtruck' ? 'vagnen' : 'vinbaren';
  const rows = MENU_ROWS[kind] as readonly MenuRow[];
  const slots = kind === 'vagnen' ? MENU_ROWS.vagnenSlots : MENU_ROWS.vinbarenSlots;
  const chosen = sim.economy.menuRows?.[kind] ?? effectiveMenuRows(sim, kind).map((r) => r.id);
  const chosenSet = new Set(chosen);
  const heading = kind === 'vagnen' ? t.headingVagnen : t.headingVinbaren;
  const lead = kind === 'vagnen' ? t.leadVagnen(slots) : t.leadVinbaren(slots);
  const k = strings.knowledge;
  const basePrice = kind === 'vagnen' ? FOODTRUCK.billSek : 0; // Vinbaren: läser dynamiskt; visa "—".
  const baseCost = kind === 'vagnen' ? basePrice * FOODTRUCK.goodsShare : 0;

  const toggle = (id: string, unlocked: boolean) => {
    if (!unlocked) return;
    const picked = chosen.includes(id) ? chosen.filter((x) => x !== id) : (chosen.length >= slots ? chosen : [...chosen, id]);
    dispatch({ type: 'SET_MENU_ROWS', kind, rowIds: picked });
  };

  const groupName = (g: string): string => {
    const tbl = strings.menuPicker.guestGroups as unknown as Record<string, string>;
    return tbl[g] ?? g;
  };

  // ORDER 377.3 (Anders 2026-12-09, D13b §6) — vagnen är en svart tavla i trä, vinbaren är ett
  // menykort på papper. Tonen är desamma som D8-paletten (mässing #b98a3c och papper #f5ead5).
  const isVagn = kind === 'vagnen';
  const boardStyle: React.CSSProperties = isVagn
    ? {
        background: 'radial-gradient(ellipse at top, #223 0%, #0d1620 70%)',
        border: '8px solid #6b4a32',
        borderRadius: 8,
        boxShadow: '0 6px 20px rgba(0,0,0,.4) inset, 0 4px 12px rgba(0,0,0,.4)',
        padding: 24,
        color: '#efe9dd'
      }
    : {
        background: 'linear-gradient(180deg, #f5ead5 0%, #eadcbf 100%)',
        border: '1px solid rgba(110,80,40,.3)',
        borderRadius: 6,
        boxShadow: '0 4px 10px rgba(0,0,0,.25)',
        padding: 24,
        color: '#2a2016'
      };

  return (
    <div className="nx nx-screen nx-menu-picker" role="dialog" aria-modal="true" data-testid="screen-menu-picker" data-kind={kind} style={{ padding: 20 }}>
      <header style={{ marginBottom: 16 }}>
        <h1>{heading}</h1>
        <p className="nx-body">{lead}</p>
        <p className="nx-small nx-accent-text" data-testid="menu-picker-slots">{t.slotCount(chosen.length, slots)}</p>
      </header>

      <div data-testid="menu-board" data-board={isVagn ? 'chalk' : 'paper'} style={boardStyle}>

      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {rows.map((row) => {
          const unlocked = isUnlocked(sim, row);
          const picked = chosenSet.has(row.id);
          const price = basePrice > 0 ? Math.round(basePrice * row.billFactor) : null;
          const cost = basePrice > 0 ? Math.round(baseCost * row.costFactor) : null;
          return (
            <li
              key={row.id}
              data-testid={`menu-row-${row.id}`}
              data-unlocked={unlocked}
              data-picked={picked}
              style={{
                padding: 12,
                borderRadius: 6,
                background: picked ? 'rgba(232, 185, 58, .12)' : 'rgba(255,255,255,.04)',
                border: picked ? '1px solid #e8b93a' : '1px solid rgba(255,255,255,.08)',
                opacity: unlocked ? 1 : 0.6
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <strong>{row.name}</strong>
                {picked && <span className="nx-small nx-accent-text">{t.chosen}</span>}
                {!unlocked && <span className="nx-small nx-muted">{t.locked}</span>}
              </div>
              <p className="nx-small" style={{ marginTop: 6 }}>{row.effect}</p>
              <div className="nx-small nx-muted" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                {price !== null && <span>{t.price(String(price))}</span>}
                {cost !== null && <span>{t.cost(String(cost))}</span>}
                <span>{t.guestGroup}: {groupName(row.guestGroup ?? 'all')}</span>
                {requiresList(row).map((r, i) => (
                  <span key={i} data-testid={`menu-row-${row.id}-req`}>{t.openedBy}: {(k.medals as Record<string,string>)[r.level]} i {(k.pavilions as Record<string,string>)[r.pavilion]}</span>
                ))}
              </div>
              <button
                type="button"
                className="nx-button"
                data-testid={`menu-row-${row.id}-toggle`}
                disabled={!unlocked || (!picked && chosen.length >= slots)}
                onClick={() => toggle(row.id, unlocked)}
                style={{ marginTop: 8 }}
              >
                {picked ? t.unpick : t.pick}
              </button>
            </li>
          );
        })}
      </ul>

      {chosen.length >= slots && <p className="nx-small nx-muted" style={{ marginTop: 12 }}>{t.tooMany}</p>}
      {kind === 'vagnen' && (
        <p className="nx-small nx-muted" data-testid="menu-alcohol-note" style={{ marginTop: 12 }}>
          {t.alcoholNote}
        </p>
      )}
      </div>

      <footer style={{ marginTop: 20 }}>
        <button type="button" className="nx-button" onClick={onDone} data-testid="menu-picker-close">{t.close}</button>
      </footer>
    </div>
  );
}
