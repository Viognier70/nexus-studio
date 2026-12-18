// ORDER 350F2 (Anders 2026-12-03) — portföljen, mognaden och värderingen.
//
// Portföljen visar evidens ur det som redan sparas i state (types.ts): medaljer, svar på frågor
// (kvittLog, curiousLog), kvällarna (eveningResults), och förlopp (när de är inbyggda). Inga
// omdömen, bara evidens med tal.
//
// Mognadsnivån: Novis → Praktiker → Reflekterande praktiker → Professionell → Expert, med
// gränser som läses här och kalibreras i harnessen (mentorn och läsaren ska nå minst
// "Reflekterande praktiker" på en säsong).

import type { KnowledgeAxis, PavilionKey, SimulationState } from '../types';
import { MEDAL_LEVELS } from '../../sim/balance';
import { strings } from '../../content/strings';
import { allForlopp, forloppQuestionById, isForloppId } from '../knowledge/forloppRegistry';
import { ALL_PAVILION_IDS } from '../knowledge/pavilions';

export type MaturityLevel = 'novis' | 'praktiker' | 'reflekterande' | 'professionell' | 'expert';

export interface EvidenceRow {
  axis: KnowledgeAxis;
  text: string;
  value: number;
}

/** Evidens ur spelarens state. Varje rad har en axel, en förklarande sträng och ett tal. */
export function portfolioEvidence(state: SimulationState): EvidenceRow[] {
  const out: EvidenceRow[] = [];
  const e = strings.portfolio.evidence;
  const rank = (lvl: string | undefined) => (lvl ? (MEDAL_LEVELS as readonly string[]).indexOf(lvl) + 1 : 0);
  const pav = state.medals;

  // Medaljer → episteme/techne/phronesis beroende på paviljong.
  if (pav.maltidbiblioteket) out.push({ axis: 'episteme', text: e.medalMaltid(pav.maltidbiblioteket), value: rank(pav.maltidbiblioteket) });
  if (pav.kalastorget) out.push({ axis: 'phronesis', text: e.medalKalas(pav.kalastorget), value: rank(pav.kalastorget) });
  if (pav.stensota) out.push({ axis: 'techne', text: e.medalStensota(pav.stensota), value: rank(pav.stensota) });
  if (pav.metodkoket) out.push({ axis: 'techne', text: e.medalMetod(pav.metodkoket), value: rank(pav.metodkoket) });
  if (pav.gastronomiskateatern) {
    const r = rank(pav.gastronomiskateatern);
    out.push({ axis: 'episteme', text: e.medalTeater(pav.gastronomiskateatern), value: r });
    out.push({ axis: 'techne', text: e.medalTeater(pav.gastronomiskateatern), value: r });
    out.push({ axis: 'phronesis', text: e.medalTeater(pav.gastronomiskateatern), value: r });
  }

  // Kvittlog → phronesis (varje rätt beslut i kvitt-eller-dubbelt).
  const kvittRight = (state.kvittLog ?? []).filter((x) => x.choice === 'goRight' || x.choice === 'stopRight').length;
  if (kvittRight > 0) out.push({ axis: 'phronesis', text: e.kvittRight(kvittRight), value: kvittRight });

  // Curious-log → phronesis (rätta svar vid luckan).
  const curiousRight = (state.curiousLog ?? []).filter((x) => x.grade === 'right').length;
  if (curiousRight > 0) out.push({ axis: 'phronesis', text: e.curiousRight(curiousRight), value: curiousRight });

  // ORDER 388 C — Campus-kvarteret: evidens från kvällar med ≥ 70 % nöjda.
  const campusLog = state.economy?.campusEvidenceLog ?? [];
  if (campusLog.length > 0) {
    out.push({ axis: 'episteme', text: `Visade kunskap inför kunniga gäster på Campus (${campusLog.length} kvällar)`, value: campusLog.length });
  }

  // ORDER 389C — spelarens drag mitt i kvällen när kön var längre än lagret.
  // Portfolio räknar bara dragen som fick ett gott utfall (scoreTensionMoves).
  const tLog = state.tensionMovesLog ?? [];
  const rushBuyGood = tLog.filter((x) => x.move === 'rushBuy' && x.outcome === 'good').length;
  if (rushBuyGood > 0) out.push({ axis: 'techne', text: e.tensionRushBuy(rushBuyGood), value: rushBuyGood });
  const tellQueueGood = tLog.filter((x) => x.move === 'tellQueue' && x.outcome === 'good').length;
  if (tellQueueGood > 0) out.push({ axis: 'phronesis', text: e.tensionTellQueue(tellQueueGood), value: tellQueueGood });
  const halfPortionGood = tLog.filter((x) => x.move === 'halfPortion' && x.outcome === 'good').length;
  if (halfPortionGood > 0) out.push({ axis: 'phronesis', text: e.tensionHalfPortion(halfPortionGood), value: halfPortionGood });

  // Correctly answered questions (ORDER 350D §4) → episteme.
  const correctAnswers = Object.values(state.correctlyAnsweredIds ?? {}).reduce((s, arr) => s + (arr?.length ?? 0), 0);
  if (correctAnswers > 0) out.push({ axis: 'episteme', text: e.correctAnswers(correctAnswers), value: correctAnswers });

  // ORDER 350K — Dagens vin lösta → techne (sommellerie-spår).
  const dv = state.dagensVinLog ?? [];
  const solved = dv.filter((x) => x.solved);
  if (solved.length > 0) {
    const avg = solved.reduce((s, x) => s + x.guesses, 0) / solved.length;
    out.push({ axis: 'techne', text: e.dagensVin(solved.length, avg.toFixed(1)), value: solved.length });
  }

  // ORDER 350L — Kunskapsstegen: evidensrad när en körning avslutats (stannat eller nått platina).
  const ks = state.kunskapsstegen;
  if (ks && ks.completed && (ks.stepReached ?? 0) > 0) {
    out.push({ axis: 'phronesis', text: e.kunskapsstegen(ks.stepReached ?? 0), value: ks.stepReached ?? 0 });
  }

  // ORDER 377 §2 — klarad inspektion i Metodköket: techne-rad per klarad runda, och en
  // phronesis-rad när samtliga lockbeten lämnats orörda (LEVERANSNOT: "Om alla lockbeten
  // lämnades tillkommer en rad i phronesis.").
  const insp = state.inspektionLog ?? [];
  const passedInsp = insp.filter((r) => r.passed);
  if (passedInsp.length > 0) {
    const best = passedInsp.reduce((a, b) => (a.hits > b.hits ? a : (a.hits === b.hits && a.seconds < b.seconds ? a : b)));
    out.push({
      axis: 'techne',
      text: e.inspektion(best.hits, best.total, Math.round(best.seconds)),
      value: best.hits
    });
    if (passedInsp.some((r) => r.lures === 0)) {
      out.push({ axis: 'phronesis', text: e.inspektionAllLuresLeft, value: 1 });
    }
  }

  // ORDER 370C §3 — förloppen per paviljong: "Klarade N av M förlopp i X". Ger en rad
  // när spelaren har klarat minst ett förlopp i paviljongen. Axeln följer förloppet
  // (techne för kök/sommellerie, episteme/phronesis för övriga). Räknar antal unika
  // klarade förlopp-id i correctlyAnsweredIds[pavilion].
  const allF = allForlopp();
  for (const p of ALL_PAVILION_IDS as readonly PavilionKey[]) {
    const total = allF.filter((q) => q.pavilion === p).length;
    if (total === 0) continue;
    const correctIds = (state.correctlyAnsweredIds?.[p] ?? []).filter((id) => isForloppId(id));
    const passed = correctIds.length;
    if (passed === 0) continue;
    // Välj dominerande axel ur de klarade förloppen (fallback techne).
    const axes = correctIds.map((id) => forloppQuestionById(id)?.axis).filter((a): a is KnowledgeAxis => !!a);
    const axisCount: Record<string, number> = {};
    for (const a of axes) axisCount[a] = (axisCount[a] ?? 0) + 1;
    const axis = (Object.entries(axisCount).sort((a, b) => b[1] - a[1])[0]?.[0] as KnowledgeAxis) ?? 'techne';
    const pavilionName = strings.knowledge.pavilions[p];
    out.push({ axis, text: e.forlopp(passed, total, pavilionName), value: passed });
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
