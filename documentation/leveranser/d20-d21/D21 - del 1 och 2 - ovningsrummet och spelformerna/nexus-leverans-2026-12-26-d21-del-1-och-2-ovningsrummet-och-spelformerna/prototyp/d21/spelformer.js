/* D21 – De tio spelformerna. Varje spelform ritas i fyra lägen: tom, under spel, rätt och fel.
   Texterna är [svenska, engelska]. Bilderna till F5, F6 och F8 kommer från D20 (window.D21_IMG). */
(function () {
  const C = { ink: '#2a1c13', ink2: '#5a4535', ink3: '#8a7663', card: '#fffaf0', line: '#e2d4bb', gold: '#d7a24c', goldD: '#b8862f', brown: '#2c1e15', ok: '#4f6b45', okBg: '#e3ead8', bad: '#a33b28', badBg: '#f4dcd3', sel: '#f3dfae' };
  const FONT = "Figtree, Arial, sans-serif";
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---------- innehållet per spelform ---------- */
  const F = {
    F1: {
      pav: 'stensota', sub: ['Druvsorter', 'Grape varieties'],
      task: ['Para ihop varje druva med doften den oftast har.', 'Match each grape with the aroma it most often has.'],
      left: ['Sauvignon blanc', 'Riesling', 'Gewürztraminer', 'Pinot noir', 'Syrah'],
      right: [['Litchi och ros', 'Lychee and rose'], ['Svartpeppar och björnbär', 'Pepper and blackberry'], ['Krusbär och nässlor', 'Gooseberry and nettle'], ['Jordgubbe och körsbär', 'Strawberry and cherry'], ['Citrus och petroleum', 'Citrus and petrol']],
      pairs: [2, 4, 0, 3, 1],
      ratt: ['Fem av fem. Syrah ger ofta svartpeppar och mörka bär. Riesling utvecklar med åren en ton som kallas petroleum.', 'Five of five. Syrah often gives black pepper and dark berries. With age, riesling develops a note called petrol.'],
      fel: ['Tre av fem. Gewürztraminer doftar litchi och ros. Pinot noir doftar röda bär som jordgubbe och körsbär.', 'Three of five. Gewürztraminer smells of lychee and rose. Pinot noir smells of red berries such as strawberry and cherry.']
    },
    F2: {
      pav: 'stensota', sub: ['Nya världen och Norden', 'The New World and the Nordics'],
      task: ['Sortera vindistrikten: klassisk värld eller ny värld.', 'Sort the wine districts: classic world or New World.'],
      bins: [['Klassisk värld', 'Classic world'], ['Ny värld', 'New World']],
      items: [['Bourgogne', 'Burgundy', 'Frankrike', 'France', 0], ['Rioja', 'Rioja', 'Spanien', 'Spain', 0], ['Mosel', 'Mosel', 'Tyskland', 'Germany', 0], ['Marlborough', 'Marlborough', 'Nya Zeeland', 'New Zealand', 1], ['Stellenbosch', 'Stellenbosch', 'Sydafrika', 'South Africa', 1]],
      ratt: ['Fem av fem. Frankrike, Spanien och Tyskland räknas till den klassiska världen, Nya Zeeland och Sydafrika till den nya.', 'Five of five. France, Spain and Germany count as the classic world, New Zealand and South Africa as the New World.'],
      fel: ['Fyra av fem. Stellenbosch ligger i Sydafrika, som räknas till den nya världen. Vin har gjorts vid Kap sedan 1659.', 'Four of five. Stellenbosch is in South Africa, which counts as the New World. Wine has been made at the Cape since 1659.']
    },
    F3: {
      pav: 'stensota', sub: ['Vinservice och glas', 'Wine service and glasses'],
      task: ['Lägg stegen i ordning: öppna och servera ett mousserande vin.', 'Put the steps in order: open and serve a sparkling wine.'],
      steps: [['Visa flaskan för värden', 'Show the bottle to the host'], ['Ta bort folien', 'Remove the foil'], ['Lossa buret med tummen på korken', 'Loosen the cage with your thumb on the cork'], ['Vinkla flaskan 45° och vrid flaskan, inte korken', 'Tilt the bottle 45° and turn the bottle, not the cork'], ['Häll i två omgångar', 'Pour in two goes']],
      shuffled: [3, 0, 4, 1, 2],
      ratt: ['Fem av fem. Tummen ligger kvar på korken från det att buret lossas tills korken är ute.', 'Five of five. The thumb stays on the cork from the moment the cage is loosened until the cork is out.'],
      fel: ['Tre av fem. Buret lossas med tummen på korken. Först därefter vinklas flaskan, och flaskan vrids medan korken hålls stilla.', 'Three of five. The cage is loosened with the thumb on the cork. Only then is the bottle tilted, and the bottle is turned while the cork is held still.']
    },
    F4: {
      pav: 'metod', pavName: ['Metodköket', 'Metodköket'], sub: ['Råvaror och säsong', 'Produce and season'],
      task: ['Var kommer Kalix löjrom ifrån? Placera den på kartan.', 'Where does Kalix löjrom (vendace roe) come from? Place it on the map.'],
      item: ['Kalix löjrom', 'Kalix löjrom'], itemSub: ['Rom från siklöja', 'Roe from vendace'],
      ratt: ['Rätt: Norrbottens län. Kalix löjrom kommer från Bottenviken utanför Norrbottens kust och har skyddad ursprungsbeteckning i EU sedan 2010.', "Right: Norrbotten County. Kalix löjrom comes from the Bothnian Bay off Norrbotten's coast and has had a protected designation of origin in the EU since 2010."],
      fel: ['Det var Västerbottens län. Kalix löjrom kommer från Bottenviken utanför Norrbottens kust, norr om Västerbotten.', 'That was Västerbotten County. Kalix löjrom comes from the Bothnian Bay off the coast of Norrbotten, north of Västerbotten.']
    },
    F5: {
      pav: 'teatern', sub: ['Bestick och kuvert', 'Cutlery and cover'],
      task: ['Lägg besticken på plats i ett fyrrätterskuvert: soppa, fisk, varmrätt och dessert.', 'Put the cutlery in place for a four-course cover: soup, fish, main course and dessert.'],
      ratt: ['Fem av fem. Det som används först ligger ytterst: soppskeden längst ut till höger, fiskbesticken innanför, middagsbesticken närmast tallriken.', 'Five of five. What is used first lies outermost: the soup spoon furthest out on the right, the fish cutlery inside it, the dinner cutlery next to the plate.'],
      fel: ['Tre av fem. Fiskkniven och middagskniven har bytt plats. Middagskniven ligger närmast tallriken, eftersom varmrätten kommer efter fisken.', 'Three of five. The fish knife and the dinner knife have swapped places. The dinner knife lies next to the plate, because the main course comes after the fish.']
    },
    F6: {
      pav: 'stensota', sub: ['Provning och sensorik', 'Tasting and sensory analysis'],
      task: ['Vilken druva är det? Visa en ledtråd i taget.', 'Which grape is it? Reveal one clue at a time.'],
      clues: [[['Färg', 'Colour'], ['Ljust strågul med grön ton', 'Pale straw with a green tint']], [['Doft', 'Aroma'], ['Krusbär, nässlor och citrus', 'Gooseberry, nettle and citrus']], [['Smak', 'Taste'], ['Torr, hög syra, lätt kropp', 'Dry, high acidity, light body']]],
      opts: ['Chardonnay', 'Sauvignon blanc', 'Riesling', 'Viognier'],
      ratt: ['Rätt efter två ledtrådar. Krusbär, nässlor och hög syra är typiskt för sauvignon blanc.', 'Right after two clues. Gooseberry, nettle and high acidity are typical of sauvignon blanc.'],
      fel: ['Det var sauvignon blanc. Krusbär och nässlor är typiska för sauvignon blanc. Chardonnay har oftare äpple och citrus, och ibland smör och nötter från fat.', 'It was sauvignon blanc. Gooseberry and nettle are typical of sauvignon blanc. Chardonnay more often has apple and citrus, and sometimes butter and nuts from oak.']
    },
    F7: {
      pav: 'stensota', sub: ['Vinservice och glas', 'Wine service and glasses'],
      task: ['Vad blir priset för ett glas, utan moms?', 'What is the price of a glass, without VAT?'],
      facts: [['Flaskan', 'The bottle'], ['75 cl · inköp 120 kr utan moms', '75 cl · bought for SEK 120 without VAT'], ['Ett glas', 'One glass'], ['15 cl', '15 cl'], ['Påslag', 'Mark-up'], ['inköpspriset × 3,5', 'purchase price × 3.5']],
      work: ['75 cl ÷ 15 cl = 5 glas. 120 kr ÷ 5 = 24 kr per glas. 24 kr × 3,5 = 84 kr.', '75 cl ÷ 15 cl = 5 glasses. SEK 120 ÷ 5 = SEK 24 per glass. SEK 24 × 3.5 = SEK 84.'],
      ratt: ['Rätt: 84 kr. Med 25 % moms blir priset på menyn 105 kr.', 'Right: SEK 84. With 25% VAT the menu price is SEK 105.'],
      fel: ['Rätt svar är 84 kr. 105 kr är priset med 25 % moms (84 kr × 1,25). Frågan gällde priset utan moms.', 'The right answer is SEK 84. SEK 105 is the price with 25% VAT (SEK 84 × 1.25). The question asked for the price without VAT.']
    },
    F8: {
      pav: 'teatern', sub: ['Uppdukning och bord', 'Laying the table'],
      task: ['Kuvertet har två fel. Tryck på dem.', 'The cover has two errors. Tap them.'],
      ratt: ['Båda felen hittade. Middagskniven ska ligga närmast tallriken och soppskeden ytterst till höger.', 'Both errors found. The dinner knife should lie next to the plate and the soup spoon outermost on the right.'],
      fel: ['Dessertskeden ligger rätt: skaftet åt höger. Det andra felet var knivarna, som har bytt plats.', "The dessert spoon is right: handle to the right. The other error was the knives, which have swapped places."]
    },
    F9: {
      pav: 'teatern', sub: ['Servering under tryck', 'Service under pressure'],
      task: ['Fyra saker väntar. Lägg dem i den ordning de ska serveras.', 'Four things are waiting. Put them in the order they should be served.'],
      ruleTxt: ['Vinet före maten, varm mat innan den kallnar, sedan i den ordning gästerna bad.', 'Wine before the food, hot food before it gets cold, then in the order the guests asked.'],
      tickets: [[['Bord 5 · Rödvin till varmrätten', 'Table 5 · Red wine for the main course'], ['Upphällt i baren', 'Poured at the bar']], [['Bord 5 · Varmrätten', 'Table 5 · The main course'], ['Klar i passet om 2 min', 'Ready at the pass in 2 min']], [['Bord 2 · Kaffe', 'Table 2 · Coffee'], ['Bad om det för 4 min sedan', 'Asked for 4 min ago']], [['Bord 8 · Notan', 'Table 8 · The bill'], ['Bad om den för 1 min sedan', 'Asked for 1 min ago']]],
      shuffled: [2, 1, 3, 0],
      ratt: ['Rätt ordning. Vinet stod på bord 5 när varmrätten kom, och kaffet kom före notan eftersom bord 2 bad först.', 'Right order. The wine was on table 5 when the main course arrived, and the coffee came before the bill because table 2 asked first.'],
      fel: ['Varmrätten kom före vinet. Vinet ska stå på bordet när varmrätten kommer.', 'The main course came before the wine. The wine should be on the table when the main course arrives.']
    },
    F10: {
      pav: 'stensota', sub: ['Mat och dryck', 'Food and drink'],
      task: ['Gästen vill ha ett vin som inte passar rätten. Vad gör du?', "The guest wants a wine that doesn't suit the dish. What do you do?"],
      guest: ['Jag vill ha Barolon till sjötungan.', "I'd like the Barolo with the sole."],
      dish: [['Rätten', 'The dish'], ['Sjötunga med brynt smör', 'Sole with brown butter']],
      wine: [['Vinet', 'The wine'], ['Barolo, gjort på nebbiolo: mycket tannin och hög syra', 'Barolo, made from nebbiolo: high tannin and high acidity']],
      opts: [['Servera Barolon utan att säga något.', 'Serve the Barolo without saying anything.'], ['Säg nej: Barolo passar inte till fisk.', "Say no: Barolo doesn't go with fish."], ['Berätta kort hur vinet möter fisken, föreslå ett alternativ och låt gästen välja.', 'Briefly explain how the wine meets the fish, suggest an alternative and let the guest choose.']],
      ratt: ['Gästen lyssnade och tog en pinot noir till sjötungan, och Barolon till osten efteråt. Varför: tannin i rött vin kan ge fisk en metallisk smak. En pinot noir har mindre tannin, och en vit bourgogne har ingen.', 'The guest listened and took a pinot noir with the sole, and the Barolo with the cheese afterwards. Why: tannin in red wine can give fish a metallic taste. A pinot noir has less tannin, and a white Burgundy has none.'],
      fel: ['Gästen blev tyst och beställde vatten. Varför: ett nej tog valet från gästen. Att tannin i rött vin kan ge fisk en metallisk smak hade gästen kunnat få veta och sedan välja själv.', 'The guest went quiet and ordered water. Why: a no took the choice away from the guest. That tannin in red wine can give fish a metallic taste is something the guest could have been told, and then chosen.']
    }
  };

  /* ---------- små ritverktyg ---------- */
  const svgOpen = (w, h, extra) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block" ${extra || ''}>`;
  const check = (x, y, r, col, ok) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#fffaf0" stroke-width="2"/>` + (ok
    ? `<path d="M${x - r * .45},${y} L${x - r * .1},${y + r * .38} L${x + r * .5},${y - r * .38}" fill="none" stroke="#fff" stroke-width="${r * .28}" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M${x - r * .36},${y - r * .36} L${x + r * .36},${y + r * .36} M${x + r * .36},${y - r * .36} L${x - r * .36},${y + r * .36}" stroke="#fff" stroke-width="${r * .28}" stroke-linecap="round"/>`);
  function wrapText(t, max) { const w = t.split(' '), out = []; let cur = ''; w.forEach((x) => { if ((cur + ' ' + x).trim().length > max) { out.push(cur.trim()); cur = x; } else cur += ' ' + x; }); if (cur.trim()) out.push(cur.trim()); return out; }
  function tile(x, y, w, h, label, o) {
    o = o || {}; const bg = o.bg || C.card, bd = o.bd || C.line, fs = o.fs || 17, lines = o.wrap ? wrapText(label, o.wrap) : [label];
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r == null ? 12 : o.r}" fill="${bg}" stroke="${bd}" stroke-width="${o.bw || 2}"${o.dash ? ' stroke-dasharray="7 6"' : ''}/>`;
    const lh = fs * 1.2, y0 = y + h / 2 - (lines.length - 1) * lh / 2 + fs * 0.35;
    lines.forEach((l, i) => { s += `<text x="${o.left ? x + 16 : x + w / 2}" y="${y0 + i * lh}" font-family="${FONT}" font-size="${fs}" font-weight="${o.fw || 600}" fill="${o.fg || C.ink}" text-anchor="${o.left ? 'start' : 'middle'}">${esc(l)}</text>`; });
    return s;
  }
  const imgSvg = (k) => (window.D21_IMG[k] || '').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');

  /* ---------- brädena ---------- */
  function boardF1(m, L, port) {
    const d = F.F1, W = port ? 340 : 620, H = port ? 470 : 360, lx = port ? 4 : 14, rx = port ? 196 : 386, tw = port ? 140 : 220, th = port ? 78 : 56, gap = port ? 16 : 14;
    let s = svgOpen(W, H);
    const ly = (i) => 12 + i * (th + gap);
    const conn = m === 'tom' ? [] : m === 'spel' ? [[0, 2, 'sel']] : m === 'ratt' ? d.pairs.map((r, i) => [i, r, 'ok']) : [[0, 2, 'ok'], [1, 4, 'ok'], [2, 3, 'bad'], [3, 0, 'bad'], [4, 1, 'ok']];
    conn.forEach(([a, b, t]) => { const col = t === 'ok' ? C.ok : t === 'bad' ? C.bad : C.goldD; s += `<line x1="${lx + tw}" y1="${ly(a) + th / 2}" x2="${rx}" y2="${ly(b) + th / 2}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`; });
    d.left.forEach((g, i) => {
      const c = conn.find((x) => x[0] === i), selected = m === 'spel' && i === 1;
      const st = c ? (c[2] === 'ok' ? { bg: C.okBg, bd: C.ok } : c[2] === 'bad' ? { bg: C.badBg, bd: C.bad } : { bg: C.sel, bd: C.goldD }) : selected ? { bg: C.sel, bd: C.goldD, bw: 3 } : {};
      s += tile(lx, ly(i), tw, th, g, Object.assign({ fw: 700, fs: port ? 15 : 17, wrap: port ? 14 : 0 }, st));
      s += `<circle cx="${lx + tw}" cy="${ly(i) + th / 2}" r="6" fill="${st.bd || C.ink3}"/>`;
    });
    d.right.forEach((r, i) => {
      const c = conn.find((x) => x[1] === i);
      const st = c ? (c[2] === 'ok' ? { bg: C.okBg, bd: C.ok } : c[2] === 'bad' ? { bg: C.badBg, bd: C.bad } : { bg: C.sel, bd: C.goldD }) : {};
      s += tile(rx, ly(i), tw, th, L(r), Object.assign({ fs: port ? 14 : 16, wrap: port ? 15 : 0 }, st));
      s += `<circle cx="${rx}" cy="${ly(i) + th / 2}" r="6" fill="${st.bd || C.ink3}"/>`;
    });
    if (m === 'fel') { s += check(lx + tw + 20, ly(2) + 8, 11, C.bad, false) + check(lx + tw + 20, ly(3) + 8, 11, C.bad, false); }
    if (m === 'ratt') d.left.forEach((g, i) => { s += check(lx + 16, ly(i) + 4, 10, C.ok, true); });
    return s + '</svg>';
  }
  function boardF2(m, L, port) {
    const d = F.F2, W = port ? 340 : 620, H = port ? 500 : 360;
    let s = svgOpen(W, H);
    const place = m === 'tom' ? [-1, -1, -1, -1, -1] : m === 'spel' ? [0, -1, -1, 1, -1] : m === 'ratt' ? [0, 0, 0, 1, 1] : [0, 0, 0, 1, 0];
    // lådorna
    const G = port ? { binX: (b) => 4 + b * 170, binY: 170, binW: 162, binH: 326, trayH: 150, chipW: 100, cols: 1, cx: 31, cy: 214, cdx: 0, cdy: 72 } : { binX: (b) => 10 + b * 310, binY: 122, binW: 290, binH: 230, trayH: 98, chipW: 112, cols: 2, cx: 24, cy: 170, cdx: 128, cdy: 76 };
    [0, 1].forEach((b) => { const x = G.binX(b); s += `<rect x="${x}" y="${G.binY}" width="${G.binW}" height="${G.binH}" rx="16" fill="#f8efdc" stroke="${C.line}" stroke-width="2"/>` + `<text x="${x + G.binW / 2}" y="${G.binY + 30}" font-family="${FONT}" font-size="${port ? 14 : 18}" font-weight="800" fill="${C.ink2}" text-anchor="middle" letter-spacing="1">${esc(L(d.bins[b]).toUpperCase())}</text>`; });
    s += `<rect x="${port ? 4 : 10}" y="8" width="${port ? 332 : 600}" height="${G.trayH}" rx="14" fill="none" stroke="${C.line}" stroke-width="2" stroke-dasharray="7 6"/>`;
    const inTray = place.map((p, i) => p < 0 ? i : -1).filter((i) => i >= 0);
    const chipW = G.chipW, chipH = 64;
    inTray.forEach((i, k) => { const x = port ? 14 + (k % 3) * 106 : 22 + k * (chipW + 8), y = port ? 18 + Math.floor(k / 3) * 70 : 25, it = d.items[i], selected = m === 'spel' && i === 1; s += chip(x, y, it, selected ? { bg: C.sel, bd: C.goldD, bw: 3 } : {}); });
    const binCount = [0, 0];
    place.forEach((p, i) => { if (p < 0) return; const k = binCount[p]++, x = G.binX(p) + G.cx + (k % G.cols) * G.cdx, y = G.cy + Math.floor(k / G.cols) * G.cdy, it = d.items[i]; const wrong = m === 'fel' && i === 4; const ok = (m === 'ratt' || m === 'fel') && !wrong; s += chip(x, y, it, wrong ? { bg: C.badBg, bd: C.bad } : ok ? { bg: C.okBg, bd: C.ok } : {}); if (wrong) s += check(x + chipW, y + 4, 11, C.bad, false); });
    function chip(x, y, it, o) { return tile(x, y, chipW, chipH, '', o) + `<text x="${x + chipW / 2}" y="${y + 28}" font-family="${FONT}" font-size="16" font-weight="700" fill="${C.ink}" text-anchor="middle">${esc(L([it[0], it[1]]))}</text><text x="${x + chipW / 2}" y="${y + 49}" font-family="${FONT}" font-size="13" fill="${C.ink2}" text-anchor="middle">${esc(L([it[2], it[3]]))}</text>`; }
    return s + '</svg>';
  }
  function boardF3(m, L, port) {
    const d = F.F3, W = port ? 340 : 620, H = port ? 520 : 360;
    let s = svgOpen(W, H);
    const order = m === 'tom' ? [] : m === 'spel' ? [0, 1] : m === 'ratt' ? [0, 1, 2, 3, 4] : [0, 1, 3, 2, 4];
    for (let i = 0; i < 5; i++) {
      const y = 8 + i * 70, has = order[i] != null, wrong = m === 'fel' && (i === 2 || i === 3), ok = (m === 'ratt' || m === 'fel') && has && !wrong;
      s += `<circle cx="28" cy="${y + 30}" r="20" fill="${C.brown}"/><text x="28" y="${y + 37}" font-family="${FONT}" font-size="19" font-weight="800" fill="${C.gold}" text-anchor="middle">${i + 1}</text>`;
      const sw = port ? 272 : 330;
      s += has ? tile(60, y, sw, 60, L(d.steps[order[i]]), { left: true, fs: port ? 13.5 : 15, wrap: port ? 32 : 40, bg: wrong ? C.badBg : ok ? C.okBg : C.card, bd: wrong ? C.bad : ok ? C.ok : C.line }) : tile(60, y, sw, 60, '', { dash: true, bg: 'transparent' });
      if (wrong) s += check(60 + sw - 10, y + 6, 11, C.bad, false);
    }
    const pile = d.shuffled.filter((k) => order.indexOf(k) < 0);
    pile.forEach((k, j) => { const sel = m === 'spel' && j === 0; const x = port ? 4 + (j % 2) * 168 : 412, y = port ? 362 + Math.floor(j / 2) * 54 : 8 + j * 70; s += tile(x, y, port ? 164 : 200, port ? 48 : 60, L(d.steps[k]), { fs: port ? 11.5 : 13.5, wrap: port ? 24 : 26, left: true, bg: sel ? C.sel : C.card, bd: sel ? C.goldD : C.line, bw: sel ? 3 : 2 }); });
    return s + '</svg>';
  }
  function boardF4(m, L, port) {
    const d = F.F4, M = window.D21_IMG.f4_sverige, W = port ? 340 : 620, H = port ? 560 : 360;
    const sc = port ? 1.42 : 1.12, tx = port ? (W - M.w * sc) / 2 : 40, ty = port ? 8 : 4;
    const hl = { spel: 'Västerbottens län', ratt: 'Norrbottens län', fel: 'Västerbottens län' }[m];
    let s = svgOpen(W, H);
    s += `<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="#e4eef1"/>`;
    s += `<g transform="translate(${tx} ${ty}) scale(${sc})">`;
    Object.entries(M.lan).forEach(([n, p]) => {
      let fill = '#efe3cc', bd = '#b9a684';
      if (n === hl && m === 'spel') { fill = C.sel; bd = C.goldD; }
      if (n === hl && m === 'ratt') { fill = C.okBg; bd = C.ok; }
      if (n === hl && m === 'fel') { fill = C.badBg; bd = C.bad; }
      if (m === 'fel' && n === 'Norrbottens län') { fill = '#eef2e7'; bd = C.ok; }
      s += `<path d="${p}" fill="${fill}" stroke="${bd}" stroke-width="${(n === hl || (m === 'fel' && n === 'Norrbottens län')) ? 2.2 / sc : 0.9 / sc}" stroke-linejoin="round"${m === 'fel' && n === 'Norrbottens län' ? ` stroke-dasharray="${5 / sc} ${4 / sc}"` : ''}/>`;
    });
    s += '</g>';
    const at = (n) => { const c = M.c[n]; return [tx + c[0] * sc, ty + c[1] * sc]; };
    const pin = (x, y, col) => `<g transform="translate(${x} ${y})"><path d="M0 0 C-9 -12 -12 -18 -12 -24 A12 12 0 0 1 12 -24 C12 -18 9 -12 0 0z" fill="${col}" stroke="#fffaf0" stroke-width="2.5"/><circle cx="0" cy="-24" r="4.5" fill="#fffaf0"/></g>`;
    const cardX = port ? (W - 220) / 2 : 330, cardY = port ? H - 96 : 120;
    const card = (x, y, o) => tile(x, y, 220, 84, '', o) + `<text x="${x + 20}" y="${y + 36}" font-family="${FONT}" font-size="19" font-weight="800" fill="${C.ink}">${esc(L(d.item))}</text><text x="${x + 20}" y="${y + 60}" font-family="${FONT}" font-size="14" fill="${C.ink2}">${esc(L(d.itemSub))}</text>`;
    if (m === 'tom') s += card(cardX, cardY, {}) + pin(cardX + 196, cardY + 30, C.goldD);
    if (m === 'spel') { s += card(cardX, cardY, { dash: true, bg: 'transparent' }); const [x, y] = at(hl); s += pin(x, y, C.goldD) + `<rect x="${x + 16}" y="${y - 40}" width="116" height="30" rx="8" fill="${C.brown}"/><text x="${x + 74}" y="${y - 20}" font-family="${FONT}" font-size="13" font-weight="700" fill="#f4e6cc" text-anchor="middle">${esc(L(d.item))}</text>`; }
    if (m === 'ratt') { const [x, y] = at('Norrbottens län'); s += pin(x, y, C.ok) + check(x + 18, y - 34, 11, C.ok, true); }
    if (m === 'fel') { const [x, y] = at(hl); s += pin(x, y, C.bad) + check(x + 18, y - 34, 11, C.bad, false); }
    if (m !== 'tom' && !port) s += `<text x="${cardX}" y="${cardY + 120}" font-family="${FONT}" font-size="13" fill="${C.ink3}">${esc(L(['Län: Natural Earth, förenklade', 'Counties: Natural Earth, simplified']))}</text>`;
    return s + '</svg>';
  }
  function boardF5(m, L) {
    const cover = imgSvg('f5_' + m), tray = m === 'tom' ? imgSvg('f5_bricka_tom') : m === 'spel' ? imgSvg('f5_bricka_spel') : '';
    return `<div class="b5"><div class="b5c">${cover}</div>${tray ? `<div class="b5t"><span class="cap">${esc(L(['Brickan', 'The tray']))}</span><div class="b5ti">${tray}</div></div>` : ''}</div>`;
  }
  function boardF6(m, L) {
    const d = F.F6, shown = m === 'tom' ? 0 : m === 'spel' ? 2 : m === 'ratt' ? 2 : 3;
    const glass = imgSvg(shown > 0 ? 'f6_glas' : 'f6_glas_tomt');
    let clues = d.clues.map((c, i) => i < shown ? `<div class="clue on"><span class="cap">${esc(L(c[0]))}</span><b>${esc(L(c[1]))}</b></div>`
      : `<div class="clue off"><span class="cap">${esc(L(c[0]))}</span><b>${i === shown && m !== 'ratt' ? esc(L(['Tryck för att visa', 'Tap to reveal'])) : '· · ·'}</b></div>`).join('');
    const used = m === 'tom' ? 0 : m === 'spel' ? 2 : m === 'ratt' ? 2 : 3;
    const meter = [0, 1, 2].map((i) => `<i class="${i < used ? 'on' : ''}"></i>`).join('');
    const opts = d.opts.map((o) => {
      let cls = '';
      if (m === 'ratt' && o === 'Sauvignon blanc') cls = 'ok';
      if (m === 'fel' && o === 'Chardonnay') cls = 'bad';
      if (m === 'fel' && o === 'Sauvignon blanc') cls = 'okline';
      return `<div class="opt ${cls} ${m === 'tom' ? 'dim' : ''}">${esc(o)}</div>`;
    }).join('');
    return `<div class="b6"><div class="b6g">${glass}</div><div class="b6r"><div class="clues">${clues}</div><div class="pts"><span class="meter">${meter}</span>${esc(L(['Ledtrådar', 'Clues']))}: ${used} ${esc(L(['av', 'of']))} 3 · ${esc(L(['tidigt svar ger ett högre resultat i rundan', 'an early answer gives a higher result in the round']))}</div><div class="opts">${opts}</div></div></div>`;
  }
  function boardF7(m, L) {
    const d = F.F7;
    const facts = [0, 2, 4].map((i) => `<div class="fact"><span class="cap">${esc(L(d.facts[i]))}</span><b>${esc(L(d.facts[i + 1]))}</b></div>`).join('');
    const val = m === 'tom' ? '' : m === 'spel' ? '8' : m === 'ratt' ? '84' : '105';
    const cls = m === 'ratt' ? 'ok' : m === 'fel' ? 'bad' : '';
    const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '⌫'].map((k) => `<div class="key">${k}</div>`).join('');
    const work = (m === 'ratt' || m === 'fel') ? `<div class="work"><span class="cap">${esc(L(['Uträkningen', 'The calculation']))}</span>${esc(L(d.work))}</div>` : '';
    return `<div class="b7"><div class="b7l">${facts}${work}</div><div class="b7r"><div class="disp ${cls}"><span>${val || '&nbsp;'}</span><em>kr</em></div><div class="keys">${keys}</div><div class="btn pri ${m === 'tom' ? 'dim' : ''}">${esc(L(['Svara', 'Answer']))}</div></div></div>`;
  }
  function boardF8(m, L) {
    const found = m === 'tom' ? 0 : m === 'spel' ? 1 : m === 'ratt' ? 2 : 1;
    return `<div class="b8"><div class="b8c">${imgSvg('f8_' + m)}</div><div class="b8n"><span class="cap">${esc(L(['Hittade fel', 'Errors found']))}</span><b>${found} ${esc(L(['av', 'of']))} 2</b></div></div>`;
  }
  function boardF9(m, L) {
    const d = F.F9;
    const order = m === 'tom' ? [] : m === 'spel' ? [0] : m === 'ratt' ? [0, 1, 2, 3] : [1, 0, 2, 3];
    const tk = (i, cls) => `<div class="tk ${cls}"><b>${esc(L(d.tickets[i][0]))}</b><span>${esc(L(d.tickets[i][1]))}</span></div>`;
    let slots = '';
    for (let i = 0; i < 4; i++) {
      const has = order[i] != null, wrong = m === 'fel' && (i === 0 || i === 1), ok = (m === 'ratt' || m === 'fel') && has && !wrong;
      slots += `<div class="slot"><i>${i + 1}</i>${has ? tk(order[i], wrong ? 'bad' : ok ? 'ok' : '') : '<div class="tk empty"></div>'}</div>`;
    }
    const pile = d.shuffled.filter((k) => order.indexOf(k) < 0).map((k, j) => tk(k, m === 'spel' && j === 0 ? 'sel' : '')).join('');
    return `<div class="b9"><div class="b9s">${slots}</div>${pile ? `<div class="b9p"><span class="cap">${esc(L(['Väntar', 'Waiting']))}</span>${pile}</div>` : ''}</div>`;
  }
  function boardF10(m, L) {
    const d = F.F10;
    const opts = d.opts.map((o, i) => { let cls = ''; if (m === 'spel' && i === 0) cls = 'sel'; if (m === 'ratt' && i === 2) cls = 'sel'; if (m === 'fel' && i === 1) cls = 'sel'; return `<div class="dopt ${cls}"><i>${'ABC'[i]}</i><span>${esc(L(o))}</span></div>`; }).join('');
    const guest = `<svg viewBox="0 0 60 60" width="100%" height="100%"><circle cx="30" cy="30" r="29" fill="#e9dcc3"/><circle cx="30" cy="24" r="11" fill="#c98a5e"/><path d="M30 13 a11 11 0 0 1 11 11 h-22 a11 11 0 0 1 11-11z" fill="#3a2a20"/><path d="M10 54 a20 16 0 0 1 40 0z" fill="#3f6e8c"/></svg>`;
    return `<div class="b10"><div class="b10g"><div class="av">${guest}</div><div class="bubble">${esc(L(d.guest))}</div></div><div class="b10f"><div class="fact"><span class="cap">${esc(L(d.dish[0]))}</span><b>${esc(L(d.dish[1]))}</b></div><div class="fact"><span class="cap">${esc(L(d.wine[0]))}</span><b>${esc(L(d.wine[1]))}</b></div></div><div class="dopts">${opts}</div>${m === 'spel' ? `<div class="btn pri">${esc(L(['Välj A', 'Choose A']))}</div>` : ''}</div>`;
  }
  const BOARDS_ = { F1: boardF1, F2: boardF2, F3: boardF3, F4: boardF4, F5: boardF5, F6: boardF6, F7: boardF7, F8: boardF8, F9: boardF9, F10: boardF10 };
  const PROGRESS = { tom: 1, spel: 2, ratt: 5, fel: 5 };
  const BOARDS = BOARDS_;
  window.D21F = { F, BOARDS, PROGRESS, C };
})();
