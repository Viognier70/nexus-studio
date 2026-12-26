// ORDER 386 (Anders 2026-12-14, D15 §C6) — Byn i kväll-panelen.
//
// Uppe till höger under kvällsservice. En rad per krog: gäster (tal + stapel),
// intäkt ≈, dricks och betyg (fem prickar). Spelarens rad ligger överst och är
// markerad. Konkurrenterna kommer ur spelets data (villageLive + venuesTonight).
//
// Uppdateras varje tick (useSimSelector på live-värdena) men begränsat till
// 5 Hz via TICK_HZ i SimulationProvider.

import { strings } from '../../content/strings';
import { PLAYER_VENUE, venuesTonight, type VenueTonight } from '../../sim/village';
import { villageLive, villageRank, type VenueLive } from '../../sim/villageLive';
import { useSimSelector } from '../simulation/SimulationProvider';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface Row {
  id: string;
  name: string;
  isPlayer: boolean;
  guests: number;
  billSek: number;
  stars: number;
  tipsPct: number;
}

function ratingDots(stars: number) {
  const total = 5;
  const filled = Math.max(0, Math.min(total, Math.round(stars)));
  return Array.from({ length: total }).map((_, i) => (
    <span key={i} className="nx-byn-dot" data-filled={i < filled}>●</span>
  ));
}

export function ByniKvall({ open, onClose }: Props) {
  // Läs live-värdena via useSimSelector; de uppdateras i 5 Hz.
  const venues = useSimSelector((s) => venuesTonight(s), shallowEqualArray);
  const live = useSimSelector((s) => villageLive(s), shallowEqualArray);
  const t = strings.d15.byn;
  const venueNames = strings.village.venues;

  if (!open) return null;

  const rows: Row[] = venues
    .filter((v: VenueTonight) => v.open)
    .map((v: VenueTonight) => {
      const l: VenueLive | undefined = live.find((x) => x.id === v.id);
      const guests = l?.guests ?? 0;
      const billSek = v.billSek;
      // Dricks ≈ 10 % för gott rykte, ned till 3 % för dåligt. Enkel skalning.
      const tipsPct = Math.round(3 + v.reputation * 7);
      return {
        id: v.id,
        name: v.id === PLAYER_VENUE ? t.you : ((venueNames as Record<string, string>)[v.id] ?? v.id),
        isPlayer: v.id === PLAYER_VENUE,
        guests,
        billSek,
        stars: v.stars,
        tipsPct
      };
    });

  // Sortera: spelaren alltid överst, sedan efter gäster fallande.
  rows.sort((a, b) => (a.isPlayer ? -1 : b.isPlayer ? 1 : b.guests - a.guests));
  const rank = villageRank(live);
  const maxGuests = Math.max(1, ...rows.map((r) => r.guests));

  return (
    <div className="nx nx-byn-backdrop nx-safe-area" role="dialog" aria-modal="true" aria-label={t.title} data-testid="byn-tonight">
      <div className="nx nx-byn-panel">
        <header className="nx-byn-head">
          <div>
            <div className="nx-label nx-accent-text">{t.title}</div>
            <div className="nx-small nx-muted"><span className="nx-byn-live">●</span> {t.live}</div>
          </div>
          <button type="button" className="nx-btn" data-testid="byn-close" onClick={onClose}>{strings.d15.rail.close}</button>
        </header>

        <div className="nx-byn-cols">
          <div className="nx-byn-col-head">{t.guests}</div>
          <div className="nx-byn-col-head">{t.take}</div>
          <div className="nx-byn-col-head">{t.tips}</div>
          <div className="nx-byn-col-head">{t.rating}</div>
        </div>

        {rows.map((r) => (
          <div key={r.id} className="nx-byn-row" data-testid={`byn-row-${r.id}`} data-player={r.isPlayer}>
            <div className="nx-byn-name">
              {r.isPlayer && rank !== null && <span className="nx-byn-rank">#{rank}</span>}
              {r.name}
            </div>
            <div className="nx-byn-guests">
              <span className="nx-byn-count">{r.guests}</span>
              <span className="nx-byn-bar" style={{ width: `${(r.guests / maxGuests) * 100}%` }} aria-hidden />
            </div>
            <div className="nx-byn-take">{Math.round(r.guests * r.billSek / 100) * 100} kr</div>
            <div className="nx-byn-tips">{r.tipsPct} %</div>
            <div className="nx-byn-rating">{ratingDots(r.stars)}</div>
          </div>
        ))}

        <p className="nx-small nx-muted nx-byn-note">{t.note}</p>
      </div>
    </div>
  );
}

function shallowEqualArray<T>(a: T[], b: T[]) {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
