// ORDER 350F2 (Anders 2026-12-03) — portföljen som vy: tre spalter E / T / P, evidensrader
// räknade ur state, mognadsnivån överst.
// ORDER 350I (Anders 2026-12-04) — texter via strängtabellen + söndagstidningens värderingsrad.
// ORDER 370B.5 (Anders 2026-12-09) — nya evidensrader glider in med "Ny"-brickan. När
// portföljen stängs markeras raderna som sedda så att brickan bara dyker upp en gång per rad.

import { useEffect, useMemo } from 'react';
import type { EvidenceRow } from '../../portfolio/portfolio';
import { portfolioEvidence, maturityLevel, portfolioValuation } from '../../portfolio/portfolio';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion';
import { useLanguage } from '../../../content/language';
import { strings } from '../../../content/strings';
// ORDER 409 Del 3 (Anders 2026-12-26) — evidens från övningsrundor i portföljen.
import { practiceEvidence } from '../../content/practice/portfolioEvidence';
// ORDER 411b Punkt 4 (Anders 2026-12-27) — G07 Vinkartan i portfolion.
import { WineMapInPortfolio } from './WineMapInPortfolio';
import type { PracticeResult } from '../../content/practice/types';

const AXIS_KEYS = ['episteme', 'techne', 'phronesis'] as const;

function keyOf(row: EvidenceRow): string {
  return `${row.axis}:${row.text}`;
}

