// ORDER 390A + B + k5 §5 (Anders 2026-12-16) — kylen och torrförrådet.
// En 2D-vy på morgonen (D16 §2): två skåp, partierna som lådor med antal,
// inköpsdag, hållbarhet och läge (Färskt / Går ut i morgon / Går ut i kväll).
// BESLUT_SPELET_VARNAR_INTE: läge visas i text + färg, ingen varningsröd markering
// utöver kvällen själv. Spelet tar alltid det som går ut först — raden längst
// fram syns först.
//
// Fyll på vid varje vara (+ Storpack / + Småpack) dispatchar BUY_TRUCK_PACK.
// Fyll på som i går (från dag 8) dispatchar motsvarande inköp.

import { strings } from '../../../content/strings';
import { useLanguage } from '../../../content/language';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { truckPackDetails, truckShelfEvenings, type TruckItem } from '../../../sim/truckInventory';
import { calendarFor } from '../../../sim/calendar';
import { creditLineSek } from '../../../sim/economy';
import { TRUCK_WASTE } from '../../../sim/balance';

const WEEKDAY_SHORT: Record<string, { sv: string; en: string }> = {
  mon: { sv: 'mån', en: 'Mon' },
  tue: { sv: 'tis', en: 'Tue' },
  wed: { sv: 'ons', en: 'Wed' },
  thu: { sv: 'tor', en: 'Thu' },
  fri: { sv: 'fre', en: 'Fri' },
  sat: { sv: 'lör', en: 'Sat' },
  sun: { sv: 'sön', en: 'Sun' }
};

function lotState(lastEvening: number, day: number): 'tonight' | 'tomorrow' | 'fresh' {
  if (lastEvening <= day) return 'tonight';
  if (lastEvening === day + 1) return 'tomorrow';
  return 'fresh';
}

function stateColor(s: 'tonight' | 'tomorrow' | 'fresh'): string {
  if (s === 'tonight') return '#9e3b2c';
  if (s === 'tomorrow') return '#c86a2a';
  return '#4f6b45';
}

interface Props {
  onClose: () => void;
}

