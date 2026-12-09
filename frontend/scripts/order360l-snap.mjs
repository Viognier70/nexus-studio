// ORDER 360L — snap av lyckohjulet och medaljsidans "Till foodtrucken"-knapp.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, readFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order360l');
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
await ctx.addInitScript(() => {
  try {
    // ORDER 360L snap — rensa gammal sparfil så att WheelGate ser ett rent flöde.
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('nexus.lang', 'sv');
    localStorage.setItem('nexus.openingSeen', '1');
  } catch { }
});
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('PAGE:', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.error('CON:', m.text()); });

try {
  // Snap av medaljsidan via riktiga flödet (behövs för "Till foodtrucken"-knappen).
  await page.goto(`${URL}/#playtest=1`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch { } });
  await page.reload({ waitUntil: 'domcontentloaded' });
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
  // Prov Stensöta, 8 av 8
  await page.click('[data-testid=exam-stensota]');
  await delay(500);
  async function answer(correct) {
    const ord = await page.$('[data-testid=ordning-card]');
    if (ord) {
      const btns = await ord.$$('button');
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
    const opts = await page.$$('[data-testid^=option-]');
    let pick = 0;
    if (typeof idx === 'number') pick = correct ? idx : (idx + 1) % Math.max(1, opts.length);
    // 360D §3 — alternativen är blandade; testid följer originalindex.
    const target = await page.$(`[data-testid=option-${pick}]`);
    if (target) await target.click().catch(() => {});
    await delay(300);
    const nx = await page.$('[data-testid=next-question]');
    if (nx) await nx.click().catch(() => {});
    await delay(300);
  }
  for (let i = 0; i < 10; i++) {
    if (await page.$('[data-testid=visit-result], [data-testid=screen-MD2]')) break;
    await answer(true);
  }
  // Medalj-overlay
  const med = await page.$('[data-testid=medal-continue]');
  if (med) { await med.click().catch(() => {}); await delay(500); }
  // Nu är det O2 — snapa den
  await page.screenshot({ path: resolve(OUT, '01-medaljsidan-till-foodtrucken.png'), fullPage: true });
  console.log('01 saved');
  // Klick "Till foodtrucken"
  const toTruck = await page.$('[data-testid=visit-to-truck]');
  if (toTruck) { await toTruck.click({ force: true }); await delay(1000); }
  // Åsas erbjudande
  for (let i = 0; i < 5; i++) {
    const r = await page.$('[data-testid=rules-close], [data-testid=mentor-skip]');
    if (!r) break;
    await r.click().catch(() => {});
    await delay(300);
  }
  const take = await page.$('[data-testid=ladder-take]');
  if (take) { await take.click({ force: true }); await delay(500); }
  // Nu bör lyckohjulet snurra
  const hasWheel = await page.waitForSelector('[data-testid=wheel-of-cuisine]', { timeout: 6000 }).catch(() => null);
  console.log('wheel element present:', !!hasWheel);
  await delay(1800);  // mitt i snurret
  await page.screenshot({ path: resolve(OUT, '02-lyckohjulet-snurrar.png'), fullPage: true });
  console.log('02 saved');
  // Vänta tills snurret stannar
  await page.waitForSelector('[data-testid=wheel-result]', { timeout: 10000 }).catch(() => {});
  await delay(500);
  await page.screenshot({ path: resolve(OUT, '03-lyckohjulet-stannat.png'), fullPage: true });
  console.log('03 saved');
  // Klicka accept
  const accept = await page.$('[data-testid=wheel-accept]');
  if (accept) { await accept.click(); await delay(800); }
  await page.screenshot({ path: resolve(OUT, '04-efter-hjulet.png'), fullPage: true });
  console.log('04 saved');
} catch (e) {
  console.error('ERROR:', e.message);
  await page.screenshot({ path: resolve(OUT, 'error.png') }).catch(() => {});
}

await browser.close();
process.exit(0);
