// ORDER 409 Del 3 (Anders 2026-12-26) — routern för en övningsrunda och
// för provet. Tar en lista uppgifter, visar en i taget, räknar antal rätt,
// dispatchar PRACTICE_RECORD_ROUND eller EXAM_RECORD_RESULT när slutet
// nås. Visar PracticeRoundResult (för runda) eller en egen provresultat-
// skärm (för prov).

import { useState } from 'react';
import { ParaIhopForm } from './forms/ParaIhopForm';
import { SorteraForm } from './forms/SorteraForm';
import { OrdningForm } from './forms/OrdningForm';
import { LaggPaPlatsForm } from './forms/LaggPaPlatsForm';
import { BlindaGlasetForm } from './forms/BlindaGlasetForm';
import { RaknaForm } from './forms/RaknaForm';
import { VadArFelForm } from './forms/VadArFelForm';
import { RusningenForm } from './forms/RusningenForm';
import { DilemmaForm } from './forms/DilemmaForm';
import { FlervalForm } from './forms/FlervalForm';
import { KartanForm } from './forms/KartanForm';
import type { AnyTask, FormResult } from './forms/types';
import type { Subcategory } from '../../content/practice/types';
import { PracticeRoundResult } from './PracticeRoundResult';
import {
  EXAM_PASS_THRESHOLD,
  EXAM_SIZE,
  PRACTICE_ROUND_SIZE,
  SUBCATEGORIES_BY_ID
} from '../../content/practice/types';

export interface PracticeRunnerProps {
  kind: 'round' | 'exam';
  subcategory?: Subcategory; // runda
  pavilionId?: string;       // prov
  level?: 'brons' | 'silver' | 'guld';
  tasks: AnyTask[];
  lang: 'sv' | 'en';
  /** Spara rundans resultat i SimulationState. */
  onRoundDone: (correct: number) => void;
  /** Spara provets resultat (med lista av fel-underkategorier). */
  onExamDone?: (correct: number, wrongSubcategoryIds: string[]) => void;
  onDone: () => void;
}

export function PracticeRunner({
  kind,
  subcategory,
  pavilionId,
  level,
  tasks,
  lang,
  onRoundDone,
  onExamDone,
  onDone
}: PracticeRunnerProps) {
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Array<{ task: AnyTask; result: FormResult }>>([]);
  const [done, setDone] = useState(false);

  const size = kind === 'exam' ? EXAM_SIZE : PRACTICE_ROUND_SIZE;
  const list = tasks.slice(0, size);

  function onFormSubmit(r: FormResult) {
    const t = list[idx];
    const next = [...results, { task: t, result: r }];
    setResults(next);
    if (next.length >= list.length || idx + 1 >= list.length) {
      setDone(true);
      const correctCount = next.reduce((a, x) => a + (x.result.correct >= 0.5 ? 1 : 0), 0);
      if (kind === 'exam' && onExamDone) {
        const wrong = next.filter((x) => x.result.correct < 0.5).map((x) => x.task.subcategoryId);
        onExamDone(correctCount, Array.from(new Set(wrong)));
      } else {
        onRoundDone(correctCount);
      }
    } else {
      setIdx(idx + 1);
    }
  }

  if (done) {
    const correctCount = results.reduce((a, x) => a + (x.result.correct >= 0.5 ? 1 : 0), 0);
    if (kind === 'round' && subcategory) {
      return <PracticeRoundResult subcategory={subcategory} correct={correctCount} lang={lang} onAgain={onDone} onDone={onDone} />;
    }
    // Enkel prov-resultat-skärm
    const passed = correctCount >= EXAM_PASS_THRESHOLD;
    return (
      <div className="nx nx-screen nx-safe-area" role="dialog" aria-modal="true" data-testid="exam-result" data-passed={String(passed)}>
        <h1 className="nx-heading">
          {passed
            ? (lang === 'sv' ? 'Godkänt prov' : 'Passed')
            : (lang === 'sv' ? 'Provet är låst' : 'Test locked')}
        </h1>
        <p data-testid="exam-result-score">
          {lang === 'sv' ? `${correctCount} av ${list.length}` : `${correctCount} of ${list.length}`}
          {level && ` · ${level}`}
          {pavilionId && ` · ${pavilionId}`}
        </p>
        {!passed && (
          <>
            <p className="nx-small">
              {lang === 'sv'
                ? 'Öva en runda i varje underkategori där du svarade fel (minst 4 av 5) så låses provet upp.'
                : 'Practise a round in every subcategory you got wrong (at least 4 of 5) to unlock the test.'}
            </p>
            <ul data-testid="exam-result-wrong">
              {Array.from(new Set(results.filter((x) => x.result.correct < 0.5).map((x) => x.task.subcategoryId))).map((subId) => (
                <li key={subId}>{SUBCATEGORIES_BY_ID[subId]?.[lang === 'sv' ? 'nameSv' : 'nameEn'] ?? subId}</li>
              ))}
            </ul>
          </>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <button type="button" className="nx-btn nx-btn-primary" onClick={onDone} data-testid="exam-result-done">
            {lang === 'sv' ? 'Stäng' : 'Close'}
          </button>
        </div>
      </div>
    );
  }

  const t = list[idx];
  if (!t) {
    return (
      <div className="nx nx-screen nx-safe-area" role="dialog" data-testid="practice-no-tasks">
        <p>{lang === 'sv' ? 'Inga uppgifter finns än för denna underkategori.' : 'No tasks yet for this subcategory.'}</p>
        <button type="button" className="nx-btn nx-btn-primary" onClick={onDone}>{lang === 'sv' ? 'Stäng' : 'Close'}</button>
      </div>
    );
  }
  switch (t.form) {
    case 'F1': return <ParaIhopForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'F2': return <SorteraForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'F3': return <OrdningForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'F4': return <KartanForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'F5': return <LaggPaPlatsForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'F6': return <BlindaGlasetForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'F7': return <RaknaForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'F8': return <VadArFelForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'F9': return <RusningenForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'F10': return <DilemmaForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    case 'FV': return <FlervalForm task={t} lang={lang} onSubmit={onFormSubmit} />;
    default: return null;
  }
}