export function PortfolioScreen({ onDone }: { onDone: () => void }) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  const reduced = usePrefersReducedMotion();
  const t = strings.portfolio;
  const evidence = portfolioEvidence(sim);
  const level = maturityLevel(sim);
  const valuation = portfolioValuation(sim);
  // ORDER 409 Del 3 — översätt övningsrundor till evidensrader (axel per
  // paviljong enligt ORDER 400 kanon). Visas efter de ordinarie raderna.
  const practiceRows = practiceEvidence((sim.practice?.results ?? []) as unknown as Parameters<typeof practiceEvidence>[0]);
  const practiceByAxis: Record<'veta' | 'gora' | 'bedoma', typeof practiceRows> = { veta: [], gora: [], bedoma: [] };
  for (const r of practiceRows) practiceByAxis[r.axis].push(r);
  const axisMap = { episteme: 'veta', techne: 'gora', phronesis: 'bedoma' } as const;
  const perAxis = (axis: 'episteme' | 'techne' | 'phronesis') => evidence.filter((e) => e.axis === axis);
  const fmt = (v: number) => v.toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-GB');
  const axisLabel = { episteme: t.axisEpisteme, techne: t.axisTechne, phronesis: t.axisPhronesis };
  const maturityNames = t.maturity as unknown as Record<string, string>;
  const maturityWhys = t.maturityWhy as unknown as Record<string, string>;
  // ORDER 370B.5 — fryses vid öppning så att brickan inte blinkar när state uppdateras under tiden
  // portföljen är öppen; stängningen kommer markera dessa nycklar (och ev. nya som dykt upp under
  // besöket) som sedda.
  const seenAtOpen = useMemo(() => new Set(sim.portfolioSeenEvidenceKeys ?? []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const isNew = (row: EvidenceRow) => !seenAtOpen.has(keyOf(row));
  const close = () => {
    const keys = evidence.map(keyOf);
    if (keys.length > 0) dispatch({ type: 'MARK_PORTFOLIO_SEEN', keys });
    onDone();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const slideInStyle: React.CSSProperties | undefined = reduced ? undefined : {
    animation: 'nxPortfolioSlideIn 480ms cubic-bezier(0.22, 1, 0.36, 1) both'
  };

  return (
    <div className="nx nx-screen nx-safe-area nx-portfolio-screen" role="dialog" aria-modal="true" data-testid="screen-portfolio">
      <header className="nx-portfolio-head">
        <h1 className="nx-heading">{t.heading}</h1>
        <div className="nx-label" data-testid="portfolio-maturity">{maturityNames[level]}</div>
        <p className="nx-small" style={{ marginTop: 4 }}>{maturityWhys[level]}</p>
      </header>

      <div className="nx-portfolio-value" data-testid="portfolio-value" style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,.2)' }}>
        <strong>{t.value}: </strong>
        <span>{fmt(valuation.valueSek)} kr</span>
        {' · '}
        <strong>{t.equity}: </strong>
        <span>{fmt(valuation.equitySek)} kr</span>
        {' · '}
        <strong>{t.changeSince}: </strong>
        <span>{valuation.changeSek >= 0 ? '+' : ''}{fmt(valuation.changeSek)} kr</span>
      </div>

      {/* ORDER 410 Del 3.2 (Anders 2026-12-26) — krediterna E/T/P i portfolion
          istället för i topplisten. De spenderas inte (B3). */}
      <section className="nxs-credits-panel" data-testid="credits-panel-portfolio">
        <div className="nx-label nx-accent-text">{strings.back.creditsPanelHeading}</div>
        <div className="nxs-credits-axes" data-testid="credits-axes-portfolio">
          <div className="nxs-credits-axis" data-axis="episteme" data-testid="portfolio-credits-axis-episteme">
            <span className="nx-small nx-muted">{strings.back.creditsPanelAxisE}</span>
            <span className="nx-num" data-testid="portfolio-credits-episteme">{sim.knowledgeCredits.episteme}</span>
          </div>
          <div className="nxs-credits-axis" data-axis="techne" data-testid="portfolio-credits-axis-techne">
            <span className="nx-small nx-muted">{strings.back.creditsPanelAxisT}</span>
            <span className="nx-num" data-testid="portfolio-credits-techne">{sim.knowledgeCredits.techne}</span>
          </div>
          <div className="nxs-credits-axis" data-axis="phronesis" data-testid="portfolio-credits-axis-phronesis">
            <span className="nx-small nx-muted">{strings.back.creditsPanelAxisP}</span>
            <span className="nx-num" data-testid="portfolio-credits-phronesis">{sim.knowledgeCredits.phronesis}</span>
          </div>
        </div>
        <p className="nx-small nx-muted nxs-measure">{strings.back.creditsPanelBody}</p>
      </section>

      <div className="nx-portfolio-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 20 }}>
        {AXIS_KEYS.map((axis) => (
          <section key={axis} data-testid={`portfolio-col-${axis}`}>
            <h2 className="nx-portfolio-axis">{axisLabel[axis]}</h2>
            <ul className="nx-portfolio-list">
              {perAxis(axis).length === 0 && <li className="nx-small" style={{ opacity: 0.6 }}>{t.empty}</li>}
              {perAxis(axis).map((e, i) => {
                const fresh = isNew(e);
                return (
                  <li
                    key={i}
                    className="nx-portfolio-row"
                    data-testid={`portfolio-row-${axis}-${i}`}
                    data-new={fresh}
                    style={fresh ? slideInStyle : undefined}
                  >
                    <span>{e.text}</span>
                    {fresh && (
                      <span
                        className="nx-portfolio-new-badge"
                        data-testid={`portfolio-new-${axis}-${i}`}
                        style={{
                          marginLeft: 8,
                          padding: '1px 6px',
                          background: '#c9a24a',
                          color: '#2b2416',
                          fontSize: 10,
                          fontWeight: 800,
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          borderRadius: 3,
                          verticalAlign: 'middle'
                        }}
                      >
                        {t.newBadge}
                      </span>
                    )}
                  </li>
                );
              })}
              {/* ORDER 409 Del 3 (Anders 2026-12-26) — övningsrundor som
                * evidens per axel (Veta/Göra/Bedöma). Separerade från
                * ordinarie evidensraderna med en liten etikett. */}
              {practiceByAxis[axisMap[axis]].length > 0 && (
                <>
                  <li className="nx-label nx-small" style={{ opacity: 0.6, marginTop: 10 }} data-testid={`portfolio-practice-head-${axis}`}>
                    {lang === 'sv' ? 'Övning' : 'Practice'}
                  </li>
                  {practiceByAxis[axisMap[axis]].map((pr) => (
                    <li
                      key={`pr-${pr.subcategoryId}`}
                      className="nx-portfolio-row"
                      data-testid={`portfolio-practice-${axis}-${pr.subcategoryId}`}
                      data-subcategory={pr.subcategoryId}
                    >
                      <span>{lang === 'sv' ? pr.textSv : pr.textEn}</span>
                    </li>
                  ))}
                </>
              )}
            </ul>
          </section>
        ))}
      </div>

      {/* ORDER 411b Punkt 4 (Anders 2026-12-27) — G07 Vinkartan i portfolion. */}
      <div style={{ marginTop: 20 }}>
        <WineMapInPortfolio lang={lang} practiceResults={(sim.practice?.results ?? []) as PracticeResult[]} />
      </div>

      <footer className="nx-portfolio-foot" style={{ marginTop: 24 }}>
        <button type="button" className="nx-button" data-testid="portfolio-close" onClick={close}>
          {t.close}
        </button>
      </footer>
      <style>{`
        @keyframes nxPortfolioSlideIn {
          from { transform: translateY(-6px); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
