// Verifiera att Grythytteälven renderas som vattenyta
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const OUT = resolve('/Users/ashm/nexus-provspel/frontend/reports/order407/river-check');
mkdirSync(OUT, { recursive: true });

const HIDE_UI = () => {
  const canvas = document.querySelector('canvas');
  if (!canvas) return;
  const keep = new Set(); let node = canvas;
  while (node && node !== document.body) { keep.add(node); node = node.parentElement; }
  const walk = (n) => {
    for (const child of Array.from(n.children || [])) {
      if (keep.has(child)) { walk(child); continue; }
      if (child.tagName === 'SCRIPT' || child.tagName === 'STYLE') continue;
      child.style.display = 'none';
    }
  };
  walk(document.body);
};

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => { try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {} });
const page = await ctx.newPage();
page.setDefaultTimeout(60000);
await page.goto('http://localhost:5173/#playtest=1&business=restaurant&start=dinner15&seed=42&light=day');
await delay(2500);
const input = await page.$('input[type="text"]');
if (input) { await input.fill('T'); const btn = await page.$('button:has-text("Öppna verksamheten")'); if (btn) await btn.click(); }
await delay(3500);

// Topdown-vy mitt över älvens path
const POSES = [
  { key: 'topdown-mid',  fx: 500, fz: 120, dist: 400, yaw: 0, pitch: 1.3 },  // nästan rakt uppifrån
  { key: 'topdown-wide', fx: 450, fz: 130, dist: 700, yaw: 0, pitch: 1.3 },
  { key: 'kvarn-sida',   fx: 547, fz: 38, dist: 60, yaw: 0, pitch: 0.4 }
];
for (const p of POSES) {
  await page.evaluate((pp) => { const cam = window.__nxCamera; if (cam) cam.targetRef.current = { focus: { x: pp.fx, z: pp.fz }, distance: pp.dist, yaw: pp.yaw, pitch: pp.pitch }; }, p);
  await delay(3000);
  await page.evaluate(HIDE_UI);
  await delay(300);
  await page.screenshot({ path: resolve(OUT, `${p.key}.png`), timeout: 60000 });
  console.log('  ✓ ' + p.key + '.png');
  await page.evaluate(() => { for (const el of document.body.children) el.style.display = ''; });
}
await browser.close();
