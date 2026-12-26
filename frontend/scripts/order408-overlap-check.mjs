// ORDER 408 Del 1 — Playwright-test som jämför rektanglarna för .gb-topright,
// .gb-topleft och .nx-menu-rail mot alla synliga paneler på de sju skärmarna
// från provspelet 26 dec. Misslyckas vid överlapp.
// Kör i alla fem format: 1280×720, 1180×820, 1024×600, 390×844, 1200×650.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order408/overlap');
mkdirSync(OUT, { recursive: true });

const argFormat = process.argv[2]; // valfri argument: "all" eller enskilt label
const FORMATS_ALL = [
  { label: '1280x720', width: 1280, height: 720 },
  { label: '1180x820', width: 1180, height: 820 },
  { label: '1024x600', width: 1024, height: 600 },
  { label: '1200x650', width: 1200, height: 650 },   // Anders fönster
  { label: '390x844',  width: 390,  height: 844 }    // telefon
];
const FORMATS = argFormat && argFormat !== 'all'
  ? FORMATS_ALL.filter((f) => f.label === argFormat)
  : FORMATS_ALL;

// Sju skärmar från provspelet 26 dec (Anders rapport). Öppnas via menyrad
// eller tangentbord beroende på vilken som ligger närmast.
async function openViaRailIndex(page, idx) {
  const btn = await page.$(`[data-testid="menu-rail"] button:nth-child(${idx})`);
  if (btn) await btn.click();
}
const COMMON_URL = '#playtest=1&dev=1&business=restaurant&start=dinner15&seed=42';
const SCREENS = [
  { key: 'portfolio', url: COMMON_URL, open: async (page) => {
      await delay(2000);
      await openViaRailIndex(page, 5);
      await delay(800);
    }
  },
  { key: 'kartan', url: COMMON_URL, open: async (page) => {
      await delay(2000);
      await openViaRailIndex(page, 1);
      await delay(800);
    }
  },
  { key: 'husen', url: COMMON_URL, open: async (page) => {
      await delay(2000);
      await openViaRailIndex(page, 2);
      await delay(800);
    }
  },
  { key: 'verksamhet', url: COMMON_URL, open: async (page) => {
      await delay(2000);
      await openViaRailIndex(page, 3);
      await delay(800);
    }
  },
  { key: 'byn', url: COMMON_URL, open: async (page) => {
      await delay(2000);
      await openViaRailIndex(page, 4);
      await delay(800);
    }
  },
  { key: 'morgonen', url: COMMON_URL, open: async (page) => {
      // Morgonen är startvyn — ingen extra navigation behövs
      await delay(2000);
    }
  },
  { key: 'kvallen', url: COMMON_URL + '&period=evening', open: async (page) => {
      await delay(2500);
    }
  }
];

const CHECK = () => {
  // ORDER 408 Del 1 (Anders 2026-12-26): mät INNEHÅLLET, inte dialog-ramen.
  // En panel som fyller viewporten med padding-top: var(--hud-top) har
  // själva ramen under HUD, men dess innehåll börjar inom padding. Vi hämtar
  // panels inner content-area = getBoundingClientRect minus computed padding.
  const hud = document.querySelector('.gb-topright')?.getBoundingClientRect();
  const topleft = document.querySelector('.gb-topleft')?.getBoundingClientRect();
  const rail = document.querySelector('.nx-menu-rail')?.getBoundingClientRect();
  const panels = Array.from(document.querySelectorAll('[role="dialog"], .nx-screen, .nx-paper-card, .nx-portfolio-screen, .nx-forms-panel'));
  const overlaps = [];
  const px = (v) => parseFloat(v) || 0;
  for (const p of panels) {
    const style = window.getComputedStyle(p);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const br = p.getBoundingClientRect();
    if (br.width < 10 || br.height < 10) continue;
    // Innehålls-rektangeln = bounds - padding
    const inner = {
      left: br.left + px(style.paddingLeft),
      top: br.top + px(style.paddingTop),
      right: br.right - px(style.paddingRight),
      bottom: br.bottom - px(style.paddingBottom)
    };
    if (inner.right <= inner.left || inner.bottom <= inner.top) continue;
    const vs = (a, b) => a && b && !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
    const overlap = { id: p.getAttribute('data-testid') || p.className.slice(0, 50), inner };
    if (vs(inner, hud)) overlap.hitHud = { hud };
    if (vs(inner, topleft)) overlap.hitTopleft = { topleft };
    if (vs(inner, rail)) overlap.hitRail = { rail };
    if (overlap.hitHud || overlap.hitTopleft || overlap.hitRail) overlaps.push(overlap);
  }
  return { hud, topleft, rail, overlaps };
};

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const report = {};

for (const fmt of FORMATS) {
  report[fmt.label] = {};
  for (const scr of SCREENS) {
    const ctx = await browser.newContext({ viewport: { width: fmt.width, height: fmt.height } });
    await ctx.addInitScript(() => {
      try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    await page.goto(`http://localhost:5173/${scr.url}`);
    await delay(2500);
    const input = await page.$('input[type="text"]');
    if (input) { await input.fill('T'); const btn = await page.$('button:has-text("Öppna verksamheten")'); if (btn) await btn.click(); }
    await delay(3500);
    await scr.open(page);
    await delay(500);
    const result = await page.evaluate(CHECK);
    report[fmt.label][scr.key] = result;
    await page.screenshot({ path: resolve(OUT, `${fmt.label}-${scr.key}.png`), timeout: 60000 });
    console.log(`  ${fmt.label} ${scr.key}: overlaps=${result.overlaps.length}`);
    await ctx.close();
  }
}

writeFileSync(resolve(OUT, 'overlap.json'), JSON.stringify(report, null, 2));
await browser.close();

// Räkna fel över alla format+skärmar
let fails = 0;
for (const fmt of Object.values(report)) for (const scr of Object.values(fmt)) fails += scr.overlaps.length;
console.log(`\nTotala överlapp över alla format+skärmar: ${fails}`);
process.exit(fails > 0 ? 1 : 0);
