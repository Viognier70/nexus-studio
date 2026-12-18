// ORDER 399 Del 4 L — reproducera service-krasch i synlig Chrome genom
// att gå via spelarens flöde: Nytt spel → namn → intro → första morgonen → service.
import { setTimeout as delay } from 'node:timers/promises';
import { writeFileSync } from 'node:fs';
const URL_BASE = `http://localhost:5173`;
const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: false });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('nexus.lang', 'sv');
    localStorage.removeItem('nexus.openingSeen');
  } catch {}
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => { errors.push({ type: 'pageerror', message: e.message, stack: e.stack }); console.log('PAGEERROR:', e.message); });
page.on('console', (m) => { if (m.type() === 'error') { errors.push({ type: 'console', message: m.text() }); console.log('CONSOLE_ERROR:', m.text().slice(0, 300)); }});

await page.goto(`${URL_BASE}/#playtest=1`);
await delay(2000);
await page.screenshot({ path: 'reports/order399/repro-L-01-start.png' });

// Step 1: Nytt spel
try {
  await page.getByTestId('new-game').click({ timeout: 5000 });
  console.log('Clicked Nytt spel');
  await delay(1500);
} catch (e) { console.log('new-game click failed:', e.message); }
await page.screenshot({ path: 'reports/order399/repro-L-02-after-newgame.png' });

// Enter name
try {
  const input = await page.locator('input[type="text"]').first();
  if (await input.isVisible({ timeout: 1000 })) {
    await input.fill('Test');
    console.log('Entered name');
    await delay(500);
    const btn = await page.getByRole('button', { name: /signera|registrera|fortsätt|spara/i }).first();
    if (await btn.isVisible({ timeout: 1000 })) { await btn.click(); console.log('Submitted name'); await delay(2000); }
  }
} catch (e) { console.log('name step error:', e.message); }
await page.screenshot({ path: 'reports/order399/repro-L-03-after-name.png' });

// Click through opening screens using Space/Enter
for (let i = 0; i < 25; i++) {
  await page.keyboard.press('Space');
  await delay(500);
}
await page.screenshot({ path: 'reports/order399/repro-L-04-after-opening.png' });

// Check state
const state = await page.evaluate(() => {
  const w = window;
  if (!w.__nxSimState) return { has: false };
  const s = w.__nxSimState;
  return {
    has: true,
    businessClass: s.economy?.businessClass,
    period: s.day?.period,
    dayNumber: s.day?.dayNumber,
    cash: s.economy?.cashSek,
    truckInventory: s.day?.truckInventory ? { lots: s.day.truckInventory.lots.length } : null,
    introduction: s.introduction ? 'exists' : 'none'
  };
}).catch(e => ({ error: e.message }));
console.log('STATE:', JSON.stringify(state));

// Seed foodtruck state via DEV_SET_STATE, then interact
try {
  const info = await page.evaluate(() => {
    const w = window;
    const d = w.__nxSimDispatch;
    const s = w.__nxSimState;
    if (!d || !s) return { error: 'no dispatch/state' };
    // Grant medal + mark intro practiced, then take ladder
    const next = { ...s, introduction: { practiced: true }, medals: { stensota: 'brons' } };
    d({ type: 'DEV_SET_STATE', state: next });
    d({ type: 'LADDER_TAKE' });
    return { ok: true };
  });
  console.log('seeded:', JSON.stringify(info));
} catch (e) { console.log('seed error:', e.message); }
await delay(2000);

// Pick cuisine: click "Ta köket"
try {
  const btn = await page.getByRole('button', { name: /ta köket/i }).first();
  if (await btn.isVisible({ timeout: 2000 })) { await btn.click(); console.log('picked cuisine (Ta köket)'); await delay(1500); }
} catch (e) { console.log('cuisine click error:', e.message); }
// Enter business name
try {
  const input = await page.locator('input[type="text"]').first();
  if (await input.isVisible({ timeout: 1500 })) {
    await input.fill('Testvagnen');
    await delay(400);
    const nameBtn = await page.getByRole('button', { name: /det blir namnet|klar|spara|bekräfta|fortsätt/i }).first();
    if (await nameBtn.isVisible({ timeout: 1500 })) { await nameBtn.click(); console.log('named vagnen'); await delay(2000); }
  }
} catch (e) { console.log('business name step:', e.message); }
await page.screenshot({ path: 'reports/order399/repro-L-05-after-ladder.png' });

// Check state
const state2 = await page.evaluate(() => {
  const w = window;
  if (!w.__nxSimState) return { has: false };
  const s = w.__nxSimState;
  return { businessClass: s.economy?.businessClass, period: s.day?.period, dayNumber: s.day?.dayNumber, truckCuisine: s.economy?.foodtruckCuisine, cash: s.economy?.cashSek };
}).catch(e => ({ error: e.message }));
console.log('STATE after ladder:', JSON.stringify(state2));

// Buy stock via dispatch so we can start service
try {
  await page.evaluate(() => {
    const w = window;
    const d = w.__nxSimDispatch;
    if (d) {
      if (!w.__nxSimState?.economy?.foodtruckCuisine) {
        d({ type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
      }
      for (let i = 0; i < 3; i++) d({ type: 'BUY_TRUCK_ITEM_PACK', item: 'korv', pack: 'large' });
      for (let i = 0; i < 3; i++) d({ type: 'BUY_TRUCK_ITEM_PACK', item: 'bread', pack: 'large' });
      for (let i = 0; i < 3; i++) d({ type: 'BUY_TRUCK_ITEM_PACK', item: 'extras', pack: 'large' });
    }
  });
  console.log('Bought stock via dispatch');
} catch (e) { console.log('buy error:', e.message); }
await delay(1000);

// Now try prep-open (ForberedKvallen overlay) which dispatches START_SERVICE
await page.screenshot({ path: 'reports/order399/repro-L-06-before-prep-open.png' });
try {
  const prepOpen = page.getByTestId('prep-open');
  if (await prepOpen.isVisible({ timeout: 3000 })) {
    console.log('prep-open button visible');
    await prepOpen.click({ force: true });
    await delay(3000);
    await page.screenshot({ path: 'reports/order399/repro-L-07-after-prep-open.png' });
  } else {
    console.log('prep-open NOT visible');
  }
} catch (e) { console.log('prep-open click error:', e.message); }

// Try clicking buy buttons within prep overlay
try {
  const inkopTab = page.getByTestId('prep-tab-inkop');
  if (await inkopTab.isVisible({ timeout: 2000 })) {
    await inkopTab.click({ force: true });
    await delay(800);
    await page.screenshot({ path: 'reports/order399/repro-L-08-inkop-tab.png' });
    // Try clicking the +/- step buttons
    const stepBtn = page.locator('.nx-prep-buy-step').first();
    if (await stepBtn.isVisible({ timeout: 2000 })) {
      console.log('step button visible, clicking');
      await stepBtn.click({ force: true });
      await delay(500);
      await page.screenshot({ path: 'reports/order399/repro-L-09-after-step-click.png' });
    } else {
      console.log('step button NOT visible');
    }
  }
} catch (e) { console.log('inkop interaction error:', e.message); }

console.log('TOTAL ERRORS:', errors.length);
writeFileSync('reports/order399/repro-L-errors.json', JSON.stringify(errors, null, 2));
await browser.close();
