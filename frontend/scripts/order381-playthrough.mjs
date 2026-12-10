// ORDER 381 (Anders 2026-12-10) — spelbarhets-provspel i SYNLIG Chrome med riktig GPU.
// Flöde: intro → morgon → Måltidens hus → prov Stensöta → prov Måltidsbiblioteket →
// Inspektionen i Metodköket → kvällen. Skärmbild vid varje steg. Konsol + nätverk loggas.
// Playwright headless: false så vi ser samma sak spelaren ser.

import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const OUT = resolve(FRONTEND, 'reports/order381');
mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT ?? 5173}`;
const W = 1440, H = 900;

const { chromium } = await import('playwright');
const browser = await chromium.launch({
  headless: false,
  args: [
    '--enable-webgl',
    '--enable-gpu',
    '--enable-accelerated-2d-canvas',
    '--use-gl=angle',
    '--window-size=1440,900'
  ]
}).catch(() => chromium.launch({ headless: false, channel: 'chrome', args: ['--window-size=1440,900'] }));

const report = {
  url: URL, viewport: `${W}×${H}`, headless: false, startedAt: new Date().toISOString(),
  steps: [], errors: [], warnings: [], fps: [], buildings: null, probes: {}
};
const t0 = Date.now();
const step = (name, extra = {}) => {
  const e = { name, t: Math.round((Date.now() - t0) / 1000), ...extra };
  report.steps.push(e);
  console.log(`[${e.t}s] ${name}`, Object.keys(extra).length ? JSON.stringify(extra) : '');
};

const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => {
  try { localStorage.setItem('nexus.lang', 'sv'); localStorage.removeItem('nexus.openingSeen'); } catch { }
});
const page = await ctx.newPage();
page.on('pageerror', (e) => {
  report.errors.push({ kind: 'page', msg: String(e.message), stack: String(e.stack || '').slice(0, 500) });
  console.error('PAGE ERR:', e.message);
});
page.on('console', (m) => {
  const type = m.type();
  const text = m.text();
  if (type === 'error') { report.errors.push({ kind: 'console-error', msg: text }); console.error('CON ERR:', text); }
  else if (type === 'warning' && /mentor|asa|opening|webgl|material|shader|not implemented/i.test(text)) {
    report.warnings.push({ kind: 'console-warning', msg: text });
  }
});
page.on('response', (r) => {
  if (!r.ok() && r.status() >= 400) report.errors.push({ kind: 'http', msg: `${r.status()} ${r.url()}` });
});

async function shot(name) {
  const p = resolve(OUT, `${name}.png`);
  try {
    await page.screenshot({ path: p, fullPage: false, timeout: 10000, animations: 'disabled' });
  } catch (e) {
    console.warn(`[shot ${name}] failed: ${e.message?.slice(0, 120)}`);
    return;
  }
  const last = report.steps.at(-1); if (last) last.shot = `${name}.png`;
}

async function probe(label, fn) {
  const v = await page.evaluate(fn);
  report.probes[label] = v;
  console.log(`[probe ${label}]`, JSON.stringify(v).slice(0, 400));
  return v;
}

async function measureFps(seconds = 3) {
  return await page.evaluate((secs) => new Promise((resolve) => {
    let frames = 0;
    const started = performance.now();
    const loop = () => {
      frames++;
      if (performance.now() - started >= secs * 1000) resolve({ frames, secs, fps: frames / secs });
      else requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }), seconds);
}

async function waitForSelector(sel, timeout = 30000) {
  try { await page.waitForSelector(sel, { timeout }); return true; } catch { return false; }
}

try {
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitForSelector('[data-testid=start-screen]', 60000);
  step('01 start-screen');
  await shot('01-start');

  await page.click('[data-testid=new-game]');
  await waitForSelector('[data-testid=register-screen]', 15000);
  await page.fill('[data-testid=register-name]', 'Testspelaren');
  await page.click('[data-testid=register-research-no]').catch(() => {});
  await page.click('[data-testid=register-sign]');
  step('02 registered');

  // Vänta tills opening är igång, låt den rulla till t=35 så Åsa borde synas.
  await waitForSelector('[data-testid=opening-skip]', 20000);
  step('03 opening started');
  await shot('03-opening-start');

  // Poll till stage.t >= 34 s (glance/greet).
  async function waitStage(target, timeoutMs) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      const t = await page.evaluate(() => (window.__nxOpeningStage?.t ?? 0));
      if (t >= target) return t;
      await delay(300);
    }
    return await page.evaluate(() => (window.__nxOpeningStage?.t ?? 0));
  }

  const asaT = await waitStage(35, 120000);
  step(`04 intro stage.t ≈ ${asaT.toFixed(1)} (Åsa borde synas)`);
  await probe('asa-at-35', () => {
    const r = window.__nxOpeningMentor;
    if (!r) return null;
    r.updateMatrixWorld(true);
    // Räkna synliga mesher inom camera-frustum.
    let meshes = 0, visibleMeshes = 0;
    r.traverse((o) => { if (o.isMesh) { meshes++; if (o.visible) visibleMeshes++; } });
    // Hämta bbox i världskoord.
    let minX=Infinity, minY=Infinity, minZ=Infinity, maxX=-Infinity, maxY=-Infinity, maxZ=-Infinity;
    r.traverse((o) => {
      if (o.geometry && !o.geometry.boundingBox) o.geometry.computeBoundingBox();
      if (o.geometry && o.geometry.boundingBox) {
        const bb = o.geometry.boundingBox.clone();
        bb.applyMatrix4(o.matrixWorld);
        minX = Math.min(minX, bb.min.x); minY = Math.min(minY, bb.min.y); minZ = Math.min(minZ, bb.min.z);
        maxX = Math.max(maxX, bb.max.x); maxY = Math.max(maxY, bb.max.y); maxZ = Math.max(maxZ, bb.max.z);
      }
    });
    return {
      visible: r.visible,
      position: { x: r.position.x.toFixed(1), y: r.position.y.toFixed(1), z: r.position.z.toFixed(1) },
      scale: r.scale.x.toFixed(2),
      inScene: !!r.parent,
      meshes, visibleMeshes,
      worldBbox: isFinite(minX) ? { min: [minX.toFixed(1), minY.toFixed(1), minZ.toFixed(1)], max: [maxX.toFixed(1), maxY.toFixed(1), maxZ.toFixed(1)] } : null,
      camFocus: document.body.dataset.camFocus,
      camDist: document.body.dataset.camDist,
      camYaw: document.body.dataset.camYaw,
      camPitch: document.body.dataset.camPitch
    };
  });
  await shot('04-intro-asa-moment');

  // Vänta tills opening slutar.
  await waitStage(42, 60000);
  await delay(1500);
  step('05 opening done');
  await shot('05-opening-ended');

  // Morgonvyn: byn.
  await waitForSelector('[data-testid=day-action-bar]', 30000);
  step('06 morning day-action-bar');
  // Stäng rules-panelen (Börja) om den ligger på.
  for (let i = 0; i < 3; i++) {
    const r = await page.$('[data-testid=rules-close]');
    if (!r) break;
    await r.click().catch(() => {});
    step(`06 rules-close-${i}`);
    await delay(800);
  }
  // Stäng mentor-panelerna.
  for (let i = 0; i < 6; i++) {
    const m = await page.$('[data-testid=mentor-close], [data-testid=mentor-skip], [data-testid=mentor-close-unlocked]');
    if (!m) break;
    await m.click().catch(() => {});
    step(`06 mentor-dismiss-${i}`);
    await delay(600);
  }
  await shot('06-morning');

  // Byn-vy: fäll först morgonpanelen till mini-bar (knappen "aside"), tryck sen V.
  const aside = await page.$('[data-testid=morning-aside]');
  if (aside) { await aside.click(); step('07 morning-aside'); await delay(800); }
  await page.keyboard.press('v');
  await delay(3500);
  step('07 village view');

  // Göm panelerna med visibility:hidden för att få en ren byn-screenshot.
  await page.evaluate(() => {
    for (const sel of ['[data-testid=day-action-bar]', '.gb-topright', '.gb-topleft', '[data-testid=mentor]', '.nx-asa-bubble', '.nxr-aside']) {
      document.querySelectorAll(sel).forEach((el) => { el.style.visibility = 'hidden'; });
    }
  });
  await delay(500);
  await shot('07a-village-clean');
  // Återställ panelerna.
  await page.evaluate(() => {
    for (const sel of ['[data-testid=day-action-bar]', '.gb-topright', '.gb-topleft', '[data-testid=mentor]', '.nx-asa-bubble', '.nxr-aside']) {
      document.querySelectorAll(sel).forEach((el) => { el.style.visibility = ''; });
    }
  });

  // Mät fps och räkna byggnader i scenen.
  const fps = await measureFps(4);
  report.fps.push({ view: 'village', ...fps });
  step(`07 village fps=${fps.fps.toFixed(1)}`);

  // Räkna byggnader + jämför mot WORLD_RAW_BUILDINGS.
  await probe('village-buildings', () => {
    // Försök hitta Three.js-scenen via R3F:s internal.
    let counts = null;
    try {
      const canvases = document.querySelectorAll('canvas');
      // Fallback: läs ds.
      counts = { canvasCount: canvases.length };
    } catch (e) { counts = { err: String(e) }; }
    return {
      bodyDataset: {
        level: document.body.dataset.level,
        camDistance: document.body.dataset.camDistance,
        villageWindows: document.body.dataset.villageWindows,
        villageWindowsLit: document.body.dataset.villageWindowsLit,
        streetLamps: document.body.dataset.streetLamps,
        villageWalkers: document.body.dataset.villageWalkers
      },
      ...counts
    };
  });

  await probe('village-stats', () => {
    const scene = window.__nxScene || null;
    // bodyDataset ger villageWalkers, villageWindows, streetLamps mm.
    const ds = { ...document.body.dataset };
    // Räkna renderade mesher i scenen om vi kommer åt den.
    let buildings = null;
    try {
      // r3f: läs kameran via dom + hämta scene via window.__r3fRoots om satt.
      const roots = (window.__R3F || {}).roots || null;
      if (roots) buildings = 'roots-found';
    } catch (e) { buildings = String(e); }
    return { bodyDataset: ds, buildings };
  });
  await shot('07-village');

  // Tillbaka till krogen-nivå → öppna Måltidens hus.
  await page.keyboard.press('z');
  await delay(1500);
  await page.click('[data-testid=open-house]').catch(() => {});
  step('08 open-house');
  await delay(1500);
  const hintro = await page.$('[data-testid=house-intro-continue]');
  if (hintro) { await hintro.click(); step('08 house-intro-continue'); await delay(1500); }
  await shot('08-house-md1');

  // Prov i Stensöta.
  const examS = await page.$('[data-testid=exam-stensota]');
  if (examS) {
    await examS.click();
    step('09 exam-stensota');
    await delay(2500);
    await probe('stensota-exam', () => {
      const prompt = document.querySelector('[data-testid=question-prompt]');
      const options = document.querySelectorAll('[data-testid^=option-]');
      const ord = document.querySelector('[data-testid=ordning-card]');
      const bild = document.querySelector('[data-testid=bildval-card]');
      return {
        promptPresent: !!prompt,
        promptText: prompt ? prompt.textContent?.slice(0, 160) : null,
        optionCount: options.length,
        optionTexts: [...options].slice(0, 4).map((o) => o.textContent?.slice(0, 60)),
        ordningPresent: !!ord,
        bildvalPresent: !!bild
      };
    });
    await shot('09-stensota-exam-question-1');
  } else {
    step('09 exam-stensota NOT FOUND');
    await shot('09-stensota-NOTFOUND');
  }

  // Svara 0 rätt för att snabbt komma till result → tillbaka till MD1.
  for (let i = 0; i < 12; i++) {
    const opt = await page.$('[data-testid^=option-]');
    const ord = await page.$('[data-testid=ordning-card]');
    const bild = await page.$('[data-testid=bildval-card]');
    if (opt) {
      await opt.click().catch(() => {});
      await delay(400);
      const next = await page.$('[data-testid=next-question]');
      if (next) await next.click().catch(() => {});
      await delay(400);
    } else if (ord) {
      const submitB = await page.$('[data-testid=ordning-submit]');
      if (submitB) await submitB.click().catch(() => {});
      await delay(400);
      const next = await page.$('[data-testid=next-question]');
      if (next) await next.click().catch(() => {});
      await delay(400);
    } else if (bild) {
      const first = await page.$('[data-testid=bildval-item-0]');
      if (first) await first.click().catch(() => {});
      await delay(200);
      const submitB = await page.$('[data-testid=bildval-submit]');
      if (submitB) await submitB.click().catch(() => {});
      await delay(400);
      const next = await page.$('[data-testid=next-question]');
      if (next) await next.click().catch(() => {});
      await delay(400);
    } else break;
    const done = await page.$('[data-testid=visit-result], [data-testid=screen-MD2]');
    if (done) break;
  }
  // Facit
  const medalCont = await page.$('[data-testid=medal-continue]');
  if (medalCont) { await medalCont.click().catch(() => {}); await delay(500); }
  const toMedals = await page.$('[data-testid=visit-to-medals]');
  if (toMedals) { await toMedals.click().catch(() => {}); await delay(1000); }
  step('09b back at MD1');

  // Prov i Måltidsbiblioteket.
  const examM = await page.$('[data-testid=exam-maltidbiblioteket]');
  if (examM) {
    await examM.click();
    step('10 exam-maltidbiblioteket');
    await delay(2500);
    await probe('maltid-exam', () => {
      const prompt = document.querySelector('[data-testid=question-prompt]');
      const options = document.querySelectorAll('[data-testid^=option-]');
      return {
        promptPresent: !!prompt,
        promptText: prompt ? prompt.textContent?.slice(0, 160) : null,
        optionCount: options.length
      };
    });
    await shot('10-maltid-exam-question-1');
  }
  // Samma avslutning för Måltidsbibl-provet.
  for (let i = 0; i < 12; i++) {
    const opt = await page.$('[data-testid^=option-]');
    if (opt) {
      await opt.click().catch(() => {});
      await delay(400);
      const next = await page.$('[data-testid=next-question]');
      if (next) await next.click().catch(() => {});
      await delay(400);
    } else break;
    const done = await page.$('[data-testid=visit-result], [data-testid=screen-MD2]');
    if (done) break;
  }
  const medalCont2 = await page.$('[data-testid=medal-continue]');
  if (medalCont2) { await medalCont2.click().catch(() => {}); await delay(500); }
  const toMedals2 = await page.$('[data-testid=visit-to-medals]');
  if (toMedals2) { await toMedals2.click().catch(() => {}); await delay(1000); }
  step('10b back at MD1');
  const inspBtn = await page.$('[data-testid=metodkoket-inspektion]');
  await probe('before-insp-click', () => {
    const btn = document.querySelector('[data-testid=metodkoket-inspektion]');
    const md1 = document.querySelector('[data-testid=screen-MD1]');
    const house = document.querySelector('[data-testid=maltidens-hus]');
    const insp = document.querySelector('[data-testid=inspektion-screen]');
    return {
      btnPresent: !!btn,
      btnDisabled: btn ? btn.disabled : null,
      btnText: btn ? (btn.textContent || '').trim().slice(0, 40) : null,
      md1Present: !!md1,
      houseDialogPresent: !!house,
      inspScreenPresent: !!insp
    };
  });
  if (inspBtn) {
    await inspBtn.click();
    step('11 metodkoket-inspektion');
    await delay(2500);
    await probe('after-insp-click', () => {
      const btn = document.querySelector('[data-testid=metodkoket-inspektion]');
      const md1 = document.querySelector('[data-testid=screen-MD1]');
      const house = document.querySelector('[data-testid=maltidens-hus]');
      const insp = document.querySelector('[data-testid=inspektion-screen]');
      const svg = document.querySelector('[data-testid=inspektion-svg]');
      return {
        btnPresent: !!btn,
        md1Present: !!md1,
        houseDialogPresent: !!house,
        inspScreenPresent: !!insp,
        svgPresent: !!svg,
        bodyDatasetOpening: document.body.dataset.opening ?? null
      };
    });
    await shot('11-inspektion');
    await probe('inspektion', () => {
      const svg = document.querySelector('[data-testid=inspektion-svg]');
      const svgBox = svg ? svg.getBoundingClientRect() : null;
      // Hitta vilka paneler som täcker SVG:n.
      const covering = [];
      for (const el of document.querySelectorAll('*')) {
        if (!(el instanceof Element)) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 50 || r.height < 50) continue;
        if (!svgBox) continue;
        const overlapsSvg = r.left < svgBox.right && r.right > svgBox.left && r.top < svgBox.bottom && r.bottom > svgBox.top;
        const style = getComputedStyle(el);
        const z = parseInt(style.zIndex, 10);
        if (overlapsSvg && z > 100 && el.tagName !== 'HTML' && el.tagName !== 'BODY') {
          covering.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 80), z, box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } });
        }
      }
      return { svgPresent: !!svg, svgBox: svgBox ? { x: svgBox.x, y: svgBox.y, w: svgBox.width, h: svgBox.height } : null, covering: covering.slice(0, 10) };
    });
  } else {
    step('11 inspektion-btn NOT FOUND');
    await shot('11-inspektion-NOTFOUND');
  }

  report.ok = report.errors.filter((e) => e.kind !== 'console-warning').length === 0;
} catch (e) {
  report.errors.push({ kind: 'script', msg: String(e.message), stack: String(e.stack || '').slice(0, 500) });
  console.error('SCRIPT ERR:', e);
  await shot('ERROR');
} finally {
  writeFileSync(resolve(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\n=== ORDER 381 PLAYTHROUGH ===`);
  console.log(`Steps: ${report.steps.length}  Errors: ${report.errors.length}  Warnings: ${report.warnings.length}`);
  console.log(`FPS samples: ${report.fps.length}`);
  for (const e of report.errors.slice(0, 10)) console.log(`  [${e.kind}] ${e.msg?.slice(0, 160)}`);
  console.log(`Screenshots: ${OUT}`);
  await delay(1500);
  await browser.close();
  process.exit(report.ok ? 0 : 1);
}
