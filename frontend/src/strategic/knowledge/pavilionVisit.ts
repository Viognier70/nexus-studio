// ORDER 264 (Nexus v1 etapp 2) — paviljongsbesök, prov och medaljer.
//
// Speldesign > Kunskapen:
//   - Ett besök kostar en schemaplats och är Öva eller Prov.
//   - Öva: fem frågor med förklaring efter varje svar; ger krediter.
//   - Prov: åtta av nivåns tio frågor i slumpvis ordning; sex rätt ger
//     medaljen; omprov drar på nytt; nivån under krävs.
//   - Medaljer kan aldrig förloras. Platina är taket.
//   - Teatern är låst tills spelaren har silver i två paviljonger.
// Alla tal kommer från `src/sim/balance.ts`. Varje rätt svar ger en
// kredit på frågans axel (och spår), i både Öva och Prov.
//
// Medaljer skrivs bara av `awardMedal` (och `carryKnowledge` i
// src/sim/save.ts), som tar högsta av gammal och ny. Testet
// `__tests__/medals.test.ts` hävdar att ingen annan väg skriver dem.

import { EXAM, MEDAL_LEVELS, PAVILIONS, PRACTICE, type MedalLevel } from '../../sim/balance';
import { calendarFor } from '../../sim/calendar';
import { createRng } from '../util/rng';
import type {
  KnowledgeAxis,
  MedalLevelId,
  PavilionKey,
  PavilionVisitState,
  SimulationState,
  YrkesSpar
} from '../types';
import { bankQuestionById, questionsFor, type BankQuestion } from './questionBank';
// ORDER 350J (Anders 2026-12-04) — förloppsregistret mixas in i Metodkökets och Stensötas pool.
import { forloppFor, forloppQuestionById, isForloppId } from './forloppRegistry';
// ORDER 377 (Anders 2026-12-09) — bildvalsregistret mixas in på samma sätt.
import { bildvalFor, bildvalQuestionById, isBildvalId } from './bildvalRegistry';
import type { BildvalQuestion, OrdningQuestion } from './questionFormats';
import { scoreQuestion } from './questionFormats';

// ORDER 350J/377 — paviljongens pool kan bära flerval (BankQuestion), förlopp (OrdningQuestion)
// och bildval (BildvalQuestion). Pool-ordningen och picker:n använder bara `id`, så alla tre passar.
export type VisitPoolItem = BankQuestion | OrdningQuestion | BildvalQuestion;

// Sök upp en fråga på id, oavsett vilket register den ligger i.
export function visitQuestionById(id: string): BankQuestion | OrdningQuestion | BildvalQuestion | null {
  if (isForloppId(id)) return forloppQuestionById(id);
  if (isBildvalId(id)) return bildvalQuestionById(id);
  return bankQuestionById(id);
}

export const THEATRE: PavilionKey = 'gastronomiskateatern';

// ORDER 270 — svaret när provets tid per fråga gick ut.
export const TIMED_OUT = -1;

// Placeholder för Teatern tills Vision Owner skrivit dess frågor (F6):
// "Teaterns frågor kombinerar två områden, till exempel en rätt och dess
// vin" — köket och sommellerien.
const THEATRE_PLACEHOLDER_SOURCES: readonly PavilionKey[] = ['metodkoket', 'stensota'];

export function medalRank(level: MedalLevelId | undefined): number {
  return level ? MEDAL_LEVELS.indexOf(level as MedalLevel) + 1 : 0;
}

// Nästa nivå att pröva, eller null om spelaren har platina.
export function nextExamLevel(held: MedalLevelId | undefined): MedalLevelId | null {
  const rank = medalRank(held);
  return rank < MEDAL_LEVELS.length ? MEDAL_LEVELS[rank] : null;
}

// Öva på den nivå spelaren arbetar mot; platina om den redan är tagen.
export function practiceLevel(held: MedalLevelId | undefined): MedalLevelId {
  return nextExamLevel(held) ?? MEDAL_LEVELS[MEDAL_LEVELS.length - 1];
}

export function awardMedal(
  medals: SimulationState['medals'],
  pavilion: PavilionKey,
  level: MedalLevelId
): SimulationState['medals'] {
  if (medalRank(level) <= medalRank(medals[pavilion])) return medals;
  return { ...medals, [pavilion]: level };
}

