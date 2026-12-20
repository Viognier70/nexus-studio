/* D19 – Byns människor. Ritmotor för figurerna i D14a:s och D18:s tecknade stil.
   Samma figur kan ritas framifrån (front), från sidan (side, vänd åt höger) och ovanifrån (top).
   Enheter: en vuxen är 100 enheter lång när s = 1 och p.h = 1. (x, y) är punkten mellan fötterna.
   Ingen text i bilderna. Inga hjälmar och inga uniformsfärger: huvudbonader har synligt hår under, tofs eller skärm. */
(function () {
  const RADAR = { student: '#1f5aa8', medel: '#8a4f0a', hog: '#5b2a7a' };
  const INK = '#2a1c13';
  const f1 = (n) => (Math.round(n * 10) / 10).toString();
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const m = (c) => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1); };
  const ln = (x1, y1, x2, y2, c, w) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round"/>`;
  const ci = (x, y, r, c, ex) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}" ${ex || ''}/>`;
  const el = (x, y, rx, ry, c, ex) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}" ${ex || ''}/>`;
  const pa = (d, c, ex) => `<path d="${d}" fill="${c}" ${ex || ''}/>`;
  const pg = (pts, c, ex) => `<polygon points="${pts.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' ')}" fill="${c}" ${ex || ''}/>`;
  const rr = (x, y, w, h, r, c, ex) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="${c}" ${ex || ''}/>`;

  /* ---------- Hår och huvudbonad, framifrån ---------- */
  function hairBack(p, cx, cy, r) {
    const c = p.hairCol;
    if (p.hair === 'long') return pa(`M${f1(cx - r * 1.02)},${f1(cy - r * 0.3)} Q${f1(cx - r * 1.22)},${f1(cy + r * 1.5)} ${f1(cx - r * 0.7)},${f1(cy + r * 1.75)} L${f1(cx + r * 0.7)},${f1(cy + r * 1.75)} Q${f1(cx + r * 1.22)},${f1(cy + r * 1.5)} ${f1(cx + r * 1.02)},${f1(cy - r * 0.3)} Z`, c);
    if (p.hair === 'bob') return pa(`M${f1(cx - r * 1.06)},${f1(cy - r * 0.3)} L${f1(cx - r * 1.1)},${f1(cy + r * 0.75)} L${f1(cx + r * 1.1)},${f1(cy + r * 0.75)} L${f1(cx + r * 1.06)},${f1(cy - r * 0.3)} Z`, c);
    if (p.hair === 'pony') return pa(`M${f1(cx + r * 0.6)},${f1(cy - r * 0.6)} Q${f1(cx + r * 1.7)},${f1(cy + r * 0.2)} ${f1(cx + r * 1.15)},${f1(cy + r * 1.3)} Q${f1(cx + r * 1.05)},${f1(cy + r * 0.3)} ${f1(cx + r * 0.5)},${f1(cy)} Z`, c);
    return '';
  }
  function hairTop(p, cx, cy, r) {
    const c = p.hairCol; let o = '';
    const cap = `M${f1(cx - r * 1.02)},${f1(cy - r * 0.05)} Q${f1(cx - r * 1.06)},${f1(cy - r * 1.28)} ${f1(cx + r * 0.05)},${f1(cy - r * 1.2)} Q${f1(cx + r * 1.08)},${f1(cy - r * 1.22)} ${f1(cx + r * 1.02)},${f1(cy - r * 0.05)} Q${f1(cx + r * 0.85)},${f1(cy - r * 0.62)} ${f1(cx + r * 0.1)},${f1(cy - r * 0.7)} Q${f1(cx - r * 0.55)},${f1(cy - r * 0.48)} ${f1(cx - r * 1.02)},${f1(cy - r * 0.05)} Z`;
    if (['short', 'long', 'bun', 'pony', 'bob'].includes(p.hair)) o += pa(cap, c);
    if (p.hair === 'bun') o += ci(cx, cy - r * 1.3, r * 0.42, c);
    if (p.hair === 'buzz') o += pa(`M${f1(cx - r * 0.98)},${f1(cy - r * 0.25)} Q${f1(cx)},${f1(cy - r * 1.45)} ${f1(cx + r * 0.98)},${f1(cy - r * 0.25)} Q${f1(cx)},${f1(cy - r * 0.95)} ${f1(cx - r * 0.98)},${f1(cy - r * 0.25)} Z`, c);
    if (p.hair === 'curly') [[-0.85, -0.35], [-0.6, -0.85], [-0.1, -1.1], [0.42, -1.0], [0.85, -0.55], [0.95, -0.1], [-0.98, 0.05]].forEach(([a, b]) => { o += ci(cx + a * r, cy + b * r, r * 0.42, c); });
    if (p.hair === 'bald') o += pa(`M${f1(cx - r * 1.0)},${f1(cy - r * 0.05)} Q${f1(cx - r * 1.02)},${f1(cy - r * 0.5)} ${f1(cx - r * 0.75)},${f1(cy - r * 0.65)} L${f1(cx - r * 0.8)},${f1(cy)} Z M${f1(cx + r * 1.0)},${f1(cy - r * 0.05)} Q${f1(cx + r * 1.02)},${f1(cy - r * 0.5)} ${f1(cx + r * 0.75)},${f1(cy - r * 0.65)} L${f1(cx + r * 0.8)},${f1(cy)} Z`, c);
    return o;
  }
  function hatFront(p, cx, cy, r) {
    const h = p.hat; if (!h) return '';
    const c = p.hatCol || '#c94f3d';
    if (h === 'cap') return pa(`M${f1(cx - r * 1.0)},${f1(cy - r * 0.45)} Q${f1(cx - r * 1.0)},${f1(cy - r * 1.35)} ${f1(cx)},${f1(cy - r * 1.32)} Q${f1(cx + r * 1.0)},${f1(cy - r * 1.35)} ${f1(cx + r * 1.0)},${f1(cy - r * 0.45)} Z`, c) + el(cx + r * 0.15, cy - r * 0.45, r * 0.95, r * 0.2, shade(c, -0.25)) + ci(cx, cy - r * 1.33, r * 0.12, shade(c, -0.3));
    if (h === 'sunhat') return el(cx, cy - r * 0.6, r * 1.85, r * 0.34, c) + pa(`M${f1(cx - r * 0.9)},${f1(cy - r * 0.62)} Q${f1(cx - r * 0.95)},${f1(cy - r * 1.55)} ${f1(cx)},${f1(cy - r * 1.52)} Q${f1(cx + r * 0.95)},${f1(cy - r * 1.55)} ${f1(cx + r * 0.9)},${f1(cy - r * 0.62)} Z`, c) + rr(cx - r * 0.92, cy - r * 0.92, r * 1.84, r * 0.26, r * 0.1, p.hatBand || '#8e3b2a');
    if (h === 'beanie') return pa(`M${f1(cx - r * 1.02)},${f1(cy - r * 0.42)} Q${f1(cx - r * 1.05)},${f1(cy - r * 1.4)} ${f1(cx)},${f1(cy - r * 1.36)} Q${f1(cx + r * 1.05)},${f1(cy - r * 1.4)} ${f1(cx + r * 1.02)},${f1(cy - r * 0.42)} Z`, c) + rr(cx - r * 1.05, cy - r * 0.66, r * 2.1, r * 0.36, r * 0.16, shade(c, 0.22)) + ci(cx, cy - r * 1.5, r * 0.34, p.pomCol || shade(c, 0.45));
    return '';
  }
  function face(p, cx, cy, r) {
    let o = ci(cx - r * 0.38, cy - r * 0.02, r * 0.11, INK) + ci(cx + r * 0.38, cy - r * 0.02, r * 0.11, INK);
    o += `<path d="M${f1(cx - r * 0.3)},${f1(cy + r * 0.4)} Q${f1(cx)},${f1(cy + r * 0.6)} ${f1(cx + r * 0.3)},${f1(cy + r * 0.4)}" fill="none" stroke="${INK}" stroke-width="${f1(r * 0.1)}" stroke-linecap="round"/>`;
    if (p.beard) o += pa(`M${f1(cx - r * 0.85)},${f1(cy + r * 0.15)} Q${f1(cx - r * 0.7)},${f1(cy + r * 1.15)} ${f1(cx)},${f1(cy + r * 1.12)} Q${f1(cx + r * 0.7)},${f1(cy + r * 1.15)} ${f1(cx + r * 0.85)},${f1(cy + r * 0.15)} Q${f1(cx)},${f1(cy + r * 0.62)} ${f1(cx - r * 0.85)},${f1(cy + r * 0.15)} Z`, p.hairCol);
    if (p.glasses) o += `<g fill="none" stroke="${INK}" stroke-width="${f1(r * 0.09)}"><circle cx="${f1(cx - r * 0.4)}" cy="${f1(cy)}" r="${f1(r * 0.27)}"/><circle cx="${f1(cx + r * 0.4)}" cy="${f1(cy)}" r="${f1(r * 0.27)}"/><path d="M${f1(cx - r * 0.13)},${f1(cy)} h${f1(r * 0.26)}"/></g>`;
    return o;
  }

  /* ---------- Plaggen ---------- */
  // hem = fållens höjd (enheter över marken), hw = halva bredden vid fållen
  const TOPS = { tee: [42, 13.5], hoodie: [41, 14], sweater: [42, 14], jacket: [41, 14.5], cardigan: [37, 14.5], coat: [22, 17], blazer: [39, 14.5], puffer: [38, 17], shirt: [42, 13.5], dress: [24, 18] };

  function front(p, x, y, s) {
    const kid = !!p.kid; if (kid) s = s * p.h;
    const hh = kid ? 1 : (p.h || 1), ww = p.w || 1;
    const X = (u) => x + u * s * ww, Y = (u) => y - u * s * hh;
    const r = 10.6 * s * (kid ? 1.3 : 1), cx = x, cy = Y(kid ? 86 : 89);
    const [hem, hw] = TOPS[p.top] || TOPS.tee, tc = p.topCol, tcd = shade(tc, -0.18);
    const summer = p.season !== 'winter';
    let o = el(x, y + 1 * s, 17 * s * ww, 3.4 * s, '#000', 'opacity=".18"');
    // ryggsäckens kanter syns bakom kroppen
    if (p.bag === 'backpack') o += rr(X(-18.5), Y(77), 37 * s * ww, 30 * s * hh, 5 * s, p.bagCol);
    o += hairBack(p, cx, cy, r);
    // ben
    const skin = p.skin, legC = p.botCol, bot = p.bot || 'trousers';
    const legW = 8.6 * s * ww;
    if (bot === 'shorts' || bot === 'skirt' || p.top === 'dress') { o += ln(X(-5), Y(40), X(-5.6), Y(5), skin, legW * 0.85) + ln(X(5), Y(40), X(5.6), Y(5), skin, legW * 0.85); }
    if (bot === 'trousers' || bot === 'jeans') { o += ln(X(-5), Y(43), X(-5.8), Y(5), legC, legW) + ln(X(5), Y(43), X(5.8), Y(5), legC, legW); }
    if (bot === 'shorts') { o += ln(X(-5), Y(43), X(-5.3), Y(27), legC, legW * 1.15) + ln(X(5), Y(43), X(5.3), Y(27), legC, legW * 1.15); }
    if (bot === 'skirt') o += pg([[X(-12), Y(44)], [X(12), Y(44)], [X(15), Y(22)], [X(-15), Y(22)]], legC);
    // skor eller kängor
    const shoe = p.shoe || '#2b2622';
    if (!summer || p.boots) { o += rr(X(-10.5), Y(13), 9.5 * s * ww, 12 * s * hh, 2.5 * s, shoe) + rr(X(1), Y(13), 9.5 * s * ww, 12 * s * hh, 2.5 * s, shoe); }
    o += el(X(-6.4), Y(2), 5.6 * s, 3 * s, shoe) + el(X(6.4), Y(2), 5.6 * s, 3 * s, shoe);
    // armar (bakom bålen vid axeln, framför vid handen)
    const sleeve = p.top === 'tee' || (p.top === 'shirt' && summer) || (p.top === 'dress' && summer);
    const armW = 6.6 * s * ww;
    const armL = (sx) => { const ax = X(sx * 14), ay = Y(76), hx = X(sx * 17.5), hy = Y(46); let a = ''; if (sleeve) { a += ln(ax, ay, hx, hy, skin, armW * 0.85); a += ln(ax, ay, X(sx * 15.6), Y(64), tc, armW * 1.05); } else a += ln(ax, ay, hx, hy, p.top === 'blazer' || p.top === 'coat' ? tcd : tc, armW); a += ci(hx, hy + 1.5 * s, 3.3 * s, skin); return a; };
    o += armL(-1) + armL(1);
    // hals
    o += rr(cx - 3.2 * s, Y(83), 6.4 * s, 5 * s * hh, 1 * s, shade(skin, -0.1));
    // bål
    const d = `M${f1(X(-10))},${f1(Y(80))} Q${f1(X(-15))},${f1(Y(80))} ${f1(X(-15))},${f1(Y(74))} L${f1(X(-hw))},${f1(Y(hem))} L${f1(X(hw))},${f1(Y(hem))} L${f1(X(15))},${f1(Y(74))} Q${f1(X(15))},${f1(Y(80))} ${f1(X(10))},${f1(Y(80))} Z`;
    o += pa(d, tc);
    if (p.top === 'jacket' || p.top === 'cardigan' || p.top === 'blazer' || p.top === 'coat') {
      const inner = p.innerCol || '#efe6d6';
      o += pg([[X(-4.5), Y(80)], [X(4.5), Y(80)], [X(2.2), Y(p.top === 'coat' ? 60 : 50)], [X(-2.2), Y(p.top === 'coat' ? 60 : 50)]], inner);
      if (p.top === 'blazer' || p.top === 'coat') o += pg([[X(-4.5), Y(80)], [X(-9), Y(78)], [X(-2), Y(62)]], tcd) + pg([[X(4.5), Y(80)], [X(9), Y(78)], [X(2), Y(62)]], tcd);
      o += ln(X(0), Y(p.top === 'coat' ? 60 : 50), X(0), Y(hem + 1), tcd, 0.9 * s);
      if (p.top === 'cardigan') [56, 49, 42].forEach((u) => { o += ci(X(0.9), Y(u), 0.9 * s, shade(tc, 0.35)); });
      if (p.top === 'coat') { o += ci(X(-2.8), Y(52), 1 * s, tcd) + ci(X(-2.8), Y(42), 1 * s, tcd) + ci(X(-2.8), Y(32), 1 * s, tcd); if (p.belt) o += rr(X(-15.8), Y(46), 31.6 * s * ww, 3 * s, 1 * s, tcd); }
    }
    if (p.top === 'hoodie') { o += pa(`M${f1(X(-9))},${f1(Y(80))} Q${f1(X(0))},${f1(Y(72))} ${f1(X(9))},${f1(Y(80))} Z`, tcd) + rr(X(-8), Y(55), 16 * s * ww, 8 * s * hh, 2 * s, tcd) + ln(X(-2), Y(76), X(-2.4), Y(68), '#efe6d6', 0.8 * s) + ln(X(2), Y(76), X(2.4), Y(68), '#efe6d6', 0.8 * s); }
    if (p.top === 'puffer') [70, 61, 52, 44].forEach((u) => { o += ln(X(-15), Y(u), X(15), Y(u), tcd, 0.9 * s); });
    if (p.top === 'sweater') { o += rr(X(-15), Y(45), 30 * s * ww, 3 * s, 1 * s, tcd); o += pa(`M${f1(X(-6))},${f1(Y(80))} Q${f1(X(0))},${f1(Y(76))} ${f1(X(6))},${f1(Y(80))}`, 'none', `stroke="${tcd}" stroke-width="${f1(1.4 * s)}"`); }
    if (p.top === 'shirt' && p.check) for (let u = 46; u < 78; u += 6) o += ln(X(-14.5), Y(u), X(14.5), Y(u), shade(tc, -0.25), 0.8 * s);
    if (p.top === 'tee' && p.stripe) for (let u = 50; u < 76; u += 7) o += ln(X(-14.8), Y(u), X(14.8), Y(u), p.stripe, 1.6 * s);
    // väskor och detaljer framför bålen
    if (p.bag === 'backpack') { o += ln(X(-9), Y(79), X(-10.5), Y(52), shade(p.bagCol, -0.2), 2.6 * s) + ln(X(9), Y(79), X(10.5), Y(52), shade(p.bagCol, -0.2), 2.6 * s); }
    if (p.bag === 'tote') { o += ln(X(-10), Y(79), X(-19), Y(50), p.bagCol, 1.6 * s) + ln(X(-10), Y(79), X(-25), Y(50), p.bagCol, 1.6 * s) + rr(X(-28), Y(51), 13 * s, 16 * s, 1.5 * s, p.bagCol) + (p.bagMark ? ci(X(-21.5), Y(43), 2.4 * s, p.bagMark) : ''); }
    if (p.bag === 'cross') { o += ln(X(-11), Y(79), X(12), Y(48), shade(p.bagCol, -0.1), 2.2 * s) + rr(X(7), Y(51), 12 * s, 9 * s, 2 * s, p.bagCol); }
    if (p.bag === 'handbag') { o += ln(X(16), Y(66), X(20), Y(52), p.bagCol, 1.4 * s) + rr(X(15.5), Y(52), 10 * s, 8 * s, 1.5 * s, p.bagCol); }
    if (p.camera) { o += ln(X(-8), Y(80), X(0), Y(64), INK, 0.9 * s) + ln(X(8), Y(80), X(0), Y(64), INK, 0.9 * s) + rr(X(-4.5), Y(66), 9 * s, 6 * s, 1.2 * s, '#2a2a2e') + ci(X(0), Y(63), 1.8 * s, '#6f7a88'); }
    if (p.map) { o += pg([[X(10), Y(52)], [X(25), Y(55)], [X(27), Y(41)], [X(12), Y(38)]], '#f1e6c9') + ln(X(15), Y(53), X(17), Y(39), '#c7b48b', 0.8 * s) + ln(X(20), Y(54), X(22), Y(40), '#c7b48b', 0.8 * s) + ci(X(17.5), Y(45), 3.3 * s, p.skin); }
    if (p.scarf) { o += pa(`M${f1(X(-8.5))},${f1(Y(83))} Q${f1(X(0))},${f1(Y(76))} ${f1(X(8.5))},${f1(Y(83))} L${f1(X(8.5))},${f1(Y(78))} Q${f1(X(0))},${f1(Y(71))} ${f1(X(-8.5))},${f1(Y(78))} Z`, p.scarf) + rr(X(2), Y(78), 5 * s, 17 * s * hh, 1.2 * s, shade(p.scarf, -0.08)); }
    if (p.pocket) o += pg([[X(7), Y(68)], [X(11.5), Y(68)], [X(9.2), Y(71.5)]], p.pocket);
    // huvud
    o += el(cx, cy, r, r * 1.06, skin);
    o += el(cx - r * 1.0, cy + r * 0.1, r * 0.18, r * 0.26, shade(skin, -0.08)) + el(cx + r * 1.0, cy + r * 0.1, r * 0.18, r * 0.26, shade(skin, -0.08));
    o += hairTop(p, cx, cy, r) + face(p, cx, cy, r) + hatFront(p, cx, cy, r);
    return o;
  }

  /* ---------- Från sidan: ett enkelt skelett per läge ---------- */
  const POSES = {
    stand: { lean: 0, legs: [[2, 0], [-2, 0]], arms: [[4, 8], [-4, 4]] },
    walk: { lean: 2, legs: [[20, 6], [-17, -30]], arms: [[-16, -6], [18, 30]] },
    rush: { lean: 11, legs: [[30, 10], [-26, -48]], arms: [[-34, 10], [36, 96]], phone: 1 },
    stroll: { lean: -1, legs: [[11, 4], [-9, -18]], arms: [[-22, -96], [-20, -96]] },
    queue: { lean: 0, legs: [[6, 2], [-3, -3]], arms: [[16, 120], [-4, 4]], phone: 0 },
    eat: { lean: 3, legs: [[5, 2], [-4, -2]], arms: [[26, 160], [22, 92]], food: 1 },
    sit: { lean: 4, sit: true, arms: [[30, 86], [26, 80]] }
  };
  const P = (x0, y0, L, a) => [x0 + L * Math.sin(a * Math.PI / 180), y0 - L * Math.cos(a * Math.PI / 180)];

  function side(p, pose, x, y, s, opt) {
    opt = opt || {};
    const kid = !!p.kid; if (kid) s = s * p.h;
    const hh = kid ? 1 : (p.h || 1);
    let Q = POSES[pose] || POSES.stand;
    if (opt.phase !== undefined && (pose === 'walk' || pose === 'rush' || pose === 'stroll')) {
      // fasen i steget: 0 = höger ben fram, 0,5 = vänster ben fram
      const A = pose === 'rush' ? 28 : pose === 'stroll' ? 11 : 19, w = Math.sin(opt.phase * Math.PI * 2), bend = (u) => Math.min(0, -u * 1.6);
      const t0 = A * w, t1 = -A * w, sh0 = t0 + bend(-t0 / A * 18), sh1 = t1 + bend(-t1 / A * 18);
      Q = Object.assign({}, Q, { legs: [[t0, t0 > 0 ? t0 * 0.3 : t0 - 22 * Math.abs(w)], [t1, t1 > 0 ? t1 * 0.3 : t1 - 22 * Math.abs(w)]], arms: pose === 'stroll' ? Q.arms : [[-t0 * 0.9, -t0 * 0.4], [-t1 * 0.9, -t1 * 0.4 + (pose === 'rush' ? 40 : 0)]] });
    }
    const T = 22 * hh, SH = 22 * hh, UA = 15 * hh, FA = 14 * hh, TOR = 33 * hh;
    const X = (u) => x + u * s, Y = (u) => y - u * s;
    const skin = p.skin, tc = p.topCol, tcd = shade(tc, -0.22), legC = p.bot === 'skirt' || p.bot === 'shorts' ? skin : p.botCol, legCd = shade(legC, -0.2);
    const summer = p.season !== 'winter';
    let hip, knees = [], feet = [];
    if (Q.sit) { hip = [0, 25 * hh]; knees = [[22 * hh, 25 * hh], [20 * hh, 25 * hh]]; feet = [[23 * hh, 3], [19 * hh, 3]]; }
    else {
      let hy = 0; Q.legs.forEach(([t, sh]) => { hy = Math.max(hy, T * Math.cos(t * Math.PI / 180) + SH * Math.cos(sh * Math.PI / 180)); });
      hip = [0, hy + 2.5];
      Q.legs.forEach(([t, sh]) => { const k = P(hip[0], hip[1], -T, t); const kk = [hip[0] + T * Math.sin(t * Math.PI / 180), hip[1] - T * Math.cos(t * Math.PI / 180)]; knees.push(kk); feet.push([kk[0] + SH * Math.sin(sh * Math.PI / 180), kk[1] - SH * Math.cos(sh * Math.PI / 180)]); });
    }
    const L = Q.lean * Math.PI / 180, dir = [Math.sin(L), Math.cos(L)], fwd = [Math.cos(L), -Math.sin(L)];
    const sh = [hip[0] + TOR * dir[0], hip[1] + TOR * dir[1]];
    const head = [sh[0] + 12.5 * hh * dir[0] + 1.2, sh[1] + 12.5 * hh * dir[1] + (kid ? 1 : 0)];
    const r = 10.6 * (kid ? 1.3 : 1);
    const off = (pt, a, b) => [pt[0] + fwd[0] * a + dir[0] * b, pt[1] + fwd[1] * a + dir[1] * b];
    const S = (pt) => [X(pt[0]), Y(pt[1])];
    let o = '';
    if (!opt.noShadow) o += el(x + (Q.sit ? 10 : 0) * s, y + 1 * s, (Q.sit ? 22 : 16) * s, 3.2 * s, '#000', 'opacity=".18"');
    // stol bakom
    if (Q.sit && !opt.noChair) { const ch = '#7a4c27'; o += rr(X(-11), Y(26), 27 * s, 3.5 * s, 1 * s, ch) + ln(X(-9), Y(25), X(-9), Y(0), shade(ch, -0.2), 2.4 * s) + ln(X(13), Y(25), X(13), Y(0), shade(ch, -0.2), 2.4 * s) + ln(X(-10), Y(26), X(-13), Y(62), ch, 3 * s) + ln(X(-12.4), Y(50), X(-12.4), Y(58), ch, 6 * s); }
    const legW = 8.6 * s, armW = 6.6 * s;
    const limb = (a, b, c, col, w) => { const [ax, ay] = S(a), [bx, by] = S(b), [cx2, cy2] = S(c); return `<path d="M${f1(ax)},${f1(ay)} L${f1(bx)},${f1(by)} L${f1(cx2)},${f1(cy2)}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`; };
    const shoe = p.shoe || '#2b2622';
    const foot = (f, back) => { const [fx, fy] = S(f); return (!summer || p.boots ? rr(fx - 4 * s, fy - 10 * s, 8 * s, 11 * s, 2 * s, back ? shade(shoe, -0.15) : shoe) : '') + el(fx + 2.6 * s, fy + 0.3 * s, 5.8 * s, 2.9 * s, back ? shade(shoe, -0.15) : shoe); };
    // bakre ben och arm
    o += limb(hip, knees[1], feet[1], legCd, legW) + foot(feet[1], true);
    if (p.bot === 'shorts') o += limb(hip, [hip[0] + (knees[1][0] - hip[0]) * 0.75, hip[1] + (knees[1][1] - hip[1]) * 0.75], [hip[0] + (knees[1][0] - hip[0]) * 0.75, hip[1] + (knees[1][1] - hip[1]) * 0.75], shade(p.botCol, -0.2), legW * 1.15);
    const arm = (k, back) => {
      const [ua, fa] = Q.arms[k]; const e = [sh[0] + UA * Math.sin((ua + Q.lean) * Math.PI / 180), sh[1] - UA * Math.cos((ua + Q.lean) * Math.PI / 180)], hnd = [e[0] + FA * Math.sin((fa + Q.lean) * Math.PI / 180), e[1] - FA * Math.cos((fa + Q.lean) * Math.PI / 180)];
      const sl = p.top === 'tee' || (p.top === 'shirt' && summer) || (p.top === 'dress' && summer); const col = back ? tcd : (p.top === 'coat' || p.top === 'blazer' ? shade(tc, -0.1) : tc);
      let a = sl ? limb(sh, e, hnd, back ? shade(skin, -0.12) : skin, armW * 0.85) + limb(sh, [sh[0] + (e[0] - sh[0]) * 0.65, sh[1] + (e[1] - sh[1]) * 0.65], [sh[0] + (e[0] - sh[0]) * 0.65, sh[1] + (e[1] - sh[1]) * 0.65], col, armW * 1.05) : limb(sh, e, hnd, col, armW);
      const [hx, hy] = S(hnd); a += ci(hx, hy, 3.3 * s, back ? shade(skin, -0.12) : skin);
      return { svg: a, hand: [hx, hy] };
    };
    const aBack = arm(1, true); o += aBack.svg;
    if (p.bag === 'tote' && !Q.sit) { const [bx, by] = S(off(hip, -2, 4)); o += rr(bx - 7 * s, by - 2 * s, 14 * s, 15 * s, 1.5 * s, shade(p.bagCol, -0.12)); }
    // ryggsäck
    if (p.bag === 'backpack') { const a = S(off(sh, -7, 0)), b = S(off(sh, -17, -2)), c2 = S(off(hip, -16, 6)), d2 = S(off(hip, -6, 6)); o += `<path d="M${f1(a[0])},${f1(a[1])} L${f1(b[0])},${f1(b[1])} Q${f1(b[0] - 2 * s)},${f1((b[1] + c2[1]) / 2)} ${f1(c2[0])},${f1(c2[1])} L${f1(d2[0])},${f1(d2[1])} Z" fill="${p.bagCol}"/>`; }
    // bål
    const [hem] = TOPS[p.top] || TOPS.tee; const long = Q.sit ? 0 : Math.max(0, 42 - hem) * hh;
    const sb = S(off(sh, -8.5, 1.5)), sf = S(off(sh, 7.5, 1)), hf = S(off(hip, 8.5 + (p.top === 'puffer' ? 1.5 : 0), -long)), hb = S(off(hip, -8.5 - (long ? 2 : 0) - (p.top === 'puffer' ? 1.5 : 0), -long));
    o += `<path d="M${f1(sb[0])},${f1(sb[1])} Q${f1(sf[0])},${f1(sb[1] - 3 * s)} ${f1(sf[0])},${f1(sf[1])} L${f1(hf[0])},${f1(hf[1])} L${f1(hb[0])},${f1(hb[1])} Z" fill="${tc}"/>`;
    if (p.top === 'puffer') for (let u = 8; u < 32; u += 8) { const a = S(off(hip, -9.5, u)), b = S(off(hip, 9.5, u)); o += ln(a[0], a[1], b[0], b[1], tcd, 0.9 * s); }
    if (p.top === 'hoodie') { const a = S(off(sh, -8, 4)), b = S(off(sh, -3, -2)); o += `<path d="M${f1(a[0])},${f1(a[1])} Q${f1(a[0] - 3 * s)},${f1(b[1])} ${f1(b[0])},${f1(b[1])}" fill="none" stroke="${tcd}" stroke-width="${f1(3 * s)}" stroke-linecap="round"/>`; }
    if (p.top === 'coat' && p.belt && !Q.sit) { const a = S(off(hip, -9, 3)), b = S(off(hip, 9, 3)); o += ln(a[0], a[1], b[0], b[1], tcd, 2.6 * s); }
    if (p.bag === 'backpack') { const a = S(off(sh, 1, 0)), b = S(off(hip, -1, 10)); o += ln(a[0], a[1], b[0], b[1], shade(p.bagCol, -0.2), 2.4 * s); }
    if (p.bag === 'cross') { const a = S(off(sh, 6, -1)), b = S(off(hip, -6, 3)); o += ln(a[0], a[1], b[0], b[1], shade(p.bagCol, -0.1), 2 * s); const c2 = S(off(hip, -9, 8)); o += rr(c2[0] - 6 * s, c2[1] - 4 * s, 9 * s, 9 * s, 2 * s, p.bagCol); }
    if (p.camera) { const c2 = S(off(sh, 9, -12)); o += rr(c2[0] - 2 * s, c2[1] - 3 * s, 5 * s, 6 * s, 1 * s, '#2a2a2e'); }
    if (p.scarf) { const a = S(off(sh, -6, 4)), b = S(off(sh, 6, 4)), c2 = S(off(sh, 7.5, -12)); o += ln(a[0], a[1], b[0], b[1], p.scarf, 5 * s) + ln(b[0], b[1], c2[0], c2[1], shade(p.scarf, -0.08), 3.6 * s); }
    // bord framför den som sitter
    if (Q.sit && !opt.noTable) { const tb = '#a8713f'; o += ln(X(48), Y(40), X(48), Y(0), shade(tb, -0.25), 3 * s) + rr(X(22), Y(42.5), 44 * s, 4 * s, 1.2 * s, tb); }
    // främre ben
    if (Q.sit) { o += limb(hip, knees[0], feet[0], legC, legW) + foot(feet[0], false); if (p.bot === 'skirt') { const a = S(hip), b = S(knees[0]); o += pg([[a[0] - 4 * s, a[1] - 5 * s], [b[0] + 2 * s, b[1] - 4 * s], [b[0] + 2 * s, b[1] + 5 * s], [a[0] - 4 * s, a[1] + 5 * s]], p.botCol); } }
    else {
      o += limb(hip, knees[0], feet[0], legC, legW) + foot(feet[0], false);
      if (p.bot === 'shorts') { const m = [hip[0] + (knees[0][0] - hip[0]) * 0.75, hip[1] + (knees[0][1] - hip[1]) * 0.75]; o += limb(hip, m, m, p.botCol, legW * 1.15); }
      if (p.bot === 'skirt') { const a = S(off(hip, -10, 3)), b = S(off(hip, 10, 3)), c2 = S(off(hip, 13, -20)), d2 = S(off(hip, -12, -20)); o += pg([a, b, c2, d2], p.botCol); }
    }
    // hals och huvud
    const nk = S(off(sh, 0.5, 3)); o += ci(nk[0], nk[1], 3.4 * s, shade(skin, -0.1));
    const [hx, hy] = S(head), R = r * s;
    if (p.hair === 'long') o += pa(`M${f1(hx - R * 0.2)},${f1(hy - R * 0.9)} Q${f1(hx - R * 1.4)},${f1(hy - R * 0.4)} ${f1(hx - R * 1.0)},${f1(hy + R * 1.7)} L${f1(hx - R * 0.15)},${f1(hy + R * 1.4)} Z`, p.hairCol);
    if (p.hair === 'pony') o += pa(`M${f1(hx - R * 0.8)},${f1(hy - R * 0.5)} Q${f1(hx - R * 1.9)},${f1(hy + R * 0.1)} ${f1(hx - R * 1.4)},${f1(hy + R * 1.2)} Q${f1(hx - R * 1.3)},${f1(hy + R * 0.3)} ${f1(hx - R * 0.6)},${f1(hy + R * 0.05)} Z`, p.hairCol);
    o += el(hx, hy, R, R * 1.06, skin) + pg([[hx + R * 0.95, hy - R * 0.15], [hx + R * 1.22, hy + R * 0.22], [hx + R * 0.92, hy + R * 0.3]], skin);
    // håret från sidan: täcker hjässan och bakhuvudet
    const hc = p.hairCol;
    if (['short', 'long', 'bun', 'pony', 'bob'].includes(p.hair)) o += pa(`M${f1(hx + R * 0.75)},${f1(hy - R * 0.6)} Q${f1(hx + R * 0.4)},${f1(hy - R * 1.32)} ${f1(hx - R * 0.35)},${f1(hy - R * 1.12)} Q${f1(hx - R * 1.2)},${f1(hy - R * 0.7)} ${f1(hx - R * 1.0)},${f1(hy + R * (p.hair === 'bob' ? 0.75 : 0.45))} L${f1(hx - R * 0.35)},${f1(hy + R * (p.hair === 'bob' ? 0.75 : 0.3))} Q${f1(hx - R * 0.25)},${f1(hy - R * 0.3)} ${f1(hx + R * 0.1)},${f1(hy - R * 0.55)} Z`, hc);
    if (p.hair === 'bun') o += ci(hx - R * 0.85, hy - R * 0.75, R * 0.42, hc);
    if (p.hair === 'buzz') o += pa(`M${f1(hx + R * 0.7)},${f1(hy - R * 0.7)} Q${f1(hx)},${f1(hy - R * 1.32)} ${f1(hx - R * 0.98)},${f1(hy - R * 0.1)} Q${f1(hx - R * 0.6)},${f1(hy - R * 0.7)} ${f1(hx + R * 0.7)},${f1(hy - R * 0.7)} Z`, hc);
    if (p.hair === 'curly') [[0.4, -1.0], [-0.2, -1.12], [-0.75, -0.85], [-1.0, -0.3], [-0.95, 0.25]].forEach(([a, b]) => { o += ci(hx + a * R, hy + b * R, R * 0.42, hc); });
    if (p.hair === 'bald') o += pa(`M${f1(hx - R * 0.95)},${f1(hy - R * 0.2)} Q${f1(hx - R * 1.0)},${f1(hy + R * 0.4)} ${f1(hx - R * 0.6)},${f1(hy + R * 0.55)} L${f1(hx - R * 0.45)},${f1(hy - R * 0.1)} Z`, hc);
    if (p.beard) o += pa(`M${f1(hx + R * 0.95)},${f1(hy + R * 0.25)} Q${f1(hx + R * 0.7)},${f1(hy + R * 1.15)} ${f1(hx - R * 0.15)},${f1(hy + R * 0.95)} L${f1(hx - R * 0.3)},${f1(hy + R * 0.3)} Z`, hc);
    o += ci(hx + R * 0.52, hy - R * 0.05, R * 0.11, INK) + el(hx - R * 0.25, hy + R * 0.12, R * 0.15, R * 0.22, shade(skin, -0.1));
    if (p.glasses) o += `<g fill="none" stroke="${INK}" stroke-width="${f1(R * 0.09)}"><path d="M${f1(hx + R * 0.3)},${f1(hy - R * 0.05)} h${f1(R * 0.55)}"/><path d="M${f1(hx + R * 0.3)},${f1(hy - R * 0.05)} L${f1(hx - R * 0.3)},${f1(hy - R * 0.1)}"/></g>`;
    // huvudbonad från sidan
    if (p.hat === 'cap') o += pa(`M${f1(hx - R * 1.0)},${f1(hy - R * 0.35)} Q${f1(hx - R * 0.9)},${f1(hy - R * 1.35)} ${f1(hx + R * 0.15)},${f1(hy - R * 1.25)} Q${f1(hx + R * 0.95)},${f1(hy - R * 1.05)} ${f1(hx + R * 0.95)},${f1(hy - R * 0.45)} Z`, p.hatCol) + pa(`M${f1(hx + R * 0.7)},${f1(hy - R * 0.5)} L${f1(hx + R * 1.75)},${f1(hy - R * 0.35)} Q${f1(hx + R * 1.6)},${f1(hy - R * 0.62)} ${f1(hx + R * 0.8)},${f1(hy - R * 0.68)} Z`, shade(p.hatCol, -0.25));
    if (p.hat === 'sunhat') o += el(hx, hy - R * 0.6, R * 1.9, R * 0.28, p.hatCol) + pa(`M${f1(hx - R * 0.9)},${f1(hy - R * 0.62)} Q${f1(hx - R * 0.95)},${f1(hy - R * 1.55)} ${f1(hx)},${f1(hy - R * 1.5)} Q${f1(hx + R * 0.95)},${f1(hy - R * 1.55)} ${f1(hx + R * 0.9)},${f1(hy - R * 0.62)} Z`, p.hatCol) + rr(hx - R * 0.92, hy - R * 0.92, R * 1.84, R * 0.24, R * 0.1, p.hatBand || '#8e3b2a');
    if (p.hat === 'beanie') o += pa(`M${f1(hx - R * 1.02)},${f1(hy - R * 0.3)} Q${f1(hx - R * 1.05)},${f1(hy - R * 1.4)} ${f1(hx)},${f1(hy - R * 1.36)} Q${f1(hx + R * 1.0)},${f1(hy - R * 1.35)} ${f1(hx + R * 0.95)},${f1(hy - R * 0.5)} Z`, p.hatCol) + rr(hx - R * 1.04, hy - R * 0.62, R * 2.0, R * 0.34, R * 0.15, shade(p.hatCol, 0.22)) + ci(hx - R * 0.1, hy - R * 1.48, R * 0.34, p.pomCol || shade(p.hatCol, 0.45));
    // främre arm (med det handen håller)
    const aFront = arm(0, false);
    if (Q.food) { const [bx, by] = aBack.hand; o += rr(bx - 6 * s, by - 6.5 * s, 13 * s, 7 * s, 1.2 * s, '#d9b77e') + rr(bx - 6 * s, by - 6.5 * s, 13 * s, 2 * s, 0.8 * s, '#efe0bd'); }
    o += aFront.svg;
    if (Q.food) { const [fx, fy] = aFront.hand; o += ln(fx, fy, fx + 3 * s, fy + 7 * s, '#9aa0a8', 1.1 * s); }
    if (Q.phone !== undefined) { const [fx, fy] = (Q.phone ? aBack : aFront).hand; o += rr(fx - 1.5 * s, fy - 6.5 * s, 3.4 * s, 6.4 * s, 0.8 * s, '#1d2433'); }
    if (p.map && !Q.food) { const [fx, fy] = aFront.hand; o += pg([[fx - 2 * s, fy - 8 * s], [fx + 9 * s, fy - 6 * s], [fx + 8 * s, fy + 3 * s], [fx - 3 * s, fy + 1 * s]], '#f1e6c9'); }
    if (p.bag === 'handbag' && !Q.sit) { const [fx, fy] = aBack.hand; o += rr(fx - 4 * s, fy, 9 * s, 8 * s, 1.5 * s, p.bagCol); }
    if (Q.sit && !opt.noTable) { const [fx, fy] = aFront.hand; o += el(fx + 6 * s, fy - 1 * s, 6 * s, 1.6 * s, '#f4ecdc') + rr(fx + 14 * s, fy - 8 * s, 4 * s, 7 * s, 1 * s, '#d7a24c', 'opacity=".9"'); }
    return o;
  }

  /* ---------- Ovanifrån: figuren tittar uppåt (−y) innan den vrids ---------- */
  const TOPPOSE = { stand: [0, 0, 0], walk: [6, 5, 0], rush: [9, 8, 0], stroll: [4, -3, 0], queue: [2, 0, 1], eat: [2, 0, 2], sit: [0, 0, 3] };
  function top(p, pose, x, y, s, rot, opt) {
    opt = opt || {};
    const kid = !!p.kid, k = s * (kid ? 0.7 : 1) * (p.h && !kid ? (0.94 + p.h * 0.06) : 1), ww = p.w || 1;
    const [stride, swing, mode] = TOPPOSE[pose] || TOPPOSE.stand, tc = p.topCol, tcd = shade(tc, -0.2), summer = p.season !== 'winter';
    const big = p.top === 'coat' || p.top === 'puffer' || p.top === 'dress';
    let o = '';
    if (!opt.noShadow) o += el(3 * k, 4 * k, 17 * k * ww, 13 * k, '#000', 'opacity=".2"');
    const shoe = p.shoe || '#2b2622';
    if (mode === 3) { // sitter: låren pekar framåt
      o += rr(-11 * k, -24 * k, 9 * k, 22 * k, 4 * k, p.bot === 'skirt' ? p.botCol : (p.bot === 'shorts' ? p.botCol : p.botCol)) + rr(2 * k, -24 * k, 9 * k, 22 * k, 4 * k, p.botCol);
    } else {
      o += el(-5.5 * k, -stride * k - 2 * k, 3.6 * k, 5.5 * k, shoe) + el(5.5 * k, stride * k + 2 * k, 3.6 * k, 5.5 * k, shoe);
    }
    if (p.bag === 'backpack') o += rr(-10 * k * ww, 3 * k, 20 * k * ww, 11 * k, 4 * k, p.bagCol) + rr(-6 * k, 11 * k, 12 * k, 3 * k, 1.5 * k, shade(p.bagCol, -0.2));
    if (p.bag === 'tote') o += rr(-22 * k, -2 * k + swing * k * 0.3, 6 * k, 13 * k, 1.5 * k, p.bagCol);
    // armar
    const sleeve = p.top === 'tee' || (p.top === 'shirt' && summer) || (p.top === 'dress' && summer);
    const armC = sleeve ? p.skin : tcd;
    const armAt = (sx, dy, reach) => el(sx * 15.5 * k * ww, dy * k, 3.8 * k, (6.5 + (reach || 0)) * k, armC) + ci(sx * 15.5 * k * ww, (dy - 6 - (reach || 0)) * k, 3.1 * k, p.skin);
    if (mode === 0 && pose === 'stroll') { o += el(-10 * k, 9 * k, 3.6 * k, 6 * k, armC, 'transform="rotate(-50)"') + el(10 * k, 9 * k, 3.6 * k, 6 * k, armC, 'transform="rotate(50)"') + ci(0, 12 * k, 3.4 * k, p.skin); }
    else if (mode === 1) o += armAt(-1, 1) + el(9 * k, -9 * k, 3.6 * k, 5 * k, armC) + rr(5 * k, -17 * k, 6 * k, 8 * k, 1 * k, '#1d2433');
    else if (mode === 2) o += el(-9 * k, -9 * k, 3.6 * k, 5 * k, armC) + el(9 * k, -9 * k, 3.6 * k, 5 * k, armC) + rr(-9 * k, -22 * k, 14 * k, 9 * k, 1.5 * k, '#d9b77e') + ci(6 * k, -15 * k, 3 * k, p.skin);
    else if (mode === 3) o += el(-10 * k, -12 * k, 3.6 * k, 6 * k, armC) + el(10 * k, -12 * k, 3.6 * k, 6 * k, armC);
    else o += armAt(-1, -swing) + armAt(1, swing);
    // axlar och bål
    o += el(0, 0, (big ? 16.5 : 15) * k * ww, (big ? 10 : 8.5) * k, tc);
    if (p.top === 'hoodie') o += el(0, 5 * k, 8 * k, 4 * k, tcd);
    if (p.top === 'puffer') o += `<ellipse cx="0" cy="0" rx="${f1(10.5 * k * ww)}" ry="${f1(6 * k)}" fill="none" stroke="${tcd}" stroke-width="${f1(0.9 * k)}"/>`;
    if (p.top === 'blazer' || p.top === 'coat' || p.top === 'jacket' || p.top === 'cardigan') o += pg([[-4 * k, -7 * k], [4 * k, -7 * k], [0, -2 * k]], p.innerCol || '#efe6d6');
    if (p.bag === 'backpack') o += ln(-7 * k, -6 * k, -7 * k, 5 * k, shade(p.bagCol, -0.2), 2.4 * k) + ln(7 * k, -6 * k, 7 * k, 5 * k, shade(p.bagCol, -0.2), 2.4 * k);
    if (p.bag === 'cross') o += ln(-12 * k, -3 * k, 12 * k, 5 * k, shade(p.bagCol, -0.1), 2.2 * k) + rr(9 * k, 1 * k, 9 * k, 8 * k, 2 * k, p.bagCol);
    if (p.bag === 'handbag') o += rr(15 * k, 1 * k, 7 * k, 8 * k, 1.5 * k, p.bagCol);
    if (p.map && mode !== 2) o += pg([[-12 * k, -24 * k], [12 * k, -24 * k], [13 * k, -13 * k], [-13 * k, -13 * k]], '#f1e6c9') + ln(-4 * k, -24 * k, -4 * k, -13 * k, '#c7b48b', 0.8 * k) + ln(4 * k, -24 * k, 4 * k, -13 * k, '#c7b48b', 0.8 * k);
    if (p.camera) o += rr(-3 * k, -11 * k, 6 * k, 4 * k, 1 * k, '#2a2a2e');
    if (p.scarf) o += el(0, -1.5 * k, 9.8 * k, 7 * k, p.scarf) + rr(3 * k, -9 * k, 4 * k, 7 * k, 1.2 * k, shade(p.scarf, -0.1));
    // huvudet: pannan syns framtill, håret täcker hjässan
    const R = 8.6 * k * (kid ? 1.12 : 1);
    if (p.hair === 'long') o += el(0, 5.5 * k, 7.5 * k, 7.5 * k, p.hairCol);
    if (p.hair === 'pony') o += el(0, 9 * k, 3 * k, 5.5 * k, p.hairCol);
    o += ci(0, -1.5 * k, R, p.skin);
    const hairOn = ['short', 'long', 'bun', 'pony', 'bob', 'curly', 'buzz'].includes(p.hair);
    if (hairOn && !p.hat) {
      o += ci(0, 0.6 * k, R * 0.96, p.hairCol);
      if (p.hair === 'curly') [[-5, -3], [5, -3], [-6, 3], [6, 3], [0, 6]].forEach(([a, b]) => { o += ci(a * k, b * k, R * 0.42, p.hairCol); });
      if (p.hair === 'bun') o += ci(0, 4.5 * k, R * 0.44, shade(p.hairCol, -0.18));
      o += `<path d="M${f1(-R * 0.15)},${f1(-R * 0.85)} Q${f1(R * 0.05)},${f1(R * 0.1)} ${f1(-R * 0.05)},${f1(R * 0.9)}" fill="none" stroke="${shade(p.hairCol, -0.25)}" stroke-width="${f1(0.9 * k)}"/>`;
    }
    if (p.hair === 'bald' && !p.hat) o += ci(-2 * k, -2 * k, R * 0.35, '#ffffff', 'opacity=".25"');
    if (p.hat === 'cap') o += ci(0, 1 * k, R * 0.98, p.hatCol) + pa(`M${f1(-R * 0.7)},${f1(-R * 0.55)} Q0,${f1(-R * 1.9)} ${f1(R * 0.7)},${f1(-R * 0.55)} Z`, shade(p.hatCol, -0.25)) + ci(0, 1 * k, R * 0.13, shade(p.hatCol, -0.3));
    if (p.hat === 'sunhat') o += ci(0, 0, R * 1.85, p.hatCol) + ci(0, 0, R * 1.0, shade(p.hatCol, -0.08)) + `<circle cx="0" cy="0" r="${f1(R * 1.02)}" fill="none" stroke="${p.hatBand || '#8e3b2a'}" stroke-width="${f1(1.6 * k)}"/>`;
    if (p.hat === 'beanie') o += ci(0, 0.8 * k, R * 0.98, p.hatCol) + ci(0, 0.8 * k, R * 0.36, p.pomCol || shade(p.hatCol, 0.45));
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot || 0)})">${o}</g>`;
  }

  /* ---------- Byns folk: fem gästtyper med varierat utseende ---------- */
  const SK = ['#f1c7a5', '#e3b08a', '#c98a5e', '#a96f49', '#7a4a2e', '#5a3420'];
  const HC = { black: '#1f1814', brown: '#4a2f1d', light: '#8b5a2b', blond: '#d9b46a', red: '#b5532e', grey: '#a9a49c', white: '#e9e4dc' };
  const R0 = RADAR;
  const people = {
    // student: ung, ryggsäck eller tygkasse. Ryggsäcken har radarns blå.
    student: [
      { type: 'student', skin: SK[1], hair: 'short', hairCol: HC.brown, h: 0.98, top: 'hoodie', topCol: '#d9a441', bot: 'jeans', botCol: '#3d5a80', shoe: '#f1ece2', bag: 'backpack', bagCol: R0.student },
      { type: 'student', skin: SK[4], hair: 'curly', hairCol: HC.black, h: 0.95, top: 'tee', topCol: '#e9e2d4', stripe: '#c94f3d', bot: 'trousers', botCol: '#2b2f3a', shoe: '#c94f3d', bag: 'backpack', bagCol: R0.student },
      { type: 'student', skin: SK[0], hair: 'pony', hairCol: HC.red, h: 0.93, top: 'sweater', topCol: '#7aa6c2', bot: 'skirt', botCol: '#3a3533', shoe: '#2b2622', bag: 'backpack', bagCol: R0.student, glasses: 1 },
      { type: 'student', skin: SK[3], hair: 'bun', hairCol: HC.black, h: 0.96, top: 'tee', topCol: '#c94f3d', bot: 'jeans', botCol: '#5b7698', shoe: '#f1ece2', bag: 'backpack', bagCol: R0.student }
    ],
    // medelinkomst: vuxen, jacka eller kofta, ofta med familj. Axelremsväskan har radarns bruna.
    medel: [
      { type: 'medel', skin: SK[2], hair: 'short', hairCol: HC.light, h: 1.02, top: 'jacket', topCol: '#3f6e8c', innerCol: '#e9e2d4', bot: 'jeans', botCol: '#2f3e57', shoe: '#5a4636', bag: 'cross', bagCol: R0.medel, beard: 1 },
      { type: 'medel', skin: SK[0], hair: 'bob', hairCol: HC.blond, h: 0.97, top: 'cardigan', topCol: '#c96b4a', innerCol: '#f1ece2', bot: 'trousers', botCol: '#4c4f57', shoe: '#2b2622', bag: 'cross', bagCol: R0.medel },
      { type: 'medel', skin: SK[5], hair: 'buzz', hairCol: HC.black, h: 1.04, top: 'shirt', topCol: '#a84a3a', check: 1, bot: 'trousers', botCol: '#b9a27a', shoe: '#2b2622', bag: 'cross', bagCol: R0.medel },
      { type: 'medel', skin: SK[3], hair: 'long', hairCol: HC.brown, h: 0.96, top: 'cardigan', topCol: '#d9c49a', innerCol: '#6f8fa8', bot: 'jeans', botCol: '#3d5a80', shoe: '#7a4e2a', bag: 'cross', bagCol: R0.medel }
    ],
    // höginkomst: vuxen, kappa eller kavaj. Sjalen har radarns lila.
    hog: [
      { type: 'hog', skin: SK[1], hair: 'short', hairCol: HC.grey, h: 1.03, top: 'blazer', topCol: '#22314f', innerCol: '#f4efe6', bot: 'trousers', botCol: '#22314f', shoe: '#3a2a1e', scarf: R0.hog, glasses: 1 },
      { type: 'hog', skin: SK[4], hair: 'bun', hairCol: HC.black, h: 0.99, top: 'coat', topCol: '#c19a6b', innerCol: '#2d2d33', belt: 1, bot: 'trousers', botCol: '#2d2d33', shoe: '#2d2d33', scarf: R0.hog, bag: 'handbag', bagCol: '#3a2a1e' },
      { type: 'hog', skin: SK[0], hair: 'long', hairCol: HC.blond, h: 0.97, top: 'coat', topCol: '#e8dcc4', innerCol: '#3a3533', bot: 'trousers', botCol: '#3a3533', shoe: '#2b2622', scarf: R0.hog },
      { type: 'hog', skin: SK[3], hair: 'bald', hairCol: HC.black, h: 1.05, top: 'blazer', topCol: '#7a2e3a', innerCol: '#f4efe6', bot: 'trousers', botCol: '#2b2f3a', shoe: '#2b2622', pocket: R0.hog, scarf: R0.hog, beard: 1 }
    ],
    // turist: keps eller solhatt, karta eller kamera. Ingen radarfärg finns för turister ännu.
    turist: [
      { type: 'turist', skin: SK[0], hair: 'short', hairCol: HC.blond, h: 1.02, top: 'tee', topCol: '#4bb0c8', bot: 'shorts', botCol: '#b9a27a', shoe: '#f1ece2', hat: 'cap', hatCol: '#e5603a', camera: 1 },
      { type: 'turist', skin: SK[2], hair: 'long', hairCol: HC.brown, h: 0.95, top: 'tee', topCol: '#f2c94c', bot: 'skirt', botCol: '#4f7aa1', shoe: '#c9a27a', hat: 'sunhat', hatCol: '#e3c98b', hatBand: '#c94f3d', map: 1 },
      { type: 'turist', skin: SK[4], hair: 'short', hairCol: HC.black, h: 1.0, top: 'shirt', topCol: '#f1ece2', bot: 'shorts', botCol: '#5f7d5a', shoe: '#2b2622', hat: 'cap', hatCol: '#2f6fa8', map: 1, bag: 'tote', bagCol: '#e9dcc0' },
      { type: 'turist', skin: SK[1], hair: 'bob', hairCol: HC.white, h: 0.94, top: 'jacket', topCol: '#e5603a', innerCol: '#f1ece2', bot: 'trousers', botCol: '#d8cfbd', shoe: '#f1ece2', hat: 'sunhat', hatCol: '#f1ece2', hatBand: '#2f4b6e', camera: 1, glasses: 1 }
    ],
    // bybo: vardagskläder efter säsong. Ingen radarfärg finns för bybor ännu.
    bybo: [
      { type: 'bybo', skin: SK[1], hair: 'short', hairCol: HC.grey, h: 1.01, top: 'shirt', topCol: '#7da0c4', check: 1, bot: 'trousers', botCol: '#5a5048', shoe: '#3a2a1e', bag: 'tote', bagCol: '#c9b27e', beard: 1 },
      { type: 'bybo', skin: SK[0], hair: 'short', hairCol: HC.white, h: 0.93, top: 'cardigan', topCol: '#9b6b8e', innerCol: '#f1ece2', bot: 'skirt', botCol: '#4c4f57', shoe: '#2b2622', glasses: 1 },
      { type: 'bybo', skin: SK[2], hair: 'pony', hairCol: HC.light, h: 0.97, top: 'tee', topCol: '#e7d8b8', bot: 'jeans', botCol: '#3d5a80', shoe: '#7a4e2a' },
      { type: 'bybo', skin: SK[5], hair: 'short', hairCol: HC.black, h: 1.0, top: 'sweater', topCol: '#c94f3d', bot: 'trousers', botCol: '#2b2f3a', shoe: '#2b2622' }
    ]
  };
  // barn i familjen (ingen radarfärg, de räknas med föräldern)
  const kids = [
    { kid: 1, skin: SK[2], hair: 'short', hairCol: HC.light, h: 0.6, top: 'tee', topCol: '#f2c94c', bot: 'shorts', botCol: '#3d5a80', shoe: '#c94f3d' },
    { kid: 1, skin: SK[2], hair: 'pony', hairCol: HC.brown, h: 0.52, top: 'dress', topCol: '#e5603a', bot: 'skirt', botCol: '#e5603a', shoe: '#2f4b6e' }
  ];
  // vinterkläder: samma människor, andra kläder
  const winter = {
    student0: Object.assign({}, people.student[0], { season: 'winter', top: 'puffer', topCol: '#c94f3d', hat: 'beanie', hatCol: '#e9e2d4', pomCol: '#d9a441' }),
    student1: Object.assign({}, people.student[1], { season: 'winter', top: 'coat', topCol: '#5b5f6b', innerCol: '#e9e2d4', hat: 'beanie', hatCol: '#d9a441', pomCol: '#c94f3d', scarf: '#e9e2d4' }),
    bybo0: Object.assign({}, people.bybo[0], { season: 'winter', top: 'puffer', topCol: '#3b4a6b', hat: 'beanie', hatCol: '#a84a3a', pomCol: '#efe6d6', bag: 'tote' }),
    bybo1: Object.assign({}, people.bybo[1], { season: 'winter', top: 'coat', topCol: '#8a3a3a', innerCol: '#efe6d6', hat: 'beanie', hatCol: '#5b7f9a', pomCol: '#efe6d6', scarf: '#e7d8b8' }),
    medel0: Object.assign({}, people.medel[0], { season: 'winter', top: 'puffer', topCol: '#3f6e8c', hat: 'beanie', hatCol: '#d9a441', pomCol: '#efe6d6' })
  };
  ['student', 'bybo'].forEach((t) => people[t].forEach((p) => { if (!p.season) p.season = 'summer'; }));

  window.D19FIG = { RADAR, front, side, top, people, kids, winter, shade };
})();
