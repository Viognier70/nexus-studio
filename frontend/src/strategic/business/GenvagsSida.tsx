// ORDER 388 D (Anders 2026-12-18, D14c rev 2 bild 01) — Genvägens sida.
// Åsa till vänster med intro-replik. Två kort till höger: Genvägen (dämpad)
// och Kunskapsvägen (lyft, "Bättre start"), med raderna Lånet, Köket,
// Platserna, Byn ser. Strängar ur strings.screens.genvag (ORDER 396 Del 4).
//
// Visas när spelaren väljer att starta utan medalj, FÖRE hjulet.
// "Gå till Måltidens hus" → tillbaka till provet. "Ta genvägen ändå" → hjulet.

import { strings } from '../../content/strings';
import { FOODTRUCK, FOODTRUCK_LOAN } from '../../sim/balance';

interface Props {
  onGoToExam: () => void;
  onTakeShortcut: () => void;
}

const BACKDROP: React.CSSProperties = {
  position: 'fixed', inset: 0, background: '#1b1510', zIndex: 70,
  display: 'grid', placeItems: 'center', padding: 20
};
const PAPER: React.CSSProperties = {
  background: '#f5ead5', color: '#2a1c13',
  width: 'min(1200px, 96vw)', maxHeight: '96vh',
  borderRadius: 8, overflow: 'hidden',
  display: 'grid', gridTemplateColumns: '1fr 2fr'
};
const SIDEBAR: React.CSSProperties = {
  background: '#2c1e15', color: '#f5ead5',
  padding: 24, display: 'flex', flexDirection: 'column', gap: 14
};
const CARD_SHORTCUT: React.CSSProperties = {
  flex: 1, padding: 18, borderRadius: 6, background: '#2a1c13', color: '#f5ead5',
  border: '1px solid #4a3a2c', opacity: 0.85,
  display: 'grid', gap: 10
};
const CARD_KNOWLEDGE: React.CSSProperties = {
  flex: 1, padding: 18, borderRadius: 6, background: '#3a2a1f', color: '#f5ead5',
  border: '2px solid #d7a24c',
  boxShadow: '0 4px 14px rgba(215,162,76,0.25)',
  display: 'grid', gap: 10, position: 'relative'
};
const ROW: React.CSSProperties = {
  display: 'grid', gridTemplateColumns: '90px 1fr', gap: 8, fontSize: '0.85em',
  padding: '6px 0', borderBottom: '1px solid rgba(215,162,76,0.15)'
};

