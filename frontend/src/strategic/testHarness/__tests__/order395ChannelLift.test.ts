// ORDER 395 Del 2 §1 (Anders 2026-12-18) — mät per kanal extra gäster per
// 100 kr, per veckodag och väder. 10 frön × 7 dagar × 4 kanaler. För varje
// kanal: kör en baseline (ingen satsning) + med 400 kr i den kanalen,
// mät skillnaden i seated+walked.

import { describe, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startInFoodtruck, tickUntil } from '../weekHarness';
import { reducer } from '../../simulation/reducer';
import { calendarFor } from '../../../sim/calendar';
import { plannedPlayerDemand } from '../../../sim/villageLive';
import { truckWeatherForecast } from '../../../sim/truckLife';
import { DISTRICTS, TRUCK_ITEM_PACKS, TRUCK_INVENTORY, CAMPAIGNS } from '../../../sim/balance';
import type { SimulationState, SimAction } from '../../types';

type Item = 'korv' | 'bread' | 'extras';
type Channel = keyof typeof CAMPAIGNS.channels;

function fillItemToTarget(item: Item, target: number, have: number): SimAction[] {
  const actions: SimAction[] = [];
  const sizes = TRUCK_ITEM_PACKS[item];
  let cur = have;
  while (cur + sizes.large <= target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'large' }); cur += sizes.large; }
  while (cur < target) { actions.push({ type: 'BUY_TRUCK_ITEM_PACK', item, pack: 'small' }); cur += sizes.small; }
  return actions;
}
function existingOf(s: SimulationState, item: Item): number {
  const lots = s.day.truckInventory?.lots ?? [];
  const sum = lots.filter((l) => l.item === item).reduce((a, l) => a + l.portions, 0);
  return item === 'extras' ? sum / TRUCK_INVENTORY.extrasPerPortion : sum;
}
function forecast(s: SimulationState): number {
  const cal = calendarFor(s.day.dayNumber);
  const history = (s.economy.eveningHistory ?? []).filter((h) => h.weekday === cal.weekday);
  const base = history.length > 0
    ? history.reduce((a, h) => a + h.demanded, 0) / history.length
    : plannedPlayerDemand(s);
  const weather = truckWeatherForecast(s.seed ?? 0, s.day.dayNumber);
  const k = DISTRICTS.list.torget.weatherK?.[weather] ?? 1;
  return base * k * 1.1;
}
function runDay(s: SimulationState, spend: { channel: Channel; amountSek: number } | null): { next: SimulationState; seated: number; walked: number; weather: string; weekday: string } {
  const f = forecast(s);
  for (const a of fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv'))) s = reducer(s, a);
  for (const a of fillItemToTarget('bread', Math.ceil(f * 0.9), existingOf(s, 'bread'))) s = reducer(s, a);
  for (const a of fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))) s = reducer(s, a);
  if (spend) s = reducer(s, { type: 'SPEND_ON_CAMPAIGN', channel: spend.channel, amountSek: spend.amountSek });
  s = reducer(s, { type: 'TICK', dt: 0.1 });
  if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
  s = reducer(s, { type: 'START_SERVICE' });
  const day = s.day.dayNumber;
  s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
  const seated = s.day.seatedTonight ?? 0;
  const walked = s.day.walkedCount ?? 0;
  const cal = calendarFor(day);
  const weather = truckWeatherForecast(s.seed ?? 0, day);
  s = reducer(s, { type: 'END_EVENING' });
  s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
  return { next: s, seated, walked, weather, weekday: cal.weekday };
}

describe('ORDER 395 Del 2 §1 — extra gäster per 100 kr per kanal', () => {
  it('skriver reports/order395/channel-lift.json', { timeout: 1800000 }, () => {
    const seeds = Array.from({ length: 10 }, (_, i) => 400 + i);
    const channels: Channel[] = ['posters', 'shortVideo', 'imageFeed', 'dagbladet'];
    const AMOUNT = 400;  // standardbelopp
    const rows: Array<{ seed: number; day: number; weekday: string; weather: string; channel: Channel | 'baseline'; demanded: number }> = [];

    for (const seed of seeds) {
      // Baseline + per kanal: separata körningar från färsk start för renhet.
      for (const run of [null, ...channels.map((c) => ({ channel: c, amountSek: AMOUNT }))]) {
        let s = startInFoodtruck(seed, 1);
        if (!s.economy.foodtruckCuisine) s = reducer(s, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });
        for (let d = 0; d < 7; d++) {
          const cal = calendarFor(s.day.dayNumber);
          if (!cal.isServiceDay) {
            s = reducer(s, { type: 'CLOSE_DAY' });
            s = reducer(s, { type: 'END_EVENING' });
            s = tickUntil(s, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
            continue;
          }
          const day = s.day.dayNumber;
          const { next, seated, walked, weather, weekday } = runDay(s, run);
          s = next;
          rows.push({ seed, day, weekday, weather, channel: run ? run.channel : 'baseline', demanded: seated + walked });
        }
      }
    }

    // Aggregera: lift per kanal (snitt demanded - baseline) per weekday/weather.
    type Key = string;
    const baselineBy: Record<Key, number[]> = {};
    const channelBy: Record<Channel, Record<Key, number[]>> = { posters: {}, shortVideo: {}, imageFeed: {}, dagbladet: {} };
    for (const r of rows) {
      const k: Key = `${r.weekday}|${r.weather}`;
      if (r.channel === 'baseline') (baselineBy[k] = baselineBy[k] ?? []).push(r.demanded);
      else (channelBy[r.channel as Channel][k] = channelBy[r.channel as Channel][k] ?? []).push(r.demanded);
    }
    const mean = (xs: number[]) => xs.length === 0 ? 0 : xs.reduce((a, x) => a + x, 0) / xs.length;
    const liftPer100: Record<Channel, Record<Key, number>> = { posters: {}, shortVideo: {}, imageFeed: {}, dagbladet: {} };
    for (const c of channels) {
      for (const k of Object.keys(channelBy[c])) {
        const base = mean(baselineBy[k] ?? []);
        const withCh = mean(channelBy[c][k] ?? []);
        liftPer100[c][k] = Math.round(100 * (withCh - base) / AMOUNT * 10) / 10;  // guests per 100 kr
      }
    }

    // Overall per channel
    const overall: Record<Channel, number> = { posters: 0, shortVideo: 0, imageFeed: 0, dagbladet: 0 };
    for (const c of channels) {
      const vals = Object.values(liftPer100[c]);
      overall[c] = vals.length > 0 ? Math.round(10 * vals.reduce((a, v) => a + v, 0) / vals.length) / 10 : 0;
    }

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order395');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'channel-lift.json'), JSON.stringify({ overall, perWeekdayWeather: liftPer100 }, null, 2));
    console.log('Overall gäster per 100 kr:', overall);
  });
});
