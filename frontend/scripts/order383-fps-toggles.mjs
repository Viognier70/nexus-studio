// ORDER 383 (Anders 2026-12-11) — mät fps en toggle i taget i byn.
// 1) baseline, 2) dpr=1, 3) shadows off, 4) post off, 5) meadow hidden, 6) fences hidden.
// Playwright headless:false, riktig GPU.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order383');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;
const W = 1440, H = 900;

const { chromium } = await import('playwright');
// Använd bundled chromium (inte channel:chrome som hamnar i användarens vanliga Chrome).
const browser = await chromium.launch({
  headless: false,
  args: [
    '--enable-webgl', '--enable-gpu', '--enable-accelerated-2d-canvas', '--use-gl=angle',
    '--window-size=1440,900',
    // Playwright chromium kör annars dpr 1 — tvinga 2 så vi mäter Retina-arbetsbördan
    // som spelaren faktiskt möter på sin M4 Pro.
    '--force-device-scale-factor=2'
  ]
});

const report = { url: URL, viewport: `${W}×${H}`, startedAt: new Date().toISOString(), steps: [], toggles: {} };
const t0 = Date.now();
const step = (name, extra = {}) => { const e = { name, t: Math.round((Date.now() - t0) / 1000), ...extra }; report.steps.push(e); console.log(`[${e.t}s] ${name}`, Object.keys(extra).length ? JSON.stringify(extra) : ''); };

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('nexus.lang', 'sv');
    localStorage.setItem('nexus.openingSeen', '1');
    localStorage.setItem('nexus.renderProfile', '1');
  } catch { }
});
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('PAGE ERR:', e.message));

async function shot(name) {
  try { await page.screenshot({ path: resolve(OUT, `${name}.png`), timeout: 30000, animations: 'disabled' }); return true; }
  catch (e) { console.warn(`shot ${name} failed: ${e.message?.slice(0, 80)}`); return false; }
}

async function measureFps(seconds) {
  return await page.evaluate((secs) => new Promise((resolve) => {
    let frames = 0;
    const t0 = performance.now();
    const loop = (now) => {
      frames++;
      if (now - t0 >= secs * 1000) resolve({ frames, secs: (now - t0) / 1000, fps: frames / ((now - t0) / 1000) });
      else requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }), seconds);
}

async function navigateToVillage() {
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('[data-testid=start-screen]', { timeout: 60000 });
  await page.click('[data-testid=new-game]');
  await page.waitForSelector('[data-testid=register-screen]', { timeout: 15000 });
  await page.fill('[data-testid=register-name]', 'Testspelaren');
  await page.click('[data-testid=register-research-no]').catch(() => {});
  await page.click('[data-testid=register-sign]');
  const opSkip = await page.waitForSelector('[data-testid=opening-skip]', { timeout: 30000 }).catch(() => null);
  if (opSkip) { await delay(3500); await opSkip.click().catch(() => {}); }
  await page.waitForSelector('[data-testid=day-action-bar]', { timeout: 30000 });
  for (let i = 0; i < 3; i++) { const r = await page.$('[data-testid=rules-close]'); if (!r) break; await r.click().catch(() => {}); await delay(500); }
  for (let i = 0; i < 6; i++) { const m = await page.$('[data-testid=mentor-close], [data-testid=mentor-skip], [data-testid=mentor-close-unlocked]'); if (!m) break; await m.click().catch(() => {}); await delay(400); }
  const aside = await page.$('[data-testid=morning-aside]');
  if (aside) { await aside.click(); await delay(600); }
  await page.keyboard.press('v');
  // Vänta ut adaptiv-upplösningens hysteresis (3 s under tröskeln → sänk dpr; +1,5 s marginal).
  await delay(7000);
  await page.evaluate(() => {
    for (const sel of ['[data-testid=day-action-bar]', '.gb-topright', '.gb-topleft', '[data-testid=mentor]', '.nx-asa-bubble', '.nxr-aside']) {
      document.querySelectorAll(sel).forEach((el) => { el.style.visibility = 'hidden'; });
    }
  });
  await delay(400);
}

async function measure(label, apply, screenshotName) {
  await navigateToVillage();
  // Background-throttling av requestAnimationFrame (Chrome sänker rAF till 1 Hz när
  // fönstret inte är i fokus) ger falska 1 fps. Tvinga fönstret i framkant före mätningen.
  await page.bringToFront();
  await apply(page);
  await delay(800);
  const samples = [];
  for (let i = 0; i < 3; i++) { samples.push((await measureFps(5)).fps); await delay(300); }
  const mean = samples.reduce((s, x) => s + x, 0) / samples.length;
  const stats = await page.evaluate(() => ({
    calls: Number(document.body.dataset.renderCalls || 0),
    tris: Number(document.body.dataset.renderTriangles || 0),
    adaptiveDpr: document.body.dataset.adaptiveDpr ?? null,
    camDist: document.body.dataset.camDist ?? document.body.dataset.camDistance ?? null
  }));
  report.toggles[label] = { meanFps: Number(mean.toFixed(1)), samples: samples.map((x) => Number(x.toFixed(1))), calls: stats.calls, tris: stats.tris, adaptiveDpr: stats.adaptiveDpr, camDist: stats.camDist };
  if (screenshotName) await shot(screenshotName);
  step(`${label} → ${mean.toFixed(1)} fps  calls=${stats.calls} tris=${stats.tris}`);
}

try {
  await measure('baseline', async () => {}, 'baseline');
  await measure('dpr=1', async (p) => p.evaluate(() => window.__nexusProfile?.pixelRatio(1)), 'dpr1');
  await measure('shadows=off', async (p) => p.evaluate(() => window.__nexusProfile?.shadows(false)), 'shadows-off');
  await measure('post=off', async (p) => p.evaluate(() => window.__nexusProfile?.postProcessing(false)), 'post-off');
  await measure('meadow=off', async (p) => p.evaluate(() => window.__nexusProfile?.setVisible('OsmMeadowVegetation', false)), 'meadow-off');
  await measure('fences=off', async (p) => p.evaluate(() => window.__nexusProfile?.setVisible('OsmFences', false)), 'fences-off');
} catch (e) {
  console.error('SCRIPT ERR:', e);
  await shot('ERROR');
} finally {
  writeFileSync(resolve(OUT, 'toggles.json'), JSON.stringify(report, null, 2));
  console.log('\n==== ORDER 383 toggles ====');
  const rows = Object.entries(report.toggles);
  console.log('toggle                 mean fps   calls      tris');
  for (const [k, v] of rows) {
    console.log(`  ${k.padEnd(20)} ${String(v.meanFps).padStart(6)}   ${String(v.calls).padStart(5)}   ${v.tris}`);
  }
  await delay(800);
  await browser.close();
  process.exit(0);
}
