// Snabba 1280x720-shots av alla 4 D19b-hus i dag + kväll (8 totalt).
// Kväll: avancera sim-klockan till 19:30-20:30 (clockMinutes 1170-1230).
// Läser sim-klockan in i en manifest-fil så compare-skriptet kan visa
// tiden i rapporten.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order404-d19b-overhead/quick-v5');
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

const HUSEN = [
  { key: 'maltid',  fx: 564, fz: -74, dist: 130, yaw: -0.59, pitch: 0.70 },
  { key: 'gast',    fx: 65,  fz:  40, dist: 95,  yaw: -0.52, pitch: 0.70 },
  { key: 'kyrkan',  fx: -45, fz:  17, dist: 110, yaw: -0.63, pitch: 0.70 },
  { key: 'torget',  fx: 15,  fz:  32, dist: 110, yaw: -0.52, pitch: 0.70 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const manifest = {};

function formatClock(m) {
  if (m == null) return '—';
  const h = Math.floor(m / 60);
  const mm = String(Math.floor(m % 60)).padStart(2, '0');
  return `${h}:${mm}`;
}

for (const hus of HUSEN) {
  for (const light of ['dag', 'kvall']) {
    const label = `${hus.key}-${light}`;
    try {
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
      try {
        const input = await page.$('input[type="text"]');
        if (input) {
          await input.fill('Kameratestet');
          const btn = await page.$('button:has-text("Öppna verksamheten")');
          if (btn) await btn.click();
        }
      } catch {}
      await delay(3500);
      // Kväll: avancera sim-klockan till ~19:30 (1170 min) så kvällsljuset är
      // tydligt (e ≈ 0.4-0.5) och hemmen lyser. SET_SPEED(1000) × 8 s =
      // ~8000 sim-sek = 133 min. Startar vid dinner-open (18:00) → hamnar
      // runt 20:15. Vi kontrollerar och justerar vid behov.
      if (light === 'kvall') {
        // Avancera klockan långsamt och kontrollera ofta så vi hamnar i
        // intervallet 19:30–20:00 utan att överskjuta. Reducera SPEED så
        // snart vi passerat 19:00 (1140 min).
        await page.evaluate(() => { window.__nxSimDispatch?.({ type: 'SET_SPEED', speed: 30 }); });
        let now = 0;
        for (let i = 0; i < 400; i++) {
          now = await page.evaluate(() => window.__nxClockMinutes?.() ?? 0);
          // 20:45 — djup skymning (e ≈ 0.6), inom Anders band 19-21.
          if (now >= 1245) break;
          await delay(150);
        }
        await page.evaluate(() => { window.__nxSimDispatch?.({ type: 'SET_SPEED', speed: 0 }); });
        await delay(800);
      }
      await page.evaluate(({ fx, fz, dist, yaw, pitch }) => {
        const cam = window.__nxCamera;
        if (cam) cam.targetRef.current = { focus: { x: fx, z: fz }, distance: dist, yaw, pitch };
      }, hus);
      await delay(3500);
      // Läs sim-klockan + windowsLit innan UI döljs
      const info = await page.evaluate(() => ({
        clockMinutes: window.__nxClockMinutes?.() ?? null,
        eveningProgress: window.__nxEveningProgress?.() ?? null,
        period: window.__nxSimState?.day?.period ?? null,
        windowsLit: Number(document.body.dataset.villageWindowsLit ?? 0),
        d19bLitMaterials: Number(document.body.dataset.d19bLitMaterials ?? 0),
        fps: Number(document.body.dataset.fps ?? 0)
      }));
      manifest[label] = { ...info, clock: formatClock(info.clockMinutes) };
      await page.evaluate(HIDE_UI);
      await delay(400);
      await page.screenshot({ path: resolve(OUT, `${label}.png`), timeout: 60000 });
      console.log(`  ✓ ${label}.png  klocka=${formatClock(info.clockMinutes)}  windowsLit=${info.windowsLit}  fps=${info.fps}`);
      await ctx.close();
    } catch (err) {
      console.log(`  ✗ ${label}  err=${(err && err.message) || err}`);
    }
  }
}

writeFileSync(resolve(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`\n→ ${resolve(OUT, 'manifest.json')}`);
await browser.close();
