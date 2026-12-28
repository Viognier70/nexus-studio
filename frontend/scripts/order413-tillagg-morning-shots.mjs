// ORDER 413 tillägg (Anders 2026-12-28) — morgonskärmens överlapp.
// Tar shot efter att prep-overlayn stängts så morgon-vyn syns, för att
// verifiera att:
//   - "Vägen mot stjärnan"-knappen (roadmap-btn) INTE täcker datumrutan (DayBadge)
//   - Målraden (GoalRow) INTE täcker rubriken "Vad gör du i dag?" (DayActionBar)

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order413/tillagg');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const SUFFIX = process.env.SUFFIX ?? 'efter';
const b = await chromium.launch({ headless: true });

for (const vp of [{ name: '1280x720', w: 1280, h: 720 }, { name: '1200x650', w: 1200, h: 650 }]) {
  const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
  await ctx.addInitScript(() => {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k); localStorage.setItem('nexus.lang', 'sv'); } catch {}
  });
  const p = await ctx.newPage();
  await p.goto(`http://127.0.0.1:${PORT}/#playtest=1&business=kvarterskrogen`);
  await p.waitForTimeout(3500);
  // Fyll "Din verksamhet"-namn + öppna.
  const nameInput = p.locator('input[placeholder*="Verksamhetens namn"]').first();
  if (await nameInput.count() > 0) {
    await nameInput.fill('Testrestaurang');
    await p.waitForTimeout(300);
    const open = p.locator('button:has-text("Öppna verksamheten")').first();
    await open.click();
    await p.waitForTimeout(1500);
  }
  const skip = p.locator('[data-testid="d18-skip"]').first();
  if (await skip.count() > 0) { await skip.click(); await p.waitForTimeout(800); }
  const rc = p.locator('[data-testid="rules-close"]').first();
  if (await rc.count() > 0) { await rc.click(); await p.waitForTimeout(400); }
  await p.waitForTimeout(1500);
  await p.screenshot({ path: resolve(OUT, `morning-${vp.name}-${SUFFIX}.png`) });
  console.log(`morning-${vp.name}-${SUFFIX}.png`);
  await ctx.close();
}
await b.close();
