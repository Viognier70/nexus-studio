// Snabba 1280x720-shots av alla 3 D19b-hus i dag + kväll. 6 totalt.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order404-d19b-overhead/quick-v3');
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
      // Dag = tvinga sun hög via &light=day (DayLighting läser den som "ingen
      // kvällsramp, lunch-timmen"). Kväll = sim ticks framåt medan vi väntar,
      // så eveningProgress når mitten av middagen (~e=0.5). `period=evening`
      // ger e=1 vilket är EFTER alla homes har släckt (bed = 0.84-1.0) —
      // nästan inga fönster lyser.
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
      // Kväll: sprinta sim-klockan 90 min framåt så vi hamnar mitt i
      // dinner-service-spannet (eveningProgress ≈ 0.4-0.5, LIGHTS.homes.on
      // satt men före bed). Dag: ingen tidsförändring, `light=day` tvingar
      // sun till lunchtimmen.
      if (light === 'kvall') {
        await page.evaluate(() => { window.__nxSimDispatch?.({ type: 'SET_SPEED', speed: 500 }); });
        await delay(10000);
        await page.evaluate(() => { window.__nxSimDispatch?.({ type: 'SET_SPEED', speed: 0 }); });
        await delay(800);
      }
      await page.evaluate(({ fx, fz, dist, yaw, pitch }) => {
        const cam = window.__nxCamera;
        if (cam) cam.targetRef.current = { focus: { x: fx, z: fz }, distance: dist, yaw, pitch };
      }, hus);
      await delay(3500);
      await page.evaluate(HIDE_UI);
      await delay(400);
      await page.screenshot({ path: resolve(OUT, `${label}.png`), timeout: 60000 });
      console.log(`  ✓ ${label}.png`);
      await ctx.close();
    } catch (err) {
      console.log(`  ✗ ${label}  err=${(err && err.message) || err}`);
    }
  }
}

await browser.close();
