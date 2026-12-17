// ORDER 075 (M2) — activity model per
// documentation/architecture/M2_ACTIVITY_MODEL_REPORT_ORDER_075.md
// Replaces the abstract theme-wager retired in ORDER 050 §5 with
// named work carrying visible three-column effects.

import { calendarFor } from '../../sim/calendar';
import { AFTER_WORK, EVENING_ECONOMY, EVENTS_PLAYER, TASTING, WEEK } from '../../sim/balance';
import { afterWorkAvailable } from '../../sim/districts';
import type { SimulationState } from '../types';
import type { SustainabilityKey } from '../types';
import { strings } from '../../content/strings';

export interface CapitalDelta {
  // SEK, positive = income, negative = cost, applied at end of day.
  // ORDER 291 (provspel av 4795192): satsningarna hade en negativ följd lika
  // stor som priset, så att priset drogs två gånger (när den valdes och vid
  // dygnsskiftet). Priset dras nu en gång; följden är bara en intäkt.
  economic: number;
  social: number;      // [-0.05, +0.05], capital-scale
  ecological: number;  // [-0.05, +0.05], capital-scale
}

export interface Activity {
  id: string;
  name: string;                // engelsk reserv; spelartexten i strings.activityText
  description: string;
  costSek: number;             // upfront cost paid when the activity is picked
  effect: CapitalDelta;        // applied at end-of-day, alongside wages
  availability: 'always' | 'weekly';
}

// Initial 6-activity catalogue. Numbers are the teaching — see
// report §7. Vision Owner override anytime.
export const ACTIVITY_CATALOGUE: readonly Activity[] = [
  {
    id: 'train-service',
    name: 'Train the floor staff',
    description: 'A half-hour run-through of the pace at the pass and the rhythm at the tables.',
    costSek: 3000,
    effect: { economic: 0, social: 0.04, ecological: 0 },
    availability: 'always'
  },
  {
    id: 'runner-shift',
    name: 'Bring in a runner',
    description: 'An extra pair of hands to carry out plates and clear tables.',
    // ORDER 296b — priset i balance.ts.
    costSek: EVENING_ECONOMY.runnerCostSek,
    effect: { economic: 0, social: 0.03, ecological: 0 },
    availability: 'always'
  },
  {
    id: 'local-sourcing',
    name: 'Local ingredients tonight',
    description: 'Small farms nearby: a higher unit price, a shorter supply chain.',
    costSek: 2500,
    effect: { economic: 0, social: 0.02, ecological: 0.05 },
    availability: 'always'
  },
  {
    id: 'wine-tasting',
    name: 'Wine tasting with the team',
    description: 'The team knows the wine list, and the extra sales come on their own.',
    costSek: 2000,
    effect: { economic: 1000, social: 0.02, ecological: 0 },
    availability: 'always'
  },
  {
    id: 'guest-chef',
    name: 'Guest chef for the evening',
    description: 'A friend of the house cooks, and the pass sends out something the guests talk about.',
    costSek: 8000,
    effect: { economic: 6000, social: 0.02, ecological: 0 },
    availability: 'weekly'
  },
  // ORDER 290 — DJ som satsning i kvällens insats (balance.ts EVENING_ECONOMY).
  // ORDER 296b: den sena rundan när musiken börjar (sim/satsningar.ts), i
  // stället för fler gäster. Texten i strängtabellen.
  {
    id: 'book-dj',
    name: 'A DJ tonight',
    description: 'Music from nine o’clock, and everyone seated orders another glass. Buy wine for it. It pays on a full evening, and most when it isn’t every evening.',
    costSek: EVENING_ECONOMY.djCostSek,
    effect: { economic: 0, social: 0.01, ecological: 0 },
    availability: 'always'
  },
  // ORDER 298b — provsmakningen på torget: fler sällskap i kväll
  // (strategic/simulation/arrivals.ts pacedArrivals), priset i balance.ts TASTING.
  {
    id: TASTING.activityId,
    name: 'A tasting on the square',
    description: 'A table on the square with the wine and a bite to go with it. Those who taste come in tonight.',
    costSek: TASTING.costSek,
    effect: { economic: 0, social: 0.01, ecological: 0 },
    availability: 'always'
  },
  // ORDER 334 A — AW i källaren: byborna kommer efter jobbet (balance.ts AFTER_WORK). Bara i lokalerna i
  // AFTER_WORK.premises och på vardagarna (activityAvailable).
  {
    id: AFTER_WORK.activityId,
    name: 'After work in the cellar',
    description: 'A sign on Prästgatan and a cheaper glass from five. The villagers come after work.',
    costSek: AFTER_WORK.costSek,
    effect: { economic: 0, social: 0.01, ecological: 0 },
    availability: 'always'
  },
  {
    id: 'compost-audit',
    name: 'Review of the kitchen compost',
    description: 'Go through the bins and the flow in the prep. Small changes hold when someone keeps an eye on them.',
    costSek: 4000,
    effect: { economic: 0, social: 0.01, ecological: 0.04 },
    availability: 'weekly'
  },
  // ORDER 391C (Anders 2026-12-16) — medelstora satsningar vid foodtrucken.
  // Kostnader i balance.ts EVENTS_PLAYER; nyhetsvärdet och förväntan slår
  // på utfallet (noveltyDecay 0,7). Kunskapsformen står i panelen (D17).
  {
    id: 'theme-evening',
    name: 'Theme evening — origin of the kitchen',
    description: 'A short telling at the hatch about where the dishes come from. Culture-focused guests linger; the menu must hold up.',
    costSek: EVENTS_PLAYER.themeEveningSek,
    effect: { economic: 0, social: 0.02, ecological: 0 },
    availability: 'always'
  },
  {
    id: 'student-evening',
    name: 'Student evening',
    description: 'A sign at the hatch and a cheaper plate for students. Many students turn up; the stock is pushed hard.',
    costSek: EVENTS_PLAYER.studentEveningSek,
    effect: { economic: 0, social: 0.02, ecological: 0 },
    availability: 'always'
  },
  {
    id: 'producer-collab',
    name: 'Collaboration with a local producer',
    description: 'Rökeriet Granlunda on the board. Costlier ingredients; a story in the paper.',
    costSek: EVENTS_PLAYER.producerCollabSek,
    effect: { economic: 0, social: 0.02, ecological: 0.03 },
    availability: 'always'
  },
  {
    id: 'truck-music',
    name: 'Music at the truck',
    description: 'A troubadour or a loudspeaker. Late atmosphere; it pays only when the square is full.',
    costSek: EVENTS_PLAYER.truckMusicSek,
    effect: { economic: 0, social: 0.02, ecological: 0 },
    availability: 'always'
  }
];

