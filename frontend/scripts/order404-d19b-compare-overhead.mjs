// Jämför våra overhead-shots (dag + kväll) med D19b-kontrollbilderna
// snett ovanifrån och i kvällsljus.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const QUICK_DIR = resolve(HERE, '../reports/order404-d19b-overhead/quick-v3');
const COMPARE_DIR = resolve(HERE, '../reports/order404-d19b-overhead/compare-v3');
const D19B_DIR = resolve(HERE, '../../documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/kontrollbilder/1280x720');
mkdirSync(COMPARE_DIR, { recursive: true });

const PAIRS = [
  { key: 'maltid', title: 'Måltidens hus / Sevillapaviljongen', d19b: '02-maltidens-hus.png' },
  { key: 'gast',   title: 'Gästgivaregården',                   d19b: '03-gastgivaregarden.png' },
  { key: 'kyrkan', title: 'Kyrkan',                             d19b: '04-kyrkan.png' },
  { key: 'torget', title: 'Torgets långhus (w869907962)',       d19b: '06-husen-vid-torget.png' }
];

function dataUri(path) {
  const buf = readFileSync(path);
  const ext = path.endsWith('.png') ? 'png' : 'jpeg';
  return `data:image/${ext};base64,${buf.toString('base64')}`;
}

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

for (const pair of PAIRS) {
  const dayOurs = dataUri(resolve(QUICK_DIR, `${pair.key}-dag.png`));
  const nightOurs = dataUri(resolve(QUICK_DIR, `${pair.key}-kvall.png`));
  const d19b = dataUri(resolve(D19B_DIR, pair.d19b));
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${pair.title}</title>
<style>
  body { margin: 0; padding: 20px; background: #1a1612; color: #e4decf; font-family: -apple-system, system-ui, sans-serif; }
  h1 { font-size: 20px; margin: 0 0 14px; font-weight: 600; }
  .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; align-items: start; }
  .col { background: #262018; border: 1px solid #3a3025; border-radius: 8px; padding: 10px; }
  .label { font-size: 11px; margin-bottom: 6px; color: #a89881; letter-spacing: 0.04em; text-transform: uppercase; }
  img { width: 100%; height: auto; display: block; border-radius: 4px; }
</style></head><body>
<h1>${pair.title} — vår scen (vänster/mitten) vs D19b-kontrollbild (höger)</h1>
<div class="grid">
  <div class="col"><div class="label">Spelet · dagsljus</div><img src="${dayOurs}" alt="Vår dag"/></div>
  <div class="col"><div class="label">Spelet · kvällsljus</div><img src="${nightOurs}" alt="Vår kväll"/></div>
  <div class="col"><div class="label">D19b-kontrollbild (dag / fasad / kväll)</div><img src="${d19b}" alt="D19b"/></div>
</div>
</body></html>`;
  const htmlPath = resolve(COMPARE_DIR, `${pair.key}.html`);
  writeFileSync(htmlPath, html);
  const page = await browser.newPage({ viewport: { width: 4000, height: 820 } });
  await page.goto('file://' + htmlPath);
  await page.waitForLoadState('load');
  await page.screenshot({ path: resolve(COMPARE_DIR, `${pair.key}-compare.png`), fullPage: true });
  await page.close();
  console.log(`  ✓ ${pair.key}-compare.png`);
}

await browser.close();
