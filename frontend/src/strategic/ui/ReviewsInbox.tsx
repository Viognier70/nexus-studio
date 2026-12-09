// ORDER 360S — lokaltidningen (inkorgen): spelaren öppnar den själv, gamla
// recensioner står kvar. Knappen "lyser" tills inkorgen öppnas (unread > 0).
// Datan läses ur `state.reviewInbox`, som fylls i reducer.ts när den dagliga
// morningReview byggs (sim/morningReview.ts).
//
// Varje rad visar vilken dag (weekday + vecka + ev. säsong), ryktets ändring
// och raderna från morningReview (vem som sa vad, varför).

import { useEffect } from 'react';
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
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.45)',
  zIndex: 90,
  display: 'grid',
  placeItems: 'center'
};

const CARD: React.CSSProperties = {
  background: 'var(--w-paper, #f8ead0)',
  color: 'var(--w-ink, #2b2416)',
  padding: '28px 32px',
  maxWidth: 'min(640px, 94vw)',
  maxHeight: '86vh',
  overflowY: 'auto',
  borderRadius: 10,
  boxShadow: '0 10px 32px rgba(0,0,0,0.5)',
  display: 'grid',
  gap: '20px'
};

export function ReviewsInbox({ open, onClose }: Props) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  useEffect(() => {
    if (!open) return;
    if ((sim.reviewInbox?.unread ?? 0) > 0) dispatch({ type: 'MARK_REVIEWS_READ' });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, sim.reviewInbox?.unread, dispatch, onClose]);
  if (!open) return null;
  const entries = [...(sim.reviewInbox?.entries ?? [])].sort((a, b) => b.dayNumber - a.dayNumber);
  const r = strings.screens.reviews;
  const staffName = (role: string): string => {
    const key = SIM_ROLE_TO_STAFF[role as StaffRole];
    return (key && strings.foljder.staffName[key]) || tt(lang, `ring.role.${key ? ROLE_OF[key] : 'waiter'}` as StringKey);
  };
  return (
    <div style={BACKDROP} onClick={onClose} data-testid="reviews-inbox-backdrop">
      <section
        data-testid="reviews-inbox"
        className="nx-paper"
        style={CARD}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={r.heading}
      >
        <header style={{ display: 'grid', gap: 4 }}>
          <div className="nx-label" style={{ color: 'inherit' }}>{r.kicker}</div>
          <h2 style={{ margin: 0 }}>{r.heading}</h2>
        </header>
        {entries.length === 0 && <p className="nx-body" data-testid="reviews-empty">{r.noneYet}</p>}
        {entries.map((e) => {
          const cal = calendarFor(e.dayNumber);
          const dayTitle = r.weekdayLabel(cal.weekday, cal.absoluteWeek, cal.season);
          return (
            <article key={e.dayNumber} data-testid="review-entry" data-day={e.dayNumber} style={{ borderTop: '1px solid rgba(0,0,0,0.12)', paddingTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                <strong>{dayTitle}</strong>
                <span className="nx-num">{r.change(e.change)}</span>
              </div>
              {(e.lines ?? []).length === 0 && <p className="nx-small">{r.quiet}</p>}
              <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
                {(e.lines ?? []).map((line, i) => (
                  <li key={`${line.kind}:${i}`} data-testid="review-entry-line" data-kind={line.kind}>
                    <p className="nx-small" style={{ margin: 0, fontStyle: 'italic' }}>{reviewQuote(line)}</p>
                    <p className="nx-small" style={{ margin: 0, opacity: 0.8 }}>{strings.foljder.review.voice[line.voice]} · {reviewReason(line, staffName)}</p>
                  </li>
                ))}
              </ol>
            </article>
          );
        })}
        <footer style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="nx-btn nx-btn-secondary" data-testid="reviews-close" onClick={onClose}>{r.close}</button>
        </footer>
      </section>
    </div>
  );
}
