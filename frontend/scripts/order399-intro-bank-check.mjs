// ORDER 399 Del 4 §1 — hur visas (eller inte) Bankens besked i introt?
// Hoppa direkt in i intro-state via DEV_SET_STATE och inspektera MorningBankBesked.
import { setTimeout as delay } from 'node:timers/promises';
const URL_BASE = `http://localhost:5173`;
const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  try { localStorage.clear(); localStorage.setItem('nexus.lang', 'sv'); } catch {}
});
const page = await ctx.newPage();
async function shot(name) { try { await page.screenshot({ path: `reports/order399/${name}.png`, timeout: 4000 }); } catch {} }
page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));

// Go through full flow: Nytt spel → namn → opening skip → intro morning
await page.goto(`${URL_BASE}/#playtest=1`);
await delay(4000);

const clickedNew = await page.evaluate(() => {
  const btn = document.querySelector('[data-testid="new-game"]');
  if (btn) { btn.scrollIntoView(); btn.click(); return true; }
  return false;
});
console.log('clicked new-game:', clickedNew);
await delay(1500);

// Fill name + sign (via JS, bypass visibility)
await page.evaluate(() => {
  const input = document.querySelector('[data-testid="register-name"]');
  if (input) {
    input.focus();
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, 'T');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
});
await delay(500);
const signed = await page.evaluate(() => {
  const btn = document.querySelector('[data-testid="register-sign"]');
  if (btn && !btn.disabled) { btn.click(); return true; }
  return false;
});
console.log('signed:', signed);
await delay(3000);

// Skip opening
for (let i = 0; i < 20; i++) {
  const skipped = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')];
    const skip = btns.find(b => /hoppa över/i.test(b.textContent));
    if (skip) { skip.click(); return true; }
    return false;
  });
  if (skipped) { console.log('skipped opening'); break; }
  await page.keyboard.press('Escape');
  await delay(300);
}
await delay(3000);

// Dismiss "Spelets regler" if present
await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button')];
  const borja = btns.find(b => /börja/i.test(b.textContent));
  if (borja) borja.click();
});
await delay(1500);
await shot('intro-after-rules-dismiss');

// Scroll to see MorningBankBesked
await page.evaluate(() => {
  const el = document.querySelector('[data-testid="bank-besked-panel"]');
  if (el) el.scrollIntoView();
});
await delay(500);
await shot('intro-bank-besked-scrolled');

// Inspect state
const state = await page.evaluate(() => {
  const s = window.__nxSimState;
  return s ? {
    period: s.day?.period,
    day: s.day?.dayNumber,
    businessClass: s.economy?.businessClass,
    introduction: s.introduction,
    medals: s.medals,
    hasBankBeskedPanel: !!document.querySelector('.nx-bank-besked-panel') || !!document.body.innerText.includes('Bankens besked') || !!document.body.innerText.includes('Hyttebanken'),
  } : { none: true };
});
console.log('INTRO STATE:', JSON.stringify(state, null, 2));
await shot('intro-after-opening-skip');

// Get MorningBankBesked info: what does progression return?
const progInfo = await page.evaluate(() => {
  // Look at DOM for BankBeskedPanel-related testids
  const bankEls = [...document.querySelectorAll('[data-testid]')].filter(el => /bank/i.test(el.getAttribute('data-testid') ?? ''));
  return bankEls.map(el => ({
    testid: el.getAttribute('data-testid'),
    visible: !!el.getClientRects().length,
    text: el.textContent?.slice(0, 100)
  }));
});
console.log('Bank DOM elements:', JSON.stringify(progInfo, null, 2));

// Also log introStep/mentorPanel info
const mentor = await page.evaluate(() => {
  const mp = document.querySelector('[data-testid*="mentor"]');
  return mp ? { testid: mp.getAttribute('data-testid'), text: mp.textContent?.slice(0, 200) } : null;
});
console.log('Mentor panel:', JSON.stringify(mentor));

await browser.close();
