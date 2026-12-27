// ORDER 386 (Anders 2026-12-14, D15 §C2) — Kartan.
// Använder Designs SVG direkt ur prototypen (mapSvg.ts) som bakgrund,
// med etikett-overlay enligt D15 renderVals.mapLabels.
// Rubriken står en gång (i Designs SVG-brickan längst upp vänster).

import { strings } from '../../content/strings';
import { numberLocale } from '../../content/language';
import { useSimSelector } from '../simulation/SimulationProvider';
import { mapSvgString } from './mapSvg';
import { LADDER } from '../../sim/balance';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface Label {
  x: string;          // % från vänster
  y: string;          // % från topp
  w?: string;         // bredd
  name: string;
  fs?: string;        // font-size i cqh
  bg?: string;        // namn-brickans bg
  fg?: string;        // namn-brickans fg
  tag?: string;       // litet märke över namnet
  tagBg?: string;
  tagFg?: string;
  sub?: string;       // text under namnet
}

export function RoadMapSvg({ open, onClose }: Props) {
  const lang = useSimSelector(() => (document.documentElement.lang || 'sv')) as 'sv' | 'en';
  if (!open) return null;

  const m = strings.d14a.map as unknown as { title: string; truck: string; vinbar: string; close: string; nextStep: string; yours: string; };
  const mk = strings.d15.map as unknown as { title: string; hus: string; star: string; know: string; knowLine: string; shortcut: string; shortcutLine: string; youHere: string; };
  const cardT = strings.d15.card as unknown as { owned: string; next: string; };
  const n = (v: number) => Math.round(v).toLocaleString(numberLocale());

  // ORDER 412 Del 7 (Anders 2026-12-27) — vinbarens pris på kartan ska vara
  // kassan som krävs för köpet (LADDER.requirements.vinbar.cashSek = 30 000),
  // inte det totala steg-priset (`stepPriceSek` = insats + köpelån = 84 180 kr).
  // Medalj-kravet ska vara brons i Stensöta (inte 2 silvermedaljer, som var
  // en hårdkodad text som inte stämde mot ladder-reglerna i balance.ts).
  const vinbarCashReq = LADDER.requirements.vinbar?.cashSek ?? 30000;
  const reqText = (lang === 'sv' ? 'bronsmedalj i Stensöta' : 'a bronze medal in Stensöta') + ' och ' + n(vinbarCashReq) + ' kr';

  const labels: Label[] = [
    // Måltidens hus — "Du är här" när spelaren inte har verksamhet
    { x: '13.4%', y: '83%', name: mk.hus, tag: mk.youHere, tagBg: '#2c1e15', tagFg: '#f0cd82' },
    // Kunskapsvägen — rubrik + underrad
    { x: '29.4%', y: '41%', w: '30cqh', name: mk.know, fs: '2cqh', sub: mk.knowLine },
    // Genvägen — rubrik + underrad, under sjön
    { x: '25%', y: '86%', w: '30cqh', name: mk.shortcut, fs: '2cqh', sub: mk.shortcutLine },
    // Foodtruck — "Din"
    { x: '37.5%', y: '77%', name: m.truck, fs: '2.6cqh', tag: cardT.owned, tagBg: '#efc75e', tagFg: '#2a1c13' },
    // Vinbar — mörk silhuett med "Nästa steg" + krav
    { x: '53.8%', y: '62%', w: '30cqh', name: m.vinbar, fs: '2.6cqh', bg: '#2c1e15', fg: '#cdb898', tag: m.nextStep, tagBg: '#2c1e15', tagFg: '#f0cd82', sub: (lang === 'sv' ? `Kräver ${reqText}` : `Requires ${reqText}`) },
    // Tre "?"
    { x: '67.5%', y: '48%', name: '?', fs: '3.4cqh', bg: 'transparent', fg: '#8a7a64' },
    { x: '82.5%', y: '37%', name: '?', fs: '3.4cqh', bg: 'transparent', fg: '#8a7a64' },
    { x: '78.8%', y: '61%', name: '?', fs: '3.4cqh', bg: 'transparent', fg: '#8a7a64' },
    // Stjärnan
    { x: '92.5%', y: '24%', name: mk.star, fs: '2cqh', bg: 'rgba(245,234,213,.75)', fg: '#8a6224' }
  ];

  const svg = mapSvgString();
  const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  return (
    <div className="nx nx-mapsvg-backdrop nx-safe-area" role="dialog" aria-modal="true" aria-label={mk.title} data-testid="road-map-svg">
      <div className="nx nx-mapsvg-panel">
        <div className="nx-mapsvg-stage">
          <img className="nx-mapsvg-bg" src={dataUrl} alt={mk.title} />
          {labels.map((l, i) => (
            <div
              key={i}
              className="nx-mapsvg-label"
              style={{ left: l.x, top: l.y, width: l.w }}
              data-testid={`map-label-${i}`}
            >
              {l.tag && (
                <span className="nx-mapsvg-tag" style={{ background: l.tagBg, color: l.tagFg }}>{l.tag}</span>
              )}
              <span className="nx-mapsvg-name" style={{ background: l.bg ?? 'rgba(245,234,213,.9)', color: l.fg ?? '#2a1c13', fontSize: l.fs ?? '2.2cqh' }}>{l.name}</span>
              {l.sub && <span className="nx-mapsvg-sub">{l.sub}</span>}
            </div>
          ))}
          <button type="button" className="nx-mapsvg-close" data-testid="map-svg-close" onClick={onClose}>✕ {m.close}</button>
        </div>
      </div>
    </div>
  );
}
