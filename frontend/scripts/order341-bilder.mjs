// ORDER 341 C i produktionsbygget och spelarens flöde: sparfilen måndag i vinbaren vid Torget
// (reports/order284/save-mandag-vinbaren.json). På morgonen: kortet Lokalen (premises-move), Flytta krogen, källaren i
// lokalvalet, Flytta hit; lokalen efter flytten (data-premises) och bilden flytt-morgon.png. Sedan kvällen i källaren
// (raketerna besvaras med det första svaret) till kvällens resultat: raden överst om varför lokalen inte passar
// (result-misfit: data-group, data-reason, data-share) och bilden flytt-resultat.png.
// Utdata reports/order341/bilder.json.
//
//   [SKIP_BUILD=1] [TILL=kallaren] node scripts/order341-bilder.mjs
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const FRONTEND = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = resolve(FRONTEND, 'reports', 'order341', 'bilder');
mkdirSync(DIR, { recursive: true });
const OUT = resolve(FRONTEND, 'reports', 'order341', 'bilder.json');
const PORT = Number(process.env.PORT ?? 4204);
const URL = `http://localhost:${PORT}`;
const TILL = process.env.TILL ?? 'kallaren';

if (process.env.SKIP_BUILD !== '1') {
  await new Promise((res, rej) => { const b = spawn('npm', ['run', 'build'], { cwd: FRONTEND, stdio: 'ignore' }); b.on('exit', (c) => (c === 0 ? res() : rej(new Error(`build ${c}`)))); });
}
const proc = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: FRONTEND, stdio: 'ignore', detached: true });
for (let i = 0; i < 240; i++) { try { const r = await fetch(URL); if (r.ok) break; } catch { /* väntar */ } await delay(500); }
const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const has = async (page, sel) => !!(await page.$(sel));
const clock = (page) => page.evaluate(() => document.querySelector('[data-testid=service-clock-time]')?.textContent ?? null);

