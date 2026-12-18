// ORDER 388 D (Anders 2026-12-18) — Genvägens sida (D14c bild 01 rev 2).
// Visas när spelaren väljer att starta utan medalj, FÖRE hjulet.
// Två kort: Genvägen (dämpad) och Kunskapsvägen (lyft, "Bättre start"),
// med raderna Lånet, Köket, Platserna och Byn ser.
//
// FLAGGAT: Designs leverans
// `documentation/leveranser/nexus-leverans-2026-12-14-d14c-kvallen-och-efterat`
// finns inte i repot (2026-12-18). Layout bygger på D14c:s stil (D14b-ramen
// och mässingfärgen) tills prototypen levereras.

import { FOODTRUCK_LOAN } from '../../sim/balance';

interface Props {
  onGoToExam: () => void;    // "Gå till Måltidens hus" → tillbaka till provet
  onTakeShortcut: () => void; // "Ta genvägen ändå" → hjulet (ett val)
}

const PAPER: React.CSSProperties = {
  background: '#f5ead5', color: '#2a1c13',
  padding: '28px 36px', maxWidth: 'min(960px, 94vw)',
  borderRadius: 12, boxShadow: '0 10px 32px rgba(0,0,0,0.5)',
  display: 'grid', gap: 20
};
const CARD_SHORTCUT: React.CSSProperties = {
  flex: 1, padding: 18, borderRadius: 8, background: '#ede1c8',
  border: '1px dashed #8a7a5f', color: '#5a4a33', opacity: 0.9
};
const CARD_KNOWLEDGE: React.CSSProperties = {
  flex: 1, padding: 18, borderRadius: 8, background: '#2a1c13',
  border: '2px solid #d7a24c', color: '#f5ead5', boxShadow: '0 4px 12px rgba(0,0,0,0.35)'
};

export function GenvagsSida({ onGoToExam, onTakeShortcut }: Props) {
  const knowledgeLoan = FOODTRUCK_LOAN.baseSek;   // 10 000 vid 6/8 + brons
  const shortcutLoan = FOODTRUCK_LOAN.shortcutSek; // 5 000
  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="genvag-overlay"
      style={{
        position: 'fixed', inset: 0, background: 'rgba(28,20,14,0.85)',
        zIndex: 70, display: 'grid', placeItems: 'center', padding: 20
      }}
    >
      <section data-testid="genvag-sida" style={PAPER}>
        <header style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#d7a24c', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 24, color: '#2a1c13' }}>Å</div>
          <div>
            <div className="nx-label" style={{ color: '#9e3b2c' }}>Åsa säger</div>
            <h2 style={{ margin: 0, fontFamily: 'Young Serif, serif' }}>
              Du kan starta med genvägen — eller ta provet först för en bättre start.
            </h2>
          </div>
        </header>

        <div style={{ display: 'flex', gap: 16 }}>
          <div data-testid="genvag-card-shortcut" style={CARD_SHORTCUT}>
            <h3 style={{ margin: '0 0 10px', fontFamily: 'Young Serif, serif' }}>Genvägen</h3>
            <dl style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 4, fontSize: '0.9em', margin: 0 }}>
              <dt>Lånet</dt><dd>{shortcutLoan} kr</dd>
              <dt>Köket</dt><dd>Hjulet avgör</dd>
              <dt>Platserna</dt><dd>Magasinsgatan + Prästgatan</dd>
              <dt>Byn ser</dt><dd>En okänd krögare</dd>
            </dl>
            <button
              type="button"
              data-testid="genvag-take-shortcut"
              onClick={onTakeShortcut}
              style={{ marginTop: 14, padding: '8px 14px', background: '#8a7a5f', color: '#f5ead5', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.9em' }}
            >
              Ta genvägen ändå
            </button>
          </div>

          <div data-testid="genvag-card-knowledge" style={CARD_KNOWLEDGE}>
            <div style={{ fontSize: '0.75em', letterSpacing: '0.1em', color: '#d7a24c', marginBottom: 6 }}>BÄTTRE START</div>
            <h3 style={{ margin: '0 0 10px', fontFamily: 'Young Serif, serif' }}>Kunskapsvägen</h3>
            <dl style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 4, fontSize: '0.9em', margin: 0 }}>
              <dt>Lånet</dt><dd>{knowledgeLoan} kr</dd>
              <dt>Köket</dt><dd>Du väljer själv</dd>
              <dt>Platserna</dt><dd>Torget öppet, Gästgivaregården med silver</dd>
              <dt>Byn ser</dt><dd>En kunnig krögare med rykte</dd>
            </dl>
            <button
              type="button"
              data-testid="genvag-goto-exam"
              onClick={onGoToExam}
              style={{ marginTop: 14, padding: '8px 14px', background: '#d7a24c', color: '#2a1c13', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 700, fontSize: '0.9em' }}
            >
              Gå till Måltidens hus
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
