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
      out.push({ pts: [P(0, 0), P(b, 0), P(b, h), P(0, h)], kind: kind || opts.kind || 'win', frame: opts.frame });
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
    F.push({ pts: tp, n, col: p.col });
    F.push({ pts: tp.slice().reverse().map((q) => [q[0], q[1], q[2] - t]), n: n.map((v) => -v), col: p.under || shade(p.col, -0.3) });
    F.push({ pts: [[x, y, z0 - t], [x + w, y, z0 - t], [x + w, y, z0], [x, y, z0]], n: [0, -1, 0], col: shade(p.col, -0.15) });
    F.push({ pts: [[x + w, y, z0 - t], [x + w, y + d, z1 - t], [x + w, y + d, z1], [x + w, y, z0]], n: [1, 0, 0], col: shade(p.col, -0.15) });
    F.push({ pts: [[x, y + d, z1 - t], [x, y, z0 - t], [x, y, z0], [x, y + d, z1]], n: [-1, 0, 0], col: shade(p.col, -0.15) });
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
      else if (p.t === 'tree' || p.t === 'stone' || p.t === 'lamp') items.push(p);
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
    const C = elev ? cam(0, 0) : cam(opt.A !== undefined ? opt.A : (model.A !== undefined ? model.A : -32), opt.E || 40);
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
    items.forEach((it) => { const c = pr([it.x, it.y, 0]); draw.push({ k: it.t, it, c, dist: c[2] - 0.5 }); });
    draw.sort((a, b) => b.dist - a.dist);
    draw.forEach((dobj) => {
      if (dobj.k === 'f') {
        const { f, pts } = dobj; pts.forEach((q) => grow(q[0], q[1]));
        if (f.unknown) { body += poly(pts, `fill="${eve ? '#2c2a33' : '#eee6d6'}" fill-opacity=".9" stroke="${eve ? '#8d7f6c' : '#8a7663'}" stroke-width="2" stroke-dasharray="8 6" stroke-linejoin="round"`); return; }
        const c = light(f.col, f.n);
        body += poly(pts, `fill="${c}" stroke="${shade(c, -0.2)}" stroke-width="0.9" stroke-linejoin="round"`);
        (f.wins || []).forEach((wdef) => {
          const wp = wdef.pts.map(pr);
          if (wdef.kind === 'door') body += poly(wp, `fill="${eve ? '#1c1714' : '#4a3426'}"`);
          else if (wdef.kind === 'shop') body += poly(wp, `fill="${eve ? '#f6cf7a' : '#cfd8dc'}" ${eve ? '' : 'fill-opacity=".85"'}`);
          else if (wdef.kind === 'panel') body += poly(wp, `fill="${eve ? mul(wdef.frame || '#8e3b2a', 0.5) : (wdef.frame || '#8e3b2a')}"`);
          else {
            const lit = eve && (wdef.lit !== false);
            if (lit) body += poly(wp.map((q, i, arr) => { const cx = arr.reduce((s, r) => s + r[0], 0) / 4, cy = arr.reduce((s, r) => s + r[1], 0) / 4; return [cx + (q[0] - cx) * 1.9, cy + (q[1] - cy) * 1.9]; }), 'fill="#f0cd82" fill-opacity=".16"');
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
      } else if (dobj.k === 'lamp') {
        const { c } = dobj, top = C.P([dobj.it.x, dobj.it.y, 4.2]).map((v, i) => (i < 2 ? v * S : v));
        grow(c[0], top[1] - 6);
        body += `<line x1="${f1(c[0])}" y1="${f1(c[1])}" x2="${f1(top[0])}" y2="${f1(top[1])}" stroke="#2b2622" stroke-width="2.4"/>` + (eve ? `<circle cx="${f1(top[0])}" cy="${f1(top[1])}" r="40" fill="#f0cd82" opacity=".18"/>` : '') + `<circle cx="${f1(top[0])}" cy="${f1(top[1])}" r="4.5" fill="${eve ? '#ffe2a0' : '#3a2c20'}"/>`;
      }
    });
    if (elev) { // marklinje för fasaden
      const gy = pr([0, 0, 0])[1];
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

  // Måltidens hus, 5 Kvarnvägen. Bilder: 07-26 15.57.24, 15.56.43, 15.57.12, 15.56.25.
  // Sett från väster och sydväst. Baksidan och taket på den långa flygeln syns inte.
  M.maltid = {
    A: -38,
    ground: [{ pts: [[-30, -24], [70, -24], [70, 28], [-30, 28]], col: '#8f9b62' }, { pts: [[-30, -24], [70, -24], [70, -16], [-30, -16]], col: '#bfb3a0' }],
    parts: [
      { t: 'box', x: 0, y: 0, w: 46, d: 14, h: 7.4, col: '#ebe7df', top: '#d9d3c7', topUnknown: true,
        win: { S: row(11, 2, 3.9, 1.0, 2.4, 1.7).concat(row(14, 1.6, 3.1, 4.4, 1.2, 1.5)), W: row(3, 2, 4, 4.4, 1.2, 1.5) } },
      { t: 'box', x: 4, y: 3, w: 13, d: 8, z: 7.4, h: 2.8, col: '#d8b45a', top: '#c9a650', win: { S: row(4, 1.2, 3, 0.8, 1.6, 1.2) } },
      { t: 'box', x: 46, y: -2, w: 16, d: 17, h: 11.2, col: '#3a3d42', top: '#4a4d52',
        win: { S: row(5, 1.2, 3, 1.0, 2.2, 2.4).concat(row(5, 1.2, 3, 4.6, 2.2, 2.2), row(5, 1.2, 3, 8.0, 2.2, 2.2)), W: row(5, 1.2, 3, 8.0, 2.2, 2.2), E: row(5, 1.2, 3, 4.6, 2.2, 2.2) }, frame: '#9aa3ad' },
      ...[[44.5, -4.5], [49, -5], [55, -5], [60.5, -4.5], [63, 3], [63, 10], [44.5, 15.5], [63, 15.5]].map(([x, y]) => ({ t: 'box', x, y, w: 0.7, d: 0.7, h: 15.6, col: '#eeeae2', noTop: true })),
      { t: 'slab', x: 41, y: -8, w: 26, d: 27, z0: 16.2, z1: 18.6, th: 0.7, col: '#c9c2b5', under: '#8f8778' },
      { t: 'stone', x: 20, y: -12, h: 2.6, w: 0.8 }, { t: 'stone', x: 33, y: -14, h: 2.0, w: 0.7 },
      { t: 'lamp', x: 8, y: -17 }, { t: 'lamp', x: 26, y: -17 },
      { t: 'tree', x: -14, y: 6, r: 3.4, h: 9 }, { t: 'tree', x: -20, y: 18, r: 4, h: 10 }, { t: 'tree', x: 68, y: 20, r: 4, h: 11, col: '#4a6a3c' }
    ]
  };

  // Gästgivaregården, Prästgatan mot torget. Bilder: 07-26 16.00.26 (1 Prästgatan), 16.00.16 (3 Prästgatan).
  // Huset vid torget och den långa längan, med det lilla huset mittemot. Takens färg syns bara vid takfoten.
  M.gast = {
    A: -28,
    ground: [{ pts: [[-12, -16], [52, -16], [52, 26], [-12, 26]], col: '#cfc5b3' }, { pts: [[-12, -8], [52, -8], [52, -1], [-12, -1]], col: '#bdb3a2' }],
    parts: [
      // huset vid torget: två våningar och vind, vita knutar, skyltar utelämnade
      { t: 'box', x: 0, y: 0, w: 18, d: 11, h: 7.2, col: RED, corner: WHITE,
        win: { S: row(5, 1.6, 3.3, 1.1, 1.3, 1.8).concat(row(5, 1.6, 3.3, 4.4, 1.3, 1.8)).concat([[8.2, 0, 1.6, 2.4, 'door']]), W: row(3, 1.6, 3.4, 1.1, 1.3, 1.8).concat(row(3, 1.6, 3.4, 4.4, 1.3, 1.8)) } },
      { t: 'gable', x: 0, y: 0, z: 7.2, w: 18, d: 11, h: 4.2, axis: 'x', col: ROOF, wall: RED, gableWin: true, frame: WHITE, unknown: true },
      // den långa längan längs Prästgatan
      { t: 'box', x: 20, y: 1, w: 28, d: 9, h: 6.4, col: RED, corner: WHITE,
        win: { S: row(7, 1.6, 3.9, 0.9, 1.2, 1.6).concat(row(7, 1.6, 3.9, 3.9, 1.1, 1.5)), W: row(2, 1.5, 4.5, 3.9, 1.1, 1.5) } },
      { t: 'gable', x: 20, y: 1, z: 6.4, w: 28, d: 9, h: 3.0, axis: 'x', col: ROOF, wall: RED, unknown: true },
      // fönsterluckorna på bottenvåningen
      ...Array.from({ length: 7 }, (_, i) => ({ t: 'box', x: 20 + 1.6 + i * 3.9 + 1.25, y: 0.86, w: 0.5, d: 0.12, h: 1.6, z: 0.9, col: '#ece6da', noTop: true })),
      // det lilla huset mittemot (1½ plan, vita knutar)
      { t: 'box', x: 30, y: 15, w: 10, d: 7, h: 3.6, col: RED, corner: WHITE, win: { S: row(3, 1.2, 3.2, 1.0, 1.1, 1.4) } },
      { t: 'gable', x: 30, y: 15, z: 3.6, w: 10, d: 7, h: 2.6, axis: 'y', col: '#6b6560', wall: RED, gableWin: true, frame: WHITE },
      { t: 'tree', x: 52, y: 20, r: 4, h: 11 }, { t: 'tree', x: -8, y: 18, r: 3.6, h: 10 }, { t: 'lamp', x: -4, y: -4 }
    ]
  };

  // Kyrkan: bara på långt håll (07-26 15.53.31, slutet av Skolgatan). Synligt: röd vägg med vita rundbågade fönster,
  // en vit dörr och ett högt rött torn bakom. Taket, tornets topp och mått syns inte och ritas streckade.
  M.kyrkan = {
    A: -30,
    ground: [{ pts: [[-14, -14], [40, -14], [40, 30], [-14, 30]], col: '#8f9b62' }],
    parts: [
      { t: 'box', x: 0, y: 0, w: 22, d: 12, h: 7.5, col: '#8e3a2d', corner: '#f1ece2',
        win: { S: [[2.4, 2.2, 1.6, 3.6], [7.2, 2.2, 1.6, 3.6], [13.2, 2.2, 1.6, 3.6], [18, 2.2, 1.6, 3.6], [10.2, 0, 1.6, 2.6, 'door']] }, frame: '#f4efe6' },
      { t: 'gable', x: 0, y: 0, z: 7.5, w: 22, d: 12, h: 5, axis: 'x', col: '#8e3a2d', wall: '#8e3a2d', unknown: true },
      { t: 'box', x: 4, y: 3, w: 6, d: 6, z: 7.5, h: 12, col: '#7e3226', top: '#7e3226', topUnknown: true },
      { t: 'pyr', x: 4, y: 3, z: 19.5, w: 6, d: 6, h: 7, col: '#55504b' },
      { t: 'tree', x: 30, y: -4, r: 4, h: 11 }, { t: 'tree', x: -8, y: 4, r: 4, h: 12 }
    ],
    unknownParts: ['tak', 'tornets topp']
  };
  M.kyrkan.parts[3].unknown = true;

  // Campus, låg paviljong vid Kvarnvägen (07-26 15.56.59). Ett plan i vinkel, mörka valmade tak med små lanterniner,
  // ljus fasad med mörka stolpar och röda fönsterpartier. Vilken byggnad i OSM det är (Kärnhuset?) är inte bekräftat.
  M.campus = {
    A: -24,
    ground: [{ pts: [[-10, -14], [72, -14], [72, 34], [-10, 34]], col: '#8f9b62' }, { pts: [[-10, -14], [72, -14], [72, -6], [-10, -6]], col: '#a39a8c' }],
    parts: [
      { t: 'box', x: 0, y: 0, w: 34, d: 11, h: 3.6, col: '#e2ddd3',
        win: { S: row(11, 1, 3.05, 0.3, 1.8, 2.6).map((r, i) => (i % 3 === 1 ? [r[0], r[1], r[2], r[3], 'panel'] : r)) }, frame: '#9c4a34' },
      { t: 'hip', x: 0, y: 0, z: 3.6, w: 34, d: 11, h: 2.6, col: '#4f5156', o: 1.2 },
      { t: 'box', x: 36, y: 0, w: 26, d: 11, h: 3.6, col: '#e2ddd3', win: { S: row(8, 1, 3.1, 0.3, 1.8, 2.6).map((r, i) => (i % 3 === 2 ? [r[0], r[1], r[2], r[3], 'panel'] : r)) }, frame: '#9c4a34' },
      { t: 'hip', x: 36, y: 0, z: 3.6, w: 26, d: 11, h: 2.6, col: '#4f5156', o: 1.2 },
      { t: 'box', x: 50, y: 11, w: 12, d: 18, h: 3.6, col: '#e2ddd3', win: { E: row(5, 1, 3.3, 0.3, 1.8, 2.6) }, frame: '#9c4a34' },
      { t: 'hip', x: 50, y: 11, z: 3.6, w: 12, d: 18, h: 2.6, col: '#4f5156', o: 1.2 },
      { t: 'pyr', x: 14.5, y: 3.5, z: 6.2, w: 4, d: 4, h: 1.6, col: '#6c6e74' }, { t: 'pyr', x: 47, y: 3.5, z: 6.2, w: 4, d: 4, h: 1.6, col: '#6c6e74' },
      { t: 'tree', x: -6, y: 0, r: 2.6, h: 12, col: '#46663a' }, { t: 'tree', x: -4, y: 12, r: 2.4, h: 13, col: '#46663a' }, { t: 'tree', x: 30, y: 24, r: 2.8, h: 12, col: '#46663a' }, { t: 'lamp', x: 34, y: -9 }
    ]
  };

  // Husen vid torget: det långa röda huset på Skolgatan 5 (07-26 16.10.00), lanthandeln på Skolgatan 4 (16.10.10) utan skylt,
  // och det vita hörnhuset på Torget 4 (16.00.38), där bara hörnet syns.
  M.torget = {
    A: -30,
    ground: [{ pts: [[-12, -16], [72, -16], [72, 30], [-12, 30]], col: '#cfc5b3' }, { pts: [[-12, -12], [72, -12], [72, -4], [-12, -4]], col: '#b9aa8a' }],
    parts: [
      // Skolgatan 5: ett plan, sadeltak, två skorstenar, vita knutar
      { t: 'box', x: 0, y: 0, w: 24, d: 8, h: 3.4, col: RED, corner: WHITE, win: { S: row(6, 2, 3.7, 0.9, 1.2, 1.5), W: [[3.4, 0.9, 1.2, 1.5]] } },
      { t: 'gable', x: 0, y: 0, z: 3.4, w: 24, d: 8, h: 3.0, axis: 'x', col: '#55524f', wall: RED, gableWin: true, frame: WHITE },
      { t: 'box', x: 7, y: 3.2, z: 5.2, w: 1, d: 1, h: 2.4, col: '#a5533c' }, { t: 'box', x: 16, y: 3.2, z: 5.2, w: 1, d: 1, h: 2.4, col: '#a5533c' },
      // Skolgatan 4: två plan med en låg butiksdel framför, grön butiksfront, ingen skylt
      { t: 'box', x: 30, y: 6, w: 14, d: 9, h: 6.2, col: '#8a3a30', win: { S: row(3, 2, 4, 4.0, 1.3, 1.4) } },
      { t: 'gable', x: 30, y: 6, z: 6.2, w: 14, d: 9, h: 3.4, axis: 'x', col: ROOF, wall: '#8a3a30' },
      { t: 'box', x: 37, y: 9.5, z: 8, w: 0.9, d: 0.9, h: 2.2, col: '#a5533c' },
      { t: 'box', x: 28, y: 0, w: 24, d: 6, h: 3.4, col: '#8a3a30', top: '#55524f',
        win: { S: [[1.6, 0, 3.6, 2.6, 'panel'], [2.0, 0, 2.8, 2.4, 'shop'], [6.2, 0.6, 3.4, 2.0, 'shop'], [12, 0.8, 1.4, 1.4], [16, 0.8, 1.4, 1.4], [20, 0.8, 1.4, 1.4]] }, frame: '#2f6b4f' },
      { t: 'box', x: 28.8, y: -0.3, z: 2.9, w: 5.2, d: 0.3, h: 0.9, col: '#2f6b4f', noTop: true },
      { t: 'slab', x: 41, y: -1.8, w: 6, d: 1.8, z0: 2.6, z1: 3.1, th: 0.15, col: '#8b8a86' },
      // Torget 4: vitt hörnhus i två plan; taket syns inte på bilden
      { t: 'box', x: 56, y: 2, w: 13, d: 10, h: 6.6, col: '#eceae4', win: { S: row(4, 1.4, 3.1, 1.2, 1.3, 1.8).concat(row(4, 1.4, 3.1, 4.3, 1.3, 1.7)), W: row(3, 1.4, 3, 1.2, 1.3, 1.8) } },
      { t: 'gable', x: 56, y: 2, z: 6.6, w: 13, d: 10, h: 3.2, axis: 'x', col: '#7a756e', wall: '#eceae4', unknown: true },
      { t: 'tree', x: 26, y: -9, r: 3.6, h: 11 }, { t: 'tree', x: 54, y: -9, r: 3.4, h: 11 }, { t: 'lamp', x: 12, y: -6 }
    ]
  };

  // Swedecote: ingen bild. Bara fotavtrycket från kartan (Codes inventering: 117,6 × 76,1 m), höjd och fasad okända.
  M.swedecote = {
    A: -30,
    ground: [{ pts: [[-12, -14], [132, -14], [132, 90], [-12, 90]], col: '#8f9b62' }, { pts: [[0, 0], [117.6, 0], [117.6, 76.1], [0, 76.1]], col: '#bdb2a0', dash: true }, { pts: [[-12, -14], [132, -14], [132, -6], [-12, -6]], col: '#b9aa8a' }],
    parts: [{ t: 'box', x: 0, y: 0, w: 117.6, d: 76.1, h: 8, col: '#9a948c', unknown: true }]
  };

  window.D19B = { render, M, shade };
})();
