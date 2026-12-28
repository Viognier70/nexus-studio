/* D22 – Vägen mot stjärnan, version 2. Kartan ritas som en SVG i viewBox 1100 × 430 och ligger i en panel
   bredvid menyraden. render(state) ger panelens HTML. Lägen: fore, foodtruck, vinbar, bistro. */
(function () {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const FMT = { d1200: [1200, 650], d1280: [1280, 720] };
  const CHROME = { top: 175, side: 90 }; // samma mått som D21 (Anders, 1200 × 650). FLAGGAD: Code skickar exakta mått.
  const ORDER = ['foodtruck', 'vinbar', 'bistro', 'restaurang', 'stjarnkrog'];
  const POS = { foodtruck: [560, 316], vinbar: [690, 282], bistro: [790, 235], restaurang: [900, 195], stjarnkrog: [1025, 148] };
  const HOUSE = [262, 305];
  const P = { paper: '#f3e6cc', paper2: '#ead9b8', ink: '#3a2a1f', ink2: '#6b5442', gold: '#c9922f', goldL: '#e8b95a', water: '#a9cbd5', waterL: '#c4dde3', shore: '#86afbb',
    hill: '#c3d09f', hillD: '#a9ba82', tree: '#6f8f5a', treeD: '#56744a', mount: '#b8b0a2', mountL: '#d8d1c3', mountS: '#9d9486', road: '#b8996a', roadL: '#ead8b4',
    sil: '#bfae8d', silL: '#a39070', fog: '#fbf6ec' };
  const font = "Figtree, Arial, sans-serif", serif = "'Young Serif', Georgia, serif";
  let _cv; function tw(text, size, weight, fam) { try { _cv = _cv || document.createElement('canvas'); const c = _cv.getContext('2d'); c.font = `${weight || 400} ${size}px ${fam || font}`; return c.measureText(text).width * (fam === serif ? 1.12 : 1.06); } catch (e) { return text.length * size * 0.56; } }

  // ---------- byggnaderna (mitt x, mark y) ----------
  function maltidensHus(x, y, lit) {
    // Sevillapaviljongen: stort mörkt tak på raka stammar av trä med gula grenar, glasad fasad; Måltidens hus som en låg byggnad bakom
    let s = `<g>`;
    s += `<rect x="${x - 6}" y="${y - 30}" width="54" height="30" fill="#f2ece0" stroke="${P.ink2}" stroke-width="1.2"/>`; // Måltidens hus bakom, ljus
    s += `<path d="M${x - 9},${y - 30} L${x + 51},${y - 30} L${x + 44},${y - 40} L${x - 2},${y - 40} Z" fill="#5a524a" stroke="${P.ink2}" stroke-width="1"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${x + 2 + i * 11}" y="${y - 24}" width="6" height="9" fill="${lit ? '#f6d98a' : '#c9d9de'}" stroke="${P.ink2}" stroke-width=".6"/>`;
    s += `<rect x="${x - 36}" y="${y - 26}" width="44" height="26" fill="#cfe1e6" stroke="${P.ink2}" stroke-width="1"/>`; // glasad paviljong
    [-33, -19, -5, 6].forEach((dx) => { s += `<rect x="${x + dx}" y="${y - 30}" width="3" height="30" fill="#c8642e"/>`; s += `<path d="M${x + dx + 1.5},${y - 22} L${x + dx - 3},${y - 31} M${x + dx + 1.5},${y - 22} L${x + dx + 6},${y - 31}" stroke="#e2b83c" stroke-width="1.6" stroke-linecap="round"/>`; });
    s += `<path d="M${x - 44},${y - 31} L${x + 14},${y - 31} L${x + 10},${y - 37} L${x - 40},${y - 37} Z" fill="#3f3832" stroke="${P.ink}" stroke-width="1"/>`; // paviljongens tak
    s += `<path d="M${x - 48},${y} L${x + 52},${y}" stroke="${P.ink2}" stroke-width="1.4"/>`;
    return s + '</g>';
  }
  function foodtruck(x, y, m) {
    const c = m === 'lit' ? { body: '#c8642e', cab: '#e8b95a', aw: '#f4efe4', aw2: '#c8642e', win: '#f6d98a', line: P.ink } : { body: P.sil, cab: P.sil, aw: P.sil, aw2: P.silL, win: P.silL, line: P.silL };
    return `<g><rect x="${x - 24}" y="${y - 22}" width="34" height="18" rx="2" fill="${c.body}" stroke="${c.line}" stroke-width="1.2"/><path d="M${x + 10},${y - 4} L${x + 10},${y - 16} L${x + 18},${y - 16} L${x + 23},${y - 9} L${x + 23},${y - 4} Z" fill="${c.cab}" stroke="${c.line}" stroke-width="1.2"/>`
      + `<rect x="${x - 18}" y="${y - 18}" width="22" height="8" fill="${c.win}" stroke="${c.line}" stroke-width=".8"/>`
      + `<path d="M${x - 26},${y - 22} L${x + 8},${y - 22} L${x + 5},${y - 27} L${x - 23},${y - 27} Z" fill="${c.aw}" stroke="${c.line}" stroke-width="1"/>` + [0, 1, 2, 3].map((i) => `<path d="M${x - 22 + i * 8},${y - 27} L${x - 25 + i * 8},${y - 22} L${x - 21 + i * 8},${y - 22} L${x - 18 + i * 8},${y - 27} Z" fill="${c.aw2}"/>`).join('')
      + `<circle cx="${x - 15}" cy="${y - 3}" r="4" fill="${c.line}"/><circle cx="${x + 15}" cy="${y - 3}" r="4" fill="${c.line}"/></g>`;
  }
  function vinbar(x, y, m) {
    const lit = m === 'lit', f = lit ? '#efe3cf' : P.sil, r = lit ? '#8a3a2a' : P.silL, l = lit ? P.ink : P.silL;
    return `<g><rect x="${x - 17}" y="${y - 22}" width="34" height="22" fill="${f}" stroke="${l}" stroke-width="1.2"/><path d="M${x - 21},${y - 22} L${x},${y - 36} L${x + 21},${y - 22} Z" fill="${r}" stroke="${l}" stroke-width="1.2"/>`
      + `<rect x="${x - 4}" y="${y - 12}" width="8" height="12" fill="${lit ? '#6b3f2a' : P.silL}"/><rect x="${x - 14}" y="${y - 17}" width="7" height="7" fill="${lit ? '#f6d98a' : P.silL}"/><rect x="${x + 7}" y="${y - 17}" width="7" height="7" fill="${lit ? '#f6d98a' : P.silL}"/>`
      + `<path d="M${x - 3},${y - 31} h6 c0,4 -1.5,5 -3,5 s-3,-1 -3,-5 z M${x},${y - 26} v3" fill="${lit ? '#8a2f3a' : P.paper}" stroke="${lit ? P.ink : P.paper}" stroke-width=".8"/></g>`;
  }
  function bistro(x, y, m) {
    const lit = m === 'lit', f = lit ? '#f1e6d2' : P.sil, l = lit ? P.ink : P.silL;
    let s = `<g><rect x="${x - 20}" y="${y - 26}" width="40" height="26" fill="${f}" stroke="${l}" stroke-width="1.2"/><rect x="${x - 22}" y="${y - 31}" width="44" height="5" fill="${lit ? '#4f4038' : P.silL}"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${x - 20 + i * 8},${y - 26} l8,0 l0,5 l-8,0 z" fill="${lit ? (i % 2 ? '#f4efe4' : '#4f6b45') : (i % 2 ? P.sil : P.silL)}" stroke="${l}" stroke-width=".5"/>`;
    s += `<rect x="${x - 15}" y="${y - 17}" width="10" height="9" fill="${lit ? '#f6d98a' : P.silL}"/><rect x="${x + 2}" y="${y - 17}" width="12" height="17" fill="${lit ? '#6b3f2a' : P.silL}"/>`;
    s += `<circle cx="${x - 28}" cy="${y - 4}" r="4" fill="${lit ? '#fffaf0' : P.sil}" stroke="${l}" stroke-width=".8"/><circle cx="${x + 28}" cy="${y - 4}" r="4" fill="${lit ? '#fffaf0' : P.sil}" stroke="${l}" stroke-width=".8"/>`;
    return s + '</g>';
  }
  function restaurang(x, y, m) {
    const lit = m === 'lit', f = lit ? '#efe2cb' : P.sil, l = lit ? P.ink : P.silL, w = lit ? '#f6d98a' : P.silL;
    let s = `<g><rect x="${x - 27}" y="${y - 32}" width="54" height="32" fill="${f}" stroke="${l}" stroke-width="1.2"/><path d="M${x - 31},${y - 32} L${x - 22},${y - 44} L${x + 22},${y - 44} L${x + 31},${y - 32} Z" fill="${lit ? '#5a3e33' : P.silL}" stroke="${l}" stroke-width="1.2"/><rect x="${x + 12}" y="${y - 52}" width="6" height="10" fill="${lit ? '#5a3e33' : P.silL}"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${x - 22 + i * 12}" y="${y - 27}" width="7" height="8" fill="${w}"/>`;
    s += `<rect x="${x - 5}" y="${y - 14}" width="10" height="14" fill="${lit ? '#6b3f2a' : P.silL}"/>`;
    return s + '</g>';
  }
  function stjarnkrog(x, y, m) {
    const lit = m === 'lit', f = lit ? '#f6efe0' : '#e9dfcb', l = lit ? P.ink : '#cbbd9f';
    let s = `<g><rect x="${x - 18}" y="${y - 24}" width="36" height="24" fill="${f}" stroke="${l}" stroke-width="1.2"/><path d="M${x - 21},${y - 24} L${x},${y - 34} L${x + 21},${y - 24} Z" fill="${lit ? '#4f4038' : '#d9cdb4'}" stroke="${l}" stroke-width="1.2"/>`;
    [-11, 0, 11].forEach((dx) => { s += `<path d="M${x + dx - 3},${y - 4} v-9 a3,3 0 0 1 6,0 v9 z" fill="${lit ? '#f6d98a' : '#efe1b8'}"/>`; });
    return s + '</g>';
  }
  const DRAW = { foodtruck, vinbar, bistro, restaurang, stjarnkrog };

  function star(x, y, r) {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ',' + (y + rr * Math.sin(a)).toFixed(1); }
    return d + 'Z';
  }
  function tree(x, y, s) { s = s || 1; return `<path d="M${x},${y - 22 * s} L${x + 8 * s},${y - 4 * s} L${x - 8 * s},${y - 4 * s} Z" fill="${P.tree}"/><path d="M${x},${y - 30 * s} L${x + 6 * s},${y - 15 * s} L${x - 6 * s},${y - 15 * s} Z" fill="${P.treeD}"/><rect x="${x - 1.2 * s}" y="${y - 4 * s}" width="${2.4 * s}" height="${4 * s}" fill="#6b5442"/>`; }
  function compass(x, y, r) {
    let s = `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${P.paper}" stroke="${P.ink2}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="${r * 0.78}" fill="none" stroke="${P.ink2}" stroke-width=".6"/>`;
    s += `<path d="M${x},${y - r * 0.95} L${x + r * 0.16},${y} L${x},${y + r * 0.95} L${x - r * 0.16},${y} Z" fill="${P.ink2}"/><path d="M${x - r * 0.95},${y} L${x},${y - r * 0.16} L${x + r * 0.95},${y} L${x},${y + r * 0.16} Z" fill="#9a8468"/>`;
    s += `<path d="M${x},${y - r * 0.95} L${x + r * 0.16},${y} L${x - r * 0.16},${y} Z" fill="${P.gold}"/>`;
    s += `<text x="${x}" y="${y - r - 4}" font-family="${font}" font-size="11" font-weight="800" fill="${P.ink2}" text-anchor="middle">N</text></g>`;
    return s;
  }
  function pill(x, y, text, kind, anchor) {
    const w = tw(text, 11, 800) + 16, h = 18, x0 = anchor === 'middle' ? x - w / 2 : x;
    const st = { din: ['#c9922f', '#fff8e8'], next: ['#3a2a1f', '#f3e6cc'], here: ['#a33b28', '#fff8e8'] }[kind];
    return `<rect x="${x0}" y="${y - 13}" width="${w}" height="${h}" rx="9" fill="${st[0]}"/><text x="${x0 + w / 2}" y="${y}" font-family="${font}" font-size="11" font-weight="800" fill="${st[1]}" text-anchor="middle">${esc(text)}</text>`;
  }

  function mapSvg(state, L, S, A) {
    const cur = { fore: -1, foodtruck: 0, vinbar: 1, bistro: 2 }[state];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 430" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block">`;
    s += `<defs><radialGradient id="glow" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
      <radialGradient id="litg" r=".5"><stop offset="0" stop-color="#ffd877" stop-opacity=".75"/><stop offset="1" stop-color="#ffd877" stop-opacity="0"/></radialGradient>
      <linearGradient id="fog" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${P.fog}" stop-opacity="0"/><stop offset=".35" stop-color="${P.fog}" stop-opacity=".78"/><stop offset="1" stop-color="${P.fog}" stop-opacity=".9"/></linearGradient>
      <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#efe0c2"/><stop offset="1" stop-color="${P.paper}"/></linearGradient></defs>`;
    s += `<rect x="0" y="0" width="1100" height="430" rx="14" fill="url(#sky)"/>`;
    // berg: fyra fristående toppar, inga överlapp; passet mellan de två högra
    const mount = (pts, snow) => `<path d="${pts}" fill="${P.mount}" stroke="${P.mountS}" stroke-width="1.2" stroke-linejoin="round"/>` + (snow ? `<path d="${snow}" fill="${P.mountL}"/>` : '');
    s += mount('M700,152 L752,78 L800,152 Z', 'M752,78 L764,95 L756,92 L748,98 L741,94 Z');
    s += mount('M800,152 L848,62 L888,152 Z', 'M848,62 L861,86 L851,82 L843,90 L836,84 Z');
    s += mount('M888,152 L955,30 L1005,152 Z', 'M955,30 L971,58 L960,53 L950,62 L942,54 Z');
    s += mount('M1045,152 L1080,35 L1100,62 L1100,152 Z', 'M1080,35 L1090,52 L1082,50 L1075,56 L1072,50 Z');
    s += `<path d="M1005,152 L1045,152 L1040,138 L1010,138 Z" fill="${P.mountL}" stroke="${P.mountS}" stroke-width="1"/>`; // passet
    // fåglar
    s += [[660, 96, 1], [688, 84, 0.8], [712, 100, 0.9]].map(([x, y, k]) => `<path d="M${x - 6 * k},${y} q${3 * k},${-4 * k} ${6 * k},0 q${3 * k},${-4 * k} ${6 * k},0" fill="none" stroke="${P.ink2}" stroke-width="1.2" stroke-linecap="round"/>`).join('');
    // sjön
    s += `<path d="M20,235 C60,215 150,220 185,250 C205,268 200,300 215,318 C240,340 300,345 360,343 C410,342 455,346 470,362 C485,380 470,405 430,412 C340,422 160,424 60,418 C25,415 15,390 17,360 C19,320 10,262 20,235 Z" fill="${P.water}" stroke="${P.shore}" stroke-width="1.6"/>`;
    s += `<path d="M80,300 q10,-4 20,0 M130,370 q10,-4 20,0 M300,385 q10,-4 20,0 M60,350 q8,-3 16,0" fill="none" stroke="${P.waterL}" stroke-width="1.6" stroke-linecap="round"/>`;
    // kullen under kunskapsvägen
    s += `<path d="M305,318 C340,250 380,190 420,182 C462,176 505,240 548,312 Z" fill="${P.hill}" stroke="${P.hillD}" stroke-width="1.2"/>`;
    // träd
    [[45, 205], [70, 198], [98, 206], [120, 196], [345, 300], [505, 300], [895, 402], [920, 394], [945, 406], [970, 398], [995, 408]].forEach(([x, y]) => { s += tree(x, y, 0.85); });
    // vägen uppåt
    const road = 'M572,312 C620,302 650,295 690,284 C740,270 735,248 790,237 C840,226 860,210 900,197 C950,182 985,165 1025,150';
    s += `<path d="${road}" fill="none" stroke="${P.road}" stroke-width="8" stroke-linecap="round"/><path d="${road}" fill="none" stroke="${P.roadL}" stroke-width="4" stroke-linecap="round"/>`;
    // stigarna från huset till foodtrucken
    const done = cur >= 0, pathOp = done ? 0.45 : 1;
    s += `<g opacity="${pathOp}"><path d="M300,296 C330,250 375,195 420,186 C462,180 505,240 548,306" fill="none" stroke="${P.gold}" stroke-width="4.5" stroke-linecap="round"/>`;
    s += `<path d="M300,312 C340,325 420,326 470,330 C510,333 535,330 548,322" fill="none" stroke="${P.ink2}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>`;
    s += `<text x="420" y="152" font-family="${serif}" font-size="15" fill="#8a5f1a" text-anchor="middle">${esc(L(S.knowledge))}</text><text x="420" y="170" font-family="${font}" font-size="11.5" font-weight="600" fill="${P.ink2}" text-anchor="middle">${esc(L(S.knowledgeLine))}</text>`;
    s += `<text x="500" y="396" font-family="${serif}" font-size="15" fill="${P.ink}">${esc(L(S.shortcut))}</text><text x="500" y="413" font-family="${font}" font-size="11.5" font-weight="600" fill="${P.ink2}">${esc(L(S.shortcutLine))}</text></g>`;
    // Måltidens hus
    s += maltidensHus(HOUSE[0], HOUSE[1], cur < 0);
    s += `<text x="${HOUSE[0]}" y="${HOUSE[1] + 15}" font-family="${font}" font-size="11.5" font-weight="700" fill="${P.ink2}" text-anchor="middle">${esc(L(S.house))}</text>`;
    // stjärnkrogens glöd bakom dimman
    const sk = POS.stjarnkrog;
    s += `<circle cx="${sk[0]}" cy="${sk[1] - 52}" r="40" fill="url(#glow)" opacity="${cur >= 2 ? 0.95 : 0.75}"/><path d="${star(sk[0], sk[1] - 52, 9)}" fill="#f5c84c" stroke="#d9a630" stroke-width="1"/>`;
    s += stjarnkrog(sk[0], sk[1] - 10, 'sil');
    // dimman efter restaurangen
    s += `<path d="M945,8 L1100,8 L1100,210 C1060,215 1010,205 975,190 C955,170 945,120 945,8 Z" fill="url(#fog)"/>`;
    s += `<text x="${sk[0]}" y="${sk[1] - 74}" font-family="${serif}" font-size="13" fill="#7b6a54" text-anchor="middle" opacity="${cur >= 2 ? 0.95 : 0.75}">${esc(L(S.steps.stjarnkrog))}</text>`;
    // stegen
    const CARD = { foodtruck: [585, 334, 'start'], vinbar: [706, 292, 'start'], bistro: [815, 245, 'start'], restaurang: [880, 156, 'end'] };
    ['foodtruck', 'vinbar', 'bistro', 'restaurang'].forEach((k, i) => {
      const [x, y] = POS[k];
      const past = i < cur, mode = i <= cur ? 'lit' : 'sil', isNext = i === cur + 1, far = i > cur + 1;
      const op = far ? 0.6 : 1;
      let g = `<g opacity="${past ? 0.8 : op}">`;
      if (mode === 'lit' && !past) g += `<circle cx="${x}" cy="${y - 14}" r="44" fill="url(#litg)"/>`;
      g += DRAW[k](x, y, mode);
      if (isNext && mode !== 'lit') g += `<path d="M${x - 34},${y + 3} L${x + 34},${y + 3}" stroke="${P.ink}" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/>`;
      // kortet med namn, märkning och krav
      const [cx, cy, an] = CARD[k];
      const name = L(S.steps[k]);
      const tag = past ? '' : mode === 'lit' ? L(S.yours) : isNext ? L(S.next) : '';
      const req = mode === 'lit' ? '' : L(S.req[k]).replace('{amount}', A[k] || '');
      const nw = tw(name, 14.5, 400, serif), w = Math.max(nw + (tag ? tw(tag, 11, 800) + 32 : 0), req ? tw(req, 11.5, 600) : 0) + 20, h = req ? 38 : 24;
      const x0 = an === 'end' ? cx - w : cx;
      g += `<rect x="${x0}" y="${cy}" width="${w}" height="${h}" rx="8" fill="${mode === 'lit' && !past ? '#fff6df' : '#fbf4e4'}" stroke="${mode === 'lit' && !past ? P.gold : isNext ? P.ink2 : '#cdbd9f'}" stroke-width="${(mode === 'lit' && !past) || isNext ? 1.6 : 1}"/>`;
      g += `<text x="${x0 + 10}" y="${cy + 17}" font-family="${serif}" font-size="14.5" fill="${P.ink}">${esc(name)}</text>`;
      if (tag) g += pill(x0 + 24 + nw, cy + 16, tag, mode === 'lit' ? 'din' : 'next');
      if (req) g += `<text x="${x0 + 10}" y="${cy + 31}" font-family="${font}" font-size="11.5" font-weight="600" fill="${P.ink2}">${esc(req)}</text>`;
      g += '</g>';
      s += g;
    });
    // Du är här
    if (cur < 0) { const [x, y] = HOUSE; s += `<path d="M${x - 8},${y - 44} L${x},${y - 34} L${x + 8},${y - 44}" fill="#a33b28"/><circle cx="${x}" cy="${y - 52}" r="9" fill="#a33b28" stroke="#fff8e8" stroke-width="2"/>` + pill(x, y - 68, L(S.here), 'here', 'middle'); }
    s += compass(1052, 382, 26);
    s += `<rect x="1.5" y="1.5" width="1097" height="427" rx="14" fill="none" stroke="#c9b48e" stroke-width="3"/>`;
    return s + '</svg>';
  }

  function render(st) {
    const S = window.D22_STR, lang = st.lang === 'en' ? 'en' : 'sv', L = (o) => o[lang];
    const [w, h] = FMT[st.fmt], k = Math.min((w - CHROME.side) / 1110, (h - CHROME.top) / 475);
    const css = `<style>
.d22{position:absolute;inset:0;font-family:Figtree,system-ui,sans-serif;color:#2a1c13;background:#1a120d;overflow:hidden}
.d22 *{box-sizing:border-box}
.d22 .top{position:absolute;left:0;right:0;top:0;height:${CHROME.top}px;background:repeating-linear-gradient(135deg,#3a2a1f 0 10px,#33251b 10px 20px);display:flex;align-items:flex-start;justify-content:space-between;padding:16px 18px;color:rgba(244,230,204,.55);font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.d22 .top b{color:rgba(215,162,76,.9)}
.d22 .side{position:absolute;left:0;top:${CHROME.top}px;bottom:0;width:${CHROME.side}px;background:#2c1e15;display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:18px;border-right:1px solid rgba(215,162,76,.35)}
.d22 .side i{width:30px;height:30px;border-radius:50%;border:2px solid rgba(244,230,204,.25)}
.d22 .side .on{display:flex;flex-direction:column;align-items:center;gap:4px;color:#f0cd82;font-size:11px;font-weight:800}
.d22 .side .on i{border-color:#d7a24c;background:#d7a24c}
.d22 .side span.lab{writing-mode:vertical-rl;transform:rotate(180deg);color:rgba(244,230,204,.45);font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin-top:auto;margin-bottom:16px}
.d22 .panel{position:absolute;left:${CHROME.side}px;right:0;top:${CHROME.top}px;bottom:0;background:#f5ead5;display:flex;flex-direction:column;padding:calc(10px*${k}) calc(16px*${k}) calc(12px*${k});gap:calc(8px*${k})}
.d22 .ph{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between}
.d22 .ph h1{margin:0;font-family:'Young Serif',Georgia,serif;font-weight:400;font-size:calc(24px*${k});color:#2a1c13}
.d22 .close{display:inline-flex;align-items:center;gap:8px;height:calc(36px*${k});padding:0 calc(14px*${k});border-radius:10px;border:2px solid #b8862f;background:#fffaf0;font-weight:800;font-size:calc(14px*${k});color:#2a1c13;cursor:pointer}
.d22 .close svg{width:calc(14px*${k});height:calc(14px*${k})}
.d22 .map{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
.d22 .map > div{height:100%;aspect-ratio:1100/430;max-width:100%}
</style>`;
    const side = `<div class="side"><i></i><i></i><div class="on"><i></i>${esc(L(S.ui.mapBtn))}</div><i></i><span class="lab">${esc(L(S.ui.menu))}</span></div>`;
    const top = `<div class="top"><span>${esc(L(S.ui.topPanel))} · ${esc(L(S.ui.outside))}</span><b>D22 · ${esc(L(S.states[st.state]))}</b></div>`;
    const panel = `<div class="panel"><div class="ph"><h1>${esc(L(S.title))}</h1><span class="close" data-act="close"><svg viewBox="0 0 14 14"><path d="M2 2 L12 12 M12 2 L2 12" stroke="#2a1c13" stroke-width="2.4" stroke-linecap="round"/></svg>${esc(L(S.close))}</span></div><div class="map"><div>${mapSvg(st.state, L, S, window.D22_AMOUNTS)}</div></div></div>`;
    return { html: `<div class="d22">${css}${top}${side}${panel}</div>`, w, h };
  }
  window.D22 = { render, FMT, STATES: ['fore', 'foodtruck', 'vinbar', 'bistro'] };
})();
