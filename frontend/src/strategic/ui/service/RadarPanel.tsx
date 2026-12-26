// ORDER 389F.13 (Anders 2026-12-16) — radarn under kvällen.
// En liten rund panel med vagnen i mitten och prickar som rör sig in från
// gatorna. Färg per gästgrupp (student/middle/high), riktning (fylld = mot
// spelaren, ihålig = mot konkurrent). Räckvidden är en kvarts gångväg
// (TENSION.radarHorizonMin). Inga exakta antal, bara rörelse och riktning,
// och en grov rad som "Många på väg hitåt" eller "Flödet går mot …".
//
// Walker-id är samma som figurens id i scenen (§F.10) — radarn hämtar
// prickarna ur villageLive.radarDots.

import { useRef, useSyncExternalStore } from 'react';
import { subscribeVillageLive, villageLive, type RadarDot } from '../../scene/village/villageLive';
import { useSimState } from '../../simulation/SimulationProvider';
import { TENSION, WEEK } from '../../../sim/balance';
import { playerTruckPlacement } from '../../content/villagePlaces';
import { playerTruckSpotOf } from '../../../sim/districts';

// ORDER 391 Del 4 (D17b) — en walker som gick från player till rival (towardPlayer
// flippade true→false) markeras som "byte". Flasken syns i 2 sekunder på radarn.
const SWITCH_FLASH_MS = 2000;

// ORDER 389G.3 — radarn ska rymmas även i 1024×600. Med TensionRow (h~220) och
// TensionMovesCard (h~250) ovan behöver radarn under 130 px här. Vi använder
// en kompaktare variant (140 svg) som också fungerar större i 1280×720.
const SIZE = 150; // px
const PAD = 10;

// ORDER 389G.2 (Anders 2026-12-16) — kontrast minst 3:1 mot ljus botten
// (#f5ead5). Medel var tidigare #ffd48e (~2:1) — bytt mot mörkt varmt brunt.
// Student mörkblå, Hög mörk lila; alla mätta med WCAG-contrast.
const GROUP_COLOR: Record<RadarDot['groupId'], string> = {
  student: '#1f5aa8',  // mörkblå, kontrast ~5:1 mot #f5ead5
  middle: '#8a4f0a',   // mörk ockra/brun, kontrast ~5:1
  high: '#5b2a7a',     // mörk lila, kontrast ~7:1
  // ORDER 404 (Anders 2026-12-20, D19) — turist + bybo egna färger.
  tourist: '#1f7a63',  // djup teal (kepsen/solhatten), kontrast ~4:1
  resident: '#6b6560', // mellangrå (kassen), kontrast ~4:1
  other: '#4a3a2c'
};

