// ORDER 396 Del 2 (Anders 2026-12-18) — parad mätning per kanal.
// För varje frö 200-219 × dag 1-7: kör SAMMA kväll från SAMMA tillstånd
// två gånger — utan kampanj och med 400 kr i en kanal. Rapportera skillnaden
// i guestsWanted, seated, walked, switchedFromPlayer och resultSek.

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
function kunnigForecast(s: SimulationState): number {
  const cal = calendarFor(s.day.dayNumber);
  const history = (s.economy.eveningHistory ?? []).filter((h) => h.weekday === cal.weekday);
  const base = history.length > 0
    ? history.reduce((a, h) => a + h.demanded, 0) / history.length
    : plannedPlayerDemand(s);
  const weather = truckWeatherForecast(s.seed ?? 0, s.day.dayNumber);
  const k = DISTRICTS.list.torget.weatherK?.[weather] ?? 1;
  return base * k * 1.1;
}

function runEvening(state: SimulationState, campaign: { channel: Channel; amountSek: number } | null): { seated: number; walked: number; switchedFromPlayer: number; resultSek: number; guestsWanted: number } {
  let s = state;
  const day = s.day.dayNumber;
  const f = kunnigForecast(s);
  for (const a of fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv'))) s = reducer(s, a);
  for (const a of fillItemToTarget('bread', Math.ceil(f * 1.0), existingOf(s, 'bread'))) s = reducer(s, a);
  for (const a of fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))) s = reducer(s, a);
  if (campaign) s = reducer(s, { type: 'SPEND_ON_CAMPAIGN', channel: campaign.channel, amountSek: campaign.amountSek });
  s = reducer(s, { type: 'TICK', dt: 0.1 });
  if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
  s = reducer(s, { type: 'START_SERVICE' });
  s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
  const seated = s.day.seatedTonight ?? 0;
  const walked = s.day.walkedCount ?? 0;
  const switchedFromPlayer = s.day.switchedFromPlayer ?? 0;
  const er = (s.economy.eveningResults ?? []).find((e) => e.dayNumber === day);
  return { seated, walked, switchedFromPlayer, resultSek: er?.resultSek ?? 0, guestsWanted: seated + walked };
}

describe('ORDER 396 Del 2 — parad kampanj-mätning', () => {
  it('skriver reports/order396/paired-campaign.json (20 frön × 7 dagar × 4 kanaler)', { timeout: 1800000 }, () => {
    const seeds = Array.from({ length: 20 }, (_, i) => 200 + i);
    const channels: Channel[] = ['posters', 'shortVideo', 'imageFeed', 'dagbladet'];
    const AMOUNT = 400;
    type Diff = { dWanted: number; dSeated: number; dWalked: number; dSwitched: number; dResult: number };
    const diffsByChannel: Record<Channel, Diff[]> = { posters: [], shortVideo: [], imageFeed: [], dagbladet: [] };

    for (const seed of seeds) {
      // Spela fram till dag 2 (bygg upp eveningHistory etc.) — sedan paired för dag 1-7.
      let base = startInFoodtruck(seed, 1);
      if (!base.economy.foodtruckCuisine) base = reducer(base, { type: 'SET_TRUCK_CUISINE', cuisineId: 'svensk-grill' });

      for (let d = 0; d < 7; d++) {
        const cal = calendarFor(base.day.dayNumber);
        if (!cal.isServiceDay) {
          base = reducer(base, { type: 'CLOSE_DAY' });
          base = reducer(base, { type: 'END_EVENING' });
          base = tickUntil(base, (x) => x.day.dayNumber > cal.dayNumber && x.day.period === 'morning');
          continue;
        }
        // För varje kanal: kör baseline + med-kampanj från SAMMA base.
        const day = base.day.dayNumber;
        const baseline = runEvening(base, null);
        for (const channel of channels) {
          const withCamp = runEvening(base, { channel, amountSek: AMOUNT });
          diffsByChannel[channel].push({
            dWanted: withCamp.guestsWanted - baseline.guestsWanted,
            dSeated: withCamp.seated - baseline.seated,
            dWalked: withCamp.walked - baseline.walked,
            dSwitched: withCamp.switchedFromPlayer - baseline.switchedFromPlayer,
            dResult: withCamp.resultSek - baseline.resultSek
          });
        }
        // Rolla fram base en gång (använd baseline-grenen för state).
        let s = base;
        const f = kunnigForecast(s);
        for (const a of fillItemToTarget('korv', Math.ceil(f * 1.15), existingOf(s, 'korv'))) s = reducer(s, a);
        for (const a of fillItemToTarget('bread', Math.ceil(f * 1.0), existingOf(s, 'bread'))) s = reducer(s, a);
        for (const a of fillItemToTarget('extras', Math.ceil(f * 1.1), existingOf(s, 'extras'))) s = reducer(s, a);
        s = reducer(s, { type: 'TICK', dt: 0.1 });
        if (s.day.shortDateOffer) s = reducer(s, { type: 'DECLINE_SHORT_DATE' });
        s = reducer(s, { type: 'START_SERVICE' });
        s = tickUntil(s, (x) => x.day.period === 'evening' || x.day.period === 'morning');
        s = reducer(s, { type: 'END_EVENING' });
        s = tickUntil(s, (x) => x.day.dayNumber > day && x.day.period === 'morning');
        base = s;
      }
    }

    const mean = (xs: number[]) => xs.length === 0 ? 0 : Math.round(10 * xs.reduce((a, x) => a + x, 0) / xs.length) / 10;
    const summary = {
      amountPerCampaignSek: AMOUNT,
      seeds: seeds.length,
      perChannel: Object.fromEntries(
        channels.map((c) => [
          c,
          {
            n: diffsByChannel[c].length,
            meanWantedExtra: mean(diffsByChannel[c].map((d) => d.dWanted)),
            meanSeatedExtra: mean(diffsByChannel[c].map((d) => d.dSeated)),
            meanWalkedExtra: mean(diffsByChannel[c].map((d) => d.dWalked)),
            meanSwitchedExtra: mean(diffsByChannel[c].map((d) => d.dSwitched)),
            meanResultExtra: Math.round(diffsByChannel[c].reduce((a, d) => a + d.dResult, 0) / diffsByChannel[c].length),
            meanGuestsPer100Kr: Math.round(10 * mean(diffsByChannel[c].map((d) => d.dSeated)) / (AMOUNT / 100)) / 10
          }
        ])
      )
    };

    const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../reports/order396');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'paired-campaign.json'), JSON.stringify(summary, null, 2));
    console.log(JSON.stringify(summary.perChannel, null, 2));
  });
});
