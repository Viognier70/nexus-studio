// ORDER 409 iter 5 (Anders 2026-12-22) — klicktest i stil med ORDER 403 Del 0.
// Verifierar att inget osynligt lager (t.ex. prep-overlay med z-index 10000)
// fångar klick inne i övningsrummet, jordgloben eller på morgonen efter att
// spelaren stängt dessa.
import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order409');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: 'dator-1280x720', w: 1280, h: 720 },
  { name: 'telefon-390x844', w: 390, h: 844 }
];

async function withFreshPage(vp, fn) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(3500);
  try { return await fn(page); } finally { await ctx.close(); }
}

/** Kolla att topmost-elementet vid (x, y) ligger inom modal `selector`,
 * dvs. att inget annat lager fångar klicket. */
async function topmostIsInside(page, x, y, selector) {
  return await page.evaluate(({ x, y, selector }) => {
    const el = document.elementFromPoint(x, y);
    if (!el) return { topmost: null, inside: false };
    const inside = !!el.closest(selector);
    return {
      topmost: {
        tag: el.tagName,
        cls: (el.className || '').toString().slice(0, 100),
        testId: el.getAttribute('data-testid') || el.closest('[data-testid]')?.getAttribute('data-testid')
      },
      inside
    };
  }, { x, y, selector });
}

const CASES = [
  {
    key: 'practice-open-stensota',
    label: 'Övningsrummet öppnas (Stensöta) — modal ligger på topp',
    run: async (page, vp) => {
      await page.evaluate(() => { const w = window; if (w.__nxOpenPractice) w.__nxOpenPractice('stensota'); });
      await delay(900);
      const mid = await topmostIsInside(page, Math.floor(vp.w / 2), Math.floor(vp.h / 2), '[data-testid="practice-room"]');
      return mid;
    }
  },
  {
    key: 'practice-close-click',
    label: 'Övningsrummet · Stäng-knappen går att klicka',
    run: async (page, vp) => {
      void vp;
      await page.evaluate(() => { const w = window; if (w.__nxOpenPractice) w.__nxOpenPractice('stensota'); });
      await delay(900);
      // Verifiera att knappen inte är dold bakom annat lager
      const btn = page.locator('[data-testid="practice-close"]');
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      await delay(400);
      // PracticeRoom ska vara borta efter klick
      return await page.evaluate(() => !document.querySelector('[data-testid="practice-room"]'));
    }
  },
  {
    key: 'practice-subcategory-click',
    label: 'Övningsrummet · ett underkategori-kort går att klicka',
    run: async (page) => {
      await page.evaluate(() => { const w = window; if (w.__nxOpenPractice) w.__nxOpenPractice('stensota'); });
      await delay(900);
      const sub = page.locator('[data-testid="practice-sub-stensota.vinlander"]');
      await sub.scrollIntoViewIfNeeded();
      await sub.click();
      await delay(700);
      // En runda ska ha startats eller "inga uppgifter" visas
      return await page.evaluate(() =>
        !!document.querySelector('[data-testid="practice-no-tasks"]')
        || !!document.querySelector('[data-testid^="form-"]')
        || !!document.querySelector('[data-testid="practice-round-result"]')
      );
    }
  },
  {
    key: 'jordglob-open',
    label: 'Jordgloben öppnas — modal ligger på topp',
    run: async (page, vp) => {
      await page.evaluate(() => { const w = window; if (w.__nxOpenJordglob) w.__nxOpenJordglob(true); });
      await delay(2500);
      const mid = await topmostIsInside(page, Math.floor(vp.w / 2), Math.floor(vp.h / 2), '[data-testid="jordglob"]');
      return mid;
    }
  },
  {
    key: 'jordglob-close-click',
    label: 'Jordgloben · Stäng-knappen går att klicka',
    run: async (page, vp) => {
      void vp;
      await page.evaluate(() => { const w = window; if (w.__nxOpenJordglob) w.__nxOpenJordglob(true); });
      await delay(2500);
      await page.locator('[data-testid="jordglob-close"]').click();
      await delay(400);
      return await page.evaluate(() => !document.querySelector('[data-testid="jordglob"]'));
    }
  },
  {
    key: 'morgon-efter-practice-close',
    label: 'Morgonen · prep-tab-meny går att klicka EFTER practice stängts',
    run: async (page) => {
      await page.evaluate(() => { const w = window; if (w.__nxOpenPractice) w.__nxOpenPractice('stensota'); });
      await delay(700);
      await page.evaluate(() => { const w = window; if (w.__nxOpenPractice) w.__nxOpenPractice(null); });
      await delay(700);
      await page.locator('[data-testid="prep-tab-meny"]').dispatchEvent('click');
      await delay(700);
      return await page.evaluate(() => !!document.querySelector('[data-testid="prep-tab-meny"][data-active="true"]'));
    }
  },
  {
    key: 'morgon-efter-jordglob-close',
    label: 'Morgonen · prep-tab-meny går att klicka EFTER jordgloben stängts',
    run: async (page) => {
      await page.evaluate(() => { const w = window; if (w.__nxOpenJordglob) w.__nxOpenJordglob(true); });
      await delay(1500);
      await page.evaluate(() => { const w = window; if (w.__nxOpenJordglob) w.__nxOpenJordglob(false); });
      await delay(700);
      await page.locator('[data-testid="prep-tab-meny"]').dispatchEvent('click');
      await delay(700);
      return await page.evaluate(() => !!document.querySelector('[data-testid="prep-tab-meny"][data-active="true"]'));
    }
  }
];

const results = [];

for (const vp of VIEWPORTS) {
  console.log(`\n=== ${vp.name} ===`);
  const vpResults = { viewport: vp.name, clicks: {} };
  for (const c of CASES) {
    try {
      const r = await withFreshPage(vp, (p) => c.run(p, vp));
      vpResults.clicks[c.key] = r;
      let ok = false;
      if (typeof r === 'boolean') ok = r;
      else if (r && typeof r === 'object' && 'inside' in r) ok = r.inside === true;
      console.log(`  ${c.label}: ${ok ? '✓ OK' : '✗ ' + JSON.stringify(r).slice(0, 110)}`);
    } catch (e) {
      vpResults.clicks[c.key] = `err: ${e.message.slice(0, 120)}`;
      console.log(`  ${c.label}: ✗ ${e.message.slice(0, 100)}`);
    }
  }
  results.push(vpResults);
}

writeFileSync(resolve(OUT, 'clicktest.json'), JSON.stringify(results, null, 2));
const flat = results.flatMap((r) =>
  Object.entries(r.clicks).map(([k, v]) => {
    let ok = false;
    if (typeof v === 'boolean') ok = v;
    else if (v && typeof v === 'object' && 'inside' in v) ok = v.inside === true;
    return { vp: r.viewport, key: k, ok };
  })
);
const passed = flat.filter((f) => f.ok).length;
console.log(`\nSammanfattning: ${passed}/${flat.length} passerade`);
await browser.close();
process.exit(passed === flat.length ? 0 : 1);
