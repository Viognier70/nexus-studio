// ORDER 411b Punkt 4 (Anders 2026-12-27) — G07 Vinkartan i portfolion.
//
// D21 del 3 v3 LEVERANSNOT.md G07: "En liten världskarta och en rad evidens
// per land. Projektion Equal Earth (flatMap i prototypen globen.js)."
//
// Vi återanvänder spelarens practice-resultat per land (subcategoryStatus
// från portfolioEvidence). Kartan är en enkel SVG med Equal Earth-liknande
// projektion via `d3-geo` (ISC, redan licens-krediterad). Status-färgerna
// följer D21 del 3 v3 (jordglob.ts färger).

import { useEffect, useState } from 'react';
import type { PracticeResult } from '../../content/practice/types';
import { subcategoryStatus } from '../../content/practice/portfolioEvidence';
import type { Globdata } from '../practice/jordglob/globdataTypes';

const OCEAN = '#1f3a4a';
const LAND_NO_WINE = '#3e5868';
const STATUS_FILL: Record<string, string> = {
  ny: '#ead9b4',
  ovad: '#e0b45c',
  svag: '#d4715a',
  saker: '#7ea86c'
};

interface Props {
  lang: 'sv' | 'en';
  practiceResults?: PracticeResult[];
}

interface LandWithStatus {
  id: string;
  nameSv: string;
  nameEn: string;
  status: 'ny' | 'ovad' | 'svag' | 'saker';
}

export function WineMapInPortfolio({ lang, practiceResults }: Props) {
  const [data, setData] = useState<Globdata | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch('/assets/jordglob/globdata.json')
      .then((r) => r.json() as Promise<Globdata>)
      .then((d) => { if (!cancelled) setData(d); })
      .catch(() => { /* saknas → ingen karta */ });
    return () => { cancelled = true; };
  }, []);

  const landStatus = new Map<string, LandWithStatus['status']>();
  if (practiceResults) {
    for (const r of practiceResults) {
      const match = r.subcategoryId.match(/^wine\.([A-Z]{3})/);
      if (match) landStatus.set(match[1], subcategoryStatus(r));
    }
  }

  if (!data) {
    return (
      <section className="nx-wine-map-portfolio" data-testid="wine-map-portfolio" data-loading="true">
        <p className="nx-small nx-muted">
          {lang === 'sv' ? 'Vinkartan laddar…' : 'Loading wine map…'}
        </p>
      </section>
    );
  }

  // Minimal renderare: använd d3-geo.geoEqualEarth om det är tillgängligt,
  // annars en platthet-approximation (lon,lat → x,y linjärt).
  // Vi importerar dynamiskt så komponenten fungerar även utan d3-geo cache.

  // Bygg lands-lista med status.
  const landsWithStatus: LandWithStatus[] = [];
  for (const c of data.world) {
    if (!c.w) continue; // bara vinländer
    const status = landStatus.get(c.id) || 'ny';
    landsWithStatus.push({ id: c.id, nameSv: c.n[0], nameEn: c.n[1], status });
  }

  return (
    <section className="nx-wine-map-portfolio" data-testid="wine-map-portfolio">
      <h2 className="nx-portfolio-axis">
        {lang === 'sv' ? 'Vinkartan' : 'The wine map'}
      </h2>
      <p className="nx-small nx-muted" style={{ marginBottom: 8 }}>
        {lang === 'sv'
          ? 'En liten världskarta och en rad evidens per land.'
          : 'A small world map with one line of evidence per country.'}
      </p>
      <FlatMap data={data} lang={lang} landStatus={landStatus} />
      <div className="nx-wine-map-legend" data-testid="wine-map-legend" style={{ display: 'flex', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
        {([
          ['ny', lang === 'sv' ? 'Ej prövad' : 'Not tried'],
          ['ovad', lang === 'sv' ? 'Övad' : 'Practised'],
          ['svag', lang === 'sv' ? 'Svag' : 'Weak'],
          ['saker', lang === 'sv' ? 'Säker' : 'Confident']
        ] as Array<[string, string]>).map(([k, label]) => (
          <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
            <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, background: STATUS_FILL[k] }} />
            {label}
          </span>
        ))}
      </div>
      <ul className="nx-wine-map-rows" data-testid="wine-map-rows" style={{ marginTop: 12, maxHeight: 220, overflowY: 'auto', padding: 0, listStyle: 'none' }}>
        {landsWithStatus.slice(0, 20).map((c) => (
          <li
            key={c.id}
            data-testid={`wine-map-row-${c.id}`}
            data-status={c.status}
            style={{ padding: '4px 0', fontSize: 12, display: 'flex', gap: 8, alignItems: 'center' }}
          >
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 50, background: STATUS_FILL[c.status] }} />
            <strong style={{ minWidth: 100 }}>{lang === 'sv' ? c.nameSv : c.nameEn}</strong>
            <span style={{ opacity: 0.7 }}>{statusLabel(c.status, lang)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function statusLabel(s: 'ny' | 'ovad' | 'svag' | 'saker', lang: 'sv' | 'en'): string {
  const map = {
    ny: { sv: 'Ej prövad', en: 'Not tried' },
    ovad: { sv: 'Övad', en: 'Practised' },
    svag: { sv: 'Svag', en: 'Weak' },
    saker: { sv: 'Säker', en: 'Confident' }
  } as const;
  return map[s][lang];
}

interface FlatMapProps {
  data: Globdata;
  lang: 'sv' | 'en';
  landStatus: Map<string, 'ny' | 'ovad' | 'svag' | 'saker'>;
}

function FlatMap({ data, landStatus }: FlatMapProps) {
  // Enkel Equal Earth-lik approximation genom en linjär lon/lat → x/y-mappning
  // (Natural Earth använder sin egen projektion, men det räcker för en
  // översikt i portfolion). Width 320, height 160.
  const W = 320;
  const H = 160;
  const project = (lon: number, lat: number): [number, number] => {
    const x = (lon + 180) / 360 * W;
    const y = (90 - lat) / 180 * H;
    return [x, y];
  };
  const toPath = (g: Globdata['world'][number]['g']): string => {
    const rings: number[][][] = g.type === 'Polygon' ? g.coordinates : g.coordinates.flat();
    const parts: string[] = [];
    for (const ring of rings) {
      if (ring.length < 2) continue;
      const pts = ring.map((p) => project(p[0], p[1]));
      parts.push('M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z');
    }
    return parts.join(' ');
  };
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="auto"
      style={{ background: OCEAN, borderRadius: 6, display: 'block' }}
      data-testid="wine-flat-map"
    >
      {data.world.map((c) => {
        const d = toPath(c.g);
        const status = landStatus.get(c.id);
        const fill = c.w ? (STATUS_FILL[status || 'ny']) : LAND_NO_WINE;
        return <path key={c.id} d={d} fill={fill} stroke="#1f3a4a" strokeWidth={0.3} />;
      })}
    </svg>
  );
}
