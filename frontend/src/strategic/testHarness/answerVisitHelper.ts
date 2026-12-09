// ORDER 377 (Anders 2026-12-09) — delad testhjälp för att svara på en paviljongsfråga oavsett
// format. Innan ORDER 377 duplicerades den här logiken i åtta test-filer (introduction, order313,
// order317, order360a, order360e, order265, order268, order271) och var och en antog bara flerval
// + förlopp. När bildval lades till misslyckades alla.

import type { SimAction, SimulationState } from '../types';
import { bankQuestionById } from '../knowledge/questionBank';
import { forloppQuestionById, isForloppId } from '../knowledge/forloppRegistry';
import { bildvalQuestionById, isBildvalId } from '../knowledge/bildvalRegistry';

/** En action som svarar rätt (när `right` är sant) eller fel på den aktuella frågan i besöket.
 *  Formatet läses ur registren så helper:n fungerar för alla tre format. */
export function answerCurrentVisit(state: SimulationState, right: boolean): SimAction {
  const v = state.pavilionVisit;
  if (!v) throw new Error('answerCurrentVisit: inget pågående besök');
  const id = v.questionIds[v.answers.length];
  if (!id) throw new Error('answerCurrentVisit: inga fler frågor');

  if (isForloppId(id)) {
    const ord = forloppQuestionById(id)!;
    const ordering = right
      ? [...Array(ord.steps.length).keys()]
      : [...Array(ord.steps.length).keys()].reverse();
    return { type: 'ANSWER_VISIT_ORDNING', ordering };
  }

  if (isBildvalId(id)) {
    const b = bildvalQuestionById(id)!;
    const selected = b.items
      .map((item, i) => (item.correct === right ? i : -1))
      .filter((i) => i >= 0);
    return { type: 'ANSWER_VISIT_BILDVAL', selected };
  }

  const q = bankQuestionById(id)!;
  const chosenIndex = right ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
  return { type: 'ANSWER_VISIT', chosenIndex };
}
