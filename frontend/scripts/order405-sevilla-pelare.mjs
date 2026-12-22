// ORDER 405 Del 1 — verifiering av Sevillapaviljongens nya pelare
// (raka stammar + gula strävor). Två vinklar: byn (gata) + närbild.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order405/del1-sevilla');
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

// Del 6-rättelse: gatubilden lägre och längre bort så glastaket + strävorna
// möter varandra tydligt. Dist 130 (var 80), pitch 0.18 (var 0.25).
const POSES = [
  { key: 'gata-dag',    light: 'dag',   fx: 575, fz: -70, dist: 130, yaw: 2.0, pitch: 0.18 },
  { key: 'gata-kvall',  light: 'kvall', fx: 575, fz: -70, dist: 130, yaw: 2.0, pitch: 0.18 },
  { key: 'narbild-dag',   light: 'dag',   fx: 605, fz: -92, dist: 40, yaw: 1.3, pitch: 0.18 },
  { key: 'narbild-kvall', light: 'kvall', fx: 605, fz: -92, dist: 40, yaw: 1.3, pitch: 0.18 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const manifest = {};
const formatClock = (m) => { const h = Math.floor(m / 60); const mm = String(Math.floor(m % 60)).padStart(2, '0'); return `${h}:${mm}`; };

for (const pose of POSES) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  const lightParam = pose.light === 'kvall' ? '' : '&light=day';
  await page.goto(`http://localhost:5173/#playtest=1&business=restaurant&start=dinner15&seed=42${lightParam}`);
  await delay(2500);
  const input = await page.$('input[type="text"]');
  if (input) { await input.fill('T'); const btn = await page.$('button:has-text("Öppna verksamheten")'); if (btn) await btn.click(); }
  await delay(3500);
  let now = 0;
  if (pose.light === 'kvall') {
    await page.evaluate(() => { window.__nxSimDispatch?.({ type: 'SET_SPEED', speed: 30 }); });
    for (let i = 0; i < 400; i++) {
      now = await page.evaluate(() => window.__nxClockMinutes?.() ?? 0);
      if (now >= 1245) break;
      await delay(150);
    }
    await page.evaluate(() => { window.__nxSimDispatch?.({ type: 'SET_SPEED', speed: 0 }); });
    await delay(800);
  } else {
    now = await page.evaluate(() => window.__nxClockMinutes?.() ?? 0);
  }
  await page.evaluate((p) => {
    const cam = window.__nxCamera;
    if (cam) cam.targetRef.current = { focus: { x: p.fx, z: p.fz }, distance: p.dist, yaw: p.yaw, pitch: p.pitch };
  }, pose);
  await delay(3500);
  await page.evaluate(HIDE_UI);
  await delay(400);
  await page.screenshot({ path: resolve(OUT, `${pose.key}.png`), timeout: 60000 });
  manifest[pose.key] = { clock: formatClock(now), clockMinutes: now };
  console.log(`  ✓ ${pose.key}.png  klocka=${formatClock(now)}`);
  await ctx.close();
}
writeFileSync(resolve(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
await browser.close();
