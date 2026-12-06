#!/usr/bin/env node
// ORDER 350I-M — skärmdumpar av varje feature, en bild per rapport.

import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT_DIR = resolve(FRONTEND, '..', 'documentation/architecture/img');
mkdirSync(OUT_DIR, { recursive: true });
const VIEWPORT = { width: 1920, height: 1080 };

async function startVite() {
  const proc = spawn('npx', ['vite', '--port', '5173', '--strictPort'], {
    cwd: FRONTEND, stdio: ['ignore', 'pipe', 'pipe']
  });
  proc.stdout.on('data', () => {});
  proc.stderr.on('data', () => {});
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    if (proc.exitCode !== null) throw new Error('vite exited early');
    try { const r = await fetch('http://localhost:5173/'); if (r.ok || r.status === 304) return proc; } catch { /* not up */ }
    await delay(500);
  }
  throw new Error('vite timeout');
}

async function startProvFoodtruck(context) {
  const page = await context.newPage();
  await page.setViewportSize(VIEWPORT);
  await page.goto('http://localhost:5173/?prov=1#playtest=1', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="prov-begin"]', { timeout: 30000 });
  await page.click('[data-testid="prov-begin"]');
  await page.waitForFunction(() => typeof window.__nxSimDispatch === 'function', null, { timeout: 60000 });
  await delay(3000);
  // Stäng morning-review-kortet om det finns, så det inte täcker menyn.
  await delay(2000);
  for (let i = 0; i < 6; i++) {
    const closed = await page.locator('[data-testid="morning-review-next"]').click({ timeout: 1000, force: true }).then(() => true).catch(() => false);
    if (!closed) break;
    await delay(400);
  }
  return page;
}

async function openFromMenu(page, itemTestId) {
  await page.locator('[data-testid="menu-button"]').click({ force: true });
  await delay(500);
  try {
    await page.locator(`[data-testid="${itemTestId}"]`).waitFor({ state: 'visible', timeout: 5000 });
    await page.locator(`[data-testid="${itemTestId}"]`).click({ force: true });
    await delay(1200);
    return true;
  } catch (err) {
    console.error(`FAIL: menu item ${itemTestId} not visible — ${err.message}`);
    return false;
  }
}

async function shot(page, fname) {
  const out = resolve(OUT_DIR, fname);
  await page.screenshot({ path: out, fullPage: false });
  console.log('saved', out);
}

const vite = await startVite();
const browser = await chromium.launch();
const context = await browser.newContext();

try {
  // 350K — Dagens vin (öppnas från menyn).
  {
    const page = await startProvFoodtruck(context);
    await openFromMenu(page, 'menu-dagens-vin');
    await shot(page, 'order350k-dagens-vin.png');
    await page.close();
  }

  // 350I — Portföljen (öppnas från menyn, medaljer injicerade).
  {
    const page = await startProvFoodtruck(context);
    await page.evaluate(() => {
      const w = window;
      if (w.__nxSimState) {
        w.__nxSimState.medals = { stensota: 'silver', metodkoket: 'silver', kalastorget: 'brons' };
      }
    });
    await delay(200);
    await openFromMenu(page, 'menu-portfolio');
    await shot(page, 'order350i-portfolio.png');
    await page.close();
  }

  // 350L — Kunskapsstegen (kräver silver i två paviljonger).
  {
    const page = await startProvFoodtruck(context);
    await page.evaluate(() => {
      const w = window;
      if (w.__nxSimState) {
        w.__nxSimState.medals = { stensota: 'silver', metodkoket: 'silver' };
      }
    });
    await delay(200);
    await openFromMenu(page, 'menu-kunskapsstegen');
    await shot(page, 'order350l-kunskapsstegen.png');
    await page.close();
  }

  // 350J — Förlopp via Måltidens hus > Stensöta öva. Testid "open-house".
  {
    const page = await startProvFoodtruck(context);
    await page.locator('[data-testid="open-house"]').first().click({ force: true, timeout: 5000 }).catch(() => {});
    await delay(800);
    await page.locator('[data-testid="practice-stensota"]').click({ force: true, timeout: 5000 }).catch(() => {});
    await delay(2000);
    await shot(page, 'order350j-forlopp.png');
    await page.close();
  }

  // 350M — 350E städning: TruckSpotPicker visar Torgets veckoavgift + "Vidare"-knappen på recensionskortet.
  {
    const page = await context.newPage();
    await page.setViewportSize(VIEWPORT);
    await page.goto('http://localhost:5173/?prov=1#playtest=1', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="prov-begin"]', { timeout: 30000 });
    await page.click('[data-testid="prov-begin"]');
    await page.waitForFunction(() => typeof window.__nxSimDispatch === 'function', null, { timeout: 60000 });
    await delay(5000);
    await shot(page, 'order350m-stadning.png');
    await page.close();
  }

} finally {
  await browser.close();
  await new Promise((r) => { vite.on('exit', r); vite.kill('SIGTERM'); setTimeout(() => { vite.kill('SIGKILL'); r(); }, 3000); });
}
