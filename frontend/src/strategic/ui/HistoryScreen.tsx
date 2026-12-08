// ORDER 360O §3 (Anders 2026-12-08) — historikvy.
//
// Visar en lista över varje kväll med dagens resultat (eveningResults), veckonummer och
// den största orsaken när den finns i economy.lastSettlement. Veckans bästa och sämsta
// ögonblick (§5) räknas också ur eveningResults för aktuell vecka.

import { strings } from '../../content/strings';
import { useSimState } from '../simulation/SimulationProvider';
import { calendarFor } from '../../sim/calendar';
import { formatSek } from './CashCounter';

interface Props {
  onClose: () => void;
}

export function HistoryScreen({ onClose }: Props) {
  const sim = useSimState();
  const h = strings.screens.history;
  const results = (sim.economy.eveningResults ?? []).slice().sort((a, b) => b.dayNumber - a.dayNumber);
  // ORDER 360O §5 — veckans bästa och sämsta för aktuell vecka.
  const today = calendarFor(sim.day.dayNumber);
  const weekRes = results.filter((r) => calendarFor(r.dayNumber).week === today.week);
  const best = weekRes.length > 0 ? weekRes.reduce((a, b) => (b.resultSek > a.resultSek ? b : a)) : null;
  const worst = weekRes.length > 0 ? weekRes.reduce((a, b) => (b.resultSek < a.resultSek ? b : a)) : null;
  const fmtDay = (d: number) => {
    const c = calendarFor(d);
    return h.dayLabel(strings.calendar.weekdays[c.weekday], c.week, c.season);
  };
  return (
    <div className="nx nx-screen nxs-over" role="dialog" aria-modal="true" aria-label={h.heading} data-testid="history-screen" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="nxs-head">
        <div>
          <div className="nx-label nx-accent-text">{h.kicker}</div>
          <h1 className="nx-heading">{h.heading}</h1>
        </div>
      </header>
      <section style={{ padding: '16px 0' }}>
        <div className="nx-label nx-accent-text">{h.weekHeading(today.week)}</div>
        <div style={{ display: 'flex', gap: 24, marginTop: 8, flexWrap: 'wrap' }}>
          {best && (
            <div className="nx-paper" data-testid="history-best" style={{ padding: 12, borderRadius: 8, flex: 1, minWidth: 220 }}>
              <div className="nx-label">{h.bestLabel}</div>
              <div className="nx-num" style={{ fontSize: 28 }}>{formatSek(best.resultSek)}</div>
              <div className="nx-small">{fmtDay(best.dayNumber)}</div>
            </div>
          )}
          {worst && (
            <div className="nx-paper" data-testid="history-worst" style={{ padding: 12, borderRadius: 8, flex: 1, minWidth: 220 }}>
              <div className="nx-label">{h.worstLabel}</div>
              <div className="nx-num" style={{ fontSize: 28 }}>{formatSek(worst.resultSek)}</div>
              <div className="nx-small">{fmtDay(worst.dayNumber)}</div>
            </div>
          )}
          {!best && <p className="nx-body nxs-measure">{h.noneYet}</p>}
        </div>
      </section>
      <section style={{ padding: '16px 0' }}>
        <div className="nx-label nx-accent-text">{h.allEvenings}</div>
        <ul data-testid="history-list" style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
          {results.length === 0 && <li className="nx-small">{h.noneYet}</li>}
          {results.map((r) => (
            <li key={r.dayNumber} data-testid={`history-day-${r.dayNumber}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
              <span>{fmtDay(r.dayNumber)}</span>
              <strong style={{ color: r.resultSek >= 0 ? '#5cb86a' : '#e38b7b' }}>{formatSek(r.resultSek)}</strong>
            </li>
          ))}
        </ul>
      </section>
      <footer className="nxs-foot" style={{ marginTop: 'auto' }}>
        <span />
        <div className="nxs-btn-primary-w">
          <button type="button" className="nx-btn" data-testid="history-close" onClick={onClose} autoFocus>{h.close}</button>
        </div>
      </footer>
    </div>
  );
}
