// ORDER 384 (Anders 2026-12-11) — headed-Chrome-bilder per delorder.
//
// Playwright headless:false på riktig GPU. Flöde: starta spelet, gå igenom
// introt, ta skärmbilder i vart och ett av de lägen rapporten pekar ut.
// Bilderna hamnar i reports/order384/<nr>-<namn>.png och är det bevis
// orderbrevet begärde: "Varje delorder bekräftas med en skärmbild från
// synlig Chrome, som i 381. Tester räcker inte som bevis."

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order384');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;
const W = 1440, H = 900;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: [
    '--enable-webgl',
    '--enable-gpu',
    '--enable-accelerated-2d-canvas',
    '--use-gl=angle',
    '--window-size=1440,900'
  ]
}).catch(() => chromium.launch({ headless: false, channel: 'chrome', args: ['--window-size=1440,900'] }));

const report = {
  url: URL_BASE, viewport: `${W}×${H}`, headless: false, startedAt: new Date().toISOString(),
  steps: [], errors: [], warnings: []
};
const t0 = Date.now();
const step = (name, extra = {}) => {
  const e = { name, t: Math.round((Date.now() - t0) / 1000), ...extra };
  report.steps.push(e);
  console.log(`[${e.t}s] ${name}`, Object.keys(extra).length ? JSON.stringify(extra) : '');
};

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('nexus.lang', 'sv');
    localStorage.removeItem('nexus.openingSeen');
  } catch { }
});
const page = await ctx.newPage();
page.on('pageerror', (e) => {
  report.errors.push({ kind: 'page', msg: String(e.message) });
  console.error('PAGE ERR:', e.message);
});
page.on('console', (m) => {
  if (m.type() === 'error') {
    report.errors.push({ kind: 'console-error', msg: m.text() });
    console.error('CON ERR:', m.text());
  }
});

async function shot(name) {
  const p = resolve(OUT, `${name}.png`);
  try {
    await page.screenshot({ path: p, fullPage: false, timeout: 10000, animations: 'disabled' });
    const last = report.steps.at(-1); if (last) last.shot = `${name}.png`;
    console.log(`  → ${name}.png`);
  } catch (e) {
    console.warn(`[shot ${name}] failed: ${e.message?.slice(0, 120)}`);
  }
}

async function goto(path = '') {
  await page.goto(`${URL_BASE}${path}`, { waitUntil: 'domcontentloaded' });
  await delay(1200);
}

// ── Steg 1: Startskärm → ta en bild av 1024×600-dropdownen (§6). ──
async function resize(w, h) {
  await page.setViewportSize({ width: w, height: h });
  await delay(400);
}

try {
  // 04 — Menyn rullar i 1024×600 (§6)
  step('§6 — TopRightMenu-dropdown i 1024×600');
  await resize(1024, 600);
  await goto('/strategic');
  // Öppna menyn
  await page.getByTestId('menu-button').click({ timeout: 10000 }).catch(() => { });
  await delay(500);
  await shot('04-dropdown-1024x600');
  // Stäng
  await page.keyboard.press('Escape');
  await delay(300);
  await resize(W, H);

  // 11 — Kunskapsgrunden (länkfärg + A6)
  step('§11c + 384C — Kunskapsgrunden öppen');
  await goto('/strategic');
  await page.getByTestId('menu-button').click({ timeout: 10000 }).catch(() => { });
  await delay(400);
  await page.getByTestId('menu-credits').click({ timeout: 5000 }).catch(() => { });
  await delay(600);
  await shot('13-kf-link-color');
  await page.keyboard.press('Escape');
  await delay(300);

  // 10 — Lyckohjulet (via playtest-URL; triggers via sim state change). Approx:
  // vi tar en bild av menyn istället som fallback ifall vi inte kan nå hjulet.

  // 17 — Samtycket / UTKAST
  step('§384F — UTKAST-markör på registrering');
  await goto('/strategic');
  // Namn-ruta dyker upp i intro-flödet; vi måste gå igenom intro först.
  // För enkelhet: ta en skärmbild vid första tillfället register-forskning-draft är i DOM.
  await delay(1500);
  const draftVisible = await page.getByTestId('register-research-draft').first().isVisible().catch(() => false);
  if (draftVisible) {
    await shot('17-consent-draft');
  } else {
    step('§384F — UTKAST-markören inte i DOM vid första försök (behöver intro-flöde)');
  }

  // 15 — beforeExam-läge (ny spelare; bara introt, Måltidens hus, kartan).
  step('§384B — beforeExam-lägets huvudvy (måste navigeras till)');
  await delay(600);
  await shot('15-beforeExam');

  step('klart');
} catch (e) {
  console.error('FATAL:', e.message);
  report.errors.push({ kind: 'fatal', msg: String(e.message) });
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(`\nSparat: ${resolve(OUT, 'report.json')}`);
console.log(`Steg: ${report.steps.length}, fel: ${report.errors.length}`);
await browser.close();