// ORDER 263 — morgonens schemaplatser kommer från kalendern: två på
// vardagar, fyra på söndag (speldesign > Tiden, balance.ts DAY). Ersätter
// MAX_ACTIVITIES_PER_DAY = 3. Paviljongsbesök tar också en plats från
// etapp 2 (ORDER 264).
export function scheduleSlotsFor(dayNumber: number): number {
  return calendarFor(dayNumber).scheduleSlots;
}
// Veckospärren: en veckoaktivitet kan väljas en gång per sju dagar.
export const WEEKLY_GATE_DAYS = WEEK.daysPerWeek;

// ORDER 291 — namnet och beskrivningen på spelarens språk ur
// strängtabellen; fälten ovan är den engelska reserven.
export function activityName(a: Activity): string {
  const t = (strings.activityText as Record<string, { name: string; description: string } | undefined>)[a.id];
  return t?.name ?? a.name;
}
export function activityDescription(a: Activity): string {
  const t = (strings.activityText as Record<string, { name: string; description: string } | undefined>)[a.id];
  return t?.description ?? a.description;
}

/** ORDER 334 A — satsningar som bara går i vissa lokaler och dagar (AW i källaren); de andra alltid.
 *  ORDER 350O (Anders 2026-12-04, PROVSPEL fynd 6) — vagnen har bara satsningar som hör vid luckan:
 *  provsmakningen, lokala råvaror och kompost-genomgången. Övriga (Utbilda salen, Springare,
 *  Vinprovning, Gästkock, DJ, AW) hör hemma i krogen.  */
const TRUCK_ACTIVITIES: ReadonlySet<string> = new Set([
  'local-sourcing',
  'compost-audit',
  TASTING.activityId,
  // ORDER 391C — nya satsningar vid vagnen.
  'theme-evening',
  'student-evening',
  'producer-collab',
  'truck-music'
]);

export function activityAvailable(state: Pick<SimulationState, 'economy' | 'day'>, a: Activity): boolean {
  if (a.id === AFTER_WORK.activityId) return afterWorkAvailable(state);
  if (state.economy?.businessClass === 'foodtruck' && !TRUCK_ACTIVITIES.has(a.id)) return false;
  return true;
}

export function activityById(id: string): Activity | undefined {
  return ACTIVITY_CATALOGUE.find((a) => a.id === id);
}

/** Which sustainability capital the activity has its largest
 *  effect on. Not surfaced to the player (ORDER 050 §4 constraint —
 *  the numbers are the teaching, not a category label); used only
 *  by the evening account paragraph selector for the "you also
 *  picked X" sentence order. Kept in this module rather than a
 *  content bank so a future re-tuning of the numbers automatically
 *  updates the ordering. */
export function dominantCapital(effect: CapitalDelta): SustainabilityKey {
  const absEcon = Math.abs(effect.economic) / 5000; // rough scale for comparison
  const absSoc = Math.abs(effect.social);
  const absEcolog = Math.abs(effect.ecological);
  if (absEcolog >= absSoc && absEcolog >= absEcon) return 'ecological';
  if (absSoc >= absEcon) return 'social';
  return 'economic';
}
