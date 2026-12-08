// ORDER 360M — snap av dra-släpp i förloppet, ämnesval före övningen och summering efter prov.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, readFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order360m');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;

const Q = resolve(FRONTEND, 'src/strategic/content/questions');
const qmeta = JSON.parse(readFileSync(resolve(Q, 'bank.meta.json'), 'utf8')).questions;
const correctByPrompt = new Map();
for (const file of ['bank.text.sv.draft.json', 'bank.text.en.json']) {
  const texts = JSON.parse(readFileSync(resolve(Q, file), 'utf8')).texts;
  for (const m of qmeta) if (texts[m.id]) correctByPrompt.set(texts[m.id].prompt.trim(), m.correctIndex);
}

const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); localStorage.setItem('nexus.openingSeen', '1'); } catch { } });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('PAGE:', e.message));

try {
  await page.goto(`${URL}/#playtest=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid=start-screen]', { timeout: 20000 });
  await page.click('[data-testid=new-game]');
  await page.waitForSelector('[data-testid=register-screen]');
  await page.fill('[data-testid=register-name]', 'Snapspelaren');
  await page.click('[data-testid=register-research-no]').catch(() => {});
  await page.click('[data-testid=register-sign]');
  await delay(1200);
  for (let i = 0; i < 20; i++) {
    const op = await page.$('[data-testid=opening]');
    if (!op) break;
    const sk = await page.$('[data-testid=opening-skip]');
    if (sk) await sk.click({ force: true }).catch(() => {});
    else await op.click({ force: true }).catch(() => {});
    await delay(400);
  }
  for (let i = 0; i < 3; i++) {
    const r = await page.$('[data-testid=rules-close]');
    if (r) { await r.click().catch(() => {}); await delay(300); }
    else break;
  }
  await page.waitForSelector('[data-testid=day-action-bar]', { timeout: 20000 });
  for (let i = 0; i < 5; i++) {
    const m = await page.$('[data-testid=mentor-skip]');
    if (!m) break;
    await m.click().catch(() => {});
    await delay(300);
  }
  await page.click('[data-testid=open-house]');
  await delay(500);
  const hi = await page.$('[data-testid=house-intro-continue]');
  if (hi) { await hi.click(); await delay(400); }
  // Klicka Öva Stensöta
  await page.click('[data-testid=practice-stensota]');
  await delay(500);
  // Ämnesvalet
  await page.screenshot({ path: resolve(OUT, '01-amnesval-ova.png'), fullPage: true });
  console.log('01 saved (practice-start)');
  await page.click('[data-testid=practice-start-begin]');
  await delay(500);
  // Nu är vi på fråga 1. Om det är ett förlopp — snapa dra-släpp.
  const ord = await page.$('[data-testid=ordning-card]');
  if (ord) {
    await page.screenshot({ path: resolve(OUT, '02-dra-slapp.png'), fullPage: true });
    console.log('02 saved (ordning drag)');
  } else {
    await page.screenshot({ path: resolve(OUT, '02-forsta-fraga.png'), fullPage: true });
    console.log('02 saved (first question — not ordning this time)');
  }
} catch (e) {
  console.error('ERROR:', e.message);
}

await browser.close();
process.exit(0);
