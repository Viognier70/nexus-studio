// ORDER 382 (Anders 2026-12-10) — fps-mätning i byn, synlig Chrome med GPU.
// Flöde: intro → morgon → V (byn) → mät fps 6 s × 3 gånger → clean screenshot.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order382');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;
const W = 1440, H = 900;
const LABEL = process.env.LABEL ?? 'baseline';

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--enable-webgl', '--enable-gpu', '--enable-accelerated-2d-canvas', '--use-gl=angle', '--window-size=1440,900']
}).catch(() => chromium.launch({ headless: false, channel: 'chrome', args: ['--window-size=1440,900'] }));

const report = { label: LABEL, url: URL, viewport: `${W}×${H}`, startedAt: new Date().toISOString(), steps: [], fpsSamples: [] };
const t0 = Date.now();
const step = (name, extra = {}) => { const e = { name, t: Math.round((Date.now() - t0) / 1000), ...extra }; report.steps.push(e); console.log(`[${e.t}s] ${name}`, Object.keys(extra).length ? JSON.stringify(extra) : ''); };

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
if (process.env.PROFILE === '1') await ctx.addInitScript(() => { window.__nxProfileRequested = true; });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('nexus.lang', 'sv');
    localStorage.setItem('nexus.openingSeen', '1');
    // Render-profilen (localStorage.renderProfile) kostar några fps själv — bara när vi
    // explicit ber om den via PROFILE=1.
    const w = window;
    if (w.__nxProfileRequested) localStorage.setItem('nexus.renderProfile', '1');
  } catch { }
});
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('PAGE ERR:', e.message));

async function shot(name) {
  try { await page.screenshot({ path: resolve(OUT, `${name}.png`), timeout: 30000, animations: 'disabled' }); }
  catch (e) { console.warn(`shot ${name} failed: ${e.message?.slice(0, 80)}`); }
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

try {
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('[data-testid=start-screen]', { timeout: 60000 });
  step('start-screen');
  await page.click('[data-testid=new-game]');
  await page.waitForSelector('[data-testid=register-screen]', { timeout: 15000 });
  await page.fill('[data-testid=register-name]', 'Testspelaren');
  await page.click('[data-testid=register-research-no]').catch(() => {});
  await page.click('[data-testid=register-sign]');
  step('registered');
  // openingSeen=1 i localStorage → introt hoppas efter 3 s. Vänta tills DayActionBar.
  const opSkip = await page.waitForSelector('[data-testid=opening-skip]', { timeout: 30000 }).catch(() => null);
  if (opSkip) { await delay(3500); await opSkip.click().catch(() => {}); step('opening skipped'); }
  await page.waitForSelector('[data-testid=day-action-bar]', { timeout: 30000 });
  step('day-action-bar');
  // Stäng rules + mentor.
  for (let i = 0; i < 3; i++) { const r = await page.$('[data-testid=rules-close]'); if (!r) break; await r.click().catch(() => {}); await delay(500); }
  for (let i = 0; i < 6; i++) { const m = await page.$('[data-testid=mentor-close], [data-testid=mentor-skip], [data-testid=mentor-close-unlocked]'); if (!m) break; await m.click().catch(() => {}); await delay(400); }
  // Fäll morgonpanelen till mini-bar och gå till byn.
  const aside = await page.$('[data-testid=morning-aside]');
  if (aside) { await aside.click(); await delay(600); step('morning aside'); }
  await page.keyboard.press('v');
  await delay(4000);
  step('village view');

  // Ta tre fps-mätningar à 6 s med 1 s mellan.
  for (let i = 0; i < 3; i++) {
    const fps = await measureFps(6);
    report.fpsSamples.push(fps);
    step(`fps#${i + 1} ${fps.fps.toFixed(1)}`);
    await delay(800);
  }
  // Draw-call-mätning.
  const drawStats = await page.evaluate(() => ({
    calls: Number(document.body.dataset.renderCalls || 0),
    triangles: Number(document.body.dataset.renderTriangles || 0)
  }));
  report.drawStats = drawStats;
  step(`drawCalls=${drawStats.calls} triangles=${drawStats.triangles}`);
  // Isolation: slå av scen-delar en i taget, mät fps vid varje.
  if (process.env.ISOLATE === '1') {
    const partsToToggle = [
      'OsmBuildings', 'ProceduralFacades', 'StreetLamps', 'VillageWindows',
      'VillageLife', 'StreetTrees', 'OsmForest', 'OsmFences',
      'OsmMeadowVegetation', 'OsmYards', 'OsmPropertyDetail', 'OsmParcelBoundaries',
      'OsmRoads', 'OsmWater', 'OsmTerrain', 'CraftedLandmarks', 'HorizonForest'
    ];
    report.isolation = [];
    for (const name of partsToToggle) {
      const ok = await page.evaluate((n) => (window.__nexusProfile?.setVisible(n, false) ?? false), name);
      if (!ok) { console.log(`  skipped ${name} (not found)`); continue; }
      await delay(300);
      const f = await measureFps(3);
      const after = await page.evaluate(() => ({ calls: Number(document.body.dataset.renderCalls || 0), tris: Number(document.body.dataset.renderTriangles || 0) }));
      report.isolation.push({ hidden: name, fps: Number(f.fps.toFixed(1)), calls: after.calls, tris: after.tris });
      step(`isolate-hide ${name} → ${f.fps.toFixed(1)} fps, calls=${after.calls}, tris=${after.tris}`);
      await page.evaluate((n) => { window.__nexusProfile?.setVisible(n, true); }, name);
    }
  }
  // Probe Three.js renderer.info efter sista mätningen via alla canvasar.
  const rendererInfo = await page.evaluate(() => {
    const canvases = [...document.querySelectorAll('canvas')];
    const out = canvases.map((canvas, idx) => {
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || null;
      return {
        idx,
        w: canvas.width, h: canvas.height,
        hasWebgl: !!gl,
        unmaskedVendor: gl ? (gl.getExtension('WEBGL_debug_renderer_info') ? gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_VENDOR_WEBGL) : null) : null,
        unmaskedRenderer: gl ? (gl.getExtension('WEBGL_debug_renderer_info') ? gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) : null) : null
      };
    });
    return { canvasCount: canvases.length, canvases: out };
  });
  report.rendererInfo = rendererInfo;
  console.log('rendererInfo:', JSON.stringify(rendererInfo, null, 2));
  const mean = report.fpsSamples.reduce((s, x) => s + x.fps, 0) / report.fpsSamples.length;
  report.meanFps = Number(mean.toFixed(1));
  step(`mean fps = ${report.meanFps}`);

  // Ren byn-screenshot: dölj UI-paneler.
  await page.evaluate(() => {
    for (const sel of ['[data-testid=day-action-bar]', '.gb-topright', '.gb-topleft', '[data-testid=mentor]', '.nx-asa-bubble', '.nxr-aside']) {
      document.querySelectorAll(sel).forEach((el) => { el.style.visibility = 'hidden'; });
    }
  });
  await delay(600);
  await shot(`${LABEL}-village-clean`);
} catch (e) {
  console.error('SCRIPT ERR:', e);
  await shot('ERROR');
} finally {
  writeFileSync(resolve(OUT, `${LABEL}.json`), JSON.stringify(report, null, 2));
  console.log(`\n== ORDER 382 fps (${LABEL}) ==`);
  console.log(`mean fps = ${report.meanFps ?? '-'}, samples = ${report.fpsSamples.map((x) => x.fps.toFixed(1)).join(', ')}`);
  await delay(800);
  await browser.close();
  process.exit(0);
}
