// ORDER 380E (Anders 2026-12-10, provspelet) — repro av Åsas uteblivande i introfilmen.
// Startar introt, loggar konsolen, tar skärmbilder vid MENTOR_FROM_S (30), glanceAt (34,6),
// greetAt (35,4) och slutet (40). Dumpar läget av window.__nxOpeningMentor vid varje punkt.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order380e');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;
const W = 1440, H = 900;

const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const report = { url: URL, viewport: `${W}×${H}`, steps: [], errors: [], asaSnapshots: [], ok: false };
const t0 = Date.now();
const step = (name, extra = {}) => { const e = { name, t: Math.round((Date.now() - t0) / 1000), ...extra }; report.steps.push(e); console.log(`[${e.t}s] ${name}`, JSON.stringify(extra)); };

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => {
  try { localStorage.setItem('nexus.lang', 'sv'); } catch { }
  // Rensa tidigare openingSeen så introt kör.
  try { localStorage.removeItem('nexus.openingSeen'); } catch { }
});
const page = await ctx.newPage();
page.on('pageerror', (e) => { report.errors.push({ kind: 'page', msg: String(e.message), stack: String(e.stack || '') }); console.error('PAGE ERR:', e.message); });
page.on('console', (m) => {
  const type = m.type();
  const text = m.text();
  // Fånga alla console-meddelanden som nämner mentor eller asa.
  if (/mentor|asa|opening/i.test(text) || type === 'error') {
    report.errors.push({ kind: `console-${type}`, msg: text });
    console.log(`CON ${type.toUpperCase()}:`, text);
  }
});

const shot = async (name) => { const p = resolve(OUT, `${name}.png`); await page.screenshot({ path: p, fullPage: false }); const last = report.steps.at(-1); if (last) last.shot = `${name}.png`; };

async function snapshotAsa(label) {
  const info = await page.evaluate(() => {
    const w = window;
    const root = w.__nxOpeningMentor;
    const stage = w.__nxOpeningStage;
    const THREE = w.__nxThree || null;  // might be exposed via another hook
    let bbox = null;
    let wineFigs = null;
    if (root) {
      // Beräkna bounding-box via mesh-koordinater i world-space.
      root.updateMatrixWorld(true);
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      root.traverse((o) => {
        if (o.geometry && o.geometry.boundingBox === null) o.geometry.computeBoundingBox();
        if (o.geometry && o.geometry.boundingBox) {
          const bb = o.geometry.boundingBox.clone();
          bb.applyMatrix4(o.matrixWorld);
          minX = Math.min(minX, bb.min.x); minY = Math.min(minY, bb.min.y); minZ = Math.min(minZ, bb.min.z);
          maxX = Math.max(maxX, bb.max.x); maxY = Math.max(maxY, bb.max.y); maxZ = Math.max(maxZ, bb.max.z);
        }
      });
      if (isFinite(minX)) bbox = { min: { x: minX, y: minY, z: minZ }, max: { x: maxX, y: maxY, z: maxZ } };
    }
    // Hitta scenens wineBarFigures-grupp och dess scale (för att se om Åsa är ett barn).
    const scenes = [];
    document.querySelectorAll('canvas').forEach((c) => {
      // tyvärr — R3F scen inte lätt att nå från DOM
    });
    const asa = root ? {
      present: true,
      visible: root.visible,
      position: { x: root.position.x, y: root.position.y, z: root.position.z },
      scale: { x: root.scale.x, y: root.scale.y, z: root.scale.z },
      inScene: !!root.parent,
      parentName: root.parent?.name ?? null,
      parentScale: root.parent ? { x: root.parent.scale.x, y: root.parent.scale.y, z: root.parent.scale.z } : null,
      bbox
    } : { present: false };
    return { asa, stage, bodyDataset: { ...document.body.dataset } };
  });
  report.asaSnapshots.push({ label, ...info });
  console.log(`[${label}]`, JSON.stringify(info));
  await shot(label);
}

try {
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid=start-screen]', { timeout: 60000 });
  step('start-screen');
  await shot('01-start');

  await page.click('[data-testid=new-game]');
  await page.waitForSelector('[data-testid=register-screen]', { timeout: 10000 });
  await page.fill('[data-testid=register-name]', 'Testspelaren');
  await page.click('[data-testid=register-research-no]').catch(() => {});
  await page.click('[data-testid=register-sign]');
  step('registered');
  // Vänta tills introt (opening) är monterat.
  await page.waitForSelector('[data-testid=opening-skip]', { timeout: 30000 }).catch(() => {});
  step('opening-started');
  await shot('02-opening-start');

  // Opening-klockan går långsammare än väggklockan i Playwright-headless (dt cap 0.1,
  // scen tung). Poll tills stage.t når målet eller timeout.
  async function waitForStageT(target, timeoutMs) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      const t = await page.evaluate(() => (window.__nxOpeningStage?.t ?? 0));
      if (t >= target) return t;
      await delay(500);
    }
    return await page.evaluate(() => (window.__nxOpeningStage?.t ?? 0));
  }

  const t30 = await waitForStageT(30, 180000);
  step(`stage.t ≈ ${t30.toFixed(1)}s (target 30, MENTOR_FROM_S)`);
  await snapshotAsa('03-t30s-mentor-from');

  const t35 = await waitForStageT(35, 60000);
  step(`stage.t ≈ ${t35.toFixed(1)}s (target 35, glance/greet)`);
  await snapshotAsa('04-t35s-glance-greet');

  const t37 = await waitForStageT(37, 30000);
  step(`stage.t ≈ ${t37.toFixed(1)}s (target 37, post-greet)`);
  await snapshotAsa('05-t37s-post-greet');

  const t40 = await waitForStageT(40, 30000);
  step(`stage.t ≈ ${t40.toFixed(1)}s (target 40, opening ends)`);
  await snapshotAsa('06-t40s-ends');

  report.ok = report.errors.filter((e) => e.kind === 'page' || e.kind === 'console-error').length === 0;
} catch (e) {
  report.errors.push({ kind: 'script', msg: String(e.message), stack: String(e.stack || '') });
  console.error('SCRIPT ERR:', e);
  await shot('ERROR');
} finally {
  writeFileSync(resolve(OUT, 'repro.json'), JSON.stringify(report, null, 2));
  await browser.close();
  console.log(`\nReport: reports/order380e/repro.json`);
  console.log(`OK: ${report.ok}  Errors: ${report.errors.length}  Åsa snapshots: ${report.asaSnapshots.length}`);
  process.exit(report.ok ? 0 : 1);
}
