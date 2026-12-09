// ORDER 360A — repro av lockup när foodtrucken startar efter inträdesprovet.
// Flödet: start → new-game → register → opening-skip → close rules → close mentor →
// open-house → house-intro-continue → practice-stensota → svara alla → visit-to-medals →
// exam-stensota → 6 av 8 rätt → medal-continue → visit-to-medals → close-house →
// ladder-take → open-buy-foot eller start-service. Screenshots + event-log till reports/order360a.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order360a');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;
const W = 1440, H = 900;

const Q = resolve(FRONTEND, 'src/strategic/content/questions');
const qmeta = JSON.parse(readFileSync(resolve(Q, 'bank.meta.json'), 'utf8')).questions;
const correctByPrompt = new Map();
for (const file of ['bank.text.sv.draft.json', 'bank.text.en.json']) {
  const texts = JSON.parse(readFileSync(resolve(Q, file), 'utf8')).texts;
  for (const m of qmeta) if (texts[m.id]) correctByPrompt.set(texts[m.id].prompt.trim(), m.correctIndex);
}

const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const report = { url: URL, viewport: `${W}×${H}`, steps: [], errors: [], ok: false };
const t0 = Date.now();
const step = (name, extra = {}) => { const e = { name, t: Math.round((Date.now() - t0) / 1000), ...extra }; report.steps.push(e); console.log(`[${e.t}s] ${name}`, extra); };

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => {
  try { localStorage.setItem('nexus.lang', 'sv'); localStorage.setItem('nexus.openingSeen', '1'); } catch { }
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
  // Ordning-fråga?
  const ordCard = await page.$('[data-testid=ordning-card]');
  if (ordCard) {
    // Submitta direkt (fel ordning är OK för repro — vi behöver inte alltid korrekt)
    const btns = await ordCard.$$('button');
    // Sista knappen är "Lämna in"
    const submit = btns[btns.length - 1];
    if (submit) await submit.click().catch(() => {});
    await delay(300);
    const next = await page.$('[data-testid=next-question]');
    if (next) await next.click().catch(() => {});
    await delay(300);
    return;
  }
  const promptEl = await page.$('[data-testid=question-prompt]');
  const prompt = promptEl ? ((await promptEl.textContent()) || '').replace(/^.*?:\s*/, '').trim() : '';
  const idx = correctByPrompt.get(prompt);
  const options = await page.$$('[data-testid^=option-]');
  let pick = 0;
  if (typeof idx === 'number') pick = correct ? idx : (idx + 1) % Math.max(1, options.length);
  const opt = options[pick];
  if (opt) await opt.click().catch(() => {});
  await delay(300);
  const next = await page.$('[data-testid=next-question]');
  if (next) await next.click().catch(() => {});
  await delay(300);
}

async function closeMaltidensHus() {
  // MD2 medal screen?
  for (let i = 0; i < 3; i++) {
    const m = await page.$('[data-testid=medal-continue]');
    if (m) { await m.click().catch(() => {}); step(`medal-continue-${i}`); await delay(400); }
    else break;
  }
  // O2 result?
  const toMedals = await page.$('[data-testid=visit-to-medals]');
  if (toMedals) { await toMedals.click(); step('visit-to-medals'); await delay(500); }
  // Close-house från MD1
  const closeH = await page.$('[data-testid=close-house]');
  if (closeH) { await closeH.click(); step('close-house'); await delay(500); }
}

