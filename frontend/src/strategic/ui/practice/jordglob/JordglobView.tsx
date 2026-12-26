// ORDER 409 Del 4 (Anders 2026-12-22, iter 5) — Jordgloben i 3D.
//
// Three.js-sfär, ländernas konturer projiceras på sfärens yta. Datan kommer
// från `public/assets/jordglob/globdata.json` (Natural Earth 1:110m, CC0 +
// OIV vinländer, se LICENSES_JORDGLOB.md). D21 del 3 v3 har 78 vinländer
// inklusive Sverige/Norge/Finland och tre små-landspunkter (Malta,
// Mauritius, Luxemburg).
//
// Design (D21 del 3) använder d3-geo ortografisk projektion i 2D-SVG;
// här återskapar vi samma vy i riktig 3D med en sfärmesh. Spelaren drar
// för att rotera. Småländer är sfärmarkörer. Färger följer D21 LEVERANSNOT.

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { PracticeResult } from '../../../content/practice/types';
import { subcategoryStatus } from '../../../content/practice/portfolioEvidence';
import './jordglob.css';

const OCEAN_COLOR = '#1f3a4a';
const LAND_NO_WINE = '#3e5868';
const STATUS_FILL: Record<string, string> = {
  ny: '#ead9b4',
  ovad: '#e0b45c',
  svag: '#d4715a',
  saker: '#7ea86c',
  last: '#9e998e'
};
const LIT_COLOR = '#f0cd82';

interface Country {
  id: string;
  n: [string, string]; // [sv, en]
  w: 0 | 1;
  st: string;
  g: GeoJsonGeom;
}
interface Point {
  id: string;
  n: [string, string];
  p: [number, number];
  st: string;
}
interface GlobeData {
  points: Point[];
  nWine: number;
  world: Country[];
}
type GeoJsonGeom =
  | { type: 'Polygon'; coordinates: number[][][] }
  | { type: 'MultiPolygon'; coordinates: number[][][][] };

export interface JordglobViewProps {
  lang: 'sv' | 'en';
  /** Resultat per vinregion-id. Mappar landstatus på globen. Om tom
   * visas 'ny' för alla vinländer. */
  practiceResults?: PracticeResult[];
  /** Spelaren klickade ett land. */
  onPick?: (countryId: string, countryName: string) => void;
  onClose: () => void;
}

export function JordglobView({ lang, practiceResults, onPick, onClose }: JordglobViewProps) {
  const [data, setData] = useState<GlobeData | null>(null);
  const [litId, setLitId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/assets/jordglob/globdata.json')
      .then((r) => r.json() as Promise<GlobeData>)
      .then((d) => { if (!cancelled) setData(d); })
      .catch((e) => console.error('Globdata load failed', e));
    return () => { cancelled = true; };
  }, []);

  const statusById = useMemo(() => {
    const m = new Map<string, string>();
    if (!practiceResults) return m;
    // Convention: practiceResult.subcategoryId == country id prefixed "wine.<id>"
    // isn't bound yet; use result.st in data as fallback.
    for (const r of practiceResults) {
      const match = r.subcategoryId.match(/^wine\.([A-Z]{3})/);
      if (match) m.set(match[1], subcategoryStatus(r));
    }
    return m;
  }, [practiceResults]);

  if (!data) {
    return (
      <div className="nx nx-screen nx-safe-area nx-jordglob" role="dialog" aria-modal="true" data-testid="jordglob">
        <p>{lang === 'sv' ? 'Laddar jordgloben…' : 'Loading the globe…'}</p>
      </div>
    );
  }

  const lit = litId ? data.world.find((c) => c.id === litId) ?? null : null;

  return (
    <div
      className="nx nx-screen nx-safe-area nx-jordglob"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'sv' ? 'Jordgloben' : 'The globe'}
      data-testid="jordglob"
    >
      <header className="nx-jordglob-head">
        <div className="nx-practice-kick">
          {lang === 'sv' ? 'Stensöta · jordgloben' : 'Stensöta · the globe'}
        </div>
        <h1 className="nx-practice-title">
          {lang === 'sv' ? 'Vinvärlden' : 'The wine world'}
        </h1>
        <p className="nx-practice-lead">
          {lang === 'sv'
            ? `Alla ${data.nWine} vinländer enligt OIV, även Oceanien och Norden. Dra för att snurra, klicka ett land för att se namnet.`
            : `All ${data.nWine} wine countries per OIV, including Oceania and the Nordics. Drag to spin, click a country to see its name.`}
        </p>
      </header>

      <div className="nx-jordglob-stage">
        <Canvas
          camera={{ position: [0, 0, 3.6], fov: 35 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 2]}
          data-testid="jordglob-canvas"
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[2, 2, 4]} intensity={0.45} />
          <Suspense fallback={null}>
            <GlobeMesh
              data={data}
              statusById={statusById}
              litId={litId}
              onPick={(id, name) => {
                setLitId(id);
                if (onPick) onPick(id, name);
              }}
              lang={lang}
            />
          </Suspense>
          <OrbitControls
            enablePan={false}
            enableZoom
            zoomSpeed={0.6}
            minDistance={2.2}
            maxDistance={6}
            rotateSpeed={0.5}
            autoRotate={false}
          />
        </Canvas>

        <aside className="nx-jordglob-panel">
          <Legend lang={lang} />
          {lit && (
            <div className="nx-jordglob-lit" data-testid="jordglob-lit">
              <span className="nx-practice-exam-cap">
                {lang === 'sv' ? 'Valt land' : 'Selected'}
              </span>
              <h2 className="nx-practice-exam-title">{lit.n[lang === 'sv' ? 0 : 1]}</h2>
              <p>
                {lit.w
                  ? lang === 'sv'
                    ? 'Vinland. Status: ' + statusLabel(statusById.get(lit.id) || 'ny', lang)
                    : 'Wine country. Status: ' + statusLabel(statusById.get(lit.id) || 'ny', lang)
                  : lang === 'sv'
                  ? 'Inget vinland.'
                  : 'Not a wine country.'}
              </p>
            </div>
          )}
        </aside>
      </div>

      <div className="nx-practice-foot">
        <button type="button" onClick={onClose} data-testid="jordglob-close">
          {lang === 'sv' ? 'Stäng' : 'Close'}
        </button>
      </div>
    </div>
  );
}

