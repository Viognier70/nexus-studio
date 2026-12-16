// ORDER 046 §3 — the evening's account.
//
// Called at the moment a service ends (natural close or collapse) to
// snapshot what happened, pick a branch, and produce a paragraph in
// the observer's voice. Stored in state.eveningAccount so it doesn't
// shift while the player reads it — capital drift during the evening
// pause would otherwise re-pick a different branch mid-fade.
//
// Four branches after ORDER 050 §5 (2026-08-10) retired the two
// wager-driven branches (high_wager_win, high_wager_loss). Content
// bank still ships them so a future activity-anchored wager could
// re-use the copy shape; they are unreachable until then.
//
//   collapsed  — day.serviceCollapsed. Preempts everything.
//   good       — no collapse, net revenue > cost × 1.15, rep held or grew.
//   thin       — no collapse, net revenue < cost × 0.90.
//   mediocre   — everything else. Vision Owner's specific ask
//                (2026-08-08): "kvällen bara var medioker — inte varje
//                kväll ska ha en poäng." Deliberately non-committal.
//
// The service's net revenue and cost are computed as deltas from the
// snapshots captured at OPEN_SERVICE (day.revenueAtServiceStart etc).
// If the snapshots are null (defensive), the mediocre branch fires —
// nothing else can be truthfully said.

import type {
  EveningAccount,
  EveningAccountBranch,
  EveningAccountMetrics,
  KnowledgeCredits,
  SimulationState
} from '../types';
import { pickParagraph as pickParagraphEn } from '../../content/eveningAccount.en';
import { pickParagraph as pickParagraphSv } from '../../content/eveningAccount.sv';
import { getLanguage } from '../../content/language';
// ORDER 291 — kvällens berättelse på spelarens språk.
const pickParagraph: typeof pickParagraphEn = (i) => (getLanguage() === 'sv' ? pickParagraphSv : pickParagraphEn)(i);
import { ACTIVITY_CATALOGUE, activityName } from './activities';
import { effectiveMenuRows, menuRowsBillFactor } from '../../sim/menuRows';
import { strings } from '../../content/strings';
import { totalTruckPortions } from '../../sim/truckInventory';

// "Good night" thresholds. Net revenue = (current revenue − snapshot).
// Rep "held or grew" = current reputation ≥ snapshot − 0.02 (allowing
// tiny drift so a stable evening still qualifies).
const GOOD_MARGIN_RATIO = 1.15;
const THIN_MARGIN_RATIO = 0.90;
const REPUTATION_HELD_TOLERANCE = 0.02;

// -------- branch selection --------------------------------------------

export function pickBranch(state: SimulationState): EveningAccountBranch {
  // Collapsed preempts everything.
  if (state.day.serviceCollapsed) return 'collapsed';

  const rStart = state.day.revenueAtServiceStart;
  const cStart = state.day.costAtServiceStart;
  const repStart = state.day.reputationAtServiceStart;
  if (rStart === null || cStart === null || repStart === null) return 'mediocre';

  const netRev = state.revenue - rStart;
  const netCost = state.cost - cStart;
  const repHeld = state.reputation >= repStart - REPUTATION_HELD_TOLERANCE;

  // Cost baseline: if the service was so short cost barely moved,
  // we compare against a floor to avoid inflating the ratio for a
  // trivial denominator. 30 credits ≈ 3 min at the min-team cost floor.
  const costFloor = Math.max(30, netCost);

  if (repHeld && netRev > costFloor * GOOD_MARGIN_RATIO) return 'good';
  if (netRev < costFloor * THIN_MARGIN_RATIO) return 'thin';
  return 'mediocre';
}

// -------- metrics (ORDER 228 etapp A) ---------------------------------

