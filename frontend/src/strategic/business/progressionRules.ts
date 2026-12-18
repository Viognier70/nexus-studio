// ORDER 384B (Anders 2026-12-11, A1) — vad som syns för spelaren beroende på var hen är
// på vägen. Grundregeln "varje val syns" (CLAUDE.md) förtydligas:
// - Det spelaren kan göra nu syns fullt ut.
// - Nästa steg syns som siluett med sitt krav.
// - Det som ligger längre fram är "?".
//
// Reglerna ligger samlade i en tabell så det är ett ställe att ändra på och ett ställe
// att testa mot. Reglerna ersätter den tidigare `day1Rules.ts` (ORDER 380D).
//
// A1-kärna:
// - Före inträdesprovet (ingen verksamhet, firstExamPassed=false): bara introt, Måltidens
//   hus och kartan över vägen. Dagens val, laget, rummet och satsningarna finns inte.
// - Med foodtruck: dagens val öppnas. Laget är spelaren + medhjälpare; värd, servitör och
//   sommelier finns först i vinbaren och bistron.
// - Med vinbar och uppåt: hela lagpanelen.
//
// Tidigare dag-1-regler (teamFireButton dold dag 1, scaleDownPanel-hysteresis) står kvar
// som en del av `progression()`.

import type { SimulationState } from '../types';
import { firstExamPassed } from '../../sim/introduction';
import { DISTRICTS, MEDAL_LEVELS } from '../../sim/balance';
import type { TruckSpotId } from '../../sim/districts';

/** ORDER 388 B §2 — är foodtruck-platsen upplåst? 'bronze' = minst en medalj
 *  av vilket slag som helst (brons eller högre). 'silver' = minst en
 *  silvermedalj. null = alltid öppen. Medal-nivåerna i balance är brons/silver/guld/platina. */
export function truckSpotUnlocked(state: SimulationState, spot: TruckSpotId): boolean {
  const req = (DISTRICTS.truckSpotRequires as Record<string, 'bronze' | 'silver' | null>)[spot];
  if (req === null || req === undefined) return true;
  const medals = state.medals ?? {};
  const held = Object.values(medals).filter((lvl) => !!lvl) as string[];
  if (held.length === 0) return false;
  if (req === 'bronze') return true;
  const silverIndex = (MEDAL_LEVELS as readonly string[]).indexOf('silver');
  return held.some((lvl) => (MEDAL_LEVELS as readonly string[]).indexOf(lvl) >= silverIndex);
}

export type Phase = 'beforeExam' | 'foodtruck' | 'vinbar+';

export interface Progression {
  /** Vilket skede av resan spelaren är i. */
  phase: Phase;
  /** Dagens val (DayActionBar morgonpanelen): synlig först med verksamhet. */
  showDayActions: boolean;
  /** Laget är synligt när spelaren har en verksamhet. */
  showTeam: boolean;
  /** Laget: Säg upp-knappen. Dolt dag 1 (inget att bedöma på). */
  teamFireButton: boolean;
  /** Investering/Utbildning: synlig med verksamhet (Grundnivå vald dag 1). */
  investmentPanel: boolean;
  /** Skala ner: dold dag 1, grå dag 2+ utan minuskväll, valbar efter minuskväll. */
  scaleDownPanel: 'hidden' | 'disabled' | 'enabled';
  /** Rummets val — högst N valbara dag 1 (A1: tre). 0 = inget tak. */
  roomChoiceLimit: number;
  /** Bankens säg-emot-sig-själv-text. ORDER 388 A §3 + 396 Del 4 — tre lägen:
   *  före provet (needMedal), efter provet (offerFoodtruck), genvägen
   *  (offerShortcut, visas bara när provet inte är avklarat men spelaren
   *  övervägt genvägen). operational = spelaren är igång.
   *  bankTopUpAvailable: 388 A §4 mellanskillnad finns att hämta. */
  bankState: 'offerFoodtruck' | 'needMedal' | 'operational' | 'offerShortcut';
  bankTopUpAvailable: boolean;
}

/** Hade spelaren någon minuskväll hittills? Läser economy.eveningResults. */
export function hadNegativeEvening(state: SimulationState): boolean {
  const results = state.economy?.eveningResults ?? [];
  return results.some((r) => r.resultSek < 0);
}

/** Dagens progression — vad som syns och vad som är låst. */
export function progression(state: SimulationState): Progression {
  const businessClass = state.economy.businessClass;
  const day = state.day.dayNumber;
  const firstDay = day <= 1;
  const negativeEvening = hadNegativeEvening(state);
  const passedExam = firstExamPassed(state);

  let phase: Phase;
  if (businessClass === null) phase = 'beforeExam';
  else if (businessClass === 'foodtruck') phase = 'foodtruck';
  else phase = 'vinbar+';

  const hasBusiness = businessClass !== null;
  const tookShortcut = state.economy?.tookShortcut ?? false;
  const topUpTaken = state.economy?.shortcutTopUpTaken ?? false;
  const held = Object.values(state.medals ?? {}).filter((v) => !!v).length;
  const bankState: Progression['bankState'] = !hasBusiness
    ? (passedExam ? 'offerFoodtruck' : 'needMedal')
    : (tookShortcut && !topUpTaken && held > 0 ? 'offerShortcut' : 'operational');
  const bankTopUpAvailable = tookShortcut && !topUpTaken && held > 0;

  return {
    phase,
    showDayActions: hasBusiness,
    showTeam: hasBusiness,
    teamFireButton: hasBusiness && !firstDay,
    investmentPanel: hasBusiness,
    scaleDownPanel: !hasBusiness ? 'hidden' : firstDay ? 'hidden' : negativeEvening ? 'enabled' : 'disabled',
    roomChoiceLimit: hasBusiness && firstDay ? 3 : 0,
    bankState,
    bankTopUpAvailable
  };
}

/** Bakåtkompatibelt alias för day1Rules.ts-konsumenter (TeamPanel, ScaleDownPanel).
 *  Returnerar den delmängd som dessa paneler behöver, med samma namn som förut. */
export function day1Visibility(state: SimulationState): {
  teamFireButton: boolean;
  investmentPanel: boolean;
  scaleDownPanel: Progression['scaleDownPanel'];
  roomChoiceLimit: number;
} {
  const p = progression(state);
  return {
    teamFireButton: p.teamFireButton,
    investmentPanel: p.investmentPanel,
    scaleDownPanel: p.scaleDownPanel,
    roomChoiceLimit: p.roomChoiceLimit
  };
}
