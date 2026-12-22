// ORDER 405 Del 6 — FPS på mobil (390×844)
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order405/del6-rapport');
mkdirSync(OUT, { recursive: true });

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const results = {};

for (const [key, width, height, pose] of [
  ['mobil-byn',     390, 844, { fx: 0,   fz: 0,   dist: 900, yaw: 0, pitch: 1.0 }],
  ['mobil-gatan',   390, 844, { fx: 575, fz: -70, dist: 95,  yaw: 0, pitch: 0.4 }],
  ['dator-byn',    1280, 720, { fx: 0,   fz: 0,   dist: 900, yaw: 0, pitch: 1.0 }],
  ['dator-gatan',  1280, 720, { fx: 575, fz: -70, dist: 95,  yaw: 0, pitch: 0.4 }]
]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(() => {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  await page.goto(`http://localhost:5173/#playtest=1&business=restaurant&start=dinner15&seed=42`);
  await delay(2500);
  const input = await page.$('input[type="text"]');
  if (input) { await input.fill('T'); const btn = await page.$('button:has-text("Öppna verksamheten")'); if (btn) await btn.click(); }
  await delay(3500);
  await page.evaluate((p) => {
    const cam = window.__nxCamera;
    if (cam) cam.targetRef.current = { focus: { x: p.fx, z: p.fz }, distance: p.dist, yaw: p.yaw, pitch: p.pitch };
  }, pose);
  await delay(3500);
  // Mät FPS över 3 sekunder
  const samples = [];
  for (let i = 0; i < 6; i++) {
    const v = await page.evaluate(() => Number(document.body.dataset.fps ?? 0));
    samples.push(v);
    await delay(500);
  }
  const avg = samples.reduce((a,b) => a+b, 0) / samples.length;
  results[key] = { width, height, pose, samples, avg: avg.toFixed(1) };
  console.log(`  ${key} (${width}×${height}) fps ≈ ${avg.toFixed(1)} samples=[${samples.join(',')}]`);
  await ctx.close();
}
writeFileSync(resolve(OUT, 'fps.json'), JSON.stringify(results, null, 2));
await browser.close();