// Beräknar dagens spårbara tal (intäkt, kostnad, resultat, rykte-delta,
// kunskaps-delta per axel).
//
// ORDER 230 — snapshot-prioritering:
//   1. `*AtDayStart` (fastställd vid dygnsrollover eller makeInitialState;
//      speglar hela dagen inkl. lunch + idle-kost + wages)
//   2. `*AtServiceStart` (bakåtkompat med testfixturer skrivna före
//      ORDER 230; skrivs över vid varje OPEN_SERVICE i verklig sim så
//      speglar bara senaste service — fungerar för SKIP_LUNCH-tester
//      men missar lunch när båda services körs)
//   3. current state (fallback: noll-delta)
//
// pickBranch (samma fil) läser fortsatt *AtServiceStart eftersom
// branchvalet är per service, inte per dag.
export function computeMetrics(state: SimulationState): EveningAccountMetrics {
  const rStart =
    state.day.revenueAtDayStart ??
    state.day.revenueAtServiceStart ??
    state.revenue;
  const cStart =
    state.day.costAtDayStart ??
    state.day.costAtServiceStart ??
    state.cost;
  const repStart =
    state.day.reputationAtDayStart ??
    state.day.reputationAtServiceStart ??
    state.reputation;
  const kcStart: KnowledgeCredits =
    state.day.knowledgeCreditsAtDayStart ??
    state.day.knowledgeCreditsAtServiceStart ??
    state.knowledgeCredits;

  const revenue = state.revenue - rStart;
  const cost = state.cost - cStart;
  const result = revenue - cost;
  const reputationDelta = state.reputation - repStart;
  const knowledgeDelta: KnowledgeCredits = {
    episteme: state.knowledgeCredits.episteme - kcStart.episteme,
    techne: state.knowledgeCredits.techne - kcStart.techne,
    phronesis: state.knowledgeCredits.phronesis - kcStart.phronesis
  };
  return { revenue, cost, result, reputationDelta, knowledgeDelta };
}

// -------- compose ------------------------------------------------------

