// ORDER 411c Punkt 3 (Anders 2026-12-27) — byn under kvällen med konkurrenter.
//
// SKÄRMBILDSSCRIPT: använder #playtest=1&business=foodtrucken för att starta
// spelaren med foodtruck på morgonen (dev-shortcut tillåten av CLAUDE.md när
// playtest=1 är satt). Därefter klickar vi "Öppna för kvällen" (open-doors)
// som en spelare, väntar tills kvällen är igång (period = 'dinner') och
// zoomar till byn-nivån. Skärmbilden visar konkurrenternas köer och
// pristavlor vid Kvarnkrogen, Prästgatans krog, Bergsmansöl och Torgets
// vinkällare (RivalDisplays är aktiv när cal.isServiceDay && gameStarted).

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order411');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 4173;
const URL_BASE = `http://localhost:${PORT}/#playtest=1&business=foodtrucken`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

async function runOne(vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  const steps = [];
  function step(key, label, ok, detail) {
    steps.push({ key, label, ok, detail: detail ?? null });
    console.log(`  ${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
  }
  try {
    console.log(`\n=== ${vp.name} ===`);
    await page.goto(URL_BASE, { waitUntil: 'networkidle' });
    // #playtest=1&business=foodtrucken ger direkt spelaren en foodtruck på
    // morgonen (StrategicApp sätter 'Testvagnen' som namn automatiskt).
    // FirstEveningPrepGate öppnar ForberedKvallen-overlayen när hasName +
    // businessClass + morning + eveningResults.length === 0.
    await delay(4500);
    step('load', 'Preview laddad med #playtest=1&business=foodtrucken', true);

    // Opening skip.
    for (let i = 0; i < 30; i++) {
      const opening = page.locator('[data-testid="opening"]');
      if (await opening.count() === 0) break;
      await page.keyboard.press('Escape');
      await delay(400);
    }
    step('opening', 'Öppningen hoppades över', true);

    // Stäng ev. rules-card.
    const rulesClose = page.locator('[data-testid="rules-close"]');
    try {
      await rulesClose.waitFor({ state: 'visible', timeout: 4_000 });
      await rulesClose.click({ force: true });
      await delay(400);
    } catch {}

    // ORDER 411c Punkt 3 — klicka "Öppna för kvällen" som spelare.
    const prepOverlay = page.locator('[data-testid="prep-overlay"]');
    let openedDoors = false;
    try {
      await prepOverlay.waitFor({ state: 'attached', timeout: 15_000 });
      const btn = page.locator('[data-testid="prep-open"]').first();
      await btn.waitFor({ state: 'attached', timeout: 5_000 });
      await btn.click({ force: true });
      openedDoors = true;
      step('open-doors', 'Klickade Öppna för kvällen (prep-open)', true);
      await delay(2000);
    } catch (e) {
      step('open-doors-fail', `prep-open ej nådd: ${e.message.slice(0, 80)}`, false);
    }

    // ORDER 411d Punkt 2 (Anders 2026-12-27) — ta bilden MITT I kvällen,
    // när gästerna har kommit. Höj simulationsspeed till 4× och vänta tills
    // villageLive.arrived summan är > 0 (gäster är inne i byn), eller max
    // 60 s realtid. Konkurrenterna (AI_COMPETITORS) ska synas med köer+tavlor.
    await page.evaluate(() => {
      // Hitta speed-knapp 4× i SpeedToggle (ingen testid; text matchar).
      const speedToggle = document.querySelector('[data-testid="speed-toggle"]');
      if (!speedToggle) return;
      const buttons = speedToggle.querySelectorAll('button');
      for (const b of Array.from(buttons)) {
        if (b.textContent && b.textContent.trim().startsWith('4')) {
          b.click();
          return;
        }
      }
    });
    // Vänta tills simuleringen hunnit en bit (kvällen är igång + gäster).
    let waitedMs = 0;
    while (waitedMs < 60_000) {
      await delay(2000);
      waitedMs += 2000;
      const info = await page.evaluate(() => ({
        onWay: Number(document.body?.dataset?.villageOnWay ?? 0),
        groups: Number(document.body?.dataset?.villageGroups ?? 0),
        arrivedPlayer: Number(document.body?.dataset?.villageArrivedPlayer ?? 0),
        outHomes: Number(document.body?.dataset?.villageOutHomes ?? 0)
      }));
      if (info.outHomes > 2 || info.arrivedPlayer > 0 || info.groups > 2) break;
    }
    step('evening-progress', `Väntade ${waitedMs / 1000}s på kvällen att komma igång`, true);

    // Klicka village-toggle via DOM (zoomar till byn-nivån 660m).
    await page.evaluate(() => {
      const btn = document.querySelector('[data-testid="village-toggle"]');
      if (btn) btn.click();
    });
    await delay(5000);
    const levelAtShot = await page.evaluate(() => document.body?.dataset?.level ?? 'unknown');
    step('zoom-byn', `body.dataset.level=${levelAtShot}`, levelAtShot === 'village');

    await page.screenshot({ path: resolve(OUT, `${vp.name}-byn-med-rivaler.png`) });
    step('screenshot', `Skärmbild sparad: ${vp.name}-byn-med-rivaler.png`, true);

    // ORDER 411d — läs RivalDisplays debug-state.
    const rivalDebug = await page.evaluate(() => ({
      n: document.body?.dataset?.rivalN ?? '?',
      show: document.body?.dataset?.rivalShow ?? '?',
      d: document.body?.dataset?.rivalD ?? '?',
      scale: document.body?.dataset?.rivalScale ?? '?',
      visible: document.body?.dataset?.rivalVisible ?? '?',
      cal: document.body?.dataset?.rivalCal ?? '?',
      game: document.body?.dataset?.rivalGame ?? '?',
      proj: document.body?.dataset?.rivalProj ?? '?'
    }));
    step('rival-debug', `rival n=${rivalDebug.n} show=${rivalDebug.show} d=${rivalDebug.d}m scale=${rivalDebug.scale} visible=${rivalDebug.visible} cal=${rivalDebug.cal} game=${rivalDebug.game}`, true);
    step('rival-proj', `skärmkoord: ${rivalDebug.proj}`, true);

    const canvasCount = await page.evaluate(() => document.querySelectorAll('canvas').length);
    step('canvas-mounted', `Canvas-element: ${canvasCount}`, canvasCount > 0, String(canvasCount));

    return { viewport: vp.name, ok: steps.every((s) => s.ok), steps };
  } catch (e) {
    step('crash', `Fel: ${e.message.slice(0, 180)}`, false);
    try { await page.screenshot({ path: resolve(OUT, `${vp.name}-crash.png`) }); } catch {}
    return { viewport: vp.name, ok: false, steps, error: e.message };
  } finally {
    await ctx.close();
  }
}

const results = [];
for (const vp of VIEWPORTS) {
  results.push(await runOne(vp));
}

const allOk = results.every((r) => r.ok);
writeFileSync(resolve(OUT, 'del-b-shots.json'), JSON.stringify(results, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} viewports passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
