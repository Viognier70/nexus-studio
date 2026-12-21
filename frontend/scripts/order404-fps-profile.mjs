// FPS-profilering: mät kostnad per scendel via RenderProfileProbe.
// Toggle varje part:-grupp av, en i taget, mät fps-delta. Hjälper hitta var
// kostnaden ligger (OsmBuildings vs ProceduralFacades vs skuggor vs människor).
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order404-fps-profile');
mkdirSync(OUT, { recursive: true });

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });

async function measure(page, sampleMs = 2500) {
  await delay(sampleMs);
  return {
    fps: Number(await page.evaluate(() => document.body.dataset.fps || '0')),
    calls: Number(await page.evaluate(() => document.body.dataset.renderCalls || '0')),
    tris: Number(await page.evaluate(() => document.body.dataset.renderTriangles || '0'))
  };
}

async function runFormat(fmt) {
  console.log(`\n=== ${fmt.name} ===`);
  const ctx = await browser.newContext({ viewport: { width: fmt.w, height: fmt.h } });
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
  // Pin kameran byn-nivå så vi ser allt
  await page.evaluate(() => {
    const cam = window.__nxCamera;
    if (cam) cam.targetRef.current = { focus: { x: 50, z: 0 }, distance: 500, yaw: 0, pitch: 0.80 };
  });
  await delay(3500);
  // Stäng av simens fart så mätningen inte påverkas
  await page.evaluate(() => { window.__nexusProfile?.setSpeed(0); });
  await delay(1500);

  const parts = await page.evaluate(() => window.__nexusProfile?.parts() || []);
  console.log(`  parts: ${parts.length}`);

  // Baseline
  const base = await measure(page);
  console.log(`  baseline: fps=${base.fps} calls=${base.calls} tris=${base.tris}`);

  const results = { format: fmt.name, baseline: base, perPart: {} };

  // Stäng av varje del i taget och mät
  for (const part of parts) {
    await page.evaluate((p) => window.__nexusProfile?.setVisible(p, false), part);
    await delay(800);
    const m = await measure(page, 1500);
    results.perPart[part] = { ...m, fpsDelta: m.fps - base.fps, callsDelta: m.calls - base.calls, trisDelta: m.tris - base.tris };
    console.log(`  off ${part}: fps=${m.fps} (${m.fps - base.fps >= 0 ? '+' : ''}${m.fps - base.fps}) calls=${m.calls} (${m.calls - base.calls >= 0 ? '+' : ''}${m.calls - base.calls})`);
    await page.evaluate((p) => window.__nexusProfile?.setVisible(p, true), part);
    await delay(600);
  }

  // Skuggor av
  await page.evaluate(() => window.__nexusProfile?.shadows(false));
  await delay(1500);
  const shadowsOff = await measure(page);
  results.shadowsOff = { ...shadowsOff, fpsDelta: shadowsOff.fps - base.fps };
  console.log(`  shadows off: fps=${shadowsOff.fps} (${shadowsOff.fps - base.fps >= 0 ? '+' : ''}${shadowsOff.fps - base.fps})`);
  await page.evaluate(() => window.__nexusProfile?.shadows(true));

  // DPR 1
  await page.evaluate(() => window.__nexusProfile?.pixelRatio(1));
  await delay(1500);
  const dpr1 = await measure(page);
  results.dpr1 = { ...dpr1, fpsDelta: dpr1.fps - base.fps };
  console.log(`  dpr=1: fps=${dpr1.fps} (${dpr1.fps - base.fps >= 0 ? '+' : ''}${dpr1.fps - base.fps})`);

  await ctx.close();
  return results;
}

const results = {};
for (const fmt of [{ name: '1280x720', w: 1280, h: 720 }, { name: '390x844', w: 390, h: 844 }]) {
  results[fmt.name] = await runFormat(fmt);
}

writeFileSync(resolve(OUT, 'profile.json'), JSON.stringify(results, null, 2));
console.log(`\n→ ${resolve(OUT, 'profile.json')}`);
await browser.close();
