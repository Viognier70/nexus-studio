// inspektionRita.js — D14d: Metodköket som lagrad SVG (1600 × 1000, rakt framifrån).
// Lager: <g id="grund"> visas alltid. Varje fel har <g id="fel-ID"> (tänds när felet är med i omgången) och ibland
// <g id="ratt-ID"> (det rätta läget, som släcks när felet tänds). Lockbetena ligger i <g id="lock-ID"> och visas alltid.
// Mönstret går att återanvända för andra kök: grund + par av ratt/fel + lock, och klickzonerna i manifestet.
// build(aktiva) ger en hel SVG-sträng med display="none" på de lager som inte ska synas. Ingen text i bilden utom
// termometerns tal och datumetiketterna (<text id="datum-…">), som spelet sätter.
(function () {
  const INK = '#4a4036', W = 'stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  const D = window.INSPEKTION_DATA;
  const DEFS = `<defs>
<linearGradient id="st" x1="0" x2="1"><stop offset="0" stop-color="#c9c4ba"/><stop offset=".45" stop-color="#f2efea"/><stop offset="1" stop-color="#b1aba0"/></linearGradient>
<linearGradient id="stv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2efea"/><stop offset="1" stop-color="#bdb7ac"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b27e"/><stop offset="1" stop-color="#b98a52"/></linearGradient>
<linearGradient id="meat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf6467"/><stop offset="1" stop-color="#9a3a42"/></linearGradient>
<linearGradient id="chick" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4c9b8"/><stop offset="1" stop-color="#e0a08e"/></linearGradient>
<linearGradient id="fridge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6fafa"/><stop offset="1" stop-color="#dfe8e8"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6e0" stop-opacity=".9"/><stop offset="1" stop-color="#fff6e0" stop-opacity="0"/></radialGradient>
<pattern id="tile" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#ebe5d9"/><path d="M40,0 L0,0 L0,40" fill="none" stroke="#cfc6b6" stroke-width="2"/></pattern>
<pattern id="floor" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#a99a84"/><rect width="40" height="40" fill="#b3a48d"/><rect x="40" y="40" width="40" height="40" fill="#b3a48d"/></pattern>
</defs>`;
  const txt = (id, x, y, s, size = 20, fill = INK, w = 800) => `<text id="${id}" x="${x}" y="${y}" font-family="Figtree, Arial, sans-serif" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="middle">${s}</text>`;
  const label = (x, y, w, h, dateId, date) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fffaf0" stroke="${INK}" stroke-width="1.4"/>` + (dateId ? txt(dateId, x + w / 2, y + h - 5, date, Math.min(14, h - 4), INK, 800) : `<path d="M${x + 5},${y + 6} h${w - 10} M${x + 5},${y + 11} h${w - 16}" stroke="#8a7e6c" stroke-width="1.4"/>`);

  // ---------- grunden: rummet, kylen, bänken, handfatet, spisen och kocken utan det som byts ----------
  const room = `<rect width="1600" height="1000" fill="#d8cfbf"/>
<rect y="0" width="1600" height="34" fill="#c99a62" ${W}/><rect y="34" width="1600" height="100" fill="#e3d8c4"/>
<rect y="134" width="1600" height="470" fill="url(#tile)"/><path d="M0,134 H1600" ${W}/>
<rect y="604" width="1600" height="396" fill="url(#floor)"/><path d="M0,604 H1600" stroke="${INK}" stroke-width="2"/>
<rect x="640" y="40" width="300" height="80" rx="8" fill="#f6efe0" ${W}/><circle cx="790" cy="80" r="26" fill="url(#glow)" stroke="none"/>`;
  const fridge = `<g id="kylen">
<rect x="56" y="148" width="310" height="720" rx="10" fill="url(#stv)" ${W}/>
<rect x="76" y="178" width="270" height="560" rx="4" fill="url(#fridge)" ${W}/>
<path d="M56,160 L14,186 L14,846 L56,860 Z" fill="#cfd5d4" ${W}/><path d="M24,200 L24,830" stroke="#9aa3a2" stroke-width="5" stroke-linecap="round"/>
${[300, 440, 580].map((y) => `<path d="M78,${y} H344" stroke="#9fb3b4" stroke-width="5"/><path d="M78,${y + 3} H344" stroke="#e8f2f2" stroke-width="2"/>`).join('')}
<rect x="80" y="742" width="262" height="58" rx="5" fill="#e6eeee" ${W}/><rect x="80" y="804" width="262" height="52" rx="5" fill="#e6eeee" ${W}/><path d="M180,770 h60 M180,830 h60" stroke="${INK}" stroke-width="3"/>
<rect x="240" y="190" width="92" height="44" rx="6" fill="#3a3632" ${W}/><rect x="248" y="196" width="76" height="32" rx="3" fill="#cfd8c6"/>
<!-- hylla 1: grädde och smör -->
<rect x="150" y="238" width="36" height="60" rx="4" fill="#fbf6ea" ${W}/><path d="M150,248 h36" stroke="${INK}" stroke-width="1.6"/>
<rect x="196" y="270" width="34" height="28" rx="3" fill="#f2d98a" ${W}/>
<!-- hylla 2: färdiglagad mat i gastronormkärl med lock och etikett -->
<rect x="92" y="384" width="114" height="54" rx="4" fill="#d8dcdc" ${W}/><rect x="88" y="376" width="122" height="12" rx="3" fill="url(#st)" ${W}/>${label(116, 404, 66, 20)}
<rect x="222" y="384" width="114" height="54" rx="4" fill="#d8dcdc" ${W}/><rect x="218" y="376" width="122" height="12" rx="3" fill="url(#st)" ${W}/>${label(246, 404, 66, 20)}
<!-- hylla 3: grönsaker -->
<rect x="92" y="520" width="112" height="58" rx="4" fill="#8a6446" ${W}/><circle cx="114" cy="516" r="13" fill="#d9822b" ${W}/><circle cx="140" cy="512" r="14" fill="#5d7d3a" ${W}/><circle cx="168" cy="516" r="13" fill="#e3c64a" ${W}/><circle cx="190" cy="518" r="11" fill="#a8322a" ${W}/>
<!-- hylla 4: rått kött längst ned, där det ska vara -->
<rect x="222" y="682" width="112" height="36" rx="4" fill="#d8dcdc" ${W}/><path d="M232,682 C240,664 284,660 300,668 C316,662 326,672 326,682 Z" fill="url(#meat)" ${W}/><rect x="218" y="676" width="120" height="10" rx="3" fill="#e9f0f0" stroke="${INK}" stroke-width="1.6" opacity=".85"/>
</g>`;
  const wall = `<g id="vaggen">
<rect x="420" y="214" width="290" height="14" rx="3" fill="url(#wood)" ${W}/>
<rect x="440" y="168" width="34" height="46" rx="6" fill="#c9a14a" ${W}/><rect x="484" y="160" width="34" height="54" rx="6" fill="#efe9dd" ${W}/><rect x="528" y="172" width="34" height="42" rx="6" fill="#6b4a32" ${W}/><rect x="572" y="166" width="34" height="48" rx="6" fill="#4f6b45" ${W}/>
<circle cx="650" cy="190" r="22" fill="#b5673a" ${W}/><rect x="672" y="186" width="34" height="8" rx="3" fill="#2a2421" ${W}/>
<rect x="1150" y="168" width="420" height="80" fill="url(#st)" ${W}/><path d="M1130,248 L1590,248 L1570,284 L1150,284 Z" fill="#a9a399" ${W}/>
<circle cx="1110" cy="190" r="34" fill="#fffaf0" ${W}/><path d="M1110,190 V166 M1110,190 L1128,200" stroke="${INK}" stroke-width="3.5"/>
</g>`;
  const counter = `<g id="banken">
<rect x="388" y="600" width="724" height="26" fill="url(#st)" ${W}/><rect x="398" y="626" width="704" height="250" fill="#c4bfb6" ${W}/>
<path d="M574,626 V876 M750,626 V876 M926,626 V876" stroke="${INK}" stroke-width="2"/>${[486, 662, 838, 1014].map((x) => `<rect x="${x - 26}" y="650" width="52" height="8" rx="4" fill="#8f887c" stroke="${INK}" stroke-width="1.4"/>`).join('')}
<rect x="404" y="876" width="16" height="50" fill="#8f887c" ${W}/><rect x="1080" y="876" width="16" height="50" fill="#8f887c" ${W}/>
</g>`;
  const sink = `<g id="handfatet">
<rect x="1150" y="338" width="64" height="86" rx="8" fill="#f6f1e6" ${W}/><rect x="1162" y="410" width="40" height="22" rx="3" fill="#fffaf0" ${W}/>
<path d="M1150,486 H1316 L1300,554 H1166 Z" fill="url(#st)" ${W}/><ellipse cx="1233" cy="492" rx="72" ry="10" fill="#cfcac1" stroke="${INK}" stroke-width="1.6"/>
<path d="M1232,486 V444 C1232,432 1254,432 1254,444 V452" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M1232,486 V444 C1232,432 1254,432 1254,444 V452" fill="none" stroke="#e9e6df" stroke-width="3.5" stroke-linecap="round"/>
<rect x="1222" y="554" width="22" height="60" fill="#bdb7ac" ${W}/>
</g>`;
  const stove = `<g id="spisen">
<rect x="1340" y="600" width="240" height="20" fill="#2a2421" ${W}/><rect x="1346" y="620" width="228" height="256" fill="url(#stv)" ${W}/>
<rect x="1370" y="660" width="180" height="150" rx="8" fill="#2f2b27" ${W}/><rect x="1386" y="676" width="148" height="80" rx="4" fill="#4a4540" stroke="none"/>
${[1384, 1430, 1476, 1522].map((x) => `<circle cx="${x}" cy="640" r="8" fill="#2a2421" stroke="${INK}" stroke-width="1.4"/>`).join('')}
<rect x="1348" y="876" width="14" height="50" fill="#8f887c" ${W}/><rect x="1558" y="876" width="14" height="50" fill="#8f887c" ${W}/>
<path d="M1376,600 L1382,520 C1382,508 1494,508 1494,520 L1500,600 Z" fill="#8f887c" ${W}/><ellipse cx="1438" cy="520" rx="56" ry="10" fill="#b5673a" ${W}/>
</g>`;
  const floorThings = `<g id="golvet">
<rect x="1120" y="760" width="86" height="120" rx="8" fill="#6a6a72" ${W}/><rect x="1150" y="880" width="26" height="12" rx="3" fill="#4a4a52" ${W}/>
<path d="M396,880 C390,930 400,964 412,968 L492,968 C504,964 512,930 506,880 Z" fill="#e8dcc4" ${W}/><path d="M406,900 h88 M406,914 h88" stroke="#a8946e" stroke-width="2"/>
</g>`;
  const chef = `<g id="kocken">
<path d="M846,604 L854,372 C856,352 880,340 904,338 L976,338 C1000,340 1024,352 1026,372 L1034,604 Z" fill="#f6f1e6" ${W}/>
<path d="M940,340 L928,392 L940,430 L952,392 Z" fill="#e8e0d0" stroke="${INK}" stroke-width="1.6"/><circle cx="930" cy="420" r="4" fill="${INK}"/><circle cx="930" cy="470" r="4" fill="${INK}"/><circle cx="950" cy="420" r="4" fill="${INK}"/><circle cx="950" cy="470" r="4" fill="${INK}"/>
<rect x="926" y="318" width="28" height="26" fill="#e2b793" ${W}/>
<ellipse cx="940" cy="286" rx="40" ry="44" fill="#e2b793" ${W}/>
<circle cx="926" cy="290" r="3.6" fill="${INK}"/><circle cx="954" cy="290" r="3.6" fill="${INK}"/><path d="M930,310 Q940,316 950,310" fill="none" stroke="${INK}" stroke-width="2.4"/>
<path d="M866,380 C852,440 852,520 870,576" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M866,380 C852,440 852,520 870,576" fill="none" stroke="#f6f1e6" stroke-width="25" stroke-linecap="round"/>
<ellipse cx="878" cy="592" rx="22" ry="12" fill="#e2b793" ${W}/>
</g>`;
  // ---------- lockbetena (alltid med) ----------
  const LOCK = {
    knivlist: `<rect x="440" y="302" width="200" height="16" rx="4" fill="#2a2421" ${W}/>${[466, 506, 546, 586, 622].map((x, i) => `<path d="M${x - 5},318 L${x - 5},${388 - (i % 2) * 18} Q${x},${398 - (i % 2) * 18} ${x + 6},${384 - (i % 2) * 18} L${x + 6},318 Z" fill="url(#st)" stroke="${INK}" stroke-width="1.8"/><rect x="${x - 6}" y="282" width="13" height="26" rx="3" fill="#2a2421" stroke="${INK}" stroke-width="1.6"/>`).join('')}`,
    tina: `<rect x="236" y="528" width="90" height="50" rx="6" fill="#f2f0ea" ${W}/><rect x="232" y="520" width="98" height="12" rx="4" fill="#4f6b45" ${W}/>${label(252, 544, 58, 22, 'datum-tina', D.datum['datum-tina'])}`,
    karntermometer: `<path d="M1452,524 L1476,452" stroke="#cfcac1" stroke-width="5" stroke-linecap="round"/><path d="M1452,524 L1476,452" stroke="${INK}" stroke-width="1.4" fill="none"/><circle cx="1482" cy="440" r="20" fill="#fffaf0" ${W}/><path d="M1482,440 L1490,428" stroke="${INK}" stroke-width="2.6"/><path d="M1470,446 A13,13 0 0 1 1494,446" fill="none" stroke="#d7a24c" stroke-width="3"/>`
  };
  // ---------- felen: [rätt läge, fel läge] ----------
  const F = {
    termometer: [txt('t-ratt', 286, 220, '3 °C', 22, '#2a2421', 800), txt('t-fel', 286, 220, '10 °C', 22, '#2a2421', 800)],
    kyckling: ['', `<rect x="236" y="276" width="100" height="22" rx="4" fill="#d8dcdc" ${W}/><path d="M244,276 C246,252 270,246 288,254 C306,244 330,252 330,276 Z" fill="url(#chick)" ${W}/><path d="M262,262 c6,-4 14,-4 18,2 M296,258 c6,-2 12,0 16,6" fill="none" stroke="#c98a7a" stroke-width="2"/>
      <path d="M268,300 q-4,10 0,16 q4,-6 0,-16 Z M296,302 q-4,14 0,20 q4,-6 0,-20 Z M282,342 q-3,8 0,12 q3,-4 0,-12 Z" fill="#d88a84" stroke="${INK}" stroke-width="1.2"/><path d="M252,380 c10,-4 22,-4 30,2" fill="none" stroke="#d88a84" stroke-width="4" stroke-linecap="round"/>`],
    datum: [`<rect x="96" y="232" width="44" height="66" rx="4" fill="#fbf6ea" ${W}/><path d="M96,244 h44 M100,232 l20,-12 l16,12" fill="none" stroke="${INK}" stroke-width="1.8"/>${label(99, 266, 38, 22, 'datum-mjolk-ratt', D.datum['datum-mjolk-ratt'])}`,
      `<rect x="96" y="232" width="44" height="66" rx="4" fill="#fbf6ea" ${W}/><path d="M96,244 h44 M100,232 l20,-12 l16,12" fill="none" stroke="${INK}" stroke-width="1.8"/>${label(99, 266, 38, 22, 'datum-mjolk-fel', D.datum['datum-mjolk-fel'])}`],
    lockdatum: [`<path d="M98,672 L102,718 L196,718 L200,672 Z" fill="#efe9dd" ${W}/><rect x="94" y="664" width="110" height="12" rx="4" fill="#4a6478" ${W}/>${label(120, 684, 58, 20)}`,
      `<path d="M98,672 L102,718 L196,718 L200,672 Z" fill="#efe9dd" ${W}/><ellipse cx="149" cy="674" rx="50" ry="8" fill="#c58a2e" ${W}/><path d="M118,672 q8,-6 16,0 M152,670 q8,-6 16,0" fill="none" stroke="#a8742a" stroke-width="2"/>`],
    skarbrada: [`<rect x="404" y="584" width="150" height="16" rx="5" fill="#c63a32" ${W}/><path d="M424,584 C432,562 476,558 500,568 C520,560 538,570 540,584 Z" fill="url(#meat)" ${W}/>
      <rect x="566" y="584" width="140" height="16" rx="5" fill="#5d8d4e" ${W}/><path d="M580,584 c8,-22 26,-22 34,-4 c8,-16 24,-16 30,0 c8,-14 22,-12 26,4 Z" fill="#7aa858" ${W}/><circle cx="660" cy="576" r="10" fill="#c9453a" ${W}/>`,
      `<rect x="412" y="582" width="292" height="18" rx="5" fill="#efe8da" ${W}/><path d="M424,582 C432,560 476,556 500,566 C520,558 538,568 540,582 Z" fill="url(#meat)" ${W}/>
      <path d="M560,582 c8,-22 26,-22 34,-4 c8,-16 24,-16 30,0 c8,-14 22,-12 26,4 Z" fill="#7aa858" ${W}/><circle cx="640" cy="574" r="10" fill="#c9453a" ${W}/>
      <path d="M500,574 L600,560 L604,566 L504,580 Z" fill="url(#st)" stroke="${INK}" stroke-width="1.6"/><rect x="600" y="552" width="40" height="12" rx="4" fill="#2a2421" transform="rotate(-8 620 558)" stroke="${INK}" stroke-width="1.4"/><path d="M548,578 q10,2 18,-2" fill="none" stroke="#b8393f" stroke-width="3"/>`],
    rengoring: ['', `<path d="M712,600 L714,548 C714,540 738,540 738,548 L740,600 Z" fill="#3f7390" ${W}/><path d="M718,548 L718,534 L744,530 L746,540 L732,544 L732,548" fill="#e6e0d4" ${W}/><path d="M720,566 l7,-12 l7,12 Z" fill="#f2d98a" stroke="${INK}" stroke-width="1.4"/><circle cx="727" cy="586" r="5" fill="#f6f1e6" stroke="${INK}" stroke-width="1.2"/>`],
    notter: [`<ellipse cx="780" cy="598" rx="38" ry="6" fill="#fbf6ea" ${W}/><path d="M748,596 A32,32 0 0 1 812,596 Z" fill="url(#st)" ${W}/><circle cx="780" cy="560" r="5" fill="url(#st)" ${W}/>`,
      `<ellipse cx="770" cy="598" rx="38" ry="6" fill="#fbf6ea" ${W}/><path d="M744,594 C750,578 790,576 796,594 Z" fill="#f3e3c6" ${W}/><path d="M756,584 h28" stroke="#e8b0b8" stroke-width="5" stroke-linecap="round"/>
      <path d="M808,600 L812,578 L860,578 L864,600 Z" fill="#8a6446" ${W}/>${[[818, 574], [830, 570], [842, 574], [854, 571], [836, 578]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#c9a36a" stroke="${INK}" stroke-width="1.2"/>`).join('')}<ellipse cx="796" cy="590" rx="5" ry="3.5" fill="#c9a36a" stroke="${INK}" stroke-width="1"/><ellipse cx="786" cy="586" rx="4" ry="3" fill="#c9a36a" stroke="${INK}" stroke-width="1"/>`],
    ring: ['', `<path d="M862,584 C866,576 874,574 880,576" fill="none" stroke="#2a2421" stroke-width="9"/><rect x="858" y="572" width="16" height="14" rx="4" fill="#d7a24c" stroke="${INK}" stroke-width="1.6"/><circle cx="866" cy="579" r="4" fill="#fffaf0"/><circle cx="894" cy="588" r="5.5" fill="none" stroke="#d7a24c" stroke-width="3.4"/><circle cx="897" cy="584" r="2.2" fill="#f0f6ff"/>`],
    harskydd: [`<path d="M898,276 C898,232 982,232 982,276 L982,266 C982,226 898,226 898,266 Z" fill="#ffffff" ${W}/><path d="M896,272 Q940,284 984,272" fill="none" stroke="${INK}" stroke-width="2"/>${[910, 926, 942, 958, 972].map((x) => `<path d="M${x},242 v26" stroke="#e4dfd4" stroke-width="1.4"/>`).join('')}`,
      `<path d="M900,282 C896,240 920,226 944,228 C970,228 988,246 982,284 C976,266 968,258 958,256 C944,262 920,262 906,258 Z" fill="#4a2e1c" ${W}/><path d="M914,250 q10,-8 22,-6 M950,246 q12,0 22,10" fill="none" stroke="#7a5230" stroke-width="2"/>`],
    mobil: [`<path d="M1014,380 C1028,440 1028,520 1010,576" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M1014,380 C1028,440 1028,520 1010,576" fill="none" stroke="#f6f1e6" stroke-width="25" stroke-linecap="round"/><ellipse cx="1002" cy="592" rx="22" ry="12" fill="#e2b793" ${W}/>`,
      `<path d="M1014,380 C1044,370 1056,350 1040,320" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M1014,380 C1044,370 1056,350 1040,320" fill="none" stroke="#f6f1e6" stroke-width="25" stroke-linecap="round"/>
      <ellipse cx="1028" cy="306" rx="18" ry="22" fill="#7fa8d8" ${W}/><rect x="1004" y="276" width="22" height="40" rx="4" fill="#2a2421" ${W}/><rect x="1008" y="282" width="14" height="26" rx="2" fill="#7f9bb0"/>`],
    gryta: ['', `<path d="M1006,600 L1010,530 C1010,518 1094,518 1094,530 L1098,600 Z" fill="#8f887c" ${W}/><ellipse cx="1052" cy="530" rx="44" ry="8" fill="#b5673a" ${W}/><path d="M998,548 h12 M1094,548 h12" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      ${[1030, 1052, 1074].map((x, i) => `<path d="M${x},516 c-10,-12 10,-20 0,-34 c-8,-10 8,-18 2,-28" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round" opacity="${0.85 - i * 0.1}"/>`).join('')}`],
    handfat: [`<rect x="1286" y="352" width="34" height="70" rx="8" fill="#e8e2d6" ${W}/><rect x="1294" y="420" width="18" height="12" rx="3" fill="#cfc6b6" ${W}/><path d="M1298,366 h10" stroke="#7aa8c8" stroke-width="6" stroke-linecap="round"/>`,
      `<rect x="1170" y="462" width="70" height="28" rx="6" fill="#8f887c" ${W}/><ellipse cx="1205" cy="462" rx="35" ry="6" fill="#6a645c" ${W}/><rect x="1236" y="452" width="58" height="36" rx="6" fill="#b5673a" ${W}/><circle cx="1262" cy="450" r="20" fill="#f6f1e6" ${W}/><path d="M1292,466 h24" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M1286,352 l34,0 M1294,422 l18,0" stroke="#bfb6a6" stroke-width="2" stroke-dasharray="4 4"/>`],
    soptunna: [`<path d="M1114,760 L1212,760 L1206,744 L1120,744 Z" fill="#5a5a62" ${W}/>`,
      `<path d="M1118,758 L1150,688 L1226,708 L1210,758 Z" fill="#5a5a62" ${W}/><path d="M1126,760 c10,-20 30,-26 46,-10 c10,-12 26,-10 30,6" fill="#a99a84" ${W}/><path d="M1146,752 l16,-20 l12,18" fill="#c9a36a" ${W}/><path d="M1180,756 c6,-10 14,-8 18,0" fill="#efe9dd" ${W}/>`],
    skadedjur: ['', `${[[536, 948], [548, 954], [558, 946], [528, 958], [564, 956], [550, 942], [580, 962]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.4" fill="#2a2421" transform="rotate(${(x * 7) % 60 - 30} ${x} ${y})"/>`).join('')}<path d="M496,924 l8,6 l-6,6 l8,6" fill="none" stroke="${INK}" stroke-width="2"/><path d="M500,934 q6,4 10,0" fill="#e8dcc4" stroke="none"/>`],
    kakel: ['', `<path d="M722,452 L736,468 L730,480 L748,494 L742,506" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M736,468 L756,462 L762,472" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M744,440 L760,440 L760,452 L748,456 Z" fill="#a99a84" stroke="${INK}" stroke-width="1.6"/>`],
    tinar: ['', `<ellipse cx="1528" cy="602" rx="44" ry="6" fill="#9fb3b4" opacity=".7"/><path d="M1494,600 L1500,560 C1502,552 1554,552 1556,560 L1562,600 Z" fill="#e8eef0" ${W}/><path d="M1504,572 C1514,560 1542,560 1552,572 L1552,592 L1504,592 Z" fill="url(#meat)" opacity=".75" stroke="${INK}" stroke-width="1.4"/>
      ${[[1508, 566], [1524, 560], [1546, 566], [1534, 582]].map(([x, y]) => `<path d="M${x - 4},${y} h8 M${x},${y - 4} v8" stroke="#ffffff" stroke-width="2"/>`).join('')}<path d="M1560,600 q8,4 14,0 M1486,600 q-8,4 -12,-2" fill="none" stroke="#9fb3b4" stroke-width="3"/>`]
  };
  const IDS = D.fel.map((f) => f.id);
  function build(aktiva, opt = {}) {
    const on = new Set(aktiva || []); const vis = (b) => (b ? '' : ' display="none"');
    let ratt = '', fel = '';
    IDS.forEach((id) => { const [r, f] = F[id]; if (r) ratt += `<g id="ratt-${id}"${vis(!on.has(id))}>${r}</g>`; fel += `<g id="fel-${id}"${vis(on.has(id))}>${f}</g>`; });
    const lock = Object.keys(LOCK).map((id) => `<g id="lock-${id}">${LOCK[id]}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"${opt.attrs || ''}>${DEFS}<g id="grund">${room}${wall}${fridge}${counter}${sink}${stove}${floorThings}${chef}</g>${lock}${ratt}${fel}</svg>`;
  }
  /** Slumpar en omgång: 8–10 fel, minst två kritiska. seed ger samma omgång varje gång. */
  function omgang(seed) {
    let s = (seed * 9301 + 49297) % 233280; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const O = D.omgang, n = O.min + Math.floor(rnd() * (O.max - O.min + 1));
    const krit = D.fel.filter((f) => f.allvar === 'kritisk').map((f) => f.id).sort(() => rnd() - 0.5).slice(0, O.minKritiska);
    const rest = D.fel.map((f) => f.id).filter((id) => !krit.includes(id)).sort(() => rnd() - 0.5);
    return [...krit, ...rest.slice(0, n - krit.length)];
  }
  window.InspektionRita = { build, omgang, IDS, LOCK_IDS: Object.keys(LOCK) };
})();