export function GenvagsSida({ onGoToExam, onTakeShortcut }: Props) {
  const t = strings.village.genvag;
  const permit = FOODTRUCK.pitchFeeWeeklySek;
  const knowLoanLo = FOODTRUCK_LOAN.baseSek;
  const knowLoanHi = FOODTRUCK_LOAN.baseSek
    + FOODTRUCK_LOAN.maxExtraRights * FOODTRUCK_LOAN.perExtraRightSek
    + FOODTRUCK_LOAN.maxExtraMedals * FOODTRUCK_LOAN.perExtraMedalSek;

  return (
    <div style={BACKDROP} data-testid="genvag-overlay" role="dialog" aria-modal="true" aria-label={t.title}>
      <section style={PAPER} data-testid="genvag-sida">
        <aside style={SIDEBAR}>
          <div style={{ fontSize: '0.75em', letterSpacing: '0.1em', color: '#d7a24c', textTransform: 'uppercase' }}>{t.kicker}</div>
          <h1 style={{ margin: 0, fontFamily: 'Young Serif, serif', fontSize: '1.8em' }}>{t.title}</h1>
          <div style={{ marginTop: 18, display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#d7a24c', color: '#2a1c13', display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 700 }}>Å</div>
            <div>
              <div style={{ fontWeight: 700 }}>{t.asaName}</div>
              <div style={{ fontSize: '0.75em', opacity: 0.8 }}>{t.asaRole}</div>
            </div>
          </div>
          <p style={{ fontSize: '0.88em', lineHeight: 1.5, margin: '10px 0 0' }}>{t.asaLine1}</p>
          <p style={{ fontSize: '0.88em', lineHeight: 1.5, margin: 0 }}>{t.asaLine2}</p>
        </aside>

        <div style={{ padding: 24, display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', gap: 14 }}>
            <article style={CARD_SHORTCUT} data-testid="genvag-card-shortcut">
              <header>
                <h2 style={{ margin: 0, fontFamily: 'Young Serif, serif', fontSize: '1.4em' }}>{t.shortcut}</h2>
                <div style={{ fontSize: '0.75em', opacity: 0.7 }}>{t.shortcutSub}</div>
              </header>
              <div>
                <div style={ROW}><span>{t.rowLoan}</span><span><strong>{t.shortLoan(FOODTRUCK_LOAN.shortcutSek)}</strong><div style={{ fontSize: '0.75em', opacity: 0.7 }}>{t.shortLoanSub}</div></span></div>
                <div style={ROW}><span>{t.rowWheel}</span><span><strong>{t.shortWheel}</strong><div style={{ fontSize: '0.75em', opacity: 0.7 }}>{t.shortWheelSub}</div></span></div>
                <div style={ROW}><span>{t.rowPitch}</span><span><strong>{t.shortPitch}</strong><div style={{ fontSize: '0.75em', opacity: 0.7 }}>{t.shortPitchSub}</div></span></div>
                <div style={{ ...ROW, borderBottom: 'none' }}><span>{t.rowVillage}</span><span><strong>{t.shortVillage}</strong><div style={{ fontSize: '0.75em', opacity: 0.7 }}>{t.shortVillageSub}</div></span></div>
              </div>
              <button type="button" data-testid="genvag-take-shortcut" onClick={onTakeShortcut}
                style={{ marginTop: 8, padding: '10px 14px', background: '#4a3a2c', color: '#f5ead5', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.95em' }}
              >
                {t.btnShort}
              </button>
            </article>

            <article style={CARD_KNOWLEDGE} data-testid="genvag-card-knowledge">
              <div style={{
                position: 'absolute', top: -10, right: 14, background: '#d7a24c', color: '#2a1c13',
                padding: '2px 10px', borderRadius: 3, fontSize: '0.7em', letterSpacing: '0.08em', fontWeight: 700
              }}>{t.betterStart}</div>
              <header>
                <h2 style={{ margin: 0, fontFamily: 'Young Serif, serif', fontSize: '1.4em', color: '#d7a24c' }}>{t.knowledge}</h2>
                <div style={{ fontSize: '0.75em', opacity: 0.8 }}>{t.knowledgeSub}</div>
              </header>
              <div>
                <div style={ROW}><span>{t.rowLoan}</span><span><strong>{t.knowLoan(knowLoanLo, knowLoanHi)}</strong><div style={{ fontSize: '0.75em', opacity: 0.8 }}>{t.knowLoanSub}</div></span></div>
                <div style={ROW}><span>{t.rowWheel}</span><span><strong>{t.knowWheel}</strong><div style={{ fontSize: '0.75em', opacity: 0.8 }}>{t.knowWheelSub}</div></span></div>
                <div style={ROW}><span>{t.rowPitch}</span><span><strong>{t.knowPitch}</strong><div style={{ fontSize: '0.75em', opacity: 0.8 }}>{t.knowPitchSub(permit)}</div></span></div>
                <div style={{ ...ROW, borderBottom: 'none' }}><span>{t.rowVillage}</span><span><strong>{t.knowVillage}</strong><div style={{ fontSize: '0.75em', opacity: 0.8 }}>{t.knowVillageSub}</div></span></div>
              </div>
              <button type="button" data-testid="genvag-goto-exam" onClick={onGoToExam}
                style={{ marginTop: 8, padding: '10px 14px', background: '#d7a24c', color: '#2a1c13', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.95em', fontWeight: 700 }}
              >
                {t.btnKnow}
              </button>
            </article>
          </div>
          <p style={{ fontSize: '0.78em', fontStyle: 'italic', opacity: 0.75, margin: 0 }}>{t.note}</p>
        </div>
      </section>
    </div>
  );
}
