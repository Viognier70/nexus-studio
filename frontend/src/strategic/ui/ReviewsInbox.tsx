// ORDER 360S — lokaltidningen (Grythyttans Dagblad): spelaren öppnar den själv.
// ORDER 391 Del 4 (Anders 2026-12-16, D17b bild 01-03) — tidningens layout:
// vänsterlisten NUMREN med gamla utgåvor, mittenkolumnen med BYN/KORT-rubriker
// och aktiv artikel, högerkolumnen ANNONS med spelarens annons (när kanalen
// `dagbladet` har köpts i CAMPAIGNS).
//
// Datan läses ur `state.reviewInbox` (fylls i reducer.ts när morningReview
// byggs, sim/morningReview.ts) och ur spelarens bokning (`guestChefBooking`)
// och dagens kampanjer (`day.campaignsToday`).

import { useEffect, useState } from 'react';
import { strings } from '../../content/strings';
import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { calendarFor } from '../../sim/calendar';
import { reviewQuote, reviewReason } from './MorningReviewLine';
import { SIM_ROLE_TO_STAFF } from '../scene/wineBarDirector';
import { ROLE_OF } from '../scene/staffMarks';
import { t as tt, type StringKey } from '../../content/nexusStrings';
import { useLanguage } from '../../content/language';
import type { StaffRole } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

const BACKDROP: React.CSSProperties = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 90,
  display: 'grid', placeItems: 'center'
};

const PAPER: React.CSSProperties = {
  background: '#f5ead5', color: '#2b2416',
  width: 'min(1100px, 96vw)', height: 'min(620px, 90vh)',
  borderRadius: 10, boxShadow: '0 10px 32px rgba(0,0,0,0.5)',
  display: 'grid', gridTemplateColumns: '200px 1fr', overflow: 'hidden'
};

const SIDEBAR: React.CSSProperties = {
  background: '#1b1510', color: '#f5ead5',
  padding: '18px 14px', display: 'flex', flexDirection: 'column', gap: 8,
  overflowY: 'auto', fontFamily: 'Young Serif, serif'
};

const MONTH_SV = ['jan','feb','mar','apr','maj','jun','jul','aug','sep','okt','nov','dec'];
const MONTH_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function monthLabel(dayNumber: number, lang: 'sv' | 'en'): string {
  // Roligt approx: dag 1 = 1 juni; så månaden räknas från juni.
  const date = new Date(2026, 5, dayNumber);
  const m = date.getMonth();
  return (lang === 'sv' ? MONTH_SV : MONTH_EN)[m];
}
function dayOfMonth(dayNumber: number): number {
  return new Date(2026, 5, dayNumber).getDate();
}

