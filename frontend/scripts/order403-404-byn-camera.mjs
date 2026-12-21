// Före/efter-skärmbilder av byn från samma kameravinkel.
// Använder start=dinner15 + business=restaurant så service startas direkt
// — ingen prep/morgon-skärm blockerar scenen. Kamera-nivåerna V/C/X är
// deterministiska (se CLAUDE.md "Tangentkommandon").
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE = process.argv[2] || 'before';
const OUT = resolve(HERE, `../reports/order404-del3/${PHASE}`);
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5173}`;

const FORMATS = [
  { name: '1280x720', w: 1280, h: 720 }
];

// Tre fasta kameranivåer från CLAUDE.md. Samma tangent före/efter
// = samma kameravinkel. D19b-husen ligger inom scenen oavsett nivå.
const SHOTS = [
  { key: 'byn',       keypress: 'v' },  // 660 m, hela byn
  { key: 'kvarteret', keypress: 'c' },  // 210 m, kvarteret
  { key: 'gatan',     keypress: 'x' }   //  95 m, gatan vid din krog
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });

for (const fmt of FORMATS) {
  console.log(`\n=== ${fmt.name} ===`);
  for (const shot of SHOTS) {
    const ctx = await browser.newContext({ viewport: { width: fmt.w, height: fmt.h } });
    await ctx.addInitScript(() => {
      try {
        for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
        localStorage.setItem('nexus.lang', 'sv');
      } catch {}
    });
    const page = await ctx.newPage();
    const url = `${URL_BASE}/#playtest=1&business=restaurant&start=dinner15&seed=42`;
    await page.goto(url);
    await delay(2000);
    try {
      const input = await page.$('input[type="text"]');
      if (input) {
        await input.fill('Kameratestet');
        const btn = await page.$('button:has-text("Öppna verksamheten")');
        if (btn) await btn.click();
      }
    } catch {}
    await delay(4000);
    await page.keyboard.press(shot.keypress);
    await delay(2500); // kamera-damp-in
    await page.screenshot({ path: resolve(OUT, `${fmt.name}-${shot.key}.png`) });
    console.log(`  ✓ ${fmt.name}-${shot.key}.png`);
    await ctx.close();
  }
}

await browser.close();
