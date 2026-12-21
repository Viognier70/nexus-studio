// Snabbkoll av evening lighting: läs skyState och villageWindowsLit.
import { setTimeout as delay } from 'node:timers/promises';
const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });

for (const light of ['day', 'kvall']) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('nexus.')) localStorage.removeItem(k);
      localStorage.setItem('nexus.lang', 'sv');
    } catch {}
  });
  const page = await ctx.newPage();
  const url = `http://localhost:5173/#playtest=1&business=restaurant&start=dinner15&seed=42${light === 'kvall' ? '&period=evening' : '&light=day'}`;
  await page.goto(url);
  await delay(2500);
  const input = await page.$('input[type="text"]');
  if (input) {
    await input.fill('K');
    const btn = await page.$('button:has-text("Öppna verksamheten")');
    if (btn) await btn.click();
  }
  await delay(5000);
  await page.evaluate(() => { const c = window.__nxCamera; if (c) c.targetRef.current = { focus: { x: 65, z: 40 }, distance: 95, yaw: -0.52, pitch: 0.70 }; });
  await delay(5000);
  const info = await page.evaluate(() => ({
    fps: document.body.dataset.fps,
    windowsLit: document.body.dataset.villageWindowsLit,
    windowsTotal: document.body.dataset.villageWindows,
    hash: window.location.hash
  }));
  console.log(light, info);
  await ctx.close();
}
await browser.close();
