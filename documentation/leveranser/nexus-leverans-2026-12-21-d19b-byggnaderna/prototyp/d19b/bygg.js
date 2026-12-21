/* D19b – Byggnaderna. En enkel ritmotor: varje byggnad är en modell i meter (x öster, y norr, z upp),
   och samma modell ritas snett ovanifrån (som i spelet), rakt framifrån (fasaden mot gatan) och i kvällsljus.
   Fasaden mot gatan är alltid modellens södra sida. Delar som inte syns på referensbilderna har unknown: true
   och ritas streckade, så att ingen gissning ser ut som fakta. */
(function () {
  const f1 = (n) => (Math.round(n * 10) / 10).toString();
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mul = (h, k, tint) => { const c = hex(h); return toHex(tint ? c.map((v, i) => v * k + tint[i]) : c.map((v) => v * k)); };
  const shade = (h, k) => { const c = hex(h); return toHex(c.map((v) => (k < 0 ? v * (1 + k) : v + (255 - v) * k))); };
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map((x) => x / l); };
  const LIGHT = norm([-0.45, -0.75, 0.85]);

  /* ---------- Delar som blir ytor ---------- */
  // fönster på en vägg: [u, v, b, h] i meter, u från vänster kant sett utifrån, v från väggens fot
  function wallWins(face, list, base, len, opts) {
    const out = [];
    (list || []).forEach(([u, v, b, h, kind]) => {
      const P = (a, c) => face(u + a, v + c);
      let pts;
      if (kind === 'arch') { const r = b / 2; pts = [P(0, 0), P(b, 0), P(b, h - r)]; for (let i = 1; i < 9; i++) { const t = Math.PI * i / 9; pts.push(P(r + r * Math.cos(t), h - r + r * Math.sin(t))); } pts.push(P(0, h - r)); kind = 'win'; }
      else if (kind === 'round') { const r = Math.min(b, h) / 2; pts = []; for (let i = 0; i < 14; i++) { const t = Math.PI * 2 * i / 14; pts.push(P(b / 2 + r * Math.cos(t), h / 2 + r * Math.sin(t))); } kind = 'win'; }
      else pts = [P(0, 0), P(b, 0), P(b, h), P(0, h)];
      out.push({ pts, kind: kind || opts.kind || 'win', frame: opts.frame, lit: opts.dark ? false : undefined });
    });
    return out;
  }
  function box(p) {
    const { x, y, z = 0, w, d, h } = p, F = [];
    const W = p.win || {};
    const mk = (pts, n, wins) => F.push({ pts, n, col: p.col, wins, unknown: p.unknown, edge: p.edge });
    // söder (fasaden mot gatan): vänster = väster
    mk([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], [0, -1, 0], wallWins((u, v) => [x + u, y - 0.02, z + v], W.S, 0, w, p));
    mk([[x + w, y + d, z], [x, y + d, z], [x, y + d, z + h], [x + w, y + d, z + h]], [0, 1, 0], wallWins((u, v) => [x + w - u, y + d + 0.02, z + v], W.N, 0, w, p));
    mk([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], [1, 0, 0], wallWins((u, v) => [x + w + 0.02, y + u, z + v], W.E, 0, d, p));
    mk([[x, y + d, z], [x, y, z], [x, y, z + h], [x, y + d, z + h]], [-1, 0, 0], wallWins((u, v) => [x - 0.02, y + d - u, z + v], W.W, 0, d, p));
    if (!p.noTop) F.push({ pts: [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], n: [0, 0, 1], col: p.top || p.col, unknown: p.unknown || p.topUnknown });
    // knutar (hörnbräder) som smala ljusa band
    if (p.corner) {
      const c = p.corner, t = 0.28;
      [[x, y], [x + w - t, y], [x, y + d - t], [x + w - t, y + d - t]].forEach(([cx, cy]) => {
        F.push({ pts: [[cx, y - 0.03, z], [cx + t, y - 0.03, z], [cx + t, y - 0.03, z + h], [cx, y - 0.03, z + h]].map((q) => (cy === y ? q : [q[0], y + d + 0.03, q[2]])), n: [0, cy === y ? -1 : 1, 0], col: c });
      });
      [[y], [y + d - t]].forEach(([cy]) => {
        F.push({ pts: [[x - 0.03, cy, z], [x - 0.03, cy + t, z], [x - 0.03, cy + t, z + h], [x - 0.03, cy, z + h]], n: [-1, 0, 0], col: c });
        F.push({ pts: [[x + w + 0.03, cy, z], [x + w + 0.03, cy + t, z], [x + w + 0.03, cy + t, z + h], [x + w + 0.03, cy, z + h]], n: [1, 0, 0], col: c });
      });
    }
    return F;
  }
  // sadeltak: nock längs x (axis 'x') eller y
  function gable(p) {
    const { x, y, z, w, d, h, o = 0.5 } = p, F = [], ax = p.axis || 'x';
    if (ax === 'x') {
      const X0 = x - o, X1 = x + w + o, Y0 = y - o, Y1 = y + d + o, ym = y + d / 2;
      F.push({ pts: [[X0, Y0, z], [X1, Y0, z], [X1, ym, z + h], [X0, ym, z + h]], n: norm([0, -h, d / 2 + o]), col: p.col, unknown: p.unknown });
      F.push({ pts: [[X1, Y1, z], [X0, Y1, z], [X0, ym, z + h], [X1, ym, z + h]], n: norm([0, h, d / 2 + o]), col: p.col, unknown: p.unknown });
      F.push({ pts: [[x, y + d, z], [x, y, z], [x, ym, z + h]], n: [-1, 0, 0], col: p.wall, unknown: p.unknown, wins: p.gableWin ? [{ pts: [[x - 0.02, ym + 0.5, z + h * 0.35], [x - 0.02, ym - 0.5, z + h * 0.35], [x - 0.02, ym - 0.5, z + h * 0.35 + 1.1], [x - 0.02, ym + 0.5, z + h * 0.35 + 1.1]], kind: 'win', frame: p.frame }] : null });
      F.push({ pts: [[x + w, y, z], [x + w, y + d, z], [x + w, ym, z + h]], n: [1, 0, 0], col: p.wall, unknown: p.unknown, wins: p.gableWin ? [{ pts: [[x + w + 0.02, ym - 0.5, z + h * 0.35], [x + w + 0.02, ym + 0.5, z + h * 0.35], [x + w + 0.02, ym + 0.5, z + h * 0.35 + 1.1], [x + w + 0.02, ym - 0.5, z + h * 0.35 + 1.1]], kind: 'win', frame: p.frame }] : null });
    } else {
      const X0 = x - o, X1 = x + w + o, Y0 = y - o, Y1 = y + d + o, xm = x + w / 2;
      F.push({ pts: [[X0, Y1, z], [X0, Y0, z], [xm, Y0, z + h], [xm, Y1, z + h]], n: norm([-h, 0, w / 2 + o]), col: p.col, unknown: p.unknown });
      F.push({ pts: [[X1, Y0, z], [X1, Y1, z], [xm, Y1, z + h], [xm, Y0, z + h]], n: norm([h, 0, w / 2 + o]), col: p.col, unknown: p.unknown });
      F.push({ pts: [[x, y, z], [x + w, y, z], [xm, y, z + h]], n: [0, -1, 0], col: p.wall, unknown: p.unknown, wins: p.gableWin ? [{ pts: [[xm - 0.5, y - 0.02, z + h * 0.35], [xm + 0.5, y - 0.02, z + h * 0.35], [xm + 0.5, y - 0.02, z + h * 0.35 + 1.1], [xm - 0.5, y - 0.02, z + h * 0.35 + 1.1]], kind: 'win', frame: p.frame }] : null });
      F.push({ pts: [[x + w, y + d, z], [x, y + d, z], [xm, y + d, z + h]], n: [0, 1, 0], col: p.wall, unknown: p.unknown });
    }
    return F;
  }
  // valmat tak (fyra fall), nock längs den längre sidan
  function hip(p) {
    const { x, y, z, w, d, h, o = 0.5 } = p, X0 = x - o, X1 = x + w + o, Y0 = y - o, Y1 = y + d + o;
    const along = w >= d, r = (along ? (d + 2 * o) : (w + 2 * o)) / 2, F = [];
    if (along) {
      const a = [X0 + r, y + d / 2, z + h], b = [X1 - r, y + d / 2, z + h];
      F.push({ pts: [[X0, Y0, z], [X1, Y0, z], b, a], n: norm([0, -h, r]), col: p.col });
      F.push({ pts: [[X1, Y1, z], [X0, Y1, z], a, b], n: norm([0, h, r]), col: p.col });
      F.push({ pts: [[X0, Y1, z], [X0, Y0, z], a], n: norm([-h, 0, r]), col: p.col });
      F.push({ pts: [[X1, Y0, z], [X1, Y1, z], b], n: norm([h, 0, r]), col: p.col });
    } else {
      const a = [x + w / 2, Y0 + r, z + h], b = [x + w / 2, Y1 - r, z + h];
      F.push({ pts: [[X0, Y1, z], [X0, Y0, z], a, b], n: norm([-h, 0, r]), col: p.col });
      F.push({ pts: [[X1, Y0, z], [X1, Y1, z], b, a], n: norm([h, 0, r]), col: p.col });
      F.push({ pts: [[X0, Y0, z], [X1, Y0, z], a], n: norm([0, -h, r]), col: p.col });
      F.push({ pts: [[X1, Y1, z], [X0, Y1, z], b], n: norm([0, h, r]), col: p.col });
    }
    return F;
  }
  function pyramid(p) {
    const { x, y, z, w, d, h } = p, a = [x + w / 2, y + d / 2, z + h], F = [];
    F.push({ pts: [[x, y, z], [x + w, y, z], a], n: norm([0, -h, d / 2]), col: p.col });
    F.push({ pts: [[x + w, y + d, z], [x, y + d, z], a], n: norm([0, h, d / 2]), col: p.col });
    F.push({ pts: [[x, y + d, z], [x, y, z], a], n: norm([-h, 0, w / 2]), col: p.col });
    F.push({ pts: [[x + w, y, z], [x + w, y + d, z], a], n: norm([h, 0, w / 2]), col: p.col });
    F.forEach((f) => { f.unknown = p.unknown; });
    return F;
  }
  // lutande skiva (taket över paviljongen): z0 vid södra kanten, z1 vid norra
  function slab(p) {
    const { x, y, w, d, z0, z1 } = p, t = p.th || 0.6, F = [];
    const tp = [[x, y, z0], [x + w, y, z0], [x + w, y + d, z1], [x, y + d, z1]];
    const n = norm([0, -(z1 - z0), d]);
    if (!p.hideTop) F.push({ pts: tp, n, col: p.col });
    F.push({ pts: tp.slice().reverse().map((q) => [q[0], q[1], q[2] - t]), n: n.map((v) => -v), col: p.under || shade(p.col, -0.3) });
    F.push({ pts: [[x, y, z0 - t], [x + w, y, z0 - t], [x + w, y, z0], [x, y, z0]], n: [0, -1, 0], col: shade(p.col, -0.15) });
    F.push({ pts: [[x + w, y, z0 - t], [x + w, y + d, z1 - t], [x + w, y + d, z1], [x + w, y, z0]], n: [1, 0, 0], col: shade(p.col, -0.15) });
    F.push({ pts: [[x, y + d, z1 - t], [x, y, z0 - t], [x, y, z0], [x, y + d, z1]], n: [-1, 0, 0], col: shade(p.col, -0.15) });
    return F;
  }
  // cylinder (det runda tornet): fönsterrader läggs mitt på varje segment
  function cyl(p) {
    const { x, y, z = 0, r, h, n = 16 } = p, F = [];
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2, seg = r * (a1 - a0);
      const face = (u, v) => { const a = a0 + (u / seg) * (a1 - a0); return [x + (r + 0.03) * Math.cos(a), y + (r + 0.03) * Math.sin(a), z + v]; };
      const wins = [];
      (p.rows || []).forEach(([v, hh, frac, kind]) => { if (p.skip && p.skip.includes(k)) return; const b = seg * frac; wins.push(...wallWins(face, [[(seg - b) / 2, v, b, hh, kind]], 0, seg, p)); });
      F.push({ pts: [[x + r * Math.cos(a0), y + r * Math.sin(a0), z], [x + r * Math.cos(a1), y + r * Math.sin(a1), z], [x + r * Math.cos(a1), y + r * Math.sin(a1), z + h], [x + r * Math.cos(a0), y + r * Math.sin(a0), z + h]], n: [Math.cos(am), Math.sin(am), 0], col: p.col, wins, unknown: p.unknown });
    }
    if (!p.noTop) F.push({ pts: Array.from({ length: n }, (_, k) => [x + r * Math.cos(k / n * Math.PI * 2), y + r * Math.sin(k / n * Math.PI * 2), z + h]), n: [0, 0, 1], col: p.top || p.col });
    return F;
  }
  function cone(p) {
    const { x, y, z, r, h, n = 16 } = p, F = [], apex = [x, y, z + h];
    for (let k = 0; k < n; k++) { const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2; F.push({ pts: [[x + r * Math.cos(a0), y + r * Math.sin(a0), z], [x + r * Math.cos(a1), y + r * Math.sin(a1), z], apex], n: norm([Math.cos(am) * h, Math.sin(am) * h, r]), col: p.col, unknown: p.unknown }); }
    return F;
  }
  // brutet tak (mansardtak) med nock längs x: brant nedre del, flack övre del
  function mansard(p) {
    const { x, y, z, w, d, h1, h2, i = 1.2, o = 0.4 } = p, X0 = x - o, X1 = x + w + o, Y0 = y - o, Y1 = y + d + o, ym = y + d / 2, zb = z + h1, zt = zb + h2, F = [];
    F.push({ pts: [[X0, Y0, z], [X1, Y0, z], [X1, Y0 + i, zb], [X0, Y0 + i, zb]], n: norm([0, -h1, i]), col: p.col });
    F.push({ pts: [[X0, Y0 + i, zb], [X1, Y0 + i, zb], [X1, ym, zt], [X0, ym, zt]], n: norm([0, -h2, ym - Y0 - i]), col: shade(p.col, 0.08) });
    F.push({ pts: [[X1, Y1, z], [X0, Y1, z], [X0, Y1 - i, zb], [X1, Y1 - i, zb]], n: norm([0, h1, i]), col: p.col });
    F.push({ pts: [[X1, Y1 - i, zb], [X0, Y1 - i, zb], [X0, ym, zt], [X1, ym, zt]], n: norm([0, h2, Y1 - i - ym]), col: shade(p.col, 0.08) });
    F.push({ pts: [[x, y + d, z], [x, y, z], [x, y + i, zb], [x, ym, zt], [x, y + d - i, zb]], n: [-1, 0, 0], col: p.wall });
    F.push({ pts: [[x + w, y, z], [x + w, y + d, z], [x + w, y + d - i, zb], [x + w, ym, zt], [x + w, y + i, zb]], n: [1, 0, 0], col: p.wall });
    return F;
  }
  // mönster på en skiva (det färgade glastaket): rutor ovanpå och under
  function tiles(p) {
    const { x, y, w, d, z0, z1, nx = 12, ny = 10, cols } = p, F = [], th = p.th || 0.6;
    let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const n = norm([0, -(z1 - z0), d]);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const c = cols[Math.floor(rnd() * cols.length)];
      const X = (a) => x + (w * a) / nx, Y = (b) => y + (d * b) / ny, Z = (b) => z0 + ((z1 - z0) * b) / ny;
      const q = [[X(i), Y(j), Z(j)], [X(i + 1), Y(j), Z(j)], [X(i + 1), Y(j + 1), Z(j + 1)], [X(i), Y(j + 1), Z(j + 1)]];
      if (p.topTiles) F.push({ pts: q.map((v) => [v[0], v[1], v[2] + 0.03]), n, col: mixGlass(c, p.glass), noEdge: true });
      F.push({ pts: q.slice().reverse().map((v) => [v[0], v[1], v[2] - th - 0.03]), n: n.map((t) => -t), col: c, noEdge: true });
    }
    return F;
  }
  const mixGlass = (c, g) => { if (!g) return c; const a = hex(c), b = hex(g); return toHex(a.map((v, k) => v * 0.55 + b[k] * 0.45)); };
  // lutande stolpe från bas till topp, kvadratiskt tvärsnitt
  function beam(p) {
    const b = [p.x0, p.y0, p.z0], t = [p.x1, p.y1, p.z1], hw = (p.wd || 0.45) / 2, F = [];
    const c = [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2, (b[2] + t[2]) / 2];
    const corners = (q) => [[q[0] - hw, q[1] - hw, q[2]], [q[0] + hw, q[1] - hw, q[2]], [q[0] + hw, q[1] + hw, q[2]], [q[0] - hw, q[1] + hw, q[2]]];
    const B = corners(b), T = corners(t);
    for (let k = 0; k < 4; k++) {
      const pts = [B[k], B[(k + 1) % 4], T[(k + 1) % 4], T[k]];
      const e1 = pts[1].map((v, i) => v - pts[0][i]), e2 = pts[3].map((v, i) => v - pts[0][i]);
      let n = norm([e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]);
      const mid = pts.reduce((a, q) => a.map((v, i) => v + q[i] / 4), [0, 0, 0]);
      if ((mid[0] - c[0]) * n[0] + (mid[1] - c[1]) * n[1] < 0) n = n.map((v) => -v);
      F.push({ pts, n, col: p.col });
    }
    return F;
  }
  function parts(model) {
    let F = [], items = [];
    model.parts.forEach((p) => {
      if (p.t === 'box') F = F.concat(box(p));
      else if (p.t === 'gable') F = F.concat(gable(p));
      else if (p.t === 'hip') F = F.concat(hip(p));
      else if (p.t === 'pyr') F = F.concat(pyramid(p));
      else if (p.t === 'slab') F = F.concat(slab(p));
      else if (p.t === 'cyl') F = F.concat(cyl(p));
      else if (p.t === 'beam') F = F.concat(beam(p));
      else if (p.t === 'cone') F = F.concat(cone(p));
      else if (p.t === 'mansard') F = F.concat(mansard(p));
      else if (p.t === 'tiles') F = F.concat(tiles(p));
      else if (['tree', 'stone', 'lamp', 'parasol', 'ball', 'table', 'hedge'].includes(p.t)) items.push(p);
    });
    return { F, items };
  }

  /* ---------- Kameran ---------- */
  function cam(A, E) {
    const a = A * Math.PI / 180, e = E * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e);
    return {
      P: (q) => { const xr = q[0] * ca - q[1] * sa, yr = q[0] * sa + q[1] * ca; return [xr, -q[2] * ce - yr * se, yr * ce - q[2] * se]; },
      vis: (n) => { const nyr = n[0] * sa + n[1] * ca; return -nyr * ce + n[2] * se > 0.02; }
    };
  }

  /* ---------- Rita ---------- */
  // mode: 'day' (snett ovanifrån), 'elev' (fasaden rakt framifrån), 'eve' (snett ovanifrån i kvällsljus)
  function render(model, mode, opt) {
    opt = opt || {};
    const eve = mode === 'eve', elev = mode === 'elev';
    const C = elev ? cam(0, model.elevE || 0) : cam(opt.A !== undefined ? opt.A : (model.A !== undefined ? model.A : -32), opt.E || 40);
    const S = 10; // 10 enheter per meter
    const { F, items } = parts(model);
    const light = (col, n) => { const b = 0.68 + 0.36 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]); return eve ? mul(col, b * 0.42, [6, 8, 26]) : mul(col, Math.min(1.08, b)); };
    const pr = (q) => { const r = C.P(q); return [r[0] * S, r[1] * S, r[2]]; };
    let body = '', minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
    const grow = (x, y) => { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); };
    const poly = (pts, attrs) => `<polygon points="${pts.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' ')}" ${attrs}/>`;
    // marken först
    let ground = '';
    if (!elev) (model.ground || []).forEach((g) => { const pts = g.pts.map((q) => pr([q[0], q[1], 0])); pts.forEach((q) => grow(q[0], q[1])); ground += poly(pts, `fill="${eve ? mul(g.col, 0.38, [4, 6, 20]) : g.col}"` + (g.dash ? ` stroke="${eve ? '#8d7f6c' : '#8a7663'}" stroke-width="2" stroke-dasharray="8 6" fill-opacity=".55"` : '')); });
    else { const gy = 0; ground = ''; }
    // ytor och föremål sorteras efter avstånd
    const draw = [];
    F.forEach((f) => { if (!C.vis(f.n)) return; const pts = f.pts.map(pr); const dist = pts.reduce((s, q) => s + q[2], 0) / pts.length; draw.push({ k: 'f', f, pts, dist }); });
    items.forEach((it) => { if (elev && model.elevHideTrees && it.t === 'tree') return; const c = pr([it.x, it.y, 0]); draw.push({ k: it.t, it, c, dist: c[2] - 0.5 }); });
    draw.sort((a, b) => b.dist - a.dist);
    draw.forEach((dobj) => {
      if (dobj.k === 'f') {
        const { f, pts } = dobj; pts.forEach((q) => grow(q[0], q[1]));
        if (f.unknown) { body += poly(pts, `fill="${eve ? '#2c2a33' : '#eee6d6'}" fill-opacity=".9" stroke="${eve ? '#8d7f6c' : '#8a7663'}" stroke-width="2" stroke-dasharray="8 6" stroke-linejoin="round"`); return; }
        const c = light(f.col, f.n);
        body += poly(pts, f.noEdge ? `fill="${c}" stroke="${c}" stroke-width="0.6"` : `fill="${c}" stroke="${shade(c, -0.2)}" stroke-width="0.9" stroke-linejoin="round"`);
        (f.wins || []).forEach((wdef) => {
          const wp = wdef.pts.map(pr);
          if (wdef.kind === 'door') body += poly(wp, `fill="${eve ? '#1c1714' : '#4a3426'}"`);
          else if (wdef.kind === 'shop') { const on = eve && wdef.lit !== false && !model.dark; body += poly(wp, `fill="${on ? '#f6cf7a' : (eve ? '#1b2030' : '#cfd8dc')}" ${eve ? '' : 'fill-opacity=".85"'}`); }
          else if (wdef.kind === 'panel') body += poly(wp, `fill="${eve ? mul(wdef.frame || '#8e3b2a', 0.5) : (wdef.frame || '#8e3b2a')}"`);
          else if (wdef.kind === 'xtrim') { body += poly(wp, `fill="none" stroke="${eve ? '#8d8574' : '#f4efe6'}" stroke-width="1.2"`); body += `<path d="M${f1(wp[0][0])} ${f1(wp[0][1])} L${f1(wp[2][0])} ${f1(wp[2][1])} M${f1(wp[1][0])} ${f1(wp[1][1])} L${f1(wp[3][0])} ${f1(wp[3][1])}" stroke="${eve ? '#8d8574' : '#f4efe6'}" stroke-width="1.2"/>`; }
          else if (wdef.kind === 'clock') body += poly(wp, `fill="${eve ? '#8d8574' : '#f6f2ea'}" stroke="#2b2622" stroke-width="1"`);
          else if (wdef.kind === 'silver') body += poly(wp, `fill="${eve ? '#55585e' : '#c9ccd1'}" stroke="${eve ? '#6c6f75' : '#e6e8eb'}" stroke-width="0.8"`);
          else {
            const lit = eve && (wdef.lit !== false) && !model.dark;
            if (lit) body += poly(wp.map((q, i, arr) => { const cx = arr.reduce((s, r) => s + r[0], 0) / arr.length, cy = arr.reduce((s, r) => s + r[1], 0) / arr.length; return [cx + (q[0] - cx) * 1.9, cy + (q[1] - cy) * 1.9]; }), 'fill="#f0cd82" fill-opacity=".16"');
            body += poly(wp, `fill="${lit ? '#f6d27e' : (eve ? '#1b2030' : '#3a4a5c')}" stroke="${wdef.frame || (eve ? '#5b5348' : '#f4efe6')}" stroke-width="${elev ? 1.6 : 1.1}"`);
          }
        });
      } else if (dobj.k === 'tree') {
        const { it, c } = dobj, r = (it.r || 3) * S, hgt = (it.h || 7) * S, top = elev ? [c[0], c[1] - hgt * 0.72] : C.P([it.x, it.y, (it.h || 7) * 0.72]).map((v, i) => (i < 2 ? v * S : v));
        grow(top[0] - r, top[1] - r); grow(top[0] + r, c[1]);
        body += `<line x1="${f1(c[0])}" y1="${f1(c[1])}" x2="${f1(top[0])}" y2="${f1(top[1])}" stroke="${eve ? '#2a2018' : '#6b4a32'}" stroke-width="${f1(r * 0.12)}"/>`;
        body += `<circle cx="${f1(top[0] + r * 0.15)}" cy="${f1(top[1] + r * 0.2)}" r="${f1(r)}" fill="#000" opacity=".12"/><circle cx="${f1(top[0])}" cy="${f1(top[1])}" r="${f1(r)}" fill="${eve ? '#233024' : (it.col || '#5c7d48')}"/><circle cx="${f1(top[0] - r * 0.3)}" cy="${f1(top[1] - r * 0.3)}" r="${f1(r * 0.5)}" fill="${eve ? '#2c3a2c' : shade(it.col || '#5c7d48', 0.12)}"/>`;
      } else if (dobj.k === 'stone') {
        const { it, c } = dobj, top = C.P([it.x, it.y, it.h]).map((v, i) => (i < 2 ? v * S : v)), wd = (it.w || 0.6) * S;
        grow(c[0] - wd, top[1]); grow(c[0] + wd, c[1]);
        body += `<path d="M${f1(c[0] - wd / 2)} ${f1(c[1])} L${f1(top[0] - wd * 0.35)} ${f1(top[1] + wd * 0.3)} Q${f1(top[0])} ${f1(top[1] - wd * 0.2)} ${f1(top[0] + wd * 0.35)} ${f1(top[1] + wd * 0.3)} L${f1(c[0] + wd / 2)} ${f1(c[1])} Z" fill="${eve ? '#3a3836' : '#8c8780'}"/>`;
      } else if (dobj.k === 'parasol') {
        const it = dobj.it, c = dobj.c, R = it.r || 1.4, zt = 2.4, ring = Array.from({ length: 10 }, (_, k) => pr([it.x + R * Math.cos(k / 10 * Math.PI * 2), it.y + R * Math.sin(k / 10 * Math.PI * 2), zt])), topc = pr([it.x, it.y, zt + 0.5]);
        ring.forEach((q) => grow(q[0], q[1]));
        body += `<line x1="${f1(c[0])}" y1="${f1(c[1])}" x2="${f1(topc[0])}" y2="${f1(topc[1])}" stroke="#6b5a48" stroke-width="1.6"/>` + poly(ring, `fill="${eve ? '#8a8478' : '#f4f1ea'}" stroke="${eve ? '#6d685f' : '#d9d3c6'}" stroke-width="1"`) + `<circle cx="${f1(topc[0])}" cy="${f1(topc[1])}" r="1.6" fill="#8a7663"/>`;
        if (it.table) { const t = pr([it.x, it.y, 0.75]); body += `<ellipse cx="${f1(t[0])}" cy="${f1(t[1] + 8)}" rx="9" ry="4" fill="${eve ? '#4a3a2c' : '#a8713f'}"/>`; }
      } else if (dobj.k === 'table') {
        const it = dobj.it, q = pr([it.x, it.y, 0.75]); grow(q[0], q[1]);
        body += `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="6" ry="3" fill="${eve ? '#4a3a2c' : (it.col || '#6f8da0')}"/><line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(q[0])}" y2="${f1(q[1] + 7)}" stroke="#4a4038" stroke-width="1"/>`;
      } else if (dobj.k === 'ball') {
        const q = pr([dobj.it.x, dobj.it.y, dobj.it.z]); grow(q[0], q[1] - 6);
        body += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1((dobj.it.r || 0.4) * S)}" fill="${eve ? '#8a7530' : '#d7a24c'}"/>` + (dobj.it.spike ? `<line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(q[0])}" y2="${f1(q[1] - 14)}" stroke="${eve ? '#8a7530' : '#d7a24c'}" stroke-width="1.6"/>` : '');
      } else if (dobj.k === 'lamp') {
        const { c } = dobj, top = C.P([dobj.it.x, dobj.it.y, 4.2]).map((v, i) => (i < 2 ? v * S : v));
        grow(c[0], top[1] - 6);
        body += `<line x1="${f1(c[0])}" y1="${f1(c[1])}" x2="${f1(top[0])}" y2="${f1(top[1])}" stroke="#2b2622" stroke-width="2.4"/>` + (eve ? `<circle cx="${f1(top[0])}" cy="${f1(top[1])}" r="40" fill="#f0cd82" opacity=".18"/>` : '') + `<circle cx="${f1(top[0])}" cy="${f1(top[1])}" r="4.5" fill="${eve ? '#ffe2a0' : '#3a2c20'}"/>`;
      }
    });
    if (elev) { // marklinje för fasaden
      let gy = -1e9; F.forEach((f) => f.pts.forEach((q) => { if (q[2] <= 0.01) gy = Math.max(gy, pr(q)[1]); })); if (gy < -1e8) gy = pr([0, 0, 0])[1];
      ground = `<rect x="${f1(minx - 40)}" y="${f1(gy)}" width="${f1(maxx - minx + 80)}" height="30" fill="${eve ? '#2a2620' : (model.elevGround || '#cdbb97')}"/>`;
      grow(minx, gy + 26);
    }
    const pad = opt.pad !== undefined ? opt.pad : 30, vx = minx - pad, vy = miny - pad, vw = maxx - minx + 2 * pad, vh = maxy - miny + 2 * pad;
    const sky = eve ? `<rect x="${f1(vx)}" y="${f1(vy)}" width="${f1(vw)}" height="${f1(vh)}" fill="#1a1830"/>` : '';
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(vx)} ${f1(vy)} ${f1(vw)} ${f1(vh)}">${sky}${ground}${body}</svg>`, w: vw, h: vh };
  }

  /* ---------- Fönsterrader ---------- */
  const row = (n, start, step, v, b, h, kind) => Array.from({ length: n }, (_, i) => [start + i * step, v, b, h, kind]);

  /* ---------- Modellerna ---------- */
  const RED = '#94392c', WHITE = '#f1ece2', ROOF = '#4b4744';
  const M = {};

  // Måltidens hus med Sevillapaviljongen. Bilder: Anders foton maltidens-hus-i-norden 1–3 (förlaga, inte för spelet),
  // gatubilder 07-26 15.57.24, 15.56.43, 15.57.12. Den vita flygeln behålls (Anders 21 december).
  const GLASS = ['#d8352a', '#2a4fb8', '#2f8f4e', '#f2c33a', '#f08a2a', '#f4efe6', '#1d1d22', '#6aa0d8', '#e45a8a'];
  const WOOD = ['#b5532a', '#c4662c', '#a9472a', '#cf7a34'];
  const postCluster = (cx, cy, z0, z1) => {
    const zt = z1 - 4.2; // där stammen slutar och strävorna börjar
    const trunk = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], k) => ({ t: 'box', x: cx + sx * 0.32 - 0.24, y: cy + sy * 0.32 - 0.24, z: z0 + 0.5, w: 0.48, d: 0.48, h: zt - z0 - 0.5, col: WOOD[k % WOOD.length], noTop: true }));
    const struts = [[-4.2, -3.2], [4.2, -3.2], [-4.2, 3.2], [4.2, 3.2], [0, -4.6], [0, 4.6]].map(([dx, dy]) => ({ t: 'beam', x0: cx, y0: cy, z0: zt, x1: cx + dx, y1: cy + dy, z1: z1 - 0.2, wd: 0.3, col: '#e2b83c' }));
    return trunk.concat(struts, [{ t: 'box', x: cx - 0.8, y: cy - 0.8, z: z0, w: 1.6, d: 1.6, h: 0.5, col: '#8f8a83' }]);
  };
  M.maltid = {
    A: -34, elevE: -9,
    ground: [{ pts: [[-34, -30], [84, -30], [84, 30], [-34, 30]], col: '#8f9b62' }, { pts: [[-34, -30], [84, -30], [84, -22], [-34, -22]], col: '#bfb3a0' }],
    parts: [
      // den vita flygeln, som förut
      { t: 'box', x: -6, y: 0, w: 38, d: 14, h: 7.4, col: '#ebe7df', top: '#d9d3c7', topUnknown: true,
        win: { S: row(9, 2, 3.9, 1.0, 2.4, 1.7).concat(row(12, 1.6, 3.0, 4.4, 1.2, 1.5)), W: row(3, 2, 4, 4.4, 1.2, 1.5) } },
      { t: 'box', x: -2, y: 3, w: 13, d: 8, z: 7.4, h: 2.8, col: '#d8b45a', top: '#c9a650', win: { S: row(4, 1.2, 3, 0.8, 1.6, 1.2) } },
      // flyglarna på var sin sida om tornet: ljusa plåtväggar, gul takfot
      { t: 'box', x: 32, y: 0, w: 9, d: 16, h: 10.5, col: '#dcdcd6', top: '#e0b63c' },
      { t: 'box', x: 59, y: 0, w: 9, d: 16, h: 10.5, col: '#dcdcd6', top: '#e0b63c' },
      // det runda mörka tornet: glas nederst, höga fönster med silverpaneler, kvadratiska fönster överst
      { t: 'cyl', x: 50, y: 6, r: 8, h: 11.6, n: 18, col: '#2d2826', top: '#3a3532', frame: '#f1ece2',
        rows: [[0.2, 2.8, 0.7], [3.4, 2.0, 0.66, 'silver'], [5.6, 2.8, 0.62], [9.3, 1.3, 0.5]] },
      { t: 'cyl', x: 50, y: 6, r: 8.1, z: 11.6, h: 1.0, n: 18, col: '#d9d9d4', noTop: true },
      { t: 'cyl', x: 50, y: 6, r: 4.2, z: 11.6, h: 2.6, n: 16, col: '#eee7d6', top: '#e6dcc6' },
      { t: 'cone', x: 50, y: 6, z: 14.2, r: 3.2, h: 3.2, n: 16, col: '#d0a743' },
      // glastaket: flackt sadeltak, färgade glasrutor, gula kantbalkar
      { t: 'slab', x: 30, y: -12, w: 40, d: 18, z0: 18.0, z1: 19.6, th: 0.5, col: '#b8b4aa', under: '#cf9b3d', hideTop: true },
      { t: 'slab', x: 30, y: 6, w: 40, d: 18, z0: 19.6, z1: 18.0, th: 0.5, col: '#b8b4aa', under: '#cf9b3d', hideTop: true },
      { t: 'tiles', x: 30.5, y: -11.5, w: 39, d: 17.5, z0: 18.0, z1: 19.6, th: 0.5, nx: 16, ny: 7, cols: GLASS, topTiles: true, glass: '#c9cdd2' },
      { t: 'tiles', x: 30.5, y: 6, w: 39, d: 17.5, z0: 19.6, z1: 18.0, th: 0.5, nx: 16, ny: 7, cols: GLASS, topTiles: true, glass: '#c9cdd2' },
      // trädlika pelare i röd och orange trä, fyra i varje grupp
      ...[[33, -9], [44, -9], [56, -9], [67, -9], [33, 21], [67, 21]].flatMap(([x, y]) => postCluster(x, y, 0, 17.6)),
      { t: 'stone', x: 12, y: -16, h: 2.6, w: 0.8 }, { t: 'stone', x: 22, y: -19, h: 2.0, w: 0.7 },
      { t: 'parasol', x: 38, y: -17, r: 1.2, table: 1 }, { t: 'parasol', x: 60, y: -17, r: 1.2, table: 1 },
      { t: 'lamp', x: 2, y: -24 }, { t: 'lamp', x: 20, y: -24 },
      { t: 'tree', x: -20, y: 8, r: 3.6, h: 10 }, { t: 'tree', x: -26, y: 20, r: 4, h: 11 }, { t: 'tree', x: 78, y: 22, r: 4, h: 12, col: '#4a6a3c' }
    ]
  };

  // Gästgivaregården: huvudbyggnaden är tvåvåningshuset på Prästgatan (Anders 21 december), utan skylt.
  // Bilder: gästgiveriet.jpeg, gästgiveriet 4.jpeg, gästgiveriet3.jpeg (innergården), gästgibveriet på prästgatan.jpeg (vinter).
  M.gast = {
    A: -30,
    ground: [{ pts: [[-12, -14], [52, -14], [52, 42], [-12, 42]], col: '#cfc5b3' }, { pts: [[-12, -14], [52, -14], [52, -1], [-12, -1]], col: '#bfb6a6' }, { pts: [[2, 10], [40, 10], [40, 26], [2, 26]], col: '#d9d2c4' }],
    parts: [
      // gavelhuset mot gatan: två våningar, runt fönster i gaveln
      { t: 'box', x: 0, y: 0, w: 10, d: 15, h: 6.6, col: RED, corner: WHITE,
        win: { S: [[1.4, 1.0, 1.4, 1.9], [7.2, 1.0, 1.4, 1.9], [1.4, 4.0, 1.4, 1.8], [7.2, 4.0, 1.4, 1.8], [4.3, 0, 1.5, 2.5, 'door']], W: row(4, 1.5, 3.4, 1.0, 1.3, 1.8).concat(row(4, 1.5, 3.4, 4.0, 1.3, 1.7)) } },
      { t: 'gable', x: 0, y: 0, z: 6.6, w: 10, d: 15, h: 4.4, axis: 'y', col: '#8d8a85', wall: RED, frame: WHITE },
      { t: 'box', x: 4.5, y: -0.05, z: 8.0, w: 1.0, d: 0.05, h: 1.0, col: RED, noTop: true, win: { S: [[0, 0, 1.0, 1.0, 'round']] }, frame: WHITE },
      // huvudbyggnadens långa del längs Prästgatan: två våningar, vita lister
      { t: 'box', x: 10, y: 0, w: 28, d: 10, h: 6.4, col: RED, corner: WHITE,
        win: { S: row(7, 1.4, 3.9, 1.0, 1.2, 1.7).concat(row(7, 1.4, 3.9, 4.0, 1.1, 1.6)) } },
      { t: 'gable', x: 10, y: 0, z: 6.4, w: 28, d: 10, h: 3.0, axis: 'x', col: '#8d8a85', wall: RED },
      ...[16, 25, 33].map((x) => ({ t: 'box', x, y: -0.06, w: 0.25, d: 0.06, h: 6.4, col: WHITE, noTop: true })),
      { t: 'box', x: 18, y: 4.5, z: 8.2, w: 1.0, d: 1.0, h: 2.0, col: '#7a6a5c' },
      // gården: den låga längan med mörkgrått brutet tak, takkupor med runda fönster och skorstenar
      { t: 'box', x: 2, y: 26, w: 38, d: 9, h: 3.4, col: RED, corner: WHITE,
        win: { S: [[2, 0.5, 1.3, 2.2], [6, 0, 1.6, 2.7, 'door'], [10, 0.5, 1.3, 2.2], [14, 0, 2.6, 2.8, 'door'], [19, 0.5, 1.3, 2.2], [23, 0.5, 1.3, 2.2], [27, 0, 1.6, 2.7, 'door'], [31, 0.5, 1.3, 2.2], [35, 0.5, 1.3, 2.2]] } },
      { t: 'mansard', x: 2, y: 26, z: 3.4, w: 38, d: 9, h1: 2.2, h2: 1.4, i: 1.4, col: '#4b4a4a', wall: RED },
      ...[[9, 'round'], [21, 'round'], [31, 'arch']].flatMap(([x, k]) => [
        { t: 'box', x, y: 26.6, z: 4.0, w: 2.6, d: 1.6, h: 2.0, col: WHITE, win: { S: k === 'round' ? [[0.55, 0.3, 1.5, 1.5, 'round']] : [[0.4, 0.2, 1.8, 1.6, 'arch']] }, frame: '#9a9690' },
        { t: 'gable', x, y: 26.6, z: 6.0, w: 2.6, d: 1.6, h: 1.1, axis: 'y', col: '#4b4a4a', wall: WHITE, o: 0.15 }]),
      { t: 'box', x: 6, y: 30, z: 6.4, w: 0.9, d: 0.9, h: 2.2, col: '#8e4a36' }, { t: 'box', x: 17, y: 30, z: 6.4, w: 0.9, d: 0.9, h: 2.2, col: '#8e4a36' }, { t: 'box', x: 28, y: 30, z: 6.4, w: 0.9, d: 0.9, h: 2.2, col: '#8e4a36' },
      // uteserveringen på innergården
      { t: 'parasol', x: 10, y: 18, r: 1.8, table: 1 }, { t: 'parasol', x: 18, y: 21, r: 1.8, table: 1 }, { t: 'parasol', x: 27, y: 18, r: 1.8, table: 1 },
      { t: 'tree', x: 46, y: 30, r: 4, h: 11 }, { t: 'tree', x: -8, y: 30, r: 3.6, h: 10 }, { t: 'lamp', x: -4, y: -4 }, { t: 'lamp', x: 24, y: -4 }
    ]
  };

  // Kyrkan: röd träkyrka med takkupor, vita rundbågade fönster och rött torn med spetsig huv.
  // Bilder: kyrkan.jpg, kyrkan.jpeg, kyrkan2.jpeg (förlaga). Takets färg: fotona visar mörkt grågrönt (se LEVERANSNOT).
  const CH = '#9b3426', CROOF = '#4f5d53';
  M.kyrkan = {
    A: -36, dark: true,
    ground: [{ pts: [[-14, -16], [44, -16], [44, 30], [-14, 30]], col: '#8f9b62' }, { pts: [[-14, -16], [44, -16], [44, -11], [-14, -11]], col: '#b9aa8a' }],
    parts: [
      // stenmuren runt kyrkogården
      { t: 'box', x: -12, y: -10, w: 54, d: 0.9, h: 0.9, col: '#9c958a' },
      // långhuset
      { t: 'box', x: 6, y: 0, w: 24, d: 12, h: 6.4, col: CH,
        win: { S: [[3, 1.4, 2.0, 3.8, 'arch'], [9.5, 1.4, 2.0, 3.8, 'arch'], [19, 1.4, 2.0, 3.8, 'arch']], N: [[3, 1.4, 2.0, 3.8, 'arch'], [12, 1.4, 2.0, 3.8, 'arch'], [19, 1.4, 2.0, 3.8, 'arch']] }, frame: '#f4efe6' },
      { t: 'hip', x: 6, y: 0, z: 6.4, w: 24, d: 12, h: 4.8, col: CROOF, o: 0.6 },
      // korsarmen
      { t: 'box', x: 18, y: -5, w: 9, d: 22, h: 6.4, col: CH,
        win: { S: [[3.4, 0, 2.2, 3.2, 'arch'], [3.5, 4.0, 2.0, 1.2, 'round']], E: [[3, 1.4, 2.0, 3.8, 'arch'], [16, 1.4, 2.0, 3.8, 'arch']] }, frame: '#f4efe6' },
      { t: 'hip', x: 18, y: -5, z: 6.4, w: 9, d: 22, h: 4.8, col: CROOF, o: 0.6 },
      // takkupor
      ...[[10, 0.2], [24.5, -5.3]].flatMap(([x, y]) => [
        { t: 'box', x, y: y + 1.2, z: 7.0, w: 1.8, d: 1.4, h: 1.6, col: '#f1ece2', win: { S: [[0.35, 0.25, 1.1, 1.1]] }, frame: '#9a9690' },
        { t: 'gable', x, y: y + 1.2, z: 8.6, w: 1.8, d: 1.4, h: 0.9, axis: 'y', col: CROOF, wall: '#f1ece2', o: 0.12 }]),
      // tornet i väster med spetsig huv, urtavlor och kula
      { t: 'box', x: 0, y: 3, w: 6, d: 6, h: 15.5, col: CH, win: { S: [[2.2, 11.5, 1.6, 1.8]], W: [[2.2, 11.5, 1.6, 1.8]], E: [[2.2, 11.5, 1.6, 1.8]] }, frame: '#4a3426' },
      { t: 'hip', x: 0, y: 3, z: 15.5, w: 6, d: 6, h: 1.0, col: CROOF, o: 0.5 },
      { t: 'box', x: 1.3, y: 4.3, z: 16.5, w: 3.4, d: 3.4, h: 1.8, col: CROOF, win: { S: [[0.95, 0.25, 1.5, 1.5, 'round']], W: [[0.95, 0.25, 1.5, 1.5, 'round']] }, frame: '#f4efe6' },
      { t: 'pyr', x: 1.3, y: 4.3, z: 18.3, w: 3.4, d: 3.4, h: 4.6, col: CROOF },
      { t: 'ball', x: 3, y: 6, z: 23.1, r: 0.35, spike: 1 },
      { t: 'tree', x: -9, y: 14, r: 4.2, h: 13, col: '#3f5d36' }, { t: 'tree', x: 38, y: 4, r: 4, h: 12 }, { t: 'tree', x: 36, y: 22, r: 3.6, h: 11 }
    ]
  };

  // Husen vid torget. Bilder: torget.jpeg, torget2.jpeg, torget 3.jpg (museum och vykort, förlaga), guldkringlan2.jpg,
  // guldkringlan vid torget.jpg, gatubilder 07-26 16.10.00, 16.10.10, 16.00.38. Inga skyltar eller namn i spelet.
  // Husens ordning runt torget ska följa kartdatan; här står de i en rad mot torget.
  M.torget = {
    A: -26, elevHideTrees: true,
    ground: [{ pts: [[-12, -40], [92, -40], [92, 26], [-12, 26]], col: '#cfc5b3' }, { pts: [[-12, -34], [92, -34], [92, -4], [-12, -4]], col: '#d6ccb8' }, { pts: [[-12, -40], [92, -40], [92, -36], [-12, -36]], col: '#b9aa8a' }],
    parts: [
      // det vita huset i två plan med grått sadeltak och skorsten
      { t: 'box', x: 0, y: 2, w: 14, d: 10, h: 6.4, col: '#e6ebee', corner: '#ffffff', win: { S: row(4, 1.4, 3.2, 1.1, 1.3, 1.8).concat(row(4, 1.4, 3.2, 4.2, 1.3, 1.6)).concat([[6.2, 0, 1.6, 2.5, 'door']]), W: row(2, 2, 4.5, 1.1, 1.3, 1.8) }, frame: '#ffffff' },
      { t: 'gable', x: 0, y: 2, z: 6.4, w: 14, d: 10, h: 3.6, axis: 'x', col: '#8d8c8a', wall: '#e6ebee' },
      { t: 'box', x: 4, y: 6.5, z: 8.4, w: 1, d: 1, h: 2.2, col: '#8e4a36' },
      // huset med kaféet (Guldkringlan): rött, tre plan, vita lister, ingång mitt på med ramp och räcke, ingen skylt
      { t: 'box', x: 18, y: 2, w: 16, d: 11, h: 9.4, col: '#9a3328', dark: true,
        win: { S: [[1.2, 1.2, 1.8, 2.2], [5.0, 1.2, 1.4, 2.0], [7.4, 0.6, 1.6, 2.8, 'door'], [10.2, 1.2, 1.4, 2.0], [13.2, 1.2, 1.6, 2.0]].concat(row(5, 1.0, 3.1, 4.3, 1.4, 1.8), row(5, 1.0, 3.1, 7.5, 1.1, 1.2)) }, frame: '#f4efe6' },
      { t: 'box', x: 18, y: 1.94, z: 3.6, w: 16, d: 0.06, h: 0.25, col: '#f4efe6', noTop: true },
      { t: 'gable', x: 18, y: 2, z: 9.4, w: 16, d: 11, h: 2.6, axis: 'x', col: '#7d7a76', wall: '#9a3328', unknown: true },
      { t: 'box', x: 17, y: -1.4, w: 18, d: 3.2, h: 0.6, col: '#b7b2aa' },
      { t: 'box', x: 17, y: -1.45, z: 0.6, w: 18, d: 0.08, h: 0.9, col: '#2b2622', noTop: true },
      // lanthandeln (Skolgatan 4): två plan, låg butiksdel med grön front, ingen skylt
      { t: 'box', x: 40, y: 6, w: 14, d: 9, h: 6.2, col: '#8a3a30', dark: true, win: { S: row(3, 2, 4, 4.0, 1.3, 1.4) } },
      { t: 'gable', x: 40, y: 6, z: 6.2, w: 14, d: 9, h: 3.4, axis: 'x', col: ROOF, wall: '#8a3a30' },
      { t: 'box', x: 38, y: 0, w: 22, d: 6, h: 3.4, col: '#8a3a30', top: '#55524f', dark: true,
        win: { S: [[1.6, 0, 3.6, 2.6, 'panel'], [2.0, 0, 2.8, 2.4, 'shop'], [6.2, 0.6, 3.4, 2.0, 'shop'], [12, 0.8, 1.4, 1.4], [16, 0.8, 1.4, 1.4]] }, frame: '#2f6b4f' },
      // det långa röda huset (Skolgatan 5)
      { t: 'box', x: 64, y: 2, w: 24, d: 8, h: 3.4, col: RED, corner: WHITE, win: { S: row(6, 2, 3.7, 0.9, 1.2, 1.5), W: [[3.4, 0.9, 1.2, 1.5]] } },
      { t: 'gable', x: 64, y: 2, z: 3.4, w: 24, d: 8, h: 3.0, axis: 'x', col: '#55524f', wall: RED, gableWin: true, frame: WHITE },
      { t: 'box', x: 71, y: 5.2, z: 5.2, w: 1, d: 1, h: 2.4, col: '#a5533c' }, { t: 'box', x: 80, y: 5.2, z: 5.2, w: 1, d: 1, h: 2.4, col: '#a5533c' },
      // torgets allé: två rader stora lövträd
      ...[4, 16, 28, 40, 52, 64, 76, 88].flatMap((x) => [{ t: 'tree', x, y: -14, r: 3.6, h: 11 }, { t: 'tree', x: x + 3, y: -30, r: 3.6, h: 11 }]),
      { t: 'lamp', x: 10, y: -5 }, { t: 'lamp', x: 58, y: -5 }
    ]
  };

  // Kvarnen vid älven. Bilder (förlaga): grythytteqwarn40.jpg, cafe-galleri-og-gardsbutikk.jpg, 4f1bd136…webp (bron).
  // Kvarnen ligger på södra stranden, kaféhuset mittemot på norra (Anders 21 december). Att det vita huset på bild 4 är kaféhuset är inte bekräftat.
  M.kvarnen = {
    A: -32, dark: true,
    ground: [{ pts: [[-14, -14], [46, -14], [46, 46], [-14, 46]], col: '#8f9b62' }, { pts: [[-14, -14], [-6, -14], [-6, 14], [-14, 14]], col: '#c9bda6' }, { pts: [[-14, 18], [46, 18], [46, 28], [-14, 28]], col: '#5f7f95' }],
    parts: [
      // kvarnen: putsad ljus bottenvåning, röd stående panel ovanpå, sadeltak med gavlarna mot gården och älven
      { t: 'box', x: 0, y: 0, w: 11, d: 15, h: 3.4, col: '#e6d9b4', win: { S: [[3.6, 0, 3.0, 2.7, 'door']], E: [[2.5, 1.0, 1.0, 1.2], [11, 1.0, 1.0, 1.2]], W: [[4, 1.0, 1.0, 1.2]] }, frame: '#f4efe6' },
      { t: 'box', x: 0, y: 0, z: 3.4, w: 11, d: 15, h: 3.6, col: '#a3362a', win: { S: [[4.6, 1.0, 1.6, 1.8]], E: [[3, 1.0, 0.9, 1.2], [10, 1.0, 0.9, 1.2]], N: [[4.6, 1.0, 1.6, 1.8]] }, frame: '#f4efe6' },
      { t: 'gable', x: 0, y: 0, z: 7.0, w: 11, d: 15, h: 4.6, axis: 'y', col: '#5a3a32', wall: '#a3362a', o: 0.6 },
      // dammluckan med stålram mot älven
      { t: 'box', x: 12, y: 15, w: 6, d: 3, h: 1.4, col: '#9aa1a6' },
      { t: 'box', x: 13, y: 16, w: 0.3, d: 0.3, h: 8, col: '#c9ced2', noTop: true }, { t: 'box', x: 17, y: 16, w: 0.3, d: 0.3, h: 8, col: '#c9ced2', noTop: true },
      { t: 'box', x: 13, y: 16, z: 7.8, w: 4.3, d: 0.3, h: 0.3, col: '#3a4a7a' },
      // gångbron över älven med gröna räcken
      { t: 'box', x: 22, y: 14, z: 0.9, w: 3, d: 18, h: 0.25, col: '#9c8f7c' },
      { t: 'box', x: 22, y: 14, z: 1.15, w: 0.15, d: 18, h: 1.0, col: '#8fa894', noTop: true }, { t: 'box', x: 24.85, y: 14, z: 1.15, w: 0.15, d: 18, h: 1.0, col: '#8fa894', noTop: true },
      // kaféhuset på norra stranden: vitputsat, två plan, mörkt tak med röda vindskivor (identiteten ska bekräftas)
      { t: 'box', x: 2, y: 32, w: 18, d: 10, h: 6.4, col: '#ece6d8', win: { S: row(5, 1.4, 3.4, 1.0, 1.2, 1.6).concat(row(5, 1.4, 3.4, 4.0, 1.2, 1.5)) }, frame: '#f4efe6' },
      { t: 'gable', x: 2, y: 32, z: 6.4, w: 18, d: 10, h: 3.6, axis: 'x', col: '#4f4f52', wall: '#a3362a', o: 0.5 },
      { t: 'box', x: 26, y: 32, w: 2.4, d: 2.4, h: 2.8, col: '#a3362a', win: { S: [[0.6, 0, 1.2, 2.1, 'door']] } },
      { t: 'gable', x: 26, y: 32, z: 2.8, w: 2.4, d: 2.4, h: 0.8, axis: 'x', col: '#4f4f52', wall: '#a3362a', o: 0.2 },
      // uteserveringen på gräset vid kvarnen
      { t: 'table', x: 14, y: 4 }, { t: 'table', x: 17, y: 8 }, { t: 'table', x: 15, y: 11 },
      { t: 'tree', x: -10, y: 2, r: 4, h: 12 }, { t: 'tree', x: 36, y: 6, r: 3.6, h: 12 }, { t: 'tree', x: 34, y: 40, r: 4.2, h: 13 }, { t: 'tree', x: -8, y: 38, r: 4, h: 12 }
    ]
  };

  // Herrgården: vit, från 1800-talet (Anders). Bilder (förlaga): herrgarden-i-grythyttan.jpg, moteslokaler-boende-grythyttan.jpg.
  // Framsidan syns. Gaveln och baksidan syns inte.
  M.herrgarden = {
    A: -24,
    ground: [{ pts: [[-12, -18], [48, -18], [48, 26], [-12, 26]], col: '#8f9b62' }, { pts: [[15, -18], [19, -18], [19, 0], [15, 0]], col: '#d2c7b2' }],
    parts: [
      { t: 'box', x: 0, y: 0, w: 34, d: 13, h: 7.8, col: '#f1eee6', corner: '#ffffff',
        win: { S: [1.6, 5.0, 8.4, 11.8, 20.8, 24.2, 27.6, 31.0].map((u) => [u, 1.1, 1.4, 2.1]).concat([1.6, 5.0, 8.4, 11.8, 20.8, 24.2, 27.6, 31.0].map((u) => [u, 4.6, 1.4, 2.1])), W: row(3, 2.4, 3.6, 1.1, 1.4, 2.1) }, frame: '#4d6157' },
      // mittpartiet med fronton, urtavla, balkong och grön dörr
      { t: 'box', x: 13.6, y: -0.6, w: 6.8, d: 0.6, h: 7.8, col: '#f4f1ea', win: { S: [[2.7, 0, 1.4, 2.6, 'door'], [2.6, 4.6, 1.6, 2.1]] }, frame: '#4d6157' },
      { t: 'gable', x: 13.6, y: -0.6, z: 7.8, w: 6.8, d: 3, h: 1.8, axis: 'y', col: '#6d655d', wall: '#f4f1ea', o: 0.25 },
      { t: 'box', x: 16.4, y: -0.64, z: 8.15, w: 1.2, d: 0.04, h: 1.2, col: '#f4f1ea', noTop: true, win: { S: [[0, 0, 1.2, 1.2, 'round']] }, frame: '#2b2622' },
      { t: 'box', x: 15.1, y: -1.9, z: 3.2, w: 3.8, d: 1.3, h: 0.25, col: '#e9e5dc' },
      { t: 'box', x: 15.1, y: -1.95, z: 3.45, w: 3.8, d: 0.08, h: 0.9, col: '#ffffff', noTop: true },
      { t: 'box', x: 15.3, y: -1.9, w: 3.4, d: 1.3, h: 0.6, col: '#bdb6aa' },
      { t: 'hip', x: 0, y: 0, z: 7.8, w: 34, d: 13, h: 4.2, col: '#6d655d', o: 0.6 },
      { t: 'box', x: 9, y: 5.8, z: 10.2, w: 1.1, d: 1.1, h: 2.2, col: '#3a3836' }, { t: 'box', x: 24, y: 5.8, z: 10.2, w: 1.1, d: 1.1, h: 2.2, col: '#3a3836' },
      // häcken framför, med en öppning mot gången
      { t: 'box', x: -2, y: -10, w: 16.5, d: 1.2, h: 1.4, col: '#6f8a4e' }, { t: 'box', x: 19.5, y: -10, w: 16.5, d: 1.2, h: 1.4, col: '#6f8a4e' },
      { t: 'tree', x: -8, y: -6, r: 4.6, h: 13 }, { t: 'tree', x: -9, y: 14, r: 4.2, h: 12 }, { t: 'tree', x: 42, y: 4, r: 4.4, h: 13 }
    ]
  };

  // Gamla stationen. Bilder (förlaga): 019EGHiJQzdJL.webp (gammalt svartvitt foto), 49351808…jpg (skylten och röda hus i dag).
  // Byggnaden ritas som på det gamla fotot. Färgen syns inte på ett svartvitt foto; röd är antagen och flaggad.
  const ST = '#94392c';
  M.stationen = {
    A: -30, dark: true,
    ground: [{ pts: [[-12, -22], [56, -22], [56, 22], [-12, 22]], col: '#cfc5b3' }, { pts: [[-12, -22], [56, -22], [56, -9], [-12, -9]], col: '#a39a8c' }, { pts: [[-12, -18.5], [56, -18.5], [56, -18], [-12, -18]], col: '#4a4038' }, { pts: [[-12, -15.5], [56, -15.5], [56, -15], [-12, -15]], col: '#4a4038' }],
    parts: [
      { t: 'box', x: -12, y: -7, w: 68, d: 4, h: 0.5, col: '#b9b2a6' },
      // huvudbyggnaden i två plan med mittgavel mot spåren, fris med kryss mellan våningarna
      { t: 'box', x: 10, y: 0, w: 20, d: 11, h: 7.2, col: ST, corner: '#f1ece2',
        win: { S: [[1.4, 0, 1.6, 2.7, 'door'], [5.2, 0.9, 1.3, 2.1], [8.3, 0, 1.6, 2.7, 'door'], [11.3, 0, 1.6, 2.7, 'door'], [14.4, 0.9, 1.3, 2.1], [17.4, 0.9, 1.3, 2.1]].concat(row(6, 1.4, 3.1, 4.6, 1.2, 1.8)).concat(row(12, 0.4, 1.6, 3.4, 1.4, 0.8, 'xtrim')) }, frame: '#f1ece2' },
      { t: 'box', x: 14.6, y: -0.5, w: 7, d: 0.5, h: 7.2, col: ST, noTop: true, win: { S: [[2.9, 3.0, 1.2, 1.2, 'clock']] } },
      { t: 'gable', x: 14.6, y: -0.5, z: 7.2, w: 7, d: 6, h: 3.4, axis: 'y', col: '#55504b', wall: ST, gableWin: true, frame: '#f1ece2', o: 0.6 },
      { t: 'gable', x: 10, y: 0, z: 7.2, w: 20, d: 11, h: 3.8, axis: 'x', col: '#55504b', wall: ST, o: 0.6 },
      { t: 'box', x: 22, y: 5, z: 10, w: 1.0, d: 1.0, h: 2.2, col: '#7a4a36' },
      // flyglarna i ett och ett halvt plan
      { t: 'box', x: 0, y: 1, w: 10, d: 9, h: 4.4, col: ST, corner: '#f1ece2', win: { S: [[1.2, 0.9, 1.3, 2.0], [4.2, 0.9, 1.3, 2.0], [7.2, 0, 1.6, 2.6, 'door']] }, frame: '#f1ece2' },
      { t: 'hip', x: 0, y: 1, z: 4.4, w: 10, d: 9, h: 3.0, col: '#55504b', o: 0.6 },
      { t: 'box', x: 30, y: 1, w: 12, d: 9, h: 4.4, col: ST, corner: '#f1ece2', win: { S: [[1.2, 0, 1.6, 2.6, 'door'], [4.6, 0.9, 1.3, 2.0], [8.0, 0.9, 1.3, 2.0]] }, frame: '#f1ece2' },
      { t: 'gable', x: 30, y: 1, z: 4.4, w: 12, d: 9, h: 3.0, axis: 'y', col: '#55504b', wall: ST, gableWin: true, frame: '#f1ece2', o: 0.5 },
      { t: 'tree', x: -8, y: 12, r: 4.6, h: 13 }, { t: 'tree', x: 50, y: 12, r: 4, h: 12 }, { t: 'lamp', x: 6, y: -6 }, { t: 'lamp', x: 36, y: -6 }
    ]
  };

  // Den låga byggnaden vid Kvarnvägen. Bilder (förlaga): 2.jpg (entrén) och gatubild 07-26 15.56.59.
  // Ett plan, grå panel, röda fönster och dörrar, mörkgrå valmade tak med stort utsprång och en glasad takkupol. Ingen skylt i spelet.
  M.lagbyggnad = {
    A: -24, dark: true,
    ground: [{ pts: [[-10, -14], [72, -14], [72, 34], [-10, 34]], col: '#8f9b62' }, { pts: [[-10, -14], [72, -14], [72, -6], [-10, -6]], col: '#a39a8c' }, { pts: [[18, -6], [44, -6], [44, 0], [18, 0]], col: '#c9c1b2' }],
    parts: [
      { t: 'box', x: 0, y: 0, w: 34, d: 11, h: 3.6, col: '#c9c8c2',
        win: { S: row(11, 1, 3.05, 0.3, 1.8, 2.6).map((r, i) => (i % 3 === 1 ? [r[0], 0, r[2], 2.6, 'panel'] : r)) }, frame: '#a8352b' },
      { t: 'hip', x: 0, y: 0, z: 3.6, w: 34, d: 11, h: 2.6, col: '#5a5c60', o: 1.4 },
      { t: 'box', x: 36, y: 0, w: 26, d: 11, h: 3.6, col: '#c9c8c2', win: { S: [[1, 0, 2.2, 2.7, 'panel'], [1.2, 0.2, 1.8, 2.4, 'shop'], [4.4, 0.3, 1.8, 2.6], [7.5, 0.3, 1.8, 2.6], [10.6, 0, 2.2, 2.7, 'panel'], [14, 0.3, 1.8, 2.6], [17.1, 0.3, 1.8, 2.6], [20.2, 0.3, 1.8, 2.6]] }, frame: '#a8352b' },
      { t: 'hip', x: 36, y: 0, z: 3.6, w: 26, d: 11, h: 2.6, col: '#5a5c60', o: 1.4 },
      { t: 'box', x: 50, y: 11, w: 12, d: 18, h: 3.6, col: '#c9c8c2', win: { E: row(5, 1, 3.3, 0.3, 1.8, 2.6) }, frame: '#a8352b' },
      { t: 'hip', x: 50, y: 11, z: 3.6, w: 12, d: 18, h: 2.6, col: '#5a5c60', o: 1.4 },
      // entrén med skärmtak
      { t: 'slab', x: 30, y: -2.6, w: 9, d: 2.6, z0: 3.3, z1: 3.5, th: 0.4, col: '#6e7074' },
      { t: 'box', x: 30.2, y: -2.5, w: 0.3, d: 0.3, h: 3.1, col: '#6e7074', noTop: true }, { t: 'box', x: 38.6, y: -2.5, w: 0.3, d: 0.3, h: 3.1, col: '#6e7074', noTop: true },
      // glasad takkupol på nocken
      { t: 'pyr', x: 52, y: 3, z: 6.0, w: 5, d: 5, h: 1.6, col: '#b9cdd8' },
      { t: 'table', x: 8, y: -4, col: '#4a3a2c' }, { t: 'table', x: 14, y: -4, col: '#4a3a2c' },
      { t: 'tree', x: -6, y: 0, r: 2.6, h: 12, col: '#46663a' }, { t: 'tree', x: -4, y: 12, r: 2.4, h: 13, col: '#46663a' }, { t: 'tree', x: 30, y: 24, r: 2.8, h: 12, col: '#46663a' }, { t: 'tree', x: 26, y: -9, r: 2.6, h: 7 }
    ]
  };

  // Swedecote: ingen bild. Bara fotavtrycket från kartan (Codes inventering: 117,6 × 76,1 m), höjd och fasad okända.
  M.swedecote = {
    A: -30, dark: true,
    ground: [{ pts: [[-12, -14], [132, -14], [132, 90], [-12, 90]], col: '#8f9b62' }, { pts: [[0, 0], [117.6, 0], [117.6, 76.1], [0, 76.1]], col: '#bdb2a0', dash: true }, { pts: [[-12, -14], [132, -14], [132, -6], [-12, -6]], col: '#b9aa8a' }],
    parts: [{ t: 'box', x: 0, y: 0, w: 117.6, d: 76.1, h: 8, col: '#9a948c', unknown: true }]
  };

  window.D19B = { render, M, shade };
})();
