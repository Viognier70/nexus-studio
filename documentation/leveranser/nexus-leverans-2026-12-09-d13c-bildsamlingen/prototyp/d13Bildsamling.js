// d13Bildsamling.js — D13c (2026-12-09, omtag samma dag): bildsamlingen till frågebanken. Laddas efter d13Bild.js och
// fyller på window.D13Bild.ITEMS: 12 knivar, 15 bestick och 8 utskärningar (glasen finns i d13Bild.js), djuret med
// utskärningarna (animal(hl)) och GROUPS. Egna illustrationer, SVG med transparent bakgrund och utan text.
// Omtaget: varje bild ritad efter verkliga mått och kännetecken så att liknande föremål skiljer sig åt.
// Knivar liggande, spetsen åt höger, i millimeter: viewBox 0 20 360 68 (1 enhet = 1 mm), handtagets ände vid x = 10.
// Bestick stående, i millimeter: viewBox 13 0 64 280, mittlinjen x = 45, handtagets ände vid y = 272. Inbördes rätt storlek inom gruppen.
(function init() {
  // Skripten i <helmet> laddas parallellt: vänta tills d13Bild.js har kört.
  if (!window.D13Bild) { setTimeout(init, 20); return; }
  const D = window.D13Bild;
  const INK = '#4a4036';
  const r1 = (n) => Math.round(n * 10) / 10;

  // ---------------- knivar ----------------
  const KD = '<defs>'
    + '<linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4cfc6"/><stop offset=".3" stop-color="#f5f3ef"/><stop offset=".75" stop-color="#c9c3b8"/><stop offset="1" stop-color="#a59e92"/></linearGradient>'
    + '<linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a423b"/><stop offset=".35" stop-color="#2a2420"/><stop offset="1" stop-color="#15110e"/></linearGradient>'
    + '<linearGradient id="wn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6a42"/><stop offset=".5" stop-color="#7a4e2c"/><stop offset="1" stop-color="#4a2e1c"/></linearGradient>'
    + '<linearGradient id="bi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0dcb0"/><stop offset=".55" stop-color="#ddbf86"/><stop offset="1" stop-color="#b8945c"/></linearGradient>'
    + '<linearGradient id="wh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf8f2"/><stop offset=".6" stop-color="#e6e0d4"/><stop offset="1" stop-color="#c9c1b2"/></linearGradient>'
    + '<linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cd82"/><stop offset=".5" stop-color="#d7a24c"/><stop offset="1" stop-color="#9a6e2a"/></linearGradient>'
    + '</defs>';
  const knife = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 20 360 68">${KD}<ellipse cx="180" cy="84" rx="168" ry="2.5" fill="rgba(60,40,20,.10)"/><g stroke="${INK}" stroke-width="0.9" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  /** Handtag från x0 till x1, höjd h kring y = 40, något bukigt, rundad ände. */
  const hPath = (x0, x1, h, sw = 1.5) => { const t = 40 - h / 2, b = 40 + h / 2; return `M${x0 + 5},${t + 0.6} C${x0 + 30},${t - sw} ${x1 - 30},${t - sw} ${x1},${t} L${x1},${b} C${x1 - 30},${b + sw} ${x0 + 30},${b + sw} ${x0 + 5},${b - 0.6} C${x0 - 1},${b - 3} ${x0 - 1},${t + 3} ${x0 + 5},${t + 0.6} Z`; };
  const grain = (x0, x1, h, col = '#3a2414') => [-0.28, -0.05, 0.2, 0.36].map((k, i) => `<path d="M${x0 + 8 + i * 5},${r1(40 + h * k)} C${x0 + 40},${r1(40 + h * k - 1.6)} ${x1 - 40},${r1(40 + h * k + 1.4)} ${x1 - 3},${r1(40 + h * k + 0.4)}" fill="none" stroke="${col}" stroke-width="0.5" opacity=".45"/>`).join('');
  const rivets = (xs, y = 40) => xs.map((x) => `<circle cx="${x}" cy="${y}" r="2.5" fill="url(#st)" stroke-width="0.6"/>`).join('');
  const tang = (x0, x1, h) => `<path d="M${x0 + 6},${r1(40 - h / 2 + 0.7)} L${x1},${r1(40 - h / 2 + 0.7)} M${x0 + 6},${r1(40 + h / 2 - 0.7)} L${x1},${r1(40 + h / 2 - 0.7)}" stroke="#cfcac1" stroke-width="1.3"/>`;
  const bevel = (d) => `<path d="${d}" fill="none" stroke="#8f897e" stroke-width="0.55" opacity=".8"/>`;
  const shine = (d) => `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="0.8" opacity=".85"/>`;

  const scallops = (x1, x0, y, w = 11, d = 3.8) => { let s = ''; for (let x = x1; x - w >= x0 - 0.1; x -= w) s += ` Q${r1(x - w / 2)},${r1(y - d)} ${r1(x - w)},${y}`; return s; };
  const saw = (x0, x1, y) => { let s = `M${x0},${y}`; for (let x = x0; x + 3 <= x1; x += 3) s += ` l1.5,1.4 l1.5,-1.4`; return `<path d="${s}" fill="none" stroke-width="0.55"/>`; };

  const K = {};
  // 1. Kockkniv: bred häl (48 mm), rak rygg som faller mot spetsen, buk som stiger, helt stålbolster med fingerskydd, svart handtag med tre nitar.
  K['kniv-kock'] = knife(`<path d="${hPath(10, 128, 24)}" fill="url(#bk)"/>${tang(10, 128, 24)}${rivets([42, 72, 102])}`
    + `<path d="M140,28 L292,28 C318,29 336,39 347,50 C330,66 300,76 255,76 L140,76 Z" fill="url(#st)"/>`
    + bevel('M142,69 L255,69 C292,69 322,61 341,51') + shine('M142,75.2 L255,75.2 C300,75.2 328,65.5 345,50.6') + shine('M142,29.6 L290,29.6')
    + `<path d="M127,27 L141,27 L141,76 Q137,80 132,73 Q128,64 128,53 Z" fill="url(#st)"/>`);
  // 2. Trancherkniv: lång och smal (28 mm), spetsig, olivgropar längs eggen, valnöt.
  K['kniv-tranchering'] = knife(`<path d="${hPath(10, 124, 22)}" fill="url(#wn)"/>${grain(10, 124, 22)}${rivets([40, 68, 96])}`
    + `<path d="M132,29 L325,29 C340,30 350,36 357,43 C340,52 320,57 300,57 L132,57 Z" fill="url(#st)"/>`
    + [...Array(12).keys()].map((i) => { const x = 148 + i * 13; return `<ellipse cx="${x}" cy="50.5" rx="4.3" ry="2.3" fill="#bcb5a9" stroke="#8f897e" stroke-width="0.45" transform="rotate(-10 ${x} 50.5)"/>`; }).join('')
    + bevel('M134,53.6 L300,53.6 C322,53.6 340,48.5 352,43.3') + shine('M134,30.4 L320,30.4')
    + `<rect x="124" y="28" width="8" height="24" rx="1.5" fill="url(#st)"/>`);
  // 3. Filékniv: mycket smal (16 mm), böjlig, uppsvept spets, tunnformat handtag i björk med mässingshylsa.
  K['kniv-file'] = knife(`<path d="${hPath(12, 120, 26, 4)}" fill="url(#bi)"/>`
    + [0, 1, 2, 3, 4].map((i) => `<path d="M${24 + i * 18},${30 + (i % 2) * 2} c4,3 2,8 6,10 c3,2 1,6 4,8" fill="none" stroke="#a8844c" stroke-width="0.6" opacity=".7"/>`).join('')
    + `<rect x="8.5" y="33" width="5" height="14" rx="2" fill="url(#br)"/>`
    + `<path d="M127,33 C200,34 270,35 310,31.5 C282,42 242,49.5 196,49.5 L127,49.5 Z" fill="url(#st)"/>`
    + bevel('M129,45.8 L196,45.8 C240,45.4 276,40 305,33.4') + shine('M129,34.2 C200,35.2 265,36 300,33.4')
    + `<rect x="120" y="31" width="7.5" height="18" rx="1.5" fill="url(#br)"/>`);
  // 4. Urbeningskniv: kort och smal (22 mm), styv, liten urtagning vid hälen, vitt halkfritt handtag med stort fingerskydd.
  K['kniv-urbening'] = knife(`<path d="${hPath(10, 130, 24, 2)}" fill="url(#wh)"/>`
    + [...Array(6).keys()].flatMap((i) => [-6, 0, 6].map((dy) => `<circle cx="${30 + i * 15 + (dy === 0 ? 7 : 0)}" cy="${40 + dy}" r="0.9" fill="#b9b1a2" stroke="none"/>`)).join('')
    + `<path d="M126,27 Q132,23 139,27 L139,53 Q139,63 132,64 Q126,63 126,53 Z" fill="url(#wh)"/>`
    + `<path d="M139,30 L268,30 C278,31 286,34 292,38 C277,44 256,52 222,53 L153,53 Q148.5,49 144,53 L139,53 Z" fill="url(#st)"/>`
    + bevel('M155,49.3 L222,49.3 C250,48.6 272,43.5 288,38.4') + shine('M141,31.4 L266,31.4'));
  // 5. Skalkniv: liten (8 cm blad), spetsen mitt på bladet, kort valnötshandtag.
  K['kniv-skal'] = knife(`<path d="${hPath(10, 104, 20)}" fill="url(#wn)"/>${grain(10, 104, 20)}${rivets([38, 72])}`
    + `<path d="M108,31.5 L158,31.5 C172,33 184,37 193,41 C178,46 165,49 150,49 L108,49 Z" fill="url(#st)"/>`
    + bevel('M110,45.6 L150,45.6 C165,45.6 178,43.2 188,41.2') + shine('M110,32.8 L156,32.8')
    + `<rect x="104" y="31" width="4.5" height="18" rx="1" fill="url(#st)"/>`);
  // 6. Brödkniv: lång, rak och parallell (30 mm), rundad ände, tydliga vågtänder längs hela eggen.
  K['kniv-brod'] = knife(`<path d="${hPath(10, 128, 24)}" fill="url(#bk)"/>${tang(10, 128, 24)}${rivets([42, 72, 102])}`
    + `<path d="M135,27.5 L338,27.5 C350,27.5 356,35 356,42.5 C356,50 350,57.5 338,57.5${scallops(338, 140, 57.5)} L135,57.5 Z" fill="url(#st)"/>`
    + bevel('M138,50.2 L337,50.2') + shine('M138,29 L336,29')
    + `<rect x="128" y="27" width="7" height="26" rx="1.5" fill="url(#st)"/>`);
  // 7. Ostkniv för hårdost: kort mandelformat tveeggat blad med rygg i mitten, för att bryta parmesan.
  K['kniv-ost-hard'] = knife(`<path d="${hPath(10, 100, 26, 2)}" fill="url(#wn)"/>${grain(10, 100, 26)}${rivets([36, 70])}`
    + `<path d="M106,31 C128,20 154,25 170,40 C154,55 128,60 106,49 Z" fill="url(#st)"/>`
    + `<path d="M108,40 L162,40" fill="none" stroke="#8f897e" stroke-width="0.7"/>` + bevel('M110,33.5 C130,27 152,30 164,39') + bevel('M110,46.5 C130,53 152,50 164,41')
    + `<rect x="100" y="31" width="6" height="18" rx="1.5" fill="url(#st)"/>`);
  // 8. Ostkniv för mjukost: brett blad med tre stora hål så att osten inte fastnar, kluven spets att lyfta bitarna med.
  K['kniv-ost-mjuk'] = knife(`<path d="${hPath(10, 110, 22)}" fill="url(#wn)"/>${grain(10, 110, 22)}${rivets([38, 74])}`
    + `<path fill-rule="evenodd" d="M116,26 L232,26 L250,29 L239.5,37.5 L250,45 Q246,56 225,58 L116,58 Z ${[138, 168, 198].map((x) => `M${x - 9},42 a9,8 0 1,0 18,0 a9,8 0 1,0 -18,0 Z`).join(' ')}" fill="url(#st)"/>`
    + shine('M118,27.4 L230,27.4') + `<rect x="110" y="28" width="6" height="24" rx="1.5" fill="url(#st)"/>`);
  // 9. Ostkniv för blåmögelost: smalt (14 mm) genombrutet blad med en lång springa och kluven spets, så att den smuliga osten släpper.
  K['kniv-ost-bla'] = knife(`<path d="${hPath(10, 108, 20)}" fill="url(#wn)"/>${grain(10, 108, 20)}${rivets([36, 72])}`
    + `<path fill-rule="evenodd" d="M113,33 L226,33 L242,35 L232.5,40 L242,45 L226,47 L113,47 Z M128,37.3 L212,37.3 A2.7,2.7 0 0,1 212,42.7 L128,42.7 A2.7,2.7 0 0,1 128,37.3 Z" fill="url(#st)"/>`
    + `<rect x="108" y="31" width="5.5" height="18" rx="1.5" fill="url(#st)"/>`);
  // 10. Smörkniv: hela kniven i björk, ett trubbigt brett bad utan egg, hål för upphängning.
  K['kniv-smor'] = knife(`<path d="M12,35 C40,34 80,34 104,35.5 C112,36 116,33 124,30.5 C140,26 168,27 177,34 C181,38 181,42 177,46 C168,53 140,54 124,49.5 C116,47 112,44 104,44.5 C80,46 40,46 12,45 Q8,40 12,35 Z" fill="url(#bi)"/>`
    + [0, 1, 2].map((i) => `<path d="M${30 + i * 40},${37 + i} C${60 + i * 40},${36 + i} ${90 + i * 30},${38 + i} ${120 + i * 20},${36 + i * 2}" fill="none" stroke="#a8844c" stroke-width="0.6" opacity=".7"/>`).join('')
    + `<circle cx="21" cy="40" r="2.3" fill="none"/>` + `<path d="M130,34 C146,30 164,31 172,37" fill="none" stroke="#fff6e0" stroke-width="1.2" opacity=".8"/>`);
  // 11. Fiskkniv: bordskniv i ett stycke silver, brett blad med urtag i ryggen och spetsen uppåt, utan skarp egg.
  K['kniv-fisk'] = knife(`<path d="M12,34 C14,31 22,30 30,31 C60,34 95,36 118,37 L118,43 C95,44 60,46 30,49 C22,50 14,49 12,46 Q9,40 12,34 Z" fill="url(#st)"/>`
    + `<path d="M24,40 L106,40" fill="none" stroke="#8f897e" stroke-width="0.5"/>`
    + `<path d="M118,33 L172,32 Q177,37.5 183,33 L200,30 C208,30 214,33 217,36 C208,44 196,51 172,51 L118,51 Z" fill="url(#st)"/>`
    + `<path d="M128,41 Q138,37 148,41 Q158,45 166,41" fill="none" stroke="#8f897e" stroke-width="0.55"/>` + shine('M120,34.4 L170,33.6'));
  // 12. Biffkniv: spetsigt blad med fin sågtandning, svängt valnötshandtag med stålbolster i båda ändar.
  K['kniv-biff'] = knife(`<path d="M18,31 C45,29 85,30 110,32 L110,48 C85,49 50,50 26,52 C16,53 10,48 10,42 C10,36 12,32 18,31 Z" fill="url(#wn)"/>${grain(14, 108, 17)}`
    + `<path d="M10,42 C10,36 12,32 18,31 L23,31 L23,51.6 C14,52.4 10,48 10,42 Z" fill="url(#st)"/>${rivets([44, 66, 88], 40.5)}`
    + `<path d="M120,31 L208,31 C218,31.5 226,35 232,40 C222,46 210,49.5 192,50 L120,50 Z" fill="url(#st)"/>${saw(124, 200, 50)}`
    + bevel('M122,46 L192,46 C208,45.6 220,43 228,40.4') + shine('M122,32.4 L206,32.4')
    + `<rect x="109" y="30.5" width="11" height="19" rx="1.5" fill="url(#st)"/>`);

  // ---------------- bestick ----------------
  const CD = '<defs><linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#aaa59b"/><stop offset=".42" stop-color="#f4f2ee"/><stop offset="1" stop-color="#9a9489"/></linearGradient></defs>';
  const cut = (L, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="13 0 64 280">${CD}<ellipse cx="45" cy="275" rx="26" ry="2" fill="rgba(60,40,20,.10)"/><g transform="translate(45 ${272 - L})" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const HI = 'rgba(255,255,255,.85)';
  /** Bestickets handtag (samma familj för hela serien): från halsen vid B till änden vid L, w0 smal och w1 bred. */
  const hS = (B, L, w0, w1) => { const m1 = r1(B + (L - B) * 0.32), m2 = r1(B + (L - B) * 0.64), e = r1(L - w1 / 2);
    return `<path d="M${-w0 / 2},${B} C${-w0 / 2},${m1} ${-w1 / 2},${m2} ${-w1 / 2},${e} A${w1 / 2},${w1 / 2} 0 0 0 ${w1 / 2},${e} C${w1 / 2},${m2} ${w0 / 2},${m1} ${w0 / 2},${B} Z" fill="url(#s)"/>`
      + `<path d="M${r1(-w1 * 0.22)},${m2} L${r1(-w1 * 0.22)},${r1(L - w1 * 0.8)}" fill="none" stroke="${HI}" stroke-width="1.4"/>`
      + `<path d="M${r1(-w1 * 0.32)},${r1(L - w1 * 0.55)} Q0,${r1(L - w1 * 0.95)} ${r1(w1 * 0.32)},${r1(L - w1 * 0.55)}" fill="none" stroke="#8f897e" stroke-width="0.5"/>`; };
  /** Bordskniv: bladet med ryggen till höger och eggen till vänster, rundad spets, fin tandning nedtill på eggen. */
  const tableKnife = (L, Lb, W) => { const top = 0, b = Lb;
    return `<path d="M${W / 2},${b} L${W / 2},10 Q${W / 2},0 ${W / 2 - 8},0 Q${-W / 2},2 ${-W / 2},18 L${-W / 2 + 2.5},${b} L-3.5,${b + 7} L3.5,${b + 7} Z" fill="url(#s)"/>`
      + `<path d="M${-W / 2 + 0.6},${r1(b * 0.45)} ${[...Array(Math.floor(b * 0.5 / 2.4)).keys()].map(() => 'l-0.7,1.2 l0.7,1.2').join(' ')}" fill="none" stroke-width="0.4"/>`
      + `<path d="M${W / 2 - 2},${b - 4} L${W / 2 - 2},12" fill="none" stroke="${HI}" stroke-width="1.5"/>` + hS(b + 6, L, 7, W * 0.92); };
  /** Gaffel: H huvudets bredd, T klyftornas längd, n antal, head huvudets längd. o.notch = urtag i vänstra klyftan (fiskgaffel), o.wide = bredare vänsterklyfta (tårtgaffel, ostrongaffel), o.curve = böjda klyftor. */
  const fork = (L, H, T, n, head, w1, o = {}) => {
    const g = Math.max(1.6, H * 0.075), tws = Array(n).fill((H - (n - 1) * g) / n);
    if (o.wide && n >= 3) { const ex = tws[0] * 0.6; tws[0] += ex; for (let i = 1; i < n; i++) tws[i] -= ex / (n - 1); }
    let d = `M${-H / 2},${T + 10}`; if (o.notch) d += ` L${-H / 2},${r1(T * 0.62)} L${r1(-H / 2 + 3.4)},${r1(T * 0.5)} L${-H / 2},${r1(T * 0.38)}`;
    let x = -H / 2;
    for (let i = 0; i < n; i++) { const w = tws[i], tip = o.curve ? (i === 0 || i === n - 1 ? 2.5 : 0) : 0; d += ` L${r1(x)},${3 + tip} Q${r1(x)},${tip} ${r1(x + w / 2)},${tip} Q${r1(x + w)},${tip} ${r1(x + w)},${3 + tip}`; if (i < n - 1) { const deep = (o.midDeep && i === Math.floor(n / 2) - 1) ? T + o.midDeep : T; d += ` L${r1(x + w)},${deep} Q${r1(x + w + g / 2)},${deep + 2} ${r1(x + w + g)},${deep}`; } x += w + g; }
    const B = head + 28;
    d += ` L${H / 2},${T + 10} Q${H / 2},${head} 3,${head + 15} L3,${B + 2} L-3,${B + 2} L-3,${head + 15} Q${-H / 2},${head} ${-H / 2},${T + 10} Z`;
    return hS(B, L, 6, w1) + `<path d="${d}" fill="url(#s)"/><path d="M${r1(-H * 0.28)},${T + 5} Q${r1(-H * 0.3)},${head - 2} -1.4,${head + 13}" fill="none" stroke="${HI}" stroke-width="1.3"/>`;
  };
  const spoon = (L, rx, ry, w1, deep) => `<path d="M-2.4,${2 * ry - 2} L-3.4,${2 * ry + 28} L3.4,${2 * ry + 28} L2.4,${2 * ry - 2} Z" fill="url(#s)"/>` + hS(2 * ry + 26, L, 6.5, w1)
    + `<ellipse cx="0" cy="${ry}" rx="${rx}" ry="${ry}" fill="url(#s)"/>` + (deep ? `<ellipse cx="${r1(rx * 0.12)}" cy="${r1(ry * 1.08)}" rx="${r1(rx * 0.7)}" ry="${r1(ry * 0.7)}" fill="#cfcac1" stroke="none" opacity=".55"/>` : '')
    + `<path d="M${r1(-rx * 0.52)},${r1(ry * 1.25)} Q${r1(-rx * 0.55)},${r1(ry * 0.45)} ${r1(-rx * 0.08)},${r1(ry * 0.22)}" fill="none" stroke="${HI}" stroke-width="2.2"/>`;
  const C = {};
  C['kniv-middag'] = cut(240, tableKnife(240, 105, 19));
  C['gaffel-middag'] = cut(205, fork(205, 25, 38, 4, 56, 18));
  C['sked-soppa'] = cut(205, spoon(205, 22, 29, 18, true));
  C['kniv-forratt'] = cut(215, tableKnife(215, 92, 17));
  C['gaffel-forratt'] = cut(180, fork(180, 22, 33, 4, 50, 16));
  C['gaffel-fisk'] = cut(185, fork(185, 27, 24, 4, 44, 16, { notch: true, midDeep: 7 }));
  C['sked-dessert'] = cut(180, spoon(180, 16, 25, 16));
  C['gaffel-dessert'] = cut(160, fork(160, 19, 26, 3, 40, 14, { wide: true }));
  C['sked-kaffe'] = cut(125, spoon(125, 11, 16, 11));
  C['sked-servering'] = cut(260, spoon(260, 27, 41, 20, true));
  C['gaffel-ostron'] = cut(140, fork(140, 14, 17, 3, 30, 12, { wide: true, curve: true }));
  C['gaffel-snacka'] = cut(145, `<rect x="-1.6" y="34" width="3.2" height="40" fill="url(#s)"/>` + `<path d="M-4.5,0 L-4.5,30 Q-4.5,36 0,37 Q4.5,36 4.5,30 L4.5,0 L2,0 L2,28 L-2,28 L-2,0 Z" fill="url(#s)"/>` + hS(72, 145, 3.2, 10));
  // Snäcktång: fjädrande tång, två skålformade käftar som tillsammans bildar en oval runt snäckskalet.
  C['tang-snacka'] = cut(160, `<path d="M-3,60 C-12,90 -12,130 -5,158 L-1,158 C-6,130 -6,92 0,64 Z" fill="url(#s)"/><path d="M3,60 C12,90 12,130 5,158 L1,158 C6,130 6,92 0,64 Z" fill="url(#s)"/>`
    + `<circle cx="0" cy="156" r="6" fill="none" stroke="url(#s)" stroke-width="4"/><circle cx="0" cy="156" r="8" fill="none" stroke-width="0.7"/><circle cx="0" cy="156" r="4" fill="none" stroke-width="0.7"/>`
    + `<path d="M-1.4,4 C-20,6 -20,46 -2,52 L-2,64 L-5,64 L-5,56 C-26,50 -26,0 -1.4,-0.5 Z" fill="url(#s)"/><path d="M1.4,4 C20,6 20,46 2,52 L2,64 L5,64 L5,56 C26,50 26,0 1.4,-0.5 Z" fill="url(#s)"/>`
    + `<path d="M-14,16 Q-17,28 -13,40" fill="none" stroke="${HI}" stroke-width="1.6"/>`);
  // Hummerkrok: tunt spett med liten tvåudd i ena änden och en smal skopa i den andra.
  C['krok-hummer'] = cut(200, `<rect x="-1.8" y="16" width="3.6" height="164" rx="1.8" fill="url(#s)"/><path d="M-1.8,18 L-5.5,2 L-4,0 L-0.7,13 L0.7,13 L4,0 L5.5,2 L1.8,18 Z" fill="url(#s)"/>`
    + `<path d="M-1.8,176 C-6,180 -6,198 0,200 C6,198 6,180 1.8,176 Z" fill="url(#s)"/><path d="M-2,184 Q-2.5,192 0,196" fill="none" stroke="${HI}" stroke-width="1"/>`);
  // Hummertång: som en nötknäppare, två skänklar från ett gångjärn, tänder innanför käften.
  C['tang-hummer'] = cut(190, `<path d="M-3.5,10 C-13,50 -12,120 -8,190 L-1,190 C-4,120 -4,58 -0.8,14 Z" fill="url(#s)"/><path d="M3.5,10 C13,50 12,120 8,190 L1,190 C4,120 4,58 0.8,14 Z" fill="url(#s)"/>`
    + [24, 32, 40, 48].map((y) => `<path d="M-6,${y} l4.5,1.5 M6,${y} l-4.5,1.5" stroke-width="1"/>`).join('')
    + `<path d="M-10,110 L-6,110 M-10.5,126 L-6.2,126 M-10.6,142 L-6.4,142 M10,110 L6,110 M10.5,126 L6.2,126 M10.6,142 L6.4,142" stroke-width="0.8"/>`
    + `<circle cx="0" cy="8" r="6" fill="url(#s)"/><circle cx="0" cy="8" r="1.8" fill="${INK}" stroke="none"/>`);

  // ---------------- utskärningar ----------------
  const MD = '<defs><radialGradient id="m" cx=".4" cy=".35" r=".85"><stop offset="0" stop-color="#cf6467"/><stop offset=".7" stop-color="#a8424a"/><stop offset="1" stop-color="#8a3038"/></radialGradient>'
    + '<radialGradient id="ml" cx=".4" cy=".35" r=".85"><stop offset="0" stop-color="#d87a7a"/><stop offset="1" stop-color="#b4525a"/></radialGradient>'
    + '<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf2e4"/><stop offset="1" stop-color="#e6d3b6"/></linearGradient>'
    + '<linearGradient id="md" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c3a42"/><stop offset="1" stop-color="#76262e"/></linearGradient></defs>';
  const meat = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180">${MD}<ellipse cx="120" cy="170" rx="96" ry="6" fill="rgba(60,40,20,.12)"/><g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const marb = (pts, w = 1.3) => pts.map(([x, y, l]) => `<path d="M${x},${y} c${l * 0.3},-${l * 0.25} ${l * 0.6},${l * 0.25} ${l},0" fill="none" stroke="#f6e8dc" stroke-width="${w}" opacity=".85"/>`).join('');
  const many = (n, x0, y0, x1, y1, l, seed) => { const out = []; for (let i = 0; i < n; i++) { const a = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, b = Math.sin(i * 93.989 + seed * 12.233) * 24634.6345; out.push([r1(x0 + (a - Math.floor(a)) * (x1 - x0)), r1(y0 + (b - Math.floor(b)) * (y1 - y0)), l]); } return out; };
  const CUTS = {
    // Högrev: kraftig bit av flera muskler med tjocka fettsträngar och mycket marmorering.
    'utskarning-hogrev': ['Högrev', 'Chuck', meat(`<path d="M28,70 C34,42 90,30 150,32 C200,34 218,56 216,92 C214,130 190,156 130,158 C70,160 26,140 24,104 C23,88 25,78 28,70 Z" fill="url(#m)"/>`
      + `<path d="M70,36 C84,70 64,104 86,156 M150,34 C136,62 158,96 144,156 M86,104 C110,96 128,104 148,98 M148,98 C170,96 192,104 214,100" fill="none" stroke="#f3e6d2" stroke-width="4.5"/>`
      + marb(many(16, 34, 50, 206, 148, 9, 1)))],
    // Entrecôte: skiva med kärnmuskeln, fettögat och locket (ryggbiffens fortsättning) avskilt av en fettsträng, fettkant runt.
    'utskarning-entrecote': ['Entrecôte', 'Rib-eye', meat(`<path d="M44,100 C40,62 76,34 126,32 C176,30 214,56 212,96 C210,134 182,154 140,152 C112,151 96,142 76,144 C56,146 46,128 44,100 Z" fill="url(#f)"/>`
      + `<path d="M54,100 C51,68 82,44 126,42 C170,40 202,62 201,96 C200,128 176,143 140,142 C114,141 98,133 78,135 C62,137 56,122 54,100 Z" fill="url(#m)" stroke-width="1.4"/>`
      + `<path d="M60,84 C80,62 120,52 162,56 C182,58 194,66 200,78" fill="none" stroke="#f3e6d2" stroke-width="4.5"/>`
      + `<path d="M98,102 C100,92 114,90 120,98 C124,106 116,114 106,112 C100,110 97,107 98,102 Z" fill="url(#f)" stroke-width="1.3"/>`
      + marb(many(18, 60, 70, 196, 134, 8, 2)))],
    // Oxfilé: lång och avsmalnande, tjock huvuddel med sidmuskeln, smal spets, silverhinna.
    'utskarning-oxfile': ['Oxfilé', 'Fillet', meat(`<path d="M18,94 C18,64 46,54 82,58 C126,62 174,72 218,86 C230,90 230,100 218,104 C172,116 122,122 80,124 C42,126 18,118 18,94 Z" fill="url(#m)"/>`
      + `<path d="M28,70 C46,48 94,46 124,60 C96,68 60,74 30,84 Z" fill="url(#ml)" stroke-width="1.6"/>`
      + `<path d="M60,84 C110,78 160,84 204,92" fill="none" stroke="#e8eef0" stroke-width="4.5" opacity=".9"/>` + marb(many(5, 50, 96, 170, 112, 7, 3), 1))],
    // Fransyska: rund, kompakt och mager, tre muskler med tunna sömmar.
    'utskarning-fransyska': ['Fransyska', 'Thick flank', meat(`<path d="M40,98 C36,56 76,30 122,30 C170,30 206,58 204,98 C202,140 166,160 120,160 C74,160 44,138 40,98 Z" fill="url(#m)"/>`
      + `<path d="M120,32 C112,68 120,104 100,158 M118,96 C150,94 180,102 202,116" fill="none" stroke="#f3e6d2" stroke-width="3"/>` + marb(many(6, 60, 50, 190, 150, 8, 4), 1))],
    // Flankstek: platt och avlång med grova, parallella fibrer.
    'utskarning-flankstek': ['Flankstek', 'Flank', meat(`<clipPath id="c"><path d="M22,112 Q30,84 62,66 L196,58 Q222,60 220,78 L196,118 Q188,128 168,128 L44,132 Q20,130 22,112 Z"/></clipPath>`
      + `<path d="M22,112 Q30,84 62,66 L196,58 Q222,60 220,78 L196,118 Q188,128 168,128 L44,132 Q20,130 22,112 Z" fill="url(#m)"/>`
      + `<g clip-path="url(#c)" stroke="#7a2830" stroke-width="1.6" opacity=".55">${[...Array(14)].map((_, i) => `<path d="M${50 + i * 13},54 l-26,84"/>`).join('')}</g>`)],
    // Bringa: platt bit med tjockt fettlager överst och fettskikt mellan musklerna.
    'utskarning-bringa': ['Bringa', 'Brisket', meat(`<path d="M30,72 L170,48 L216,72 L76,98 Z" fill="url(#f)"/><path d="M30,72 L76,98 L76,150 L30,124 Z" fill="url(#md)"/><path d="M76,98 L216,72 L216,126 L76,150 Z" fill="url(#m)"/>`
      + `<path d="M76,108 L216,82 M30,82 L76,108" fill="none" stroke="#f3e6d2" stroke-width="9"/><path d="M76,128 L216,104" fill="none" stroke="#f3e6d2" stroke-width="3" opacity=".9"/>`)],
    // Lägg: tvärskuren skiva med märgben i mitten och sena runt musklerna.
    'utskarning-lagg': ['Lägg', 'Shin', meat(`<circle cx="120" cy="94" r="72" fill="#e8d4b8"/><circle cx="120" cy="94" r="66" fill="url(#m)" stroke-width="1.4"/>`
      + `<path d="M120,72 C110,52 96,38 82,32 M142,88 C164,76 178,62 186,52 M132,114 C146,134 150,148 148,158 M98,106 C78,114 64,126 58,136" fill="none" stroke="#f3e6d2" stroke-width="3"/>`
      + `<circle cx="120" cy="94" r="22" fill="#f1e6d2"/><circle cx="120" cy="94" r="13" fill="#c98a4a" stroke-width="1.4"/>`)],
    // Rostbiff: mager, oval stek från höften med tunn fettkant, bunden med snöre.
    'utskarning-rostbiff': ['Rostbiff', 'Rump', meat(`<path d="M30,98 C30,62 74,46 120,46 C166,46 210,62 210,98 C210,134 166,150 120,150 C74,150 30,134 30,98 Z" fill="url(#m)"/>`
      + `<path d="M36,82 C52,58 90,48 128,48" fill="none" stroke="#f3e6d2" stroke-width="4"/>`
      + [72, 120, 168].map((x) => { const dx = (x - 120) * 0.18; return `<path d="M${x},${47 + Math.abs(x - 120) * 0.12} C${x + dx},80 ${x + dx},116 ${x},${149 - Math.abs(x - 120) * 0.12}" fill="none" stroke="#efe2c2" stroke-width="3.6"/>`; }).join('')
      + marb(many(5, 50, 80, 190, 130, 7, 5), 1))]
  };

  // ---------------- djuret: nötkreatur i profil, 1000 × 600 ----------------
  const CUT_COL = { 'utskarning-hogrev': '#c58a2e', 'utskarning-entrecote': '#9e3b2c', 'utskarning-rostbiff': '#6e2a24', 'utskarning-oxfile': '#e3b04a', 'utskarning-fransyska': '#4f6b45', 'utskarning-flankstek': '#6f5a74', 'utskarning-bringa': '#2f4b6e', 'utskarning-lagg': '#8a6446' };
  const SIL = 'M182,148 C210,138 240,142 268,146 C300,150 325,154 345,153 C420,152 520,156 600,157 C660,158 700,156 735,150 C770,144 800,150 830,156 C855,160 872,164 884,170 C902,182 910,220 908,262 C906,300 898,340 884,372 C874,395 870,412 872,432 C874,470 870,500 868,528 L872,560 L838,562 L840,530 C842,500 840,470 836,440 C830,420 818,410 806,404 C790,398 772,396 752,400 C700,408 620,414 540,414 C480,414 440,410 418,404 C412,430 410,470 410,526 L414,560 L378,562 L378,528 C376,490 372,456 366,430 C360,418 348,412 334,410 C306,406 284,394 268,378 C248,356 228,330 214,312 C200,300 184,298 168,300 C150,306 132,314 114,316 C100,317 88,312 82,302 C76,292 76,280 82,272 C90,262 100,254 110,244 C126,224 142,196 158,172 C166,160 172,152 182,148 Z';
  const FAR = 'M430,392 C436,440 440,490 442,528 L446,560 L474,560 L470,528 C468,486 464,440 458,396 Z M790,398 C798,440 804,490 804,528 L806,560 L834,560 L832,528 C830,484 826,440 818,402 Z';
  const REG = [
    ['utskarning-hogrev', [[290, 130], [445, 130], [445, 288], [322, 292], [290, 250]]],
    ['utskarning-entrecote', [[445, 130], [560, 130], [560, 272], [445, 288]]],
    ['utskarning-rostbiff', [[700, 130], [845, 130], [845, 236], [790, 258], [700, 262]]],
    ['utskarning-oxfile', [[575, 270], [700, 262], [760, 258], [762, 284], [700, 292], [575, 296]]],
    ['utskarning-fransyska', [[762, 284], [818, 262], [852, 330], [840, 398], [806, 404], [782, 350]]],
    ['utskarning-flankstek', [[618, 344], [770, 330], [800, 400], [752, 400], [640, 413]]],
    ['utskarning-bringa', [[262, 340], [442, 326], [446, 412], [418, 404], [334, 410], [296, 396]]],
    ['utskarning-lagg', [[356, 426], [422, 426], [420, 500], [366, 500]]],
    ['utskarning-lagg', [[832, 432], [884, 432], [878, 500], [838, 500]]]
  ];
  const SEAMS = [[[290, 130], [290, 250], [322, 292], [262, 340]], [[322, 292], [445, 288], [560, 272], [575, 270]], [[560, 130], [560, 272]], [[700, 130], [700, 262]], [[845, 236], [900, 228]], [[700, 292], [618, 344]], [[442, 326], [618, 344]], [[782, 350], [770, 330]]];
  const CUT_POS = { 'utskarning-hogrev': [368, 212], 'utskarning-entrecote': [502, 208], 'utskarning-rostbiff': [770, 196], 'utskarning-oxfile': [668, 280], 'utskarning-fransyska': [812, 330], 'utskarning-flankstek': [708, 375], 'utskarning-bringa': [362, 370], 'utskarning-lagg': [392, 462] };
  function animal(hl) {
    const pts = (P) => P.map((p) => p.join(',')).join(' ');
    const regs = REG.map(([id, P]) => { const on = !hl || hl === id; return `<polygon points="${pts(P)}" fill="${on ? CUT_COL[id] : '#e6d9c0'}" stroke="#fbf4e6" stroke-width="3" stroke-linejoin="round" data-cut="${id}"/>`; }).join('');
    const seams = SEAMS.map((P) => `<polyline points="${pts(P)}" fill="none" stroke="#fbf4e6" stroke-width="3" stroke-linejoin="round"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600"><defs><clipPath id="sil"><path d="${SIL}"/></clipPath><linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e9d6"/><stop offset="1" stop-color="#e2d3b8"/></linearGradient></defs>`
      + `<ellipse cx="560" cy="566" rx="360" ry="12" fill="rgba(60,40,20,.12)"/>`
      + `<path d="${FAR}" fill="#cbbb9d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M442,540 L474,540 L474,560 L446,560 Z M804,540 L834,540 L834,560 L806,560 Z" fill="${INK}"/>`
      + `<path d="M884,172 C904,200 914,260 910,330 C908,370 904,396 900,412" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M900,402 C886,424 888,452 902,460 C916,452 916,424 906,404 Z" fill="${INK}"/>`
      + `<path d="${SIL}" fill="url(#bd)"/><g clip-path="url(#sil)">${regs}${seams}<rect x="330" y="540" width="560" height="40" fill="${INK}"/></g>`
      + `<path d="${SIL}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`
      + `<path d="M196,150 C210,136 232,128 252,132 C240,142 224,152 206,160 Z" fill="#dccdb0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M268,378 C290,382 312,392 330,404" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/><path d="M752,400 C770,392 790,392 806,404" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/>`
      + `<ellipse cx="150" cy="206" rx="7" ry="5.5" fill="${INK}"/><path d="M140,198 Q150,193 160,199" fill="none" stroke="${INK}" stroke-width="2"/>`
      + `<path d="M86,280 C90,276 96,277 98,282" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M90,305 Q100,309 112,307" fill="none" stroke="${INK}" stroke-width="2"/></svg>`;
  }
  const BLOB = {}, blobUrl = (k, svg) => BLOB[k] || (BLOB[k] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })));

  const NAMES = {
    'kniv-kock': ['Kockkniv', "Chef's knife"], 'kniv-tranchering': ['Trancherkniv', 'Carving knife'], 'kniv-file': ['Filékniv', 'Filleting knife'], 'kniv-urbening': ['Urbeningskniv', 'Boning knife'],
    'kniv-skal': ['Skalkniv', 'Paring knife'], 'kniv-brod': ['Brödkniv', 'Bread knife'], 'kniv-ost-hard': ['Ostkniv för hårdost', 'Hard cheese knife'], 'kniv-ost-mjuk': ['Ostkniv för mjukost', 'Soft cheese knife'],
    'kniv-ost-bla': ['Ostkniv för blåmögelost', 'Blue cheese knife'], 'kniv-smor': ['Smörkniv', 'Butter knife'], 'kniv-fisk': ['Fiskkniv', 'Fish knife'], 'kniv-biff': ['Biffkniv', 'Steak knife'],
    'kniv-middag': ['Middagskniv', 'Dinner knife'], 'gaffel-middag': ['Middagsgaffel', 'Dinner fork'], 'sked-soppa': ['Soppsked', 'Soup spoon'], 'kniv-forratt': ['Förrättskniv', 'Starter knife'],
    'gaffel-forratt': ['Förrättsgaffel', 'Starter fork'], 'gaffel-fisk': ['Fiskgaffel', 'Fish fork'], 'sked-dessert': ['Dessertsked', 'Dessert spoon'], 'gaffel-dessert': ['Dessertgaffel', 'Pastry fork'],
    'sked-kaffe': ['Kaffesked', 'Coffee spoon'], 'sked-servering': ['Serveringssked', 'Serving spoon'], 'gaffel-ostron': ['Ostrongaffel', 'Oyster fork'], 'gaffel-snacka': ['Snäckgaffel', 'Snail fork'],
    'tang-snacka': ['Snäcktång', 'Snail tongs'], 'krok-hummer': ['Hummerkrok', 'Lobster pick'], 'tang-hummer': ['Hummertång', 'Lobster cracker']
  };
  Object.entries(K).forEach(([id, svg]) => { D.ITEMS[id] = { group: 'kniv', sv: NAMES[id][0], en: NAMES[id][1], svg, frame: 'liggande, 360 × 68 mm (y 20–88)' }; });
  Object.entries(C).forEach(([id, svg]) => { D.ITEMS[id] = { group: 'bestick', sv: NAMES[id][0], en: NAMES[id][1], svg, frame: 'stående, 64 × 280 mm (x 13–77)' }; });
  Object.entries(CUTS).forEach(([id, [sv, en, svg]]) => { D.ITEMS[id] = { group: 'utskarning', sv, en, svg, frame: '240 × 180' }; });
  Object.keys(D.ITEMS).forEach((id) => { if (id.startsWith('glas-')) Object.assign(D.ITEMS[id], { group: 'glas', frame: '200 × 300' }); });
  D.GROUPS = [
    { id: 'kniv', sv: 'Knivar', en: 'Knives', ids: Object.keys(K) },
    { id: 'bestick', sv: 'Bestick', en: 'Cutlery', ids: Object.keys(C) },
    { id: 'glas', sv: 'Glas', en: 'Glasses', ids: ['glas-bordeaux', 'glas-bourgogne', 'glas-vitvin', 'glas-flute', 'glas-coupe', 'glas-sherry', 'glas-portvin', 'glas-avec', 'glas-ol', 'glas-vatten'] },
    { id: 'utskarning', sv: 'Utskärningar', en: 'Beef cuts', ids: Object.keys(CUTS) }
  ];
  D.CUT_COL = CUT_COL; D.CUT_POS = CUT_POS; D.LAGG_HIND = [858, 466]; D.animal = animal; D.animalUrl = (hl) => blobUrl('__animal-' + (hl || 'alla'), animal(hl));
  D.url = (id) => blobUrl('item-' + id, D.ITEMS[id] ? D.ITEMS[id].svg : '');
  D.samlingReady = true; window.dispatchEvent(new Event('d13bild-ready'));
})();
