// ORDER 414 Del 3 — Playtest script: tar skärmbilder på nyckelvyer i
// 1280×720 och 1200×650. Fullpage för att fånga allt även om innehållet
// går förbi fold. Varje section öppnar ny browser-context för att nollställa
// state helt.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve(process.cwd(), 'reports/order414');
mkdirSync(OUT, { recursive: true });

const VIEWS = [
  { w: 1280, h: 720 },
  { w: 1200, h: 650 }
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForTestId(page, testid, timeoutMs = 5000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const found = await page.locator(`[data-testid="${testid}"]`).count();
    if (found > 0) return true;
    await wait(100);
  }
  return false;
}

async function safeClick(page, selector, timeoutMs = 10000) {
  try {
    await page.locator(selector).first().click({ timeout: timeoutMs });
    return true;
  } catch {
    return false;
  }
}

async function shot(page, tag, name) {
  await page.screenshot({ path: `${OUT}/${tag}-${name}.png`, fullPage: true });
  console.log(`  shot: ${name}`);
}

async function newSessionWith(browser, w, h, pav) {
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
  await page.evaluate((p) => window.__nxOpenPractice && window.__nxOpenPractice(p), pav);
  await waitForTestId(page, 'practice-room', 5000);
  await wait(600);
  return { ctx, page };
}

async function runViewport({ w, h }) {
  const tag = `${w}x${h}`;
  console.log(`\n== Viewport ${tag} ==`);
  const browser = await chromium.launch({ headless: true });

  // Section A: Stensöta rummet + S1 FV-flödet
  {
    const { ctx, page } = await newSessionWith(browser, w, h, 'stensota');
    await shot(page, tag, '01-stensota-room');

    await safeClick(page, '[data-testid="practice-sub-stensota.provning-sensorik"]');
    await waitForTestId(page, 'practice-runner', 5000);
    await wait(800);
    await shot(page, tag, '02-stensota-s1-q1-fv');

    await page.locator('[data-testid^="form-flerval-opt-"]').first().click({ timeout: 8000 }).catch(() => {});
    await wait(400);
    await shot(page, tag, '03-stensota-s1-q1-picked');

    await safeClick(page, '[data-testid="form-flerval-submit"]');
    await wait(600);
    await shot(page, tag, '04-stensota-s1-q1-feedback');
    await ctx.close();
  }

  // Section B: Teater rummet + T1 Q1
  {
    const { ctx, page } = await newSessionWith(browser, w, h, 'gastronomiskateatern');
    await shot(page, tag, '05-teater-room');

    await safeClick(page, '[data-testid="practice-sub-gastteater.bestick-kuvert"]');
    await waitForTestId(page, 'practice-runner', 5000);
    await wait(800);
    await shot(page, tag, '06-teater-t1-q1-fv');
    await ctx.close();
  }

  // Section C: S5 Klassiska vinländer Q1 (F1 Para ihop)
  {
    const { ctx, page } = await newSessionWith(browser, w, h, 'stensota');
    await safeClick(page, '[data-testid="practice-sub-stensota.klassiska-vinlander"]');
    await waitForTestId(page, 'practice-runner', 5000);
    await wait(800);
    await shot(page, tag, '07-stensota-s5-q1');
    await ctx.close();
  }

  // Section D: Prov Q1
  {
    const { ctx, page } = await newSessionWith(browser, w, h, 'stensota');
    if (await page.locator('[data-testid="practice-exam-start"]').count()) {
      await safeClick(page, '[data-testid="practice-exam-start"]');
      await waitForTestId(page, 'practice-runner', 5000);
      await wait(800);
      await shot(page, tag, '10-stensota-prov-q1');
    } else {
      console.log('  (ingen prov-knapp syntes)');
    }
    await ctx.close();
  }

  await browser.close();
}

for (const v of VIEWS) await runViewport(v);
console.log('\nKlart. Skärmbilder i', OUT);
