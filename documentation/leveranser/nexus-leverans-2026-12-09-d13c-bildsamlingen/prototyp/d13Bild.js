// d13Bild.js — egna illustrationer för Måltidens hus (D13b och D13c). SVG med transparent bakgrund.
// Samma tecknade stil överallt: platta former, mjuk toning, mörk kontur #4a4036, metallen i varm silver.
// window.D13Bild.svg(id) ger en hel <svg>, url(id) en data-URL, kitchen() inspektionens kök.
(function () {
  const INK = '#4a4036', HI = 'rgba(255,255,255,.75)';
  // Catmull-Rom genom punkterna → kubiska bezier.
  const smooth = (P) => { let d = ''; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]; d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; } return d; };
  /** Ett glas ur sin halvprofil [halvbredd, y] uppifrån och ned, kring x = 100 i en ruta 200 × 300. */
  function glass(prof, o = {}) {
    const cx = 100, R = prof.map(([w, y]) => [cx + w, y]), L = prof.map(([w, y]) => [cx - w, y]).reverse();
    const out = `M${R[0][0]},${R[0][1]}` + smooth(R) + ` L${L[0][0]},${L[0][1]}` + smooth(L) + ' Z';
    const top = prof[0], rim = `<ellipse cx="${cx}" cy="${top[1]}" rx="${top[0]}" ry="${(top[0] * 0.13).toFixed(1)}" fill="rgba(255,255,255,.35)" stroke="${INK}" stroke-width="1.6"/>`;
    const bowl = prof.slice(0, o.bowl || 4), hl = bowl.map(([w, y], i) => [cx - w * 0.62, y + (i === 0 ? 10 : 0)]);
    const wine = o.wine ? (() => { const lvl = o.wine.y, cut = prof.filter(([, y]) => y >= lvl).slice(0, o.bowl ? o.bowl : 4); const wr = [[cx + interp(prof, lvl), lvl], ...cut.map(([w, y]) => [cx + w, y])].filter((p, i, a) => i === 0 || p[1] > a[i - 1][1]); const wl = wr.map(([x, y]) => [2 * cx - x, y]).reverse(); return `<path d="M${wr[0][0]},${wr[0][1]}${smooth(wr)} L${wl[0][0]},${wl[0][1]}${smooth(wl)} Z" fill="${o.wine.c}" opacity=".9"/>`; })() : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#e8f1f2" stop-opacity=".85"/><stop offset=".5" stop-color="#f7fbfb" stop-opacity=".45"/><stop offset="1" stop-color="#cfdcdd" stop-opacity=".8"/></linearGradient></defs>`
      + `<ellipse cx="100" cy="${prof[prof.length - 1][1] + 2}" rx="${prof[prof.length - 1][0] * 1.05}" ry="5" fill="rgba(60,40,20,.12)"/>`
      + `<path d="${out}" fill="url(#g)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${wine}${rim}`
      + `<path d="M${hl[0][0]},${hl[0][1]}${smooth(hl)}" fill="none" stroke="${HI}" stroke-width="4" stroke-linecap="round"/></svg>`;
  }
  function interp(prof, y) { for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1]; if (y >= a[1] && y <= b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] || 1); } return prof[0][0]; }
  const foot = (w) => [[4, 262], [7, 274], [w - 4, 284], [w, 290]];
  const GLASSES = {
    'glas-bordeaux': { sv: 'Bordeauxglas', en: 'Bordeaux glass', p: [[33, 34], [39, 66], [43, 104], [39, 136], [25, 158], [6, 170], [4, 176], ...foot(42)] },
    'glas-bourgogne': { sv: 'Bourgogneglas', en: 'Burgundy glass', p: [[29, 44], [45, 78], [57, 116], [51, 148], [30, 168], [6, 178], [4, 184], ...foot(44)] },
    'glas-vitvin': { sv: 'Vitvinsglas', en: 'White wine glass', p: [[25, 72], [30, 98], [31, 122], [27, 143], [15, 158], [4, 166], [3.5, 172], ...foot(36)] },
    'glas-flute': { sv: 'Champagneflöjt', en: 'Champagne flute', p: [[17, 30], [19.5, 70], [18.5, 118], [13, 148], [5, 161], [3.5, 167], ...foot(34)] },
    'glas-coupe': { sv: 'Champagneskål', en: 'Champagne coupe', p: [[52, 140], [48, 152], [36, 162], [14, 169], [4, 173], [3.5, 178], ...foot(38)] },
    'glas-sherry': { sv: 'Sherryglas (copita)', en: 'Sherry glass (copita)', p: [[15, 118], [17, 140], [21, 168], [17, 188], [8, 198], [3.5, 204], [3.5, 262], [6, 272], [24, 284], [27, 290]] },
    'glas-portvin': { sv: 'Portvinsglas', en: 'Port glass', p: [[19, 108], [23, 134], [26, 160], [21, 182], [10, 194], [3.5, 200], [3.5, 262], [6, 272], [26, 284], [29, 290]] },
    'glas-avec': { sv: 'Avecglas', en: 'Brandy glass', p: [[22, 140], [34, 160], [45, 196], [39, 226], [22, 240], [6, 246], [5, 254], [5, 270], [10, 280], [33, 286], [36, 290]] },
    'glas-ol': { sv: 'Ölglas', en: 'Beer glass', p: [[31, 52], [30, 110], [25, 190], [22, 256], [24, 276], [27, 290]], o: { bowl: 6 } },
    'glas-vatten': { sv: 'Vattenglas', en: 'Water glass', p: [[34, 148], [33, 200], [31, 262], [31, 282], [30, 290]], o: { bowl: 5 } }
  };

  // ---- bestick och knivar: lodräta, handtaget nedåt, i en ruta 80 × 300 ----
  const silverDefs = `<defs><linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#b4afa5"/><stop offset=".45" stop-color="#eeebe4"/><stop offset="1" stop-color="#9f998e"/></linearGradient><linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="#5a3822"/><stop offset=".5" stop-color="#8a5a36"/><stop offset="1" stop-color="#4a2e1c"/></linearGradient><linearGradient id="b" x1="0" x2="1"><stop offset="0" stop-color="#1f1a17"/><stop offset=".5" stop-color="#3a332d"/><stop offset="1" stop-color="#1a1613"/></linearGradient></defs>`;
  const tool = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 300">${silverDefs}<g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">${body}</g></svg>`;
  const handleSilver = (y0 = 150, w = 9) => `<path d="M${40 - 3.5},${y0} C${40 - 4},${y0 + 40} ${40 - w},${y0 + 90} ${40 - w},${y0 + 120} Q${40 - w},${y0 + 138} 40,${y0 + 138} Q${40 + w},${y0 + 138} ${40 + w},${y0 + 120} C${40 + w},${y0 + 90} ${40 + 4},${y0 + 40} ${40 + 3.5},${y0} Z" fill="url(#s)"/>`;
  const handleWood = (y0 = 168, w = 10, f = 'url(#w)') => `<rect x="${40 - w}" y="${y0}" width="${w * 2}" height="${290 - y0}" rx="${w * 0.8}" fill="${f}"/><circle cx="40" cy="${y0 + 26}" r="2.6" fill="#d9d6cf"/><circle cx="40" cy="${y0 + 62}" r="2.6" fill="#d9d6cf"/><circle cx="40" cy="${y0 + 98}" r="2.6" fill="#d9d6cf"/>`;
  const bolster = (y) => `<rect x="31" y="${y - 6}" width="18" height="10" rx="3" fill="url(#s)"/>`;
  const TOOLS = {
    'kniv-fisk': { sv: 'Fiskkniv', en: 'Fish knife', svg: tool(`<path d="M37,152 L37,40 C37,26 46,16 58,10 C55,22 52,30 54,38 C50,40 47,44 47,52 L46,152 Z" fill="url(#s)"/>${handleSilver(150, 8)}`) },
    'gaffel-fisk': { sv: 'Fiskgaffel', en: 'Fish fork', svg: tool(`<path d="M24,18 L24,58 C24,72 30,80 37,82 L37,152 L43,152 L43,82 C50,80 56,72 56,58 L56,18 L51,18 L51,54 L46,54 L46,24 L42,24 L42,54 L38,54 L38,24 L34,24 L34,54 L29,54 L29,18 Z" fill="url(#s)"/>${handleSilver(150, 8)}`) },
    'kniv-biff': { sv: 'Biffkniv', en: 'Steak knife', svg: tool(`<path d="M34,166 L34,40 C34,24 40,12 46,6 L46,166 Z" fill="url(#s)"/><path d="M34,150 l-3,-5 l3,-5 l-3,-5 l3,-5 l-3,-5 l3,-5 l-3,-5 l3,-5 l-3,-5 l3,-5 l-3,-5 l3,-5 l-3,-5 l3,-5 l-3,-5 l3,-5 l-3,-5 l3,-5 l-3,-5 l3,-5 l-3,-5 l3,-5" fill="none"/>${bolster(170)}${handleWood(172, 9)}`) },
    'sked-dessert': { sv: 'Dessertsked', en: 'Dessert spoon', svg: tool(`<ellipse cx="40" cy="52" rx="15" ry="26" fill="url(#s)"/><path d="M33,46 C33,36 36,30 40,28" fill="none" stroke="${HI}" stroke-width="3"/><path d="M37,76 L37.5,150 L42.5,150 L43,76 Z" fill="url(#s)"/>${handleSilver(146, 8)}`) },
    'tang-hummer': { sv: 'Hummertång', en: 'Lobster cracker', svg: tool(`<path d="M30,14 C22,40 22,80 34,128 L38,128 C30,84 32,44 38,16 Z" fill="url(#s)"/><path d="M50,14 C58,40 58,80 46,128 L42,128 C50,84 48,44 42,16 Z" fill="url(#s)"/><path d="M28,40 l-4,0 M27,52 l-4,0 M27,64 l-4,0 M52,40 l4,0 M53,52 l4,0 M53,64 l4,0"/><circle cx="40" cy="134" r="7" fill="url(#s)"/><path d="M34,140 C30,190 26,240 28,288 L36,288 C36,240 38,190 40,148 Z" fill="url(#s)"/><path d="M46,140 C50,190 54,240 52,288 L44,288 C44,240 42,190 40,148 Z" fill="url(#s)"/>`) },
    'kniv-ost-hard': { sv: 'Ostkniv (hård ost)', en: 'Hard cheese knife', svg: tool(`<path d="M30,168 L30,58 C30,44 36,30 40,20 C44,30 50,44 50,58 L50,168 Z" fill="url(#s)"/><path d="M36,20 L40,8 L44,20" fill="url(#s)"/><path d="M40,30 L40,150" fill="none" stroke="${HI}" stroke-width="2.4"/>${bolster(172)}${handleWood(174, 10)}`) }
  };

  const ITEMS = {};
  Object.entries(GLASSES).forEach(([id, g]) => { ITEMS[id] = { sv: g.sv, en: g.en, kind: 'glas', svg: glass(g.p, g.o) }; });
  Object.entries(TOOLS).forEach(([id, t]) => { ITEMS[id] = { sv: t.sv, en: t.en, kind: id.split('-')[0], svg: t.svg }; });
  const BLOB = {}; const blobUrl = (key, svg) => BLOB[key] || (BLOB[key] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })));
  const url = (id) => blobUrl(id, ITEMS[id] ? ITEMS[id].svg : '');
  const dataUrl = (id) => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(ITEMS[id] ? ITEMS[id].svg : '')));

  // ---- inspektionens kök: 1200 × 700, sju dolda hygienfel ----
  const FAULTS = [
    { id: 'meat', x: 172, y: 262, r: 70 }, { id: 'thermo', x: 284, y: 138, r: 46 }, { id: 'sink', x: 1012, y: 300, r: 70 },
    { id: 'board', x: 470, y: 420, r: 62 }, { id: 'bin', x: 1090, y: 560, r: 62 }, { id: 'box', x: 300, y: 610, r: 64 }, { id: 'ring', x: 708, y: 418, r: 52 }
  ];
  function kitchen() {
    const tiles = []; for (let y = 40; y < 470; y += 34) for (let x = 0; x < 1200; x += 34) tiles.push(`<rect x="${x + 1}" y="${y + 1}" width="32" height="32" fill="#ebe5d9"/>`);
    const floor = []; for (let y = 470; y < 700; y += 46) for (let x = -(y % 92 ? 23 : 0); x < 1200; x += 46) floor.push(`<rect x="${x + 1}" y="${y + 1}" width="44" height="44" fill="${((x + y) / 46) % 2 ? '#a99a84' : '#b3a48d'}"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700">${silverDefs}
