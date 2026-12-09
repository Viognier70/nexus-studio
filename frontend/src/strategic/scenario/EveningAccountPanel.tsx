// ORDER 046 §3 + ORDER 050 §7 step 6 — the evening's account, in the
// observer's voice, with the day's ledger below.
//
// Renders state.eveningAccount as a centred paragraph over the room,
// visible from the moment the service closes (natural or collapse)
// until the day advances to the next morning. Fade-in over ~2 s,
// hold for ~23 s, fade-out over ~5 s — the last fraction of the
// evening pause bleeds into morning silence.
//
// ORDER 050 §7 step 6 (2026-08-10): the ledger moved here from
// PlayerPanel per Addendum A §6.3 ("evening tells you what
// happened"). The observer's paragraph is the same event told in
// prose; the ledger below is the same event told in kronor. Filtered
// to the day whose evening this is so the panel reads as one book
// spread rather than a rolling log.
//
// ORDER 047 §7 — the fade envelope uses **wall-clock time**, not
// sim time. Sim speed defaults to 2× and can be toggled to 4×;
// tying the fade to simTime would shrink the reading window as
// the player speeds up, which is exactly backwards ("faster clock,
// not shorter service"). The panel's arrival is triggered by
// state.eveningAccount becoming non-null; from that moment forward
// the countdown is real seconds.
//
// Layout: centre viewport, ~640 px wide, warm-beige paper against a
// dark overlay. Non-modal — the sim continues to tick (village
// residents, delivery cycle, day advance) behind it. No dismiss
// button; the panel goes with the transition.

import { useEffect, useRef, useState } from 'react';
import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import type { EveningAccountMetrics, LedgerCategory, LedgerLine } from '../types';
import { strings } from '../../content/strings';
import { numberLocale } from '../../content/language';
import { menuRowBreakdown } from '../../sim/menuRows';

const T = strings.panels.evening;

const PANEL_WRAPPER_STYLE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  pointerEvents: 'none',
  zIndex: 40
};

const PANEL_STYLE: React.CSSProperties = {
  maxWidth: 640,
  padding: '32px 40px',
  margin: '0 24px',
  background: 'rgba(24, 18, 12, 0.92)',
  color: '#f5efdb',
  border: '1px solid #a8926a',
  borderRadius: 4,
  fontFamily: '"Times New Roman", "Georgia", serif',
  fontSize: 17,
  lineHeight: 1.6,
  letterSpacing: 0.25,
  textAlign: 'left',
  boxShadow: '0 12px 40px rgba(0,0,0,0.55)'
};

const HEADING_STYLE: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: 2,
  textTransform: 'uppercase',
  opacity: 0.65,
  marginBottom: 12,
  fontFamily: 'system-ui, sans-serif'
};

const LEDGER_SECTION_STYLE: React.CSSProperties = {
  marginTop: 20,
  paddingTop: 16,
  borderTop: '1px solid rgba(168, 146, 106, 0.35)',
  fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  fontSize: 12,
  lineHeight: 1.55
};

const LEDGER_SUBHEADING_STYLE: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: 2,
  textTransform: 'uppercase',
  opacity: 0.55,
  marginBottom: 8,
  fontFamily: 'system-ui, sans-serif'
};

const LEDGER_ROW_STYLE: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '38px 1fr 90px 90px',
  gap: 8,
  alignItems: 'baseline',
  padding: '2px 0',
  borderBottom: '1px dashed rgba(168, 146, 106, 0.14)'
};

const LEDGER_EMPTY_STYLE: React.CSSProperties = {
  fontSize: 12,
  opacity: 0.55,
  fontStyle: 'italic',
  padding: '4px 0'
};

// ORDER 228 (etapp A) — dagens tal enligt DoD A.1: intäkt, kostnad,
// resultat, rykte-delta, kunskap-delta. Egen sektion mellan paragrafen
// och ledgern; samma monospace-stil som ledger så talen läses som ett
// bokföringsutdrag.
const METRICS_SECTION_STYLE: React.CSSProperties = {
  marginTop: 16,
  paddingTop: 14,
  borderTop: '1px solid rgba(168, 146, 106, 0.35)',
  fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  fontSize: 12,
  lineHeight: 1.6
};

const METRICS_ROW_STYLE: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 120px',
  gap: 8,
  alignItems: 'baseline',
  padding: '2px 0'
};

const METRICS_RESULT_ROW_STYLE: React.CSSProperties = {
  ...METRICS_ROW_STYLE,
  fontWeight: 600,
  paddingTop: 6,
  marginTop: 4,
  borderTop: '1px dashed rgba(168, 146, 106, 0.28)'
};

// ORDER 228 (etapp A) — spelar-nåbar restart. Knappen sitter i
// kvällsavräknings-panelen som är synlig ~30 s per dag; spelaren kan
// välja att starta en ny omgång utan att behöva reload:a sidan eller
// nå dev-tangenten 'r'. Före ORDER 228 fanns bara 'r'-tangenten (dev).
const NEW_ROUND_SECTION_STYLE: React.CSSProperties = {
  marginTop: 20,
  paddingTop: 16,
  borderTop: '1px solid rgba(168, 146, 106, 0.35)',
  display: 'flex',
  justifyContent: 'flex-end'
};

