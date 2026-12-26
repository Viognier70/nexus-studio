/* D21 – Övningsrummet (del 1) och spelformerna (del 2). render(state) ger skärmens HTML.
   Ytan för D21 börjar under spelets övre panel och till höger om sidomenyn (på telefon: ovanför spelets meny). */
(function () {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const FMT = { d1200: [1200, 650], d1280: [1280, 720], phone: [390, 844] };
  const CHROME = { top: 175, side: 90, ptop: 52, bottom: 60 }; // px. Dator: Anders mått i 1200 × 650 (cirka). Telefon: FLAGGAD. Code skickar exakta mått.
  const AREA = [1110, 475]; // ytan för D21 i 1200 × 650
  const PART1 = ['s-ov', 's-prov', 's-runda', 's-last', 'g-ov', 'g-prov', 'g-runda', 'g-last'];
  const PART2 = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10'];
  const BOARD_IS_ROUND = { F1: 1, F2: 1, F3: 1, F5: 1 };

  const ICON = {
    F1: '<circle cx="5" cy="7" r="2.6"/><circle cx="19" cy="17" r="2.6"/><path d="M7.4 7.8 L16.6 16.2" stroke-width="2"/><circle cx="5" cy="17" r="2.6" opacity=".45"/><circle cx="19" cy="7" r="2.6" opacity=".45"/>',
    F2: '<path d="M3 11 h8 v9 h-8z M13 11 h8 v9 h-8z" fill="none" stroke-width="2"/><rect x="5" y="3" width="5" height="5" rx="1"/><rect x="14" y="5" width="5" height="4" rx="1" opacity=".5"/>',
    F3: '<path d="M9 6 h12 M9 12 h12 M9 18 h12" stroke-width="2.4" stroke-linecap="round"/><circle cx="4.5" cy="6" r="2"/><circle cx="4.5" cy="12" r="2"/><circle cx="4.5" cy="18" r="2"/>',
    F4: '<path d="M12 2.5 a6.5 6.5 0 0 1 6.5 6.5 c0 5-6.5 12.5-6.5 12.5 S5.5 14 5.5 9 A6.5 6.5 0 0 1 12 2.5z" fill="none" stroke-width="2"/><circle cx="12" cy="9" r="2.4"/>',
    F5: '<path d="M7 3 v7 a2 2 0 0 0 4 0 V3 M9 10 v11" fill="none" stroke-width="2" stroke-linecap="round"/><path d="M16 3 c3 2 3 8 0 10 v8" fill="none" stroke-width="2" stroke-linecap="round"/>',
    F6: '<path d="M7 3 h10 c0 6-2 9-5 9 s-5-3-5-9z M12 12 v7 M8 21 h8" fill="none" stroke-width="2" stroke-linecap="round"/><path d="M7.6 7 h8.8 c-.5 3-2 4.6-4.4 4.6 S8.1 10 7.6 7z"/>',
    F7: '<rect x="5" y="2.5" width="14" height="19" rx="2" fill="none" stroke-width="2"/><rect x="8" y="5.5" width="8" height="3.5" rx=".6"/><circle cx="9" cy="13" r="1.2"/><circle cx="15" cy="13" r="1.2"/><circle cx="9" cy="17.5" r="1.2"/><circle cx="15" cy="17.5" r="1.2"/>',
    F8: '<circle cx="10" cy="10" r="6.5" fill="none" stroke-width="2.2"/><path d="M15 15 L21 21" stroke-width="2.6" stroke-linecap="round"/><path d="M10 6.5 v4.5" stroke-width="2.2" stroke-linecap="round"/><circle cx="10" cy="13.4" r="1.2"/>',
    F9: '<rect x="3" y="4" width="8" height="10" rx="1.5" fill="none" stroke-width="2"/><rect x="13" y="4" width="8" height="10" rx="1.5" fill="none" stroke-width="2"/><path d="M5 17 h14 M5 20.5 h9" stroke-width="2" stroke-linecap="round"/>',
    F10: '<path d="M12 3 v17 M5 20 h14 M4 7 h16" fill="none" stroke-width="2" stroke-linecap="round"/><path d="M4 7 l-2.5 6 h5z M20 7 l-2.5 6 h5z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10.5" rx="2"/><path d="M8 10.5 V7.5 a4 4 0 0 1 8 0 v3" fill="none" stroke-width="2.2"/>',
    globe: '<circle cx="12" cy="12" r="9" fill="none" stroke-width="2"/><path d="M3 12 h18 M12 3 c3.5 3 3.5 15 0 18 M12 3 c-3.5 3-3.5 15 0 18" fill="none" stroke-width="1.6"/>',
    test: '<path d="M6 3 h9 l4 4 v14 H6z" fill="none" stroke-width="2"/><path d="M9 12 l2 2 4-4.5" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const icon = (k, col) => `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="${col}" stroke="${col}">${ICON[k]}</svg>`;

  function css(port) {
    const u = (n) => `calc(${n} * var(--u))`, TOP = port ? CHROME.ptop + 'px' : CHROME.top + 'px', SIDE = CHROME.side + 'px', BOT = CHROME.bottom + 'px';
    return `<style>
.d21{position:absolute;inset:0;font-family:Figtree,system-ui,sans-serif;color:#2a1c13;background:#f5ead5;overflow:hidden}
.d21 *{box-sizing:border-box}
.d21 .top{position:absolute;left:0;right:0;top:0;height:${TOP};background:repeating-linear-gradient(135deg,#3a2a1f 0 ${u(10)},#33251b ${u(10)} ${u(20)});display:flex;align-items:${port ? 'center' : 'flex-start'};padding-top:${port ? 0 : '16px'} !important;justify-content:space-between;padding:0 ${u(18)};color:rgba(244,230,204,.55);font-size:${u(11)};font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.d21 .top b{color:rgba(215,162,76,.9);font-weight:800}
.d21 .side{position:absolute;left:0;top:${TOP};bottom:0;width:${SIDE};background:repeating-linear-gradient(135deg,#3a2a1f 0 ${u(10)},#33251b ${u(10)} ${u(20)});display:flex;flex-direction:column;align-items:center;gap:${u(16)};padding-top:${u(20)}}
.d21 .bot{position:absolute;left:0;right:0;bottom:0;height:${BOT};background:repeating-linear-gradient(135deg,#3a2a1f 0 ${u(10)},#33251b ${u(10)} ${u(20)});display:flex;align-items:center;justify-content:space-around;padding:0 ${u(20)}}
.d21 .ph{width:${u(26)};height:${u(26)};border-radius:50%;border:${u(2)} solid rgba(244,230,204,.28)}
.d21 .sidelab{writing-mode:vertical-rl;transform:rotate(180deg);color:rgba(244,230,204,.45);font-size:${u(10)};font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin-top:auto;margin-bottom:${u(18)}}
.d21 .area{position:absolute;left:${port ? 0 : SIDE};right:0;top:${TOP};bottom:${port ? BOT : 0};padding:${port ? u(12) : `${u(11)} ${u(16)} ${u(12)}`};display:flex;flex-direction:column;gap:${u(port ? 10 : 8)};min-height:0}
.d21 .hd{flex:0 0 auto;display:flex;${port ? 'flex-direction:column;gap:' + u(4) : 'align-items:flex-end;justify-content:space-between;gap:' + u(24)}}
.d21 .kick{font-size:${u(port ? 10.5 : 10.5)};font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#a8772a}
.d21 .h1{font-family:'Young Serif',Georgia,serif;font-size:${u(port ? 22 : 22)};line-height:1.08;margin-top:${u(3)}}
.d21 .lead{font-size:${u(port ? 12.5 : 12.5)};line-height:1.4;color:#5a4535;max-width:${u(520)};${port ? '' : 'text-align:right'}}
.d21 .rulechip{display:inline-block;margin-top:${u(4)};padding:${u(3)} ${u(10)};border-radius:${u(20)};background:#ecdcbf;color:#5a4535;font-size:${u(port ? 11 : 11.5)};font-weight:600}
.d21 .cap{display:block;font-size:${u(port ? 10 : 11)};font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#8a7663}
.d21 .btn{display:inline-flex;align-items:center;justify-content:center;min-height:${u(port ? 38 : 40)};padding:0 ${u(16)};border-radius:${u(12)};font-weight:800;font-size:${u(port ? 13 : 14)};background:#fffaf0;color:#2a1c13;border:${u(2)} solid #d9c7a6;cursor:pointer;white-space:nowrap}
.d21 .btn.pri{background:#d7a24c;border-color:#b8862f;color:#2a1c13}
.d21 .btn.dim{opacity:.45}
.d21 .btns{display:flex;gap:${u(8)};flex-wrap:wrap}
/* översikten */
.d21 .ovw{flex:1 1 auto;min-height:0;display:flex;gap:${u(port ? 8 : 14)};${port ? 'flex-direction:column' : ''}}
.d21 .grid{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(${port ? 2 : 5},minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:${u(port ? 7 : 8)}}
.d21 .card{position:relative;min-height:0;display:flex;flex-direction:column;gap:${u(port ? 3 : 4)};padding:${port ? `${u(8)} ${u(10)}` : `${u(9)} ${u(11)}`};border-radius:${u(12)};background:#fffaf0;border:${u(2)} solid #e7d9c0;box-shadow:0 ${u(2)} 0 rgba(90,69,53,.08);cursor:pointer}
.d21 .ctop{display:flex;align-items:center;gap:${u(7)};font-size:${u(port ? 10.5 : 12)};font-weight:700;color:#8a7663}
.d21 .ico{flex:0 0 auto;width:${u(port ? 20 : 24)};height:${u(port ? 20 : 24)};padding:${u(4)};border-radius:${u(7)};background:#2c1e15}
.d21 .icos{display:flex;gap:${u(3)}}
.d21 .ctitle{font-family:'Young Serif',Georgia,serif;font-size:${u(port ? 13 : 15)};line-height:1.12}
.d21 .cres{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;gap:${u(4)}}
.d21 .cres > div:first-child{display:flex;flex-direction:column;min-width:0}
.d21 .cres b{white-space:nowrap;font-size:${u(port ? 16 : 19)};font-weight:800;line-height:1.1}
.d21 .cres span{font-size:${u(port ? 9.5 : 10.5)};color:#8a7663;line-height:1.25}
.d21 .chip{flex:0 0 auto;align-self:flex-start;display:inline-flex;align-items:center;gap:${u(4)};padding:${u(2)} ${u(8)};border-radius:${u(20)};font-size:${u(port ? 10 : 11)};font-weight:800}
.d21 .cres .chip{align-self:flex-end}
.d21 .chip::before{content:'';width:${u(7)};height:${u(7)};border-radius:50%;background:currentColor}
.d21 .st-ny .chip{background:#efe6d6;color:#7d6a57}.d21 .st-svag .chip{background:#f4dcd3;color:#8a2f1f}.d21 .st-svag{border-color:#e8c1b5}.d21 .st-ovad .chip{background:#f3e2cf;color:#9a5c22}.d21 .st-saker .chip{background:#e3ead8;color:#3f5a37}.d21 .st-last .chip{background:#e6ded2;color:#6b5d50}
.d21 .st-saker{border-color:#c8d6b9}.d21 .st-ovad{border-color:#ecd2b4}
.d21 .card.st-last{background:repeating-linear-gradient(135deg,#efe7da 0 ${u(8)},#ebe2d3 ${u(8)} ${u(16)});border:${u(2)} dashed #b9a98f;box-shadow:none;cursor:default}
.d21 .card.st-last .ctitle{color:#8d8070}.d21 .card.st-last .ico{background:#a89a87}
.d21 .req{margin-top:auto;font-size:${u(port ? 10.5 : 11.5)};font-weight:700;color:#6b5d50;line-height:1.3;display:flex;gap:${u(6)};align-items:flex-start}
.d21 .req i{flex:0 0 auto;width:${u(port ? 13 : 15)};height:${u(port ? 13 : 15)};margin-top:${u(1)}}
.d21 .gnote{font-size:${u(port ? 9.5 : 10.5)};font-weight:800;color:#1f5aa8;display:flex;align-items:center;gap:${u(4)}}
.d21 .gnote i{width:${u(13)};height:${u(13)}}
.d21 .pmini{flex:0 0 ${port ? 'auto' : u(220)};display:flex;${port ? 'flex-direction:row;align-items:center;gap:' + u(10) : 'flex-direction:column;gap:' + u(9)};padding:${port ? u(10) : u(13)};border-radius:${u(16)};background:#2c1e15;color:#f4e6cc}
.d21 .pmini .cap{color:#d7a24c}
.d21 .pmini .pt{font-family:'Young Serif',Georgia,serif;font-size:${u(port ? 16 : 19)};line-height:1.1}
.d21 .pmini p{margin:0;font-size:${u(port ? 11 : 12)};line-height:1.4;color:#e2cfae}
.d21 .pmini ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:${u(5)}}
.d21 .pmini li{display:flex;gap:${u(7)};align-items:center;font-size:${u(12)};line-height:1.2;font-weight:700}
.d21 .tick{flex:0 0 auto;width:${u(16)};height:${u(16)};border-radius:50%;border:${u(2)} solid #d7a24c;display:inline-flex;align-items:center;justify-content:center}
.d21 .tick.on{background:#d7a24c}
.d21 .tick.on::after{content:'';width:${u(6)};height:${u(3.5)};border-left:${u(2)} solid #2c1e15;border-bottom:${u(2)} solid #2c1e15;transform:rotate(-45deg) translate(${u(1)},${u(-1)})}
.d21 .pchip{align-self:flex-start;padding:${u(3)} ${u(10)};border-radius:${u(20)};font-size:${u(12)};font-weight:800}
.d21 .pchip.oppet{background:#e3ead8;color:#3f5a37}.d21 .pchip.last{background:#f4dcd3;color:#8a2f1f}.d21 .pchip.klarat{background:#d7a24c;color:#2c1e15}
/* provkortet */
.d21 .pgrid{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:${port ? '1fr' : 'repeat(3,minmax(0,1fr))'};grid-auto-rows:${port ? 'auto' : 'minmax(0,1fr)'};gap:${u(port ? 8 : 14)}}
.d21 .pcard{min-height:0;display:flex;flex-direction:column;gap:${u(port ? 6 : 7)};padding:${port ? u(11) : u(14)};border-radius:${u(16)};background:#fffaf0;border:${u(2)} solid #e7d9c0}
.d21 .pcard.dark{background:#2c1e15;color:#f4e6cc;border-color:#2c1e15}
.d21 .pcard .pt{font-family:'Young Serif',Georgia,serif;font-size:${u(port ? 17 : 18)};line-height:1.12}
.d21 .pcard p{margin:0;font-size:${u(port ? 12 : 12.5)};line-height:1.42;color:#5a4535}
.d21 .pcard.dark p{color:#e2cfae}
.d21 .pcard ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:${u(port ? 4 : 7)}}
.d21 .pcard li{display:flex;gap:${u(8)};align-items:center;font-size:${u(port ? 12.5 : 13)};font-weight:700}
.d21 .pcard li em{margin-left:auto;font-style:normal;font-size:${u(12)};font-weight:800;color:#8a7663}
.d21 .pcard li .tick{border-color:#8a7663}.d21 .pcard li .tick.on{background:#4f6b45;border-color:#4f6b45}
.d21 .pcard li .tick.on::after{border-color:#fff}
.d21 .medal{display:flex;align-items:center;gap:${u(12)}}
.d21 .medal svg{width:${u(port ? 38 : 54)};height:${u(port ? 38 : 54)};flex:0 0 auto}
.d21 .medal b{display:block;font-size:${u(port ? 16 : 20)}}
.d21 .medal span{font-size:${u(12)};color:#cdb898}
.d21 .quote{border-left:${u(3)} solid #d7a24c;padding-left:${u(10)}}
.d21 .score{font-size:${u(port ? 22 : 34)};font-weight:800;line-height:1}
/* efter en runda */
.d21 .rw{flex:1 1 auto;min-height:0;display:flex;gap:${u(port ? 8 : 14)};${port ? 'flex-direction:column' : ''}}
.d21 .rleft{flex:0 0 ${port ? 'auto' : u(220)};display:flex;${port ? 'flex-direction:row;align-items:center;gap:' + u(12) : 'flex-direction:column;gap:' + u(10)};padding:${port ? u(11) : u(14)};border-radius:${u(16)};background:#2c1e15;color:#f4e6cc}
.d21 .rleft .cap{color:#d7a24c}
.d21 .big{font-family:'Young Serif',Georgia,serif;font-size:${u(port ? 34 : 44)};line-height:1}
.d21 .dots{display:flex;gap:${u(5)}}
.d21 .dot{width:${u(port ? 13 : 16)};height:${u(port ? 13 : 16)};border-radius:50%;background:rgba(244,230,204,.18)}
.d21 .dot.ok{background:#8fb07f}.d21 .dot.bad{background:#d0705a}
.d21 .rright{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:${u(port ? 6 : 8)}}
.d21 .rows{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:${u(port ? 4 : 6)}}
.d21 .row{flex:1 1 0;min-height:0;display:grid;grid-template-columns:${port ? `${u(22)} 1fr` : `${u(24)} ${u(150)} 1fr`};gap:${u(port ? 2 : 3)} ${u(10)};align-items:center;padding:${port ? `${u(5)} ${u(9)}` : `${u(3)} ${u(10)}`};border-radius:${u(12)};background:#fffaf0;border:${u(2)} solid #e7d9c0}
.d21 .row.bad{background:#fbeee8;border-color:#e3b3a5}
.d21 .row .rk{width:${u(port ? 20 : 24)};height:${u(port ? 20 : 24)};${port ? 'grid-row:span 2' : ''}}
.d21 .row .rq{font-weight:800;font-size:${u(port ? 13 : 13.5)};line-height:1.2}
.d21 .row .rq small{display:block;font-weight:600;font-size:${u(port ? 11 : 12)};color:#8a7663}
.d21 .row .rwhy{font-size:${u(port ? 11.5 : 12)};line-height:1.35;color:#5a4535}
.d21 .row .rwhy b{color:#2a1c13}
.d21 .pline{flex:0 0 auto;display:flex;gap:${u(10)};align-items:flex-start;padding:${port ? u(8) : `${u(7)} ${u(12)}`};border-radius:${u(12)};background:#ecdcbf;font-size:${u(port ? 11.5 : 12)};line-height:1.4}
.d21 .pline .cap{flex:0 0 auto;color:#8a5f1f;margin-top:${u(1)}}
/* låst prov */
.d21 .lw{flex:1 1 auto;min-height:0;display:flex;align-items:stretch;justify-content:center}
.d21 .lpanel{width:100%;max-width:${u(760)};display:flex;flex-direction:column;gap:${u(port ? 9 : 8)};padding:${port ? u(14) : `${u(13)} ${u(22)}`};border-radius:${u(20)};background:#fffaf0;border:${u(2)} solid #e7d9c0}
.d21 .lhead{display:flex;gap:${u(14)};align-items:center}
.d21 .lhead .li{flex:0 0 auto;width:${u(port ? 40 : 40)};height:${u(port ? 40 : 40)};padding:${u(8)};border-radius:50%;background:#f3e2cf}
.d21 .lhead .pt{font-family:'Young Serif',Georgia,serif;font-size:${u(port ? 20 : 21)};line-height:1.1}
.d21 .lpanel p{margin:0;font-size:${u(port ? 12.5 : 13)};line-height:1.45;color:#5a4535}
.d21 .prog{display:flex;align-items:center;gap:${u(10)};font-size:${u(13)};font-weight:800;color:#5a4535}
.d21 .bar{flex:1 1 auto;height:${u(8)};border-radius:${u(8)};background:#efe4d1;overflow:hidden}
.d21 .bar i{display:block;height:100%;background:#4f6b45;border-radius:${u(8)}}
.d21 .lrows{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:${u(port ? 6 : 8)}}
.d21 .lrow{flex:1 1 0;min-height:0;max-height:${u(78)};display:flex;align-items:center;gap:${u(12)};padding:${port ? `${u(6)} ${u(10)}` : `${u(8)} ${u(14)}`};border-radius:${u(14)};background:#f8f0df;border:${u(2)} solid #ecdcbf}
.d21 .lrow.done{background:#eef2e7;border-color:#c8d6b9}
.d21 .lrow .ico{width:${u(port ? 28 : 34)};height:${u(port ? 28 : 34)}}
.d21 .lrow .ln{flex:1 1 auto;min-width:0}
.d21 .lrow .ln b{display:block;font-family:'Young Serif',Georgia,serif;font-weight:400;font-size:${u(port ? 14.5 : 17)}}
.d21 .lrow .ln span{font-size:${u(port ? 11 : 12.5)};color:#8a7663;font-weight:600}
.d21 .lrow .ok{font-weight:800;color:#3f5a37;font-size:${u(13)};display:flex;align-items:center;gap:${u(6)}}
/* spelformerna */
.d21 .gw{flex:1 1 auto;min-height:0;display:flex;gap:${u(port ? 8 : 14)};${port ? 'flex-direction:column' : ''}}
.d21 .board{flex:1 1 auto;min-height:0;min-width:0;display:flex;align-items:stretch;justify-content:center;padding:${u(port ? 8 : 10)};border-radius:${u(16)};background:#fffaf0;border:${u(2)} solid #e7d9c0}
.d21 .board > svg{max-height:100%}
.d21 .gpanel{flex:0 0 ${port ? 'auto' : u(260)};display:flex;flex-direction:column;gap:${u(port ? 6 : 7)};padding:${port ? u(10) : u(13)};border-radius:${u(16)};background:#2c1e15;color:#f4e6cc}
.d21 .gpanel .cap{color:#d7a24c}
.d21 .gpanel p{margin:0;font-size:${u(port ? 12.5 : 13)};line-height:1.42}
.d21 .gpanel .rule{font-size:${u(port ? 11.5 : 13)};color:#e2cfae;padding:${u(8)} ${u(10)};border-radius:${u(10)};background:rgba(244,230,204,.08)}
.d21 .verdict{display:flex;align-items:center;gap:${u(8)};font-family:'Young Serif',Georgia,serif;font-size:${u(port ? 19 : 20)}}
.d21 .verdict.neu{color:#f0cd82}
.d21 .verdict i{width:${u(port ? 24 : 30)};height:${u(port ? 24 : 30)};flex:0 0 auto}
.d21 .verdict.ok{color:#a9c899}.d21 .verdict.bad{color:#f0a28e}
.d21 .gpanel .btns{margin-top:auto}
.d21 .gpanel .btn{background:transparent;color:#f4e6cc;border-color:rgba(244,230,204,.35)}
.d21 .gpanel .btn.pri{background:#d7a24c;color:#2a1c13;border-color:#d7a24c}
.d21 .gstat{display:flex;flex-direction:column;align-items:${port ? 'flex-start' : 'flex-end'};gap:${u(5)}}
.d21 .gstat .dots .dot{background:#e4d6bd}.d21 .gstat .dots .dot.done{background:#8a7663}.d21 .gstat .dots .dot.ok{background:#4f6b45}.d21 .gstat .dots .dot.bad{background:#a33b28}.d21 .gstat .dots .dot.now{background:#fffaf0;box-shadow:inset 0 0 0 ${u(3)} #d7a24c}
.d21 .gstat span{font-size:${u(12.5)};font-weight:800;color:#5a4535}
/* bräden som är HTML */
.d21 .b5{width:100%;display:flex;gap:${u(10)};${port ? 'flex-direction:column' : ''};min-height:0}
.d21 .b5c{flex:1 1 auto;min-height:0;min-width:0;display:flex}
.d21 .b5t{flex:0 0 ${port ? u(118) : u(150)};display:flex;flex-direction:column;gap:${u(4)};padding:${u(8)};border-radius:${u(12)};background:#efe4d1;min-height:0}
.d21 .b5ti{flex:1 1 auto;min-height:0;display:flex}
.d21 .b6{width:100%;display:flex;gap:${u(port ? 8 : 16)};min-height:0}
.d21 .b6g{flex:0 0 ${port ? '28%' : '26%'};display:flex;min-height:0;background:#f3ead9;border-radius:${u(12)}}
.d21 .b6r{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:${u(port ? 6 : 9)}}
.d21 .clues{display:flex;flex-direction:column;gap:${u(port ? 4 : 7)}}
.d21 .clue{padding:${port ? `${u(5)} ${u(9)}` : `${u(8)} ${u(12)}`};border-radius:${u(10)};border:${u(2)} solid #e2d4bb;background:#fffaf0}
.d21 .clue b{display:block;font-size:${u(port ? 12.5 : 15)}}
.d21 .clue.off{border-style:dashed;background:#f3ead9;color:#8a7663}
.d21 .pts{display:flex;align-items:center;gap:${u(8)};font-size:${u(port ? 11 : 12)};font-weight:700;color:#5a4535;line-height:1.3}
.d21 .meter{flex:0 0 auto;display:flex;gap:${u(3)}}.d21 .meter i{width:${u(18)};height:${u(8)};border-radius:${u(4)};background:#e4d6bd}.d21 .meter i.on{background:#8a7663}
.d21 .opts{display:grid;grid-template-columns:1fr 1fr;gap:${u(port ? 5 : 8)};margin-top:auto}
.d21 .opt,.d21 .key{display:flex;align-items:center;justify-content:center;min-height:${u(port ? 34 : 42)};border-radius:${u(10)};border:${u(2)} solid #d9c7a6;background:#fffaf0;font-weight:800;font-size:${u(port ? 12.5 : 14.5)};text-align:center;padding:0 ${u(6)}}
.d21 .opt.dim{opacity:.45}.d21 .opt.ok{background:#e3ead8;border-color:#4f6b45;color:#3f5a37}.d21 .opt.bad{background:#f4dcd3;border-color:#a33b28;color:#8a2f1f}.d21 .opt.okline{border-color:#4f6b45;border-style:dashed}
.d21 .b7{width:100%;align-self:center;display:flex;gap:${u(port ? 8 : 16)};min-height:0}
.d21 .b7l{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:${u(port ? 5 : 8)}}
.d21 .fact{padding:${port ? `${u(6)} ${u(9)}` : `${u(9)} ${u(12)}`};border-radius:${u(10)};background:#f3ead9}
.d21 .fact b{display:block;font-size:${u(port ? 12.5 : 15)};line-height:1.3}
.d21 .work{padding:${u(8)} ${u(12)};border-radius:${u(10)};border:${u(2)} dashed #b9a98f;font-size:${u(port ? 11.5 : 13.5)};line-height:1.4;font-weight:600}
.d21 .b7r{flex:0 0 ${port ? '44%' : u(210)};display:flex;flex-direction:column;gap:${u(port ? 5 : 8)}}
.d21 .disp{display:flex;align-items:baseline;justify-content:flex-end;gap:${u(6)};padding:${u(6)} ${u(12)};border-radius:${u(10)};background:#2c1e15;color:#f4e6cc;font-size:${u(port ? 22 : 30)};font-weight:800}
.d21 .disp em{font-style:normal;font-size:${u(14)};color:#d7a24c}
.d21 .disp.ok{background:#3f5a37}.d21 .disp.bad{background:#8a2f1f}
.d21 .keys{display:grid;grid-template-columns:repeat(3,1fr);gap:${u(port ? 4 : 6)}}
.d21 .key{min-height:${u(port ? 28 : 36)}}
.d21 .b8{width:100%;display:flex;flex-direction:column;gap:${u(6)};min-height:0}
.d21 .b8c{flex:1 1 auto;min-height:0;display:flex}
.d21 .b8n{display:flex;align-items:baseline;gap:${u(10)}}.d21 .b8n b{font-size:${u(port ? 14 : 16)}}
.d21 .b9{width:100%;display:flex;gap:${u(port ? 8 : 16)};min-height:0;${port ? 'flex-direction:column' : ''}}
.d21 .b9s{flex:1 1 auto;display:flex;flex-direction:column;gap:${u(port ? 5 : 8)};min-height:0}
.d21 .slot{flex:1 1 0;min-height:0;display:flex;align-items:stretch;gap:${u(8)}}
.d21 .slot i{flex:0 0 auto;width:${u(port ? 24 : 30)};display:flex;align-items:center;justify-content:center;border-radius:50%;background:#2c1e15;color:#d7a24c;font-style:normal;font-weight:800;align-self:center;height:${u(port ? 24 : 30)}}
.d21 .tk{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;padding:${port ? `${u(4)} ${u(9)}` : `${u(6)} ${u(12)}`};border-radius:${u(10)};background:#fffaf0;border:${u(2)} solid #e2d4bb;border-left-width:${u(6)};border-left-color:#d7a24c;min-height:0}
.d21 .tk b{font-size:${u(port ? 12.5 : 14.5)}}.d21 .tk span{font-size:${u(port ? 11 : 12.5)};color:#8a7663;font-weight:600}
.d21 .tk.empty{border:${u(2)} dashed #cdbb9c;background:transparent}
.d21 .tk.ok{background:#e3ead8;border-color:#4f6b45}.d21 .tk.bad{background:#f4dcd3;border-color:#a33b28}.d21 .tk.sel{background:#f3dfae;border-color:#b8862f}
.d21 .b9p{flex:0 0 ${port ? 'auto' : '40%'};display:flex;flex-direction:column;gap:${u(port ? 4 : 7)};padding:${u(8)};border-radius:${u(12)};background:#efe4d1}
.d21 .b9p .tk{flex:0 0 auto;min-height:${u(port ? 36 : 50)}}
.d21 .b10{width:100%;display:flex;flex-direction:column;gap:${u(port ? 6 : 10)};min-height:0}
.d21 .b10g{display:flex;align-items:center;gap:${u(12)}}
.d21 .av{flex:0 0 auto;width:${u(port ? 40 : 52)};height:${u(port ? 40 : 52)}}
.d21 .bubble{position:relative;padding:${u(9)} ${u(14)};border-radius:${u(14)};background:#2c1e15;color:#f4e6cc;font-family:'Young Serif',Georgia,serif;font-size:${u(port ? 14 : 18)}}
.d21 .b10f{display:grid;grid-template-columns:1fr 1fr;gap:${u(8)}}
.d21 .dopts{display:flex;flex-direction:column;gap:${u(port ? 5 : 8)};flex:1 1 auto;min-height:0}
.d21 .dopt{flex:1 1 0;min-height:0;max-height:${u(64)};display:flex;align-items:center;gap:${u(10)};padding:${u(6)} ${u(12)};border-radius:${u(12)};border:${u(2)} solid #d9c7a6;background:#fffaf0;font-weight:700;font-size:${u(port ? 12.5 : 14.5)};line-height:1.3}
.d21 .dopt i{flex:0 0 auto;width:${u(26)};height:${u(26)};border-radius:50%;display:flex;align-items:center;justify-content:center;background:#efe4d1;font-style:normal;font-weight:800}
.d21 .dopt.sel{background:#f3dfae;border-color:#b8862f}.d21 .dopt.ok{background:#e3ead8;border-color:#4f6b45}.d21 .dopt.bad{background:#f4dcd3;border-color:#a33b28}
</style>`;
  }

  function render(st) {
    const lang = st.lang === 'en' ? 1 : 0, L = (x) => Array.isArray(x) ? x[lang] : x, S = window.D21_STR, port = st.fmt === 'phone';
    const [w, h] = FMT[st.fmt];
    const k = port ? 1 : Math.min((w - CHROME.side) / AREA[0], (h - CHROME.top) / AREA[1]);
    const fill = (t, o) => L(t).replace(/\{(\w+)\}/g, (_, x) => o[x]);
    const scr = st.screen, isForm = scr[0] === 'F', isGlobe = scr[0] === 'G';
    const label = isGlobe ? L(S.scr[scr]) : isForm ? `${scr} · ${L(S.form[scr])} · ${L(S.ui.modes[st.mode])}` : L(S.scr[scr]);
    let chrome = port ? `<div class="top" style="flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;font-size:9.5px"><span>${esc(L(S.ui.topPanel))} · ${esc(L(S.ui.outside))}</span><b>D21 · ${esc(label)}</b></div>` : `<div class="top"><span>${esc(L(S.ui.topPanel))} · ${esc(L(S.ui.outside))}</span><b>D21 · ${esc(label)}</b></div>`;
    chrome += port ? `<div class="bot"><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span></div>`
      : `<div class="side"><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="sidelab">${esc(L(S.ui.sideMenu))}</span></div>`;
    let body = '';
    const tick = (on) => `<span class="tick ${on ? 'on' : ''}"></span>`;
    const hd = (kick, title, right) => `<div class="hd"><div><div class="kick">${esc(kick)}</div><div class="h1">${esc(title)}</div></div><div class="${port ? '' : 'hdr'}" style="${port ? '' : 'text-align:right'}">${right || ''}</div></div>`;

    if (isGlobe) {
      body = window.D21G.render(scr, L, port, (n) => `calc(${n} * var(--u))`);
    } else if (!isForm) {
      const pk = scr[0] === 's' ? 'stensota' : 'teatern', P = S.pav[pk], view = scr.slice(2);
      const sub = (id) => P.subs.find((x) => x.id === id);
      const kick = `${L(P.name)} · ${L(P.role)} · ${L(S.common.practiceRoom)}`;
      if (view === 'ov') {
        const cards = P.subs.map((x) => {
          const codes = x.forms.join(' · ');
          const ics = `<span class="icos">${x.forms.map((f) => `<span class="ico">${icon(x.st === 'last' ? 'lock' : f, x.st === 'last' ? '#f5ead5' : '#d7a24c')}</span>`).join('')}</span>`;
          if (x.st === 'last') return `<div class="card st-last"><div class="ctop">${ics}<span>${esc(codes)}</span></div><div class="ctitle">${esc(L(x.name))}</div><div class="chip">${esc(L(S.status.last))}</div><div class="req"><i>${icon('lock', '#6b5d50')}</i><span>${esc(L(x.req))}</span></div></div>`;
          const res = x.res[1] ? `${x.res[0]} ${L(S.common.of)} ${x.res[1]}` : '–';
          const rl = x.weak ? S.common.resultsWeak : x.res[1] === 5 ? S.common.results1 : S.common.results;
          const resLab = x.res[1] ? (x.level && !port ? `${L(x.level)} · ${L(rl)}` : L(rl)) : L(S.common.noResult);
          const gnote = x.globe && !port ? `<div class="gnote"><i>${icon('globe', '#1f5aa8')}</i>${esc(L(S.common.globe))}</div>` : '';
          const chip = `<div class="chip"${port ? ' style="margin-left:auto"' : ''}>${esc(L(S.status[x.st]))}</div>`;
          return `<div class="card st-${x.st}"><div class="ctop">${ics}${port ? '' : `<span>${esc(codes)}</span>`}${port ? chip : ''}</div><div class="ctitle">${esc(L(x.name))}</div>${gnote}${port ? '' : chip}<div class="cres"><div><b>${esc(res)}</b><span>${esc(resLab)}</span></div></div></div>`;
        }).join('');
        const T = P.test;
        let pm = `<span class="cap">${esc(L(S.ov.testCard))}</span>`;
        if (T.state === 'last') {
          const left = T.todo.filter((t) => !t.done).length;
          pm += port ? `<div style="flex:1 1 auto"><div class="pt">${esc(L(S.common.test))}</div><p>${esc(fill(S.last.progress, { a: T.todo.length - left, b: T.todo.length }))}</p></div><span class="pchip last">${esc(L(S.ov.states.last))}</span>`
            : `<div class="pt">${esc(L(S.common.test))}</div><span class="pchip last">${esc(L(S.ov.states.last))}</span><p>${esc(fill(S.prov.locked, { n: T.score }))}</p><ul>${T.todo.map((t) => `<li>${tick(t.done)}${esc(L(sub(t.id).name))}</li>`).join('')}</ul><div style="margin-top:auto"><span class="btn pri" style="width:100%">${esc(L(S.common.practise))}: ${esc(L(sub(T.todo.find((t) => !t.done).id).name))}</span></div>`;
        } else {
          pm += port ? `<div style="flex:1 1 auto"><div class="pt">${esc(L(S.common.test))}</div><p>${esc(L(S.prov.open))}</p></div><span class="btn pri">${esc(L(S.common.start))}</span>`
            : `<div class="pt">${esc(L(S.common.test))}</div><span class="pchip oppet">${esc(L(S.ov.states.oppet))}</span><p>${esc(L(S.prov.open))}</p><p>${esc(L(S.prov.once))}</p><div style="margin-top:auto"><span class="btn pri" style="width:100%">${esc(L(S.common.start))}</span></div>`;
        }
        if (port) pm = pm.replace('<span class="cap">', '<span class="cap" style="display:none">');
        body = hd(kick, L(P.name), `<div class="lead">${esc(L(P.lead))}</div><span class="rulechip">${esc(L(S.common.rule))}</span>`)
          + `<div class="ovw">${port ? `<div class="pmini">${pm}</div>` : ''}<div class="grid" style="${port ? 'grid-template-rows:repeat(5,minmax(0,1fr))' : 'grid-template-rows:repeat(2,minmax(0,1fr))'}">${cards}</div>${port ? '' : `<div class="pmini">${pm}</div>`}</div>`;
      } else if (view === 'prov') {
        const T = P.test;
        const medal = `<svg viewBox="0 0 54 54"><path d="M17 2 h8 l4 16 h-8z M29 2 h8 l-4 16 h-8z" fill="#8a2f1f"/><circle cx="27" cy="33" r="17" fill="#c9ccd1" stroke="#9aa0a8" stroke-width="2.5"/><circle cx="27" cy="33" r="11" fill="none" stroke="#eef0f2" stroke-width="2"/></svg>`;
        const c1 = `<div class="pcard"><span class="pchip oppet">${esc(L(S.ov.states.oppet))}</span><div class="pt">${esc(L(S.common.test))} · ${esc(L(P.name))}</div><p>${esc(L(S.prov.open))}</p><p>${esc(L(S.prov.once))}</p><div style="margin-top:auto"><span class="btn pri">${esc(L(S.common.start))}</span></div></div>`;
        const left = T.todo.filter((t) => !t.done);
        const c2 = `<div class="pcard"><span class="pchip last">${esc(L(S.ov.states.last))}</span><div class="pt">${esc(L(S.common.test))} · ${esc(L(P.name))}</div><p>${esc(fill(S.prov.locked, { n: T.score }))}</p><ul>${T.todo.map((t) => `<li>${tick(t.done)}${esc(L(sub(t.id).name))}<em>${esc(L(t.done ? S.common.done : S.common.left))}</em></li>`).join('')}</ul><div style="margin-top:auto"><span class="btn">${esc(L(S.common.practise))}: ${esc(L(sub(left[0].id).name))}</span></div></div>`;
        const c3 = `<div class="pcard dark"><span class="pchip klarat">${esc(L(S.ov.states.klarat))}</span><div class="pt">${esc(L(S.common.test))} · ${esc(L(P.name))}</div><div class="medal">${medal}<div><b>${esc(fill(S.prov.passed, { n: T.passScore }))}</b><span>${esc(L(S.prov.medal))}: ${esc(L(T.medal))} · ${esc(L(S.prov.credits))}: ${T.credits}</span></div></div><span class="cap" style="color:#d7a24c">${esc(L(S.prov.report))}</span><p class="quote">${esc(L(T.report))}</p></div>`;
        body = hd(kick, L(S.prov.head), `<div class="lead">${esc(L(S.prov.lead))}</div>`) + `<div class="pgrid">${c1}${c2}${c3}</div>`;
      } else if (view === 'runda') {
        const R = P.round, sb = sub(R.sub);
        const okI = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#4f6b45"/><path d="M7 12.5 l3.2 3.2 L17 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
        const badI = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#a33b28"/><path d="M8 8 l8 8 M16 8 l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;
        const rows = R.rows.map((r) => `<div class="row ${r.ok ? '' : 'bad'}"><span class="rk">${r.ok ? okI : badI}</span><div class="rq">${esc(L(r.q))}<small>${esc(L(S.common.yourAnswer))}: ${esc(L(r.a))}</small></div><div class="rwhy">${r.ok ? '' : `<b>${esc(L(S.common.correct))}: ${esc(L(r.right))}.</b> `}${esc(L(r.why))}</div></div>`).join('');
        const dots = R.rows.map((r) => `<span class="dot ${r.ok ? 'ok' : 'bad'}"></span>`).join('');
        const left = port ? `<div><span class="cap">${esc(L(S.common.round))}</span><div class="big">${R.score} ${esc(L(S.common.of))} 5</div></div><div style="display:flex;flex-direction:column;gap:6px"><div class="dots">${dots}</div><span style="font-size:12px;color:#e2cfae">${esc(L(S.status[sb.st]))} · ${sb.res[0]} ${esc(L(S.common.of))} ${sb.res[1]}</span></div>`
          : `<span class="cap">${esc(L(sb.name))}</span><div class="big">${R.score} ${esc(L(S.common.of))} 5</div><div class="dots">${dots}</div><p style="margin:0;font-size:13px;color:#e2cfae;line-height:1.4">${esc(L(['Status nu', 'Status now']))}: <b style="color:#f4e6cc">${esc(L(S.status[sb.st]))}</b><br>${esc(L(S.common.results))}: <b style="color:#f4e6cc">${sb.res[0]} ${esc(L(S.common.of))} ${sb.res[1]}</b></p><div class="btns" style="margin-top:auto;flex-direction:column"><span class="btn pri">${esc(L(S.common.again))}</span><span class="btn" style="background:transparent;color:#f4e6cc;border-color:rgba(244,230,204,.35)">${esc(L(S.common.back))}</span></div>`;
        body = hd(kick, `${L(S.runda.head)} · ${L(sb.name)}`, port ? '' : `<div class="lead">${esc(L(S.runda.lead))}</div>`)
          + `<div class="rw"><div class="rleft">${left}</div><div class="rright"><div class="rows">${rows}</div><div class="pline"><span class="cap">${esc(L(S.common.portfolio))}</span><span>${esc(L(R.line))}</span></div>${port ? `<div class="btns"><span class="btn pri" style="flex:1">${esc(L(S.common.again))}</span><span class="btn" style="flex:1">${esc(L(S.common.back))}</span></div>` : ''}</div></div>`;
      } else if (view === 'last') {
        const T = P.test, n = T.todo.filter((t) => t.done).length;
        const rows = T.todo.map((t) => { const x = sub(t.id); return `<div class="lrow ${t.done ? 'done' : ''}"><span class="ico">${icon(x.forms[0], '#d7a24c')}</span><div class="ln"><b>${esc(L(x.name))}</b><span>${x.forms.map((f) => f + ' ' + L(S.form[f])).join(' · ')} · ${esc(L(['en runda, 4 av 5', 'one round, 4 of 5']))}</span></div>${t.done ? `<span class="ok">${tick(true).replace('tick on', 'tick on" style="border-color:#4f6b45;background:#4f6b45')}${esc(L(S.common.done))}</span>` : `<span class="btn pri">${esc(L(S.common.practise))}</span>`}</div>`; }).join('');
        body = hd(kick, L(P.name), '') + `<div class="lw"><div class="lpanel"><div class="lhead"><span class="li">${icon('test', '#9a5c22')}</span><div class="pt">${esc(L(S.last.head))}</div></div><p>${esc(fill(S.last.lead, { n: T.score }))}</p><div class="prog"><span class="bar"><i style="width:${Math.round(n / T.todo.length * 100)}%"></i></span>${esc(fill(S.last.progress, { a: n, b: T.todo.length }))}</div><div class="lrows">${rows}</div><div class="btns"><span class="btn">${esc(L(S.common.back))}</span></div></div></div>`;
      }
    } else {
      const D = window.D21F, d = D.F[scr], m = st.mode, P = S.pav[d.pav] || { name: d.pavName };
      const round = !!BOARD_IS_ROUND[scr];
      const qn = { tom: 1, spel: 2, ratt: 3, fel: 3 }[m];
      const neutral = scr === 'F10';
      const dotsArr = round ? [] : [0, 1, 2, 3, 4].map((i) => i < qn - 1 ? (neutral ? 'done' : 'ok') : i === qn - 1 ? (m === 'ratt' ? (neutral ? 'done' : 'ok') : m === 'fel' ? (neutral ? 'done' : 'bad') : 'now') : '');
      const RL = { F1: ['Rundan: fem par', 'The round: five pairs'], F2: ['Rundan: fem distrikt', 'The round: five districts'], F3: ['Rundan: fem steg', 'The round: five steps'], F5: ['Rundan: fem bestick', 'The round: five pieces'] };
      const stat = round ? `<div class="gstat"><span>${esc(L(RL[scr]))}</span></div>`
        : `<div class="gstat"><span>${esc(L(S.common.question))} ${qn} ${esc(L(S.common.of))} 5</span><div class="dots">${dotsArr.map((c) => `<span class="dot ${c}"></span>`).join('')}</div></div>`;
      const board = D.BOARDS[scr](m, L, port);
      const okI = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#6f9460"/><path d="M7 12.5 l3.2 3.2 L17 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const badI = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#c0563f"/><path d="M8 8 l8 8 M16 8 l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;
      let panel = `<span class="cap">${esc(L(['Uppgiften', 'The task']))}</span><p>${esc(L(d.task))}</p>`;
      if (d.ruleTxt) panel += `<div class="rule">${esc(L(d.ruleTxt))}</div>`;
      if (m === 'ratt' || m === 'fel') {
        panel = (port ? '' : panel) + (neutral ? `<div class="verdict neu">${esc(L(['Det här hände', 'What happened']))}</div>` : `<div class="verdict ${m === 'ratt' ? 'ok' : 'bad'}"><i>${m === 'ratt' ? okI : badI}</i>${esc(L(m === 'ratt' ? S.common.right : S.common.wrong))}</div>`) + `<p>${esc(L(d[m]))}</p>`;
        panel += `<div class="btns"><span class="btn pri">${esc(L(round ? ['Se rundan', 'See the round'] : ['Nästa uppgift', 'Next task']))}</span></div>`;
      }
      body = hd(`${L(S.ui.part2).split(' · ')[0]} · ${scr} · ${L(S.form[scr])}`, `${L(P.name)} · ${L(d.sub)}`, stat)
        + `<div class="gw"><div class="board">${board}</div><div class="gpanel">${panel}</div></div>`;
    }
    return { html: `<div class="d21" style="--u:${k}px">${css(port)}${chrome}<div class="area">${body}</div></div>`, label, w, h };
  }
  window.D21 = { render, FMT, PART1, PART2 };
})();
