// ORDER 414b Punkt 2 (Anders 2026-12-29) — spelartest i den riktiga vägen:
// menyraden → Måltidens hus → Stensöta → Öva → 5 frågor → resultatet;
// därefter provet (8 frågor) → resultatet.
//
// Spelar via data-testid som spelaren skulle klicka. Diagnostiserar vad
// som fastnar (klick, form-state, round-end) med console.log per steg.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve(process.cwd(), 'reports/order414b');
mkdirSync(OUT, { recursive: true });

const VIEWS = [
  { w: 1280, h: 720 },
  { w: 1200, h: 650 }
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForTestId(page, testid, timeoutMs = 10000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const found = await page.locator(`[data-testid="${testid}"]`).count();
    if (found > 0) return true;
    await wait(100);
  }
  return false;
}

async function click(page, selector, label, timeoutMs = 10000) {
  try {
    await page.locator(selector).first().click({ timeout: timeoutMs });
    console.log(`    click ${label || selector}: OK`);
    return true;
  } catch (e) {
    console.log(`    click ${label || selector}: FAIL (${(e.message || '').slice(0, 80)})`);
    return false;
  }
}

async function shot(page, tag, name) {
  await page.screenshot({ path: `${OUT}/${tag}-${name}.png`, fullPage: true });
  console.log(`  shot: ${name}`);
}