const NEW_ROUND_BUTTON_STYLE: React.CSSProperties = {
  padding: '8px 16px',
  fontSize: 12,
  letterSpacing: 1.5,
  textTransform: 'uppercase',
  fontFamily: 'system-ui, sans-serif',
  background: 'rgba(216, 190, 130, 0.12)',
  border: '1px solid rgba(216, 190, 130, 0.5)',
  color: '#d8be82',
  cursor: 'pointer',
  borderRadius: 2,
  pointerEvents: 'auto'
};

const LEDGER_CATEGORY_LABEL: Record<LedgerCategory, string> = T.category;

function formatLedgerAmount(sek: number): string {
  const abs = Math.abs(sek);
  if (abs < 10_000) {
    return `${sek >= 0 ? '+' : '−'}${Math.round(abs).toLocaleString(numberLocale())}`;
  }
  return `${sek >= 0 ? '+' : '−'}${strings.panels.cash.thousands((abs / 1000).toFixed(1))}`;
}

function formatRunningCash(sek: number): string {
  const abs = Math.abs(sek);
  if (abs < 10_000) {
    return `${Math.round(sek).toLocaleString(numberLocale())}`;
  }
  return strings.panels.cash.thousands((sek / 1000).toFixed(1));
}

// Timing constants (in seconds). Matches EVENING_TO_MORNING_PAUSE_SEC
// (30) with a 2-s fade-in, 23-s hold, 5-s fade-out. Anything shorter
// rushes the reading.
const FADE_IN_SEC = 2;
const HOLD_SEC = 23;
const FADE_OUT_SEC = 5;
const TOTAL_SEC = FADE_IN_SEC + HOLD_SEC + FADE_OUT_SEC;

function envelope(elapsed: number): number {
  if (elapsed < 0) return 0;
  if (elapsed < FADE_IN_SEC) return elapsed / FADE_IN_SEC;
  if (elapsed < FADE_IN_SEC + HOLD_SEC) return 1;
  if (elapsed < TOTAL_SEC) {
    const t = (elapsed - FADE_IN_SEC - HOLD_SEC) / FADE_OUT_SEC;
    return 1 - t;
  }
  return 0;
}

function NewRoundButton() {
  const dispatch = useSimDispatch();
  return (
    <div style={NEW_ROUND_SECTION_STYLE}>
      <button
        type="button"
        style={NEW_ROUND_BUTTON_STYLE}
        onClick={() => dispatch({ type: 'RESET' })}
        aria-label={T.newRoundAria}
      >
        {T.newRound}
      </button>
    </div>
  );
}

export function EveningAccountPanel() {
  const sim = useSimState();
  const account = sim.eveningAccount;

  // Latch the wall-clock start when the account arrives; clear on
  // disappearance. Using wall-clock (performance.now) rather than
  // sim time so the fade takes real seconds regardless of speed.
  const startAtRef = useRef<number | null>(null);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    if (!account) {
      startAtRef.current = null;
      setOpacity(0);
      return;
    }
    startAtRef.current = performance.now();
    let raf = 0;
    const tick = () => {
      if (startAtRef.current === null) return;
      const elapsedMs = performance.now() - startAtRef.current;
      const o = envelope(elapsedMs / 1000);
      setOpacity(o);
      if (o > 0) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [account]);

  if (!account || opacity <= 0) return null;
  // ORDER 271 — under kvällen står berättelsen på kvällsberättelsens
  // skärm (EveningBar, Designs K1), som täcker rummet.
  if (sim.day.period === 'evening') return null;

  // ORDER 050 §7 step 6 (2026-08-10) — filter the ledger to the
  // current day (the day whose evening this is). The evening account
  // is a snapshot of one day's shape; the book below is the same
  // day counted in kronor.
  const todaysLedger = sim.ledger.filter((l) => l.day === sim.day.dayNumber);

  return (
    <div style={{ ...PANEL_WRAPPER_STYLE, opacity }}>
      <div style={PANEL_STYLE}>
        <div style={HEADING_STYLE}>{T.heading}</div>
        <div data-testid="evening-story">{account.paragraph}</div>

        {account.metrics ? (
          <div style={METRICS_SECTION_STYLE}>
            <div style={LEDGER_SUBHEADING_STYLE}>{T.figuresHeading}</div>
            <MetricsBlock metrics={account.metrics} />
          </div>
        ) : null}

        {/* ORDER 370B.4 (Anders 2026-12-09) — en resultatrad per menyrad vid vagnen eller
            vinbaren: "Surdeg: 34 sålda, +340 kr". */}
        <MenuRowsSection />

        <div style={LEDGER_SECTION_STYLE}>
          <div style={LEDGER_SUBHEADING_STYLE}>{T.ledgerHeading}</div>
          <TodaysLedger lines={todaysLedger} />
        </div>

        <NewRoundButton />
      </div>
    </div>
  );
}

