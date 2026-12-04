// ORDER 350F2 (Anders 2026-12-03) — portföljen som vy: tre spalter E / T / P, evidensrader
// räknade ur state, mognadsnivån överst.
// ORDER 350I (Anders 2026-12-04) — texter via strängtabellen + söndagstidningens värderingsrad.

import { portfolioEvidence, maturityLevel, portfolioValuation } from '../../portfolio/portfolio';
import { useSimState } from '../../simulation/SimulationProvider';
import { useLanguage } from '../../../content/language';
import { strings } from '../../../content/strings';

const AXIS_KEYS = ['episteme', 'techne', 'phronesis'] as const;

export function PortfolioScreen({ onDone }: { onDone: () => void }) {
  const sim = useSimState();
  const lang = useLanguage();
  const t = strings.portfolio;
  const evidence = portfolioEvidence(sim);
  const level = maturityLevel(sim);
  const valuation = portfolioValuation(sim);
  const perAxis = (axis: 'episteme' | 'techne' | 'phronesis') => evidence.filter((e) => e.axis === axis);
  const fmt = (v: number) => v.toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-GB');
  const axisLabel = { episteme: t.axisEpisteme, techne: t.axisTechne, phronesis: t.axisPhronesis };
  const maturityNames = t.maturity as unknown as Record<string, string>;
  const maturityWhys = t.maturityWhy as unknown as Record<string, string>;

  return (
    <div className="nx nx-screen nx-portfolio-screen" role="dialog" aria-modal="true" data-testid="screen-portfolio">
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

      <div className="nx-portfolio-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 20 }}>
        {AXIS_KEYS.map((axis) => (
          <section key={axis} data-testid={`portfolio-col-${axis}`}>
            <h2 className="nx-portfolio-axis">{axisLabel[axis]}</h2>
            <ul className="nx-portfolio-list">
              {perAxis(axis).length === 0 && <li className="nx-small" style={{ opacity: 0.6 }}>{t.empty}</li>}
              {perAxis(axis).map((e, i) => (
                <li key={i} className="nx-portfolio-row">
                  <span>{e.text}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <footer className="nx-portfolio-foot" style={{ marginTop: 24 }}>
        <button type="button" className="nx-button" data-testid="portfolio-close" onClick={onDone}>
          {t.close}
        </button>
      </footer>
    </div>
  );
}
