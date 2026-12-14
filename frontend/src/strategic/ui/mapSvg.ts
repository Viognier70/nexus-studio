// ORDER 386 forts. (Anders 2026-12-14) — kartans SVG direkt ur Designs prototyp.
// Kopierad från documentation/leveranser/.../prototyp/D15 - Resan uppat.dc.html
// (mapSvg-funktionen). Ska inte ritas om — om Design levererar ny karta
// ersätts den här filen.

export function mapSvgString(): string {
  const INK = '#4a4036';
  const tree = (x: number, y: number, r: number) =>
    `<g><circle cx="${x}" cy="${y}" r="${r}" fill="#5d7a52" stroke="${INK}" stroke-width="2"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="#7a9a68"/></g>`;
  let rs = 11;
  const rnd = () => (rs = (rs * 9301 + 49297) % 233280) / 233280;
  let forest = '';
  ([[300, 520, 90, 14], [640, 300, 110, 16], [1000, 640, 120, 18], [1240, 520, 90, 12], [200, 260, 80, 10]] as Array<[number, number, number, number]>)
    .forEach(([cx, cy, R, n]) => {
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.28, d = rnd() * R;
        forest += tree(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6, 14 + rnd() * 10);
      }
    });
  const mtn = (x: number, y: number, s: number, snow: number) =>
    `<path d="M${x - s},${y} L${x},${y - s * 1.3} L${x + s},${y} Z" fill="#b8a888" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    (snow
      ? `<path d="M${x - s * 0.32},${y - s * 0.88} L${x},${y - s * 1.3} L${x + s * 0.32},${y - s * 0.88} L${x + s * 0.12},${y - s * 0.8} L${x},${y - s * 0.92} L${x - s * 0.14},${y - s * 0.8} Z" fill="#f6efe0"/>`
      : '');
  const mountains = ([[1200, 230, 90, 1], [1330, 200, 110, 1], [1460, 250, 80, 0], [1080, 280, 70, 0]] as Array<[number, number, number, number]>)
    .map(([x, y, s, sn]) => mtn(x, y, s, sn)).join('');
  const fogRegions = ([[1080, 400, 120], [1320, 300, 140], [1260, 520, 110], [1480, 150, 120]] as Array<[number, number, number]>)
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r}" fill="url(#fog)"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>
<radialGradient id="p" cx=".4" cy=".6" r=".9"><stop offset="0" stop-color="#f3e6c8"/><stop offset="1" stop-color="#e2cfa6"/></radialGradient>
<radialGradient id="fog" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#efe6d6" stop-opacity=".95"/><stop offset=".7" stop-color="#efe6d6" stop-opacity=".75"/><stop offset="1" stop-color="#efe6d6" stop-opacity="0"/></radialGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a0"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient></defs>
<rect width="1600" height="900" fill="url(#p)"/>
<path d="M60,560 C40,640 120,760 260,780 C380,800 420,720 380,660 C340,600 160,520 60,560 Z" fill="#9fb8c4" stroke="${INK}" stroke-width="3"/><path d="M110,630 q40,-10 70,6 M180,700 q50,-12 90,6" fill="none" stroke="#d6e4ea" stroke-width="3"/>
${mountains}
<path d="M0,820 C200,800 400,860 700,830 C1000,800 1300,860 1600,830 L1600,900 L0,900 Z" fill="#cdb98e" opacity=".6"/>
${forest}
<path d="M560,300 q30,-40 60,0 M700,180 q40,-50 80,0 M860,820 q30,-30 60,0" fill="none" stroke="#a8946e" stroke-width="3"/>
<path d="M215,700 C300,700 330,470 470,470 C560,470 540,640 600,660" fill="none" stroke="#8a6224" stroke-width="16" stroke-linecap="round"/><path d="M215,700 C300,700 330,470 470,470 C560,470 540,640 600,660" fill="none" stroke="#e8b93a" stroke-width="8" stroke-linecap="round"/>
<path d="M215,700 C320,760 480,760 600,660" fill="none" stroke="#8a6224" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/>
<path d="M600,660 C700,620 760,560 860,520" fill="none" stroke="#8a6224" stroke-width="12" stroke-dasharray="26 14" stroke-linecap="round"/>
<path d="M860,520 C960,470 1000,420 1080,400 C1180,380 1240,330 1320,300 C1400,270 1440,200 1480,150" fill="none" stroke="#a8946e" stroke-width="8" stroke-dasharray="3 18" stroke-linecap="round"/>
<g transform="translate(215 700)"><rect x="-46" y="-30" width="92" height="40" fill="#efe9dd" stroke="${INK}" stroke-width="3"/><rect x="-56" y="-48" width="112" height="18" fill="#4a4238" stroke="${INK}" stroke-width="3"/>${['#c94e37', '#e0a835', '#4a9c47', '#3a7fb0', '#8c4aa8', '#e88a3e', '#c92a5a'].map((c, i) => `<rect x="${-52 + i * 15}" y="-46" width="13" height="7" fill="${c}"/>`).join('')}<rect x="-8" y="-12" width="16" height="22" fill="#6b4a32" stroke="${INK}" stroke-width="2"/></g>
<g transform="translate(600 660)"><circle r="62" fill="url(#glow)"/><rect x="-44" y="-26" width="64" height="40" rx="6" fill="#2f4b6e" stroke="${INK}" stroke-width="3"/><path d="M20,-14 h18 l12,14 v14 h-30 Z" fill="#2f4b6e" stroke="${INK}" stroke-width="3"/><rect x="-36" y="-18" width="40" height="14" fill="#ffd28a" stroke="${INK}" stroke-width="2"/><circle cx="-26" cy="16" r="9" fill="#2a2421"/><circle cx="34" cy="16" r="9" fill="#2a2421"/></g>
<g transform="translate(860 520)" opacity=".92"><path d="M-50,30 V-20 L0,-60 L50,-20 V30 Z" fill="#3a332d" stroke="#2a2421" stroke-width="3"/><path d="M-8,-8 h16 c0,14 -3,20 -8,20 s-8,-6 -8,-20Z M0,12 v12 M-7,26 h14" fill="none" stroke="#8a8076" stroke-width="3"/></g>
${fogRegions}
<g transform="translate(1480 150)"><circle r="70" fill="url(#glow)" opacity=".9"/><path d="M0,-34 L10,-10 L36,-8 L16,8 L22,34 L0,20 L-22,34 L-16,8 L-36,-8 L-10,-10 Z" fill="#e8b93a" stroke="${INK}" stroke-width="3" stroke-linejoin="round" opacity=".85"/></g>
<g transform="translate(1500 800)" opacity=".85"><circle r="44" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M0,-40 L8,0 L0,40 L-8,0 Z" fill="${INK}"/><path d="M-40,0 L0,6 L40,0 L0,-6 Z" fill="#8a7e6c"/></g>
<rect x="8" y="8" width="1584" height="884" fill="none" stroke="#8a6224" stroke-width="5"/><rect x="20" y="20" width="1560" height="860" fill="none" stroke="#b98a3c" stroke-width="2" stroke-dasharray="2 8"/></svg>`;
}
