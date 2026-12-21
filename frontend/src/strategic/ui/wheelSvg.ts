// ORDER 386 forts. (Anders 2026-12-14, D15 §C4) — lyckohjulets SVG direkt
// ur Designs prototyp. Kopierat från D15 - Resan uppat.dc.html (wheelSvg).

export const CZ: Array<[string, string]> = [
  ['grill', 'M4 11h16a8 8 0 0 1-16 0ZM8 21l2-4M16 21l-2-4M9 7c0-1 1-1 1-2M14 7c0-1 1-1 1-2'],
  ['balkan', 'M4 20 20 4M6 14l4 4M10 10l4 4M14 6l4 4'],
  ['nordafrika', 'M5 17h14L12 6ZM4 20h16M12 6V4'],
  ['mexiko', 'M3 16a9 9 0 0 1 18 0ZM7 13c1-2 3-2 4 0M12 12c1-2 3-2 4 0'],
  ['brasilien', 'M12 2v20M8 6h8v3H8zM8 11h8v3H8zM8 16h8v3H8z'],
  ['thai', 'M3 11h18a9 9 0 0 1-18 0ZM15 4c2 0 3 2 2 4'],
  ['smorrebrod', 'M3 15h18v3H3zM5 15c1-3 4-4 6-2 2-3 6-2 7 2'],
  ['pinchos', 'M5 14h14v4H5zM12 4v14M9 10h6'],
  ['libanon', 'M4 14a8 8 0 0 0 16 0ZM8 10a2 2 0 1 0 .1 0M14 9a2 2 0 1 0 .1 0'],
  ['indisk', 'M4 19 12 5l8 14ZM8 15h8'],
  ['vietnam', 'M4 12h16a8 8 0 0 1-16 0ZM14 3l-3 9M18 4l-5 8'],
  ['japan', 'M5 10h14v6H5zM5 13h14M9 10v6'],
  ['korea', 'M5 9h14l-2 11H7ZM7 5h10v4H7z'],
  ['grekland', 'M4 20C10 14 14 10 20 4M8 15c-2-1-2-4 0-5M13 10c-2-1-2-4 0-5'],
  ['turkiet', 'M8 4h8c0 4-2 6-1 9s1 6-3 7c-4-1-3-4-3-7s-1-5-1-9ZM6 21h12'],
  ['etiopien', 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9 10h.1M14 9h.1M12 14h.1M8 15h.1M16 14h.1'],
  ['peru', 'M12 3c3 0 5 4 5 9s-2 9-5 9-5-4-5-9 2-9 5-9ZM9 9h6M8 13h8M9 17h6'],
  ['karibien', 'M12 21V10M12 10C9 6 5 6 3 8M12 10c3-4 7-4 9-2M12 10c-1-4-4-6-6-6'],
  ['italien', 'M4 5l16 3-10 13ZM9 9h.1M13 11h.1M10 14h.1'],
  ['bbq', 'M4 9h12v9H4zM16 12h4M8 5c0 2 2 2 2 4M12 5c0 2 2 2 2 4'],
  ['dumplings', 'M3 15c2-6 16-6 18 0ZM6 13l1-2M10 12v-2M14 12v-2M18 13l-1-2'],
  ['georgien', 'M2 13c4-6 16-6 20 0-4 6-16 6-20 0ZM12 13a3 3 0 1 0 .1 0'],
  // ORDER 401 Del 3: finskt och samiskt delat (beslut 2026-12-18 16:14).
  ['finskt', 'M4 20 12 4l8 16ZM12 4v16'],
  ['samiskt', 'M12 4l3 6 6 2-6 2-3 6-3-6-6-2 6-2z']
];

export const CZCOL = ['#9e3b2c', '#c58a2e', '#4f6b45', '#2f4b6e', '#7a4e2a', '#6f5a74'];
// ORDER 402 Del 3 (Anders 2026-12-19) — samiskt playable.
export const PLAYABLE = ['grill', 'mexiko', 'libanon', 'italien', 'samiskt'];

// ORDER 403 Del 3 (Anders 2026-12-20) — flagg-mappning per CZ-nyckel.
// D18 bild 11-13 vill ha flaggan ytterst i varje fält på hjulet.
const CZ_FLAG: Record<string, string> = {
  grill: 'se', balkan: 'region-balkan', nordafrika: 'region-nordafrika',
  mexiko: 'mx', brasilien: 'br', thai: 'th', smorrebrod: 'dk',
  pinchos: 'basque', libanon: 'lb', indisk: 'in', vietnam: 'vn',
  japan: 'jp', korea: 'kr', grekland: 'gr', turkiet: 'tr',
  etiopien: 'et', peru: 'pe', karibien: 'region-karibien',
  italien: 'it', bbq: 'us', dumplings: 'cn', georgien: 'ge',
  finskt: 'fi', samiskt: 'sapmi'
};

/** Hjulet, 23 fält, 900 × 900. Det valda fältet står överst under pilen och förstoras. */
export function wheelSvgString(sel: number, nameShort: (id: string) => string): string {
  const N = CZ.length, C = 450, R = 400, step = 360 / N, rot = -sel * step, INK = '#4a4036';
  const pt = (a: number, r: number): [number, number] => [
    C + r * Math.sin(a * Math.PI / 180),
    C - r * Math.cos(a * Math.PI / 180)
  ];
  const wedge = (i: number, rr: number, extra?: string): string => {
    const a0 = rot + (i - 0.5) * step;
    const a1 = rot + (i + 0.5) * step;
    const [x0, y0] = pt(a0, rr);
    const [x1, y1] = pt(a1, rr);
    const [cx, cy] = [C, C];
    const id = CZ[i][0];
    const play = PLAYABLE.includes(id);
    const col = play ? CZCOL[i % 6] : '#b8ab94';
    const am = rot + i * step;
    const [ix, iy] = pt(am, rr * 0.82);
    const [tx, ty] = pt(am, rr * 0.55);
    // ORDER 403 Del 3 (Anders 2026-12-20) — flaggan ytterst i varje fält
    // enligt D18 bild 11-13. Flagga som cirkel-mask vid rr*0.92 (strax innan
    // fältets ytterkant). Faller tillbaka på icon om flagga saknas.
    const flagKey = CZ_FLAG[id];
    const flagR = rr / R * 22; // Skala flaggan efter hjulets storlek
    const [fx, fy] = pt(am, rr * 0.92);
    const nm = nameShort(id);
    const iconScale = (rr / R * 1.3).toFixed(2); // Mindre ikon för att ge plats åt flaggan
    return (
      `<g ${extra || ''}><path d="M${cx},${cy} L${x0.toFixed(1)},${y0.toFixed(1)} A${rr},${rr} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${col}" stroke="#fbf4e6" stroke-width="3"/>` +
      // Flagga ytterst
      (flagKey ? `<defs><clipPath id="fc${i}"><circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="${flagR.toFixed(1)}"/></clipPath></defs>` +
        `<image href="/assets/flags/${flagKey}.svg" x="${(fx - flagR).toFixed(1)}" y="${(fy - flagR).toFixed(1)}" width="${(flagR * 2).toFixed(1)}" height="${(flagR * 2).toFixed(1)}" clip-path="url(#fc${i})" preserveAspectRatio="xMidYMid slice"/>` +
        `<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="${flagR.toFixed(1)}" fill="none" stroke="#fbf4e6" stroke-width="1.5"/>` : '') +
      `<g transform="translate(${ix.toFixed(1)} ${iy.toFixed(1)}) rotate(${am.toFixed(1)}) scale(${iconScale}) translate(-12 -12)"><path d="${CZ[i][1]}" fill="none" stroke="#fbf4e6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${(((am % 360) + 360) % 360 > 180 ? am + 90 : am - 90).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})" font-family="Figtree, Arial" font-size="${(rr / R * 21).toFixed(1)}" font-weight="800" fill="#fbf4e6" text-anchor="middle" dominant-baseline="middle">${nm}</text></g>`
    );
  };
  let w = '';
  for (let i = 0; i < N; i++) if (i !== sel) w += wedge(i, R);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000" flood-opacity=".5"/></filter></defs>
<circle cx="${C}" cy="${C}" r="${R + 22}" fill="#6b4a32" stroke="${INK}" stroke-width="4"/>${[...Array(N)].map((_, i) => {
    const [x, y] = pt(rot + (i + 0.5) * step, R + 11);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#f0cd82"/>`;
  }).join('')}
${w}<g filter="url(#sh)">${wedge(sel, R * 1.1)}</g>
<circle cx="${C}" cy="${C}" r="62" fill="#2c1e15" stroke="#f0cd82" stroke-width="6"/><circle cx="${C}" cy="${C}" r="18" fill="#f0cd82"/>
<path d="M${C - 30},12 L${C + 30},12 L${C},70 Z" fill="#f0cd82" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;
}
