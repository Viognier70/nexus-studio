// ORDER 389F.13 (Anders 2026-12-16) — radarn under kvällen.
// En liten rund panel med vagnen i mitten och prickar som rör sig in från
// gatorna. Färg per gästgrupp (student/middle/high), riktning (fylld = mot
// spelaren, ihålig = mot konkurrent). Räckvidden är en kvarts gångväg
// (TENSION.radarHorizonMin). Inga exakta antal, bara rörelse och riktning,
// och en grov rad som "Många på väg hitåt" eller "Flödet går mot …".
//
// Walker-id är samma som figurens id i scenen (§F.10) — radarn hämtar
// prickarna ur villageLive.radarDots.

import { useSyncExternalStore } from 'react';
import { subscribeVillageLive, villageLive, type RadarDot } from '../../scene/village/villageLive';
import { useSimState } from '../../simulation/SimulationProvider';
import { TENSION, WEEK } from '../../../sim/balance';
import { playerTruckPlacement } from '../../content/villagePlaces';
import { playerTruckSpotOf } from '../../../sim/districts';

const SIZE = 180; // px
const PAD = 12;

const GROUP_COLOR: Record<RadarDot['groupId'], string> = {
  student: '#6fb8ff',
  middle: '#ffd48e',
  high: '#d9a6ff',
  other: '#cccccc'
};

export function RadarPanel() {
  const sim = useSimState();
  const live = useSyncExternalStore(subscribeVillageLive, villageLive, villageLive);
  // Visa radarn under servicen (lunch/dinner) och bara för foodtruck.
  const inService = sim.day.period === 'lunch' || sim.day.period === 'dinner';
  if (!inService) return null;
  if (sim.economy.businessClass !== 'foodtruck') return null;

  const dots = live.radarDots ?? [];
  const truckSpot = playerTruckSpotOf(sim);
  const truckAt = playerTruckPlacement(truckSpot);
  // Räckvidd i meter — använd TENSION.radarHorizonMin i spelminuter × gångfart 60 m/min.
  const horizonM = TENSION.radarHorizonMin * 60;
  void WEEK;

  // Grov sammanfattning: hur många mot spelaren vs mot konkurrenter.
  const towardPlayer = dots.filter((d) => d.towardPlayer).length;
  const towardRival = dots.length - towardPlayer;
  const flowLine = towardPlayer > towardRival * 1.5
    ? 'Många på väg hitåt'
    : towardRival > towardPlayer * 1.5
      ? 'Flödet går bort'
      : 'Blandad rörelse';

  // Transformera världs-koord till radarns lokala (truck i mitten).
  function toLocal(d: RadarDot): { px: number; py: number } {
    const dx = d.x - truckAt.x;
    const dz = d.z - truckAt.z;
    const r = Math.min(1, Math.hypot(dx, dz) / horizonM);
    const angle = Math.atan2(dx, dz);
    const R = (SIZE / 2) - PAD;
    return { px: SIZE / 2 + Math.sin(angle) * r * R, py: SIZE / 2 - Math.cos(angle) * r * R };
  }

  return (
    <div
      className="nx nx-radar-panel"
      data-testid="radar-panel"
      data-dots={dots.length}
      style={{
        position: 'fixed',
        top: '240px',
        right: '24px',
        width: SIZE,
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        zIndex: 60,
        background: '#f5ead5',
        color: '#2a1c13',
        borderRadius: 14,
        border: '2px solid #d7a24c',
        fontFamily: "'Figtree', system-ui, sans-serif",
        pointerEvents: 'none'
      }}
    >
      <span style={{ fontWeight: 800, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8a6224' }}>
        Byns flöde
      </span>
      <svg width={SIZE - 24} height={SIZE - 24} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ alignSelf: 'center' }}>
        {/* Bakgrundscirkel med dimringar */}
        <circle cx={SIZE / 2} cy={SIZE / 2} r={(SIZE / 2) - PAD} fill="#2a1c13" opacity={0.35} />
        <circle cx={SIZE / 2} cy={SIZE / 2} r={((SIZE / 2) - PAD) * 0.66} fill="none" stroke="#b98a3c" strokeWidth={0.6} opacity={0.4} />
        <circle cx={SIZE / 2} cy={SIZE / 2} r={((SIZE / 2) - PAD) * 0.33} fill="none" stroke="#b98a3c" strokeWidth={0.6} opacity={0.4} />
        {/* Vagnen i mitten */}
        <circle cx={SIZE / 2} cy={SIZE / 2} r={4} fill="#efc75e" stroke="#2a1c13" strokeWidth={1.5} />
        {/* Prickarna */}
        {dots.map((d) => {
          const { px, py } = toLocal(d);
          return (
            <circle
              key={d.walkerKey}
              cx={px}
              cy={py}
              r={3.5}
              fill={d.towardPlayer ? GROUP_COLOR[d.groupId] : 'transparent'}
              stroke={GROUP_COLOR[d.groupId]}
              strokeWidth={1.3}
              opacity={0.9}
              data-testid={`radar-dot-${d.walkerKey}`}
              data-toward={d.towardPlayer}
              data-group={d.groupId}
            />
          );
        })}
      </svg>
      <span style={{ fontSize: 12, fontWeight: 700, textAlign: 'center' }}>{flowLine}</span>
      {/* Teckenförklaring */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#4a3a2c' }}>
        <span style={{ color: GROUP_COLOR.student }}>Student</span>
        <span style={{ color: GROUP_COLOR.middle }}>Medel</span>
        <span style={{ color: GROUP_COLOR.high }}>Hög</span>
      </div>
    </div>
  );
}
