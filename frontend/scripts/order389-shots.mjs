// ORDER 389 (Anders 2026-12-16) — skärmbilder av spänningen vid vagnen.
// En kväll med foodtruck öppen och kö. Playwright headless:false Chrome
// mot port 5180.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order389');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--window-size=1280,720']
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); } catch {} });
const page = await ctx.newPage();
const report = { startedAt: new Date().toISOString(), shots: [] };

async function shot(name) {
  try {
    await page.screenshot({ path: resolve(OUT, `${name}.png`), fullPage: false, timeout: 15000 });
    report.shots.push({ name, ok: true });
    console.log(`  ✓ ${name}.png`);
  } catch (e) {
    report.shots.push({ name, ok: false });
    console.warn(`  ✗ ${name}: ${e.message?.slice(0, 120)}`);
  }
}

try {
  // Prov-läget: ?prov bygger state med businessClass=foodtruck, medaljer, kassa,
  // ladder.step=foodtruck (buildProvState). Vi lägger till kök + namn + lager.
  console.log('\n== 389A — TensionRow under servicen ==');
  await page.goto(`${URL_BASE}/?prov=1#playtest=1`);
  await delay(2500);
  // Klicka Börja på ProvStart
  const provBegin = await page.$('[data-testid="prov-begin"]');
  if (provBegin) { await provBegin.click(); await delay(1500); }

  // Sätt köket via sim så WheelGate stängs
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
  });
  await delay(400);

  // Namn via Business-dev-hook
  await page.evaluate(() => { const w = window; if (w.__nxSetBusinessName) w.__nxSetBusinessName('Grillstugan'); });
  await delay(600);

  // Ett småpack (5 portioner) så Öppna går men lagret snart sinar och kön blir längre.
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) {
      w.__nxSimDispatch({ type: 'BUY_TRUCK_PACK', pack: 'small' });
    }
  });
  await delay(400);
  await shot('389a-00-prep-overlay');

  // Sakta ner spelet så servicen tar längre tid i realtid.
  await page.evaluate(() => { const w = window; if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_SIM_SPEED', speed: 'slow' }); });
  await delay(400);

  // Klicka Öppna för kvällen
  const openBtn = await page.$('[data-testid="prep-open"]');
  if (openBtn) { await openBtn.click(); await delay(1500); }

  // 389C: injicera 8 fake väntande gäster så kön > lager och TensionMovesCard öppnas.
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'DEV_INJECT_WAITERS', count: 8 });
  });
  await delay(500);
  try { await page.screenshot({ path: '/Users/ashm/nexus-provspel/frontend/reports/order389/389c-01-moves-card.png', fullPage: false, timeout: 15000 }); console.log('  ✓ 389c-01-moves-card.png'); } catch {}
  await delay(200);

  // 389D: tvinga stängning så EveningAccount med "nästan" dyker upp.
  console.log('\n== 389D — EveningAccount med "nästan" ==');
  await page.evaluate(() => { const w = window; if (w.__nxSimDispatch) w.__nxSimDispatch({ type: 'SET_SIM_SPEED', speed: 'fast' }); });
  await delay(10000);
  // Dispatch CLOSE_SERVICE + CLOSE_DAY direkt om servicen inte hunnit sluta.
  await page.evaluate(() => {
    const w = window;
    if (w.__nxSimDispatch) {
      w.__nxSimDispatch({ type: 'CLOSE_SERVICE', service: 'dinner' });
      w.__nxSimDispatch({ type: 'CLOSE_DAY' });
    }
  });
  await delay(1500);
  const dstate = await page.evaluate(() => {
    const w = window;
    const s = w.__nxSimState;
    return s ? `period=${s.day?.period} soldOutAt=${s.day?.truckSoldOutAt} walked=${s.day?.walkedCount} evening=${!!s.eveningAccount}` : 'none';
  });
  console.log('   D-state:', dstate);
  try { await page.screenshot({ path: '/Users/ashm/nexus-provspel/frontend/reports/order389/389d-01-closing-reason.png', fullPage: false, timeout: 15000 }); console.log('  ✓ 389d-01-closing-reason.png'); } catch {}
  // Snapshots under servicen. Period loggas för diagnos.
  for (let i = 1; i <= 8; i++) {
    const info = await page.evaluate(() => {
      const w = window;
      const s = w.__nxSimState;
      if (!s) return 'no-state';
      const left = s.day?.truckInventory?.lots?.reduce((a, l) => a + (l.portions || 0), 0) ?? 0;
      const queue = (s.guests || []).filter((g) => g.state === 'waiting').length;
      const cls = s.economy?.businessClass;
      const tensionEl = document.querySelector('[data-testid="tension-row"]');
      const bbox = tensionEl ? tensionEl.getBoundingClientRect() : null;
      return `period=${s.day?.period} cls=${cls} left=${left} queue=${queue} tension=${bbox ? JSON.stringify({ t: Math.round(bbox.top), r: Math.round(window.innerWidth - bbox.right), w: Math.round(bbox.width), h: Math.round(bbox.height) }) : 'MISSING'}`;
    });
    console.log(`   ${i}: ${info}`);
    await shot(`389a-${String(i).padStart(2, '0')}-service-${i}`);
    await delay(5000);
  }

} catch (e) {
  console.error('FATAL:', e.message);
  try { await page.screenshot({ path: resolve(OUT, 'fatal.png') }); } catch {}
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'shots.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