export function countPavilionsAtLeast(medals: SimulationState['medals'], level: MedalLevelId): number {
  const need = medalRank(level);
  return Object.values(medals).filter((m) => medalRank(m) >= need).length;
}

export function isPavilionUnlocked(state: SimulationState, pavilion: PavilionKey): boolean {
  if (pavilion !== THEATRE) return true;
  const others = { ...state.medals };
  delete others[THEATRE];
  return countPavilionsAtLeast(others, PAVILIONS.theatreUnlock.level) >= PAVILIONS.theatreUnlock.pavilions;
}

export function hasPlatinumReward(state: SimulationState, pavilion: PavilionKey): boolean {
  return state.medals[pavilion] === MEDAL_LEVELS[MEDAL_LEVELS.length - 1];
}

// Frågorna en paviljong har på en nivå. ORDER 350J: Metodköket och Stensöta har också förlopp
// (OrdningQuestion) i poolen; båda typerna delar fältet `id` och utnyttjas i picker:n lika.
export function visitPool(pavilion: PavilionKey, level: MedalLevelId): VisitPoolItem[] {
  if (pavilion === THEATRE) {
    return THEATRE_PLACEHOLDER_SOURCES.flatMap((p) =>
      questionsFor(p, level).map((q) => ({ ...q, id: `${q.sourceId}@${level}`, level, placeholder: true }))
    );
  }
  const bank: VisitPoolItem[] = questionsFor(pavilion, level);
  if (pavilion === 'metodkoket' || pavilion === 'stensota') {
    const forlopp = forloppFor(pavilion, level);
    const bildval = bildvalFor(pavilion, level);
    return [...bank, ...forlopp, ...bildval];
  }
  return bank;
}

export function scheduleSlotsUsed(state: SimulationState): number {
  return state.day.pickedActivityIds.length + (state.day.pavilionVisitsToday?.length ?? 0);
}

export function scheduleSlotsLeft(state: SimulationState): number {
  return calendarFor(state.day.dayNumber).scheduleSlots - scheduleSlotsUsed(state);
}

function shuffle<T>(items: readonly T[], state: SimulationState): { out: T[]; rngState: number } {
  const rng = createRng(state.rngState);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return { out, rngState: rng.state };
}

export function canVisit(state: SimulationState, pavilion: PavilionKey, mode: 'practice' | 'exam'): boolean {
  if (state.day.period !== 'morning') return false;
  if (state.pavilionVisit !== null) return false;
  // ORDER 267 (F33) — introduktionens besök tar ingen schemaplats.
  if (!state.introduction && scheduleSlotsLeft(state) <= 0) return false;
  if (!isPavilionUnlocked(state, pavilion)) return false;
  if (mode === 'exam' && nextExamLevel(state.medals[pavilion]) === null) return false;
  const level = mode === 'exam' ? nextExamLevel(state.medals[pavilion])! : practiceLevel(state.medals[pavilion]);
  // ORDER 350D §5 (Anders 2026-12-03) — ett provförsök per nivå och paviljong per dag. Om spelaren
  // redan har försökt den nivån i denna paviljong i dag (dagen räknas i dayNumber), blockera.
  if (mode === 'exam') {
    const pt = state.pavilionExamsToday;
    if (pt && pt.dayNumber === state.day.dayNumber) {
      const attempts = pt.attempts[pavilion] ?? [];
      if (attempts.includes(level)) return false;
    }
  }
  const need = mode === 'exam' ? EXAM.questionsDrawn : PRACTICE.questions;
  return visitPool(pavilion, level).length >= need;
}

// ORDER 343 D (via 350A) — provet drar osedda frågor först. Pool:en
// delas i två: frågor som inte visats i övning för paviljongen, och
// de som visats. Båda halvorna blandas med spelets delade rng och
// läggs ihop osedda-först. `reserveUsedCount` är hur många av de
// uttagna frågorna som kom ur sedda-halvan — noll när osedda räcker.
// Separerat ur startVisit så reducern (COMPLETE_EXAM) kan räkna upp
// `pavilionExamReserveUsed` på samma räkning.
function orderPoolUnseenFirst(
  pool: readonly VisitPoolItem[],
  seenSet: ReadonlySet<string>,
  state: SimulationState
): { ordered: VisitPoolItem[]; rngState: number; unseenCount: number } {
  const unseen = pool.filter((q) => !seenSet.has(q.id));
  const seen = pool.filter((q) => seenSet.has(q.id));
  const shuffledUnseen = shuffle(unseen, state);
  // En rng-ström för unseen, så förbrukas och sedan för seen. Så två
  // identiska pool-delningar drar samma frågor med samma frö.
  const shuffledSeen = shuffle(seen, { ...state, rngState: shuffledUnseen.rngState });
  return {
    ordered: [...shuffledUnseen.out, ...shuffledSeen.out],
    rngState: shuffledSeen.rngState,
    unseenCount: unseen.length
  };
}

