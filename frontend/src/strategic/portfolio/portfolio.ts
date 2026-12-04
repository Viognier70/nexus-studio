// ORDER 350F2 (Anders 2026-12-03) — portföljen, mognaden och värderingen.
//
// Portföljen visar evidens ur det som redan sparas i state (types.ts): medaljer, svar på frågor
// (kvittLog, curiousLog), kvällarna (eveningResults), och förlopp (när de är inbyggda). Inga
// omdömen, bara evidens med tal.
//
// Mognadsnivån: Novis → Praktiker → Reflekterande praktiker → Professionell → Expert, med
// gränser som läses här och kalibreras i harnessen (mentorn och läsaren ska nå minst
// "Reflekterande praktiker" på en säsong).

import type { KnowledgeAxis, SimulationState } from '../types';
import { MEDAL_LEVELS } from '../../sim/balance';

export type MaturityLevel = 'novis' | 'praktiker' | 'reflekterande' | 'professionell' | 'expert';

export interface EvidenceRow {
  axis: KnowledgeAxis;
  text: string;
  value: number;
}

/** Evidens ur spelarens state. Varje rad har en axel, en förklarande sträng och ett tal. */
export function portfolioEvidence(state: SimulationState): EvidenceRow[] {
  const out: EvidenceRow[] = [];
  const rank = (lvl: string | undefined) => (lvl ? (MEDAL_LEVELS as readonly string[]).indexOf(lvl) + 1 : 0);
  const pav = state.medals;

  // Medaljer → episteme/techne/phronesis beroende på paviljong.
  if (pav.maltidbiblioteket) out.push({ axis: 'episteme', text: `${pav.maltidbiblioteket} i Måltidsbiblioteket`, value: rank(pav.maltidbiblioteket) });
  if (pav.kalastorget) out.push({ axis: 'phronesis', text: `${pav.kalastorget} i Kalastorget`, value: rank(pav.kalastorget) });
  if (pav.stensota) out.push({ axis: 'techne', text: `${pav.stensota} i Stensöta (sommellerie)`, value: rank(pav.stensota) });
  if (pav.metodkoket) out.push({ axis: 'techne', text: `${pav.metodkoket} i Metodköket (kok)`, value: rank(pav.metodkoket) });
  if (pav.gastronomiskateatern) {
    const r = rank(pav.gastronomiskateatern);
    out.push({ axis: 'episteme', text: `${pav.gastronomiskateatern} i Gastronomiska Teatern`, value: r });
    out.push({ axis: 'techne', text: `${pav.gastronomiskateatern} i Gastronomiska Teatern`, value: r });
    out.push({ axis: 'phronesis', text: `${pav.gastronomiskateatern} i Gastronomiska Teatern`, value: r });
  }

  // Kvittlog → phronesis (varje rätt beslut i kvitt-eller-dubbelt).
  const kvittRight = (state.kvittLog ?? []).filter((e) => e.choice === 'goRight' || e.choice === 'stopRight').length;
  if (kvittRight > 0) out.push({ axis: 'phronesis', text: `Rätt beslut i kvitt eller dubbelt: ${kvittRight}`, value: kvittRight });

  // Curious-log → phronesis (rätta svar vid luckan).
  const curiousRight = (state.curiousLog ?? []).filter((e) => e.grade === 'right').length;
  if (curiousRight > 0) out.push({ axis: 'phronesis', text: `Rätt svar vid luckan: ${curiousRight}`, value: curiousRight });

  // Correctly answered questions (ORDER 350D §4) → episteme.
  const correctAnswers = Object.values(state.correctlyAnsweredIds ?? {}).reduce((s, arr) => s + (arr?.length ?? 0), 0);
  if (correctAnswers > 0) out.push({ axis: 'episteme', text: `Rätt svar på frågor: ${correctAnswers}`, value: correctAnswers });

  // ORDER 350K — Dagens vin lösta → techne (sommellerie-spår).
  const dv = state.dagensVinLog ?? [];
  const solved = dv.filter((e) => e.solved);
  if (solved.length > 0) {
    const avg = solved.reduce((s, e) => s + e.guesses, 0) / solved.length;
    out.push({ axis: 'techne', text: `Löste Dagens vin ${solved.length} ${solved.length === 1 ? 'gång' : 'gånger'} (snitt ${avg.toFixed(1)} gissningar).`, value: solved.length });
  }

  // ORDER 350L — Kunskapsstegen: evidensrad när en körning avslutats (stannat eller nått platina).
  const ks = state.kunskapsstegen;
  if (ks && ks.completed && (ks.stepReached ?? 0) > 0) {
    out.push({ axis: 'phronesis', text: `Nådde steg ${ks.stepReached} i Kunskapsstegen och valde att stanna.`, value: ks.stepReached ?? 0 });
  }

  return out;
}

/** Mognadsnivån baserat på evidens: minst 2 axlar med tal i praktiker; samma förmåga i 2
 *  verksamheter → reflekterande; goda beslut under press → professionell; omdöme där mål står
 *  emot → expert. Minimal implementation — kalibreras i följdorder. */
export function maturityLevel(state: SimulationState): MaturityLevel {
  const ev = portfolioEvidence(state);
  if (ev.length === 0) return 'novis';
  const axesWithEvidence = new Set(ev.map((e) => e.axis));
  // Praktiker: evidens i minst 2 av 3 axlar.
  if (axesWithEvidence.size < 2) return 'novis';
  // Reflekterande: evidens i minst 2 verksamheter (approx: 2 lokaler el. 2 paviljonger).
  const pav = state.medals;
  const medalCount = Object.values(pav).filter((v) => !!v).length;
  if (medalCount < 2) return 'praktiker';
  // Professionell: goda beslut under press — gäster handskades bra (happyDepartures) + raketer.
  const happy = state.metrics?.happyDeparturesTotal ?? 0;
  const cleanServices = state.metrics?.consecutiveCleanServices ?? 0;
  if (happy < 50 && cleanServices < 2) return 'reflekterande';
  // Expert: omdöme där mål står emot varandra, upprepat.
  if (happy < 150 && cleanServices < 4) return 'professionell';
  return 'expert';
}

/** Verksamhetens värde + förändring, för söndagstidningen. ORDER 350I: changeSek = kassan nu −
 *  kassan vid veckans start (economy.weekStartCashSek). */
export function portfolioValuation(state: SimulationState): { valueSek: number; equitySek: number; changeSek: number } {
  const cash = Math.round(state.cash);
  const v = state.economy?.lastSettlement;
  const weekStart = state.economy?.weekStartCashSek;
  return {
    valueSek: v?.cashAfterSek ?? cash,
    equitySek: cash,
    changeSek: typeof weekStart === 'number' ? cash - weekStart : 0
  };
}
