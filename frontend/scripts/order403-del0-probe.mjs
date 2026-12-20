// Debug: open page, log DOM state after load.
import { setTimeout as delay } from 'node:timers/promises';
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;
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
await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
await delay(4000);
const state = await page.evaluate(() => {
  const ids = ['prep-overlay', 'prep-tab-meny', 'prep-tab-lager', 'prep-nav-bank', 'prep-nav-house'];
  const found = {};
  for (const id of ids) {
    const el = document.querySelector(`[data-testid="${id}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      found[id] = { tag: el.tagName, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, visibility: s.visibility, display: s.display, opacity: s.opacity };
    } else {
      found[id] = null;
    }
  }
  return found;
});
console.log(JSON.stringify(state, null, 2));
// Prova faktisk click
try {
  await page.locator('[data-testid="prep-nav-bank"]').click({ timeout: 5000, force: true });
  console.log('click OK');
} catch (e) {
  console.log('click ERR:', e.message.slice(0, 120));
}
await delay(1200);
const d18 = await page.evaluate(() => !!document.querySelector('[data-testid="d18-hyttebanken"]'));
console.log('d18-hyttebanken appeared:', d18);
await delay(1500);
await ctx.close();
await browser.close();
