// ORDER 360R — foodtruckens lager på morgonen: knapp för småpack och storpack,
// en rad med vad som finns i lager och en varning när allt är tomt (vagnen kan
// inte öppna). Visas i DayActionBar:s truck-menu-box, bara under morgonen.

import { strings } from '../../content/strings';
import { numberLocale } from '../../content/language';
import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { creditLineSek } from '../../sim/economy';
import { truckPackDetails, totalTruckPortions, TRUCK_SHELF_EVENINGS } from '../../sim/truckInventory';
import { shake } from '../ui/juice/juice';
import { flyTo, targetElement } from '../ui/juice/fx';
import { useState } from 'react';

const FORMAT_SEK = (n: number) => Math.round(n).toLocaleString(numberLocale());
const kr = (n: number) => strings.service.meters.sek(FORMAT_SEK(n));

export function TruckInventoryPrep() {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const [notice, setNotice] = useState<string | null>(null);
  if (sim.economy.businessClass !== 'foodtruck') return null;
  if (sim.day.period !== 'morning') return null;
  const inv = sim.day.truckInventory ?? { lots: [], startPortions: 0, servedTonight: 0 };
  const total = totalTruckPortions(inv);
  const day = sim.day.dayNumber;
  const fresh = inv.lots.filter((l) => l.lastEvening >= day + TRUCK_SHELF_EVENINGS - 1).reduce((a, l) => a + l.portions, 0);
  const stale = total - fresh;

  const buy = (pack: 'small' | 'large', btn: HTMLElement) => {
    const { costSek } = truckPackDetails(pack);
    if (sim.cash - costSek < -creditLineSek(sim)) {
      shake(targetElement('cash'), 12);
      setNotice(strings.truckStock.notEnough);
      return;
    }
    setNotice(null);
    dispatch({ type: 'BUY_TRUCK_PACK', pack });
    flyTo('cash', btn, strings.money.minus(FORMAT_SEK(costSek)), -costSek, { bg: 'var(--nx-accent)' });
  };

  const small = truckPackDetails('small');
  const large = truckPackDetails('large');
  return (
    <div data-testid="truck-inventory-prep" style={{ marginTop: '12px', display: 'grid', gap: '8px' }}>
      <div className="nx-label" style={{ color: 'inherit' }}>{strings.truckStock.heading}</div>
      <p className="nx-small">{strings.truckStock.intro}</p>
      <p className="nx-body" data-testid="truck-stock-line">
        {total > 0 ? strings.truckStock.inStock(total) : strings.truckStock.emptyPrep}
      </p>
      {stale > 0 && total > 0 && (
        <p className="nx-small" data-testid="truck-stock-fresh">{strings.truckStock.freshStale(fresh, stale)}</p>
      )}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="nx-btn nx-btn-secondary"
          data-testid="truck-buy-small"
          onClick={(e) => buy('small', e.currentTarget)}
        >
          {strings.truckStock.buySmall(small.portions, kr(small.costSek))}
        </button>
        <button
          type="button"
          className="nx-btn nx-btn-primary"
          data-testid="truck-buy-large"
          onClick={(e) => buy('large', e.currentTarget)}
        >
          {strings.truckStock.buyLarge(large.portions, kr(large.costSek))}
        </button>
      </div>
      {notice && <p className="nx-small" data-testid="truck-buy-notice" style={{ color: 'var(--nx-accent)' }}>{notice}</p>}
    </div>
  );
}
