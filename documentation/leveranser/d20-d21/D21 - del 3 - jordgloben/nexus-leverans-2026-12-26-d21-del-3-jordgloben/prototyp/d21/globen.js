/* D21 del 3 – Jordgloben i Stensöta. Ritas med d3-geo (ortografisk projektion) från window.D21_GLOB.
   Skärmarna: G1 vila, G2a–d snurret, G3a–d zoomen, G4a–e frågorna, G5 övningsläget, G6 nivåerna, G7 vinkartan i portföljen. */
(function () {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const COL = {
    ocean: '#1f3a4a', ocean2: '#163040', grat: 'rgba(244,230,204,.08)', land: '#3e5868', landLine: '#2a4352',
    ny: '#ead9b4', nyLine: '#b8862f', svag: '#d98c5f', svagLine: '#9a5a32', saker: '#7ea86c', sakerLine: '#4f6b45',
    lit: '#f0cd82', litLine: '#fff4d6', dist: '#efe3cc', distLine: '#b9a684', sil: 'rgba(239,227,204,.22)', silLine: 'rgba(239,227,204,.55)'
  };
  const SCR = ['G1', 'G2a', 'G2b', 'G2c', 'G2d', 'G3a', 'G3b', 'G3c', 'G3d', 'G4a', 'G4b', 'G4c', 'G4d', 'G4e', 'G5', 'G6', 'G7'];
  // snurret: från vila över Atlanten till stopp på Frankrike (λ = -2.5, φ = -46.5 i d3:s rotate)
  const STOP = [-2.5, -46.5];
  const FRAMES = { G1: { rot: [40, -25] }, G2a: { rot: [160, -38], blur: 9, streak: 1 }, G2b: { rot: [70, -42], blur: 4, streak: 0.55 }, G2c: { rot: [14, -45], blur: 1.2, streak: 0.2 }, G2d: { rot: STOP, hit: 'FRA' } };

  function wineFill(f, hit) {
    if (hit && f.id === hit) return [COL.lit, COL.litLine];
    if (!f.w) return [COL.land, COL.landLine];
    return [COL[f.st], COL[f.st + 'Line']];
  }
  function globe(o) {
    const d3 = window.d3, G = window.D21_GLOB, size = o.size, R = size / 2 - 6;
    const proj = d3.geoOrthographic().rotate(o.rot).scale(R).translate([size / 2, size / 2]).clipAngle(90);
    const path = d3.geoPath(proj);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="100%" height="100%" style="display:block;max-height:100%">`;
    s += `<defs><radialGradient id="gsh" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#2b5266"/><stop offset=".7" stop-color="${COL.ocean}"/><stop offset="1" stop-color="${COL.ocean2}"/></radialGradient>`;
    s += `<radialGradient id="gsh2" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>`;
    s += `<filter id="gmb" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="${o.blur || 0} 0"/></filter></defs>`;
    s += `<circle cx="${size / 2}" cy="${size / 2}" r="${R + 5}" fill="rgba(240,205,130,.10)"/>`;
    s += `<path d="${path({ type: 'Sphere' })}" fill="url(#gsh)"/>`;
    let g = `<path d="${path(d3.geoGraticule10())}" fill="none" stroke="${COL.grat}" stroke-width="1"/>`;
    G.world.forEach((f) => { const p = path(f.g); if (!p) return; const [fill, line] = wineFill(f, o.hit); g += `<path d="${p}" fill="${fill}" stroke="${line}" stroke-width="${f.w ? 0.9 : 0.5}" stroke-linejoin="round"/>`; });
    if (o.pick) { const f = G.world.find((x) => x.id === o.pick); g += `<path d="${path(f.g)}" fill="none" stroke="${COL.litLine}" stroke-width="3"/>`; }
    s += `<g ${o.blur ? 'filter="url(#gmb)"' : ''}>${g}</g>`;
    if (o.streak) { // fartlinjer längs globens kant, åt det håll den snurrar
      const c = size / 2, n = 5;
      for (let i = 0; i < n; i++) { const a0 = -0.9 + i * 0.42, len = 0.55 * o.streak, rr = R + 12 + (i % 2) * 7; const x0 = c + rr * Math.cos(Math.PI + a0), y0 = c + rr * Math.sin(Math.PI + a0), x1 = c + rr * Math.cos(Math.PI + a0 - len), y1 = c + rr * Math.sin(Math.PI + a0 - len);
        s += `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} A${rr},${rr} 0 0 0 ${x1.toFixed(1)},${y1.toFixed(1)}" fill="none" stroke="#f0cd82" stroke-opacity="${0.25 + 0.35 * o.streak}" stroke-width="3" stroke-linecap="round"/>`; }
    }
    if (o.hit) { const [x, y] = proj(o.hit === 'FRA' ? [2.4, 46.6] : window.d3.geoCentroid(G.world.find((x) => x.id === o.hit).g)); s += `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="#f0cd82" stroke-width="3"/><circle cx="${x}" cy="${y}" r="36" fill="none" stroke="#f0cd82" stroke-opacity=".45" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="#fff4d6"/>`; }
    s += `<path d="${path({ type: 'Sphere' })}" fill="url(#gsh2)" stroke="rgba(240,205,130,.5)" stroke-width="1.5"/>`;
    return s + '</svg>';
  }

  // zoomvyer: landet, distriktet, underdistriktet och byn
  const ZOOM = {
    land: { center: [2.4, 46.6], scale: 2.55, level: 'land' }, dist: { center: [4.35, 47.15], scale: 10.5, level: 'dist' },
    sub: { center: [4.82, 47.08], scale: 28, level: 'sub' }, vil: { center: [4.958, 47.19], scale: 210, level: 'vil' }
  };
  function zoomMap(o) {
    const d3 = window.d3, G = window.D21_GLOB, W = o.w, H = o.h, Z = ZOOM[o.z];
    const proj = d3.geoOrthographic().rotate([-Z.center[0], -Z.center[1]]).scale(Z.scale * 1000 * (o.k || 1) * Math.min(W, H) / 450).translate([W / 2, H / 2]).clipAngle(90);
    const path = d3.geoPath(proj);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block">`;
    s += `<defs><filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>${o.blur ? `<filter id="zb"><feGaussianBlur stdDeviation="${o.blur}"/></filter>` : ''}</defs>`;
    s += `<rect width="${W}" height="${H}" fill="${COL.ocean}"/>`;
    let g = '';
    G.world.forEach((f) => { if (f.id === 'FRA') return; const p = path(f.g); if (p) g += `<path d="${p}" fill="${COL.land}" stroke="${COL.landLine}" stroke-width="1"/>`; });
    g += `<path d="${path(G.france)}" fill="#5c7686" stroke="#9fb6c2" stroke-width="1.5"/>`;
    const name = (txt, x, y, big) => `<text x="${x}" y="${y}" font-family="Figtree,sans-serif" font-size="${big ? 20 : 13}" font-weight="800" fill="${big ? '#fff4d6' : '#e8dcc4'}" text-anchor="middle" paint-order="stroke" stroke="#1f3a4a" stroke-width="4" stroke-linejoin="round">${esc(txt)}</text>`;
    const L = o.L, names = o.names;
    if (Z.level === 'land') {
      Object.entries(G.districts).forEach(([k, d]) => { const lit = o.lit === k; g += `<path d="${path(d.g)}" fill="${lit ? COL.lit : 'rgba(239,227,204,.35)'}" stroke="${lit ? COL.litLine : 'rgba(239,227,204,.7)'}" stroke-width="${lit ? 2.5 : 1}" stroke-dasharray="${lit ? '' : '5 4'}" ${lit ? 'filter="url(#glow)"' : ''}/>`; });
      if (names) { const [x, y] = proj([2.3, 47.6]); g += name(L(['Frankrike', 'France']), x - 40, y - 60, true); if (o.lit) { const d = G.districts[o.lit], [dx, dy] = proj(d.c); g += name(L(d.n), dx + 10, dy - 6, true); } }
    } else if (Z.level === 'dist') {
      const b = G.districts.bourgogne; g += `<path d="${path(b.g)}" fill="rgba(240,205,130,.22)" stroke="${COL.lit}" stroke-width="2" stroke-dasharray="7 5"/>`;
      Object.entries(G.subs).forEach(([k, d]) => { const lit = o.lit === k, lock = o.locked; g += `<path d="${path(d.g)}" fill="${lit ? COL.lit : lock ? COL.sil : 'rgba(239,227,204,.55)'}" stroke="${lit ? COL.litLine : COL.silLine}" stroke-width="${lit ? 2.5 : 1.2}" ${lit ? 'filter="url(#glow)"' : ''}/>`; });
      if (names) { const [x, y] = proj([3.95, 47.55]); g += name(L(b.n), x, y, true); if (o.lit) { const d = G.subs[o.lit], [dx, dy] = proj(d.c); g += name(L(d.n), dx + 70, dy, false); } }
    } else if (Z.level === 'sub') {
      Object.entries(G.subs).forEach(([k, d]) => { const lit = o.lit === k; g += `<path d="${path(d.g)}" fill="${lit ? COL.lit : 'rgba(239,227,204,.4)'}" stroke="${lit ? COL.litLine : COL.silLine}" stroke-width="${lit ? 2.5 : 1.2}" ${lit ? 'filter="url(#glow)"' : ''}/>`; });
      if (names && o.lit) { const d = G.subs[o.lit], [dx, dy] = proj(d.c); g += name(L(d.n), dx + 90, dy, true); }
    } else {
      Object.entries(G.villages).forEach(([k, d]) => { const lit = o.lit === k; g += `<path d="${path(d.g)}" fill="${lit ? COL.lit : 'rgba(239,227,204,.45)'}" stroke="${lit ? COL.litLine : COL.silLine}" stroke-width="${lit ? 2.5 : 1.2}" ${lit ? 'filter="url(#glow)"' : ''}/>`; });
      if (names) Object.entries(G.villages).forEach(([k, d]) => { const [dx, dy] = proj(d.c); const lit = o.lit === k; g += `<text x="${dx + (lit ? 34 : 28)}" y="${dy + 4}" font-family="Figtree,sans-serif" font-size="${lit ? 16 : 11}" font-weight="${lit ? 800 : 600}" fill="${lit ? '#fff4d6' : 'rgba(232,220,196,.8)'}" paint-order="stroke" stroke="#1f3a4a" stroke-width="3">${esc(L(d.n))}</text>`; });
    }
    s += o.blur ? `<g filter="url(#zb)">${g}</g>` : g;
    if (o.approx) s += `<text x="${W - 18}" y="${H - 16}" font-family="Figtree,sans-serif" font-size="11" font-weight="700" fill="rgba(232,220,196,.75)" text-anchor="end">${esc(L(['Gränserna är ungefärliga', 'The boundaries are approximate']))}</text>`;
    return s + '</svg>';
  }
  function flatMap(w, h) {
    const d3 = window.d3, G = window.D21_GLOB, proj = d3.geoEqualEarth().fitExtent([[4, 4], [w - 4, h - 4]], { type: 'Sphere' }), path = d3.geoPath(proj);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" style="display:block"><path d="${path({ type: 'Sphere' })}" fill="${COL.ocean}"/>`;
    G.world.forEach((f) => { const [fill, line] = wineFill(f); s += `<path d="${path(f.g)}" fill="${fill}" stroke="${line}" stroke-width="0.5"/>`; });
    return s + '</svg>';
  }

  const T = {
    title: ['Vinvärlden', 'The wine world'], kick: ['Stensöta · jordgloben', 'Stensöta · the globe'],
    spin: ['Tryck på jordgloben för att snurra', 'Tap the globe to spin'], spinning: ['Jordgloben snurrar', 'The globe is spinning'], stopped: ['Jordgloben har stannat', 'The globe has stopped'],
    zooming: ['Zoomar in', 'Zooming in'], legend: { ny: ['Ej prövad', 'Not tried'], svag: ['Svag', 'Weak'], saker: ['Säker', 'Confident'], land: ['Inget vinland', 'Not a wine country'] },
    level: ['Nivå', 'Level'], bronze: ['Brons', 'Bronze'], silver: ['Silver', 'Silver'], gold: ['Guld', 'Gold'],
    modeSpin: ['Snurra', 'Spin'], modePick: ['Välj plats själv', 'Choose the place'], testNote: ['I provet snurrar jordgloben alltid.', 'In the test the globe always spins.'],
    q: ['Fråga', 'Question'], of: ['av', 'of']
  };
  const Q = [
    { topic: ['Platsen', 'The place'], text: ["Vilken jord är vanligast i Côte d'Or?", "Which soil is most common in the Côte d'Or?"], opts: [['Kalksten och märgel', 'Limestone and marl'], ['Skiffer', 'Slate'], ['Granit', 'Granite'], ['Sand', 'Sand']], ok: 0,
      why: ["Côte d'Or ligger på kalksten och märgel från juratiden.", "The Côte d'Or lies on Jurassic limestone and marl."] },
    { topic: ['Ursprung och regler', 'Origin and rules'], text: ['Hur många nivåer har Bourgognes ursprungsbeteckningar?', "How many levels do Burgundy's appellations have?"], opts: [['Två', 'Two'], ['Tre', 'Three'], ['Fyra', 'Four'], ['Fem', 'Five']], ok: 2,
      why: ['Fyra: regional, by, premier cru och grand cru.', 'Four: regional, village, premier cru and grand cru.'] }
  ];
  const GRIP = {
    topic: ['Det dubbla greppet · servering och provning', 'The double grip · service and tasting'],
    task: ['En gäst har beställt anka med körsbärssås och vill ha ett vin från platsen. Vilket väljer du?', 'A guest has ordered duck with cherry sauce and wants a wine from the place. Which do you choose?'],
    ana: [['Analytisk ledtråd', 'Analytical clue'], ['Hög syra, röda bär, lätt kropp, mjuka tanniner', 'High acidity, red berries, light body, soft tannins']],
    alog: [['Analogisk ledtråd', 'Analogical clue'], ['Som en sval höstmorgon i skogen', 'Like a cool autumn morning in the forest']],
    slot: ['Plats för den analogiska provningen · beskrivs av Anders', 'Space for the analogical tasting · described by Anders'],
    opts: [['En röd Gevrey-Chambertin med några års lagring', 'A red Gevrey-Chambertin with a few years of age'], ['En ung röd Beaujolais', 'A young red Beaujolais'], ['En vit Chablis', 'A white Chablis']],
    full: [['Helt grepp', 'Full grip'], ['Valet håller för båda ledtrådarna. Pinot noir från Côte de Nuits har hög syra och röda bär, och med några års lagring kommer toner av skogsbotten och svamp.', 'The choice holds for both clues. Pinot noir from the Côte de Nuits has high acidity and red berries, and with a few years of age comes notes of forest floor and mushroom.']],
    half: [['Halvt grepp', 'Half grip'], ['Valet håller för den analytiska ledtråden: gamay har hög syra, röda bär och lätt kropp. Det som saknades var den analogiska: en ung Beaujolais är fruktig och har inte skogsbottnens höstton.', "The choice holds for the analytical clue: gamay has high acidity, red berries and a light body. What was missing was the analogical one: a young Beaujolais is fruity and lacks the autumn note of the forest floor."]],
    effect: { full: ['Full effekt i portföljen.', 'Full effect in the portfolio.'], half: ['Mindre effekt i portföljen.', 'Smaller effect in the portfolio.'] }
  };
  const ITALY = [['Piemonte', 'Piedmont'], ['Toscana', 'Tuscany'], ['Veneto', 'Veneto'], ['Sicilien', 'Sicily'], ['Kampanien', 'Campania']];
  const PORT = [
    { c: ['Frankrike', 'France'], st: 'saker', line: ['Bourgogne, Bordeaux, Champagne · 14 av 15 rätt · dubbla greppet: 4 av 5 helt', 'Burgundy, Bordeaux, Champagne · 14 of 15 right · double grip: 4 of 5 full'] },
    { c: ['Spanien', 'Spain'], st: 'saker', line: ['Rioja, Ribera del Duero · 9 av 10 rätt', 'Rioja, Ribera del Duero · 9 of 10 right'] },
    { c: ['Nya Zeeland', 'New Zealand'], st: 'saker', line: ['Marlborough · 5 av 5 rätt', 'Marlborough · 5 of 5 right'] },
    { c: ['Italien', 'Italy'], st: 'svag', line: ['Piemonte · 2 av 5 rätt · dubbla greppet: 1 av 2 halvt', 'Piedmont · 2 of 5 right · double grip: 1 of 2 half'] },
    { c: ['Tyskland', 'Germany'], st: 'svag', line: ['Mosel · 3 av 5 rätt', 'Mosel · 3 of 5 right'] },
    { c: ['Portugal', 'Portugal'], st: 'svag', line: ['Douro · 2 av 5 rätt', 'Douro · 2 of 5 right'] }
  ];

  function css(port, u) {
    return `<style>
.d21 .gw3{flex:1 1 auto;min-height:0;display:flex;gap:${u(port ? 8 : 12)};${port ? 'flex-direction:column' : ''}}
.d21 .gstage{position:relative;flex:${port ? '0 0 ' + u(330) : '1 1 auto'};min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;border-radius:${u(16)};background:radial-gradient(circle at 50% 45%,#2c1e15 0,#1a110c 75%);overflow:hidden}
.d21 .gstage.map{background:#1f3a4a}
.d21 .gstage.q{${port ? 'flex-basis:' + u(150) : ''}}
.d21 .gstage .gl{height:100%;aspect-ratio:1/1;max-width:100%;display:flex;align-items:center;justify-content:center}
.d21 .gstage .full{position:absolute;inset:0}
.d21 .gside{flex:0 0 ${port ? 'auto' : u(330)};flex-grow:${port ? 1 : 0};min-height:0;display:flex;flex-direction:column;gap:${u(port ? 6 : 8)};padding:${port ? u(10) : u(14)};border-radius:${u(16)};background:#fffaf0;border:${u(2)} solid #e7d9c0;overflow:hidden}
.d21 .gside.dark{background:#2c1e15;color:#f4e6cc;border-color:#2c1e15}
.d21 .gside .pt{font-family:'Young Serif',Georgia,serif;font-size:${u(port ? 18 : 21)};line-height:1.1}
.d21 .gside p{margin:0;font-size:${u(port ? 12 : 13)};line-height:1.4;color:#5a4535}
.d21 .gside.dark p{color:#e2cfae}.d21 .gside.dark .cap{color:#d7a24c}
.d21 .lvl{align-self:flex-start;display:inline-flex;align-items:center;gap:${u(6)};padding:${u(3)} ${u(10)};border-radius:${u(20)};background:#e9c8a0;color:#6b3f14;font-size:${u(12)};font-weight:800}
.d21 .lvl.silver{background:#dfe2e6;color:#4b5560}.d21 .lvl.gold{background:#f0cd82;color:#5a3d06}
.d21 .lg{display:grid;grid-template-columns:1fr 1fr;gap:${u(4)} ${u(10)};font-size:${u(port ? 11.5 : 12)};font-weight:700;color:#5a4535}
.d21 .lg span{display:flex;align-items:center;gap:${u(6)}}
.d21 .lg i{width:${u(14)};height:${u(14)};border-radius:${u(4)};flex:0 0 auto}
.d21 .seg{display:flex;padding:${u(3)};border-radius:${u(12)};background:#efe4d1;gap:${u(3)}}
.d21 .seg span{flex:1 1 0;text-align:center;padding:${u(7)} ${u(6)};border-radius:${u(9)};font-size:${u(12.5)};font-weight:800;color:#5a4535}
.d21 .seg span.on{background:#2c1e15;color:#f0cd82}
.d21 .tapme{position:absolute;left:50%;bottom:${u(12)};transform:translateX(-50%);padding:${u(7)} ${u(14)};border-radius:${u(20)};background:rgba(44,30,21,.85);color:#f0cd82;font-size:${u(12.5)};font-weight:800;white-space:nowrap;border:${u(1.5)} solid rgba(240,205,130,.5);cursor:pointer}
.d21 .prog3{display:flex;gap:${u(4)}}.d21 .prog3 i{flex:1 1 0;height:${u(6)};border-radius:${u(3)};background:rgba(244,230,204,.18)}.d21 .prog3 i.on{background:#d7a24c}
.d21 .qover{position:absolute;inset:0;background:linear-gradient(90deg,rgba(31,58,74,0) 0,rgba(31,58,74,.55) 100%)}
.d21 .qopt{display:flex;align-items:center;gap:${u(8)};min-height:${u(port ? 32 : 36)};padding:${u(5)} ${u(10)};border-radius:${u(10)};border:${u(2)} solid #d9c7a6;background:#fffaf0;font-weight:700;font-size:${u(port ? 12 : 13)};line-height:1.25}
.d21 .qopt i{flex:0 0 auto;width:${u(22)};height:${u(22)};border-radius:50%;display:flex;align-items:center;justify-content:center;background:#efe4d1;font-style:normal;font-weight:800;font-size:${u(11.5)}}
.d21 .qopt.sel{background:#f3dfae;border-color:#b8862f}.d21 .qopt.ok{background:#e3ead8;border-color:#4f6b45}.d21 .qopt.half{background:#f3e2cf;border-color:#b87333}
.d21 .clue2{display:grid;grid-template-columns:1fr 1fr;gap:${u(6)}}
.d21 .clue2 div{padding:${u(6)} ${u(9)};border-radius:${u(10)};background:#f3ead9}
.d21 .clue2 b{display:block;font-size:${u(port ? 12 : 13)};line-height:1.3}
.d21 .clue2 .alog{background:#eadff0}
.d21 .clue2 .ok{box-shadow:inset 0 0 0 ${u(2)} #4f6b45}.d21 .clue2 .miss{box-shadow:inset 0 0 0 ${u(2)} #b87333;opacity:.75}
.d21 .aslot{padding:${u(6)} ${u(9)};border-radius:${u(10)};border:${u(2)} dashed #b9a98f;color:#8a7663;font-size:${u(port ? 10.5 : 11.5)};font-weight:700;text-align:center}
.d21 .gfb{padding:${u(7)} ${u(10)};border-radius:${u(10)};font-size:${u(port ? 11.5 : 12.5)};line-height:1.35}
.d21 .gfb b{display:block;font-family:'Young Serif',Georgia,serif;font-weight:400;font-size:${u(port ? 15 : 17)}}
.d21 .gfb.full{background:#e3ead8;color:#2f4628}.d21 .gfb.half{background:#f3e2cf;color:#6b3f14}
.d21 .lv3{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:${port ? '1fr' : 'repeat(3,minmax(0,1fr))'};gap:${u(port ? 7 : 12)}}
.d21 .lvc{position:relative;min-height:0;display:flex;flex-direction:column;border-radius:${u(16)};overflow:hidden;border:${u(2)} solid #e7d9c0;background:#fffaf0}
.d21 .lvc .lm{flex:1 1 auto;min-height:0;position:relative}
.d21 .lvc .lt{flex:0 0 auto;padding:${u(port ? 7 : 10)} ${u(12)};display:flex;flex-direction:column;gap:${u(3)}}
.d21 .lvc .lt b{font-family:'Young Serif',Georgia,serif;font-weight:400;font-size:${u(port ? 15 : 17)}}
.d21 .lvc .lt span{font-size:${u(port ? 11 : 12)};color:#5a4535;line-height:1.3}
.d21 .lvc.locked{border-style:dashed;border-color:#b9a98f;background:#efe7da}
.d21 .lvc.locked .lm{filter:grayscale(1) brightness(1.6) contrast(.5);opacity:.55}
.d21 .lvc .req{margin:0;color:#6b5d50}
.d21 .pw{flex:1 1 auto;min-height:0;display:flex;gap:${u(port ? 8 : 12)};${port ? 'flex-direction:column' : ''}}
.d21 .pmap{flex:0 0 ${port ? u(180) : '48%'};min-height:0;border-radius:${u(16)};overflow:hidden;background:#1f3a4a;display:flex;align-items:center}
.d21 .prows{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:${u(port ? 4 : 5)}}
.d21 .prow{flex:1 1 0;min-height:0;display:flex;align-items:center;gap:${u(9)};padding:${u(4)} ${u(10)};border-radius:${u(10)};background:#fffaf0;border:${u(2)} solid #e7d9c0}
.d21 .prow i{flex:0 0 auto;width:${u(12)};height:${u(12)};border-radius:50%}
.d21 .prow b{flex:0 0 ${u(port ? 82 : 96)};font-size:${u(port ? 12 : 13)}}
.d21 .prow span{font-size:${u(port ? 11 : 12)};color:#5a4535;line-height:1.3}
.d21 .gripline{padding:${u(6)} ${u(10)};border-radius:${u(10)};background:#eadff0;font-size:${u(port ? 11.5 : 12.5)};font-weight:700;color:#4a3558}
</style>`;
  }

  function render(scr, L, port, u, area) {
    let body = '';
    const legend = `<div class="lg"><span><i style="background:${COL.saker}"></i>${esc(L(T.legend.saker))}</span><span><i style="background:${COL.svag}"></i>${esc(L(T.legend.svag))}</span><span><i style="background:${COL.ny};box-shadow:inset 0 0 0 1px ${COL.nyLine}"></i>${esc(L(T.legend.ny))}</span><span><i style="background:${COL.land}"></i>${esc(L(T.legend.land))}</span></div>`;
    const nWine = window.D21_GLOB.world.filter((f) => f.w).length;
    const gsize = 600;
    const hd = (title, right) => `<div class="hd"><div><div class="kick">${esc(L(T.kick))}</div><div class="h1">${esc(title)}</div></div><div style="${port ? '' : 'text-align:right'}">${right || ''}</div></div>`;
    const lvl = (k) => `<span class="lvl ${k}">${esc(L(T.level))}: ${esc(L(T[k === 'silver' ? 'silver' : k === 'gold' ? 'gold' : 'bronze']))}</span>`;
    const stage = (inner, cls) => `<div class="gstage ${cls || ''}">${inner}</div>`;
    if (scr === 'G1' || scr[1] === '2') {
      const F = FRAMES[scr]; const moving = scr === 'G2a' || scr === 'G2b' || scr === 'G2c';
      const gl = `<div class="gl">${globe({ size: gsize, rot: F.rot, blur: F.blur, streak: F.streak, hit: F.hit })}</div>` + (scr === 'G1' ? `<div class="tapme">${esc(L(T.spin))}</div>` : '');
      let side;
      if (scr === 'G1') side = `<div class="gside">${lvl('bronze')}<div class="pt">${esc(L(T.title))}</div><p>${esc(L([`${nWine} vinländer i alla världsdelar, även Oceanien. Färgerna visar din egen vinkarta.`, `${nWine} wine countries on every continent, Oceania included. The colours show your own wine map.`]))}</p>${legend}<div class="seg" style="margin-top:auto"><span class="on">${esc(L(T.modeSpin))}</span><span>${esc(L(T.modePick))}</span></div><p style="font-size:11.5px;color:#8a7663">${esc(L(T.testNote))}</p></div>`;
      else { const step = { G2a: 1, G2b: 2, G2c: 3, G2d: 4 }[scr]; side = `<div class="gside dark"><span class="cap">${esc(L(T.modeSpin))}</span><div class="pt">${esc(L(moving ? T.spinning : T.stopped))}</div><div class="prog3">${[1, 2, 3, 4].map((i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><p>${esc(L(moving ? ['Den saktar in och stannar på ett land.', 'It slows down and stops on a country.'] : ['Landet tänds. Namnet syns när zoomen är klar.', 'The country lights up. The name appears when the zoom is done.']))}</p></div>`; }
      body = hd(L(T.title), port ? '' : `<span class="lvl">${esc(L(T.level))}: ${esc(L(T.bronze))}</span>`) + `<div class="gw3">${stage(gl)}${side}</div>`;
    } else if (scr[1] === '3') {
      const V = { G3a: { z: 'land', k: 0.55, blur: 2.2, names: false, lit: null, lv: 'bronze' }, G3b: { z: 'land', names: true, lit: 'bourgogne', lv: 'bronze' }, G3c: { z: 'dist', names: true, lit: 'nuits', lv: 'silver' }, G3d: { z: 'vil', names: true, lit: 'gevrey', lv: 'gold' } }[scr];
      const W = port ? 366 : 740, H = port ? 330 : 400;
      const map = `<div class="full">${zoomMap(Object.assign({ w: W, h: H, L, approx: scr !== 'G3a' }, V))}</div>`;
      const txt = {
        G3a: [['Zoomar in', 'Zooming in'], ['Kameran går in på landet. Inga namn syns förrän zoomen är klar.', 'The camera moves in on the country. No names appear until the zoom is done.']],
        G3b: [['Frankrike · Bourgogne', 'France · Burgundy'], ['Distriktet tänds och glider fram. På brons stannar zoomen här.', 'The district lights up and slides forward. At bronze the zoom stops here.']],
        G3c: [['Bourgogne · Côte de Nuits', 'Burgundy · Côte de Nuits'], ['På silver går zoomen ett steg till, in på ett underdistrikt.', 'At silver the zoom goes one step further, into a sub-district.']],
        G3d: [['Côte de Nuits · Gevrey-Chambertin', 'Côte de Nuits · Gevrey-Chambertin'], ['På guld går zoomen in på en by eller ett läge.', 'At gold the zoom goes into a village or a vineyard site.']]
      }[scr];
      const side = `<div class="gside dark">${lvl(V.lv)}<div class="pt">${esc(L(txt[0]))}</div><p>${esc(L(txt[1]))}</p>${scr !== 'G3a' ? `<span class="btn pri" style="margin-top:auto">${esc(L(['Till frågorna', 'To the questions']))}</span>` : `<div class="prog3" style="margin-top:auto"><i class="on"></i><i class="on"></i><i></i></div>`}</div>`;
      body = hd(L(T.title), '') + `<div class="gw3">${stage(map, 'map')}${side}</div>`;
    } else if (scr[1] === '4') {
      const W = port ? 366 : 740, H = port ? 330 : 400;
      const map = `<div class="full">${zoomMap({ w: W, h: H, L, z: 'land', names: true, lit: 'bourgogne', approx: true })}</div><div class="qover"></div>`;
      const qn = { G4a: 1, G4b: 2, G4c: 3, G4d: 3, G4e: 3 }[scr];
      const head = `<div style="display:flex;justify-content:space-between;align-items:center"><span class="cap">${esc(L(T.q))} ${qn} ${esc(L(T.of))} 3 · ${esc(L(qn < 3 ? Q[qn - 1].topic : ['Det dubbla greppet', 'The double grip']))}</span><span class="lvl">${esc(L(T.bronze))}</span></div>`;
      let side;
      if (qn < 3) {
        const q = Q[qn - 1], answered = scr === 'G4b';
        side = `<div class="gside">${head}<div class="pt">${esc(L(q.text))}</div>${q.opts.map((o, i) => `<div class="qopt ${answered && i === q.ok ? 'ok' : (!answered && i === 0 ? 'sel' : '')}"><i>${'ABCD'[i]}</i>${esc(L(o))}</div>`).join('')}${answered ? `<p><b>${esc(L(['Rätt.', 'Right.']))}</b> ${esc(L(q.why))}</p>` : ''}<span class="btn ${answered ? 'pri' : 'pri dim'}" style="margin-top:auto">${esc(L(answered ? ['Nästa fråga', 'Next question'] : ['Svara', 'Answer']))}</span></div>`;
      } else {
        const st = { G4c: 'play', G4d: 'full', G4e: 'half' }[scr];
        const pick = st === 'full' ? 0 : st === 'half' ? 1 : -1;
        const clues = `<div class="clue2"><div class="${st === 'full' || st === 'half' ? 'ok' : ''}"><span class="cap">${esc(L(GRIP.ana[0]))}</span><b>${esc(L(GRIP.ana[1]))}</b></div><div class="alog ${st === 'full' ? 'ok' : st === 'half' ? 'miss' : ''}"><span class="cap">${esc(L(GRIP.alog[0]))}</span><b>${esc(L(GRIP.alog[1]))}</b></div></div>`;
        const opts = GRIP.opts.map((o, i) => `<div class="qopt ${i === pick ? (st === 'full' ? 'ok' : 'half') : (st === 'play' && i === 0 ? 'sel' : '')}"><i>${'ABC'[i]}</i>${esc(L(o))}</div>`).join('');
        const fb = st === 'play' ? `<div class="aslot">${esc(L(GRIP.slot))}</div>` : `<div class="gfb ${st}"><b>${esc(L(GRIP[st][0]))}</b>${esc(L(GRIP[st][1]))} ${esc(L(GRIP.effect[st]))}</div>`;
        side = `<div class="gside" style="flex-basis:${port ? 'auto' : u(420)}">${head}<p style="color:#2a1c13;font-weight:700">${esc(L(GRIP.task))}</p>${clues}${fb}${opts}</div>`;
      }
      body = hd(`${L(['Frankrike', 'France'])} · ${L(['Bourgogne', 'Burgundy'])}`, '') + `<div class="gw3">${stage(map, 'map q')}${side}</div>`;
    } else if (scr === 'G5') {
      const gl = `<div class="gl">${globe({ size: gsize, rot: [-12, -42], pick: 'ITA' })}</div>`;
      const side = `<div class="gside"><div class="seg"><span>${esc(L(T.modeSpin))}</span><span class="on">${esc(L(T.modePick))}</span></div><span class="cap" style="margin-top:4px">${esc(L(['Övningsläget', 'Practice mode']))}</span><div class="pt">${esc(L(['Italien', 'Italy']))} · <span style="color:#9a5a32">${esc(L(T.legend.svag))}</span></div><p>${esc(L(['Tryck på ett land eller ett distrikt för att öva där.', 'Tap a country or district to practise there.']))}</p>${ITALY.map((d, i) => `<div class="qopt ${i === 0 ? 'sel' : ''}"><i>${i + 1}</i>${esc(L(d))}</div>`).join('')}<span class="btn pri" style="margin-top:auto">${esc(L(['Öva i Piemonte', 'Practise in Piedmont']))}</span><p style="font-size:11.5px;color:#8a7663">${esc(L(T.testNote))}</p></div>`;
      body = hd(L(T.title), '') + `<div class="gw3">${stage(gl)}${side}</div>`;
    } else if (scr === 'G6') {
      const W = port ? 360 : 340, H = port ? 140 : 280;
      const card = (cls, k, z, lit, title, sub, locked, req) => `<div class="lvc ${locked ? 'locked' : ''}"><div class="lm"><div class="full" style="position:absolute;inset:0">${zoomMap({ w: W, h: H, L, z, names: !locked, lit, locked })}</div></div><div class="lt">${lvl(k)}<b>${esc(L(title))}</b><span>${esc(L(sub))}</span>${locked ? `<div class="req"><i>${'<svg viewBox="0 0 24 24" width="100%" height="100%" fill="#6b5d50" stroke="#6b5d50"><rect x="5" y="10.5" width="14" height="10.5" rx="2"/><path d="M8 10.5 V7.5 a4 4 0 0 1 8 0 v3" fill="none" stroke-width="2.2"/></svg>'}</i><span>${esc(L(req))}</span></div>` : ''}</div></div>`;
      body = hd(L(['Nivåerna', 'The levels']), port ? '' : `<div class="lead">${esc(L(['Det som inte är upplåst syns som silhuett med sitt krav.', 'What is not unlocked shows as a silhouette with its requirement.']))}</div>`)
        + `<div class="lv3">${card('', 'bronze', 'land', 'bourgogne', ['Länder och huvuddistrikt', 'Countries and main districts'], ['Frankrike → Bourgogne', 'France → Burgundy'], false)}${card('', 'silver', 'dist', null, ['Underdistrikt', 'Sub-districts'], ['Bourgogne → Côte de Nuits', 'Burgundy → Côte de Nuits'], true, ['Kräver: krav bestäms senare', 'Requires: to be decided'])}${card('', 'gold', 'vil', null, ['Byar och lägen', 'Villages and sites'], ['Côte de Nuits → en by eller ett läge', 'Côte de Nuits → a village or a site'], true, ['Kräver: krav bestäms senare', 'Requires: to be decided'])}</div>`;
    } else if (scr === 'G7') {
      const rows = PORT.map((r) => `<div class="prow"><i style="background:${COL[r.st]};box-shadow:0 0 0 2px ${COL[r.st + 'Line']}"></i><b>${esc(L(r.c))}</b><span>${esc(L(r.line))}</span></div>`).join('');
      body = hd(L(['Vinkartan i portföljen', 'The wine map in the portfolio']), port ? '' : `<div class="lead">${esc(L(['Samma karta i liten storlek, med en rad evidens per land.', 'The same map at a small size, with one line of evidence per country.']))}</div>`)
        + `<div class="pw"><div class="pmap">${flatMap(560, 280)}</div><div class="prows">${legend}${rows}<div class="gripline">${esc(L(['Dubbla greppet: 6 av 9 svar höll för båda registren (67 %).', 'Double grip: 6 of 9 answers held for both registers (67%).']))}</div></div></div>`;
    }
    return css(port, u) + body;
  }

  // snurret i prototypen: 3,2 s, saktar in med easeOutCubic och stannar på Frankrike
  function spin(el, lang, fmt) {
    const host = el.querySelector('.gstage .gl'); if (!host || spin.busy) return; spin.busy = true;
    const start = [40, -25], end = [STOP[0] + 360 * 2, STOP[1]], t0 = performance.now(), D = 3200;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3), sp = 3 * Math.pow(1 - p, 2);
      const rot = [start[0] + (end[0] - start[0]) * e, start[1] + (end[1] - start[1]) * e];
      host.innerHTML = globe({ size: 600, rot, blur: 9 * sp / 3, streak: Math.min(1, sp / 2.4), hit: p >= 1 ? 'FRA' : null });
      if (p < 1) requestAnimationFrame(step); else spin.busy = false;
    };
    requestAnimationFrame(step);
  }
  window.D21G = { render, SCR, spin };
})();
