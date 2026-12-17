// Debug state check
import { setTimeout as delay } from 'node:timers/promises';
const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(`http://localhost:5180/#playtest=1&business=foodtruck`);
await delay(3000);
const info = await page.evaluate(() => {
  const w = window;
  const s = w.__nxGetState?.() ?? null;
  return s ? {
    businessClass: s.businessClass,
    period: s.day?.period,
    economyBc: s.economy?.businessClass,
    tab: document.querySelector('[data-testid="prep-overlay"]')?.textContent?.slice(0,80) ?? 'no-prep'
  } : { noState: true };
});
console.log(JSON.stringify(info));
await browser.close();
