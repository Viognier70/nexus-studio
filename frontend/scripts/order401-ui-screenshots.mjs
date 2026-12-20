// ORDER 401/402 — skärmbilder av nya D18-vyerna i fyra format.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order401/ui');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const FORMATS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1024x600', w: 1024, h: 600 },
  { name: '1180x820', w: 1180, h: 820 },
  { name: '390x844', w: 390, h: 844 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const observations = [];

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
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 100)));
  try {
    await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
    await delay(3500);
    await setup(page);
    const file = resolve(OUT, `${fmt.name}-${key}.png`);
    try { await page.screenshot({ path: file, timeout: 5000 }); console.log(`  ✓ ${fmt.name} ${key}`); }
    catch { console.log(`  ✗ ${fmt.name} ${key}: shot TO`); }
    observations.push({ format: fmt.name, key, file: `reports/order401/ui/${fmt.name}-${key}.png`, errors: errs });
  } catch (e) {
    console.log(`  ✗ ${fmt.name} ${key}: ${e.message.slice(0, 80)}`);
  }
  await ctx.close();
}

for (const fmt of FORMATS) {
  console.log(`\n=== ${fmt.name} ===`);

  // D18 bild 01-05: inledningen
  for (let step = 1; step <= 5; step++) {
    await capture(fmt, `inledning-bild${String(step).padStart(2, '0')}`, async (page) => {
      await page.evaluate(() => { const w = window; if (w.__nxShowD18) w.__nxShowD18('inledning'); });
      await delay(600);
      for (let i = 1; i < step; i++) {
        await page.evaluate(() => { const b = document.querySelector('[data-testid="d18-next"]'); if (b) b.click(); });
        await delay(300);
      }
    });
  }

  // D18 bild 06-10: Hyttebanken fem flikar
  const tabs = ['intro', 'board', 'offer', 'again', 'sell'];
  for (let i = 0; i < tabs.length; i++) {
    const t = tabs[i];
    await capture(fmt, `bank-bild${String(6 + i).padStart(2, '0')}-${t}`, async (page) => {
      await page.evaluate(() => { const w = window; if (w.__nxShowD18) w.__nxShowD18('bank'); });
      await delay(600);
      await page.evaluate((tab) => { const b = document.querySelector(`[data-testid="d18-bank-tab-${tab}"]`); if (b) b.click(); }, t);
      await delay(300);
    });
  }

  // D18 bild 07 med seedade medaljer — matchar D18:s mixed-state kontrollbild.
  await capture(fmt, 'bank-bild07-with-medals', async (page) => {
    await page.evaluate(() => {
      const w = window;
      if (w.__nxSetSim && w.__nxSimState) {
        const s = w.__nxSimState;
        w.__nxSetSim({
          ...s,
          medals: {
            ...(s.medals ?? {}),
            maltidbiblioteket: 'brons',
            metodkoket: 'silver',
            kalastorget: 'guld'
          }
        });
      }
      if (w.__nxShowD18) w.__nxShowD18('bank');
    });
    await delay(700);
    await page.evaluate(() => { const b = document.querySelector('[data-testid="d18-bank-tab-board"]'); if (b) b.click(); });
    await delay(400);
  });

  // D18 bild 11-13: hjulet (via samma pattern som tidigare)
  // Hoppas över här; redan taget i reports/order401/.

  // D18 bild 14: paviljongerna
  await capture(fmt, 'paviljongerna-bild14', async (page) => {
    await page.evaluate(() => { const w = window; if (w.__nxShowD18) w.__nxShowD18('paviljongerna'); });
    await delay(600);
  });
}

writeFileSync(resolve(OUT, 'observations.json'), JSON.stringify(observations, null, 2));
console.log(`\n${observations.length} observations in ${resolve(OUT, 'observations.json')}`);
await browser.close();
