// ORDER 377 §2 (Anders 2026-12-09, D14d) — Inspektionen i Metodköket.
//
// Spelaren letar hygien- och rutinfel i köket mot tid (90 s). SVG:n från D13c
// (metodkoket-inspektion.svg) ligger i public/assets/d14d/ och lagret hanteras
// via CSS — layout, pekoperationer och klickzonerna står i den här komponenten.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { INSPEKTION } from '../../../sim/balance';
import { inspektionRound } from '../../inspektion/engine';
import {
  INSPEKTION_MANIFEST,
  type InspektionAllvar
} from '../../../content/inspektion/inspektion';
import { strings } from '../../../content/strings';
import { NxButton } from '../system/components';

// Strings-nyckel: strings.knowledge.inspektion (läggs till i nexusStrings.ts §3)
const t = strings.knowledge.inspektion;
const allvarsnamn = INSPEKTION_MANIFEST.allvarsnamn;

function allvarsText(allvar: InspektionAllvar | null, lang: 'sv' | 'en'): string {
  if (!allvar) return '';
  return allvarsnamn[allvar][lang];
}

interface Props {
  onClose: () => void;
}

/** Hämtar SVG:n som text och injicerar den — så lager-id blir CSS-selektorer. */
function useInspektionSvg(): string | null {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch('/assets/d14d/metodkoket-inspektion.svg')
      .then((r) => r.text())
      .then((text) => { if (!cancelled) setSvg(text); })
      .catch(() => { if (!cancelled) setSvg(''); });
    return () => { cancelled = true; };
  }, []);
  return svg;
}

