// Närbild av Måltidens hus från spelets vinkel (byn-nivå men närmare så
// fasadens tända fönster syns i kvällsbilden). Dag + kväll sida vid sida.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order404-d19b-overhead/maltid-fonster');
mkdirSync(OUT, { recursive: true });

const HIDE_UI = () => {
  const canvas = document.querySelector('canvas');
  if (!canvas) return;
  const keep = new Set();
  let node = canvas;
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

// Mer frontal-närbild så vita flygelns + tornets fönster syns tydligt.
// Spelets gatan-vy (CAMERA.cityDistance ≈ 95 m, pitch ~0.4) men från rätt
// håll för att visa Måltidens södra fasad där de flesta fönstren sitter.
// Fasadens normal pekar SW (145°) → kameran står till SW av centroid.
// Kameran står på riktigt frontalt läge mot Måltids södra fasad (y=0).
// Fasaden pekar efter orientering mot närmaste gata (OSM-dir 145°, så fasad-
// normalens komponenter i Three.js xz är ca (-0.82, +0.57) = SW). Kameran
// måste stå NE av focus (positiv sin(yaw), negativ cos(yaw)) för att se fasaden.
// yaw ≈ 2.11 rad (121°): sin=0.86, cos=-0.52.
const POSE = { fx: 575, fz: -70, dist: 70, yaw: 2.11, pitch: 0.40 };

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const manifest = {};

function formatClock(m) { if (m == null) return '—'; const h = Math.floor(m / 60); const mm = String(Math.floor(m % 60)).padStart(2, '0'); return `${h}:${mm}`; }

for (const light of ['dag', 'kvall']) {
  const label = `maltid-${light}`;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  const lightParam = light === 'kvall' ? '' : '&light=day';
  await page.goto(`http://localhost:5173/#playtest=1&business=restaurant&start=dinner15&seed=42${lightParam}`);
  await delay(2500);
  const input = await page.$('input[type="text"]');
  if (input) {
    await input.fill('Kameratestet');
    const btn = await page.$('button:has-text("Öppna verksamheten")');
    if (btn) await btn.click();
  }
  await delay(3500);
  if (light === 'kvall') {
    await page.evaluate(() => { window.__nxSimDispatch?.({ type: 'SET_SPEED', speed: 30 }); });
    let now = 0;
    for (let i = 0; i < 400; i++) {
      now = await page.evaluate(() => window.__nxClockMinutes?.() ?? 0);
      if (now >= 1245) break;
      await delay(150);
    }
    await page.evaluate(() => { window.__nxSimDispatch?.({ type: 'SET_SPEED', speed: 0 }); });
    await delay(800);
  }
  await page.evaluate((p) => {
    const cam = window.__nxCamera;
    if (cam) cam.targetRef.current = { focus: { x: p.fx, z: p.fz }, distance: p.dist, yaw: p.yaw, pitch: p.pitch };
  }, POSE);
  await delay(3500);
  const info = await page.evaluate(() => ({
    clockMinutes: window.__nxClockMinutes?.() ?? null,
    windowsLit: Number(document.body.dataset.villageWindowsLit ?? 0),
    d19bLitMaterials: Number(document.body.dataset.d19bLitMaterials ?? 0),
    sampleColor: document.body.dataset.d19bSampleColor ?? '(none)'
  }));
  manifest[label] = { ...info, clock: formatClock(info.clockMinutes) };
  await page.evaluate(HIDE_UI);
  await delay(400);
  await page.screenshot({ path: resolve(OUT, `${label}.png`), timeout: 60000 });
  console.log(`  ✓ ${label}.png  klocka=${formatClock(info.clockMinutes)}  d19bLit=${info.d19bLitMaterials}  col=${info.sampleColor}`);
  await ctx.close();
}

writeFileSync(resolve(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
await browser.close();