export function startVisit(state: SimulationState, pavilion: PavilionKey, mode: 'practice' | 'exam'): SimulationState {
  if (!canVisit(state, pavilion, mode)) return state;
  const held = state.medals[pavilion];
  const level = mode === 'exam' ? nextExamLevel(held)! : practiceLevel(held);
  const count = mode === 'exam' ? EXAM.questionsDrawn : PRACTICE.questions;
  const pool = visitPool(pavilion, level);

  let ordered: VisitPoolItem[];
  let rngState: number;
  let reserveUsedThisExam = 0;
  if (mode === 'exam') {
    const seenSet = new Set(state.pavilionPracticeSeenIds?.[pavilion] ?? []);
    const res = orderPoolUnseenFirst(pool, seenSet, state);
    ordered = res.ordered;
    rngState = res.rngState;
    reserveUsedThisExam = Math.max(0, Math.min(count, pool.length) - Math.min(count, res.unseenCount));
  } else {
    const r = shuffle(pool, state);
    ordered = r.out;
    rngState = r.rngState;
  }

  const questionIds = ordered.slice(0, count).map((q) => q.id);
  const visit: PavilionVisitState = {
    pavilion,
    mode,
    level,
    questionIds,
    answers: [],
    showingExplanation: false,
    result: null
  };

  // Öva: lägg frågorna i sedda-listan direkt. Att de gick fram i UI:t
  // räcker för att betrakta dem som exponerade; svar behövs inte för
  // att reglen "osedda först" ska bita (ORDER 343 D). Dedupas.
  let nextSeen: SimulationState['pavilionPracticeSeenIds'] = state.pavilionPracticeSeenIds;
  if (mode === 'practice') {
    const prev = new Set(state.pavilionPracticeSeenIds?.[pavilion] ?? []);
    for (const id of questionIds) prev.add(id);
    nextSeen = { ...(state.pavilionPracticeSeenIds ?? {}), [pavilion]: [...prev] };
  }

  const nextReserveUsed = reserveUsedThisExam > 0
    ? { ...(state.pavilionExamReserveUsed ?? {}), [pavilion]: (state.pavilionExamReserveUsed?.[pavilion] ?? 0) + reserveUsedThisExam }
    : state.pavilionExamReserveUsed;

  // ORDER 350D §5 — markera paviljong+nivå som provad i dag. Blockerar fler försök samma dag.
  let nextExamsToday = state.pavilionExamsToday;
  if (mode === 'exam') {
    const dayNumber = state.day.dayNumber;
    const existing = state.pavilionExamsToday && state.pavilionExamsToday.dayNumber === dayNumber
      ? state.pavilionExamsToday.attempts
      : {};
    const existingForPav = existing[pavilion] ?? [];
    nextExamsToday = {
      dayNumber,
      attempts: { ...existing, [pavilion]: [...existingForPav, level] }
    };
  }

  return {
    ...state,
    rngState,
    pavilionVisit: visit,
    pavilionPracticeSeenIds: nextSeen,
    pavilionExamReserveUsed: nextReserveUsed,
    pavilionExamsToday: nextExamsToday,
    examsTaken: (state.examsTaken ?? 0) + (mode === 'exam' ? 1 : 0),
    day: state.introduction
      ? state.day
      : { ...state.day, pavilionVisitsToday: [...(state.day.pavilionVisitsToday ?? []), pavilion] }
  };
}

// Svaret på aktuell fråga. Returnerar besöket med svaret och frågan
// (för kreditering i reducern), eller null om inget svar kan tas emot.
// ORDER 350J/377 — input kan vara flervals-index, en ordning (förlopp) eller en markering (bildval).
export type VisitAnswerInput =
  | { chosenIndex: number }
  | { ordering: number[] }
  | { selected: number[] };

