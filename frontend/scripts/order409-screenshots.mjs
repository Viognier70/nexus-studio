// ORDER 409 — skärmbilder av övningsrummet och jordgloben i fem format.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order409');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 4173}`;

const FORMATS = [
  { name: '1200x650', w: 1200, h: 650 },
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1024x600', w: 1024, h: 600 },
  { name: '1180x820', w: 1180, h: 820 },
  { name: '390x844', w: 390, h: 844 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

async function capture(fmt, key, setup) {
  const ctx = await browser.newContext({ viewport: { width: fmt.w, height: fmt.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
  try {
    await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
    await delay(3500);
    await setup(page);
    const file = resolve(OUT, `${fmt.name}-${key}.png`);
    try {
      await page.screenshot({ path: file, timeout: 8000 });
      console.log(`  ✓ ${fmt.name} ${key}${errs.length ? ' (errs: ' + errs.length + ')' : ''}`);
    } catch {
      console.log(`  ✗ ${fmt.name} ${key}: shot timeout`);
    }
  } catch (e) {
    console.log(`  ✗ ${fmt.name} ${key}: ${e.message.slice(0, 80)}`);
  }
  await ctx.close();
}

for (const fmt of FORMATS) {
  console.log(`\n=== ${fmt.name} ===`);

  // Övningsrummet för Stensöta (sommelieren). ORDER 409 iter 5: prep-gate
  // döljs automatiskt när practiceOpen är satt (se StrategicApp.tsx).
  await capture(fmt, 'practice-stensota', async (page) => {
    await page.evaluate(() => { const w = window; if (w.__nxOpenPractice) w.__nxOpenPractice('stensota'); });
    await delay(800);
  });

  // Övningsrummet för Gastronomiska teatern
  await capture(fmt, 'practice-gastteater', async (page) => {
    await page.evaluate(() => { const w = window; if (w.__nxOpenPractice) w.__nxOpenPractice('gastronomiskateatern'); });
    await delay(800);
  });

  // Jordgloben direkt
  await capture(fmt, 'jordglob', async (page) => {
    await page.evaluate(() => { const w = window; if (w.__nxOpenJordglob) w.__nxOpenJordglob(true); });
    await delay(2500); // sfären behöver tid att bygga
  });

  // Rundan: klicka på första underkategorin med innehåll (Stensöta vinländer)
  await capture(fmt, 'practice-round-F1', async (page) => {
    await page.evaluate(() => { const w = window; if (w.__nxOpenPractice) w.__nxOpenPractice('stensota'); });
    await delay(700);
    await page.evaluate(() => {
      const b = document.querySelector('[data-testid="practice-sub-stensota.vinlander"]');
      if (b && !b.disabled) b.click();
    });
    await delay(700);
  });
}

await browser.close();
console.log('\nKlart. Skärmbilder sparade under', OUT);
