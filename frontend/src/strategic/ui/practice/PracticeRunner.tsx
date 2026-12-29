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
  // ORDER 414 Del 3 (Anders 2026-12-28) — wrappa formen i nx-screen så att den
  // ligger över PracticeRoom (z-index 60). Tidigare renderades formen utan
  // skärmskikt och försvann visuellt bakom övningsrummet.
  const headerTitle = subcategory
    ? (lang === 'sv' ? subcategory.nameSv : subcategory.nameEn)
    : pavilionId
    ? (lang === 'sv' ? `Prov · ${pavilionId}` : `Test · ${pavilionId}`)
    : '';
  const progress = `${idx + 1} / ${list.length}`;
  let formEl: JSX.Element | null = null;
  // ORDER 414 Del 3 (Anders 2026-12-28) — key={t.id} tvingar React att
  // re-mounta formen när frågan byts, så useState (picked, answered, …)
  // nollställs mellan frågor av samma form.
  switch (t.form) {
    case 'F1': formEl = <ParaIhopForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'F2': formEl = <SorteraForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'F3': formEl = <OrdningForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'F4': formEl = <KartanForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'F5': formEl = <LaggPaPlatsForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'F6': formEl = <BlindaGlasetForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'F7': formEl = <RaknaForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'F8': formEl = <VadArFelForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'F9': formEl = <RusningenForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'F10': formEl = <DilemmaForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    case 'FV': formEl = <FlervalForm key={t.id} task={t} lang={lang} onSubmit={onFormSubmit} />; break;
    default: formEl = null;
  }
  return (
    <div className="nx nx-screen nx-safe-area" role="dialog" aria-modal="true" data-testid="practice-runner" data-kind={kind}>
      <div className="nx-practice-kick" style={{ marginBottom: 8 }}>
        {kind === 'exam'
          ? (lang === 'sv' ? `Prov · fråga ${progress}` : `Test · question ${progress}`)
          : (lang === 'sv' ? `Övning · fråga ${progress}` : `Practice · question ${progress}`)}
      </div>
      {headerTitle && <h1 className="nx-heading" style={{ marginTop: 0 }}>{headerTitle}</h1>}
      {formEl}
    </div>
  );
}