<rect width="1200" height="700" fill="#d8d0c2"/><rect y="0" width="1200" height="40" fill="#c99a62"/>${tiles.join('')}<rect y="470" width="1200" height="230" fill="#8f8170"/>${floor.join('')}
<g stroke="${INK}" stroke-width="2" stroke-linejoin="round">
<!-- hyllan och kåpan -->
<rect x="380" y="60" width="440" height="70" fill="url(#s)"/><path d="M360,130 L840,130 L820,150 L380,150 Z" fill="#a9a399"/>
<rect x="430" y="200" width="300" height="10" fill="#8a6446"/>
<rect x="446" y="168" width="26" height="32" rx="4" fill="#c9a14a"/><rect x="482" y="160" width="26" height="40" rx="4" fill="#efe9dd"/><rect x="518" y="172" width="26" height="28" rx="4" fill="#6b4a32"/><rect x="554" y="166" width="26" height="34" rx="4" fill="#4f6b45"/>
<circle cx="640" cy="176" r="22" fill="#b5673a"/><rect x="662" y="172" width="40" height="8" rx="3" fill="#2a2421"/>
<!-- kylen, öppen -->
<rect x="70" y="80" width="250" height="400" rx="8" fill="#dfe3e2"/><rect x="86" y="96" width="218" height="368" fill="#f1f6f6"/>
<path d="M70,80 L18,104 L18,500 L70,480 Z" fill="#cfd4d3"/>
<line x1="86" y1="200" x2="304" y2="200"/><line x1="86" y1="300" x2="304" y2="300"/><line x1="86" y1="390" x2="304" y2="390"/>
<!-- rått kött på översta hyllan, droppar ned i salladen -->
<rect x="112" y="226" width="120" height="16" rx="4" fill="#d9d6cf"/><path d="M118,226 C126,204 160,198 180,206 C200,200 224,206 226,226 Z" fill="#c4545a"/><path d="M140,214 C150,208 166,210 172,216 M190,212 C200,208 212,212 216,220" fill="none" stroke="#f3e3e0" stroke-width="3"/>
<path d="M170,244 q-3,8 0,12 q3,-4 0,-12 Z M190,246 q-3,10 0,14 q3,-4 0,-14 Z" fill="#b8393f" stroke="none"/>
<path d="M120,300 C120,276 220,276 220,300 Z" fill="#f6f1e6"/><path d="M128,284 c10,-18 24,-16 30,-2 c8,-14 22,-14 30,0 c8,-12 22,-10 26,4" fill="#6f9a4a"/><path d="M134,288 c12,-10 20,-8 26,0" fill="none" stroke="#4f7a32" stroke-width="3"/>
<rect x="110" y="340" width="70" height="50" rx="6" fill="#efe1bf"/><rect x="196" y="330" width="80" height="60" rx="6" fill="#e3c64a"/>
<rect x="120" y="410" width="54" height="54" rx="4" fill="#efe9dd"/><rect x="190" y="418" width="90" height="46" rx="4" fill="#9fb07e"/>
<!-- termometern i kylen: sprucken glas, nålen lös -->
<circle cx="284" cy="138" r="22" fill="#f6f1e6"/><circle cx="284" cy="138" r="17" fill="#fffaf0"/><path d="M284,138 L272,154" stroke="#b8392a" stroke-width="2.4"/><path d="M270,124 L282,136 L276,146 M288,126 L284,140 L298,148" fill="none" stroke="#5a554d" stroke-width="1.4"/>
<!-- förberedelsebänken -->
<rect x="360" y="440" width="480" height="20" fill="url(#s)"/><rect x="372" y="460" width="456" height="150" fill="#c4bfb6"/><line x1="372" y1="540" x2="828" y2="540"/>
<rect x="380" y="610" width="14" height="40" fill="#8f887c"/><rect x="806" y="610" width="14" height="40" fill="#8f887c"/>
<!-- grön bräda för grönsaker, med köttkniven med rött handtag och kött -->
<rect x="400" y="410" width="150" height="30" rx="6" fill="#5d8d4e"/><path d="M412,410 c8,-18 26,-18 34,-2 c6,-12 20,-12 26,0" fill="#7aa858"/><circle cx="496" cy="402" r="10" fill="#c9453a"/>
<path d="M440,424 C470,414 500,414 520,420 L520,428 C500,428 470,428 440,428 Z" fill="url(#s)"/><rect x="520" y="418" width="44" height="11" rx="4" fill="#c63a32"/><path d="M450,428 c6,4 14,4 20,0" fill="#b8393f" stroke="none"/>
<!-- röd bräda med kött, rätt använd -->
<rect x="580" y="414" width="80" height="26" rx="6" fill="#c63a32"/><path d="M592,414 C600,400 628,398 646,410 Z" fill="#c4545a"/>
<!-- kocken bakom bänken; ring och armband på händerna -->
<path d="M650,300 C650,260 690,240 730,240 C770,240 810,260 810,300 L820,440 L640,440 Z" fill="#f6f1e6"/><circle cx="730" cy="210" r="36" fill="#e2b793"/><path d="M694,200 C694,166 766,166 766,200 L766,186 C766,150 694,150 694,186 Z" fill="#fff"/><rect x="694" y="170" width="72" height="22" fill="#fff"/>
<rect x="690" y="410" width="70" height="26" rx="6" fill="#e3c64a"/>
<path d="M680,360 C690,390 696,404 704,416" fill="none" stroke="#f6f1e6" stroke-width="26" stroke-linecap="round"/><ellipse cx="708" cy="420" rx="24" ry="14" fill="#e2b793"/><path d="M716,410 l10,-4 M720,416 l12,-2 M720,422 l12,1" stroke="#b98a68" stroke-width="2"/><circle cx="724" cy="410" r="6.5" fill="none" stroke="#d7a24c" stroke-width="4"/><circle cx="728" cy="405" r="2.6" fill="#f0f6ff" stroke="none"/><rect x="684" y="402" width="13" height="24" rx="4" fill="#d7a24c" transform="rotate(-30 690 414)"/>
<path d="M780,360 C770,392 762,406 754,416" fill="none" stroke="#f6f1e6" stroke-width="26" stroke-linecap="round"/><ellipse cx="754" cy="420" rx="20" ry="12" fill="#e2b793"/><path d="M736,426 L776,406" stroke="url(#s)" stroke-width="5"/>
<!-- handfatet: blockerat av kastruller -->
<rect x="940" y="220" width="150" height="16" fill="url(#s)"/><path d="M944,236 L1086,236 L1070,330 L960,330 Z" fill="url(#s)"/><path d="M1006,220 L1006,180 C1006,168 1030,168 1030,180 L1030,190" fill="none" stroke-width="6"/>
<ellipse cx="992" cy="232" rx="36" ry="12" fill="#5a554d"/><rect x="958" y="196" width="68" height="34" rx="6" fill="#8f887c"/><rect x="1020" y="204" width="56" height="26" rx="5" fill="#b5673a"/><rect x="1060" y="214" width="30" height="8" rx="3" fill="#2a2421"/>
<rect x="1100" y="200" width="40" height="70" rx="6" fill="#efe9dd"/><rect x="1108" y="214" width="24" height="10" rx="3" fill="#c9d6d2"/>
<!-- sopkorgen: öppen, vid bänken -->
<path d="M1050,500 L1130,500 L1120,640 L1060,640 Z" fill="#6a6a72"/><path d="M1046,500 L1134,500 L1150,420 L1062,432 Z" fill="#7d7d86"/><path d="M1060,500 c10,-22 30,-26 44,-8 c8,-10 20,-8 24,8" fill="#a99a84"/><path d="M1070,498 l18,-24 l10,20" fill="#c9a36a"/>
<!-- kartongen på golvet -->
<path d="M220,560 L380,560 L380,660 L220,660 Z" fill="#c69a62"/><path d="M220,560 L250,530 L410,530 L380,560 Z" fill="#d9b07a"/><path d="M380,560 L410,530 L410,630 L380,660 Z" fill="#a87c48"/><path d="M290,530 L290,560 M320,530 L320,560" stroke="#8a6224" stroke-width="3"/><rect x="250" y="590" width="60" height="30" fill="#efe1bf" stroke-width="1"/>
<!-- väggklocka och slevar -->
<circle cx="900" cy="110" r="30" fill="#fffaf0"/><path d="M900,110 L900,92 M900,110 L914,118" stroke-width="3"/>
<path d="M980,70 L1140,70" stroke-width="4"/><path d="M1000,70 L1000,140 M1040,70 L1040,150 M1080,70 L1080,130 M1120,70 L1120,146" stroke-width="3"/><circle cx="1000" cy="146" r="9" fill="url(#s)"/><ellipse cx="1040" cy="158" rx="10" ry="12" fill="url(#s)"/><circle cx="1080" cy="136" r="8" fill="url(#s)"/><rect x="1112" y="146" width="16" height="12" fill="url(#s)"/>
</g></svg>`;
  }
  window.D13Bild = { ITEMS, svg: (id) => (ITEMS[id] ? ITEMS[id].svg : ''), url, kitchen, kitchenUrl: () => blobUrl('__kitchen', kitchen()), dataUrl, FAULTS };
})();
