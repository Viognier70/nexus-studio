// ORDER 391A + ORDER 393 Del 4 (Anders 2026-12-17) — satsnings-panelen i
// förberedelsen enligt D17. Minimal funktionell panel (marknadsföring +
// gästspel). Pixel-perfekt D17-matchning flaggad som senare arbete.
//
// BESLUT_SPELET_VARNAR_INTE: visar kostnad, ingen prognos för antal gäster.
// Följderna syns efteråt i bokslutet (transfer-switched-to-rival,
// transfer-waste-share, Dagbladet, historiken).

import { strings } from '../../../content/strings';
import { useLanguage } from '../../../content/language';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { CAMPAIGNS, GUEST_CHEF } from '../../../sim/balance';

export function SatsningarPanel() {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  const s = strings.d17;
  const sv = lang === 'sv';
  const kr = (n: number) => Math.round(n).toLocaleString(sv ? 'sv-SE' : 'en-GB').replace(/,/g, ' ');

  if (sim.economy.businessClass !== 'foodtruck') return null;
  if (sim.day.period !== 'morning') return null;

  const campaignsToday = sim.day.campaignsToday ?? [];
  const spentTodayFor = (channel: string) =>
    campaignsToday.filter((c) => c.channel === channel).reduce((a, c) => a + c.amountSek, 0);

  const booking = sim.economy.guestChefBooking;
  const bookDay = sim.day.dayNumber + GUEST_CHEF.bookLeadEvenings;
  const starAvailable = sim.reputation >= GUEST_CHEF.starReputationThreshold;

  return (
    <section className="nx-paper" data-testid="satsningar-panel" style={{ padding: '16px', display: 'grid', gap: '12px', maxWidth: '680px' }}>
      <header>
        <div className="nx-label">{strings.d14b.prep.tabPlats}</div>
        <h2 className="nx-heading" style={{ margin: 0 }}>{s.heading}</h2>
      </header>

      {/* Marknadsföring — fyra kanaler */}
      <div data-testid="satsningar-marketing" style={{ display: 'grid', gap: '8px' }}>
        <div className="nx-label">{s.marketing.heading}</div>
        <p className="nx-small">{s.marketing.sub}</p>
        {(['posters', 'shortVideo', 'imageFeed', 'dagbladet'] as const).map((channel) => {
          const spec = CAMPAIGNS.channels[channel];
          const spent = spentTodayFor(channel);
          return (
            <div key={channel} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px', padding: '6px 8px', background: '#f5ead5', borderRadius: '4px' }}>
              <div>
                <strong>{s.marketing.channels[channel]}</strong>
                <div className="nx-small" style={{ opacity: 0.7 }}>
                  {sv ? `Verkar ${spec.verkansKvallar} kvällar` : `Lasts ${spec.verkansKvallar} evenings`}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                {spent > 0 && <span className="nx-small">{s.marketing.spendDone(kr(spent))}</span>}
                <button
                  type="button"
                  className="nx-btn nx-btn-secondary"
                  data-testid={`satsningar-campaign-${channel}`}
                  onClick={() => dispatch({ type: 'SPEND_ON_CAMPAIGN', channel, amountSek: spec.costSek })}
                >
                  {s.marketing.spend(kr(spec.costSek))}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Gästspel */}
      <div data-testid="satsningar-guestchef" style={{ display: 'grid', gap: '8px' }}>
        <div className="nx-label">{s.guestChef.heading}</div>
        <p className="nx-small">{s.guestChef.sub}</p>
        {booking ? (
          <div style={{ padding: '6px 8px', background: '#efc75e22', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{s.guestChef.booked(booking.chefName, booking.dayNumber)}</span>
            <button
              type="button"
              className="nx-btn nx-btn-quiet"
              data-testid="satsningar-cancel-chef"
              onClick={() => dispatch({ type: 'CANCEL_GUEST_CHEF' })}
            >
              {s.guestChef.cancel}
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              className="nx-btn nx-btn-secondary"
              data-testid="satsningar-book-campus"
              onClick={() => dispatch({ type: 'BOOK_GUEST_CHEF', kind: 'campus', chefName: 'Saga Lindvret', dayNumber: bookDay })}
            >
              {s.guestChef.bookCampus(kr(GUEST_CHEF.campusFeeSek), bookDay)}
            </button>
            {starAvailable ? (
              <button
                type="button"
                className="nx-btn nx-btn-secondary"
                data-testid="satsningar-book-star"
                onClick={() => dispatch({ type: 'BOOK_GUEST_CHEF', kind: 'star', chefName: 'Elias Bergkvist', dayNumber: bookDay })}
              >
                {s.guestChef.bookStar(kr(GUEST_CHEF.starFeeSek), bookDay)}
              </button>
            ) : (
              <p className="nx-small" style={{ opacity: 0.7, fontStyle: 'italic' }} data-testid="satsningar-star-locked">
                {s.guestChef.starLocked(GUEST_CHEF.starReputationThreshold.toFixed(2))}
              </p>
            )}
          </>
        )}
      </div>

      <p className="nx-small" style={{ opacity: 0.7, borderTop: '1px solid #c8b088', paddingTop: '8px' }}>{s.noPrognosis}</p>
    </section>
  );
}
