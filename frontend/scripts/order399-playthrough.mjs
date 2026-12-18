// ORDER 399 Del 4 §3 — spela igenom en vecka i synlig Chrome, kunskapsvägen
// och genvägen. Skärmbild per dag: förberedelsen, kvällen, bokslutet.
// Lista observationer: vad går sönder, saknas, ser fel ut eller är svårt att förstå.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order399/playthrough');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;
const observations = [];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });

async function playthrough(path /* 'kunskap' | 'genvag' */) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => observations.push({ path, kind: 'pageerror', text: e.message.slice(0, 200) }));

  async function shot(name) { try { await page.screenshot({ path: resolve(OUT, `${path}-${name}.png`), timeout: 4000 }); console.log('  ✓', `${path}-${name}.png`); } catch (e) { console.log('  ✗', `${path}-${name}.png`, e.message.slice(0, 80)); observations.push({ path, kind: 'shot-failed', name, text: e.message.slice(0, 100) }); } }

  // Starta foodtruck direkt via playtest-URL (efter K-fixen fungerar detta)
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(5000);

  // Kunskapsvägen = medalj + torget; genvägen = no medal + magasinsgatan
  if (path === 'kunskap') {
    // Ge bronsmedalj så business-starten blir kunskapsvägen (tookShortcut=false)
    await page.evaluate(() => {
      const w = window;
      if (w.__nxSetSim && w.__nxSimState) {
        const s = w.__nxSimState;
        w.__nxSetSim({ ...s, medals: { stensota: 'brons' }, introduction: { practiced: true, bestExamCorrect: 6 }, economy: { ...s.economy, tookShortcut: false, truckSpot: 'torget' } });
      }
    });
    await delay(1500);
  }
  // För genvägen: default state efter K-fixen är redan tookShortcut=true och truckSpot=magasinsgatan. OK.

  await shot('day-00-start');

  // Loopa över en vecka (7 dagar), ta skärmbild per fas
  for (let d = 1; d <= 3; d++) {
    const dayState = await page.evaluate(() => {
      const s = window.__nxSimState;
      return s ? { day: s.day.dayNumber, period: s.day.period, weekday: null, rep: s.reputation, cash: s.cash } : null;
    });
    console.log(`day ${d}:`, JSON.stringify(dayState));

    // Förberedelse-skärmbild (morgon)
    await shot(`day-${String(d).padStart(2, '0')}-01-forberedelse`);

    // Öppna för kvällen via prep-overlay-knappen
    const opened = await page.evaluate(() => {
      const btn = document.querySelector('[data-testid="prep-open"]') || document.querySelector('[data-testid="start-service"]');
      if (btn && !btn.disabled) { btn.click(); return true; }
      return false;
    });
    if (!opened) {
      observations.push({ path, kind: 'cant-open', day: d, text: 'ingen Öppna-knapp hittades' });
      // try close-day as fallback
      const closed = await page.evaluate(() => {
        const btn = document.querySelector('[data-testid="close-day"]');
        if (btn) { btn.click(); return true; }
        return false;
      });
      if (!closed) break;
    }
    await delay(1500);

    // TICK_SECONDS=0,2 → varje TICK ger 0,2 sim-sek. Service (600 sim-sek)
    // kräver 3000 ticks. 4000 ticks = 800 sim-sek, tar oss genom hela servicen.
    await page.evaluate(() => {
      const d = window.__nxSimDispatch;
      if (d) { for (let i = 0; i < 4000; i++) d({ type: 'TICK', dt: 0.2 }); }
    });
    await delay(1000);

    // Kvällen-skärmbild (bör nu vara i 'evening'-period)
    await shot(`day-${String(d).padStart(2, '0')}-02-kvallen`);

    // END_EVENING + vänta ut evening (240 sim-sek = 1200 ticks) + rollover
    await page.evaluate(() => {
      const d = window.__nxSimDispatch;
      if (d) {
        d({ type: 'END_EVENING' });
        for (let i = 0; i < 2000; i++) d({ type: 'TICK', dt: 0.2 });
      }
    });
    await delay(1500);

    // Bokslut-skärmbild (nu bör vi vara på nästa morgon)
    await shot(`day-${String(d).padStart(2, '0')}-03-bokslut`);
  }

  await ctx.close();
}

try {
  console.log('=== KUNSKAPSVÄGEN ===');
  await playthrough('kunskap');
  console.log('=== GENVÄGEN ===');
  await playthrough('genvag');
} finally {
  await browser.close();
}

writeFileSync(resolve(OUT, 'observations.json'), JSON.stringify(observations, null, 2));
console.log(`\n${observations.length} observations logged to ${resolve(OUT, 'observations.json')}`);
