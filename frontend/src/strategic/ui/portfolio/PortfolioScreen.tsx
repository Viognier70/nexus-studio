// ORDER 350F2 (Anders 2026-12-03) — portföljen som vy: tre spalter E / T / P, evidensrader
// räknade ur state, mognadsnivån överst. Minimal implementation; design-finish följdorder.

import { portfolioEvidence, maturityLevel, portfolioValuation } from '../../portfolio/portfolio';
import { useSimState } from '../../simulation/SimulationProvider';
import { useLanguage } from '../../../content/language';

const AXIS_LABEL = { episteme: 'Episteme', techne: 'Techne', phronesis: 'Phronesis' } as const;

const MATURITY_LABEL = {
  novis: { sv: 'Novis', en: 'Novice' },
  praktiker: { sv: 'Praktiker', en: 'Practitioner' },
  reflekterande: { sv: 'Reflekterande praktiker', en: 'Reflective practitioner' },
  professionell: { sv: 'Professionell', en: 'Professional' },
  expert: { sv: 'Expert', en: 'Expert' }
} as const;

const MATURITY_WHY = {
  novis: { sv: 'Du har precis börjat.', en: 'You have just begun.' },
  praktiker: { sv: 'Evidens i minst två kunskapsformer.', en: 'Evidence in at least two forms of knowledge.' },
  reflekterande: { sv: 'Samma förmåga visad i minst två verksamheter eller lokaler.', en: 'The same ability shown in at least two businesses or venues.' },
  professionell: { sv: 'Goda beslut under press (nöjda gäster + rena kvällar).', en: 'Good decisions under pressure (happy departures + clean services).' },
  expert: { sv: 'Omdöme där målen står emot varandra, upprepat.', en: 'Judgement where goals stand opposed, repeatedly.' }
} as const;

export function PortfolioScreen({ onDone }: { onDone: () => void }) {
  const sim = useSimState();
  const lang = useLanguage();
  const evidence = portfolioEvidence(sim);
  const level = maturityLevel(sim);
  const valuation = portfolioValuation(sim);
  const perAxis = (axis: 'episteme' | 'techne' | 'phronesis') => evidence.filter((e) => e.axis === axis);

  return (
    <div className="nx nx-screen nx-portfolio-screen" role="dialog" aria-modal="true" data-testid="screen-portfolio">
      <header className="nx-portfolio-head">
        <h1 className="nx-heading">{lang === 'sv' ? 'Portföljen' : 'Portfolio'}</h1>
        <div className="nx-label">{MATURITY_LABEL[level][lang]}</div>
        <p className="nx-small" style={{ marginTop: 4 }}>{MATURITY_WHY[level][lang]}</p>
      </header>

      <div className="nx-portfolio-value" style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,.2)' }}>
        <strong>{lang === 'sv' ? 'Verksamhetens värde' : 'Business value'}: </strong>
        <span>{valuation.valueSek.toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-GB')} kr</span>
        {' · '}
        <strong>{lang === 'sv' ? 'eget kapital' : 'equity'}: </strong>
        <span>{valuation.equitySek.toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-GB')} kr</span>
      </div>

      <div className="nx-portfolio-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 20 }}>
        {(['episteme', 'techne', 'phronesis'] as const).map((axis) => (
          <section key={axis}>
            <h2 className="nx-portfolio-axis">{AXIS_LABEL[axis]}</h2>
            <ul className="nx-portfolio-list">
              {perAxis(axis).length === 0 && <li className="nx-small" style={{ opacity: 0.6 }}>{lang === 'sv' ? '(inga evidens än)' : '(no evidence yet)'}</li>}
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
        <button type="button" className="nx-button" onClick={onDone}>
          {lang === 'sv' ? 'Stäng' : 'Close'}
        </button>
      </footer>
    </div>
  );
}
