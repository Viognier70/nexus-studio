// ORDER 402 Del 3E (Anders 2026-12-19) — skärmbilder av det samiska köket.
// Hjulet med samiskt som resultat + menyn vid luckan med det samiska köket,
// i 1280×720 och 390×844.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order402');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const FORMATS = [
  { name: '1280x720', w: 1280, h: 720 },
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
  try {
    await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
    await delay(3500);
    await setup(page);
    const file = resolve(OUT, `${fmt.name}-${key}.png`);
    try { await page.screenshot({ path: file, timeout: 5000 }); console.log(`  ✓ ${fmt.name} ${key}`); }
    catch { console.log(`  ✗ ${fmt.name} ${key}: shot TO`); }
    observations.push({ format: fmt.name, key, file: `reports/order402/${fmt.name}-${key}.png` });
  } catch (e) {
    console.log(`  ✗ ${fmt.name} ${key}: ${e.message.slice(0, 80)}`);
  }
  await ctx.close();
}

for (const fmt of FORMATS) {
  console.log(`\n=== ${fmt.name} ===`);

  // 1) Hjulet, forced resultat = samiskt genom Math.random-stub.
  await capture(fmt, 'hjul-samiskt-resultat', async (page) => {
    await page.evaluate(() => {
      const w = window;
      if (w.__nxSetSim && w.__nxSimState) {
        const s = w.__nxSimState;
        w.__nxSetSim({
          ...s,
          economy: { ...s.economy, foodtruckCuisine: null, tookShortcut: true, genvagAcknowledged: true }
        });
      }
      // Tvinga random att alltid välja sista indexet i playable (samiskt är sist i PLAYABLE).
      Math.random = () => 0.99;
      if (w.__nxShowWheel) w.__nxShowWheel(true);
      if (w.__nxWheelChoices) w.__nxWheelChoices(1);
    });
    await delay(1500);
    try {
      await page.locator('[data-testid="wheel-spin-start"]').last().click({ timeout: 3000 });
      console.log('     clicked spin (last)');
    } catch (e) {
      console.log(`     click err: ${e.message.slice(0, 80)}`);
    }
    await delay(2800);
  });

  // 2) Menyn vid luckan — ForberedKvallen Meny-fliken med det samiska köket valt
  await capture(fmt, 'meny-samiskt-kok', async (page) => {
    // Sätt kök till samiskt — detta påverkar menyraderna som visas
    await page.evaluate(() => {
      const w = window;
      if (w.__nxSetSim && w.__nxSimState) {
        const s = w.__nxSimState;
        w.__nxSetSim({ ...s, economy: { ...s.economy, foodtruckCuisine: 'samiskt' } });
      }
    });
    await delay(700);
    // Klicka Meny och satsningar-fliken i den auto-mountade prep-overlayn
    try {
      await page.locator('[data-tab="meny"], [data-testid*="prep-tab-meny"]').first().click({ timeout: 2000 });
    } catch {
      // Fallback: klicka på text innehåller "Meny"
      try {
        await page.getByText(/Meny/i).first().click({ timeout: 2000 });
      } catch (e) {
        console.log(`     meny-click: ${e.message.slice(0, 60)}`);
      }
    }
    await delay(800);
  });
}

writeFileSync(resolve(OUT, 'observations.json'), JSON.stringify(observations, null, 2));
console.log(`\n${observations.length} observations in ${resolve(OUT, 'observations.json')}`);
await browser.close();