// ORDER 228 (etapp A) — visar de fem talen DoD A.1 kräver.
// Rykte som två decimaler eftersom det ligger i [0, 1]; kunskap som
// två decimaler per axel eftersom förändringen ligger i tiondelar per
// service. Positiva delta får `+`-prefix så det syns att det är en
// förändring, inte ett absolut värde.
function MetricsBlock({ metrics }: { metrics: EveningAccountMetrics }) {
  return (
    <div role="log" aria-label={T.figuresHeading}>
      <div style={METRICS_ROW_STYLE}>
        <span style={{ opacity: 0.75 }}>{T.revenue}</span>
        <span style={{ textAlign: 'right', color: '#d8be82' }}>
          {formatSek(metrics.revenue)}
        </span>
      </div>
      <div style={METRICS_ROW_STYLE}>
        <span style={{ opacity: 0.75 }}>{T.costs}</span>
        <span style={{ textAlign: 'right', color: '#e8b498' }}>
          {formatSek(-metrics.cost)}
        </span>
      </div>
      <div style={METRICS_RESULT_ROW_STYLE}>
        <span>{T.result}</span>
        <span
          style={{
            textAlign: 'right',
            color: metrics.result >= 0 ? '#d8be82' : '#e8b498'
          }}
        >
          {formatSek(metrics.result)}
        </span>
      </div>
      <div style={METRICS_ROW_STYLE}>
        <span style={{ opacity: 0.75 }}>{T.reputation}</span>
        <span style={{ textAlign: 'right' }}>
          {formatDelta(metrics.reputationDelta, 2)}
        </span>
      </div>
      <div style={METRICS_ROW_STYLE}>
        <span style={{ opacity: 0.75 }}>{T.knowledge}</span>
        <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
          E {formatDelta(metrics.knowledgeDelta.episteme, 2)}  T{' '}
          {formatDelta(metrics.knowledgeDelta.techne, 2)}  P{' '}
          {formatDelta(metrics.knowledgeDelta.phronesis, 2)}
        </span>
      </div>
    </div>
  );
}

function formatSek(amount: number): string {
  const sign = amount >= 0 ? '+' : '−';
  const abs = Math.abs(Math.round(amount));
  return `${sign}${abs.toLocaleString(numberLocale())} ${T.currency}`;
}

// ORDER 370B.4 (Anders 2026-12-09) — en rad per aktiv menyrad i kvällens avräkning. Läser
// serviceRevenueToday.dinner och billsTonight för att räkna kronor per rad. Visas bara för
// vagnen och vinbaren — klasser utan menyrader får ingen rubrik.
function MenuRowsSection() {
  const sim = useSimState();
  const cls = sim.economy.businessClass;
  const kind: 'vagnen' | 'vinbaren' | null = cls === 'foodtruck' ? 'vagnen' : cls === 'vinbar' ? 'vinbaren' : null;
  if (kind === null) return null;
  const rows = menuRowBreakdown(sim, kind);
  if (rows.length === 0) return null;
  return (
    <div data-testid="evening-menu-rows" style={{ margin: '16px 0 8px' }}>
      <div style={LEDGER_SUBHEADING_STYLE}>{T.menuRowsHeading}</div>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {rows.map((r) => (
          <li
            key={r.id}
            data-testid={`menu-row-${r.id}`}
            data-count={r.count}
            data-extra-sek={r.extraSek}
            style={{ padding: '2px 0', fontFamily: 'ui-monospace, monospace', fontSize: 13, opacity: 0.85 }}
          >
            {T.menuRowLine(r.name, r.count, formatSek(r.extraSek))}
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatDelta(value: number, decimals: number): string {
  const rounded = Number(value.toFixed(decimals));
  if (rounded === 0) return `±${(0).toFixed(decimals)}`;
  const sign = rounded > 0 ? '+' : '−';
  return `${sign}${Math.abs(rounded).toFixed(decimals)}`;
}

interface TodaysLedgerProps {
  lines: readonly LedgerLine[];
}

function TodaysLedger({ lines }: TodaysLedgerProps) {
  if (lines.length === 0) {
    return <div style={LEDGER_EMPTY_STYLE}>{T.nothingToRecord}</div>;
  }
  return (
    <div role="log" aria-label={T.entriesAria}>
      {lines.map((line, i) => (
        <div
          key={`${line.at}-${line.category}-${i}`}
          style={LEDGER_ROW_STYLE}
          aria-label={T.entryAria(line.cause, Math.round(line.amount).toLocaleString(numberLocale()), Math.round(line.runningCash).toLocaleString(numberLocale()))}
        >
          <span style={{ opacity: 0.55, fontSize: 10, letterSpacing: 0.5 }}>
            {LEDGER_CATEGORY_LABEL[line.category]}
          </span>
          <span
            style={{
              opacity: 0.85,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {line.cause}
          </span>
          <span
            style={{
              textAlign: 'right',
              color: line.amount >= 0 ? '#d8be82' : '#e8b498'
            }}
          >
            {formatLedgerAmount(line.amount)}
          </span>
          <span
            style={{
              textAlign: 'right',
              opacity: 0.5,
              fontSize: 11
            }}
            aria-hidden
          >
            {formatRunningCash(line.runningCash)}
          </span>
        </div>
      ))}
    </div>
  );
}