export function computeEveningAccount(state: SimulationState): EveningAccount {
  const branch = pickBranch(state);
  const metrics = computeMetrics(state);
  let paragraph = pickParagraph({
    branch,
    collapseAxis: state.day.collapseAxis,
    wagerCapital: null,
    // ORDER 076 (M6) — pass the last-resolved scenario's drawn
    // capital so the paragraph selector can pick a capital-
    // flavoured variant. This is the wiring that closes the
    // pickParagraph divergence baseline (0.000 → target 0.30).
    drewCapital: state.day.drawnCapital,
    // ORDER 076 (M6) — the day's last scenario choice; feeds the
    // per-choice aside sentence so parallel A/B/C runs diverge.
    lastChoice: state.day.lastScenarioChoice,
    // ORDER 284 — samma logg som K1:s lista över det som gick fel.
    failedCount: (state.incidents?.log ?? []).filter((r) => r.step !== null).length
  });
  // ORDER 047 §6 — if a morning policy change was made this day, name
  // it once at the head of the paragraph so the investment reads
  // through to the evening. The change lines are already
  // observer-voice per applyPolicyPatch's synthesis; we just join
  // them with the paragraph.
  const changes = state.day.morningPolicyChanges;
  if (changes.length > 0) {
    paragraph = changes.join(' ') + ' ' + paragraph;
  }
  // ORDER 075 (M2 DoD 3) — name today's picked activities at the head
  // of the paragraph so the morning's choices read through to the
  // evening. Localise later; English lead sentence matches the
  // observer's paragraph tone.
  if (state.day.pickedActivityIds.length > 0) {
    const names = state.day.pickedActivityIds
      .map((id) => {
        const a = ACTIVITY_CATALOGUE.find((x) => x.id === id);
        return a ? activityName(a) : null;
      })
      .filter((n): n is string => n !== null);
    if (names.length > 0) {
      const and = strings.listAnd;
      const list = names.length === 1
        ? names[0]
        : `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`;
      paragraph = strings.activityChosen(list) + ' ' + paragraph;
    }
  }
  // ORDER 350Q — raderna som stod på menyn + den samlade notaeffekten (vagnen/vinbaren).
  const menuKind: 'vagnen' | 'vinbaren' | null = state.economy.businessClass === 'foodtruck' ? 'vagnen'
    : state.economy.businessClass === 'vinbar' ? 'vinbaren' : null;
  if (menuKind) {
    const activeRows = effectiveMenuRows(state, menuKind);
    if (activeRows.length > 0) {
      const names = activeRows.map((r) => r.name);
      const and = strings.listAnd;
      const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`;
      const pct = Math.round((menuRowsBillFactor(state, menuKind) - 1) * 100);
      paragraph = strings.menuRowsChosen(list, pct) + ' ' + paragraph;
    }
  }
  // ORDER 266 — speldesign > Medgång: "Kvällsberättelsen börjar med det
  // som gick bra, och först därefter det som gick fel." Det som gick bra
  // läggs först, före morgonens val och kvällens omdöme.
  const good = wentWell(state);
  if (good.length > 0) paragraph = `${good.join(' ')} ${paragraph}`;
  // ORDER 360J §8 / 360O §4 — kvällens största orsak läggs sist som en egen rad.
  const cause = biggestCause(state);
  if (cause) paragraph = `${paragraph} ${cause}`;
  return {
    branch,
    paragraph,
    presentedAt: state.simTime,
    metrics
  };
}

// Det som gick bra i kväll, i ord (tal skrivs som ord upp till tjugo).
export function wentWell(state: SimulationState): string[] {
  const w = strings.service.wentWell;
  const out: string[] = [];
  const happy = (state.metrics.happyDeparturesTotal ?? 0) - (state.day.happyAtServiceStart ?? state.metrics.happyDeparturesTotal ?? 0);
  if (happy === 1) out.push(w.happyOne);
  else if (happy > 1) out.push(w.happy(capitalise(numberWord(happy))));
  if (!state.day.serviceCollapsed && state.metrics.giveUpsThisService === 0 && happy > 0) out.push(w.clean);
  if (state.incidents?.turnedTonight) out.push(w.turned);
  return out;
}

// ORDER 360J §6 / 360O §4 — kvällens största orsak: det som påverkade resultatet mest.
// Ordningen: varorna tog slut (vagnen stängde) > många fel svar > kollaps > service-kollaps > ryktet föll.
// ORDER 389D (Anders 2026-12-16) — för foodtrucken: namnge klockslaget när det tog
// slut och lägg till "Ett storpack till hade räckt" när det hade räckt. När det
// räckte med liten marginal (≤ 5 portioner kvar vid stängning): "Det räckte …".
export function biggestCause(state: SimulationState): string | null {
  const w = strings.service.biggestCause;
  const tc = strings.tension.closing;
  const walked = state.day.walkedCount ?? 0;
  const stockOut = state.day.stockOutEvents?.length ?? 0;
  const failedIncidents = (state.incidents?.log ?? []).filter((r) => r.step !== null).length;
  const repDelta = state.reputation - (state.day.reputationAtServiceStart ?? state.reputation);
  const isFoodtruck = state.economy.businessClass === 'foodtruck';
  const truckInv = state.day.truckInventory;
  const soldOutAt = state.day.truckSoldOutAt ?? null;
  // Foodtruckens "nästan" — ORDER 389D.
  if (isFoodtruck && soldOutAt) {
    return `${tc.outAt(soldOutAt, walked)} ${tc.onePackMore}`;
  }
  if (isFoodtruck && truckInv && truckInv.lots.length > 0) {
    // ORDER 389F k4 §1b + 390 D16 — använd totalTruckPortions (min över korv/
    // bröd/tillbehör), inte summan av alla lots som efter ingrediens-splittet
    // dubbelräknar de tre livsmedlen.
    const leftAtClose = totalTruckPortions(truckInv);
    if (leftAtClose > 0 && leftAtClose <= 5) {
      // Luckan stänger vid serviceEndHour (23.00).
      const closeHhmm = `${23}.00`;
      return tc.almost(leftAtClose, closeHhmm);
    }
  }
  // ORDER 390 beslut efter D16 §11 — två nya orsaker för foodtrucken.
  if (isFoodtruck && !soldOutAt && walked === 0) {
    // Inget svinn + ingen gick utan: inköpet stämde.
    const wastedPortions = state.lastTruckWaste?.dayNumber === state.day.dayNumber
      ? state.lastTruckWaste.wastedPortions ?? 0
      : 0;
    const korvLeft = truckInv?.lots
      .filter((l) => l.item === 'korv')
      .reduce((a, l) => a + l.portions, 0) ?? 0;
    if (wastedPortions === 0 && korvLeft === 0) return w.purchaseMatched;
    // Vädret ogynnsamt (regn) + korv över: "Regnet — N gäster och L korv över".
    const precip = state.day.weather?.precipitation;
    if ((precip === 'rain' || precip === 'snow') && korvLeft >= 5) {
      const served = state.day.seatedTonight ?? 0;
      return w.weatherLeftOver(served, Math.round(korvLeft));
    }
  }
  if (stockOut > 0 && walked > 0) return w.ranOut(walked);
  if (stockOut > 0) return w.ranOutNone;
  if (state.day.serviceCollapsed) return w.collapsed;
  if (failedIncidents >= 3) return w.manyFailed(failedIncidents);
  if (repDelta <= -0.05) return w.reputationFell;
  return null;
}

export function numberWord(n: number): string {
  const words = strings.service.numberWords;
  return n < words.length ? words[n] : strings.service.manyWord;
}

function capitalise(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
