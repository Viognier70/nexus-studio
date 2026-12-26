// ORDER 409 iter 6 (Anders 2026-12-26) — Zoom-vyn för jordgloben, enligt
// D21 del 3 v3 skärmarna G3a–d.
//
// 2D SVG via d3-geo ortografisk projektion, samma projektion som
// prototypens `zoomMap()`. Stegen:
//
//   land    — hela Frankrike, distrikten tänds; brons stannar här.
//   dist    — Bourgogne i fokus, underdistrikten tänds; silver stannar här.
//   sub     — Côte de Nuits i fokus, byarna tänds; guld stannar här.
//   vil     — en by (Gevrey-Chambertin) i fokus.
//
// Zoomens tid per steg: ~1,2 s med easeOutCubic enligt D21 v3. Namnen
// tonas in först när zoomen är klar. Spelare med minskad rörelse får
// omedelbar uppdatering (ingen interpolation).
//
// När D21 del 3 levererar fler länder med distrikt läggs de till i
// `districts.<countryId>` i globdata.json. Just nu finns bara Frankrike
// → Bourgogne → Côte de Nuits → Gevrey-Chambertin (prototypens exempel).

import { geoOrthographic, geoPath, type GeoProjection } from 'd3-geo';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Globdata, GlobdataRegion } from './globdataTypes';

export type ZoomLevel = 'land' | 'dist' | 'sub' | 'vil';

const COLORS = {
  ocean: '#1f3a4a',
  land: '#3e5868',
  landLine: '#2a4352',
  franceFill: '#5c7686',
  franceLine: '#9fb6c2',
  lit: '#f0cd82',
  litLine: '#fff4d6',
  dist: '#efe3cc',
  distLine: '#b9a684',
  sil: 'rgba(239,227,204,.55)',
  silLine: 'rgba(239,227,204,.7)'
};

interface ZoomPreset {
  level: ZoomLevel;
  center: [number, number];
  scale: number;
}

const ZOOM_PRESETS: Record<ZoomLevel, ZoomPreset> = {
  land: { level: 'land', center: [2.4, 46.6], scale: 2.55 },
  dist: { level: 'dist', center: [4.35, 47.15], scale: 10.5 },
  sub: { level: 'sub', center: [4.82, 47.08], scale: 28 },
  vil: { level: 'vil', center: [4.958, 47.19], scale: 210 }
};

export interface JordglobZoomViewProps {
  data: Globdata;
  level: ZoomLevel;
  lang: 'sv' | 'en';
  /** Fokuserad region-nyckel (t.ex. 'bourgogne', 'nuits', 'gevrey'). */
  litKey: string | null;
  /** Spelaren klickade en region. */
  onPick: (key: string, nameSv: string, nameEn: string) => void;
  /** Kallas när zoom-animationen klarat. Namnen tonas in först då. */
  onZoomSettled?: () => void;
  width: number;
  height: number;
  reducedMotion?: boolean;
}

