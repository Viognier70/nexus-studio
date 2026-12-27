// ORDER 409c (Anders 2026-12-26) — e2e-test för spelarvägen till
// jordgloben, UTAN dev-hookar, UTAN #playtest=1-genvägar och UTAN
// force-klick eller mus-koordinater.
//
// Anders klagan 2026-12-26: Öva och jordgloben går inte att nå i den
// riktiga spelvägen. Det här skriptet klickar sig fram som en spelare,
// från nytt spel → Måltidens hus → Stensöta → Öva → Snurra jordgloben
// → Frankrike, mot `npm run build && npm run preview`, i två format:
// 1280×720 (standard) och 1200×650 (minsta provspelsformatet).
//
// Körning:
//   cd frontend
//   npm run build
//   npx vite preview --port 4173 --host 127.0.0.1 &
//   node scripts/order409c-player-path.mjs
//
// REGLER (per Anders 2026-12-26 iter 2):
//   - Inga window.__nx*-hookar.
//   - Ingen #playtest=1.
//   - Ingen `page.evaluate` som pokar sim-state.
//   - locator.click() — ingen `force: true`, inga mouse.click(x, y).
//   - Fångas ett klick upp av ett annat element ska testet bli rött.

import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order409c');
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

    // Load preview (no #playtest).
    await page.goto(URL_BASE, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="start-screen"]', { timeout: 20_000, state: 'attached' });
    step('load', 'Preview-sidan laddade startskärmen', true);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-01-start.png`) });

    // Nytt spel.
    await page.locator('[data-testid="new-game"]').click();
    await page.waitForSelector('[data-testid="register-screen"]', { timeout: 10_000 });
    step('new-game', 'Klickade Nytt spel; namnregistreringen är öppen', true);

    // ORDER 410 Del 1.1 — inskrivningen ett val per steg: name → research → sign.
    // Steg 1: namn → Vidare.
    await page.locator('[data-testid="register-name"]').fill(`Provspel-${vp.name}`);
    await page.locator('[data-testid="register-next"]').click();
    await page.waitForSelector('[data-testid="register-research-no"]', { timeout: 5_000, state: 'visible' });
    step('register-name', 'Fyllde i namn och gick till forsknings-steget', true);
    // Steg 2: nej på forskning → Vidare.
    await page.locator('[data-testid="register-research-no"]').click();
    await page.locator('[data-testid="register-next-sign"]').click();
    await page.waitForSelector('[data-testid="register-sign"]', { timeout: 5_000, state: 'visible' });
    step('register-research', 'Svarade Nej på forskning och gick till signeringen', true);
    // Steg 3: signera.
    await page.locator('[data-testid="register-sign"]').click();
    step('register-sign', 'Signerade', true);

    // OpeningSequence — hoppa över med Escape-tryck (tangentbord är
    // officiell väg per OpeningSequence.tsx:88-101).
    for (let i = 0; i < 30; i++) {
      const opening = page.locator('[data-testid="opening"]');
      if (await opening.count() === 0) break;
      await page.keyboard.press('Escape');
      await delay(400);
    }
    step('opening', 'OpeningSequence hoppades över', true);

    // D18-inledningen om den visas.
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
      step('d18-opening', 'Spelade igenom D18-inledningen', true);
    }

    // Spelets regler-kort stänger första morgonen.
    const rulesClose = page.locator('[data-testid="rules-close"]');
    try {
      await rulesClose.waitFor({ state: 'visible', timeout: 6_000 });
      await rulesClose.click();
    } catch { /* kan saknas */ }

    // ORDER 410 Del 1.8 — Åsas sista ruta leder direkt till övningsrummet i Stensöta.
    // Om M1 (mentor-skärmen för practice-steget) visas: klicka Vidare och vänta på
    // practice-room (openPractice('stensota') anropas av MentorPanel i StrategicApp).
    const mentorNext = page.locator('[data-testid="mentor-next"]');
    let directPath = false;
    try {
      await mentorNext.waitFor({ state: 'visible', timeout: 5_000 });
      await mentorNext.click();
      await page.waitForSelector('[data-testid="practice-room"][data-pavilion="stensota"]', { timeout: 10_000, state: 'visible' });
      directPath = true;
      step('asa-direct', 'Åsas sista ruta öppnade övningsrummet direkt (Del 1.8)', true);
      await page.screenshot({ path: resolve(OUT, `${vp.name}-02-house.png`) });
    } catch {
      // Fall tillbaka till MD1-vägen om M1 inte visas (t.ex. seenBefore).
    }

    if (!directPath) {
      // MenuRail → Måltidens hus. Standardklick, inga koordinater.
      await page.waitForSelector('[data-testid="menu-rail"]', { timeout: 20_000, state: 'visible' });
      const husBtn = page.locator('[data-testid="menu-rail-hus"]');
      await husBtn.click();
      step('open-house', 'Klickade Måltidens hus i MenuRail', true);

      // Introduktionen kan visa house-intro.
      const houseIntro = page.locator('[data-testid="house-intro-continue"]');
      if (await houseIntro.count() > 0 && await houseIntro.isVisible().catch(() => false)) {
        await houseIntro.click();
      }
      await page.waitForSelector('[data-testid="maltidens-hus"]', { timeout: 10_000, state: 'visible' });
      step('house-open', 'Måltidens hus är öppet (medaljerna-sidan MD1)', true);
      await page.screenshot({ path: resolve(OUT, `${vp.name}-02-house.png`) });

      // Öva vid Stensöta — standardklick. Fångas klicket upp av MenuRail
      // eller ett annat element blir testet rött här.
      const ovaStensota = page.locator('[data-testid="md1-practice-stensota"]');
      await ovaStensota.waitFor({ state: 'visible', timeout: 10_000 });
      await ovaStensota.click();
      step('md1-practice', 'Klickade Öva vid Stensöta (md1-practice-stensota)', true);
    }

    // PracticeRoom.
    await page.waitForSelector('[data-testid="practice-room"][data-pavilion="stensota"]', { timeout: 10_000, state: 'visible' });
    step('practice-room', 'Övningsrummet för Stensöta är öppet', true);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-03-practice-room.png`) });

    // Snurra jordgloben.
    const snurra = page.locator('[data-testid="practice-open-jordglob"]');
    await snurra.waitFor({ state: 'visible', timeout: 10_000 });
    await snurra.click();
    step('snurra', 'Klickade Snurra jordgloben', true);

    // Jordgloben + canvas.
    await page.waitForSelector('[data-testid="jordglob"]', { timeout: 10_000 });
    await page.waitForSelector('[data-testid="jordglob-canvas"]', { timeout: 15_000 });
    await delay(800);
    step('jordglob', 'Jordgloben är monterad med canvas', true);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-04-jordglob.png`) });

    // Frankrike via "Välj plats själv"-knappen.
    const fraBtn = page.locator('[data-testid="jordglob-pick-FRA"]');
    await fraBtn.waitFor({ state: 'visible', timeout: 10_000 });
    await fraBtn.click();
    step('pick-france', 'Klickade Frankrike; zoom-vyn är igång', true);

    await page.waitForSelector('[data-testid="jordglob-zoom"]', { timeout: 10_000 });
    const level = await page.locator('[data-testid="jordglob-zoom"]').getAttribute('data-level');
    step('zoom-mounted', `Zoom-vyn är monterad (data-level=${level})`, level === 'land', level ?? 'null');
    await page.screenshot({ path: resolve(OUT, `${vp.name}-05-zoom-land.png`) });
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
writeFileSync(resolve(OUT, 'player-path.json'), JSON.stringify(results, null, 2));
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter((r) => r.ok).length}/${results.length} viewports passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