export function ReviewsInbox({ open, onClose }: Props) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    if ((sim.reviewInbox?.unread ?? 0) > 0) dispatch({ type: 'MARK_REVIEWS_READ' });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, sim.reviewInbox?.unread, dispatch, onClose]);

  if (!open) return null;

  const r = strings.screens.reviews;
  const entries = [...(sim.reviewInbox?.entries ?? [])].sort((a, b) => b.dayNumber - a.dayNumber);
  const currentIssue = selected ?? entries[0]?.dayNumber ?? null;
  const active = currentIssue !== null ? entries.find((e) => e.dayNumber === currentIssue) ?? null : null;
  // ORDER 394 Del 5 (D17b bild 02-03) — gästspels-artikel på samma dag.
  const chefArticle = currentIssue !== null
    ? (sim.economy.eveningResults ?? []).find((e) => e.dayNumber === currentIssue)?.guestChefArticle
    : undefined;
  const sv = lang === 'sv';

  const staffName = (role: string): string => {
    const key = SIM_ROLE_TO_STAFF[role as StaffRole];
    return (key && strings.foljder.staffName[key]) || tt(lang, `ring.role.${key ? ROLE_OF[key] : 'waiter'}` as StringKey);
  };

  // Dagblad-annonsen: om spelaren har en campaignsToday med kanal 'dagbladet'
  // OCH en guestChefBooking, visa gästkocks-annonsen; annars generisk.
  const adSpend = (sim.day.campaignsToday ?? []).filter((c) => c.channel === 'dagbladet').reduce((a, c) => a + c.amountSek, 0);
  const booking = sim.economy.guestChefBooking;
  const adCopy = adSpend > 0
    ? (booking
        ? r.adTagline(booking.chefName, sv ? 'röding med pepparrot' : 'char with horseradish')
        : r.adNoBooking)
    : r.adNoCampaign;

  const todayCal = calendarFor(sim.day.dayNumber);
  const monthlyIssueName = `${todayCal.weekday}, ${dayOfMonth(sim.day.dayNumber)} ${monthLabel(sim.day.dayNumber, sv ? 'sv' : 'en')}`;

  return (
    <div style={BACKDROP} onClick={onClose} data-testid="reviews-inbox-backdrop">
      <section
        data-testid="reviews-inbox"
        style={PAPER}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={r.heading}
      >
        {/* NUMREN — sidebar */}
        <aside data-testid="dagbladet-sidebar" style={SIDEBAR}>
          <div style={{ fontSize: '0.75em', letterSpacing: '0.15em', opacity: 0.8 }}>{r.numren}</div>
          {entries.length === 0 && <p style={{ opacity: 0.6, fontSize: '0.85em' }}>{r.noneYet}</p>}
          {entries.map((e, i) => {
            const cal = calendarFor(e.dayNumber);
            const isNew = i === 0 && (sim.reviewInbox?.unread ?? 0) > 0;
            const selectedCur = currentIssue === e.dayNumber;
            return (
              <button
                key={e.dayNumber}
                type="button"
                data-testid={`dagbladet-issue-${e.dayNumber}`}
                onClick={() => setSelected(e.dayNumber)}
                style={{
                  background: selectedCur ? '#2a3140' : 'transparent',
                  color: 'inherit', border: 'none', textAlign: 'left',
                  padding: '6px 8px', borderRadius: 4, cursor: 'pointer', fontFamily: 'inherit'
                }}
              >
                <div style={{ fontSize: '0.7em', opacity: 0.7, display: 'flex', justifyContent: 'space-between' }}>
                  <span>{sv ? cal.weekday : cal.weekday} {dayOfMonth(e.dayNumber)} {monthLabel(e.dayNumber, sv ? 'sv' : 'en')}</span>
                  {isNew && <span style={{ background: '#d7a24c', color: '#1b1510', padding: '0 4px', borderRadius: 2, fontWeight: 700 }}>{r.newBadge(1)}</span>}
                </div>
                <div style={{ fontSize: '0.85em' }}>{r.change(e.change)}</div>
              </button>
            );
          })}
          <div style={{ marginTop: 'auto', fontSize: '0.7em', opacity: 0.5, fontStyle: 'italic' }}>{r.olderIssues}</div>
        </aside>

        {/* Mittendel */}
        <div style={{ padding: '18px 24px', display: 'grid', gridTemplateRows: 'auto auto 1fr auto', gap: 10, overflow: 'hidden' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '2px solid #2b2416', paddingBottom: 6 }}>
            <h1 style={{ margin: 0, fontFamily: 'Young Serif, serif', fontSize: '1.9em' }}>{r.heading}</h1>
            <button type="button" className="nx-btn nx-btn-secondary" data-testid="reviews-close" onClick={onClose}>✕ {r.close}</button>
          </header>
          <div style={{ fontSize: '0.8em', opacity: 0.8, borderBottom: '1px solid rgba(43,36,22,0.3)', paddingBottom: 4 }}>
            {r.masthead(monthlyIssueName, dayOfMonth(sim.day.dayNumber), monthLabel(sim.day.dayNumber, sv ? 'sv' : 'en'))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 18, overflow: 'hidden' }}>
            {/* Mitten-artikeln */}
            <article data-testid="dagbladet-article" style={{ overflowY: 'auto', paddingRight: 8 }}>
              {chefArticle && (
                <div data-testid="dagbladet-chef-article" style={{ marginBottom: 14, padding: 10, border: '2px solid #d7a24c', borderRadius: 4, background: '#ede1c8' }}>
                  <div className="nx-label" style={{ fontSize: '0.7em', opacity: 0.6, letterSpacing: '0.12em' }}>
                    {chefArticle.success ? (sv ? 'GÄSTSPEL · LYCKAT' : 'GUEST CHEF · SUCCESS') : (sv ? 'GÄSTSPEL · MISSLYCKAT' : 'GUEST CHEF · FAILURE')}
                  </div>
                  <h2 style={{ margin: '4px 0 6px', fontFamily: 'Young Serif, serif', fontSize: '1.2em' }}>
                    {chefArticle.success
                      ? (sv ? `${chefArticle.dish} drog hela byn till vagnen` : `${chefArticle.dish} drew the whole village`)
                      : (sv ? 'Gästspel utan bröd — kön vände' : 'Guest chef without bread — the queue turned')}
                  </h2>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.85em' }}>
                    <span style={{ color: '#d7a24c' }}>
                      {'★'.repeat(chefArticle.ratingStars)}{'☆'.repeat(5 - chefArticle.ratingStars)}
                    </span>
                    <span style={{ color: chefArticle.reputationDelta >= 0 ? '#3d7b46' : '#9e3b2c' }}>
                      {sv ? 'Rykte' : 'Reputation'} {chefArticle.reputationDelta >= 0 ? '+' : ''}{chefArticle.reputationDelta}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8em', opacity: 0.8, marginTop: 6 }}>
                    {chefArticle.chefName} {sv ? 'lagade' : 'cooked'} {chefArticle.dish}.
                  </div>
                  <div style={{ fontSize: '0.75em', opacity: 0.6, marginTop: 6 }}>
                    {sv ? 'RECENSENTEN TITTADE PÅ' : 'THE REVIEWER WATCHED'}: {sv ? 'kön · rätten · disken · lagret' : 'queue · dish · counter · stock'}
                  </div>
                </div>
              )}
              <div className="nx-label" style={{ fontSize: '0.7em', opacity: 0.6, letterSpacing: '0.12em' }}>{r.byn}</div>
              {active ? (() => {
                const cal = calendarFor(active.dayNumber);
                return (
                  <>
                    <h2 style={{ margin: '4px 0 10px', fontFamily: 'Young Serif, serif', fontSize: '1.3em' }}>
                      {r.weekdayLabel(cal.weekday, cal.absoluteWeek, cal.season)} — {r.change(active.change)}
                    </h2>
                    {(active.lines ?? []).length === 0 && <p style={{ fontStyle: 'italic', opacity: 0.7 }}>{r.quiet}</p>}
                    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
                      {(active.lines ?? []).map((line, i) => (
                        <li key={`${line.kind}:${i}`} data-testid="review-entry-line" data-kind={line.kind} style={{ borderLeft: '3px solid #d7a24c', paddingLeft: 10 }}>
                          <p style={{ margin: 0, fontStyle: 'italic', fontSize: '0.95em' }}>{reviewQuote(line)}</p>
                          <p style={{ margin: 0, opacity: 0.8, fontSize: '0.8em' }}>{strings.foljder.review.voice[line.voice]} · {reviewReason(line, staffName)}</p>
                        </li>
                      ))}
                    </ol>
                  </>
                );
              })() : <p data-testid="reviews-empty" style={{ fontStyle: 'italic', opacity: 0.7 }}>{r.noneYet}</p>}
            </article>

            {/* Högerkolumn: ANNONS */}
            <aside data-testid="dagbladet-annons" style={{ overflowY: 'auto' }}>
              <div className="nx-label" style={{ fontSize: '0.7em', opacity: 0.6, letterSpacing: '0.12em' }}>{r.annons}</div>
              <div style={{
                border: '1px solid #2b2416', padding: 14, marginTop: 6, textAlign: 'center',
                background: '#1b1510', color: '#f5ead5', borderRadius: 4
              }}>
                <div style={{ fontSize: '0.75em', letterSpacing: '0.1em', opacity: 0.8 }}>{r.adHeading}</div>
                {booking && adSpend > 0 ? (
                  <>
                    <h3 style={{ margin: '10px 0', fontFamily: 'Young Serif, serif', fontSize: '1.3em' }}>
                      {sv ? 'Gästspel' : 'Guest chef'}
                    </h3>
                    <p style={{ margin: '6px 0', fontSize: '0.85em', opacity: 0.9 }}>
                      {adCopy}
                    </p>
                    <p style={{ margin: '8px 0 0', fontSize: '0.75em', opacity: 0.7 }}>
                      {sv ? `om ${Math.max(0, booking.dayNumber - sim.day.dayNumber)} kvällar` : `in ${Math.max(0, booking.dayNumber - sim.day.dayNumber)} evenings`}
                    </p>
                  </>
                ) : (
                  <p style={{ margin: '14px 0', fontSize: '0.85em', opacity: 0.85 }}>{adCopy}</p>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