export function RadarPanel() {
  const sim = useSimState();
  const live = useSyncExternalStore(subscribeVillageLive, villageLive, villageLive);
  // ORDER 399 Del 4 L — useRef måste köras varje render (Rules of Hooks),
  // före alla early returns. Innan fixen crashade RadarPanel vid service-start
  // ("Rendered more hooks than during the previous render") eftersom morgonens
  // early-return hoppade över useRef men lunch/dinner kom åt dem.
  const prevRef = useRef<Map<string, boolean>>(new Map());
  const switchRef = useRef<Map<string, number>>(new Map());
  // Visa radarn under servicen (lunch/dinner) och bara för foodtruck.
  const inService = sim.day.period === 'lunch' || sim.day.period === 'dinner';
  if (!inService) return null;
  if (sim.economy.businessClass !== 'foodtruck') return null;

  const dots = live.radarDots ?? [];
  const now = Date.now();
  const nextPrev = new Map<string, boolean>();
  for (const d of dots) {
    const was = prevRef.current.get(d.walkerKey);
    if (was === true && d.towardPlayer === false) switchRef.current.set(d.walkerKey, now);
    nextPrev.set(d.walkerKey, d.towardPlayer);
  }
  prevRef.current = nextPrev;
  // Rensa flashes som gått ut.
  for (const [k, t] of switchRef.current) if (now - t > SWITCH_FLASH_MS) switchRef.current.delete(k);
  const switchedThisTick = new Set(switchRef.current.keys());

  const truckSpot = playerTruckSpotOf(sim);
  const truckAt = playerTruckPlacement(truckSpot);
  // ORDER 389G.1 — räckvidd i meter; samma formel som VillageLife använder
  // för filtreringen (TENSION.radarHorizonMin × WALK_M_PER_GAME_MIN = 12).
  const horizonM = TENSION.radarHorizonMin * 12;
  void WEEK;

  // ORDER 389G.3 — när TensionMovesCard är aktiv (kön > lager och det finns
  // tillräckligt lager för att dragen ska vara relevanta) behöver vi plats
  // under TensionRow för valen. Radarn krymper då till en kompakt variant.
  // Villkor för kompakt: samma som TensionMovesCard (short > 0 && !soldOut).
  const left = sim.day.truckInventory?.lots?.reduce((a, l) => a + l.portions, 0) ?? 0;
  const soldOut = Boolean(sim.day.truckSoldOutAt) || left <= 0;
  const queueLen = sim.guests.filter((g) => g.state === 'waiting').length;
  const compact = !soldOut && queueLen > left;
  const svgSize = compact ? 100 : SIZE;
  const containerWidth = compact ? 120 : SIZE;

  // Grov sammanfattning: hur många mot spelaren vs mot konkurrenter.
  const towardPlayer = dots.filter((d) => d.towardPlayer).length;
  const towardRival = dots.length - towardPlayer;
  // ORDER 389G.1 — "Lugnt på gatorna" när ingen är inom räckvidden.
  const flowLine = dots.length === 0
    ? 'Lugnt på gatorna'
    : towardPlayer > towardRival * 1.5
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
        // ORDER 389G.3 — bottom-anchored så radarn alltid rymmas i 1024×600
        // (TensionRow uppe, TensionMovesCard mitt, radarn vid botten).
        position: 'fixed',
        bottom: '20px',
        right: '24px',
        width: containerWidth,
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        zIndex: 60,
        background: '#f5ead5',
        color: '#2a1c13',
        borderRadius: 12,
        border: '2px solid #d7a24c',
        fontFamily: "'Figtree', system-ui, sans-serif",
        pointerEvents: 'none'
      }}
    >
      <span style={{ fontWeight: 800, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8a6224' }}>
        Byns flöde
      </span>
      <svg width={svgSize - 24} height={svgSize - 24} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ alignSelf: 'center' }}>
        {/* Bakgrundscirkel med dimringar */}
        <circle cx={SIZE / 2} cy={SIZE / 2} r={(SIZE / 2) - PAD} fill="#2a1c13" opacity={0.35} />
        <circle cx={SIZE / 2} cy={SIZE / 2} r={((SIZE / 2) - PAD) * 0.66} fill="none" stroke="#b98a3c" strokeWidth={0.6} opacity={0.4} />
        <circle cx={SIZE / 2} cy={SIZE / 2} r={((SIZE / 2) - PAD) * 0.33} fill="none" stroke="#b98a3c" strokeWidth={0.6} opacity={0.4} />
        {/* Vagnen i mitten */}
        <circle cx={SIZE / 2} cy={SIZE / 2} r={4} fill="#efc75e" stroke="#2a1c13" strokeWidth={1.5} />
        {/* Prickarna — minst 6 px diameter per §G.1 (r=3 → 6 px). */}
        {dots.map((d) => {
          const { px, py } = toLocal(d);
          const flashed = switchedThisTick.has(d.walkerKey);
          return (
            <g key={d.walkerKey}>
              {flashed && (
                <circle
                  cx={px} cy={py} r={9}
                  fill="none"
                  stroke="#e38b7b"
                  strokeWidth={1.6}
                  opacity={0.9}
                  data-testid={`radar-switch-${d.walkerKey}`}
                >
                  <animate attributeName="r" from="4" to="11" dur="1s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.9" to="0" dur="1s" repeatCount="indefinite" />
                </circle>
              )}
              <circle
                cx={px}
                cy={py}
                r={3.5}
                fill={d.towardPlayer ? GROUP_COLOR[d.groupId] : 'transparent'}
                stroke={GROUP_COLOR[d.groupId]}
                strokeWidth={1.6}
                opacity={1}
                data-testid={`radar-dot-${d.walkerKey}`}
                data-toward={d.towardPlayer}
                data-group={d.groupId}
                data-switched={flashed || undefined}
              />
            </g>
          );
        })}
      </svg>
      <span style={{ fontSize: compact ? 10 : 12, fontWeight: 700, textAlign: 'center' }}>{flowLine}</span>
      {/* Teckenförklaring — ORDER 408 Del 6 punkt 2 (Anders 2026-12-26): tydliga
       * mellanrum + färgprick framför varje ord så det inte läses som
       * "StudentMedelHögTuristBybo". flex-wrap: wrap bryter till rad 2 när
       * panelens bredd krymper. Göms i kompakt variant. */}
      {!compact && (
        <div
          data-testid="radar-legend"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', justifyContent: 'center', fontSize: 10, color: '#4a3a2c' }}
        >
          {([
            ['student', 'Student'],
            ['middle', 'Medel'],
            ['high', 'Hög'],
            ['tourist', 'Turist'],
            ['resident', 'Bybo']
          ] as const).map(([key, label]) => (
            <span key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: GROUP_COLOR[key], display: 'inline-block' }} />
              <span style={{ color: GROUP_COLOR[key] }}>{label}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
