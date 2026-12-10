// ORDER 380A — repro av lockup efter morgonvyn/Måltidens hus/bronsprov.
// Flödet: start → new-game → register → opening-skip → close rules/mentor →
// open-house → house-intro → open-knowledge-foundation → close KF → practice →
// close → exam → close → day action bar should be interactive again.
// Fångar konsol-fel och sidfel och tar screenshots vid varje steg.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order380a');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;
const W = 1440, H = 900;

const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const report = { url: URL, viewport: `${W}×${H}`, steps: [], errors: [], ok: false };
const t0 = Date.now();
const step = (name, extra = {}) => { const e = { name, t: Math.round((Date.now() - t0) / 1000), ...extra }; report.steps.push(e); console.log(`[${e.t}s] ${name}`, extra); };

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => {
  // ORDER 380A — svensk som förval, men låt openingen köra (där Åsa saknas per 380E).
  try { localStorage.setItem('nexus.lang', 'sv'); } catch { }
});
const page = await ctx.newPage();
page.on('pageerror', (e) => { report.errors.push({ kind: 'page', msg: String(e.message), stack: String(e.stack || '') }); console.error('PAGE ERR:', e.message); });
page.on('console', (m) => {
  const type = m.type();
  if (type === 'error' || type === 'warning') {
    report.errors.push({ kind: `console-${type}`, msg: m.text() });
    console.error(`CON ${type.toUpperCase()}:`, m.text());
  }
});

const has = async (sel) => !!(await page.$(sel));
const shot = async (name) => { const p = resolve(OUT, `${name}.png`); await page.screenshot({ path: p, fullPage: false }); const last = report.steps.at(-1); if (last) last.shot = `${name}.png`; };

async function answerVisit(correct) {
  const ordCard = await page.$('[data-testid=ordning-card]');
  if (ordCard) {
    const btns = await ordCard.$$('button');
    const submit = btns[btns.length - 1];
    if (submit) await submit.click().catch(() => {});
    await delay(300);
    const next = await page.$('[data-testid=next-question]');
    if (next) await next.click().catch(() => {});
    await delay(300);
    return;
  }
  const bild = await page.$('[data-testid=bildval-card]');
  if (bild) {
    // Klicka första bilden och lämna in.
    const first = await page.$('[data-testid=bildval-item-0]');
    if (first) await first.click().catch(() => {});
    await delay(200);
    const submit = await page.$('[data-testid=bildval-submit]');
    if (submit) await submit.click().catch(() => {});
    await delay(300);
    const next = await page.$('[data-testid=next-question]');
    if (next) await next.click().catch(() => {});
    await delay(300);
    return;
  }
  const options = await page.$$('[data-testid^=option-]');
  const pick = correct ? 0 : (options.length > 1 ? 1 : 0);
  const opt = options[pick];
  if (opt) await opt.click().catch(() => {});
  await delay(300);
  const next = await page.$('[data-testid=next-question]');
  if (next) await next.click().catch(() => {});
  await delay(300);
}

async function closeHouse() {
  for (let i = 0; i < 3; i++) {
    const m = await page.$('[data-testid=medal-continue]');
    if (m) { await m.click().catch(() => {}); step(`medal-continue-${i}`); await delay(400); }
    else break;
  }
  const toMedals = await page.$('[data-testid=visit-to-medals]');
  if (toMedals) { await toMedals.click().catch(() => {}); step('visit-to-medals'); await delay(400); }
  const closeH = await page.$('[data-testid=close-house]');
  if (closeH) { await closeH.click().catch(() => {}); step('close-house'); await delay(600); }
}

