// ORDER 406 Del 1 — FPS + drawcall-profilering av byn-vyn (900 m preset).
// Mäter: FPS, renderer.info (calls/triangles/geometries/textures), lit material count.
// Kör BÅDE före och efter optimeringarna.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const label = process.argv[2] || 'before';
const OUT = resolve(HERE, '../reports/order406/profile');
mkdirSync(OUT, { recursive: true });

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const results = {};

for (const [key, width, height] of [
  ['dator-byn',  1280, 720],
  ['mobil-byn',  390, 844],
  ['dator-gatan', 1280, 720]
]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
      localStorage.setItem('nexus.renderProfile', '1');  // aktiverar RenderProfileProbe
    } catch {}
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  await page.goto(`http://localhost:5173/#playtest=1&business=restaurant&start=dinner15&seed=42`);
  await delay(2500);
  const input = await page.$('input[type="text"]');
  if (input) { await input.fill('T'); const btn = await page.$('button:has-text("Öppna verksamheten")'); if (btn) await btn.click(); }
  await delay(3500);

  // Byn preset = 900m; gatan preset = 95m.
  const dist = key === 'dator-gatan' ? 95 : 900;
  const pitch = key === 'dator-gatan' ? 0.4 : 1.0;
  await page.evaluate(({ dist, pitch }) => {
    const cam = window.__nxCamera;
    if (cam) cam.targetRef.current = { focus: { x: 0, z: 0 }, distance: dist, yaw: 0, pitch };
  }, { dist, pitch });
  await delay(5000); // låt scenen landa + settlea

  // Dump renderer info via __nxThreeCamera → scene.userData.renderer
  const info = await page.evaluate(() => {
    const out = { d19b: {}, renderer: null };
    // Samla D19b-stats från document.body.dataset
    out.d19b.buildings = Number(document.body.dataset.d19bBuildings ?? 0);
    out.d19b.litMaterials = Number(document.body.dataset.d19bLitMaterials ?? 0);
    out.d19b.sampleColor = document.body.dataset.d19bSampleColor;
    out.renderer = {
      calls: Number(document.body.dataset.renderCalls ?? 0),
      triangles: Number(document.body.dataset.renderTriangles ?? 0)
    };
    return out;
  });

  // Mät FPS 6 ggr över 3 sekunder
  const samples = [];
  for (let i = 0; i < 6; i++) {
    const v = await page.evaluate(() => Number(document.body.dataset.fps ?? 0));
    samples.push(v);
    await delay(500);
  }
  const avg = samples.reduce((a,b) => a+b, 0) / samples.length;
  const min = Math.min(...samples);
  results[key] = { width, height, dist, pitch, samples, avg: +avg.toFixed(1), min, info };
  console.log(`  ${key} (${width}×${height}) dist=${dist}m fps=${avg.toFixed(1)} (min ${min}) calls=${info.renderer?.calls} tri=${info.renderer?.triangles} d19bLit=${info.d19b.litMaterials}`);
  await ctx.close();
}

writeFileSync(resolve(OUT, `profile-${label}.json`), JSON.stringify(results, null, 2));
console.log(`→ profile-${label}.json`);
await browser.close();