function Legend({ lang }: { lang: 'sv' | 'en' }) {
  const items: Array<[string, string, string]> = [
    ['ny', STATUS_FILL.ny, lang === 'sv' ? 'Ej prövad' : 'Not tried'],
    ['ovad', STATUS_FILL.ovad, lang === 'sv' ? 'Övad' : 'Practised'],
    ['saker', STATUS_FILL.saker, lang === 'sv' ? 'Säker' : 'Confident'],
    ['svag', STATUS_FILL.svag, lang === 'sv' ? 'Svag' : 'Weak'],
    ['land', LAND_NO_WINE, lang === 'sv' ? 'Inget vinland' : 'Not a wine country']
  ];
  return (
    <ul className="nx-jordglob-legend" data-testid="jordglob-legend">
      {items.map(([k, color, label]) => (
        <li key={k}>
          <span className="nx-jordglob-swatch" style={{ background: color }} />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}

function statusLabel(s: string, lang: 'sv' | 'en'): string {
  const map = {
    ny: { sv: 'ej prövad', en: 'not tried' },
    ovad: { sv: 'övad', en: 'practised' },
    saker: { sv: 'säker', en: 'confident' },
    svag: { sv: 'svag', en: 'weak' }
  } as const;
  return (map as Record<string, { sv: string; en: string }>)[s]?.[lang] ?? s;
}

interface GlobeMeshProps {
  data: GlobeData;
  statusById: Map<string, string>;
  litId: string | null;
  onPick: (countryId: string, countryName: string) => void;
  lang: 'sv' | 'en';
}

function GlobeMesh({ data, statusById, litId, onPick, lang }: GlobeMeshProps) {
  const R = 1;
  const linesGeom = useMemo(() => buildLineSegments(data, statusById, litId, R + 0.002), [data, statusById, litId]);
  const litLinesGeom = useMemo(() => buildLitLines(data, litId, R + 0.004), [data, litId]);

  return (
    <group>
      {/* Sfär: havet */}
      <mesh>
        <sphereGeometry args={[R, 64, 64]} />
        <meshStandardMaterial color={OCEAN_COLOR} roughness={0.9} />
      </mesh>

      {/* Vinländerna som konturer */}
      <lineSegments geometry={linesGeom}>
        <lineBasicMaterial vertexColors transparent opacity={0.95} linewidth={1} />
      </lineSegments>

      {/* Markerat land */}
      {litLinesGeom && (
        <lineSegments geometry={litLinesGeom}>
          <lineBasicMaterial color={LIT_COLOR} linewidth={2} />
        </lineSegments>
      )}

      {/* Klickbara mesh-ytor per vinland (osynlig, bara för raycasting) */}
      <group>
        {data.world
          .filter((c) => c.w)
          .map((c) => (
            <CountryPicker
              key={c.id}
              country={c}
              radius={R + 0.001}
              onClick={() => onPick(c.id, c.n[lang === 'sv' ? 0 : 1])}
            />
          ))}
      </group>

      {/* Små vinländer: markör-sfärer */}
      <group>
        {data.points.map((pt) => (
          <PointMarker
            key={pt.id}
            point={pt}
            radius={R + 0.012}
            onClick={() => onPick(pt.id, pt.n[lang === 'sv' ? 0 : 1])}
            lit={litId === pt.id}
          />
        ))}
      </group>
    </group>
  );
}

function CountryPicker({
  country,
  radius,
  onClick
}: {
  country: Country;
  radius: number;
  onClick: () => void;
}) {
  // Centroid-sfär med liten radie för klick-raycast. Att triangulera hela
  // landspolygonen på sfärens yta är komplex nog att skjutas till en senare
  // iteration; centroid räcker för att välja ett land på klick.
  const centroid = useMemo(() => geomCentroid(country.g), [country.g]);
  const pos = lonLatToVec3(centroid[0], centroid[1], radius);
  return (
    <mesh position={pos} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <sphereGeometry args={[0.025, 8, 8]} />
      <meshBasicMaterial color={LAND_NO_WINE} transparent opacity={0.0} />
    </mesh>
  );
}

function PointMarker({
  point,
  radius,
  onClick,
  lit
}: {
  point: Point;
  radius: number;
  onClick: () => void;
  lit: boolean;
}) {
  const pos = lonLatToVec3(point.p[0], point.p[1], radius);
  const color = lit ? LIT_COLOR : STATUS_FILL[point.st] || STATUS_FILL.ny;
  return (
    <mesh position={pos} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <sphereGeometry args={[0.018, 12, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

/** Projicera (lon, lat) till en punkt på sfärens yta. */
function lonLatToVec3(lon: number, lat: number, r: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

/** Centroid av ett (Multi)Polygon: medelvärde av alla yttre-ring-punkter. */
function geomCentroid(g: GeoJsonGeom): [number, number] {
  let sx = 0, sy = 0, n = 0;
  const polys: number[][][] = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((p) => p[0]);
  for (const ring of polys) {
    for (const [lon, lat] of ring) {
      sx += lon;
      sy += lat;
      n++;
    }
  }
  if (n === 0) return [0, 0];
  return [sx / n, sy / n];
}

/** Bygg alla ländernas konturer till ett LineSegments-geometri med färger
 * per land-status. Returnerar BufferGeometry med `position` + `color`. */
function buildLineSegments(
  data: GlobeData,
  statusById: Map<string, string>,
  litId: string | null,
  r: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const litCol = new THREE.Color(LIT_COLOR);
  const noWineCol = new THREE.Color(LAND_NO_WINE);
  const statusCols: Record<string, THREE.Color> = {
    ny: new THREE.Color(STATUS_FILL.ny),
    ovad: new THREE.Color(STATUS_FILL.ovad),
    svag: new THREE.Color(STATUS_FILL.svag),
    saker: new THREE.Color(STATUS_FILL.saker)
  };

  for (const c of data.world) {
    let col: THREE.Color;
    if (litId === c.id) {
      col = litCol;
    } else if (!c.w) {
      col = noWineCol;
    } else {
      const s = statusById.get(c.id) || c.st || 'ny';
      col = statusCols[s] || statusCols.ny;
    }
    const rings = geomRings(c.g);
    for (const ring of rings) {
      for (let i = 0; i < ring.length - 1; i++) {
        const a = lonLatToVec3(ring[i][0], ring[i][1], r);
        const b = lonLatToVec3(ring[i + 1][0], ring[i + 1][1], r);
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        colors.push(col.r, col.g, col.b, col.r, col.g, col.b);
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geom;
}

function buildLitLines(
  data: GlobeData,
  litId: string | null,
  r: number
): THREE.BufferGeometry | null {
  if (!litId) return null;
  const country = data.world.find((c) => c.id === litId);
  if (!country) return null;
  const positions: number[] = [];
  const rings = geomRings(country.g);
  for (const ring of rings) {
    for (let i = 0; i < ring.length - 1; i++) {
      const a = lonLatToVec3(ring[i][0], ring[i][1], r);
      const b = lonLatToVec3(ring[i + 1][0], ring[i + 1][1], r);
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geom;
}

/** Extrahera alla yttre ringar ur GeoJSON-geometri. */
function geomRings(g: GeoJsonGeom): number[][][] {
  if (g.type === 'Polygon') return g.coordinates;
  return g.coordinates.flat();
}
