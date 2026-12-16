// ORDER 387 (Anders 2026-12-16) — skärmbilder av det verkliga flödet:
// morgon → LadderOfferCard (MedaljOverlay) → WheelOfCuisine → NamnOverlay
// → ForberedKvallen → första kvällen. Alla overlayer är nu de som
// LadderOfferCard, NameEntryOverlay och FirstEveningPrepGate renderar
// i spelets vanliga flöde, inte dev-demo-hookarna.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order387');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--no-sandbox', '--disable-gpu-sandbox', '--window-size=1280,720']
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  try {
    localStorage.clear();
    localStorage.setItem('nexus.lang', 'sv');
  } catch {}
});
const page = await ctx.newPage();
const report = { startedAt: new Date().toISOString(), shots: [] };

async function shot(name) {
  await page.screenshot({ path: resolve(OUT, `${name}.png`), fullPage: false, timeout: 15000 });
  report.shots.push({ name, ok: true });
  console.log(`  ✓ ${name}.png`);
}

async function waitFor(selector, timeout = 10000) {
  try { await page.waitForSelector(selector, { timeout }); return true; } catch { return false; }
}

try {
  // Playtest med foodtruck-override: namnet behövs, introduktionen hoppas över.
  // Stället vi vill nå: morgon, businessClass=null, introduction.bestExamCorrect=6
  // så LadderOfferCard öppnar MedaljOverlay. Hoppar över Nytt spel-flödet.
  console.log('\n== Starta → seed exam → medaljsidan ==');
  await page.goto(`${URL_BASE}/#playtest=1`);
  await delay(3000);

  // Klick Nytt spel om det syns, annars direkt till register.
  const started = await page.$('[data-testid="new-game"]');
  if (started) {
    await started.scrollIntoViewIfNeeded();
    await started.click();
    await delay(600);
  }
  // Registrera namn + Signera (consent): sätter upp introduktionen.
  const regName = await page.$('[data-testid="register-name"]');
  if (regName) {
    await regName.fill('Åsa');
    await delay(200);
    const sign = await page.$('[data-testid="register-sign"]');
    if (sign) await sign.click();
    await delay(2000);
  }

  // Introduktionsfilmen körs. Opening-dynken är klickbar och hoppar över (efter 3s).
  if (await waitFor('[data-testid="opening"]', 8000)) {
    await delay(3500);
    for (let i = 0; i < 4; i++) {
      try { await page.click('[data-testid="opening"]'); await delay(600); } catch { break; }
      const stillOpen = await page.$('[data-testid="opening"]');
      if (!stillOpen) break;
    }
  }
  await delay(1500);

  // "Spelets regler"-kortet (RulesPanel) dyker upp — klicka Börja.
  if (await waitFor('[data-testid="rules-close"]', 5000)) {
    await page.click('[data-testid="rules-close"]');
    await delay(800);
  }

  // Mentorsen (Åsa) startar guiden — hoppa över den.
  if (await waitFor('[data-testid="mentor-skip"]', 5000)) {
    await page.click('[data-testid="mentor-skip"]');
    await delay(1500);
  }

  // Dev-seed exam-result så LadderOfferCard öppnar MedaljOverlay (introduction måste finnas).
  await page.evaluate(() => {
    const w = window;
    if (typeof w.__nxSimDispatch === 'function') {
      w.__nxSimDispatch({ type: 'DEV_SEED_EXAM_RESULT', correct: 6 });
    }
  });
  await delay(1500);

  // Testa om MedaljOverlay kom upp
  const medalShown = await waitFor('[data-testid="medalj-overlay"]', 6000);
  if (medalShown) {
    await shot('real-01-medalj-live');
  } else {
    console.warn('  ! MedaljOverlay syns inte — fångar aktuell vy');
    await shot('real-01-medalj-miss');
  }

  // Klicka "Ta foodtrucken" → WheelGate
  console.log('\n== Ta foodtrucken → Hjulet ==');
  if (await waitFor('[data-testid="medalj-take"]', 4000)) {
    await page.click('[data-testid="medalj-take"]');
    await delay(1500);
    if (await waitFor('[data-testid="wheel-of-cuisine"]', 8000)) {
      await shot('real-02-hjulet-live');
      // Klicka "Ta köket"
      if (await waitFor('[data-testid="wheel-accept"]', 3000)) {
        await page.click('[data-testid="wheel-accept"]');
      } else if (await waitFor('[data-testid="wheel-pick-this"]', 3000)) {
        await page.click('[data-testid="wheel-pick-this"]');
      }
      await delay(1200);
    } else {
      await shot('real-02-hjulet-miss');
    }
  }

  // NamnOverlay
  console.log('\n== NamnOverlay ==');
  if (await waitFor('[data-testid="namn-overlay"]', 8000)) {
    const input = await page.$('[data-testid="namn-input"]');
    if (input) { await input.click({ clickCount: 3 }); await input.type('Grillstugan'); }
    await delay(400);
    await shot('real-03-namn-live');
    if (await waitFor('[data-testid="namn-ok"]', 3000)) {
      await page.click('[data-testid="namn-ok"]');
      await delay(1500);
    }
  } else {
    await shot('real-03-namn-miss');
  }

  // ForberedKvallen (FirstEveningPrepGate)
  console.log('\n== ForberedKvallen (prep-overlay) ==');
  if (await waitFor('[data-testid="prep-overlay"]', 8000)) {
    await shot('real-04-forbered-live');
  } else {
    await shot('real-04-forbered-miss');
  }
} catch (e) {
  console.error('FATAL:', e.message);
  try { await page.screenshot({ path: resolve(OUT, 'real-99-fatal.png') }); } catch {}
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'real-flow.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok`);
await browser.close();
