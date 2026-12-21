// Lägg vår efter-skärmbild bredvid motsvarande D19b-kontrollbild via en
// enkel HTML-sida som Playwright renderar och skärmdumpar. Resultatet hamnar
// i `reports/order404-d19b-closeups/compare/`.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const AFTER_DIR = resolve(HERE, '../reports/order404-d19b-closeups/after');
const COMPARE_DIR = resolve(HERE, '../reports/order404-d19b-closeups/compare');
const D19B_DIR = resolve(HERE, '../../documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/kontrollbilder');
mkdirSync(COMPARE_DIR, { recursive: true });

// Mappning: vår screenshot-nyckel → D19b-kontrollbild. Vi använder 1280x720
// som bas för jämförelsen; kontrollbilderna finns i både 1280x720 och 390x844.
const PAIRS = [
  { key: 'maltid',  ourShot: '1280x720-maltid-dag.png',  d19b: '1280x720/02-maltidens-hus.png',    title: 'Måltidens hus' },
  { key: 'gast',    ourShot: '1280x720-gast-dag.png',    d19b: '1280x720/03-gastgivaregarden.png', title: 'Gästgivaregården' },
  { key: 'kyrkan',  ourShot: '1280x720-kyrkan-dag.png',  d19b: '1280x720/04-kyrkan.png',           title: 'Kyrkan' }
];

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

function dataUri(path) {
  const buf = readFileSync(path);
  const ext = path.endsWith('.png') ? 'png' : 'jpeg';
  return `data:image/${ext};base64,${buf.toString('base64')}`;
}

for (const pair of PAIRS) {
  const ourUri = dataUri(resolve(AFTER_DIR, pair.ourShot));
  const d19bUri = dataUri(resolve(D19B_DIR, pair.d19b));
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${pair.title}</title>
<style>
  body { margin: 0; padding: 24px; background: #1a1612; color: #e4decf; font-family: -apple-system, system-ui, sans-serif; }
  h1 { font-size: 20px; margin: 0 0 16px; font-weight: 600; }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
  .col { background: #262018; border: 1px solid #3a3025; border-radius: 8px; padding: 12px; }
  .label { font-size: 12px; margin-bottom: 8px; color: #a89881; letter-spacing: 0.04em; text-transform: uppercase; }
  img { width: 100%; height: auto; display: block; border-radius: 4px; }
</style></head><body>
<h1>${pair.title} — vår scen (vänster) vs D19b-kontrollbild (höger)</h1>
<div class="row">
  <div class="col"><div class="label">Spelet (ORDER 404 Del 3)</div><img src="${ourUri}" alt="Vår scen"/></div>
  <div class="col"><div class="label">D19b-leveransen (kontrollbild)</div><img src="${d19bUri}" alt="D19b"/></div>
</div>
</body></html>`;
  const htmlPath = resolve(COMPARE_DIR, `${pair.key}.html`);
  writeFileSync(htmlPath, html);
  const page = await browser.newPage({ viewport: { width: 2720, height: 900 } });
  await page.goto('file://' + htmlPath);
  await page.waitForLoadState('load');
  await page.screenshot({ path: resolve(COMPARE_DIR, `${pair.key}-compare.png`), fullPage: true });
  await page.close();
  console.log(`  ✓ compare/${pair.key}-compare.png`);
}

await browser.close();
