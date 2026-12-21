// Närbilds-skärmbilder av D19b-husen i spelet. Varje hus fotograferas
// framför fasaden i dagsljus och i kvällsljus, i fyra format, med fps
// uppmätt för före/efter-jämförelse. Vi använder `window.__nxCamera`-
// handtaget (ORDER 184) för att pinna kameran efter namn-dialogen — URL-
// param:erna `focus/distance/yaw/pitch` överrörs av `jumpToPreset` som
// löser ut när Öppna-knappen klickas.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE = process.argv[2] || 'before';
const OUT = resolve(HERE, `../reports/order404-d19b-closeups/${PHASE}`);
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const FORMATS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1024x600', w: 1024, h: 600 },
  { name: '1180x820', w: 1180, h: 820 },
  { name: '390x844',  w: 390,  h: 844 }
];

// Centrumkoordinater för D19b-husen (ur grythyttan-world.json, OSM-ramen).
// Kameran står söder om huset (större z är syd i Three.js-ramen) och tittar
// norrut; distance ~50-70 m för att få hela fasaden i bild.
const HUSEN = [
  { key: 'maltid',  fx: 564, fz: -74, dist: 70, yaw: -0.3, pitch: 0.42 },
  { key: 'gast',    fx: 65,  fz:  40, dist: 55, yaw:  0.1, pitch: 0.42 },
  { key: 'kyrkan',  fx: -45, fz:  17, dist: 70, yaw:  0.0, pitch: 0.45 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const fps = {};

for (const fmt of FORMATS) {
  console.log(`\n=== ${fmt.name} ===`);
  for (const hus of HUSEN) {
    for (const light of ['dag', 'kvall']) {
      const label = `${fmt.name}-${hus.key}-${light}`;
      try {
        const ctx = await browser.newContext({ viewport: { width: fmt.w, height: fmt.h } });
        await ctx.addInitScript(() => {
          try {
            for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
            localStorage.setItem('nexus.lang', 'sv');
          } catch {}
        });
        const page = await ctx.newPage();
        page.setDefaultTimeout(60000);
        const period = light === 'kvall' ? '&period=evening' : '';
        const url = `${URL_BASE}/#playtest=1&business=restaurant&start=dinner15&seed=42${period}`;
        await page.goto(url);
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
        const fpsVal = await page.evaluate(() => document.body.dataset.fps || '0');
        fps[label] = Number(fpsVal);
        await page.screenshot({ path: resolve(OUT, `${label}.png`), timeout: 60000 });
        console.log(`  ✓ ${label}.png  fps=${fpsVal}`);
        await ctx.close();
      } catch (err) {
        console.log(`  ✗ ${label}  err=${(err && err.message) || err}`);
      }
    }
  }
}

writeFileSync(resolve(OUT, 'fps.json'), JSON.stringify(fps, null, 2));
console.log(`\n→ fps-sammandrag i ${resolve(OUT, 'fps.json')}`);
await browser.close();
