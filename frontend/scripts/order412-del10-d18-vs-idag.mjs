// ORDER 412 Punkt 8 (Anders 2026-12-28) — jämförelse D18 vs dagens vyer.
//
// D18 (Designs leverans 2026-12-18) föreslog nya versioner av inledningen
// och Hyttebanken. Implementationen D18Inledning + D18Hyttebanken finns bakom
// dev-hookar (__nxShowD18) men är inte kopplade till spelets flöde (Del 9 c
// + ORDER 409c rapport). Anders vill ha dem bredvid dagens vyer för beslut.
//
// Skriptet tar screenshots:
//   D18   : __nxShowD18('inledning') → d18-inledning komponent
//   D18   : __nxShowD18('bank')      → d18-hyttebanken komponent
//   Idag  : sidopen + NameEntryOverlay/OpeningSequence
//   Idag  : BankDialog öppnad via dev-hook (eller playerFlow om tillgängligt)

import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order412/d18-vs-idag');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

async function freshContext(vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  return { ctx, page };
}

async function shootD18(vp, variant) {
  const { ctx, page } = await freshContext(vp);
  const log = [];
  try {
    await page.goto(`http://localhost:${PORT}/#playtest=1&business=foodtrucken`, { waitUntil: 'networkidle' });
    await delay(2500);
    // Hoppa över opening + rules om de poppar upp.
    for (let i = 0; i < 20; i++) {
      const o = page.locator('[data-testid="opening"]');
      if (await o.count() === 0) break;
      await page.keyboard.press('Escape');
      await delay(300);
    }
    try {
      const rulesClose = page.locator('[data-testid="rules-close"]');
      await rulesClose.waitFor({ state: 'visible', timeout: 3000 });
      await rulesClose.click({ force: true });
      await delay(400);
    } catch {}
    await page.evaluate((v) => {
      const w = /** @type {any} */ (window);
      if (typeof w.__nxShowD18 === 'function') w.__nxShowD18(v);
    }, variant);
    await delay(1500);
    const file = `${vp.name}-d18-${variant}.png`;
    await page.screenshot({ path: resolve(OUT, file) });
    log.push(`d18-${variant}: ${file}`);
  } catch (e) {
    log.push(`d18-${variant} FEL: ${e.message.slice(0, 120)}`);
  } finally {
    await ctx.close();
  }
  return log;
}

async function shootIdagInledning(vp) {
  const { ctx, page } = await freshContext(vp);
  const log = [];
  try {
    // Ladda utan business så spelet landar på NameEntryOverlay + OpeningSequence.
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
    await delay(3000);
    // Ta screenshot av startsidan (NameEntryOverlay) som den visas idag.
    const file = `${vp.name}-idag-inledning.png`;
    await page.screenshot({ path: resolve(OUT, file) });
    log.push(`idag-inledning: ${file}`);
  } catch (e) {
    log.push(`idag-inledning FEL: ${e.message.slice(0, 120)}`);
  } finally {
    await ctx.close();
  }
  return log;
}

async function shootIdagBank(vp) {
  const { ctx, page } = await freshContext(vp);
  const log = [];
  try {
    await page.goto(`http://localhost:${PORT}/#playtest=1&business=foodtrucken`, { waitUntil: 'networkidle' });
    await delay(2500);
    for (let i = 0; i < 20; i++) {
      const o = page.locator('[data-testid="opening"]');
      if (await o.count() === 0) break;
      await page.keyboard.press('Escape');
      await delay(300);
    }
    try {
      const rulesClose = page.locator('[data-testid="rules-close"]');
      await rulesClose.waitFor({ state: 'visible', timeout: 3000 });
      await rulesClose.click({ force: true });
      await delay(400);
    } catch {}
    // Dev-hook __nxOpenBank (ORDER 412 Punkt 8) öppnar dagens BankDialog
    // direkt. I det riktiga spelet nås den annars bara via NoBusinessBox
    // eller MorningBankBesked i morgonsflödet. Tipset: prep-overlayns
    // "Till Hyttebanken" pekar på D18Hyttebanken, INTE dagens BankDialog
    // (se StrategicApp.tsx:784 — FirstEveningPrepGate.onOpenBank → setD18Demo).
    try {
      // Stäng prep-overlayn först så BankDialog inte hamnar under den.
      const prepClose = page.locator('[data-testid="prep-close"]');
      if (await prepClose.count() > 0) {
        await prepClose.first().click({ force: true });
        await delay(400);
      }
    } catch {}
    await page.evaluate(() => {
      const w = /** @type {any} */ (window);
      if (typeof w.__nxOpenBank === 'function') w.__nxOpenBank(true);
    });
    await delay(1200);
    const file = `${vp.name}-idag-bank.png`;
    await page.screenshot({ path: resolve(OUT, file) });
    log.push(`idag-bank (via __nxOpenBank-hook): ${file}`);
  } catch (e) {
    log.push(`idag-bank FEL: ${e.message.slice(0, 120)}`);
  } finally {
    await ctx.close();
  }
  return log;
}

for (const vp of VIEWPORTS) {
  console.log(`\n=== ${vp.name} ===`);
  for (const line of await shootD18(vp, 'inledning')) console.log(`  ${line}`);
  for (const line of await shootD18(vp, 'bank')) console.log(`  ${line}`);
  for (const line of await shootIdagInledning(vp)) console.log(`  ${line}`);
  for (const line of await shootIdagBank(vp)) console.log(`  ${line}`);
}

await browser.close();