export function KylForradPanel({ onClose }: Props) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  const sv = lang === 'sv';
  const s = strings.d16.kyl;
  const i = strings.d16.items;
  const state = strings.d16.state;
  const day = sim.day.dayNumber;
  const inv = sim.day.truckInventory ?? { lots: [], startPortions: 0, servedTonight: 0 };
  const kr = (n: number) => Math.round(n).toLocaleString(sv ? 'sv-SE' : 'en-GB').replace(/,/g, ' ');

  // Fyll på som i går: visas från dag 8 (D16 bild 04). Standardinköpet (ett
  // storpack) matchar gårdagens vanligaste val. Visa den förväntade mängden
  // som sub-text (ett storpack = 20 korv, 20 bröd, 20 portioner tillbehör).
  const yesterdayBuys = truckPackDetails('large').portions;
  const yesterdayBread = truckPackDetails('large').portions;
  const showAgain = day >= 8;

  const buyPack = (pack: 'small' | 'large') => {
    const { costSek } = truckPackDetails(pack);
    if (sim.cash - costSek < -creditLineSek(sim)) return;
    dispatch({ type: 'BUY_TRUCK_PACK', pack });
  };

  const byItem = (item: TruckItem) => inv.lots.filter((l) => l.item === item && l.portions > 0.5)
    .sort((a, b) => a.lastEvening - b.lastEvening || a.boughtOn - b.boughtOn);

  const renderLots = (item: TruckItem) => {
    const lots = byItem(item);
    if (lots.length === 0) return <div className="nx-small" style={{ opacity: 0.7 }}>{s.empty}</div>;
    return (
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {lots.map((l, idx) => {
          const st = lotState(l.lastEvening, day);
          const color = stateColor(st);
          const label = st === 'tonight' ? state.tonight : st === 'tomorrow' ? state.tomorrow : state.fresh;
          const shelf = truckShelfEvenings(item);
          const keeps = l.shortDate ? s.keeps1 : s.keeps(shelf);
          const boughtDay = WEEKDAY_SHORT[calendarFor(l.boughtOn).weekday]?.[sv ? 'sv' : 'en'] ?? '';
          // ORDER 394 Del 2 — brödparti från i går (boughtOn < day) kan slängas.
          const isYesterdayBread = item === 'bread' && l.boughtOn < day;
          const discardFee = Math.round(l.portions * l.perPortionSek * TRUCK_WASTE.feeShareOfGoods + TRUCK_WASTE.pickupFeeSek);
          return (
            <div key={idx} className="nx-panel" data-testid={`kyl-lot-${item}-${idx}`}
              data-state={st} data-short-date={!!l.shortDate}
              data-stale={isYesterdayBread}
              style={{
                padding: '8px 10px',
                border: `2px solid ${color}`,
                minWidth: '110px',
                display: 'grid',
                gap: '2px',
                position: 'relative'
              }}
            >
              {l.shortDate && (
                <span className="nx-label" style={{ background: '#2c1e15', color: '#efc75e', padding: '1px 4px', borderRadius: '2px', fontSize: '0.7em' }}>
                  {state.shortDate}
                </span>
              )}
              <strong className="nx-num" style={{ fontSize: '1.2em' }}>
                {Math.round(item === 'extras' ? l.portions * 20 : l.portions)}{' '}
                <span className="nx-small" style={{ fontWeight: 400 }}>{sv ? 'st' : 'pcs'}</span>
              </strong>
              <span className="nx-small">{s.bought(boughtDay)}</span>
              <span className="nx-small">{keeps}</span>
              <span className="nx-small" style={{ color, fontWeight: 700 }}>{label}</span>
              {isYesterdayBread && (
                <button
                  type="button"
                  className="nx-btn nx-btn-quiet"
                  data-testid={`kyl-discard-${item}-${idx}`}
                  onClick={() => dispatch({ type: 'DISCARD_TRUCK_LOT', item, boughtOn: l.boughtOn, lastEvening: l.lastEvening })}
                  style={{ padding: '3px 6px', fontSize: '0.75em', marginTop: '4px', background: '#2c1e15', color: '#f5ead5' }}
                >
                  {s.discard} · {s.discardFee(discardFee)}
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const small = truckPackDetails('small');
  const large = truckPackDetails('large');

  const row = (item: TruckItem, label: string) => (
    <div style={{ borderTop: '1px solid #c8b088', padding: '10px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px', gap: '8px', flexWrap: 'wrap' }}>
        <strong style={{ fontSize: '1.05em' }}>{label}</strong>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            className="nx-btn nx-btn-quiet"
            data-testid={`kyl-buy-small-${item}`}
            onClick={() => buyPack('small')}
            style={{ padding: '4px 10px', fontSize: '0.85em' }}
          >
            + {s.small} · {kr(small.costSek)} kr
          </button>
          <button
            type="button"
            className="nx-btn nx-btn-quiet"
            data-testid={`kyl-buy-large-${item}`}
            onClick={() => buyPack('large')}
            style={{ padding: '4px 10px', fontSize: '0.85em' }}
          >
            + {s.big} · {kr(large.costSek)} kr
          </button>
        </div>
      </div>
      {renderLots(item)}
      <div className="nx-small" style={{ opacity: 0.7, marginTop: '6px' }}>{s.front}</div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="kyl-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(28, 20, 14, 0.85)',
        zIndex: 60,
        display: 'grid',
        placeItems: 'center',
        padding: '24px'
      }}
    >
      <div
        className="nx-paper"
        style={{
          background: '#f5ead5',
          color: '#2c1e15',
          maxWidth: '1200px',
          maxHeight: '92vh',
          width: '100%',
          padding: '20px 24px',
          overflowY: 'auto',
          display: 'grid',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div>
            <div className="nx-label">{s.kicker}</div>
            <h2 className="nx-heading" style={{ margin: 0 }}>{strings.d16.screens.kyl}</h2>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              className={showAgain ? 'nx-btn nx-btn-primary' : 'nx-btn nx-btn-quiet'}
              data-testid="kyl-again"
              disabled={!showAgain}
              onClick={() => { if (showAgain) { buyPack('large'); } }}
              style={{ display: 'grid', gap: '2px', textAlign: 'left' }}
            >
              <span>{s.again}</span>
              <span className="nx-small">{showAgain ? s.againSub(yesterdayBuys, yesterdayBread) : s.againLocked}</span>
            </button>
            <button type="button" className="nx-btn nx-btn-secondary" data-testid="kyl-back" onClick={onClose}>
              {s.back}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <section data-testid="kyl-fridge" style={{ padding: '14px', background: '#ece0c3', borderRadius: '6px' }}>
            <div className="nx-label">{s.fridge}</div>
            {row('korv', i.korv)}
            <div style={{ borderTop: '1px solid #c8b088', padding: '10px 0', opacity: 0.4 }}>
              <strong>{s.dairy}</strong>
              <div className="nx-small">{s.locked}</div>
            </div>
            <div style={{ borderTop: '1px solid #c8b088', padding: '10px 0', opacity: 0.4 }}>
              <strong>{s.meat}</strong>
              <div className="nx-small">{s.locked}</div>
            </div>
          </section>
          <section data-testid="kyl-dry" style={{ padding: '14px', background: '#ecdfbd', borderRadius: '6px' }}>
            <div className="nx-label">{s.dry}</div>
            {row('bread', i.brod)}
            {row('extras', i.till)}
          </section>
        </div>

        <div className="nx-small" style={{ opacity: 0.8 }}>{s.rule}</div>
      </div>
    </div>
  );
}
