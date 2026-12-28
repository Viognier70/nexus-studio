// ORDER 413 Punkt 2 (Anders 2026-12-28) — tre vy-shots för före/efter-
// jämförelse i rapporten. Byn (nivå V, 900 m) · kvällen (service 18:00)
// · jordgloben (mitt i vyn). Shots görs mot vite preview.

import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SUFFIX = process.env.SUFFIX ?? 'efter';
const OUT = resolve(HERE, '../reports/order413/punkt2-prestanda');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

async function openContext() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
  });
  const page = await ctx.newPage();
  return { ctx, page };
}

async function dismissIntro(page) {
  try {
    const rulesClose = page.locator('[data-testid="rules-close"]').first();
    await rulesClose.waitFor({ state: 'visible', timeout: 4000 });
    await rulesClose.click();
    await page.waitForTimeout(400);
  } catch {}
}

async function shotByn() {
  const { ctx, page } = await openContext();
  await page.goto(`http://127.0.0.1:${PORT}/#playtest=1&business=restaurant`);
  await page.waitForTimeout(3500);
  // Öppna verksamheten om namnet ännu inte är satt.
  try {
    const nameInput = page.locator('input[placeholder*="Verksamhetens namn"]').first();
    if (await nameInput.count() > 0) {
      await nameInput.fill('Testrestaurang');
      await page.waitForTimeout(300);
      const open = page.locator('button:has-text("Öppna verksamheten")').first();
      await open.click();
      await page.waitForTimeout(1500);
    }
  } catch {}
  await dismissIntro(page);
  await page.waitForTimeout(500);
  await page.keyboard.press('v');
  await page.waitForTimeout(3000);
  await page.screenshot({ path: resolve(OUT, `byn-${SUFFIX}.png`) });
  console.log(`byn-${SUFFIX}.png`);
  await ctx.close();
}

async function shotKvallen() {
  const { ctx, page } = await openContext();
  await page.goto(`http://127.0.0.1:${PORT}/#playtest=1&business=restaurant&start=dinner15&seed=42`);
  await page.waitForTimeout(3500);
  // Fyll "Din verksamhet"-namn + öppna, så scenen hamnar i service.
  try {
    const nameInput = page.locator('input[placeholder*="Verksamhetens namn"]').first();
    if (await nameInput.count() > 0) {
      await nameInput.fill('Testrestaurang');
      await page.waitForTimeout(300);
      const open = page.locator('button:has-text("Öppna verksamheten")').first();
      await open.click();
      await page.waitForTimeout(1500);
    }
  } catch {}
  await dismissIntro(page);
  await page.waitForTimeout(3000);
  await page.screenshot({ path: resolve(OUT, `kvallen-${SUFFIX}.png`) });
  console.log(`kvallen-${SUFFIX}.png`);
  await ctx.close();
}

async function shotJordgloben() {
  const { ctx, page } = await openContext();
  await page.goto(`http://127.0.0.1:${PORT}/#playtest=1&business=foodtrucken`);
  await page.waitForTimeout(3500);
  // Stäng ev. D18-inledning (nu kopplad till flödet) via d18-skip.
  const skip = page.locator('[data-testid="d18-skip"]').first();
  if (await skip.count() > 0) { await skip.click(); await page.waitForTimeout(800); }
  await dismissIntro(page);
  // Måltidens hus → intro → Stensöta → Snurra jordgloben
  const hus = page.locator('[data-testid="menu-rail-hus"]').first();
  await hus.waitFor({ state: 'visible', timeout: 15000 });
  await hus.click();
  await page.waitForTimeout(900);
  const intro = page.locator('[data-testid="house-intro-continue"]').first();
  if (await intro.count() > 0) { await intro.click(); await page.waitForTimeout(700); }
  const ova = page.locator('[data-testid="md1-practice-stensota"]').first();
  await ova.waitFor({ state: 'visible', timeout: 6000 });
  await ova.click();
  await page.waitForTimeout(800);
  const glob = page.locator('[data-testid="practice-open-jordglob"]').first();
  await glob.waitFor({ state: 'visible', timeout: 6000 });
  await glob.click();
  await page.waitForTimeout(2000);
  await page.screenshot({ path: resolve(OUT, `jordgloben-${SUFFIX}.png`) });
  console.log(`jordgloben-${SUFFIX}.png`);
  await ctx.close();
}

await shotByn();
await shotKvallen();
await shotJordgloben();
await browser.close();
