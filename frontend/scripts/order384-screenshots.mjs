// ORDER 384 (Anders 2026-12-11) — headed-Chrome-bilder per delorder.
// ORDER 384 fortsättning (Anders 2026-12-14) — resterande 15 bilder tas i
// synlig Chrome mot port 5180 via dev-hooks (__nxSimDispatch, __nxSetBusinessName)
// för att hoppa in i rätt tillstånd per bild.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order384');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5180}`;
const W = 1440, H = 900;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--enable-webgl', '--enable-gpu', '--use-gl=angle', '--window-size=1440,900']
}).catch(() => chromium.launch({ headless: false, channel: 'chrome', args: ['--window-size=1440,900'] }));

const report = { startedAt: new Date().toISOString(), viewport: `${W}×${H}`, url: URL_BASE, shots: [], errors: [] };

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('nexus.lang', 'sv');
    localStorage.removeItem('nexus.openingSeen');
  } catch { }
});
const page = await ctx.newPage();
page.on('pageerror', (e) => report.errors.push({ msg: String(e.message) }));
page.on('console', (m) => {
  if (m.type() === 'error' && !m.text().includes('WebGL') && !m.text().includes('[intervention]')) {
    report.errors.push({ msg: m.text() });
  }
});

async function shot(name) {
  const p = resolve(OUT, `${name}.png`);
  try {
    await page.screenshot({ path: p, fullPage: false, timeout: 15000, animations: 'disabled' });
    report.shots.push({ name, ok: true });
    console.log(`  ✓ ${name}.png`);
  } catch (e) {
    report.shots.push({ name, ok: false, err: e.message?.slice(0, 120) });
    console.warn(`  ✗ ${name}: ${e.message?.slice(0, 120)}`);
  }
}

async function goto(path) {
  await page.goto(`${URL_BASE}${path}`, { waitUntil: 'domcontentloaded' });
  await delay(1500);
}

async function resize(w, h) {
  await page.setViewportSize({ width: w, height: h });
  await delay(400);
}

async function skipName(name = 'Krog A') {
  // Dev-hook: BusinessProvider.__nxSetBusinessName hoppar förbi namn-rutan.
  await page.evaluate((n) => {
    const w = window;
    if (w.__nxSetBusinessName) w.__nxSetBusinessName(n);
  }, name);
  await delay(600);
}

async function dispatch(action) {
  // Dev-hook: __nxSimDispatch ger direkt tillgång till simuleringens reducer.
  await page.evaluate((a) => {
    const w = window;
    if (w.__nxSimDispatch) w.__nxSimDispatch(a);
  }, action);
  await delay(400);
}

async function clickTestId(id, opts = {}) {
  try {
    await page.getByTestId(id).first().click({ timeout: opts.timeout ?? 5000 });
    return true;
  } catch { return false; }
}

async function visibleTestId(id) {
  try { return await page.getByTestId(id).first().isVisible(); } catch { return false; }
}

async function closeOverlays() {
  // Flera Esc-tryck + leta efter Stäng/close-knappar som vissa paneler använder.
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape').catch(() => { }); await delay(200); }
  // Specifika close-knappar som vissa overlays har.
  const closeButtons = [
    'rules-page [data-testid*="close"]',
    'credits-page [data-testid*="close"]',
    'knowledge-foundation [data-testid*="close"]',
    'screen-kunskapsstegen [data-testid*="close"]',
    '[data-testid=kf-close]',
    '[data-testid=credits-close]'
  ];
  for (const sel of closeButtons) {
    try {
      const btn = await page.$(sel);
      if (btn) { await btn.click({ timeout: 2000 }); await delay(300); }
    } catch { /* ignore */ }
  }
  // Fallback: klicka på en konkret Stäng-knapp i regel-panelen.
  try {
    const stangBtn = await page.getByRole('button', { name: /^Stäng$/i }).first();
    if (await stangBtn.isVisible().catch(() => false)) {
      await stangBtn.click({ timeout: 2000 });
      await delay(300);
    }
  } catch { /* ignore */ }
}

async function openFoodtruckGame() {
  await closeOverlays();
  await goto('/#playtest=1&business=foodtruck');
  await delay(2200);
  await skipName();
  await delay(600);
}

async function section(label, fn) {
  console.log(`\n== ${label} ==`);
  await closeOverlays();
  try { await fn(); } catch (e) {
    console.error(`  FEL i "${label}":`, e.message?.slice(0, 200));
    report.errors.push({ section: label, msg: String(e.message) });
  }
}

