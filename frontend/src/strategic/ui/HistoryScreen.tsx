// ORDER 360O §3 (Anders 2026-12-08) — historikvy.
//
// Visar en lista över varje kväll med dagens resultat (eveningResults), veckonummer och
// den största orsaken när den finns i economy.lastSettlement. Veckans bästa och sämsta
// ögonblick (§5) räknas också ur eveningResults för aktuell vecka.
//
// ORDER 390 k5 §5 (Anders 2026-12-16) — fliken Köksprocent (D16 bild 08):
// en stapel per kväll, mållinje vid TRUCK_WASTE.kitchenPercentTarget (0,35),
// mörk markering under kvällar med kort datum (sålda/slängda).

import { useState } from 'react';
import { strings } from '../../content/strings';
import { useLanguage } from '../../content/language';
import { useSimState } from '../simulation/SimulationProvider';
import { calendarFor } from '../../sim/calendar';
import { formatSek } from './CashCounter';
import { TRUCK_WASTE } from '../../sim/balance';
import { activityById, activityName } from '../simulation/activities';

// ORDER 391 Del 4 (D17b bild 04) — kort namn för satsnings-etiketten i historiken.
function satsningLabel(record: { activityId?: string; activityName?: string }): string {
  if (!record.activityId) return '';
  if (record.activityId.startsWith('chef-')) return record.activityName ?? 'Gästspel';
  const a = activityById(record.activityId);
  return a ? activityName(a) : (record.activityName ?? record.activityId);
}

interface Props {
  onClose: () => void;
}

type Tab = 'result' | 'kitchen';

// ORDER 394 Del 5 (D17b bild 04) — Jämför två kvällar: klick på en stapel
// väljer A, nästa klick väljer B; raden "Jämför" visar båda.

