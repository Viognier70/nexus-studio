// ORDER 401 — jämförelse med D18 kontrollbilder i fyra format.
// Fokus: hjulet (nybyggt i tre faser) + genomspelning i Chrome.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order401');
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
    catch (e) { console.log(`  ✗ ${fmt.name} ${key}: shot TO`); }
    observations.push({ format: fmt.name, key, file: `reports/order401/${fmt.name}-${key}.png`, errors: errs });
  } catch (e) {
    console.log(`  ✗ ${fmt.name} ${key}: ${e.message.slice(0, 80)}`);
    observations.push({ format: fmt.name, key, error: e.message.slice(0, 150) });
  }
  await ctx.close();
}

// Setup: visa hjulet i varje fas
const clearCuisine = async (page) => {
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSetSim && w.__nxSimState) {
      const s = w.__nxSimState;
      w.__nxSetSim({ ...s, economy: { ...s.economy, foodtruckCuisine: null, tookShortcut: true, genvagAcknowledged: true } });
    }
  });
  await delay(1000);
};

for (const fmt of FORMATS) {
  console.log(`\n=== ${fmt.name} ===`);
  // Hjulet i vila (D18 bild 11)
  await capture(fmt, 'hjul-11-vila', async (page) => { await clearCuisine(page); });
  // Hjulet snurrar (D18 bild 12): klicka Snurra, vänta mid-animation
  await capture(fmt, 'hjul-12-snurrar', async (page) => {
    await clearCuisine(page);
    await page.evaluate(() => { const b = document.querySelector('[data-testid="wheel-spin-start"]'); if (b) b.click(); });
    await delay(600);
  });
  // Hjulet resultat (D18 bild 13)
  await capture(fmt, 'hjul-13-resultat', async (page) => {
    await clearCuisine(page);
    await page.evaluate(() => { const b = document.querySelector('[data-testid="wheel-spin-start"]'); if (b) b.click(); });
    await delay(2200);
  });
  // Prep-overlay (befintlig UI)
  await capture(fmt, 'prep-lager', async () => {});
  await capture(fmt, 'prep-meny', async (page) => {
    await page.evaluate(() => { const b = document.querySelector('[data-testid="prep-tab-meny"]'); if (b) b.click(); });
    await delay(500);
  });
}

writeFileSync(resolve(OUT, 'observations.json'), JSON.stringify(observations, null, 2));
console.log(`\n${observations.length} observations in ${resolve(OUT, 'observations.json')}`);
await browser.close();
