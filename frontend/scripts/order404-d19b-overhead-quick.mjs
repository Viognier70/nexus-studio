// Snabba 1280x720-shots av alla 3 D19b-hus i dag + kväll. 6 totalt.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order404-d19b-overhead/quick');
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
  { key: 'kyrkan',  fx: -45, fz:  17, dist: 110, yaw: -0.63, pitch: 0.70 }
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
      const period = light === 'kvall' ? '&period=evening' : '';
      await page.goto(`http://localhost:5173/#playtest=1&business=restaurant&start=dinner15&seed=42${period}`);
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
