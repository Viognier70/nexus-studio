// Profilera MOT production build preview (4173) istället för dev (5173)
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order406/profile');
mkdirSync(OUT, { recursive: true });
const label = process.argv[2] || 'preview';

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
      localStorage.setItem('nexus.renderProfile', '1');
    } catch {}
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  await page.goto(`http://localhost:4173/#playtest=1&business=restaurant&start=dinner15&seed=42`);
  await delay(2500);
  const input = await page.$('input[type="text"]');
  if (input) { await input.fill('T'); const btn = await page.$('button:has-text("Öppna verksamheten")'); if (btn) await btn.click(); }
  await delay(3500);
  const dist = key === 'dator-gatan' ? 95 : 900;
  const pitch = key === 'dator-gatan' ? 0.4 : 1.0;
  await page.evaluate(({ dist, pitch }) => {
    const cam = window.__nxCamera;
    if (cam) cam.targetRef.current = { focus: { x: 0, z: 0 }, distance: dist, yaw: 0, pitch };
  }, { dist, pitch });
  await delay(6000); // extra settle
  const info = await page.evaluate(() => ({
    d19b: { lit: Number(document.body.dataset.d19bLitMaterials ?? 0), lodLevel: document.body.dataset.d19bLodLevel },
    renderer: { calls: Number(document.body.dataset.renderCalls ?? 0), triangles: Number(document.body.dataset.renderTriangles ?? 0) }
  }));
  // Mät FPS direkt med requestAnimationFrame i browsern
  const fpsMeasurements = await page.evaluate(() => new Promise((resolve) => {
    const samples = [];
    let frames = 0;
    let windowStart = performance.now();
    function tick() {
      frames++;
      const now = performance.now();
      if (now - windowStart >= 500) {
        samples.push(Math.round(frames * 1000 / (now - windowStart)));
        frames = 0;
        windowStart = now;
      }
      if (samples.length < 8) requestAnimationFrame(tick);
      else resolve(samples);
    }
    requestAnimationFrame(tick);
  }));
  const samples = fpsMeasurements;
  const avg = samples.reduce((a,b) => a+b, 0) / samples.length;
  results[key] = { width, height, dist, pitch, samples, avg: +avg.toFixed(1), info };
  console.log(`  ${key} (${width}×${height}) dist=${dist}m fps=${avg.toFixed(1)} calls=${info.renderer.calls} tri=${info.renderer.triangles} lod=${info.d19b.lodLevel}`);
  await ctx.close();
}
writeFileSync(resolve(OUT, `profile-${label}.json`), JSON.stringify(results, null, 2));
await browser.close();
