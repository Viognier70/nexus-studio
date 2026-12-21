// ORDER 403 Del 1C/D (Anders 2026-12-20) — skärmbilder bokslut + sälja i 4 format.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE = process.argv[2] || 'after';
const OUT = resolve(HERE, `../reports/order403/del1cd-${PHASE}`);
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

for (const fmt of FORMATS) {
  console.log(`\n=== ${fmt.name} ===`);
  const ctx = await browser.newContext({ viewport: { width: fmt.w, height: fmt.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(4000);

  // 1) Sälja-fliken i Hyttebanken via D18-demo
  await page.evaluate(() => { const w = window; if (w.__nxShowD18) w.__nxShowD18('bank'); });
  await delay(600);
  await page.locator('[data-testid="d18-bank-tab-sell"]').dispatchEvent('click').catch(() => {});
  await delay(500);
  await page.screenshot({ path: resolve(OUT, `${fmt.name}-salja.png`) });
  console.log(`  ✓ ${fmt.name}-salja.png`);

  await ctx.close();
}

await browser.close();
console.log('\nKlart.');
