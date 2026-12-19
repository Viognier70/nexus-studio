// ORDER 401 Del 2 (Anders 2026-12-18 16:14, godkänt) — Hyttebanken med fem
// flikar enligt D18 bild 06-10. STUB tills Del 2 UI landar.

interface Props { onClose: () => void }

export function D18Hyttebanken({ onClose }: Props) {
  // Stub-placeholder. Full UI implementeras i nästa commit.
  return (
    <div className="nx" role="dialog" aria-modal="true" data-testid="d18-hyttebanken-stub" style={{ position: 'fixed', inset: 0, background: '#2c1e15', color: '#f5ead5', display: 'grid', placeItems: 'center', zIndex: 2100 }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Young Serif, Georgia, serif' }}>Hyttebanken (D18)</h2>
        <p>Stub — fem flikar byggs i uppföljande commit.</p>
        <button onClick={onClose} style={{ padding: '10px 22px', background: '#efc75e', color: '#2a1c13', border: 0, borderRadius: 999, cursor: 'pointer' }}>Stäng</button>
      </div>
    </div>
  );
}
