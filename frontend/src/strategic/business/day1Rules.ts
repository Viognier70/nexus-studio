// ORDER 380D (Anders 2026-12-09, provspelet 2026-12-09) — vad som syns första morgonen.
//
// Grundregeln om synliga val gäller (CLAUDE.md "varje val syns"). Ett val ska synas när
// det har en mening för spelaren, och låsta val är gråa med en mening om varför. Första
// dagen har spelaren inte sett laget arbeta eller kassan gå minus — därför är vissa
// kontroller dolda eller låsta och öppnas när det finns underlag att bedöma dem på.
//
// Reglerna ligger samlade i en tabell (dag → vad som syns/låses), så det är ett ställe
// att ändra på och ett ställe att testa mot.

import type { SimulationState } from '../types';

export interface Day1Visibility {
  /** Laget visas alltid på morgonen. Säg upp-knappen visas inte dag 1 — spelaren har inte
   *  sett laget arbeta än, och inget att bedöma på. */
  teamFireButton: boolean;
  /** Investering/Utbildning är alltid synlig. Första morgonen tvingas Grundnivå vara vald
   *  (reducern sätter den vid new game); Erfaren och högre är valbara men förklaras med
   *  kostnaden och vinsten. */
  investmentPanel: boolean;
  /** Skala ner är dold dag 1 (inget att skala ner från), synlig grå dag 2+, valbar först
   *  när kassan gått minus en kväll. */
  scaleDownPanel: 'hidden' | 'disabled' | 'enabled';
  /** Rummets val — högst N valbara knappar dag 1. 0 = inget tak (visa alla). */
  roomChoiceLimit: number;
}

/** Hade spelaren någon minuskväll hittills? Läser economy.eveningResults. */
export function hadNegativeEvening(state: SimulationState): boolean {
  const results = state.economy?.eveningResults ?? [];
  return results.some((r) => r.resultSek < 0);
}

/** Dagens synlighet för de fyra morgonkontrollerna. Beslutet grundar sig på dayNumber
 *  (räknas från 1) och på om någon tidigare kväll gått minus. */
export function day1Visibility(state: SimulationState): Day1Visibility {
  const day = state.day.dayNumber;
  const firstDay = day <= 1;
  const negativeEvening = hadNegativeEvening(state);
  return {
    teamFireButton: !firstDay,                                   // dag 2+
    investmentPanel: true,                                       // alltid
    scaleDownPanel: firstDay ? 'hidden' : negativeEvening ? 'enabled' : 'disabled',
    roomChoiceLimit: firstDay ? 3 : 0                            // 0 = inget tak
  };
}
