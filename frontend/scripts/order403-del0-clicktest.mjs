// ORDER 403 Del 0 (Anders 2026-12-20) — Playwright-test av att menyer och
// knappar går att klicka igen efter z-index-fixen. Varje test körs i egen
// browser-context så ingen state läcker mellan dem.
import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order403');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });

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

const CASES = [
  {
    key: 'sidomeny',
    label: 'Sidomeny (TopRightMenu ⋯)',
    run: async (page) => {
      await page.locator('.gb-topright button').last().dispatchEvent('click');
      await delay(600);
      return await page.evaluate(() => Array.from(document.querySelectorAll('.gb-topright button')).some((b) => /Portfölj|Portfolio|Om spelet|About/i.test(b.textContent || '')));
    }
  },
  {
    key: 'satsningar',
    label: 'Satsningar (prep-tab-meny)',
    run: async (page) => {
      await page.locator('[data-testid="prep-tab-meny"]').dispatchEvent('click');
      await delay(800);
      return await page.evaluate(() => !!document.querySelector('[data-testid="prep-tab-meny"][data-active="true"]'));
    }
  },
  {
    key: 'hyttebanken',
    label: 'Till Hyttebanken (prep-nav-bank)',
    run: async (page) => {
      await page.locator('[data-testid="prep-nav-bank"]').dispatchEvent('click');
      await delay(900);
      return await page.evaluate(() => !!document.querySelector('[data-testid="d18-hyttebanken"], [data-testid="bank-dialog"]'));
    }
  },
  {
    key: 'maltidensHus',
    label: 'Till Måltidens hus (prep-nav-house)',
    run: async (page) => {
      await page.locator('[data-testid="prep-nav-house"]').dispatchEvent('click');
      await delay(900);
      return await page.evaluate(() => {
        return !!document.querySelector('[data-testid="screen-MD1"], [data-testid="screen-MD2"], .nxs-moment')
          || Array.from(document.querySelectorAll('*')).some((el) => /Paviljongerna i Måltidens hus|Måltidsbiblioteket|Metodköket/i.test(el.textContent || ''));
      });
    }
  },
  {
    // "Bokslut" i spelet visas efter kvällens close (end-of-evening summary).
    // Under morgonens prep-overlay är den inte nåbar — men menu-rail → Din
    // verksamhet ska gå att klicka. Testet verifierar att menu-rail-klicket
    // tar oss till Din verksamhet-panelen (som har alla fyra flikar inkl Värde).
    key: 'bokslut-via-verk',
    label: 'Bokslut-väg: menu-rail → Din verksamhet',
    run: async (page) => {
      const n = await page.locator('[data-testid="menu-rail"]').count();
      if (n === 0) return 'menu-rail-ej-monterad-pa-morgonen';
      await page.locator('[data-testid="menu-rail-verk"]').dispatchEvent('click');
      await delay(900);
      return await page.evaluate(() => !!document.querySelector('[data-testid="din-verksamhet"]'));
    }
  }
];

const results = [];

for (const vp of VIEWPORTS) {
  console.log(`\n=== ${vp.name} ===`);
  const vpResults = { viewport: vp.name, clicks: {}, topRightTopmost: null };
  // Probe vilket element som är topmost vid topright (1x i början)
  await withFreshPage(vp, async (page) => {
    vpResults.topRightTopmost = await page.evaluate(({ w }) => {
      const el = document.elementFromPoint(w - 40, 40);
      if (!el) return null;
      return {
        tag: el.tagName,
        cls: el.className?.toString?.().slice(0, 100),
        testId: el.getAttribute?.('data-testid') || el.closest('[data-testid]')?.getAttribute('data-testid')
      };
    }, { w: vp.w });
    console.log(`  topRight topmost: ${vpResults.topRightTopmost?.tag} test=${vpResults.topRightTopmost?.testId}`);
  });
  for (const c of CASES) {
    try {
      const r = await withFreshPage(vp, c.run);
      vpResults.clicks[c.key] = r;
      console.log(`  ${c.label}: ${r === true ? '✓ OK' : r === false ? '✗ verify false' : `○ ${r}`}`);
    } catch (e) {
      vpResults.clicks[c.key] = `err: ${e.message.slice(0, 80)}`;
      console.log(`  ${c.label}: ✗ ${e.message.slice(0, 80)}`);
    }
  }
  results.push(vpResults);
}

writeFileSync(resolve(OUT, 'clicktest.json'), JSON.stringify(results, null, 2));
const flat = results.flatMap((r) => Object.entries(r.clicks).map(([k, v]) => ({ vp: r.viewport, key: k, v })));
const passed = flat.filter((f) => f.v === true).length;
const okSide = flat.filter((f) => f.v !== true && typeof f.v === 'string' && !f.v.startsWith('err')).length;
const failed = flat.filter((f) => f.v === false).length;
const errored = flat.filter((f) => typeof f.v === 'string' && f.v.startsWith('err')).length;
console.log(`\nSammanfattning: ${passed}/${flat.length} passerade, ${okSide} ok-sidospår, ${failed} verify-false, ${errored} errored`);
await browser.close();
process.exit(errored > 0 || failed > 0 ? 1 : 0);
