// ORDER 386 (Anders 2026-12-14, D15 §C7) — Kunskapsformerna och sidan
// "Om spelets kunskapsgrund".
//
// Tre kort: Veta, Göra och Bedöma (A6) med ikon, mening om spelaren och
// exempel ur spelet. Sidan Om kunskapsgrunden är ett lugnt dokument med
// fyra avsnitt: Tre sätt att kunna, Det dubbla greppet, Hur spelet använder
// modellen och Referenser.
//
// Två komponenter:
//   KnowledgeFormsPanel — de tre korten
//   KnowledgeAboutPage   — hela sidan Om kunskapsgrunden

import { strings } from '../../content/strings';

interface FormsProps {
  onOpenAbout: () => void;
  onClose: () => void;
}

function Eye() {
  return <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>;
}
function Hands() {
  return <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M8 4v8l-2 4v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2l-2-4V4"/><path d="M12 4v12"/></svg>;
}
function Scale() {
  return <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 3v18M4 7h16M8 7l-3 7h6l-3-7m8 0-3 7h6l-3-7"/></svg>;
}

export function KnowledgeFormsPanel({ onOpenAbout, onClose }: FormsProps) {
  const t = strings.d15.forms;
  const k = strings.knowledge.axesShort as { episteme: string; techne: string; phronesis: string };
  const g = strings.knowledge.axes as { episteme: string; techne: string; phronesis: string };
  return (
    <div className="nx nx-forms-backdrop" role="dialog" aria-modal="true" aria-label={t.title} data-testid="knowledge-forms">
      <div className="nx nx-forms-panel">
        <header className="nx-forms-head">
          <div className="nx-label nx-accent-text">{t.title}</div>
          <button type="button" className="nx-btn" data-testid="forms-close" onClick={onClose}>{strings.d15.rail.close}</button>
        </header>

        <div className="nx-forms-grid">
          <article className="nx-form-card" data-form="veta">
            <div className="nx-form-icon"><Eye /></div>
            <h2>{k.episteme ?? 'Veta'}</h2>
            <p className="nx-small nx-muted nx-form-greek">{g.episteme}</p>
            <p className="nx-body">{t.vetaLine}</p>
            <p className="nx-small nx-form-example">{t.vetaEx}</p>
          </article>

          <article className="nx-form-card" data-form="gora">
            <div className="nx-form-icon"><Hands /></div>
            <h2>{k.techne ?? 'Göra'}</h2>
            <p className="nx-small nx-muted nx-form-greek">{g.techne}</p>
            <p className="nx-body">{t.goraLine}</p>
            <p className="nx-small nx-form-example">{t.goraEx}</p>
          </article>

          <article className="nx-form-card" data-form="bedoma">
            <div className="nx-form-icon"><Scale /></div>
            <h2>{k.phronesis ?? 'Bedöma'}</h2>
            <p className="nx-small nx-muted nx-form-greek">{g.phronesis}</p>
            <p className="nx-body">{t.bedomaLine}</p>
            <p className="nx-small nx-form-example">{t.bedomaEx}</p>
          </article>
        </div>

        <footer className="nx-forms-foot">
          <button type="button" className="nx-btn nx-btn-quiet" data-testid="forms-open-about" onClick={onOpenAbout}>
            {t.more} →
          </button>
        </footer>
      </div>
    </div>
  );
}

export function KnowledgeAboutPage({ onClose }: { onClose: () => void }) {
  const a = strings.d15.about;
  return (
    <div className="nx nx-about-backdrop" role="dialog" aria-modal="true" aria-label={a.title} data-testid="knowledge-about">
      <div className="nx nx-about-panel">
        <header className="nx-about-head">
          <button type="button" className="nx-btn nx-btn-quiet" data-testid="about-back" onClick={onClose}>← {a.back}</button>
          <span className="nx-small nx-muted">{a.draft}</span>
        </header>
        <h1 className="nx-heading">{a.title}</h1>

        <nav className="nx-about-toc">
          <a href="#about-h1">{a.h1}</a>
          <a href="#about-h2">{a.h2}</a>
          <a href="#about-h3">{a.h3}</a>
          <a href="#about-h4">{a.h4}</a>
        </nav>

        <section id="about-h1">
          <h2>{a.h1}</h2>
          <p className="nx-body">{a.p1}</p>
        </section>

        <section id="about-h2">
          <h2>{a.h2}</h2>
          <p className="nx-body">{a.p2}</p>
        </section>

        <section id="about-h3">
          <h2>{a.h3}</h2>
          <p className="nx-body">{a.p3}</p>
        </section>

        <section id="about-h4">
          <h2>{a.h4}</h2>
          <ul className="nx-about-refs">
            <li className="nx-body">{a.r1}</li>
            <li className="nx-body">{a.r2}</li>
            <li className="nx-body">{a.r3}</li>
            <li className="nx-body">{a.r4}</li>
          </ul>
          <p className="nx-small nx-muted nx-about-orcid">{a.r5}</p>
        </section>
      </div>
    </div>
  );
}
