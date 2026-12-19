// ORDER 401 Del 4 (Anders 2026-12-18 16:14, godkänt) — Paviljongerna i
// Måltidens hus enligt D18 bild 14. STUB tills Del 4 UI landar.

interface Props { onClose: () => void }

export function D18Paviljongerna({ onClose }: Props) {
  return (
    <div className="nx" role="dialog" aria-modal="true" data-testid="d18-paviljongerna-stub" style={{ position: 'fixed', inset: 0, background: '#2c1e15', color: '#f5ead5', display: 'grid', placeItems: 'center', zIndex: 2100 }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Young Serif, Georgia, serif' }}>Paviljongerna (D18 bild 14)</h2>
        <p>Stub — alla fem platser byggs i uppföljande commit.</p>
        <button onClick={onClose} style={{ padding: '10px 22px', background: '#efc75e', color: '#2a1c13', border: 0, borderRadius: 999, cursor: 'pointer' }}>Stäng</button>
      </div>
    </div>
  );
}
