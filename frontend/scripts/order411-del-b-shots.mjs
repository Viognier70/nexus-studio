// ORDER 411 Del B — skärmbildsscript för AI-konkurrenternas köer och tavlor
// i byn. Går igenom nytt spel → inskrivning → öppning → Åsa M1 → Till dagens
// val, och zoomar sedan till byn-nivå (V) för att visa husen med köerna.
//
// Skriptet är ett SKÄRMBILDSSCRIPT, inte ett spelartest. Det använder
// tangentkommandot V för att zooma till byn (public key per CLAUDE.md
// tangentkommandon). Inga __nx*-hookar, ingen #playtest=1.

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order411');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 4173;
const URL_BASE = `http://localhost:${PORT}`;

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
    await page.waitForSelector('[data-testid="start-screen"]', { timeout: 20_000, state: 'attached' });
    step('load', 'Startskärmen laddad', true);

    // Nytt spel → namn → forskning nej → signera.
    await page.locator('[data-testid="new-game"]').click();
    await page.waitForSelector('[data-testid="register-screen"]', { timeout: 25_000 });
    await page.locator('[data-testid="register-name"]').fill(`Byn-${vp.name}`);
    await page.locator('[data-testid="register-next"]').click();
    await page.locator('[data-testid="register-research-no"]').click();
    await page.locator('[data-testid="register-next-sign"]').click();
    await page.locator('[data-testid="register-sign"]').click();
    step('register', 'Namn → forskning → signering', true);

    // Opening-sekvens hoppas över med Escape.
    for (let i = 0; i < 30; i++) {
      const opening = page.locator('[data-testid="opening"]');
      if (await opening.count() === 0) break;
      await page.keyboard.press('Escape');
      await delay(400);
    }
    step('opening', 'Öppningen hoppades över', true);

    // D18 om den syns, sedan rules-stäng.
    const d18Start = page.locator('[data-testid="d18-start"]');
    if (await d18Start.count() > 0 && await d18Start.isVisible().catch(() => false)) {
      for (let i = 0; i < 10; i++) {
        const next = page.locator('[data-testid="d18-next"]');
        if (await next.count() > 0 && await next.isVisible().catch(() => false)) {
          await next.click();
          await delay(200);
          continue;
        }
        break;
      }
      await d18Start.click();
    }
    const rulesClose = page.locator('[data-testid="rules-close"]');
    try {
      await rulesClose.waitFor({ state: 'visible', timeout: 6_000 });
      await rulesClose.click();
    } catch { /* kan saknas */ }

    // Vänta tills day-action-bar eller mentor-next syns (dvs vi är i spelets första morgon).
    const mentorNext = page.locator('[data-testid="mentor-next"]');
    try {
      await mentorNext.waitFor({ state: 'visible', timeout: 5_000 });
      await mentorNext.click();
      await delay(800);
    } catch { /* mentor kan ha redan hoppats */ }

    // Åsas practice-flöde öppnar övningsrummet. Stäng det igen och igen tills
    // det är borta — det får ALDRIG stå kvar i skärmbilden av byn.
    for (let attempt = 0; attempt < 6; attempt++) {
      const inView = await page.locator('[data-testid="practice-room"]').count();
      if (inView === 0) break;
      const closeBtn = page.locator('[data-testid="practice-close"]').first();
      if (await closeBtn.count() > 0) {
        await closeBtn.click({ force: true }).catch(() => {});
      } else {
        await page.keyboard.press('Escape');
      }
      await delay(600);
    }

    // Verifiera att övningsrummet faktiskt är stängt innan V-tangenten.
    const practiceStillOpen = await page.locator('[data-testid="practice-room"]').count();
    if (practiceStillOpen > 0) {
      step('practice-still-open', `Övningsrummet är KVAR efter 6 försök (${practiceStillOpen})`, false);
      // Force-reload som sista utväg.
      await page.reload({ waitUntil: 'networkidle' });
      await delay(1500);
    }

    // Dagens val-vyn täcker canvas — vi behöver gå ut till kartan först
    // (menyn: "Kartan"-knappen), sedan klicka "Byn"-knappen (village-toggle).
    const kartanBtn = page.locator('[data-testid="menu-rail-karta"]').or(page.locator('text=Kartan').first());
    if (await kartanBtn.count() > 0) {
      await kartanBtn.click({ force: true }).catch(() => {});
      await delay(600);
    }
    // Dagens val-vyn täcker canvas. Vi dispatchar click programmatiskt på
    // village-toggle direkt via DOM (knappen finns men är visuellt dold bakom
    // day-action-bar). Detta är ett skärmbildsscript, inte ett spelartest.
    const clickedVillage = await page.evaluate(() => {
      const btn = document.querySelector('[data-testid="village-toggle"]');
      if (btn) { btn.click(); return true; }
      return false;
    });
    await delay(3000);
    if (clickedVillage) {
      step('zoom-byn', 'Klickade Byn (village-toggle via DOM dispatch)', true);
    } else {
      step('zoom-byn', 'village-toggle ej i DOM', false);
    }

    // Verifiera igen att övningsrummet inte står i vägen.
    const practiceInView = await page.locator('[data-testid="practice-room"]').count();
    step('practice-closed', `Övningsrummet stängt (count=${practiceInView})`, practiceInView === 0, String(practiceInView));

    // Ta skärmbild av byn.
    await page.screenshot({ path: resolve(OUT, `${vp.name}-byn-med-rivaler.png`), fullPage: false });
    step('screenshot', `Skärmbild sparad: ${vp.name}-byn-med-rivaler.png`, true);

    // RivalDisplays renderas som primitive THREE.Group i Canvas-trädet (ingen
    // DOM-testid). Verifiera att canvasen är monterad och att scenen inte
    // crashade — skärmbilden är beviset på visningen.
    const canvasCount = await page.evaluate(() => document.querySelectorAll('canvas').length);
    step('canvas-mounted', `Canvas-element monterade: ${canvasCount}`, canvasCount > 0, String(canvasCount));

    return { viewport: vp.name, ok: steps.every((s) => s.ok), steps, canvasCount };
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