/** Realtidsklocka: sekunder kvar av INSPEKTION.timeSeconds. När den når 0: ändar rundan. */
function useCountdown(startedAtMs: number, running: boolean, onTimeout: (elapsed: number) => void) {
  const [left, setLeft] = useState<number>(INSPEKTION.timeSeconds);
  const fired = useRef(false);
  useEffect(() => {
    if (!running) return;
    fired.current = false;
    const id = window.setInterval(() => {
      const elapsed = (Date.now() - startedAtMs) / 1000;
      const remaining = INSPEKTION.timeSeconds - elapsed;
      if (remaining <= 0 && !fired.current) {
        fired.current = true;
        setLeft(0);
        onTimeout(INSPEKTION.timeSeconds);
        window.clearInterval(id);
      } else {
        setLeft(Math.max(0, remaining));
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [startedAtMs, running, onTimeout]);
  return left;
}

export function InspektionScreen({ onClose }: Props) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const insp = sim.inspektion;
  const svgText = useInspektionSvg();

  const round = useMemo(() => (insp ? inspektionRound(insp.seed) : null), [insp?.seed]);
  const showFacit = !!insp?.result;

  const endRound = (elapsed: number) => {
    dispatch({ type: 'INSPEKTION_END', seconds: elapsed });
  };

  const left = useCountdown(insp?.startedAtMs ?? Date.now(), !showFacit, endRound);

  // Visa bara de lager som hör till rundan. SVG-strängen muteras inte — vi styr via CSS.
  const activeFelIds = useMemo(() => (round ? round.fel.map((p) => p.id) : []), [round]);
  const hiddenRattLagers = useMemo(() => {
    if (!round) return [];
    return round.fel
      .filter((p) => p.ratt_lager)
      .map((p) => p.ratt_lager!) as string[];
  }, [round]);

  if (!insp || !round) return null;

  const lang: 'sv' | 'en' = 'sv';
  const vb = INSPEKTION_MANIFEST.viewBox;

  // Facitet efter rundan läser direkt ur inspektion.result (sattes av INSPEKTION_END).
  const result = insp.result;

  const onSvgClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (showFacit || !round) return;
    const rect = e.currentTarget.getBoundingClientRect();
    // Konvertera klick till SVG-koordinater.
    const sx = ((e.clientX - rect.left) / rect.width) * vb[2];
    const sy = ((e.clientY - rect.top) / rect.height) * vb[3];
    dispatch({ type: 'INSPEKTION_CLICK', x: sx, y: sy });
  };

  // Overlay-markörerna (ringar) för klickade poster och facitet.
  type OverlayPost = typeof round.fel[number] | typeof round.lures[number];
  type OverlayKind = 'hit' | 'missed' | 'lure-left' | 'lure-clicked';
  const overlays: Array<{ p: OverlayPost; kind: OverlayKind }> = showFacit
    ? (() => {
        const items: Array<{ p: OverlayPost; kind: OverlayKind }> = [];
        const hitSet = new Set(insp.hits);
        const lureSet = new Set(insp.lures);
        for (const p of round.fel) items.push({ p, kind: hitSet.has(p.id) ? 'hit' : 'missed' });
        for (const p of round.lures) items.push({ p, kind: lureSet.has(p.id) ? 'lure-clicked' : 'lure-left' });
        return items;
      })()
    : (() => {
        const items: Array<{ p: OverlayPost; kind: OverlayKind }> = [];
        const hitSet = new Set(insp.hits);
        const lureSet = new Set(insp.lures);
        for (const p of round.fel) if (hitSet.has(p.id)) items.push({ p, kind: 'hit' });
        for (const p of round.lures) if (lureSet.has(p.id)) items.push({ p, kind: 'lure-clicked' });
        return items;
      })();

  return (
    // ORDER 381D (Anders 2026-12-10, provspelet i riktig Chrome) — `nx-screen` krävs för att
    // `.nx-screen.nxs-over` ska fira (position:fixed, z-index:150). Utan det renderas
    // komponenten som ett vanligt block och morgonpanelerna (DayActionBar, MedalShelf, Åsa)
    // syntes i stället för inspektionsköket. Före fixet gav DOM-probe inspektion-screen:true
    // men skärmbilden visade morgonen. Tysta fixet: lägg till `nx-screen`.
    <div
      className="nx nx-screen nxs-over nx-safe-area"
      role="dialog"
      aria-modal="true"
      aria-label={t.heading}
      data-testid="inspektion-screen"
      style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, minHeight: '100%' }}
    >
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16 }}>
        <div>
          <div className="nx-label nx-accent-text">{t.heading}</div>
          <h1 className="nx-heading">{t.subheading}</h1>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div data-testid="inspektion-clock" className="nx-mid" data-low={left <= 10}>
            {Math.ceil(left)} s
          </div>
          <div data-testid="inspektion-progress" className="nx-small nx-muted">
            {t.progress(insp.hits.length, round.fel.length)}
          </div>
        </div>
      </header>

      <div
        data-testid="inspektion-svg-wrap"
        onClick={onSvgClick}
        style={{
          position: 'relative',
          border: '2px solid #4a4036',
          borderRadius: 8,
          cursor: showFacit ? 'default' : 'crosshair',
          aspectRatio: `${vb[2]} / ${vb[3]}`,
          overflow: 'hidden',
          background: '#d8cfbf'
        }}
      >
        {svgText ? (
          <div
            data-testid="inspektion-svg"
            style={{ width: '100%', height: '100%' }}
            // Säker: SVG:n ligger i vårt repo under public/, samma härkomst som sidan.
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{
              __html: svgText.replace(
                '<svg ',
                `<svg style="width:100%;height:100%;display:block" ${activeFelIds.length > 0 ? '' : ''}`
              )
            }}
          />
        ) : (
          <div style={{ padding: 32 }} className="nx-small nx-muted">{t.loading}</div>
        )}

        {/* Styr lager-synlighet via inline CSS: tänd aktiva fel-lager och släck motpart. */}
        <style>{`
          [data-testid="inspektion-svg"] svg #${INSPEKTION_MANIFEST.lager.grund},
          [data-testid="inspektion-svg"] svg [id^="lock-"] { display: block; }
          [data-testid="inspektion-svg"] svg [id^="fel-"] { display: none; }
          [data-testid="inspektion-svg"] svg [id^="ratt-"] { display: block; }
          ${activeFelIds.map((id) => `
            [data-testid="inspektion-svg"] svg #fel-${id} { display: block; }
          `).join('\n')}
          ${hiddenRattLagers.map((id) => `
            [data-testid="inspektion-svg"] svg #${id} { display: none; }
          `).join('\n')}
        `}</style>

        {/* Markörerna över SVG:n: ring per klickad post, gröna hits, röda lures, streckade för missade i facitet. */}
        <svg
          data-testid="inspektion-overlays"
          viewBox={`0 0 ${vb[2]} ${vb[3]}`}
          preserveAspectRatio="none"
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'
          }}
        >
          {overlays.map(({ p, kind }) => {
            const color =
              kind === 'hit' ? '#4a7a3a' :
              kind === 'missed' ? '#c9a24a' :
              kind === 'lure-clicked' ? '#8a3a3a' : '#777';
            const dashed = kind === 'missed' || kind === 'lure-left';
            return (
              <g key={`${p.id}-${kind}`} data-testid={`inspektion-mark-${p.id}`} data-kind={kind}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={p.r}
                  fill="none"
                  stroke={color}
                  strokeWidth={4}
                  strokeDasharray={dashed ? '12 8' : undefined}
                />
                {kind === 'lure-clicked' && (
                  <text x={p.x} y={p.y + 8} textAnchor="middle" fill={color} fontSize={32} fontWeight="700">−</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {showFacit && result && (
        <div data-testid="inspektion-facit" className="nx" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 className="nx-mid">{result.passed ? t.passed : t.failed}</h2>
          <p className="nx-body">{t.summary(insp.hits.length, round.fel.length, result.score, result.maxScore)}</p>
          <ul style={{ listStyle: 'none', padding: 0, maxHeight: 220, overflow: 'auto' }}>
            {round.fel.map((p) => {
              const found = insp.hits.includes(p.id);
              return (
                <li key={p.id} data-testid={`inspektion-row-${p.id}`} style={{ padding: 6, borderBottom: '1px solid rgba(255,255,255,.08)' }}>
                  <strong style={{ color: found ? '#4a7a3a' : '#c9a24a' }}>
                    {found ? '✓' : '○'} {p.sv}
                  </strong>
                  {' '}
                  <span className="nx-small nx-accent-text">[{allvarsText(p.allvar, lang)}]</span>
                  <div className="nx-small">{p.forklaring_sv}</div>
                </li>
              );
            })}
            {insp.lures.length > 0 && (
              <li style={{ padding: 6, color: '#8a3a3a' }}>
                <strong>{t.luresClicked(insp.lures.length)}</strong>
              </li>
            )}
          </ul>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <NxButton testId="inspektion-close" onClick={() => { dispatch({ type: 'INSPEKTION_CLOSE' }); onClose(); }} autoFocus>{t.close}</NxButton>
          </div>
        </div>
      )}

      {!showFacit && (
        <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p className="nx-small nx-muted">{t.hint}</p>
          <NxButton kind="quiet" testId="inspektion-stop" onClick={() => {
            const elapsed = Math.min(INSPEKTION.timeSeconds, (Date.now() - insp.startedAtMs) / 1000);
            endRound(elapsed);
          }}>{t.stop}</NxButton>
        </footer>
      )}
    </div>
  );
}
