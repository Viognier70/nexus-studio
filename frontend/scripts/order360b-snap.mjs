// ORDER 360B — screenshot av den nya startsidan och den utökade sidan Spelets regler.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order360b');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => { try { localStorage.setItem('nexus.lang', 'sv'); localStorage.setItem('nexus.openingSeen', '1'); } catch { } });
const page = await ctx.newPage();

page.on('pageerror', (e) => console.error('PAGE:', e.message));

try {
  await page.goto(`${URL}/#playtest=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid=start-screen]', { timeout: 30000 });
  await delay(600);
  await page.screenshot({ path: resolve(OUT, '01-startsidan-framing.png'), fullPage: true });
  console.log('startsidan sparad');

  // Engelsk vy
  await ctx.addInitScript(() => { try { localStorage.setItem('nexus.lang', 'en'); } catch { } });
  const pageEn = await ctx.newPage();
  await pageEn.goto(`${URL}/#playtest=1`, { waitUntil: 'domcontentloaded' });
  await delay(800);
  await pageEn.screenshot({ path: resolve(OUT, '01b-startsidan-en.png'), fullPage: true });
  console.log('engelska sparad');

  // Snappa Spelets regler från menyn: ny spelare → regelkortet visas direkt
  // (card-mode). Starta ett nytt spel och väntar på rules-card.
  await page.click('[data-testid=new-game]');
  await page.waitForSelector('[data-testid=register-screen]');
  await page.fill('[data-testid=register-name]', 'Snapspelaren');
  await page.click('[data-testid=register-research-no]').catch(() => {});
  await page.click('[data-testid=register-sign]');
  await delay(1500);
  for (let i = 0; i < 20; i++) {
    const op = await page.$('[data-testid=opening]');
    if (!op) break;
    const sk = await page.$('[data-testid=opening-skip]');
    if (sk) await sk.click({ force: true }).catch(() => {});
    else await op.click({ force: true }).catch(() => {});
    await delay(500);
  }
  await page.waitForSelector('[data-testid=rules-card]', { timeout: 20000 });
  await delay(400);
  await page.screenshot({ path: resolve(OUT, '02-regelkortet-dag1.png'), fullPage: false });
  console.log('regelkortet dag 1 sparad');

  // Stäng regelkortet och öppna sidan Spelets regler från menyn
  await page.click('[data-testid=rules-close]');
  await delay(500);
  for (let i = 0; i < 5; i++) {
    const m = await page.$('[data-testid=mentor-skip]');
    if (!m) break;
    await m.click().catch(() => {});
    await delay(300);
  }
  // Öppna menyn och Spelets regler
  const menuBtn = await page.$('[data-testid=open-menu]');
  if (menuBtn) {
    await menuBtn.click();
    await delay(300);
    const rulesItem = await page.$('[data-testid=menu-rules]');
    if (rulesItem) await rulesItem.click();
    await delay(600);
  }
  await page.screenshot({ path: resolve(OUT, '03-spelets-regler.png'), fullPage: true });
  console.log('spelets regler sparad');
} catch (e) {
  console.error('ERROR:', e.message);
  await page.screenshot({ path: resolve(OUT, 'error.png') }).catch(() => {});
}

await browser.close();
process.exit(0);
