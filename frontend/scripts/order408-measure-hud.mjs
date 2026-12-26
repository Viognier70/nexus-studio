// ORDER 408 städ — exakta HUD-mått för D21 (Anders 2026-12-26).
// Mäter `.gb-topright`, `.gb-topleft`, `.nx-menu-rail` i tre format och
// skriver en kort tabell.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order408/hud-measurements');
mkdirSync(OUT, { recursive: true });

const FORMATS = [
  { label: '1200x650', width: 1200, height: 650 },
  { label: '1280x720', width: 1280, height: 720 },
  { label: '390x844',  width: 390,  height: 844 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const data = {};

for (const fmt of FORMATS) {
  const ctx = await browser.newContext({ viewport: { width: fmt.width, height: fmt.height } });
  await ctx.addInitScript(() => {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  await page.goto('http://localhost:5173/#playtest=1&dev=1&business=restaurant&start=dinner15&seed=42');
  await delay(2500);
  const input = await page.$('input[type="text"]');
  if (input) { await input.fill('T'); const btn = await page.$('button:has-text("Öppna verksamheten")'); if (btn) await btn.click(); }
  await delay(3500);

  const meas = await page.evaluate(() => {
    const info = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), right: Math.round(r.right) };
    };
    return {
      topRight: info('.gb-topright'),
      topLeft: info('.gb-topleft'),
      menuRail: info('.nx-menu-rail'),
      hudTopVar: getComputedStyle(document.documentElement).getPropertyValue('--hud-top').trim(),
      railLeftVar: getComputedStyle(document.documentElement).getPropertyValue('--rail-left').trim(),
      railBottomVar: getComputedStyle(document.documentElement).getPropertyValue('--rail-bottom').trim()
    };
  });
  data[fmt.label] = { ...fmt, ...meas };
  console.log(fmt.label + ':');
  console.log('  .gb-topright =', meas.topRight);
  console.log('  .gb-topleft  =', meas.topLeft);
  console.log('  .nx-menu-rail=', meas.menuRail);
  console.log('  CSS --hud-top=', meas.hudTopVar, ' --rail-left=', meas.railLeftVar, ' --rail-bottom=', meas.railBottomVar);
  await ctx.close();
}

writeFileSync(resolve(OUT, 'hud.json'), JSON.stringify(data, null, 2));
await browser.close();
