// ORDER 413 Punkt 1 (Anders 2026-12-28) — spelartest för D18Inledning
// och D18Hyttebanken inkopplade i den riktiga spelvägen.
//
// Spelartest:
//   D18Inledning: nytt spel → namn → samtycke → D18:s fem steg → spela.
//   D18Hyttebanken: med verksamhet, klicka "Till Hyttebanken" i prep-overlayn.
// Verifierar att "FÖRSLAG"-märket är borttaget på första banksidan.

import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order413/punkt1-d18-koppling');
mkdirSync(OUT, { recursive: true });

const PORT = process.env.PORT ?? 5173;
const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

const VIEWPORTS = [
  { name: '1280x720', w: 1280, h: 720 },
  { name: '1200x650', w: 1200, h: 650 }
];

async function freshContext(vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  return { ctx, page };
}

async function runInledning(vp) {
  console.log(`\n=== Inledning ${vp.name} ===`);
  const { ctx, page } = await freshContext(vp);
  const steps = [];
  function step(key, label, ok, detail) {
    steps.push({ key, label, ok, detail: detail ?? null });
    console.log(`  ${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
  }
  try {
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' });
    // Vänta på att React monterar startskärmen (start-screen) och nya-spel-knappen.
    const newGame = page.locator('[data-testid="new-game"]').first();
    await newGame.waitFor({ state: 'visible', timeout: 30000 });
    await page.screenshot({ path: resolve(OUT, `${vp.name}-inledning-00-start-screen.png`) });
    await newGame.click();
    await page.waitForTimeout(1800);
    // Registreringsskärmen: fyll namnet (register-name) och klicka Vidare (register-next).
    const nameInput = page.locator('[data-testid="register-name"]').first();
    await nameInput.waitFor({ state: 'visible', timeout: 10000 });
    await nameInput.fill('Testspelare');
    await page.waitForTimeout(400);
    const nextBtn = page.locator('[data-testid="register-next"]').first();
    await nextBtn.click();
    await page.waitForTimeout(700);
    // Forskningssteget: Nej, inte nu → Vidare (register-next-sign).
    const nej = page.locator('[data-testid="register-research-no"]').first();
    await nej.waitFor({ state: 'visible', timeout: 5000 });
    await nej.click();
    await page.waitForTimeout(400);
    const nextSign = page.locator('[data-testid="register-next-sign"]').first();
    await nextSign.waitFor({ state: 'visible', timeout: 5000 });
    await nextSign.click();
    await page.waitForTimeout(700);
    // Signeringssteget: Spara och fortsätt (register-sign).
    const sign = page.locator('[data-testid="register-sign"]').first();
    await sign.waitFor({ state: 'visible', timeout: 5000 });
    await sign.click();
    await page.waitForTimeout(2500);

    // Vi förväntar D18Inledning: data-testid="d18-inledning"
    const inledning = page.locator('[data-testid="d18-inledning"]').first();
    await inledning.waitFor({ state: 'visible', timeout: 10000 });
    step('d18-mounted', 'D18Inledning monterad', true);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-inledning-01-start.png`) });

    // Klicka "Nästa" fyra gånger (5 steg total, sista är "Börja i Måltidens hus")
    for (let i = 2; i <= 5; i++) {
      const next = page.locator('[data-testid="d18-next"]').first();
      await next.waitFor({ state: 'visible', timeout: 5000 });
      await next.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: resolve(OUT, `${vp.name}-inledning-0${i}-step.png`) });
      step(`step-${i}`, `Steg ${i} av 5 visades`, true);
    }
    // Klicka "Börja i Måltidens hus" (d18-start)
    const start = page.locator('[data-testid="d18-start"]').first();
    await start.waitFor({ state: 'visible', timeout: 5000 });
    await start.click();
    await page.waitForTimeout(1500);
    // Verifiera: inledningen är stängd (går till huvudspelet)
    const stillHere = await page.locator('[data-testid="d18-inledning"]').count();
    step('closed-after-start', `Inledning stängd efter "Börja": ${stillHere === 0}`, stillHere === 0);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-inledning-06-efter-start.png`) });
    return { scene: 'inledning', viewport: vp.name, ok: steps.every(s => s.ok), steps };
  } catch (e) {
    step('crash', `Fel: ${e.message.slice(0, 180)}`, false);
    try { await page.screenshot({ path: resolve(OUT, `${vp.name}-inledning-crash.png`) }); } catch {}
    return { scene: 'inledning', viewport: vp.name, ok: false, steps, error: e.message };
  } finally {
    await ctx.close();
  }
}

async function runBank(vp) {
  console.log(`\n=== Bank ${vp.name} ===`);
  const { ctx, page } = await freshContext(vp);
  const steps = [];
  function step(key, label, ok, detail) {
    steps.push({ key, label, ok, detail: detail ?? null });
    console.log(`  ${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
  }
  try {
    await page.goto(`http://127.0.0.1:${PORT}/#playtest=1&business=foodtrucken`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(4000);
    // Med business=foodtrucken sätter BusinessProvider namn ("Testvagnen") och
    // openFoodtruck() → economy.businessClass='foodtruck' + period='morning', så
    // FirstEveningPrepGate (ForberedKvallen) visas direkt. Inget opening-flöde.
    // Stäng regel-bannern om den dyker upp.
    const rulesClose = page.locator('[data-testid="rules-close"]').first();
    if (await rulesClose.count() > 0) {
      await rulesClose.click();
      await page.waitForTimeout(500);
    }
    await page.screenshot({ path: resolve(OUT, `${vp.name}-bank-00-before-navbank.png`) });

    // Klicka "Till Hyttebanken" i prep-overlayns topbar.
    const navBank = page.locator('[data-testid="prep-nav-bank"]').first();
    await navBank.waitFor({ state: 'visible', timeout: 10000 });
    await navBank.click();
    await page.waitForTimeout(1200);

    // Verifiera: D18Hyttebanken visas (data-testid="d18-hyttebanken")
    const bank = page.locator('[data-testid="d18-hyttebanken"]').first();
    await bank.waitFor({ state: 'visible', timeout: 5000 });
    step('d18-bank-mounted', 'D18Hyttebanken monterad', true);
    await page.screenshot({ path: resolve(OUT, `${vp.name}-bank-01-intro.png`) });

    // Verifiera "FÖRSLAG" INTE syns
    const panelText = await bank.innerText();
    const hasProposal = /FÖRSLAG|förslag|Förslag/.test(panelText);
    step('no-proposal-label', `FÖRSLAG-märket i bankens text: ${hasProposal ? 'JA (FEL)' : 'nej'}`, !hasProposal);

    // Klicka igenom de fem flikarna
    for (const t of ['board', 'offer', 'again', 'sell']) {
      const tab = page.locator(`[data-testid="d18-bank-tab-${t}"]`).first();
      await tab.waitFor({ state: 'visible', timeout: 5000 });
      await tab.click();
      await page.waitForTimeout(600);
      await page.screenshot({ path: resolve(OUT, `${vp.name}-bank-0${['board','offer','again','sell'].indexOf(t) + 2}-${t}.png`) });
      step(`tab-${t}`, `Flik ${t} öppnad`, true);
    }

    // Stäng banken
    const close = page.locator('[data-testid="d18-bank-close"]').first();
    await close.click();
    await page.waitForTimeout(700);
    const stillHere = await page.locator('[data-testid="d18-hyttebanken"]').count();
    step('closed', `Banken stängd: ${stillHere === 0}`, stillHere === 0);
    return { scene: 'bank', viewport: vp.name, ok: steps.every(s => s.ok), steps };
  } catch (e) {
    step('crash', `Fel: ${e.message.slice(0, 180)}`, false);
    try { await page.screenshot({ path: resolve(OUT, `${vp.name}-bank-crash.png`) }); } catch {}
    return { scene: 'bank', viewport: vp.name, ok: false, steps, error: e.message };
  } finally {
    await ctx.close();
  }
}

const results = [];
for (const vp of VIEWPORTS) {
  results.push(await runInledning(vp));
  results.push(await runBank(vp));
}
writeFileSync(resolve(OUT, 'punkt1-d18-koppling.json'), JSON.stringify(results, null, 2));
const allOk = results.every(r => r.ok);
console.log(`\n${allOk ? 'OK' : 'FAIL'}: ${results.filter(r => r.ok).length}/${results.length} körningar passerade`);
await browser.close();
process.exit(allOk ? 0 : 1);
