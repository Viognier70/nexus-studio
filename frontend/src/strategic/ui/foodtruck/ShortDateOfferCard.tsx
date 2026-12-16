// ORDER 390C + k5 §5 (Anders 2026-12-16) — kort-datum-erbjudandet från
// Hyttängens Chark. Visas på morgonen när sim.day.shortDateOffer är ett
// objekt. BESLUT_SPELET_VARNAR_INTE: inga röda prislappar, inga utropstecken,
// ingen ledtråd om eget lager. *Avstå* och *Köp* har samma vikt (D16 §3).

import { strings } from '../../../content/strings';
import { useLanguage } from '../../../content/language';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { truckPackDetails } from '../../../sim/truckInventory';
import { TRUCK_WASTE, FOODTRUCK } from '../../../sim/balance';
import { calendarFor } from '../../../sim/calendar';

const WEEKDAY_LABEL: Record<string, { sv: string; en: string }> = {
  mon: { sv: 'Måndag', en: 'Monday' },
  tue: { sv: 'Tisdag', en: 'Tuesday' },
  wed: { sv: 'Onsdag', en: 'Wednesday' },
  thu: { sv: 'Torsdag', en: 'Thursday' },
  fri: { sv: 'Fredag', en: 'Friday' },
  sat: { sv: 'Lördag', en: 'Saturday' },
  sun: { sv: 'Söndag', en: 'Sunday' }
};

export function ShortDateOfferCard() {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  if (sim.economy.businessClass !== 'foodtruck') return null;
  if (sim.day.period !== 'morning') return null;
  const offer = sim.day.shortDateOffer;
  if (!offer) return null;

  const sv = lang === 'sv';
  const s = strings.d16.offer;
  const kr = (n: number) => Math.round(n).toLocaleString(sv ? 'sv-SE' : 'en-GB').replace(/,/g, ' ');

  // ORDER 390 k5 §2 — pack 'xlarge' = 2 × large (40 portioner).
  const packsToAdd: Array<'small' | 'large'> = offer.pack === 'xlarge' ? ['large', 'large'] : [offer.pack];
  const portions = offer.portions ?? packsToAdd.reduce((a, p) => a + truckPackDetails(p).portions, 0);
  const grossCost = packsToAdd.reduce((a, p) => a + truckPackDetails(p).costSek, 0);
  const costSek = Math.round(grossCost * (1 - offer.discount));
  const pricePerPortion = portions > 0 ? costSek / portions : 0;
  const perPortion = packsToAdd[0] ? truckPackDetails(packsToAdd[0]).perPortionSek : 0;
  const marginExtra = Math.max(0, FOODTRUCK.billSek - costSek / Math.max(1, portions)) - (FOODTRUCK.billSek - perPortion);

  const weekday = calendarFor(sim.day.dayNumber).weekday;
  const weekdayLabel = WEEKDAY_LABEL[weekday]?.[sv ? 'sv' : 'en'] ?? weekday;
  // Miljöavgift per portion = (TRUCK_WASTE.feeShareOfGoods × perPortionSek).
  const feePerPortion = perPortion * TRUCK_WASTE.feeShareOfGoods;

  const onBuy = () => dispatch({ type: 'BUY_SHORT_DATE' });
  const onSkip = () => dispatch({ type: 'DECLINE_SHORT_DATE' });

  return (
    <div className="nx-paper nx-shortdate-offer" data-testid="shortdate-offer"
      style={{
        display: 'grid',
        gap: '12px',
        padding: '16px 18px',
        maxWidth: '520px',
        borderTop: '3px solid #4a7bbf'
      }}
    >
      <div className="nx-label" data-testid="shortdate-offer-kicker">{s.kicker}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
        <strong className="nx-heading" style={{ margin: 0 }} data-testid="shortdate-offer-title">{s.title}</strong>
        <span className="nx-small" data-testid="shortdate-offer-supplier">{s.supplier}</span>
      </div>
      <div className="nx-small" data-testid="shortdate-offer-when">{s.when(weekdayLabel)}</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
        <div>
          <div className="nx-label">{s.amount}</div>
          <div className="nx-num" data-testid="shortdate-offer-amount">{s.amountN(portions)}</div>
        </div>
        <div>
          <div className="nx-label">{s.price}</div>
          <div className="nx-num" data-testid="shortdate-offer-price">{s.priceV(kr(pricePerPortion))}</div>
          <div className="nx-small">{s.priceOrd(kr(perPortion))}</div>
          <div className="nx-small">{s.off(Math.round(offer.discount * 100))}</div>
        </div>
        <div>
          <div className="nx-label">{s.keeps}</div>
          <div className="nx-num">{s.keepsV}</div>
          <div className="nx-small">{s.keepsSub}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div className="nx-panel" data-testid="shortdate-offer-sold" style={{ padding: '10px' }}>
          <div className="nx-label">{s.sold}</div>
          <div className="nx-small">{s.soldMargin(kr(Math.max(0, marginExtra)))}</div>
          <div className="nx-small">{s.soldEco}</div>
        </div>
        <div className="nx-panel" data-testid="shortdate-offer-waste" style={{ padding: '10px' }}>
          <div className="nx-label">{s.waste}</div>
          <div className="nx-small">{s.wasteFee(kr(feePerPortion))}</div>
          <div className="nx-small">{s.wasteEco}</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '4px' }}>
        <button type="button" className="nx-btn nx-btn-secondary" data-testid="shortdate-offer-skip" onClick={onSkip}>
          {s.skip}
        </button>
        <button type="button" className="nx-btn nx-btn-primary" data-testid="shortdate-offer-buy" onClick={onBuy}>
          {s.buy(kr(costSek))}
        </button>
      </div>

      <div className="nx-small" data-testid="shortdate-offer-stays" style={{ opacity: 0.7 }}>{s.stays}</div>
    </div>
  );
}
