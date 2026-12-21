// Generera små SVG-kartbilder per kandidat-OSM-id. Visar byggnaden i rött
// + närliggande byggnader + vägar i grått, så Anders kan känna igen läget
// och bekräfta mappningen.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order404-osm-id-proposal');
mkdirSync(OUT, { recursive: true });

const data = JSON.parse(readFileSync(resolve(HERE, '../src/strategic/data/grythyttan-world.json'), 'utf8'));

// Kandidater för campus-paviljongen (nära Måltidens hus Kvarnvägen-sidan)
// och torgets hus (nära torget-centrum).
const CANDIDATES = [
  // Campus-paviljongen: låg paviljong, 3 vinklade flyglar, nära Måltidens hus
  { id: 'w611766157', note: 'Nära Måltidens hus', group: 'campus' },
  { id: 'w611766156', note: 'Nära Måltidens hus', group: 'campus' },
  { id: 'w611766155', note: 'Nära Måltidens hus', group: 'campus' },
  { id: 'vw-qvarn',   note: 'Grythytte Qvarn, nära Måltidens hus', group: 'campus' },
  // Torget husen
  { id: 'w869907962', note: 'Långhuset Guldkringlan+Cornelis+Antikvariat', group: 'torget' },
  { id: 'w869907963', note: 'Mitt på torget, 10×38 m', group: 'torget' },
  { id: 'w869907965', note: 'Nordöst om torget', group: 'torget' },
  { id: 'w869907977', note: 'Söder om torget', group: 'torget' },
  { id: 'w869907976', note: 'Öster om torget', group: 'torget' },
  { id: 'w193810973', note: 'Öster om torget', group: 'torget' },
  { id: 'w193810935', note: 'Öster om torget', group: 'torget' }
];

function center(poly) {
  const xs = poly.map(p => p[0]), zs = poly.map(p => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
}

function sizeOf(poly) {
  const xs = poly.map(p => p[0]), zs = poly.map(p => p[1]);
  return [Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)];
}

function renderThumb(highlightId) {
  const b = data.buildings.find(x => x.id === highlightId);
  if (!b) return null;
  const [cx, cz] = center(b.poly);
  const R = 120; // visa 120 m radius runt byggnaden
  const nearby = data.buildings.filter(x => {
    const [bx, bz] = center(x.poly);
    return Math.hypot(bx - cx, bz - cz) < R;
  });
  // Vägar nära (OSM road/line features)
  const roads = (data.roads || []).filter(r => {
    if (!r.poly) return false;
    const hit = r.poly.some(([x, z]) => Math.hypot(x - cx, z - cz) < R * 1.1);
    return hit;
  });
  const W = 240, H = 240;
  const toSvg = ([x, z]) => `${((x - cx) / R / 2 + 0.5) * W},${((z - cz) / R / 2 + 0.5) * H}`;
  let body = '';
  // Roads som grå linjer
  for (const r of roads) {
    if (r.poly.length < 2) continue;
    const pts = r.poly.map(toSvg).join(' ');
    body += `<polyline points="${pts}" fill="none" stroke="#b0a897" stroke-width="2" opacity="0.6"/>`;
  }
  // Grannhus som ljust beige
  for (const nb of nearby) {
    if (nb.id === highlightId) continue;
    if (nb.poly.length < 3) continue;
    const pts = nb.poly.map(toSvg).join(' ');
    body += `<polygon points="${pts}" fill="#d9ccb3" stroke="#a89b7f" stroke-width="0.6"/>`;
  }
  // Högljusad byggnad röd
  const pts = b.poly.map(toSvg).join(' ');
  body += `<polygon points="${pts}" fill="#b23b2a" stroke="#7a2318" stroke-width="1.4"/>`;
  // Nordpil
  body += `<g transform="translate(${W - 24}, 20)"><text fill="#5a5146" font-family="system-ui" font-size="12">N</text><line x1="4" y1="20" x2="4" y2="4" stroke="#5a5146" stroke-width="1.5" marker-end="url(#arrow)"/></g>`;
  // Måttstock 50 m
  body += `<g transform="translate(16, ${H - 20})"><line x1="0" y1="0" x2="${50 / (R * 2) * W}" y2="0" stroke="#5a5146" stroke-width="2"/><text y="-4" fill="#5a5146" font-family="system-ui" font-size="10">50 m</text></g>`;
  const [sw, sh] = sizeOf(b.poly);
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><polygon points="0,0 8,4 0,8" fill="#5a5146"/></marker></defs><rect width="${W}" height="${H}" fill="#f1ece0"/>${body}</svg>`,
    center: [cx, cz],
    size: [sw.toFixed(1), sh.toFixed(1)]
  };
}

for (const c of CANDIDATES) {
  const r = renderThumb(c.id);
  if (!r) { console.log(`  ✗ ${c.id} inte hittad`); continue; }
  writeFileSync(resolve(OUT, `${c.id}.svg`), r.svg);
  c.center = r.center;
  c.size = r.size;
  console.log(`  ✓ ${c.id}.svg center=${r.center[0].toFixed(1)},${r.center[1].toFixed(1)} ${r.size[0]}×${r.size[1]}m`);
}

writeFileSync(resolve(OUT, 'candidates.json'), JSON.stringify(CANDIDATES, null, 2));
console.log(`\n→ ${resolve(OUT, 'candidates.json')}`);
