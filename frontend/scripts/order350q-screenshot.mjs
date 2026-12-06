#!/usr/bin/env node
// ORDER 350Q — skärmdump av menyvalet.

import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, '..', 'documentation/architecture/img/order350q-menuvalet.png');
mkdirSync(dirname(OUT), { recursive: true });

async function startVite() {
  const proc = spawn('npx', ['vite', '--port', '5173', '--strictPort'], { cwd: FRONTEND, stdio: ['ignore', 'pipe', 'pipe'] });
  proc.stdout.on('data', () => {}); proc.stderr.on('data', () => {});
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    try { const r = await fetch('http://localhost:5173/'); if (r.ok || r.status === 304) return proc; } catch {}
    await delay(500);
  }
  throw new Error('vite timeout');
}

const vite = await startVite();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

try {
  await page.goto('http://localhost:5173/?prov=1#playtest=1', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="prov-begin"]', { timeout: 30000 });
  await page.click('[data-testid="prov-begin"]');
  await page.waitForFunction(() => typeof window.__nxSimDispatch === 'function', null, { timeout: 60000 });
  await delay(3000);
  // Lägg in medaljer så flera rader är upplåsta.
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimState) {
      w.__nxSimState.medals = { stensota: 'silver', metodkoket: 'silver', kalastorget: 'brons', maltidbiblioteket: 'brons' };
    }
  });
  await delay(300);
  // Stäng morning-review om det finns.
  for (let i = 0; i < 6; i++) {
    const closed = await page.locator('[data-testid="morning-review-next"]').click({ timeout: 1000, force: true }).then(() => true).catch(() => false);
    if (!closed) break;
    await delay(400);
  }
  await page.locator('[data-testid="menu-button"]').click({ force: true });
  await delay(500);
  await page.locator('[data-testid="menu-menu-picker"]').waitFor({ state: 'visible', timeout: 5000 });
  await page.locator('[data-testid="menu-menu-picker"]').click({ force: true });
  await delay(800);
  // Lägg in ett par rader för att visa valta-state.
  await page.locator('[data-testid="menu-row-vagnen-allergener-toggle"]').click({ force: true }).catch(() => {});
  await delay(300);
  await page.locator('[data-testid="menu-row-vagnen-surdeg-toggle"]').click({ force: true }).catch(() => {});
  await delay(400);
  await page.screenshot({ path: OUT, fullPage: false });
  console.log('saved', OUT);
} finally {
  await browser.close();
  await new Promise((r) => { vite.on('exit', r); vite.kill('SIGTERM'); setTimeout(() => { vite.kill('SIGKILL'); r(); }, 3000); });
}