export function JordglobZoomView({
  data,
  level,
  lang,
  litKey,
  onPick,
  onZoomSettled,
  width,
  height,
  reducedMotion
}: JordglobZoomViewProps) {
  const preset = ZOOM_PRESETS[level];
  // Blur-fasen vid zoom (eased 0→1 under 1.2s, fast om reducedMotion).
  const [p, setP] = useState<number>(reducedMotion ? 1 : 0);
  const rafRef = useRef<number | null>(null);
  const firedRef = useRef<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setP(1);
      if (onZoomSettled && !firedRef.current) {
        firedRef.current = true;
        onZoomSettled();
      }
      return;
    }
    firedRef.current = false;
    setP(0);
    const t0 = performance.now();
    const D = 1200;
    const step = (t: number) => {
      const u = Math.min(1, (t - t0) / D);
      const e = 1 - Math.pow(1 - u, 3); // easeOutCubic
      setP(e);
      if (u < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else if (onZoomSettled && !firedRef.current) {
        firedRef.current = true;
        onZoomSettled();
      }
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [level, reducedMotion, onZoomSettled]);

  const projection: GeoProjection = useMemo(() => {
    return geoOrthographic()
      .rotate([-preset.center[0], -preset.center[1]])
      .scale((preset.scale * 1000 * Math.min(width, height)) / 450)
      .translate([width / 2, height / 2])
      .clipAngle(90);
  }, [preset, width, height]);

  const path = useMemo(() => geoPath(projection), [projection]);

  const namesVisible = p >= 0.999;
  const blurStd = (1 - p) * 2.2; // 2.2px start → 0 end

  // Bygg lager
  const worldPaths = useMemo(() => {
    const out: string[] = [];
    for (const c of data.world) {
      if (c.id === 'FRA') continue;
      const s = path(c.g as unknown as GeoJSON.GeometryObject);
      if (s) out.push(s);
    }
    return out;
  }, [data, path]);

  const francePath = useMemo(() => path(data.france as unknown as GeoJSON.GeometryObject) ?? '', [data, path]);

  // Vilka regioner ska visas i det här zoom-läget
  type Entry = [string, GlobdataRegion];
  const entries: Entry[] = useMemo(() => {
    if (level === 'land') return Object.entries(data.districts);
    if (level === 'dist' || level === 'sub') return Object.entries(data.subs);
    return Object.entries(data.villages);
  }, [level, data]);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block', background: COLORS.ocean }}
      data-testid="jordglob-zoom"
      data-level={level}
      data-settled={String(namesVisible)}
    >
      <defs>
        <filter id="jg-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="jg-zb">
          <feGaussianBlur stdDeviation={blurStd} />
        </filter>
      </defs>

      <rect width={width} height={height} fill={COLORS.ocean} />

      <g filter={blurStd > 0.01 ? 'url(#jg-zb)' : undefined}>
        {/* Länderna runt om (inte Frankrike) */}
        {worldPaths.map((d, i) => (
          <path key={`w-${i}`} d={d} fill={COLORS.land} stroke={COLORS.landLine} strokeWidth={1} />
        ))}

        {/* Frankrike-silhuetten */}
        {francePath && (
          <path d={francePath} fill={COLORS.franceFill} stroke={COLORS.franceLine} strokeWidth={1.5} />
        )}

        {/* Dagens nivå — distrikten/subs/villages */}
        {level === 'dist' && renderBourgogneBackdrop(data, path)}
        {entries.map(([key, region]) => {
          const d = path(region.g as unknown as GeoJSON.GeometryObject);
          if (!d) return null;
          const lit = litKey === key;
          return (
            <path
              key={`z-${key}`}
              d={d}
              fill={lit ? COLORS.lit : fillFor(level)}
              stroke={lit ? COLORS.litLine : COLORS.silLine}
              strokeWidth={lit ? 2.5 : 1.2}
              filter={lit ? 'url(#jg-glow)' : undefined}
              style={{ cursor: 'pointer' }}
              onClick={() => onPick(key, region.n[0], region.n[1])}
              data-testid={`jordglob-zoom-region-${key}`}
              data-lit={String(lit)}
            />
          );
        })}

        {/* Namnetiketter, tonas in när zoomen är klar */}
        {namesVisible && entries.map(([key, region]) => {
          const [cx, cy] = projection(region.c) ?? [0, 0];
          const lit = litKey === key;
          const text = lang === 'sv' ? region.n[0] : region.n[1];
          return (
            <text
              key={`t-${key}`}
              x={cx}
              y={cy}
              fontFamily="Figtree,sans-serif"
              fontSize={lit ? 16 : 12}
              fontWeight={lit ? 800 : 700}
              fill={lit ? '#fff4d6' : '#e8dcc4'}
              textAnchor="middle"
              paintOrder="stroke"
              stroke="#1f3a4a"
              strokeWidth={lit ? 4 : 3}
              strokeLinejoin="round"
              pointerEvents="none"
            >
              {text}
            </text>
          );
        })}
      </g>

      {/* "Gränserna är ungefärliga" per D21 v3 */}
      <text
        x={width - 18}
        y={height - 16}
        fontFamily="Figtree,sans-serif"
        fontSize={11}
        fontWeight={700}
        fill="rgba(232,220,196,.75)"
        textAnchor="end"
      >
        {lang === 'sv' ? 'Gränserna är ungefärliga' : 'The boundaries are approximate'}
      </text>
    </svg>
  );
}

function fillFor(level: ZoomLevel): string {
  switch (level) {
    case 'land':
      return 'rgba(239,227,204,.35)';
    case 'dist':
    case 'sub':
      return 'rgba(239,227,204,.5)';
    case 'vil':
      return 'rgba(239,227,204,.45)';
  }
}

function renderBourgogneBackdrop(data: Globdata, path: ReturnType<typeof geoPath>) {
  const b = data.districts.bourgogne;
  if (!b) return null;
  const d = path(b.g as unknown as GeoJSON.GeometryObject);
  if (!d) return null;
  return (
    <path
      d={d}
      fill="rgba(240,205,130,.22)"
      stroke={COLORS.lit}
      strokeWidth={2}
      strokeDasharray="7 5"
    />
  );
}