// Spela en fråga oavsett typ. Returnerar formnamnet eller 'none'.
async function playOne(page) {
  await wait(200);
  // Vänta tills exakt en submit-knapp finns (ingen form i transit).
  const submitSelectors = [
    '[data-testid="form-flerval-submit"]',
    '[data-testid="form-para-ihop-submit"]',
    '[data-testid="form-sortera-submit"]',
    '[data-testid="form-ordning-submit"]',
    '[data-testid="form-blinda-glaset-submit"]',
    '[data-testid="form-rusningen-submit"]',
    '[data-testid="form-dilemma-submit"]',
    '[data-testid="form-kartan-submit"]',
    '[data-testid="form-kartan-skip"]'
  ].join(', ');
  const t0 = Date.now();
  while (Date.now() - t0 < 5000) {
    const n = await page.locator(submitSelectors).count();
    if (n >= 1) break;
    await wait(100);
  }

  if (await page.locator('[data-testid="form-flerval-submit"]').count()) {
    await page.locator('[data-testid^="form-flerval-opt-"]').first().click({ timeout: 8000 }).catch(() => {});
    await wait(250);
    await page.locator('[data-testid="form-flerval-submit"]').click({ timeout: 8000 }).catch(() => {});
    await wait(500);
    await page.locator('[data-testid="form-flerval-next"]').click({ timeout: 8000 }).catch(() => {});
    await wait(500);
    return 'FV';
  }
  if (await page.locator('[data-testid="form-para-ihop-submit"]').count()) {
    const btns = await page.locator('[data-testid="form-para-ihop"] button.nx-btn-ghost').all();
    const half = Math.floor(btns.length / 2);
    for (let k = 0; k < half; k++) {
      await btns[k].click({ timeout: 5000 }).catch(() => {});
      await wait(90);
      await btns[half + k].click({ timeout: 5000 }).catch(() => {});
      await wait(90);
    }
    await wait(200);
    await page.locator('[data-testid="form-para-ihop-submit"]').click({ timeout: 8000 }).catch(() => {});
    await wait(500);
    return 'F1';
  }
  if (await page.locator('[data-testid="form-sortera-submit"]').count()) {
    // Grupp-sortering: använd dispatchEvent för att sidostiga draggable-
    // attributet (Playwright-click triggar drag i stället för click).
    // Placerar alla kort i första gruppen en ren pointer-sekvens.
    const mode = await page.locator('[data-testid="form-sortera"]').getAttribute('data-mode').catch(() => null);
    if (mode === 'groups') {
      for (let iter = 0; iter < 20; iter++) {
        const done = await page.evaluate(() => {
          const unsorted = document.querySelectorAll('[data-testid^="form-sortera-card-"]');
          if (unsorted.length === 0) return true;
          const card = unsorted[0];
          const group = document.querySelector('[data-testid^="form-sortera-group-"]');
          if (!card || !group) return true;
          card.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          return false;
        });
        if (done) break;
        await wait(120);
        await page.evaluate(() => {
          const group = document.querySelector('[data-testid^="form-sortera-group-"]');
          if (group) group.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        });
        await wait(120);
      }
      const remaining = await page.locator('[data-testid^="form-sortera-card-"]').count();
      console.log(`      sortera: ${remaining} kvar osorterade`);
    }
    await wait(200);
    await page.locator('[data-testid="form-sortera-submit"]').click({ timeout: 8000 }).catch(() => {});
    await wait(500);
    return 'F2';
  }
  if (await page.locator('[data-testid="form-ordning-submit"]').count()) {
    await page.locator('[data-testid="form-ordning-submit"]').click({ timeout: 8000 }).catch(() => {});
    await wait(500);
    return 'F3';
  }
  if (await page.locator('[data-testid="form-kartan-submit"]').count()) {
    const champ = page.locator('[data-testid="form-kartan-region-champagne"]');
    if (await champ.count()) await champ.click({ timeout: 5000 }).catch(() => {});
    else await page.locator('[data-testid^="form-kartan-region-"]').first().click({ timeout: 5000 }).catch(() => {});
    await wait(250);
    await page.locator('[data-testid="form-kartan-submit"]').click({ timeout: 8000 }).catch(() => {});
    await wait(500);
    await page.locator('[data-testid="form-kartan-next"]').click({ timeout: 8000 }).catch(() => {});
    await wait(500);
    return 'F4';
  }
  if (await page.locator('[data-testid="form-blinda-glaset-submit"]').count()) {
    await page.locator('[data-testid^="form-blinda-glaset-opt-"]').first().click({ timeout: 5000 }).catch(() => {});
    await wait(200);
    await page.locator('[data-testid="form-blinda-glaset-submit"]').click({ timeout: 8000 }).catch(() => {});
    await wait(500);
    return 'F6';
  }
  if (await page.locator('[data-testid="form-rusningen-submit"]').count()) {
    await page.locator('[data-testid="form-rusningen-submit"]').click({ timeout: 8000 }).catch(() => {});
    await wait(1500);
    return 'F9';
  }
  if (await page.locator('[data-testid="form-dilemma-submit"]').count()) {
    await page.locator('[data-testid^="form-dilemma-opt-"]').first().click({ timeout: 5000 }).catch(() => {});
    await wait(200);
    await page.locator('[data-testid="form-dilemma-submit"]').click({ timeout: 8000 }).catch(() => {});
    await wait(1500);
    return 'F10';
  }
  return 'none';
}

