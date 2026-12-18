// ORDER 401 Del 6 — genomspelning: inledning → Måltidens hus → prov → bank →
// första kvällen i foodtrucken, på dator + telefon.
// Just nu finns UI-byggen inte för inledningen eller bankens flikar; vi
// dokumenterar vad som FAKTISKT syns i spelet idag per format.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order401/playthrough');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const DEVICES = [
  { name: 'dator-1280x720', w: 1280, h: 720 },
  { name: 'telefon-390x844', w: 390, h: 844 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const observations = [];

for (const dev of DEVICES) {
  console.log(`\n=== ${dev.name} ===`);
  const ctx = await browser.newContext({ viewport: { width: dev.w, height: dev.h } });
  await ctx.addInitScript(() => {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => observations.push({ device: dev.name, pageerror: e.message.slice(0, 120) }));
  async function shot(step, label) {
    const file = resolve(OUT, `${dev.name}-${step}.png`);
    try { await page.screenshot({ path: file, timeout: 4000 }); console.log(`  ✓ ${step} — ${label}`); }
    catch (e) { console.log(`  ✗ ${step}: TO`); observations.push({ device: dev.name, step, error: 'shot-TO' }); }
    observations.push({ device: dev.name, step, label, file: `reports/order401/playthrough/${dev.name}-${step}.png` });
  }

  // 01 — startskärmen "Nexus"-kortet
  await page.goto(`${URL_BASE}/#playtest=1`);
  await delay(3500);
  await shot('01-startskarm', 'Nexus startskärm (nuvarande NameEntryOverlay)');

  // 02 — klick Nytt spel
  try {
    await page.evaluate(() => { const b = document.querySelector('[data-testid="new-game"]'); if (b) b.click(); });
    await delay(1500);
  } catch {}
  await shot('02-nyttspel-registrering', 'Registreringssida (platshållare)');

  // 03 — foodtruck direkt (K-fixen)
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(3500);
  await shot('03-foodtruck-prep', 'ForberedKvallen efter K-fixen');

  // 04 — rensa cuisine för att visa hjulet
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSetSim && w.__nxSimState) {
      const s = w.__nxSimState;
      w.__nxSetSim({ ...s, economy: { ...s.economy, foodtruckCuisine: null, tookShortcut: true, genvagAcknowledged: true } });
    }
  });
  await delay(1000);
  await shot('04-hjul-vila', 'Hjulet i vila (D18 bild 11)');

  await page.evaluate(() => { const b = document.querySelector('[data-testid="wheel-spin-start"]'); if (b) b.click(); });
  await delay(600);
  await shot('05-hjul-snurrar', 'Hjulet snurrar (D18 bild 12)');

  await delay(1700);
  await shot('06-hjul-resultat', 'Hjulet resultat (D18 bild 13)');

  // 07 — accept och tillbaka till prep
  await page.evaluate(() => { const b = document.querySelector('[data-testid="wheel-accept"]'); if (b) b.click(); });
  await delay(1500);
  await shot('07-tillbaka-prep', 'Tillbaka till prep efter kök valt');

  // 08 — RECORD_BANK_VISIT för att testa bankLastOffer
  await page.evaluate(() => {
    const w = window;
    const d = w.__nxSimDispatch;
    if (d) d({ type: 'RECORD_BANK_VISIT' });
  });
  await delay(500);
  const bankSnap = await page.evaluate(() => {
    const s = window.__nxSimState;
    return s?.economy?.bankLastOffer ?? null;
  });
  observations.push({ device: dev.name, step: '08-bankLastOffer', snapshot: bankSnap });
  console.log(`  i bankLastOffer: ${JSON.stringify(bankSnap)}`);

  await ctx.close();
}

writeFileSync(resolve(OUT, 'observations.json'), JSON.stringify(observations, null, 2));
console.log(`\n${observations.length} observations in ${resolve(OUT, 'observations.json')}`);
await browser.close();
