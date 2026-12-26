// ORDER 360Q (Anders 2026-12-08) — "Byn minns": spelaren ser namngivna stamgäster,
// kalendern framåt, Åsas vändpunkter, inspektörens risk och om signaturrätten är låst
// upp. En vy per punkt så alla sex syns på en plats.

import { useSimState } from '../simulation/SimulationProvider';
import { strings } from '../../content/strings';
import {
  NAMED_REGULARS, upcomingVillageEvents, asaMomentsSeen, inspectorRiskPerWeek,
  hasSignatureDish, STAFF_LEARN_THRESHOLD, SIGNATURE_RIGHT_THRESHOLD
} from '../village/villageMemory';

interface Props {
  onClose: () => void;
}

export function VillageMemoryScreen({ onClose }: Props) {
  const sim = useSimState();
  const m = strings.screens.villageMemory;
  const upcoming = upcomingVillageEvents(sim);
  const moments = asaMomentsSeen(sim);
  const inspector = inspectorRiskPerWeek(sim);
  const signature = hasSignatureDish(sim);

  return (
    <div className="nx nx-screen nxs-over nx-safe-area" role="dialog" aria-modal="true" aria-label={m.heading} data-testid="village-memory-screen" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="nxs-head">
        <div>
          <div className="nx-label nx-accent-text">{m.kicker}</div>
          <h1 className="nx-heading">{m.heading}</h1>
        </div>
      </header>

      <section style={{ padding: '16px 0' }} data-testid="vm-regulars">
        <div className="nx-label nx-accent-text">{m.regularsHeading}</div>
        <p className="nx-small" style={{ marginTop: 4 }}>{m.regularsBody}</p>
        <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
          {NAMED_REGULARS.map((r) => (
            <li key={r.id} data-testid={`vm-regular-${r.id}`} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,.08)', display: 'flex', justifyContent: 'space-between' }}>
              <span><strong>{r.name}</strong> — {m.regularHome(r.home)}</span>
              <span className="nx-small">{m.kinds[r.kind]}</span>
            </li>
          ))}
        </ul>
      </section>

      <section style={{ padding: '16px 0' }} data-testid="vm-calendar">
        <div className="nx-label nx-accent-text">{m.calendarHeading}</div>
        {upcoming.length === 0 ? (
          <p className="nx-small">{m.calendarNone}</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
            {upcoming.map((e) => {
              const label = (m.calendarLabels as Record<string, string>)[e.id];
              const wd = (m.weekdays as Record<string, string>)[e.weekday];
              return (
                <li key={e.id} data-testid={`vm-event-${e.id}`} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,.08)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{label ?? e.id}</span>
                  <span className="nx-small">{m.weekLabel(e.week, wd ?? e.weekday)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section style={{ padding: '16px 0' }} data-testid="vm-staff">
        <div className="nx-label nx-accent-text">{m.staffHeading}</div>
        <p className="nx-small">{m.staffBody(STAFF_LEARN_THRESHOLD)}</p>
      </section>

      <section style={{ padding: '16px 0' }} data-testid="vm-inspector">
        <div className="nx-label nx-accent-text">{m.inspectorHeading}</div>
        <p className="nx-small">{m.inspectorBody(Math.round(inspector * 100))}</p>
      </section>

      <section style={{ padding: '16px 0' }} data-testid="vm-signature">
        <div className="nx-label nx-accent-text">{m.signatureHeading}</div>
        <p className="nx-small">{signature ? m.signatureUnlocked : m.signatureLocked(SIGNATURE_RIGHT_THRESHOLD)}</p>
      </section>

      <section style={{ padding: '16px 0' }} data-testid="vm-moments">
        <div className="nx-label nx-accent-text">{m.momentsHeading}</div>
        {moments.length === 0 ? (
          <p className="nx-small">{m.momentsNone}</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
            {moments.map((id) => {
              const txt = (m.moments as Record<string, string>)[id];
              return (
                <li key={id} data-testid={`vm-moment-${id}`} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
                  <strong>{txt ?? id}</strong>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <footer className="nxs-foot" style={{ marginTop: 'auto' }}>
        <span />
        <div className="nxs-btn-primary-w">
          <button type="button" className="nx-btn" data-testid="village-memory-close" onClick={onClose} autoFocus>{m.close}</button>
        </div>
      </footer>
    </div>
  );
}