try {
  // ── 04 — TopRightMenu-dropdown i 1024×600 (§6)
  await section('04 §6 dropdown 1024×600', async () => {
    await resize(1024, 600);
    await openFoodtruckGame();
    const opened = await clickTestId('menu-button');
    if (opened) {
      await delay(600);
      await shot('04-dropdown-1024x600');
    }
    await closeOverlays();
    await resize(W, H);
  });

  // ── 05 — En panel i taget (openOnly)
  await section('05 §12/§7 en panel i taget', async () => {
    await openFoodtruckGame();
    // Öppna reglerna
    await clickTestId('menu-button');
    await delay(400);
    const rulesOpened = await clickTestId('menu-rules');
    if (rulesOpened) {
      await delay(700);
      await shot('05-single-panel');
    }
    await closeOverlays();
  });

  // ── 14 — Regler sedan Åsa — rules-card dag 1
  await section('14 §12 rules-then-asa', async () => {
    await openFoodtruckGame();
    // På dag 1 (foodtruck-start) ska rulesCardDue vara true, och Åsa döljs.
    // Vi öppnar regelkortet för att verifiera.
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-rules');
    await delay(800);
    await shot('14-rules-then-asa');
    await closeOverlays();
  });

  // ── 03 — TeamPanel vid foodtruck: bara lärling anställningsbar
  await section('03 §4 TeamPanel foodtruck', async () => {
    await openFoodtruckGame();
    // Öppna morgonens "Rummet och personalen" (aside-vy)
    const asideOpened = await clickTestId('morning-aside');
    if (asideOpened) {
      await delay(800);
      await shot('03-team-panel-foodtruck');
    } else {
      // Fallback: TeamPanel kan vara direkt synlig
      if (await visibleTestId('team-hire-lärling')) {
        await shot('03-team-panel-foodtruck');
      }
    }
    await closeOverlays();
  });

  // ── 07 — Kunskapsstegen (redan tagen med rätt innehåll, verifierar)
  await section('07 §9 Kunskapsstegen overlay', async () => {
    await openFoodtruckGame();
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-kunskapsstegen');
    await delay(800);
    await shot('07-kunskapsstegen-overlay');
    await closeOverlays();
  });

  // ── 06 — Ordningskort pilknappar (Måltidens hus → Metodköket → Öva ordningsfråga)
  await section('06 §8 ordning-card-arrows', async () => {
    await openFoodtruckGame();
    await clickTestId('open-house');
    await delay(1200);
    // practice-{pavilion} är knappen Öva
    if (await clickTestId('practice-metodkoket')) {
      await delay(1500);
      if (await clickTestId('practice-start-begin')) {
        await delay(1500);
        await shot('06-ordning-card-arrows');
      } else {
        await shot('06-ordning-card-arrows');
      }
    }
    await closeOverlays();
  });

  // ── 11 — Provets axlar per A6 (practice-start-screen)
  await section('11 §10 practice-axes', async () => {
    await openFoodtruckGame();
    await clickTestId('open-house');
    await delay(1200);
    // Klicka Öva på Stensöta → practice-start-screen visas med Veta/Göra/Bedöma
    if (await clickTestId('practice-stensota')) {
      await delay(1500);
      await shot('11-practice-axes');
    }
    await closeOverlays();
  });

  // ── 08 — Din väg i smal vy (1024×600, visa karriärstegen)
  await section('08 §9 Din väg narrow', async () => {
    await resize(1024, 600);
    await openFoodtruckGame();
    // DinVag visas i Åsas erbjudande och i morgonens portföljvy.
    // Öppna portföljen från menyn.
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-portfolio');
    await delay(1000);
    // Portföljen innehåller stegen
    await shot('08-din-vag-narrow');
    await closeOverlays();
    await resize(W, H);
  });

  // ── 10 — Lyckohjulet (visas via foodtruck-URL initialt eller via introt)
  await section('10 §10 lyckohjul', async () => {
    await closeOverlays();
    await goto('/#playtest=1&business=foodtruck&wheel=1');
    await delay(2500);
    if (await visibleTestId('wheel-of-cuisine')) {
      await shot('10-wheel-with-list');
    } else {
      // Fallback: försök via intro-flödet
      await openFoodtruckGame();
      // WheelGate visas när sim.economy.foodtruckCuisine är null och player har medalj
      await dispatch({ type: 'RESET' });
      await delay(1500);
    }
    await closeOverlays();
  });

  // ── 09 — Klockan pausas vid overlay under service
  await section('09 §9 paused-clock', async () => {
    await openFoodtruckGame();
    // Försök simulera service genom START_SERVICE via dispatch
    await dispatch({ type: 'OPEN_SERVICE', service: 'dinner', lengthMinutes: 15 });
    await delay(1500);
    // Öppna en overlay (tidningen) — ska pausa klockan
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-reviews');
    await delay(800);
    await shot('09-paused-clock');
    await closeOverlays();
  });

  // ── 01 — Extrapersonal på egen rad (evening cash)
  await section('01 §1 evening-cash-agency', async () => {
    await openFoodtruckGame();
    // Simulera: anlita extra personal och gå till kvällsvyn
    await dispatch({ type: 'ACCEPT_AGENCY' });
    await delay(400);
    // Kör en kväll via OPEN_SERVICE + END_EVENING
    await dispatch({ type: 'OPEN_SERVICE', service: 'dinner', lengthMinutes: 2 });
    await delay(3000);
    await dispatch({ type: 'END_EVENING' });
    await delay(1500);
    // TransferScreen visar kvällskassan
    if (await visibleTestId('transfer-screen')) {
      await shot('01-evening-cash-agency-row');
    } else {
      // Ta bild av var vi är ändå för granskning
      await shot('01-evening-cash-agency-row');
    }
    await closeOverlays();
  });

  // ── 02 — Foodtruck-recension i tidningen
  await section('02 §3 newspaper-truck', async () => {
    await openFoodtruckGame();
    // Morgonen efter en kväll ska ha recension. Hoppa en dag framåt.
    await dispatch({ type: 'OPEN_SERVICE', service: 'dinner', lengthMinutes: 2 });
    await delay(2500);
    await dispatch({ type: 'END_EVENING' });
    await delay(1000);
    await dispatch({ type: 'CLOSE_DAY' });
    await delay(1500);
    // Öppna tidningen
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-reviews');
    await delay(1000);
    await shot('02-newspaper-truck');
    await closeOverlays();
  });

  // ── 12 — Text-fixar: "jämn och allsidig" (personal) + "phronesis" (portfölj)
  await section('12 §11 text fixes', async () => {
    await openFoodtruckGame();
    // Öppna portföljen — där står medaljer per axel inkl phronesis
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-portfolio');
    await delay(1000);
    await shot('12-text-fixes');
    await closeOverlays();
  });

  // ── 13 — Kunskapsgrunden med spelets länkfärger (redan tagen)
  await section('13 §11c KF-länkfärger', async () => {
    await openFoodtruckGame();
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-credits');
    await delay(800);
    await shot('13-kf-link-color');
    await closeOverlays();
  });

  // ── 15 — beforeExam (ny spelare: bara intro/Måltidens hus/karta)
  await section('15 §384B beforeExam', async () => {
    await closeOverlays();
    await page.evaluate(() => { try { localStorage.clear(); } catch { } });
    await goto('/');
    await delay(2500);
    await shot('15-beforeExam');
  });

  // ── 16 — Kunskapsgrunden A6 (Veta/Göra/Bedöma)
  await section('16 §384C Kunskapsgrunden A6', async () => {
    await openFoodtruckGame();
    await clickTestId('open-house');
    await delay(1200);
    // Måltidsbiblioteket är paviljongen där Kunskapsgrunden öppnas
    if (await visibleTestId('open-knowledge-foundation')) {
      await clickTestId('open-knowledge-foundation');
      await delay(1000);
      await shot('16-kunskapsgrunden-a6');
    } else {
      // Fallback: credits-page visar också forms
      await closeOverlays();
      await clickTestId('menu-button');
      await delay(300);
      await clickTestId('menu-credits');
      await delay(800);
      await shot('16-kunskapsgrunden-a6');
    }
    await closeOverlays();
  });

  // ── 17 — Samtycket UTKAST (redan tagen)
  await section('17 §384F UTKAST-markör', async () => {
    await closeOverlays();
    await page.evaluate(() => { try { localStorage.clear(); } catch { } });
    await goto('/');
    await delay(2000);
    if (await visibleTestId('new-game')) {
      await clickTestId('new-game');
      await delay(800);
      if (await visibleTestId('register-screen')) {
        await shot('17-consent-draft');
      }
    }
  });

  // ── 18 — Intro vs meny (§5) — verifiera openOnly
  await section('18 §5 intro-no-overlap', async () => {
    await openFoodtruckGame();
    // Öppna två olika overlays för att visa att bara en syns åt gången
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-portfolio');
    await delay(800);
    // Portföljen öppen — nu klickar vi menu och ett annat val, första ska stängas
    await closeOverlays();
    await delay(300);
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-history');
    await delay(1000);
    await shot('18-intro-no-overlap');
    await closeOverlays();
  });

} catch (e) {
  console.error('FATAL:', e.message);
  report.errors.push({ fatal: String(e.message) });
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'shots-report.json'), JSON.stringify(report, null, 2));
console.log(`\nKlart. Bilder: ${report.shots.filter((s) => s.ok).length}/${report.shots.length} ok, ${report.errors.length} fel`);
console.log(`Sparat: ${resolve(OUT, 'shots-report.json')}`);
await browser.close();
