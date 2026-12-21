// Jämför våra overhead-shots (dag + kväll) med D19b-kontrollbilderna.
// Läser manifest.json för klockslag och windowsLit-räkning per shot.
import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const QUICK_DIR = resolve(HERE, '../reports/order404-d19b-overhead/quick-v5');
const COMPARE_DIR = resolve(HERE, '../reports/order404-d19b-overhead/compare-v5');
const D19B_DIR = resolve(HERE, '../../documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/kontrollbilder/1280x720');
mkdirSync(COMPARE_DIR, { recursive: true });

const manifestPath = resolve(QUICK_DIR, 'manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};

const PAIRS = [
  { key: 'maltid', title: 'Måltidens hus, campus (med Sevillapaviljongen)', d19b: '02-maltidens-hus-campus.png' },
  { key: 'gast',   title: 'Gästgivaregården',                               d19b: '03-gastgivaregarden.png' },
  { key: 'kyrkan', title: 'Kyrkan',                                         d19b: '04-kyrkan.png' },
  { key: 'torget', title: 'Torgets långhus (w869907962)',                   d19b: '05-husen-vid-torget.png' }
];

function dataUri(path) {
  const buf = readFileSync(path);
  const ext = path.endsWith('.png') ? 'png' : 'jpeg';
  return `data:image/${ext};base64,${buf.toString('base64')}`;
}

function captionFor(key, light) {
  const m = manifest[`${key}-${light}`];
  if (!m) return '';
  const parts = [];
  if (m.clock) parts.push(`klockan ${m.clock}`);
  if (m.period) parts.push(`period ${m.period}`);
  if (light === 'kvall') parts.push(`${m.windowsLit ?? 0} tända fönster i byn`);
  return parts.join(' · ');
}

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

for (const pair of PAIRS) {
  const dayOurs = dataUri(resolve(QUICK_DIR, `${pair.key}-dag.png`));
  const nightOurs = dataUri(resolve(QUICK_DIR, `${pair.key}-kvall.png`));
  const d19bPath = resolve(D19B_DIR, pair.d19b);
  if (!existsSync(d19bPath)) {
    console.log(`  ✗ ${pair.key} — kontrollbild saknas: ${pair.d19b}`);
    continue;
  }
  const d19b = dataUri(d19bPath);
  const dayCap = captionFor(pair.key, 'dag');
  const nightCap = captionFor(pair.key, 'kvall');
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${pair.title}</title>
<style>
  body { margin: 0; padding: 20px; background: #1a1612; color: #e4decf; font-family: -apple-system, system-ui, sans-serif; }
  h1 { font-size: 20px; margin: 0 0 14px; font-weight: 600; }
  .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; align-items: start; }
  .col { background: #262018; border: 1px solid #3a3025; border-radius: 8px; padding: 10px; }
  .label { font-size: 11px; margin-bottom: 6px; color: #a89881; letter-spacing: 0.04em; text-transform: uppercase; }
  .cap { font-size: 12px; margin-top: 6px; color: #d3c5a6; }
  img { width: 100%; height: auto; display: block; border-radius: 4px; }
</style></head><body>
<h1>${pair.title} — vår scen (vänster/mitten) vs D19b-kontrollbild (höger)</h1>
<div class="grid">
  <div class="col">
    <div class="label">Spelet · dagsljus</div>
    <img src="${dayOurs}" alt="Vår dag"/>
    <div class="cap">${dayCap}</div>
  </div>
  <div class="col">
    <div class="label">Spelet · kvällsljus</div>
    <img src="${nightOurs}" alt="Vår kväll"/>
    <div class="cap">${nightCap}</div>
  </div>
  <div class="col">
    <div class="label">D19b-kontrollbild (dag / fasad / kväll)</div>
    <img src="${d19b}" alt="D19b"/>
  </div>
</div>
</body></html>`;
  const htmlPath = resolve(COMPARE_DIR, `${pair.key}.html`);
  writeFileSync(htmlPath, html);
  const page = await browser.newPage({ viewport: { width: 4000, height: 880 } });
  await page.goto('file://' + htmlPath);
  await page.waitForLoadState('load');
  await page.screenshot({ path: resolve(COMPARE_DIR, `${pair.key}-compare.png`), fullPage: true });
  await page.close();
  console.log(`  ✓ ${pair.key}-compare.png  (dag=${dayCap}, kväll=${nightCap})`);
}

await browser.close();
