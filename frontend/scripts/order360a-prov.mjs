// ORDER 360A — snabbrepro: använd ?prov=foodtruck för att hoppa direkt till
// foodtrucken (prov/provState.ts). Om det går att öppna servicen utan att låsa
// vet vi att felet sitter i övergången LADDER_TAKE → foodtruck, inte i själva
// foodtrucken.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order360a');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;
const W = 1440, H = 900;

const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const report = { url: URL, viewport: `${W}×${H}`, steps: [], errors: [], ok: false };
const t0 = Date.now();
const step = (name, extra = {}) => { const e = { name, t: Math.round((Date.now() - t0) / 1000), ...extra }; report.steps.push(e); console.log(`[${e.t}s] ${name}`, extra); };

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => { try { localStorage.setItem('nexus.lang', 'sv'); localStorage.setItem('nexus.openingSeen', '1'); } catch { } });
const page = await ctx.newPage();
page.on('pageerror', (e) => { report.errors.push({ kind: 'page', msg: String(e.message) }); console.error('PAGE ERR:', e.message); });
page.on('console', (m) => { if (m.type() === 'error') { report.errors.push({ kind: 'console', msg: m.text() }); console.error('CON ERR:', m.text()); } });

const shot = async (name) => { const p = resolve(OUT, `prov-${name}.png`); await page.screenshot({ path: p }); const last = report.steps.at(-1); if (last) last.shot = `prov-${name}.png`; };

try {
  await page.goto(`${URL}/?prov#playtest=1`, { waitUntil: 'domcontentloaded' });
  await delay(2000);
  step('prov-start');
  await shot('01-provstart');

  // ProvStart har foodtruck som default. Klicka Börja-knappen.
  await page.waitForSelector('[data-testid=prov-begin]', { timeout: 10000 });
  await page.click('[data-testid=prov-begin]');
  step('prov-begin-clicked');
  await delay(3000);
  await shot('02-after-prov-start');

  // Stäng ev. regelkort, mentor
  for (let i = 0; i < 5; i++) {
    const r = await page.$('[data-testid=rules-close]');
    if (r) { await r.click().catch(() => {}); step(`rules-close-${i}`); await delay(300); }
    else break;
  }
  for (let i = 0; i < 5; i++) {
    const m = await page.$('[data-testid=mentor-skip], [data-testid=mentor-close]');
    if (m) { await m.click().catch(() => {}); step(`mentor-${i}`); await delay(300); }
    else break;
  }
  // Introduktionsrutan för truck?
  const tin = await page.$('[data-testid=house-intro-continue]');
  if (tin) { await tin.click(); step('house-intro'); await delay(300); }

  await shot('03-after-dismiss');

  await page.waitForSelector('[data-testid=day-action-bar]', { timeout: 20000 }).catch(() => {});
  step('day-action-bar');
  await shot('04-day-action');

  // Leta Öppna dinner
  const openEve = await page.$('[data-testid=start-service], [data-testid=open-buy-foot]');
  step('open-service-found', { visible: !!openEve });
  if (openEve) {
    const disabled = await openEve.isDisabled();
    step('open-service-disabled', { disabled });
    await openEve.click().catch(() => {});
    step('open-service-clicked');
    await delay(5000);
    await shot('05-service-started');
    await delay(5000);
    await shot('06-service-plus5s');
  } else {
    await shot('no-open-service');
  }

  report.ok = report.errors.length === 0;
} catch (e) {
  report.errors.push({ kind: 'throw', msg: String(e.message || e) });
  step('threw', { msg: String(e.message || e) });
  await shot('error').catch(() => {});
}

writeFileSync(resolve(OUT, 'prov-report.json'), JSON.stringify(report, null, 2));
console.log(`\nSummary: ${report.errors.length} errors, ${report.steps.length} steps.`);
await browser.close();
process.exit(0);
