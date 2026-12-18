// ORDER 399 Del 4 K — playtest-läget blockerar inköp/satsningar.
// `#playtest=1&business=foodtruck` ska öppna en spelbar foodtruck-morgon.
import { setTimeout as delay } from 'node:timers/promises';
const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
    localStorage.setItem('nexus.lang', 'sv');
  } catch {}
});
const page = await ctx.newPage();
async function shot(name) { try { await page.screenshot({ path: `reports/order399/${name}.png`, timeout: 4000 }); } catch {} }

page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE_ERROR:', m.text().slice(0, 200)); });

await page.goto(`http://localhost:5173/#playtest=1&business=foodtruck`);
await delay(5000);
const check = await page.evaluate(() => ({
  bc: window.__nxSimState?.economy?.businessClass,
  cui: window.__nxSimState?.economy?.foodtruckCuisine,
  truckSpot: window.__nxSimState?.economy?.truckSpot,
  hasPrep: !!document.querySelector('[data-testid="prep-overlay"]'),
  hasNewGame: !!document.querySelector('[data-testid="new-game"]'),
}));
console.log('Initial check:', JSON.stringify(check));
await shot('repro-K-01-initial');

console.log('--- Click Inköp tab ---');
try {
  await page.locator('[data-testid="prep-tab-inkop"]').click({ timeout: 8000 });
  console.log('Inköp OK');
  await delay(800);
  await shot('repro-K-02-inkop');
  const step = page.locator('.nx-prep-buy-step').first();
  if (await step.isVisible({ timeout: 2000 })) { await step.click(); console.log('step clicked'); await delay(500); }
} catch (e) { console.log('Inköp FAIL:', e.message.slice(0, 300)); }

console.log('--- Click Meny tab ---');
try {
  await page.locator('[data-testid="prep-tab-meny"]').click({ timeout: 8000 });
  console.log('Meny OK');
  await delay(800);
  await shot('repro-K-03-meny');
  const satsn = page.locator('.nx-prep-ven-row').first();
  if (await satsn.isVisible({ timeout: 2000 })) { await satsn.click(); console.log('satsning clicked'); await delay(500); }
} catch (e) { console.log('Meny FAIL:', e.message.slice(0, 300)); }

await browser.close();