try {
  // ORDER 380A — kör utan playtest-flagga så att DevPanel och opening kommer med
  // (användaren rapporterade lockup i vanliga npm run dev; playtest hoppar förbi).
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid=start-screen]', { timeout: 60000 });
  step('start-screen');
  await shot('01-start');

  await page.click('[data-testid=new-game]');
  await page.waitForSelector('[data-testid=register-screen]', { timeout: 10000 });
  await page.fill('[data-testid=register-name]', 'Testspelaren');
  await page.click('[data-testid=register-research-no]').catch(() => {});
  await page.click('[data-testid=register-sign]');
  step('registered');
  await delay(1500);

  // Opening
  for (let i = 0; i < 20; i++) {
    if (!(await has('[data-testid=opening]'))) break;
    const op = await page.$('[data-testid=opening-skip]');
    if (op && !(await op.isHidden())) { await op.click({ force: true }).catch(() => {}); step(`opening-skip-${i}`); }
    else {
      const openEl = await page.$('[data-testid=opening]');
      if (openEl) await openEl.click({ force: true }).catch(() => {});
    }
    await delay(500);
  }

  for (let i = 0; i < 3; i++) {
    const r = await page.$('[data-testid=rules-close]');
    if (r) { await r.click().catch(() => {}); step(`rules-close-${i}`); await delay(400); }
    else break;
  }

  await page.waitForSelector('[data-testid=day-action-bar]', { timeout: 20000 });
  step('day-action-bar');
  await shot('02-morning');

  // Close any mentor pop-ups
  for (let i = 0; i < 5; i++) {
    const m = await page.$('[data-testid=mentor-close], [data-testid=mentor-skip]');
    if (!m) break;
    await m.click().catch(() => {});
    step(`mentor-dismiss-${i}`);
    await delay(300);
  }

  await page.click('[data-testid=open-house]');
  step('open-house');
  await delay(500);

  // House intro
  const hintro = await page.$('[data-testid=house-intro-continue]');
  if (hintro) { await hintro.click(); step('house-intro-continue'); await delay(500); }

  // Open Kunskapsgrunden
  const kfBtn = await page.$('[data-testid=open-knowledge-foundation]');
  if (kfBtn) {
    await kfBtn.click();
    step('open-knowledge-foundation');
    await delay(500);
    await shot('03-knowledge-foundation');
    const kfClose = await page.$('[data-testid=kf-close]');
    if (kfClose) { await kfClose.click(); step('kf-close'); await delay(500); }
  }
  await shot('04-house-md1');

  // Bronze exam (Måltidsbiblioteket, per order: "Måltidsbiblioteket, brons")
  const examBtn = await page.$('[data-testid=exam-maltidbiblioteket]');
  if (examBtn) {
    await examBtn.click();
    step('exam-maltidbiblioteket');
    await delay(800);
    await shot('05-exam-question-1');
    for (let i = 0; i < 12; i++) {
      if (await has('[data-testid=visit-result], [data-testid=screen-MD2]')) break;
      await answerVisit(i < 6);
    }
    await shot('06-exam-done');
    await closeHouse();
  }

  await shot('07-after-house');

  // Is day-action-bar interactive again?
  const dab = await page.$('[data-testid=day-action-bar]');
  step('post-house-day-action-bar', { present: !!dab });
  const openBank = await page.$('[data-testid=open-bank]');
  step('open-bank-present', { present: !!openBank });

  // Try to click something — did it respond?
  if (openBank) {
    await openBank.click().catch((e) => step('open-bank-click-failed', { error: String(e) }));
    await delay(600);
    const bankDialog = await page.$('[data-testid*=bank]');
    step('bank-dialog-after-click', { present: !!bankDialog });
    await shot('08-bank-clicked');
  }

  report.ok = report.errors.length === 0;
} catch (e) {
  report.errors.push({ kind: 'script', msg: String(e.message), stack: String(e.stack || '') });
  console.error('SCRIPT ERR:', e);
  await shot('ERROR');
} finally {
  writeFileSync(resolve(OUT, 'repro.json'), JSON.stringify(report, null, 2));
  await browser.close();
  console.log(`\nReport: reports/order380a/repro.json`);
  console.log(`OK: ${report.ok}  Errors: ${report.errors.length}`);
  process.exit(report.ok ? 0 : 1);
}
