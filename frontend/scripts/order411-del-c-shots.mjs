// ORDER 411 Del C — skärmbildsscript för jordglobens G01-G04 skärmar
// enligt D21 del 3 v3. Tar en skärmbild av:
//   G01-vila           — globen innan snurr (jordglob-canvas monterad)
//   G02d-stannat       — efter snurr (klickat "Tryck för att snurra")
//   G03a-zoom-landet   — zoom-vyn på Frankrike (data-level=land)
//   G04a-fraga         — frågorna ("Kommer snart" eftersom approved=false)

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order411/jordglob');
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

    await page.locator('[data-testid="new-game"]').click();
    await page.waitForSelector('[data-testid="register-screen"]', { timeout: 25_000 });
    await page.locator('[data-testid="register-name"]').fill(`Globen-${vp.name}`);
    await page.locator('[data-testid="register-next"]').click();
    await page.locator('[data-testid="register-research-no"]').click();
    await page.locator('[data-testid="register-next-sign"]').click();
    await page.locator('[data-testid="register-sign"]').click();
    step('register', 'Registrering klar', true);

    // Opening skip.
    for (let i = 0; i < 30; i++) {
      const opening = page.locator('[data-testid="opening"]');
      if (await opening.count() === 0) break;
      await page.keyboard.press('Escape');
      await delay(400);
    }
    step('opening', 'Öppningen hoppades över', true);

    // D18 if any.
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
    } catch {}

    // Åsa → practice-room Stensöta.
    const mentorNext = page.locator('[data-testid="mentor-next"]');
    try {
      await mentorNext.waitFor({ state: 'visible', timeout: 5_000 });
      await mentorNext.click();
      await page.waitForSelector('[data-testid="practice-room"][data-pavilion="stensota"]', { timeout: 10_000, state: 'visible' });
    } catch {}
    step('practice', 'Övningsrummet öppnat', true);

    // Snurra jordgloben.
    const snurra = page.locator('[data-testid="practice-open-jordglob"]');
    await snurra.waitFor({ state: 'visible', timeout: 10_000 });
    await snurra.click();
    await page.waitForSelector('[data-testid="jordglob"]', { timeout: 10_000 });
    await page.waitForSelector('[data-testid="jordglob-canvas"]', { timeout: 15_000 });
    await delay(1200); // låt canvasen rita sig
    step('jordglob-mounted', 'Jordgloben är monterad', true);

    // G01-vila — globen innan snurret.
    await page.screenshot({ path: resolve(OUT, `${vp.name}-G01-vila.png`) });
    step('G01', 'G01-vila sparad', true);

    // G02d — klicka "Tryck för att snurra". Snurret tar SPIN_DURATION_MS
    // (3,2 s). Efter snurret är spelaren i G02d-läget: globen stilla,
    // landet tänt. Zooma in-knappen dyker upp; spelaren klickar den för
    // att gå till G03a. Vi tar skärmbilden EFTER att Zooma in-knappen
    // syns (ett garanterat tecken på att vi är i G02d, inte i G03a).
    const spinBtn = page.locator('[data-testid="jordglob-spin-btn"]');
    await spinBtn.waitFor({ state: 'visible', timeout: 5_000 });
    await spinBtn.click();
    const zoomIntoBtn = page.locator('[data-testid="jordglob-zoom-into"]');
    try {
      await zoomIntoBtn.waitFor({ state: 'visible', timeout: 8_000 });
      await delay(300);
      await page.screenshot({ path: resolve(OUT, `${vp.name}-G02d-stannat.png`) });
      step('G02d', 'G02d-stannat sparad (globen stilla, landet tänt, Zooma in-knapp syns)', true);
    } catch {
      step('G02d-fail', 'Zooma in-knappen dök inte upp efter snurret', false);
    }

    // G03a — klicka Zooma in för att gå till zoom-land vyn.
    try {
      await zoomIntoBtn.click();
      await page.waitForSelector('[data-testid="jordglob-zoom"]', { timeout: 5_000 });
      await delay(600);
      await page.screenshot({ path: resolve(OUT, `${vp.name}-G03a-zoom-landet.png`) });
      step('G03a', 'G03a-zoom-landet sparad', true);

      // Klicka ett distrikt (bourgogne är synlig/klickbar).
      const bourgogne = page.locator('[data-testid="jordglob-zoom-region-bourgogne"]');
      if (await bourgogne.count() > 0 && await bourgogne.isVisible().catch(() => false)) {
        await bourgogne.click();
        await delay(600);
        // På brons stannar zoomen vid distrikt → går till frågor.
        const questions = page.locator('[data-testid="jordglob-questions"]');
        if (await questions.count() > 0) {
          await page.screenshot({ path: resolve(OUT, `${vp.name}-G04a-fraga.png`) });
          step('G04a', 'G04a-fraga sparad ("Kommer snart")', true);
        } else {
          // Om zoom gick till dist-nivån.
          await page.screenshot({ path: resolve(OUT, `${vp.name}-G03b-distriktet.png`) });
          step('G03b', 'G03b-distriktet sparad', true);
        }
      } else {
        step('bourgogne-click', 'Bourgogne-knappen inte hittad (skippar G03b/G04a)', false);
      }
    } catch (e) {
      step('zoom-wait', `Zoom-vy inte redo: ${e.message.slice(0, 100)}`, false);
    }

    // ORDER 411b Punkt 4 — G06 Nivåerna: gå tillbaka till globen och klicka
    // "Nivåerna"-knappen.
    try {
      // Stäng alla öppna vyer med Escape, gå tillbaka till jordglob-globe-läget.
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Escape');
        await delay(200);
      }
      // Återgå till practice-room → jordgloben → "Nivåerna"-knappen.
      const practiceLink = page.locator('[data-testid="practice-open-jordglob"]').first();
      if (await practiceLink.count() > 0) {
        await practiceLink.click().catch(() => {});
        await delay(600);
      }
      const levelsBtn = page.locator('[data-testid="jordglob-open-levels"]');
      if (await levelsBtn.count() > 0 && await levelsBtn.isVisible().catch(() => false)) {
        await levelsBtn.click();
        await delay(600);
        await page.screenshot({ path: resolve(OUT, `${vp.name}-G06-nivaerna.png`) });
        step('G06', 'G06-nivåerna sparad', true);
      } else {
        step('G06-skip', 'Nivåer-knappen ej hittad (kräver globen i view)', false);
      }
    } catch (e) {
      step('G06-crash', `G06 fel: ${e.message.slice(0, 80)}`, false);
    }

    return { viewport: vp.name, ok: steps.filter((s) => !s.ok).length === 0, steps };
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
writeFileSync(resolve(OUT, 'del-c-shots.json'), JSON.stringify(results, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} viewports passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
