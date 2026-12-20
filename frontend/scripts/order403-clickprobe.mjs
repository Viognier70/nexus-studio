// ORDER 403 Del 0 — klickproblem: hitta vilket lager som fångar klick
// vid kända UI-kordinater (sidomeny, satsningar, bokslut, Hyttebanken).
//
// Använder document.elementFromPoint i Playwright för att läsa topmost element
// vid varje koordinat, plus hela ancestor-kedjan upp till body. Dumpar z-index,
// position, pointer-events och viktiga klassnamn.
import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order403');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });

const VIEWPORTS = [
  { name: 'dator-1280x720', w: 1280, h: 720 },
  { name: 'telefon-390x844', w: 390, h: 844 }
];

const report = [];

for (const vp of VIEWPORTS) {
  console.log(`\n=== ${vp.name} ===`);
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(3500);
  await page.screenshot({ path: resolve(OUT, `${vp.name}-01-morgonen.png`) });

  // Probe-punkter: typiska UI-platser
  const probes = [
    // Top-right menu (sidomeny)
    { label: 'topRightMenu', x: vp.w - 40, y: 40 },
    // Center-left (sim-info)
    { label: 'simInfoLeft', x: 80, y: 120 },
    // Mid-center (butiker, canvas)
    { label: 'midCenter', x: Math.floor(vp.w / 2), y: Math.floor(vp.h / 2) },
    // Bottom-left (dayactionbar)
    { label: 'bottomLeft', x: 80, y: vp.h - 40 },
    // Bottom-center
    { label: 'bottomCenter', x: Math.floor(vp.w / 2), y: vp.h - 40 },
    // Bottom-right (actions)
    { label: 'bottomRight', x: vp.w - 80, y: vp.h - 40 },
    // Top-left (status/clock)
    { label: 'topLeft', x: 80, y: 40 }
  ];

  const results = await page.evaluate((probes) => {
    function chainInfo(el) {
      const chain = [];
      let cur = el;
      while (cur && cur !== document.body) {
        const s = getComputedStyle(cur);
        chain.push({
          tag: cur.tagName,
          id: cur.id || undefined,
          cls: cur.className?.toString?.().slice(0, 100),
          z: s.zIndex,
          pos: s.position,
          pe: s.pointerEvents,
          dataTestId: cur.getAttribute?.('data-testid') || undefined,
          rect: (() => { const r = cur.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })()
        });
        cur = cur.parentElement;
      }
      return chain;
    }
    const out = [];
    for (const p of probes) {
      const top = document.elementFromPoint(p.x, p.y);
      out.push({
        label: p.label,
        x: p.x,
        y: p.y,
        top: top ? { tag: top.tagName, cls: top.className?.toString?.().slice(0, 100), dataTestId: top.getAttribute?.('data-testid') || undefined, z: getComputedStyle(top).zIndex, pos: getComputedStyle(top).position, pe: getComputedStyle(top).pointerEvents } : null,
        chain: top ? chainInfo(top) : []
      });
    }
    // Lista alla element med position:fixed och z-index > 100
    const fixed = Array.from(document.querySelectorAll('*')).filter((el) => {
      const s = getComputedStyle(el);
      if (s.position !== 'fixed') return false;
      const z = parseInt(s.zIndex, 10);
      if (isNaN(z)) return false;
      return z >= 100;
    }).map((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName,
        cls: el.className?.toString?.().slice(0, 120),
        dataTestId: el.getAttribute?.('data-testid') || undefined,
        z: parseInt(s.zIndex, 10),
        pe: s.pointerEvents,
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
      };
    }).sort((a, b) => b.z - a.z);
    return { probes: out, fixedHighZ: fixed };
  }, probes);

  report.push({ viewport: vp.name, ...results });
  console.log(`  Hittade ${results.fixedHighZ.length} fixed-element med z>=100`);
  for (const f of results.fixedHighZ.slice(0, 8)) {
    console.log(`    z=${f.z} pe=${f.pe} ${f.tag}.${f.cls} ${f.dataTestId ? `[${f.dataTestId}]` : ''} ${f.rect.w}x${f.rect.h}`);
  }
  await ctx.close();
}

writeFileSync(resolve(OUT, 'clickprobe.json'), JSON.stringify(report, null, 2));
console.log(`\nSparad i ${resolve(OUT, 'clickprobe.json')}`);
await browser.close();
