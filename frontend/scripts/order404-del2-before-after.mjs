// ORDER 404 Del 2 (Anders 2026-12-20) — före/efter-skärmbilder av byn.
// Kör samma script två gånger: "before" = innan sim-walker-koppling, "after"
// = efter. Varje körning tar bild i Byn, Kvarteret och Krogen under en kväll
// med sim-walkers aktiva.
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE = process.argv[2] || 'before';
const OUT = resolve(HERE, `../reports/order404/${PHASE}`);
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
    localStorage.setItem('nexus.lang', 'sv');
  } catch {}
});
const page = await ctx.newPage();

// 1) Ladda byn i foodtruck-mode, öppna för kvällen så walkers spawnar
await page.goto(`${URL_BASE}/#playtest=1&business=foodtruck`);
await delay(4000);

// Snabbare takt så walkers hinner bli synliga
async function speedUp() {
  try { await page.keyboard.press('Shift+Period'); } catch {} // hastighet ×4
  await delay(200);
}

// Öppna kvällen genom att klicka "Öppna för kvällen" och svara "Öppna ändå" om lagerfrågan kommer upp.
try {
  await page.evaluate(() => {
    const b = document.querySelector('[data-testid="prep-open"]');
    if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await delay(900);
  await page.evaluate(() => {
    const open = document.querySelector('[data-testid="open-short-open"]');
    if (open) open.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await delay(1500);
} catch (e) { console.log('open-err:', e.message.slice(0, 60)); }
// Speeda upp och vänta tills vi når peak arrival (19:45 = 1185 min)
for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+Period');
await delay(100);
await delay(8000);

// Byn-nivån
await page.keyboard.press('v');
await delay(1200);
await speedUp();
await delay(4000);  // vänta på walkers
await page.screenshot({ path: resolve(OUT, 'byn.png') });
console.log(`✓ ${PHASE}/byn.png`);

// Räkna walkers (publicerade i document.body.dataset.villageWalkerKeys efter
// ORDER 404 Del 2) + radarns prickar, och verifiera matchning via nyckeln.
const diag1 = await page.evaluate(() => {
  const walkerKeysRaw = document.body?.dataset.villageWalkerKeys || '[]';
  let walkerKeys = [];
  try { walkerKeys = JSON.parse(walkerKeysRaw); } catch {}
  const radarDots = document.querySelectorAll('[data-testid^="radar-dot-"]');
  const radarKeys = Array.from(radarDots).map((el) => el.getAttribute('data-testid').replace('radar-dot-', ''));
  // Matchning: en radar-nyckel förekommer också i walker-nycklarna (ignorera :0/#k-suffix).
  const stripSuffix = (k) => k.replace(/#\d+$/, '');
  const walkerRoots = new Set(walkerKeys.map(stripSuffix));
  const radarInWalkers = radarKeys.filter((k) => walkerRoots.has(stripSuffix(k)));
  return {
    walkerCount: walkerKeys.length,
    walkerUniqueCount: walkerRoots.size,
    radarDotCount: radarDots.length,
    radarKeysSample: radarKeys.slice(0, 5),
    walkerKeysSample: walkerKeys.slice(0, 5),
    matchedCount: radarInWalkers.length,
    allRadarMatch: radarKeys.length > 0 && radarInWalkers.length === radarKeys.length
  };
});
console.log(`  walkers=${diag1.walkerCount} (unika=${diag1.walkerUniqueCount}) radarDots=${diag1.radarDotCount} matched=${diag1.matchedCount}/${diag1.radarDotCount} allMatch=${diag1.allRadarMatch}`);

// Kvarteret-nivån
await page.keyboard.press('c');
await delay(1200);
await delay(3000);
await page.screenshot({ path: resolve(OUT, 'kvarteret.png') });
console.log(`✓ ${PHASE}/kvarteret.png`);

// Krogen-nivån (zoom in på spelarens foodtruck)
await page.keyboard.press('z');
await delay(1200);
await delay(3000);
await page.screenshot({ path: resolve(OUT, 'krogen.png') });
console.log(`✓ ${PHASE}/krogen.png`);

const diag2 = await page.evaluate(() => {
  const walkers = document.querySelectorAll('[data-figure], [data-walker-key]').length;
  const radarDots = document.querySelectorAll('[data-testid^="radar-dot-"]').length;
  return { walkers, radarDots };
});

writeFileSync(resolve(OUT, 'diagnos.json'), JSON.stringify({ phase: PHASE, byn: diag1, krogen: diag2 }, null, 2));
console.log(`\n${PHASE}: byn=${diag1.walkerCount} walkers, ${diag1.radarDotCount} radar-dots. Matchning=${diag1.bothMatch ? 'JA' : 'NEJ'}`);
await ctx.close();
await browser.close();
