// ORDER 342 C i produktionsbygget och spelarens flöde: sparfilerna från src/sim/__tests__/order342Sparfil.test.ts
// (reports/order342/save-lokalen-rad.json: vinbaren i källaren efter två kvällar då studenterna valde en annan krog;
// save-lokalen-hyran.json: måndagen efter en vecka då kvällarna inte täckte hyran) laddas från startskärmen
// (Fortsätt, plats 1). Kvällen spelas (raketerna besvaras med det första svaret) till kvällens resultat: raden överst om
// varför lokalen inte passar (result-misfit: data-cause, data-evenings, data-group, data-reason, data-share, texten) och
// bilden <fil>-resultat.png. Utdata reports/order342/bilder.json.
//
//   [SKIP_BUILD=1] [SAVES="rad hyran"] node scripts/order342-bilder.mjs
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const FRONTEND = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = resolve(FRONTEND, 'reports', 'order342', 'bilder');
mkdirSync(DIR, { recursive: true });
const OUT = resolve(FRONTEND, 'reports', 'order342', 'bilder.json');
const PORT = Number(process.env.PORT ?? 4204);
const URL = `http://localhost:${PORT}`;
const SAVES = (process.env.SAVES ?? 'rad hyran').split(' ').filter(Boolean);

if (process.env.SKIP_BUILD !== '1') {
  await new Promise((res, rej) => { const b = spawn('npm', ['run', 'build'], { cwd: FRONTEND, stdio: 'ignore' }); b.on('exit', (c) => (c === 0 ? res() : rej(new Error(`build ${c}`)))); });
}
const proc = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: FRONTEND, stdio: 'ignore', detached: true });
for (let i = 0; i < 240; i++) { try { const r = await fetch(URL); if (r.ok) break; } catch { /* väntar */ } await delay(500); }
const { chromium } = await import('playwright');
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const has = async (page, sel) => !!(await page.$(sel));
const clock = (page) => page.evaluate(() => document.querySelector('[data-testid=service-clock-time]')?.textContent ?? null);

const result = { at: new Date().toISOString(), build: 'produktion (vite build + preview)', saves: {} };
try {
  for (const name of SAVES) {
  const save = JSON.parse(readFileSync(resolve(FRONTEND, `reports/order342/save-lokalen-${name}.json`), 'utf8'));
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
  const premises = await page.getAttribute('[data-testid=premises-move]', 'data-premises').catch(() => null);
  const r = { day: save.sim.day.dayNumber, premises, saveStreak: save.sim.economy.misfitStreak ?? null, saveRent: save.sim.economy.rentUncovered ?? null };
  // Kvällen.
  if (await page.$('[data-testid=open-buy-foot]')) { await page.click('[data-testid=open-buy-foot]'); await page.waitForSelector('[data-testid=screen-M1]', { timeout: 8000 }).catch(() => {}); await page.click('[data-testid=buy-base]').catch(() => {}); await delay(600); }
  await page.click('[data-testid=open-doors]').catch(() => {});
  await page.click('[data-testid=start-service]').catch(() => {});
  await delay(800);
  if (await page.$('[data-testid=open-short-open]')) await page.click('[data-testid=open-short-open]');
  await page.waitForSelector('[data-testid=mentor-close-service]', { timeout: 6000 }).then(() => page.click('[data-testid=mentor-close-service]')).catch(() => {});
  await page.click('[data-testid=speed-toggle] button:nth-child(3)').catch(() => {});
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
  await page.locator('[data-testid=result-misfit]').scrollIntoViewIfNeeded().catch(() => {});
  await page.screenshot({ path: resolve(DIR, `${name}-resultat.png`) });
  const attr = (a) => page.getAttribute('[data-testid=result-misfit]', a);
  r.evening = {
    clock: await clock(page),
    sequence: seq,
    misfit: (await has(page, '[data-testid=result-misfit]')) ? { text: await page.textContent('[data-testid=result-misfit]'), cause: await attr('data-cause'), evenings: await attr('data-evenings'), group: await attr('data-group'), reason: await attr('data-reason'), share: await attr('data-share') } : null
  };
  r.errors = errors;
  result.saves[name] = r;
  await ctx.close();
  }
} finally {
  writeFileSync(OUT, JSON.stringify({ definition: 'ORDER 342 C i produktionsbygget. saves.<namn>: sparfilen reports/order342/save-lokalen-<namn>.json laddad från startskärmen; day = dagen, premises = lokalen (premises-move data-premises), saveStreak/saveRent = sparfilens economy.misfitStreak och economy.rentUncovered. evening: kvällens skärmar till resultatet (R1), raden överst om varför lokalen inte passar (result-misfit: cause = rent eller streak, evenings = kvällarna i rad, group, reason, share = andelen av gruppen som valde spelaren i %, text). Bilden <namn>-resultat.png. errors = sidans fel.', ...result }, null, 2) + '\n');
  await browser.close().catch(() => {});
  try { process.kill(-proc.pid); } catch { /* redan borta */ }
}
console.log(JSON.stringify(result.saves).slice(0, 3000));
