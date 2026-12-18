// ORDER 400 Del 2 (Anders 2026-12-18) — tabell: varje skärm × varje format.
// Sveper över 7 formats och tar skärmbild per skärm. Observationer till rapport.
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order400/del2-formats');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const FORMATS = [
  { name: 'telefon-390x844', w: 390, h: 844 },
  { name: 'surfplatta-stand-820x1180', w: 820, h: 1180 },
  { name: 'surfplatta-ligg-1180x820', w: 1180, h: 820 },
  { name: 'dator-1024x768', w: 1024, h: 768 },
  { name: 'dator-1280x720', w: 1280, h: 720 },
  { name: 'dator-1440x900', w: 1440, h: 900 },
  { name: 'dator-1920x1080', w: 1920, h: 1080 }
];

const SCREENS = [
  {
    key: 'startskarmen',
    label: 'Startskärmen (Nexus-kortet)',
    url: `#playtest=1`,
    setup: async () => {}
  },
  {
    key: 'paviljongerna',
    label: 'Paviljongerna i Måltidens hus',
    url: `#playtest=1&business=foodtruck`,
    setup: async (page) => {
      // Öppna Måltidens hus. För att komma till Måltidens hus krävs ett antal
      // klick. Vi dispatchar direkt via DEV_SET_STATE om möjligt.
      await delay(3000);
      await page.evaluate(() => {
        const w = window;
        const d = w.__nxSimDispatch;
        const s = w.__nxSimState;
        if (d && s) d({ type: 'DEV_SET_STATE', state: { ...s, pavilionVisit: null } });
      });
      await delay(500);
    }
  },
  {
    key: 'prep-lager',
    label: 'ForberedKvallen — Lagret',
    url: `#playtest=1&business=foodtruck`,
    setup: async (page) => {
      await delay(3000);
      // Prep opens automatically via FirstEveningPrepGate after K-fix
    }
  },
  {
    key: 'prep-inkop',
    label: 'ForberedKvallen — Inköp',
    url: `#playtest=1&business=foodtruck`,
    setup: async (page) => {
      await delay(3000);
      await page.evaluate(() => {
        const btn = document.querySelector('[data-testid="prep-tab-inkop"]');
        if (btn) btn.click();
      });
      await delay(600);
    }
  },
  {
    key: 'prep-meny',
    label: 'ForberedKvallen — Meny och satsningar',
    url: `#playtest=1&business=foodtruck`,
    setup: async (page) => {
      await delay(3000);
      await page.evaluate(() => {
        const btn = document.querySelector('[data-testid="prep-tab-meny"]');
        if (btn) btn.click();
      });
      await delay(600);
    }
  },
  {
    key: 'prep-plats',
    label: 'ForberedKvallen — Platsen',
    url: `#playtest=1&business=foodtruck`,
    setup: async (page) => {
      await delay(3000);
      await page.evaluate(() => {
        const btn = document.querySelector('[data-testid="prep-tab-plats"]');
        if (btn) btn.click();
      });
      await delay(600);
    }
  }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });

const observations = [];

for (const fmt of FORMATS) {
  console.log(`\n=== ${fmt.name} (${fmt.w}×${fmt.h}) ===`);
  for (const scr of SCREENS) {
    const ctx = await browser.newContext({ viewport: { width: fmt.w, height: fmt.h } });
    await ctx.addInitScript(() => {
      try {
        for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
        localStorage.setItem('nexus.lang', 'sv');
      } catch {}
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
    try {
      await page.goto(`${URL_BASE}/${scr.url}`);
      await delay(1000);
      await scr.setup(page);
      // Check for vertical overflow (approximate "clipping" detection).
      const overflow = await page.evaluate(() => {
        const root = document.documentElement;
        const body = document.body;
        return {
          scrollH: Math.max(root.scrollHeight, body.scrollHeight),
          clientH: root.clientHeight,
          scrollW: Math.max(root.scrollWidth, body.scrollWidth),
          clientW: root.clientWidth
        };
      }).catch(() => ({ scrollH: 0, clientH: 0, scrollW: 0, clientW: 0 }));
      const file = resolve(OUT, `${fmt.name}-${scr.key}.png`);
      try { await page.screenshot({ path: file, timeout: 5000 }); console.log(`  ✓ ${scr.key}`); }
      catch (e) { console.log(`  ✗ ${scr.key}: screenshot timeout`); }
      const clipped = overflow.scrollH > overflow.clientH + 5 || overflow.scrollW > overflow.clientW + 5;
      observations.push({
        format: fmt.name,
        viewport: `${fmt.w}×${fmt.h}`,
        screen: scr.key,
        label: scr.label,
        file: `reports/order400/del2-formats/${fmt.name}-${scr.key}.png`,
        scrollH: overflow.scrollH,
        clientH: overflow.clientH,
        clipped,
        errors: errs
      });
    } catch (e) {
      console.log(`  ✗ ${scr.key}: ${e.message.slice(0, 100)}`);
      observations.push({ format: fmt.name, screen: scr.key, error: e.message.slice(0, 200) });
    }
    await ctx.close();
  }
}

writeFileSync(resolve(OUT, 'observations.json'), JSON.stringify(observations, null, 2));
console.log(`\n${observations.length} observations in ${resolve(OUT, 'observations.json')}`);
await browser.close();
