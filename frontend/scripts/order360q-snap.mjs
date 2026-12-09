// ORDER 360Q — snap av Byn minns-vyn.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order360q');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); localStorage.setItem('nexus.openingSeen', '1'); } catch { } });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('PAGE:', e.message));

try {
  await page.goto(`${URL}/?prov#playtest=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid=prov-begin]');
  await page.click('[data-testid=prov-begin]');
  await delay(3000);
  const accept = await page.waitForSelector('[data-testid=wheel-accept]', { timeout: 10000 }).catch(() => null);
  if (accept) { await accept.click(); await delay(500); }
  const nameIn = await page.$('.business-name-card input[type=text]');
  if (nameIn) { await nameIn.fill('Testvagnen'); const sub = await page.$('.business-name-card button[type=submit]:not(:disabled)'); if (sub) await sub.click(); await delay(1000); }
  for (let i = 0; i < 5; i++) {
    const mn = await page.$('[data-testid=mentor-close-unlocked], [data-testid=mentor-close], [data-testid=mentor-skip]');
    if (!mn) break;
    await mn.click().catch(() => {});
    await delay(400);
  }
  const menuBtn = await page.$('[data-testid=open-menu]');
  if (menuBtn) { await menuBtn.click(); await delay(300); }
  const vm = await page.$('[data-testid=menu-village-memory]');
  if (vm) { await vm.click(); await delay(600); }
  await page.screenshot({ path: resolve(OUT, '01-byn-minns.png'), fullPage: true });
  console.log('01 saved');
} catch (e) {
  console.error('ERROR:', e.message);
}

await browser.close();
process.exit(0);