async function run({ w, h }) {
  const tag = `${w}x${h}`;
  console.log(`\n== Viewport ${tag} ==`);
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('    [pageerror]', e.message.slice(0, 120)));
  await page.goto(`http://localhost:5173/#playtest=1&business=foodtruck`);
  await wait(3500);

  // --- Riktiga spelarflödet ---
  // Första morgonen för foodtrucken: ForberedKvallen-overlayn täcker
  // menyraden. Spelarens väg till Måltidens hus går via prep-overlayns
  // "Till Måltidens hus"-knapp (prep-nav-house). Efter att hus/övning/prov
  // stängts är menyraden åter synlig och menu-rail-hus går att klicka.
  console.log('  Steg 1a: prep-nav-house (prep-overlayns Till Måltidens hus)');
  const prepHouse = await page.locator('[data-testid="prep-nav-house"]').count();
  const railHus = await page.locator('[data-testid="menu-rail-hus"]').count();
  console.log(`    prep-nav-house=${prepHouse}, menu-rail-hus=${railHus}`);
  if (prepHouse > 0) {
    await click(page, '[data-testid="prep-nav-house"]', 'prep-nav-house');
  } else if (railHus > 0) {
    await click(page, '[data-testid="menu-rail-hus"]', 'menu-rail-hus');
  } else {
    console.log('    Varken prep-nav-house eller menu-rail-hus hittad — avbryter');
    await browser.close();
    return;
  }
  // Första besöket: house-intro visas; klicka "Till paviljongerna".
  if (await waitForTestId(page, 'house-intro', 3000)) {
    console.log('  Steg 1b: klicka house-intro-continue (Till paviljongerna)');
    await click(page, '[data-testid="house-intro-continue"]', 'house-intro-continue');
    await wait(500);
  }
  if (!await waitForTestId(page, 'maltidens-hus', 5000)) {
    console.log('    maltidens-hus visas inte — avbryter');
    await shot(page, tag, 'DEBUG-after-prep-nav');
    await browser.close();
    return;
  }
  await wait(600);

  console.log('  Steg 2: klicka Stensötas "Öva"-knapp');
  await click(page, '[data-testid="md1-practice-stensota"]', 'md1-practice-stensota');
  if (!await waitForTestId(page, 'practice-room', 5000)) {
    console.log('    practice-room visas inte — avbryter');
    await browser.close();
    return;
  }
  await wait(600);
  await shot(page, tag, 'A01-stensota-room');

  console.log('  Steg 3: klicka Provning och sensorik');
  await click(page, '[data-testid="practice-sub-stensota.provning-sensorik"]', 'practice-sub');
  if (!await waitForTestId(page, 'practice-runner', 5000)) {
    console.log('    practice-runner visas inte — avbryter');
    await browser.close();
    return;
  }
  await wait(600);
  await shot(page, tag, 'A02-runda-q1');

  // --- Spela 5 frågor i följd ---
  console.log('  Spela 5 frågor:');
  for (let i = 1; i <= 5; i++) {
    const form = await playOne(page);
    console.log(`    Q${i}: ${form}`);
    // Kolla om vi är på resultat-skärmen
    if ((await page.locator('[data-testid="practice-round-result"]').count()) > 0) {
      console.log('    Round-result visas efter denna fråga');
      break;
    }
  }

  // Vänta och verifiera
  await wait(800);
  const resultOk = (await page.locator('[data-testid="practice-round-result"]').count()) > 0;
  console.log(`  Round-result visas: ${resultOk}`);
  if (resultOk) {
    await shot(page, tag, 'A03-runda-result');
  } else {
    console.log('  → Rundans resultat kunde inte nås automatiserat; tar debug-shot');
    await shot(page, tag, 'A03-runda-debug');
  }

  // Stäng runda
  await click(page, '[data-testid="practice-round-done"]', 'round-done');
  await wait(500);

  // --- Prov ---
  console.log('  Steg 4: klicka Starta provet');
  if (!await waitForTestId(page, 'practice-exam-start', 5000)) {
    console.log('    exam-start finns inte — avbryter prov');
    await browser.close();
    return;
  }
  await click(page, '[data-testid="practice-exam-start"]', 'exam-start');
  if (!await waitForTestId(page, 'practice-runner', 5000)) {
    console.log('    practice-runner visas inte — avbryter prov');
    await browser.close();
    return;
  }
  await wait(600);
  await shot(page, tag, 'B01-prov-q1');

  console.log('  Spela 8 provfrågor:');
  for (let i = 1; i <= 8; i++) {
    const form = await playOne(page);
    console.log(`    Prov Q${i}: ${form}`);
    if ((await page.locator('[data-testid="exam-result"]').count()) > 0) {
      console.log('    Exam-result visas efter denna fråga');
      break;
    }
  }
  await wait(800);
  const examOk = (await page.locator('[data-testid="exam-result"]').count()) > 0;
  console.log(`  Exam-result visas: ${examOk}`);
  if (examOk) {
    await shot(page, tag, 'B02-prov-result');
  } else {
    console.log('  → Provets resultat kunde inte nås automatiserat; tar debug-shot');
    await shot(page, tag, 'B02-prov-debug');
  }

  await browser.close();
}

for (const v of VIEWS) await run(v);
console.log('\nKlart.');
