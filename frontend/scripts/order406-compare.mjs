// ORDER 406 Del 5 — side-by-side: D19b kontrollbild | spelbild dag | spelbild kväll
import { setTimeout as delay } from 'node:timers/promises';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../reports/order407/jamforelser');
mkdirSync(OUT, { recursive: true });

const KONTROLL = resolve(HERE, '../../documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/kontrollbilder/1280x720');

const COMPARES = [
  {
    label: 'herrgarden',
    title: 'Herrgården',
    kontroll: resolve(KONTROLL, '06-herrgarden.png'),
    dag: resolve(HERE, '../reports/order405/del2-herrgarden/fasad-dag.png'),
    kvall: resolve(HERE, '../reports/order405/del2-herrgarden/fasad-kvall.png')
  },
  {
    label: 'kvarnen',
    title: 'Kvarnen + kaféhuset',
    kontroll: resolve(KONTROLL, '07-kvarnen-och-kafehuset.png'),
    dag: resolve(HERE, '../reports/order405/del3-kvarn-kafe/oversikt-dag.png'),
    kvall: resolve(HERE, '../reports/order405/del3-kvarn-kafe/oversikt-kvall.png')
  },
  {
    label: 'stationen',
    title: 'Gamla stationen',
    kontroll: resolve(KONTROLL, '08-gamla-stationen.png'),
    dag: resolve(HERE, '../reports/order405/del4-stationen/fasad-dag.png'),
    kvall: resolve(HERE, '../reports/order405/del4-stationen/fasad-kvall.png')
  }
];

const toDataURL = (path) => `data:image/png;base64,${readFileSync(path).toString('base64')}`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });

for (const c of COMPARES) {
  const html = `
<!doctype html>
<html><head><style>
  body { margin:0; background:#1a1a1a; font-family:sans-serif; color:#e8e5db; padding:20px; }
  h1 { margin: 0 0 16px 0; font-size: 24px; font-weight: normal; }
  .row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
  .panel { display: flex; flex-direction: column; gap: 8px; }
  .label { font-size: 14px; color: #c8c5bb; text-align: center; }
  img { width: 100%; height: auto; display: block; border: 1px solid #333; }
</style></head><body>
  <h1>${c.title} — ORDER 407 Del 4 jämförelse</h1>
  <div class="row">
    <div class="panel"><div class="label">D19b kontrollbild</div><img src="${toDataURL(c.kontroll)}"></div>
    <div class="panel"><div class="label">Spelbild dag (18:48)</div><img src="${toDataURL(c.dag)}"></div>
    <div class="panel"><div class="label">Spelbild kväll (20:46)</div><img src="${toDataURL(c.kvall)}"></div>
  </div>
</body></html>`;

  const page = await browser.newPage({ viewport: { width: 1920, height: 720 } });
  await page.setContent(html);
  await delay(500);
  await page.screenshot({ path: resolve(OUT, `${c.label}.png`), fullPage: true, timeout: 60000 });
  await page.close();
  console.log(`  ✓ ${c.label}.png`);
}

await browser.close();
