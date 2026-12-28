// ORDER 413 tillägg (Anders 2026-12-28) — byn-nivå (V) shot utan paneler
// så prestandavinsten syns på själva byn, inte morgonens paneler.
// Kameran forceras till village-preset (900 m uppifrån) via __nxCamera.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order413/punkt2-prestanda');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const SUFFIX = process.env.SUFFIX ?? 'efter';
const b = await chromium.launch({ headless: false });

const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
});
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${PORT}/#playtest=1&business=restaurant&start=dinner15&seed=42`);
await p.waitForTimeout(3500);
// Fyll "Din verksamhet"-namn + öppna.
const nameInput = p.locator('input[placeholder*="Verksamhetens namn"]').first();
if (await nameInput.count() > 0) {
  await nameInput.fill('T');
  await p.waitForTimeout(300);
  const open = p.locator('button:has-text("Öppna verksamheten")').first();
  await open.click();
  await p.waitForTimeout(1500);
}
const skip = p.locator('[data-testid="d18-skip"]').first();
if (await skip.count() > 0) { await skip.click(); await p.waitForTimeout(800); }
const rc = p.locator('[data-testid="rules-close"]').first();
if (await rc.count() > 0) { await rc.click(); await p.waitForTimeout(400); }
await p.waitForTimeout(3000);
// Klicka på canvas så V-tangenten träffar scenen.
await p.locator('canvas').first().click();
await p.waitForTimeout(500);
await p.keyboard.press('v');
await p.waitForTimeout(3500);
await p.screenshot({ path: resolve(OUT, `byn-nivå-${SUFFIX}.png`) });
console.log(`byn-nivå-${SUFFIX}.png`);
await ctx.close();
await b.close();
