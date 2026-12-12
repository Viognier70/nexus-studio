// ORDER 384 (Anders 2026-12-11) — JavaScript-prestandamätning i byn-vyn.
//
// Playwright headed med riktig GPU + CDP Profiler. Startar spelet, går till
// byn (V-tangenten), startar en CPU-profil, mäter 3 sekunder, sorterar
// funktionerna efter självtid och dumpar topp 20. Samma mått tas också för
// kvarters- och gatu-nivåerna så vi ser var byn kostar mest.
//
// Utdata: reports/order384/js-profile.json + stdout.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order384');
mkdirSync(OUT, { recursive: true });
const URL_BASE = `http://localhost:${process.env.PORT ?? 5175}`;
const W = 1440, H = 900;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: ['--enable-webgl', '--enable-gpu', '--use-gl=angle', '--window-size=1440,900']
}).catch(() => chromium.launch({ headless: false, channel: 'chrome', args: ['--window-size=1440,900'] }));

const report = {
  startedAt: new Date().toISOString(),
  viewport: `${W}×${H}`,
  url: URL_BASE,
  levels: []
};

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('nexus.lang', 'sv');
    localStorage.removeItem('nexus.openingSeen');
  } catch { }
});
const page = await ctx.newPage();

async function fps(ms = 2500) {
  return page.evaluate((ms) => new Promise((res) => {
    let n = 0;
    const t0 = performance.now();
    const f = () => {
      n++;
      if (performance.now() - t0 < ms) requestAnimationFrame(f);
      else res(+(n / ((performance.now() - t0) / 1000)).toFixed(1));
    };
    requestAnimationFrame(f);
  }), ms);
}

async function measureLevel(key, label) {
  console.log(`\n== ${label} (tangent ${key}) ==`);
  await page.keyboard.press(key).catch(() => { });
  await delay(1500);
  const FPS = await fps();
  console.log(`  fps: ${FPS}`);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
  await cdp.send('Profiler.start');
  await delay(3000);
  const { profile } = await cdp.send('Profiler.stop');
  await cdp.detach().catch(() => { });

  // Självtid per nod-id, summerad över samples.
  const selfTime = new Map();
  for (let i = 0; i < profile.samples.length; i++) {
    const id = profile.samples[i];
    selfTime.set(id, (selfTime.get(id) ?? 0) + (profile.timeDeltas[i] ?? 0));
  }
  const rows = profile.nodes.map((n) => {
    const f = n.callFrame;
    return {
      id: n.id,
      self: selfTime.get(n.id) ?? 0,
      fn: f.functionName || '(anonymous)',
      url: f.url || '',
      line: f.lineNumber ?? -1
    };
  }).filter((r) => r.self > 0).sort((a, b) => b.self - a.self);
  const total = rows.reduce((a, r) => a + r.self, 0);
  const top = rows.slice(0, 20).map((r) => ({
    fn: r.fn,
    url: r.url.split('/').slice(-2).join('/'),
    line: r.line,
    selfMs: Math.round(r.self / 1000),
    selfPct: +((r.self / total) * 100).toFixed(1)
  }));
  console.log(`  profile: ${profile.samples.length} samples, total self ${Math.round(total / 1000)} ms`);
  top.slice(0, 10).forEach((r) => console.log(`    ${r.selfPct.toString().padStart(5)}%  ${r.selfMs.toString().padStart(4)} ms  ${r.fn}  (${r.url}:${r.line})`));
  return { level: label, key, fps: FPS, samples: profile.samples.length, totalSelfMs: Math.round(total / 1000), top };
}

try {
  console.log(`Öppnar ${URL_BASE} …`);
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded' });
  await delay(2000);
  // Starta spelet om startskärmen är framme.
  const startBtn = await page.$('[data-testid=start-bus]').catch(() => null);
  if (startBtn) { await startBtn.click(); await delay(1500); }
  // Playtest-läge aktiveras om den finns i URL — vi hoppar över och förlitar oss
  // på nivå-tangenter (V/C/X/Z) som är globala för spelaren också.
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => { });
  await delay(2000);

  // Nivåer från ORDER 288 + CLAUDE.md: V=byn 660 m, C=kvarteret 210 m, X=gatan 95 m, Z=krogen.
  for (const [k, label] of [['v', 'byn (660 m)'], ['c', 'kvarteret (210 m)'], ['x', 'gatan (95 m)']]) {
    const m = await measureLevel(k, label);
    report.levels.push(m);
  }
} catch (e) {
  console.error('FATAL:', e.message);
  report.error = String(e.message);
}

report.finishedAt = new Date().toISOString();
writeFileSync(resolve(OUT, 'js-profile.json'), JSON.stringify(report, null, 2));
console.log(`\nSparat: ${resolve(OUT, 'js-profile.json')}`);
await browser.close();