export function HistoryScreen({ onClose }: Props) {
  const sim = useSimState();
  const h = strings.screens.history;
  const lang = useLanguage();
  const sv = lang === 'sv';
  const [tab, setTab] = useState<Tab>('result');
  const [compareA, setCompareA] = useState<number | null>(null);
  const [compareB, setCompareB] = useState<number | null>(null);
  const toggleCompare = (dayNumber: number) => {
    if (compareA === dayNumber) setCompareA(null);
    else if (compareB === dayNumber) setCompareB(null);
    else if (compareA === null) setCompareA(dayNumber);
    else if (compareB === null) setCompareB(dayNumber);
    else { setCompareA(dayNumber); setCompareB(null); }
  };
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

  // ORDER 390 k5 §5 — köksprocent per kväll i kronologisk ordning för stapel-vyn.
  const kitchenRows = (sim.economy.eveningResults ?? [])
    .slice()
    .sort((a, b) => a.dayNumber - b.dayNumber)
    .map((r) => ({
      dayNumber: r.dayNumber,
      kitchenPercent: r.kitchenPercent ?? 0,
      // ORDER 392 del 1 — svinnandel per kväll (egen linje under eko-området).
      wasteShare: r.wasteShare ?? 0,
      shortDateSold: r.shortDateSoldPortions ?? 0,
      shortDateWasted: r.shortDateWastedPortions ?? 0
    }));
  const maxKp = Math.max(0.6, ...kitchenRows.map((r) => r.kitchenPercent));
  const maxWs = Math.max(0.3, ...kitchenRows.map((r) => r.wasteShare));

  return (
    <div className="nx nx-screen nxs-over nx-safe-area" role="dialog" aria-modal="true" aria-label={h.heading} data-testid="history-screen" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="nxs-head">
        <div>
          <div className="nx-label nx-accent-text">{h.kicker}</div>
          <h1 className="nx-heading">{h.heading}</h1>
        </div>
        {/* ORDER 390 k5 §5 — fliken Resultat / Köksprocent. */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className={`nx-btn ${tab === 'result' ? 'nx-btn-primary' : 'nx-btn-quiet'}`}
            data-testid="history-tab-result" onClick={() => setTab('result')}
          >
            {h.tabResult}
          </button>
          <button type="button" className={`nx-btn ${tab === 'kitchen' ? 'nx-btn-primary' : 'nx-btn-quiet'}`}
            data-testid="history-tab-kitchen" onClick={() => setTab('kitchen')}
          >
            {h.tabKitchen}
          </button>
        </div>
      </header>
      {tab === 'result' && (
        <>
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
              {results.map((r) => {
                const label = satsningLabel(r);
                const paid = r.activityPaidSek ?? 0;
                const isA = compareA === r.dayNumber;
                const isB = compareB === r.dayNumber;
                return (
                  <li key={r.dayNumber} data-testid={`history-day-${r.dayNumber}`} data-activity={r.activityId ?? ''}
                    onClick={() => toggleCompare(r.dayNumber)}
                    style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,.08)', gap: 10,
                      cursor: 'pointer',
                      background: isA ? 'rgba(31,90,168,.15)' : isB ? 'rgba(227,139,123,.15)' : 'transparent'
                    }}>
                    <span style={{ flex: '0 0 auto' }}>
                      {isA && <strong style={{ color: '#1f5aa8', marginRight: 4 }}>A</strong>}
                      {isB && <strong style={{ color: '#e38b7b', marginRight: 4 }}>B</strong>}
                      {fmtDay(r.dayNumber)}
                    </span>
                    {label && (
                      <span data-testid={`history-day-${r.dayNumber}-activity`} style={{
                        flex: '1 1 auto', textAlign: 'center',
                        padding: '2px 8px', borderRadius: 3,
                        background: paid >= 0 ? 'rgba(92,184,106,.15)' : 'rgba(227,139,123,.15)',
                        color: paid >= 0 ? '#5cb86a' : '#e38b7b',
                        fontSize: '0.85em'
                      }}>
                        ✧ {label} {paid >= 0 ? '+' : ''}{formatSek(paid)}
                      </span>
                    )}
                    <strong style={{ flex: '0 0 auto', color: r.resultSek >= 0 ? '#5cb86a' : '#e38b7b' }}>{formatSek(r.resultSek)}</strong>
                  </li>
                );
              })}
              {compareA !== null && compareB !== null && (() => {
                const a = results.find((r) => r.dayNumber === compareA);
                const b = results.find((r) => r.dayNumber === compareB);
                if (!a || !b) return null;
                return (
                  <div data-testid="history-compare" style={{ marginTop: 16, padding: 12, background: 'rgba(255,255,255,0.04)', borderRadius: 6 }}>
                    <div className="nx-label nx-accent-text">{sv ? 'Jämför två kvällar' : 'Compare two evenings'}</div>
                    <table style={{ width: '100%', marginTop: 8, fontSize: '0.9em' }}>
                      <thead>
                        <tr><th></th><th style={{ color: '#1f5aa8' }}>A · {fmtDay(a.dayNumber)}</th><th style={{ color: '#e38b7b' }}>B · {fmtDay(b.dayNumber)}</th></tr>
                      </thead>
                      <tbody>
                        <tr><td>{sv ? 'Resultat' : 'Result'}</td><td>{formatSek(a.resultSek)}</td><td>{formatSek(b.resultSek)}</td></tr>
                        <tr><td>{sv ? 'Intäkt' : 'Revenue'}</td><td>{formatSek(a.revenueSek ?? 0)}</td><td>{formatSek(b.revenueSek ?? 0)}</td></tr>
                        <tr><td>{sv ? 'Köksprocent' : 'Kitchen %'}</td><td>{Math.round((a.kitchenPercent ?? 0) * 100)}%</td><td>{Math.round((b.kitchenPercent ?? 0) * 100)}%</td></tr>
                        <tr><td>{sv ? 'Gårdagens bröd' : 'Yesterday bread'}</td><td>{a.staleBreadServed ?? 0}</td><td>{b.staleBreadServed ?? 0}</td></tr>
                        <tr><td>{sv ? 'Satsningen' : 'Activity'}</td><td>{satsningLabel(a) || '—'}</td><td>{satsningLabel(b) || '—'}</td></tr>
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </ul>
          </section>
        </>
      )}
      {tab === 'kitchen' && (
        <section style={{ padding: '16px 0', flex: 1 }} data-testid="history-kitchen">
          <div className="nx-label nx-accent-text">{h.kitchenKicker}</div>
          {kitchenRows.length === 0 && <p className="nx-body" style={{ opacity: 0.7 }}>{h.kitchenNoData}</p>}
          {kitchenRows.length > 0 && (
            <>
              <div style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'flex-end',
                gap: '6px',
                padding: '24px 8px 32px 8px',
                background: 'rgba(255,255,255,.04)',
                borderRadius: '6px',
                margin: '12px 0'
              }}>
                {/* Mållinje vid TRUCK_WASTE.kitchenPercentTarget */}
                <div style={{
                  position: 'absolute',
                  left: '8px', right: '8px',
                  bottom: `${24 + (TRUCK_WASTE.kitchenPercentTarget / maxKp) * 150}px`,
                  borderTop: '1px dashed #efc75e',
                  pointerEvents: 'none'
                }} aria-hidden>
                  <span style={{ position: 'absolute', right: 0, top: '-16px', fontSize: '0.75em', color: '#efc75e' }}>
                    {h.kitchenTarget} {Math.round(TRUCK_WASTE.kitchenPercentTarget * 100)} %
                  </span>
                </div>
                {kitchenRows.map((r) => {
                  const over = r.kitchenPercent > TRUCK_WASTE.kitchenPercentTarget;
                  const hasShortDate = r.shortDateSold > 0 || r.shortDateWasted > 0;
                  const barHeight = Math.min(150, (r.kitchenPercent / maxKp) * 150);
                  return (
                    <div
                      key={r.dayNumber}
                      data-testid={`history-kp-bar-${r.dayNumber}`}
                      data-over={over}
                      data-short-date={hasShortDate}
                      style={{
                        flex: 1, minWidth: '14px',
                        display: 'flex', flexDirection: 'column',
                        alignItems: 'center', gap: '2px'
                      }}
                    >
                      <span style={{ fontSize: '0.7em', color: over ? '#d7761f' : '#cfc9bd' }}>
                        {Math.round(r.kitchenPercent * 100)}%
                      </span>
                      <div style={{
                        width: '100%',
                        height: `${barHeight}px`,
                        background: over ? '#d7761f' : '#4f6b45',
                        borderRadius: '2px 2px 0 0'
                      }} />
                      {hasShortDate && (
                        <div style={{
                          width: '100%',
                          height: '4px',
                          background: '#2c1e15',
                          marginTop: '2px'
                        }} title={r.shortDateWasted > 0 ? h.kitchenWaste(r.shortDateWasted) : h.kitchenSold(r.shortDateSold)} />
                      )}
                      <span style={{ fontSize: '0.65em', opacity: 0.7, marginTop: '2px' }}>
                        {strings.calendar.weekdaysShort?.[calendarFor(r.dayNumber).weekday] ?? calendarFor(r.dayNumber).weekday}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="nx-small" style={{ opacity: 0.8, marginTop: '8px', display: 'flex', gap: '16px', alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '4px', background: '#2c1e15', display: 'inline-block' }} />
                  {h.kitchenShortDate}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', background: '#d7761f', display: 'inline-block' }} />
                  {strings.d16.bokslut.kitchenOver}
                </span>
              </div>
              {/* ORDER 392 del 1 — svinnandel som egen linje under eko-området. */}
              <div style={{ marginTop: '18px' }} data-testid="history-waste-share">
                <div className="nx-label nx-accent-text">
                  {lang === 'sv' ? 'Svinnandel per kväll' : 'Waste share per evening'}
                </div>
                <svg viewBox={`0 0 ${Math.max(1, kitchenRows.length) * 20} 60`} style={{ width: '100%', height: '60px', marginTop: '6px' }}>
                  <polyline
                    fill="none"
                    stroke="#efc75e"
                    strokeWidth="2"
                    points={kitchenRows.map((r, i) => `${i * 20 + 10},${60 - (r.wasteShare / maxWs) * 50}`).join(' ')}
                  />
                  {kitchenRows.map((r, i) => (
                    <circle key={r.dayNumber} cx={i * 20 + 10} cy={60 - (r.wasteShare / maxWs) * 50} r={2} fill="#efc75e" />
                  ))}
                </svg>
              </div>
            </>
          )}
        </section>
      )}
      <footer className="nxs-foot" style={{ marginTop: 'auto' }}>
        <span />
        <div className="nxs-btn-primary-w">
          <button type="button" className="nx-btn" data-testid="history-close" onClick={onClose} autoFocus>{h.close}</button>
        </div>
      </footer>
    </div>
  );
}
