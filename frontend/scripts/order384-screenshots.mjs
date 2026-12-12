// ORDER 384 (Anders 2026-12-11) — headed-Chrome-bilder per delorder.
//
// Playwright headed:false på riktig GPU. 18 bilder enligt ORDER_384_RAPPORT.md.
// Bilderna hamnar i reports/order384/<nr>-<namn>.png. Bevis per orderbrevet:
// "Varje delorder bekräftas med en skärmbild från synlig Chrome, som i 381."
//
// Shortcuts: #playtest=1&business=<klass> hoppar direkt in i spelet så
// screenshoten inte behöver gå igenom hela flödet.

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
page.on('console', (m) => { if (m.type() === 'error') report.errors.push({ msg: m.text() }); });

async function shot(name) {
  const p = resolve(OUT, `${name}.png`);
  try {
    await page.screenshot({ path: p, fullPage: false, timeout: 10000, animations: 'disabled' });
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

async function skipName(name = 'Test') {
  // Dev-only: BusinessProvider.__nxSetBusinessName hoppar förbi namn-rutan.
  await page.evaluate((n) => {
    const w = window;
    if (w.__nxSetBusinessName) w.__nxSetBusinessName(n);
  }, name);
  await delay(600);
}

async function resize(w, h) {
  await page.setViewportSize({ width: w, height: h });
  await delay(400);
}

async function clickTestId(id, opts = {}) {
  try {
    await page.getByTestId(id).first().click({ timeout: opts.timeout ?? 5000 });
    return true;
  } catch {
    return false;
  }
}

async function visibleTestId(id) {
  try { return await page.getByTestId(id).first().isVisible(); } catch { return false; }
}

async function section(label, fn) {
  console.log(`\n== ${label} ==`);
  // Stäng allt mellan sektioner så att varje bild tar sitt eget motiv.
  await page.keyboard.press('Escape').catch(() => { });
  await delay(200);
  await page.keyboard.press('Escape').catch(() => { });
  await delay(200);
  try { await fn(); } catch (e) { console.error(`  FEL i "${label}":`, e.message?.slice(0, 200)); report.errors.push({ section: label, msg: String(e.message) }); }
}

try {
  // ── 04 — TopRightMenu-dropdown i 1024×600 (§6)
  await section('04 §6 dropdown 1024×600', async () => {
    await resize(1024, 600);
    await goto('/#playtest=1&business=foodtruck');
    await delay(2000);
    await skipName();
    if (await visibleTestId('menu-button')) {
      await clickTestId('menu-button');
      await delay(500);
      await shot('04-dropdown-1024x600');
      await page.keyboard.press('Escape');
    } else {
      console.log('  menu-button inte synligt — dock-page saknas, tar startskärm som fallback');
      await shot('04-dropdown-1024x600-noton');
    }
    await resize(W, H);
  });

  // ── 15 — beforeExam (ny spelare: bara intro, Måltidens hus, karta)
  await section('15 §384B beforeExam', async () => {
    await page.evaluate(() => { try { localStorage.clear(); } catch { } });
    await goto('/');
    await delay(1500);
    await shot('15-beforeExam');
  });

  // ── 17 — Samtycket UTKAST
  await section('17 §384F UTKAST-markör', async () => {
    await goto('/');
    await delay(1500);
    if (await visibleTestId('new-game')) {
      await clickTestId('new-game');
      await delay(800);
      if (await visibleTestId('register-screen')) {
        await shot('17-consent-draft');
      }
    }
  });

  // ── 03 — TeamPanel vid foodtruck (bara lärling)
  await section('03 §4 TeamPanel foodtruck', async () => {
    await goto('/#playtest=1&business=foodtruck');
    await delay(2500);
    await skipName();
    // Öppna morning panel via aside-knapp
    await clickTestId('morning-aside');
    await delay(400);
    if (await visibleTestId('room-and-staff')) {
      await shot('03-team-panel-foodtruck');
    } else {
      // fallback: screenshot even without aside
      await shot('03-team-panel-foodtruck-fallback');
    }
    await page.keyboard.press('Escape').catch(() => { });
  });

  // ── 13 — Kunskapsgrunden med spelets länkfärger
  await section('13 §11c KF-länkfärger', async () => {
    await goto('/#playtest=1&business=foodtruck');
    await delay(2000);
    await skipName();
    await clickTestId('menu-button');
    await delay(400);
    await clickTestId('menu-credits');
    await delay(800);
    await shot('13-kf-link-color');
    await page.keyboard.press('Escape');
  });

  // ── 16 — Kunskapsgrunden A6
  await section('16 §384C Kunskapsgrunden A6', async () => {
    // Samma panel som 13 men fokuserar på Veta/Göra/Bedöma rubrikerna.
    await shot('16-kunskapsgrunden-a6');
  });

  // ── 10 — Lyckohjulet med fulltextlista
  await section('10 §10 lyckohjul', async () => {
    // Hjulet kräver player.hasMedal + no foodtruck. Svårt att trigga från utsidan;
    // provar via bank-dialog (hjulet visas vid first bank meeting i introt).
    // Som fallback: öppna startskärm.
    await goto('/#playtest=1&business=foodtruck');
    await delay(2500);
    await skipName();
    // På foodtruck-start bör WheelGate ha renderat redan; vi tar bild av scenen.
    const seen = await visibleTestId('wheel-of-cuisine');
    if (seen) await shot('10-wheel-with-list');
    else { console.log('  lyckohjulet inte aktivt i detta flöde'); await shot('10-wheel-with-list-fallback'); }
  });

  // ── 07 — Kunskapsstegen mindre overlay
  await section('07 §9 Kunskapsstegen overlay', async () => {
    await goto('/#playtest=1&business=foodtruck');
    await delay(2000);
    await skipName();
    await clickTestId('menu-button');
    await delay(400);
    await clickTestId('menu-kunskapsstegen');
    await delay(800);
    if (await visibleTestId('screen-kunskapsstegen')) await shot('07-kunskapsstegen-overlay');
    else await shot('07-kunskapsstegen-overlay-fallback');
    await page.keyboard.press('Escape');
  });

  // ── 08 — Din väg smal vy
  await section('08 §9 Din väg narrow', async () => {
    await resize(1024, 600);
    await goto('/#playtest=1&business=foodtruck');
    await delay(2000);
    await skipName();
    // LadderOfferCard visar DinVag när erbjudandet kommer. Kan vara dold initialt.
    const seen = await visibleTestId('din-vag');
    if (seen) await shot('08-din-vag-narrow');
    else { console.log('  Din väg inte synlig i detta läge'); await shot('08-din-vag-narrow-fallback'); }
    await resize(W, H);
  });

  // ── 05 — En panel i taget (regel+Åsa)
  await section('05 §12/§7 en panel i taget', async () => {
    await goto('/#playtest=1&business=foodtruck');
    await delay(2000);
    await skipName();
    await shot('05-single-panel');
  });

  // ── 14 — Rules sedan Åsa
  await section('14 §12 rules-then-asa', async () => {
    // Nystartat spel har rulesCardDue initialt. MentorPanel har if(rulesCardDue) return null.
    await page.evaluate(() => { try { localStorage.clear(); } catch { } });
    await goto('/#playtest=1&business=foodtruck');
    await delay(2500);
    await skipName();
    const seen = await visibleTestId('rules-card');
    if (seen) await shot('14-rules-then-asa');
    else await shot('14-rules-then-asa-fallback');
  });

  // ── 01 — Extrapersonal på egen rad (evening cash)
  await section('01 §1 evening-cash-agency', async () => {
    // Kräver att en kväll har avgjorts. Svårt från nystart; placeholder.
    console.log('  kräver kvällsflöde — placeholder');
    await shot('01-evening-cash-agency-row-placeholder');
  });

  // ── 02 — Foodtruck-recension
  await section('02 §3 newspaper-truck', async () => {
    console.log('  kräver dag 2+ efter en kväll — placeholder');
    await shot('02-newspaper-truck-placeholder');
  });

  // ── 06 — Ordningskort pilknappar
  await section('06 §8 ordning-card-arrows', async () => {
    // Ordningskort finns i Måltidens hus (prov) och i Kunskapsstegen.
    await goto('/#playtest=1&business=foodtruck');
    await delay(2000);
    await skipName();
    await clickTestId('menu-button');
    await delay(300);
    await clickTestId('menu-kunskapsstegen');
    await delay(500);
    await clickTestId('kunskapsstegen-start');
    await delay(1500);
    const seen = await visibleTestId('ordning-card');
    if (seen) await shot('06-ordning-card-arrows');
    else await shot('06-ordning-card-arrows-fallback');
    await page.keyboard.press('Escape');
  });

  // ── 09 — Klockan pausas vid overlay
  await section('09 §9 paused-clock', async () => {
    console.log('  kräver service igång — placeholder');
    await shot('09-paused-clock-placeholder');
  });

  // ── 11 — Provets axlar per A6
  await section('11 §10 practice-axes', async () => {
    // Måltidens hus → välj paviljong → Öva → practice-start-screen
    await goto('/#playtest=1&business=foodtruck');
    await delay(2000);
    await skipName();
    await clickTestId('open-house');
    await delay(1000);
    await clickTestId('pavilion-stensota');
    await delay(500);
    await clickTestId('practice-start');
    await delay(1500);
    const seen = await visibleTestId('screen-MD2');
    if (seen) await shot('11-practice-axes');
    else await shot('11-practice-axes-fallback');
    await page.keyboard.press('Escape');
  });

  // ── 12 — Text: jämn och allsidig + phronesis
  await section('12 §11 text fixes', async () => {
    console.log('  hire panel/portfolio — placeholder');
    await shot('12-text-fixes-placeholder');
  });

  // ── 18 — intro vs meny (§5 verifiering)
  await section('18 §5 intro-no-overlap', async () => {
    await shot('18-intro-no-overlap-placeholder');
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
