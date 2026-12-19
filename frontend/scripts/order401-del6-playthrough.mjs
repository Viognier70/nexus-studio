// ORDER 401 Del 6 (D18-UI klart, 2026-12-19) — genomspelning av hela flödet:
// inledning → Måltidens hus (paviljongerna) → prov → Hyttebanken → första kvällen.
// På dator (1280×720) och telefon (390×844).
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order401/del6-playthrough');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const DEVICES = [
  { name: 'dator-1280x720', w: 1280, h: 720 },
  { name: 'telefon-390x844', w: 390, h: 844 }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const observations = [];

for (const dev of DEVICES) {
  console.log(`\n=== ${dev.name} ===`);
  const ctx = await browser.newContext({ viewport: { width: dev.w, height: dev.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => { errs.push(e.message.slice(0, 120)); });

  async function shot(step, label) {
    const file = resolve(OUT, `${dev.name}-${step}.png`);
    try { await page.screenshot({ path: file, timeout: 5000 }); console.log(`  ✓ ${step} — ${label}`); }
    catch { console.log(`  ✗ ${step}: TO`); }
    observations.push({ device: dev.name, step, label, file: `reports/order401/del6-playthrough/${dev.name}-${step}.png` });
  }

  // Ladda i foodtruck-läge
  await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
  await delay(3500);

  // === 1. INLEDNINGEN (5 steg) ===
  await page.evaluate(() => { const w = window; if (w.__nxShowD18) w.__nxShowD18('inledning'); });
  await delay(700);
  await shot('01-inledning-steg1', 'Åsa högst upp i Måltidens hus');

  for (let s = 2; s <= 5; s++) {
    await page.evaluate(() => { const b = document.querySelector('[data-testid="d18-next"]'); if (b) b.click(); });
    await delay(400);
    await shot(`01-inledning-steg${s}`, `Inledningens steg ${s}`);
  }

  // Börja i Måltidens hus
  await page.evaluate(() => { const b = document.querySelector('[data-testid="d18-start"]'); if (b) b.click(); });
  await delay(600);

  // === 2. MÅLTIDENS HUS (paviljongerna) ===
  await page.evaluate(() => { const w = window; if (w.__nxShowD18) w.__nxShowD18('paviljongerna'); });
  await delay(700);
  await shot('02-paviljongerna', 'Alla fem paviljonger synliga');

  // === 3. PROV (Måltidsbiblioteket — Veta) ===
  // Går in i biblioteket via Gå hit
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('[data-testid^="d18-pav-go-"]'));
    if (btns[0]) btns[0].click();
  });
  await delay(1500);
  await shot('03-prov-startar', 'Prov startar i Måltidsbiblioteket (eller landar i existerande knowledge-UI)');

  // === 4. HYTTEBANKEN (med RECORD_BANK_VISIT) ===
  await page.evaluate(() => { const w = window; if (w.__nxShowD18) w.__nxShowD18('bank'); });
  await delay(700);
  await shot('04-bank-intro', 'Hyttebanken flik 1: Banken');

  // Gå igenom alla flikar
  const tabs = ['board', 'offer', 'again', 'sell'];
  for (let i = 0; i < tabs.length; i++) {
    const t = tabs[i];
    await page.evaluate((tab) => { const b = document.querySelector(`[data-testid="d18-bank-tab-${tab}"]`); if (b) b.click(); }, t);
    await delay(400);
    await shot(`04-bank-${t}`, `Hyttebanken flik: ${t}`);
  }

  // Verifiera bankLastOffer snapshot
  const bankSnap = await page.evaluate(() => {
    const s = window.__nxSimState;
    return s?.economy?.bankLastOffer ?? null;
  });
  observations.push({ device: dev.name, step: 'bankLastOffer', snapshot: bankSnap });
  console.log(`  i bankLastOffer: ${JSON.stringify(bankSnap)}`);

  // Stäng banken
  await page.evaluate(() => { const b = document.querySelector('[data-testid="d18-bank-close"]'); if (b) b.click(); });
  await delay(500);

  // === 5. FÖRSTA KVÄLLEN (prep → öppna) ===
  // Bort från dev-D18, låt prep-overlayn ta över
  await page.evaluate(() => { const w = window; if (w.__nxShowD18) w.__nxShowD18(null); });
  await delay(600);
  await shot('05-prep-forberedelser', 'ForberedKvallen (före öppning)');

  // Klicka Öppna för kvällen om knappen finns
  try {
    const opened = await page.evaluate(() => {
      const b = document.querySelector('.nx-prep-open-cta, [data-testid="prep-open"]');
      if (b) { b.click(); return true; }
      return false;
    });
    await delay(1500);
    if (opened) await shot('05-oppnade-for-kvallen', 'Öppnade för kvällen');
  } catch {}

  // Om tension-raden finns under kvällen
  await delay(500);
  await shot('05-forsta-kvallen', 'Första kvällens service (om startad)');

  observations.push({ device: dev.name, pageerrors: errs });
  await ctx.close();
}

writeFileSync(resolve(OUT, 'observations.json'), JSON.stringify(observations, null, 2));
console.log(`\n${observations.length} observations in ${resolve(OUT, 'observations.json')}`);
await browser.close();
