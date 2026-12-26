// ORDER 409 iter 6 (Anders 2026-12-26) — Frågeflödet G4 för en plats på
// jordgloben, enligt D21 del 3 v3.
//
// Tre ämnen per plats (G4a / G4b / G4c):
//   1. Platsen (klimat, jord, läge)
//   2. Ursprung och regler (beteckningar och klassificering)
//   3. Servering och provning (temperatur, glas, dekantering)
//
// Anders beslut 2026-12-26 (iter 6): Claude skriver frågorna, Anders
// granskar. Tills frågorna är godkända visas en "Kommer snart"-skärm
// här — ingen placeholder-fråga serveras. Datafilerna behålls som mall.

import { useMemo, useState } from 'react';
import type { GlobeQuestion } from '../../../content/practice/jordglob/types';
import { approvedQuestionsForRegion } from '../../../content/practice/jordglob/questionRegistry';

export interface JordglobQuestionsProps {
  regionId: string;
  regionNameSv: string;
  regionNameEn: string;
  lang: 'sv' | 'en';
  onFinished: (correctCount: number) => void;
  onClose: () => void;
}

const TOPIC_LABELS: Record<GlobeQuestion['topic'], { sv: string; en: string }> = {
  plats: { sv: 'Platsen', en: 'The place' },
  odling: { sv: 'Odling', en: 'Growing' },
  kallare: { sv: 'Källaren', en: 'The cellar' },
  ursprung: { sv: 'Ursprung och regler', en: 'Origin and rules' },
  historia: { sv: 'Historia', en: 'History' },
  producenter: { sv: 'Producenter', en: 'Producers' },
  mat: { sv: 'Mat', en: 'Food' },
  servering: { sv: 'Servering och provning', en: 'Service and tasting' }
};

export function JordglobQuestions({ regionId, regionNameSv, regionNameEn, lang, onFinished, onClose }: JordglobQuestionsProps) {
  const questions = useMemo<GlobeQuestion[]>(() => approvedQuestionsForRegion(regionId), [regionId]);
  const name = lang === 'sv' ? regionNameSv : regionNameEn;

  if (questions.length === 0) {
    return (
      <div className="nx-jordglob-questions" data-testid="jordglob-questions" data-empty="true">
        <header>
          <span className="nx-practice-exam-cap">{lang === 'sv' ? 'Plats' : 'Place'}</span>
          <h2 className="nx-practice-exam-title">{name}</h2>
        </header>
        <p data-testid="jordglob-questions-empty">
          {lang === 'sv'
            ? 'Frågor till den här platsen kommer snart. Claude skriver dem och Anders granskar innan de visas här.'
            : 'Questions for this place are coming soon. Claude writes them and Anders reviews before they appear here.'}
        </p>
        <button type="button" className="nx-btn nx-btn-primary" onClick={onClose} data-testid="jordglob-questions-close">
          {lang === 'sv' ? 'Tillbaka till jordgloben' : 'Back to the globe'}
        </button>
      </div>
    );
  }

  return (
    <QuestionRunner
      questions={questions}
      lang={lang}
      name={name}
      onFinished={onFinished}
    />
  );
}

interface RunnerProps {
  questions: GlobeQuestion[];
  lang: 'sv' | 'en';
  name: string;
  onFinished: (correctCount: number) => void;
}

function QuestionRunner({ questions, lang, name, onFinished }: RunnerProps) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const q = questions[idx];
  const isLast = idx === questions.length - 1;

  const submit = () => {
    if (!picked || answered) return;
    setAnswered(true);
    if (q.correctOptionIds.includes(picked)) setCorrectCount(correctCount + 1);
  };

  const next = () => {
    if (isLast) {
      onFinished(correctCount);
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
    setAnswered(false);
  };

  const isCorrect = answered && picked != null && q.correctOptionIds.includes(picked);

  return (
    <div className="nx-jordglob-questions" data-testid="jordglob-questions" data-q={idx + 1}>
      <header>
        <span className="nx-practice-exam-cap">
          {lang === 'sv' ? 'Fråga' : 'Question'} {idx + 1} {lang === 'sv' ? 'av' : 'of'} {questions.length} · {lang === 'sv' ? TOPIC_LABELS[q.topic].sv : TOPIC_LABELS[q.topic].en}
        </span>
        <h2 className="nx-practice-exam-title">{name}</h2>
      </header>
      <p className="nx-jordglob-prompt">{lang === 'sv' ? q.prompt.sv : q.prompt.en}</p>
      <div className="nx-jordglob-options">
        {q.options.map((o, i) => {
          const isPicked = picked === o.id;
          const isRight = answered && q.correctOptionIds.includes(o.id);
          const isWrong = answered && isPicked && !q.correctOptionIds.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              className="nx-btn nx-btn-ghost"
              onClick={() => !answered && setPicked(o.id)}
              disabled={answered}
              data-testid={`jordglob-q-opt-${o.id}`}
              data-state={isRight ? 'right' : isWrong ? 'wrong' : isPicked ? 'picked' : ''}
            >
              <span className="nx-jordglob-opt-letter">{'ABCD'[i]}</span>
              {lang === 'sv' ? o.label.sv : o.label.en}
            </button>
          );
        })}
      </div>
      {answered && (
        <p className="nx-jordglob-why" data-correct={String(isCorrect)}>
          <b>{isCorrect ? (lang === 'sv' ? 'Rätt.' : 'Right.') : (lang === 'sv' ? 'Fel.' : 'Wrong.')}</b>{' '}
          {lang === 'sv' ? q.explanation.sv : q.explanation.en}
        </p>
      )}
      <div className="nx-jordglob-actions">
        {!answered ? (
          <button
            type="button"
            className="nx-btn nx-btn-primary"
            onClick={submit}
            disabled={!picked}
            data-testid="jordglob-q-submit"
          >
            {lang === 'sv' ? 'Svara' : 'Answer'}
          </button>
        ) : (
          <button
            type="button"
            className="nx-btn nx-btn-primary"
            onClick={next}
            data-testid="jordglob-q-next"
          >
            {isLast
              ? (lang === 'sv' ? 'Platsen fylls i på vinkartan' : 'Fill in the wine map')
              : (lang === 'sv' ? 'Nästa fråga' : 'Next question')}
          </button>
        )}
      </div>
    </div>
  );
}