interface AnsweredQuestionInfo {
  id: string;
  axis: KnowledgeAxis;
  track: YrkesSpar | null;
}

export function answerVisit(
  visit: PavilionVisitState,
  input: VisitAnswerInput | number
): { visit: PavilionVisitState; question: AnsweredQuestionInfo; correct: boolean; score: number } | null {
  if (visit.showingExplanation || visit.result) return null;
  const questionId = visit.questionIds[visit.answers.length];
  if (!questionId) return null;

  // Förlopp (ordning-formatet) — poäng per rätt par; kritiskt steg fail:ar hela.
  if (isForloppId(questionId)) {
    const ord = forloppQuestionById(questionId);
    if (!ord) return null;
    const ordering = typeof input === 'number' ? null : 'ordering' in input ? input.ordering : null;
    if (!Array.isArray(ordering)) return null;
    const score = scoreQuestion(ord, { format: 'ordning', ordering });
    // "Rätt" när mer än hälften av paren ligger rätt och det kritiska steget är på plats.
    const correct = score >= 0.5;
    return {
      visit: {
        ...visit,
        answers: [...visit.answers, { questionId, chosenIndex: correct ? 1 : 0, correct, ordering, score }],
        showingExplanation: true
      },
      question: { id: ord.id, axis: ord.axis, track: ord.spar },
      correct,
      score
    };
  }

  // ORDER 377 — bildval. Delpoäng per rätt markerad bild; en markering räknas som "rätt"
  // när poängen är minst 0,5 (samma tröskel som förlopp, så kreditlogiken bakom är densamma).
  if (isBildvalId(questionId)) {
    const b = bildvalQuestionById(questionId);
    if (!b) return null;
    const selected = typeof input === 'number' ? null : 'selected' in input ? input.selected : null;
    if (!Array.isArray(selected)) return null;
    const score = scoreQuestion(b, { format: 'bildval', selected });
    const correct = score >= 0.5;
    return {
      visit: {
        ...visit,
        answers: [...visit.answers, { questionId, chosenIndex: correct ? 1 : 0, correct, selected, score }],
        showingExplanation: true
      },
      question: { id: b.id, axis: b.axis, track: b.spar },
      correct,
      score
    };
  }

  // Flerval — oförändrat.
  const question = bankQuestionById(questionId);
  if (!question) return null;
  const chosenIndex = typeof input === 'number' ? input : 'chosenIndex' in input ? input.chosenIndex : NaN;
  const timedOut = chosenIndex === TIMED_OUT && visit.mode === 'exam';
  if (!timedOut && (!Number.isInteger(chosenIndex) || chosenIndex < 0 || chosenIndex >= question.options.length)) return null;
  const correct = !timedOut && chosenIndex === question.correctIndex;
  return {
    visit: {
      ...visit,
      answers: [...visit.answers, { questionId, chosenIndex, correct }],
      showingExplanation: true
    },
    question: { id: question.id, axis: question.axis, track: question.track },
    correct,
    score: correct ? 1 : 0
  };
}

// Vidare efter förklaringen. När alla frågor är besvarade sätts
// resultatet, och ett godkänt prov ger medaljen.
export function nextVisitQuestion(state: SimulationState): SimulationState {
  const visit = state.pavilionVisit;
  if (!visit || !visit.showingExplanation) return state;
  const done = visit.answers.length >= visit.questionIds.length;
  if (!done) return { ...state, pavilionVisit: { ...visit, showingExplanation: false } };
  const correct = visit.answers.filter((a) => a.correct).length;
  const passed = visit.mode === 'exam' ? correct >= EXAM.correctToPass : null;
  const medals = passed ? awardMedal(state.medals, visit.pavilion, visit.level) : state.medals;
  return {
    ...state,
    medals,
    pavilionVisit: {
      ...visit,
      showingExplanation: false,
      result: {
        correct,
        total: visit.questionIds.length,
        passed,
        medalAwarded: passed ? visit.level : null
      }
    }
  };
}

export function closeVisit(state: SimulationState): SimulationState {
  if (!state.pavilionVisit || !state.pavilionVisit.result) return state;
  return { ...state, pavilionVisit: null };
}