try {
  await page.goto(`${URL}/#playtest=1`, { waitUntil: 'domcontentloaded' });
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

  // Hoppa över opening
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

  // Regelkort
  for (let i = 0; i < 3; i++) {
    const r = await page.$('[data-testid=rules-close]');
    if (r) { await r.click().catch(() => {}); step(`rules-close-${i}`); await delay(400); }
    else break;
  }

  await page.waitForSelector('[data-testid=day-action-bar]', { timeout: 20000 });
  step('day-action-bar');
  await shot('02-morgon');

  // Mentor
  for (let i = 0; i < 10; i++) {
    const m = await page.$('[data-testid=mentor]');
    if (!m) break;
    const skipBtn = await page.$('[data-testid=mentor-skip]');
    const closeBtn = await page.$('[data-testid=mentor-close]');
    const nextBtn = await page.$('[data-testid=mentor-next]');
    if (skipBtn) { await skipBtn.click().catch(() => {}); step(`mentor-skip-${i}`); }
    else if (closeBtn) { await closeBtn.click().catch(() => {}); step(`mentor-close-${i}`); }
    else if (nextBtn) { await nextBtn.click().catch(() => {}); step(`mentor-next-${i}`); }
    else break;
    await delay(400);
  }

  // Öppna Måltidens hus
  await page.click('[data-testid=open-house]');
  step('open-house');
  await delay(600);
  const hintro = await page.$('[data-testid=house-intro-continue]');
  if (hintro) { await hintro.click(); step('house-intro-continue'); await delay(500); }

  // Practice Stensöta
  await page.click('[data-testid=practice-stensota]');
  step('practice-stensota');
  await delay(800);

  for (let i = 0; i < 15; i++) {
    if (await has('[data-testid=visit-result], [data-testid=screen-MD2]')) break;
    await answerVisit(true);
  }
  await shot('03-practice-done');
  await closeMaltidensHus();

  // Exam Stensöta — öppna huset igen
  await page.click('[data-testid=open-house]');
  step('open-house-exam');
  await delay(500);
  await page.click('[data-testid=exam-stensota]');
  step('exam-stensota');
  await delay(800);

  for (let i = 0; i < 12; i++) {
    if (await has('[data-testid=visit-result], [data-testid=screen-MD2]')) break;
    await answerVisit(i < 6);
  }
  await shot('04-exam-done');
  await closeMaltidensHus();
  await shot('05-efter-maltidens');

  // Ladder offer
  for (let i = 0; i < 10; i++) {
    if (await has('[data-testid=ladder-take]:not([disabled])')) break;
    await delay(400);
  }
  await shot('06-ladder-offer');
  const take = await page.$('[data-testid=ladder-take]');
  if (take) {
    const disabled = await take.isDisabled();
    step('ladder-take-visible', { disabled });
    if (!disabled) {
      await take.click({ force: true });
      step('ladder-take-clicked');
    }
  } else {
    step('ladder-take-missing');
    const offer = await page.$('[data-testid=ladder-offer]');
    step('ladder-offer-check', { hasOffer: !!offer });
  }
  await delay(2000);
  await shot('07-efter-ladder-take');

  // Namn-overlay för foodtrucken?
  const nameOverlay = await page.$('.business-name-card input[type=text]');
  if (nameOverlay) {
    await nameOverlay.fill('Testvagnen');
    await delay(300);
    const submit = await page.$('.business-name-card button[type=submit]:not(:disabled)');
    if (submit) { await submit.click(); step('truck-named'); }
    await delay(2000);
    await shot('08-efter-truck-name');
  }

  // Ska nu vara på foodtruck-morgonen. Dismissa ev. mentor.
  for (let i = 0; i < 5; i++) {
    const m = await page.$('[data-testid=mentor-skip], [data-testid=mentor-close]');
    if (!m) break;
    await m.click().catch(() => {});
    step(`mentor-after-truck-${i}`);
    await delay(400);
  }
  await shot('09-foodtruck-morgon');

  // Start service eller open buy
  const openEve = await page.$('[data-testid=start-service], [data-testid=open-buy-foot]');
  step('open-service-visible', { visible: !!openEve, which: openEve ? await openEve.evaluate((el) => el.getAttribute('data-testid')) : null });
  if (openEve) {
    const disabled = await openEve.isDisabled();
    step('open-service-disabled', { disabled });
    await openEve.click().catch(() => {});
    step('open-service-clicked');
    await delay(5000);
    await shot('10-service-started');
    await delay(5000);
    await shot('11-service-plus5s');
  }

  report.ok = report.errors.length === 0;
} catch (e) {
  report.errors.push({ kind: 'throw', msg: String(e.message || e) });
  step('threw', { msg: String(e.message || e) });
  await shot('error').catch(() => {});
}

writeFileSync(resolve(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(`\nSummary: ${report.errors.length} errors, ${report.steps.length} steps.`);
await browser.close();
process.exit(0);
