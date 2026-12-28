// ORDER 412 Punkt 7 (Anders 2026-12-28) — FPS i byn, kvällen och jordgloben.
//
// Mäter fps i produktionsbygget (vite preview) i tre scener som briefen
// nämner: byn-vyn (nivå V, kameran uppifrån), kvällen (scenen när gästerna
// är inne — business=foodtrucken, start=dinner15) och jordgloben (via
// spelarflödet: Måltidens hus → Stensöta → Öva → Snurra jordgloben).
//
// FPS läses ur document.body.dataset.fps (fpsMeter.ts via FpsProbe).
// RenderProfileProbe rapporterar de tre största scendelarna i byn/kvällen
// via window.__nexusProfile när localStorage['nexus.renderProfile'] är satt.

import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order412/fps');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const WIDTH = 1280, HEIGHT = 720;

const { chromium } = await import('playwright');
// headless: false krävs för realistisk FPS — headless-chrome använder software-rasterizer
// som ger ~2 fps oavsett scen. ORDER 405 Del 1 körde också headless: false.
const browser = await chromium.launch({ headless: false });

async function sampleFps(page, seconds = 4, intervalMs = 400) {
  const samples = [];
  const n = Math.max(2, Math.round((seconds * 1000) / intervalMs));
  for (let i = 0; i < n; i++) {
    const v = await page.evaluate(() => Number(document.body.dataset.fps ?? 0));
    samples.push(v);
    await delay(intervalMs);
  }
  const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
  const sorted = [...samples].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(sorted.length / 2)];
  return { samples, avg: Number(avg.toFixed(1)), p50 };
}

async function measureParts(page) {
  // Baseline (med alla delar på).
  const base = await sampleFps(page, 3);
  const parts = await page.evaluate(() => (window.__nexusProfile?.parts?.() ?? []));
  if (!parts || parts.length === 0) return { base, perPart: null };

  const perPart = {};
  for (const part of parts) {
    try {
      await page.evaluate((p) => window.__nexusProfile?.setVisible?.(p, false), part);
    } catch {}
    await delay(700);
    const off = await sampleFps(page, 2);
    perPart[part] = { off: off.avg, delta: Number((off.avg - base.avg).toFixed(1)) };
    try {
      await page.evaluate((p) => window.__nexusProfile?.setVisible?.(p, true), part);
    } catch {}
    await delay(400);
  }
  return { base, perPart };
}

async function openContext() {
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
      localStorage.setItem('nexus.renderProfile', '1');
    } catch {}
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  return { ctx, page };
}

async function dismissIntro(page) {
  for (let i = 0; i < 20; i++) {
    const o = page.locator('[data-testid="opening"]');
    if (await o.count() === 0) break;
    await page.keyboard.press('Escape');
    await delay(300);
  }
  try {
    const rulesClose = page.locator('[data-testid="rules-close"]');
    await rulesClose.waitFor({ state: 'visible', timeout: 4000 });
    await rulesClose.click({ force: true });
    await delay(400);
  } catch {}
}

async function measureByn() {
  console.log('\n=== Byn (level V, ~900 m) ===');
  const { ctx, page } = await openContext();
  await page.goto(`http://localhost:${PORT}/#playtest=1&business=restaurant&seed=42`);
  await delay(3000);
  await dismissIntro(page);
  await delay(1500);
  // Tryck V för byn-nivån.
  await page.keyboard.press('v');
  await delay(2500);
  const r = await measureParts(page);
  console.log(`  baseline fps ${r.base.avg} (p50 ${r.base.p50}) samples=[${r.base.samples.join(',')}]`);
  await ctx.close();
  return { scene: 'byn', ...r };
}

async function measureKvallen() {
  console.log('\n=== Kvällen (service, dinner15) ===');
  const { ctx, page } = await openContext();
  await page.goto(`http://localhost:${PORT}/#playtest=1&business=restaurant&start=dinner15&seed=42`);
  await delay(3000);
  await dismissIntro(page);
  await delay(1500);
  // Försök namnge och öppna (ORDER 405 Del 1-mönstret).
  try {
    const input = await page.$('input[type="text"]');
    if (input) {
      await input.fill('T');
      const btn = await page.$('button:has-text("Öppna verksamheten")');
      if (btn) await btn.click();
    }
  } catch {}
  await delay(3500);
  const r = await measureParts(page);
  console.log(`  baseline fps ${r.base.avg} (p50 ${r.base.p50}) samples=[${r.base.samples.join(',')}]`);
  await ctx.close();
  return { scene: 'kvallen', ...r };
}

async function measureJordgloben() {
  console.log('\n=== Jordgloben (spelarflöde till Stensötas glob) ===');
  const { ctx, page } = await openContext();
  await page.goto(`http://localhost:${PORT}/#playtest=1&business=foodtrucken`);
  await delay(3000);
  await dismissIntro(page);
  await delay(800);
  const hus = page.locator('[data-testid="menu-rail-hus"]').first();
  await hus.waitFor({ state: 'attached', timeout: 15000 });
  await hus.click({ force: true });
  await delay(900);
  const introContinue = page.locator('[data-testid="house-intro-continue"]').first();
  if (await introContinue.count() > 0) { await introContinue.click({ force: true }); await delay(700); }
  const ova = page.locator('[data-testid="md1-practice-stensota"]').first();
  await ova.waitFor({ state: 'visible', timeout: 6000 });
  await ova.click({ force: true });
  await delay(800);
  const openGlob = page.locator('[data-testid="practice-open-jordglob"]').first();
  await openGlob.waitFor({ state: 'visible', timeout: 6000 });
  await openGlob.click({ force: true });
  await delay(1500);
  // Globen rullar i idle; mät fps på den statiska globen.
  const base = await sampleFps(page, 4);
  console.log(`  idle fps ${base.avg} (p50 ${base.p50}) samples=[${base.samples.join(',')}]`);
  await ctx.close();
  return { scene: 'jordgloben', base, perPart: null };
}

const results = [];
results.push(await measureByn());
results.push(await measureKvallen());
results.push(await measureJordgloben());

writeFileSync(resolve(OUT, 'fps.json'), JSON.stringify({ viewport: { w: WIDTH, h: HEIGHT }, results }, null, 2));

console.log('\n=== Sammanfattning ===');
for (const r of results) {
  const top3 = r.perPart
    ? Object.entries(r.perPart)
        .sort((a, b) => b[1].delta - a[1].delta)
        .slice(0, 3)
        .map(([k, v]) => `${k}:${v.delta > 0 ? '+' : ''}${v.delta}fps`)
        .join(', ')
    : 'ingen RenderProfileProbe (jordgloben har egen scen)';
  console.log(`  ${r.scene.padEnd(12)} fps=${r.base.avg} (p50 ${r.base.p50}) · topp 3 kostnader: ${top3}`);
}

await browser.close();
