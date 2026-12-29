// ORDER 414 Del 3 — fokuserad F4 Kartan-skärmbild. Går in i S5 Klassiska
// vinländer och klickar sig igenom S5.1–S5.4 för att nå S5.5 F4 Kartan.

import { chromium } from 'playwright';
import { resolve } from 'node:path';

const OUT = resolve(process.cwd(), 'reports/order414');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForTestId(page, testid, timeoutMs = 10000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const found = await page.locator(`[data-testid="${testid}"]`).count();
    if (found > 0) return true;
    await wait(100);
  }
  return false;
}

async function run({ w, h }) {
  const tag = `${w}x${h}`;
  console.log(`\n== ${tag} ==`);
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:5173/#playtest=1&business=foodtruck`);
  await wait(3500);
  await page.evaluate(() => window.__nxOpenPractice && window.__nxOpenPractice('stensota'));
  await waitForTestId(page, 'practice-room');
  await wait(500);

  await page.locator('[data-testid="practice-sub-stensota.klassiska-vinlander"]').click({ timeout: 10000 });
  await waitForTestId(page, 'practice-runner');
  await wait(800);
  console.log('S5 started');

  // Q1 F1 Para ihop: click all left, then all right in order
  for (let q = 1; q <= 4; q++) {
    await wait(500);
    const isF1 = (await page.locator('[data-testid="form-para-ihop"]').count()) > 0;
    const isFV = (await page.locator('[data-testid="form-flerval-submit"]').count()) > 0;
    const isF4 = (await page.locator('[data-testid="form-kartan"]').count()) > 0;
    console.log(`Q${q}: F1=${isF1} FV=${isFV} F4=${isF4}`);
    if (isF4) break;

    if (isF1) {
      // ParaIhop har 4 par = 8 knappar. Vänster-kolumnen är första 4, höger andra 4.
      // DOM: <div grid>[<div>label+4btns</div><div>label+4btns</div>]</div>
      const buttons = await page.locator('[data-testid="form-para-ihop"] button.nx-btn-ghost').all();
      console.log(`  F1: ${buttons.length} knappar`);
      const half = buttons.length / 2;
      for (let k = 0; k < half; k++) {
        await buttons[k].click({ timeout: 5000 }).catch((e) => console.log(`  L${k} fail:`, e.message.slice(0, 60)));
        await wait(120);
        await buttons[half + k].click({ timeout: 5000 }).catch((e) => console.log(`  R${k} fail:`, e.message.slice(0, 60)));
        await wait(120);
      }
      await wait(300);
      await page.locator('[data-testid="form-para-ihop-submit"]').click({ timeout: 5000 }).catch(() => {});
      await wait(600);
    } else if (isFV) {
      await page.locator('[data-testid^="form-flerval-opt-"]').first().click({ timeout: 5000 }).catch(() => {});
      await wait(300);
      await page.locator('[data-testid="form-flerval-submit"]').click({ timeout: 5000 }).catch(() => {});
      await wait(500);
      await page.locator('[data-testid="form-flerval-next"]').click({ timeout: 5000 }).catch(() => {});
      await wait(500);
    } else {
      console.log(`  Q${q}: unknown form`);
      break;
    }
  }

  // Nu borde Q5 F4 vara aktiv
  await wait(600);
  if ((await page.locator('[data-testid="form-kartan"]').count()) > 0) {
    await page.screenshot({ path: `${OUT}/${tag}-08-stensota-s5-kartan-fr.png`, fullPage: true });
    console.log('  shot: 08 stensota-s5-kartan-fr');
    await page.locator('[data-testid="form-kartan-region-champagne"]').click({ timeout: 5000 }).catch(() => {});
    await wait(400);
    await page.locator('[data-testid="form-kartan-submit"]').click({ timeout: 5000 }).catch(() => {});
    await wait(600);
    await page.screenshot({ path: `${OUT}/${tag}-09-stensota-s5-kartan-ratt.png`, fullPage: true });
    console.log('  shot: 09 stensota-s5-kartan-ratt');
  } else {
    console.log('  F4 Kartan hittades inte');
    await page.screenshot({ path: `${OUT}/${tag}-99-debug.png`, fullPage: true });
  }

  await browser.close();
}

for (const v of [{ w: 1280, h: 720 }, { w: 1200, h: 650 }]) await run(v);
console.log('\nKlart.');
