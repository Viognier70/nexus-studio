// ORDER 393 Del 4 (Anders 2026-12-17) — skärmbilder för 391-leveransen i båda
// storlekarna (1280×720 och 1024×600), filer prefixade 391-.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT_1280 = resolve(FRONTEND, 'reports/order391/1280x720');
const OUT_1024 = resolve(FRONTEND, 'reports/order391/1024x600');
mkdirSync(OUT_1280, { recursive: true });
mkdirSync(OUT_1024, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false, args: ['--no-sandbox', '--disable-gpu-sandbox'] });

async function captureAll(viewport, outDir) {
  const ctx = await browser.newContext({ viewport });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('nexus.lang', 'sv'); localStorage.removeItem('nexus.openingSeen'); } catch {}
  });
  const page = await ctx.newPage();

  async function shot(name) {
    const p = resolve(outDir, `${name}.png`);
    try {
      await page.screenshot({ path: p, fullPage: false, timeout: 15000 });
      console.log(`  ✓ ${viewport.width}×${viewport.height} ${name}.png`);
    } catch (e) {
      console.warn(`  ✗ ${name}: ${e.message?.slice(0, 120)}`);
    }
  }

  async function closeOverlays() {
    for (const id of ['prep-close', 'reviews-close', 'history-close', 'menu-picker-close']) {
      try {
        const el = page.getByTestId(id).first();
        if (await el.isVisible({ timeout: 300 }).catch(() => false)) {
          await el.click({ timeout: 800 }).catch(() => {});
          await delay(200);
        }
      } catch {}
    }
    await page.evaluate(() => { const w = window; if (w.__nxShowPrep) w.__nxShowPrep(null); });
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape').catch(() => {}); await delay(120); }
  }

  async function clickTestId(id, opts = {}) {
    try { await page.getByTestId(id).first().click({ timeout: opts.timeout ?? 4000 }); return true; } catch { return false; }
  }

  // Init
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(2500);
  await page.evaluate(() => { const w = window; if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan'); });
  await delay(900);
  await closeOverlays();

  // 391A — Satsningar-panelen i förberedelsen. Öppna ForberedKvallen
  // (D14b) och byt till meny-fliken där SatsningarPanel renderas.
  // Trigger: "Förbered kvällen" knappen längst ner i morgonvyn.
  // __nxShowPrep är dev-hook som öppnar prep-overlay direkt på en fliken.
  await page.evaluate(() => { const w = window; if (w.__nxShowPrep) w.__nxShowPrep('meny'); });
  await delay(900);
  try {
    const panel = await page.getByTestId('satsningar-panel');
    if (await panel.isVisible().catch(() => false)) await panel.scrollIntoViewIfNeeded();
  } catch {}
  await shot('391-01-satsningar-panel');

  // 391E — MenyPicker (Menyn vid luckan) med alkohol-noten. Nås via top-right-menyn.
  await closeOverlays();
  await delay(300);
  await clickTestId('menu-button', { timeout: 2000 });
  await delay(300);
  await clickTestId('menu-menu-picker', { timeout: 2000 });
  await delay(600);
  await shot('391-02-menu-picker');

  // Grythyttans Dagblad — öppna via TopRightMenu
  await closeOverlays();
  await clickTestId('menu-button', { timeout: 2000 });
  await delay(300);
  await clickTestId('menu-reviews', { timeout: 2000 });
  await delay(700);
  await shot('391-03-dagbladet');

  // Historiken
  await closeOverlays();
  await clickTestId('menu-button', { timeout: 2000 });
  await delay(300);
  await clickTestId('menu-history', { timeout: 2000 });
  await delay(700);
  await shot('391-04-historiken');

  // Radarn — under service. start=dinner15 hoppar direkt till middagen.
  await closeOverlays();
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck&start=dinner15`);
  await delay(5000);
  // Tick framåt så radar-prickar syns (byn börjar gå mot vagnen/rivaler).
  await page.evaluate(() => {
    const w = window;
    if (w.__nxTickFwd) w.__nxTickFwd(90);
  });
  await delay(1500);
  await closeOverlays();
  await shot('391-05-radar-byten');

  await ctx.close();
}

try {
  await captureAll({ width: 1280, height: 720 }, OUT_1280);
  await captureAll({ width: 1024, height: 600 }, OUT_1024);
} finally {
  await browser.close();
}
