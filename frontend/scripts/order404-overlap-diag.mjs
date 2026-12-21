// Diagnos: vad ritas vid Gästgivaregårdens plats (65, 40) om vi tar bort
// D19bBuildings? Om något rött-vitt står kvar efter är det en gammal
// OSM-låda eller ProceduralFacades-overlap.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order404-overlap-diag');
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

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });

async function shoot(label, hiddenParts) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
      localStorage.setItem('nexus.renderProfile', '1');
    } catch {}
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  await page.goto('http://localhost:5173/#playtest=1&business=restaurant&start=dinner15&seed=42');
  await delay(2500);
  const input = await page.$('input[type="text"]');
  if (input) {
    await input.fill('Kameratestet');
    const btn = await page.$('button:has-text("Öppna verksamheten")');
    if (btn) await btn.click();
  }
  await delay(3500);
  await page.evaluate(() => {
    const cam = window.__nxCamera;
    if (cam) cam.targetRef.current = { focus: { x: 65, z: 40 }, distance: 95, yaw: -0.52, pitch: 0.70 };
  });
  await delay(3500);
  for (const part of hiddenParts) {
    await page.evaluate((p) => window.__nexusProfile?.setVisible(p, false), part);
  }
  await delay(1000);
  await page.evaluate(HIDE_UI);
  await delay(300);
  await page.screenshot({ path: resolve(OUT, `${label}.png`) });
  console.log(`  ✓ ${label}.png`);
  await ctx.close();
}

await shoot('all-on', []);
await shoot('no-d19b', ['D19bBuildings']);
await shoot('no-player', ['PlayerBusiness']);
await shoot('no-d19b-no-player', ['D19bBuildings', 'PlayerBusiness']);
await shoot('no-osm-buildings', ['OsmBuildings']);
await shoot('no-proc-facades', ['ProceduralFacades']);
await shoot('only-d19b', ['OsmBuildings', 'ProceduralFacades', 'PlayerBusiness', 'CraftedLandmarks', 'CraftedLandmarksD2', 'OsmOutbuildings']);

await browser.close();