const result = { at: new Date().toISOString(), build: 'produktion (vite build + preview)', till: TILL };
try {
  const save = JSON.parse(readFileSync(resolve(FRONTEND, 'reports/order284/save-mandag-vinbaren.json'), 'utf8'));
  save.sim.economy = { ...save.sim.economy, premises: 'torget' };
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(([key, value]) => {
    if (sessionStorage.getItem('seeded') !== '1') { localStorage.setItem(key, value); localStorage.setItem('nexus.lang', 'sv'); sessionStorage.setItem('seeded', '1'); }
  }, ['nexus.v1.slot1', JSON.stringify(save)]);
  const page = await ctx.newPage();
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 200)));
  await page.goto(`${URL}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid=start-screen]', { timeout: 120000 });
  await page.click('[data-testid=continue-saved]');
  await page.waitForSelector('[data-testid=load-slot-1]', { timeout: 30000 }).then(() => page.click('[data-testid=load-slot-1]')).catch(() => {});
  await page.waitForSelector('[data-testid=day-action-bar]', { timeout: 60000 }).catch(() => {});
  await delay(2500);
  if (await page.$('[data-testid=morning-review-backdrop]')) await page.click('[data-testid=morning-review-backdrop]', { position: { x: 5, y: 5 } }).catch(() => {});
  // Morgonen: flytten.
  const before = await page.getAttribute('[data-testid=premises-move]', 'data-premises').catch(() => null);
  await page.click('[data-testid=premises-move-open]');
  await page.waitForSelector('[data-testid=premises-picker]', { timeout: 8000 });
  await page.click(`[data-testid=premises-${TILL}]`);
  const fitOut = await page.getAttribute(`[data-testid=premises-fitout-${TILL}]`, 'data-fitout').catch(() => null);
  await page.locator('[data-testid=premises-move-confirm]').scrollIntoViewIfNeeded().catch(() => {});
  await page.screenshot({ path: resolve(DIR, 'flytt-val.png') });
  await page.click('[data-testid=premises-move-confirm]');
  await delay(4000);
  await page.waitForSelector('[data-testid=premises-move]', { timeout: 30000 }).catch(() => {});
  const after = await page.getAttribute('[data-testid=premises-move]', 'data-premises').catch(() => null);
  const afterText = await page.textContent('[data-testid=premises-move]').catch(() => null);
  await page.locator('[data-testid=premises-move]').scrollIntoViewIfNeeded().catch(() => {});
  await page.screenshot({ path: resolve(DIR, 'flytt-morgon.png') });
  result.morning = { before, after, fitOut, afterText };
  // Kvällen i den nya lokalen.
  if (await page.$('[data-testid=open-buy-foot]')) { await page.click('[data-testid=open-buy-foot]'); await page.waitForSelector('[data-testid=screen-M1]', { timeout: 8000 }).catch(() => {}); await page.click('[data-testid=buy-base]').catch(() => {}); await delay(600); }
  await page.click('[data-testid=open-doors]').catch(() => {});
  await page.click('[data-testid=start-service]').catch(() => {});
  await delay(800);
  if (await page.$('[data-testid=open-short-open]')) await page.click('[data-testid=open-short-open]');
  await page.waitForSelector('[data-testid=mentor-close-service]', { timeout: 6000 }).then(() => page.click('[data-testid=mentor-close-service]')).catch(() => {});
  await page.click('[data-testid=speed-toggle] button:nth-child(3)').catch(() => {});
  await delay(3000);
  await page.keyboard.press('z');
  await delay(5000);
  await page.screenshot({ path: resolve(DIR, 'flytt-krogen.png') });
  result.room = { clock: await clock(page), level: await page.getAttribute('[data-testid=level-bar]', 'data-level').catch(() => null) };
  const seq = [];
  const stop = Date.now() + 900000;
  while (Date.now() < stop) {
    const s = (await has(page, '[data-testid=screen-R1]')) ? 'R1' : (await has(page, '[data-testid=waste-continue]')) ? 'S1' : (await has(page, '[data-testid=screen-T2]')) ? 'transfer' : null;
    if (s && s !== seq.at(-1)) seq.push(s);
    if (s === 'R1') break;
    if (s === 'S1') { await delay(1200); await page.click('[data-testid=waste-continue]').catch(() => {}); }
    else if (s === 'transfer') { await delay(1200); if (await has(page, '[data-testid=transfer-do]')) { await page.click('[data-testid=transfer-do]').catch(() => {}); await page.waitForSelector('[data-testid=transfer-continue]', { timeout: 15000 }).catch(() => {}); } await page.click('[data-testid=transfer-continue]').catch(() => {}); }
    else {
      const card = await page.$('[data-testid=incident-card]');
      if (card && !(await has(page, '[data-testid=incident-band]'))) {
        const opt = await page.$('[data-testid^=incident-option-]:not([disabled])');
        if (opt) await opt.click().catch(() => {});
        if ((await card.getAttribute('data-backed')) === 'true') await page.click('[data-testid=back-lock]').catch(() => {});
      }
    }
    await delay(500);
  }
  await delay(1500);
  await page.screenshot({ path: resolve(DIR, 'flytt-resultat.png') });
  result.evening = {
    sequence: seq,
    misfit: (await has(page, '[data-testid=result-misfit]')) ? { text: await page.textContent('[data-testid=result-misfit]'), group: await page.getAttribute('[data-testid=result-misfit]', 'data-group'), reason: await page.getAttribute('[data-testid=result-misfit]', 'data-reason'), share: await page.getAttribute('[data-testid=result-misfit]', 'data-share') } : null,
    where: await page.$$eval('[data-testid=result-where] p', (els) => els.map((e) => e.textContent)).catch(() => [])
  };
  result.errors = errors;
  await ctx.close();
} finally {
  writeFileSync(OUT, JSON.stringify({ definition: 'ORDER 341 C i produktionsbygget. morning: lokalen före och efter flytten (premises-move data-premises), inredningen för lokalen (data-fitout) och kortets text; bilderna flytt-val.png och flytt-morgon.png. room: rummet i den nya lokalen vid Z (flytt-krogen.png). evening: kvällens skärmar, raden överst om varför lokalen inte passar (result-misfit: group, reason, share = andelen av gruppen som valde spelaren i %), raderna om vart gästerna gick (result-where), bild flytt-resultat.png. errors = sidans fel.', ...result }, null, 2) + '\n');
  await browser.close().catch(() => {});
  try { process.kill(-proc.pid); } catch { /* redan borta */ }
}
console.log(JSON.stringify({ morning: result.morning, evening: result.evening, errors: result.errors }).slice(0, 2500));
