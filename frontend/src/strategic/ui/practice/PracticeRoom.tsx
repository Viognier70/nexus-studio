// ORDER 409 Del 2 (Anders 2026-12-26) — Övningsrummet enligt D21 del 1.
// Övningsrummet innehåller: provkortet (högst upp), kort per underkategori
// (grid), rundskärm efter en runda (visar antal rätt + knapp "Igen"),
// låst-prov-skärm med de underkategorier som måste klaras med ≥4 av 5.
//
// Design (D21) är inte levererad än; detta är den skisserade grunden som
// följer paper-stilen från Portföljen/Hyttebanken. När Design kommer
// klickas CSS-klasserna in utan att React-logiken behöver ändras.

import { useState } from 'react';
import type { PavilionId } from '../../knowledge/pavilions';
import {
  SUBCATEGORIES_BY_ID,
  isExamUnlocked,
  subcategoriesFor,
  type ExamState,
  type PracticeResult,
  type Subcategory
} from '../../content/practice/types';
import './practiceRoom.css';

export type PracticeRoomMode = 'overview' | 'round-result' | 'exam-locked';

export interface PracticeRoomProps {
  pavilionId: PavilionId;
  titleSv: string;
  titleEn: string;
  lang: 'sv' | 'en';
  /** Provens tillstånd per nivå (brons, silver, guld, platina). */
  exams: ExamState[];
  /** Övningsresultat per underkategori. */
  practiceResults: PracticeResult[];
  /** Spelaren klickar en underkategori — kör rundan (fem uppgifter). */
  onStartRound: (subcategory: Subcategory) => void;
  /** Spelaren klickar provet — om öppet kör provet. */
  onStartExam: (exam: ExamState) => void;
  onClose: () => void;
}

export function PracticeRoom({
  pavilionId,
  titleSv,
  titleEn,
  lang,
  exams,
  practiceResults,
  onStartRound,
  onStartExam,
  onClose
}: PracticeRoomProps) {
  const subs = subcategoriesFor(pavilionId);
  const title = lang === 'sv' ? titleSv : titleEn;
  const [mode] = useState<PracticeRoomMode>('overview');

  // Spelarens resultat per underkategori som map för snabb lookup.
  const resultsById = new Map(practiceResults.map((r) => [r.subcategoryId, r]));

  // Provet på brons först (de andra nivåerna syns men är låsta tills bronsen är klar).
  const bronsExam = exams.find((e) => e.level === 'brons') ?? null;

  if (mode !== 'overview') {
    // Round-result och exam-locked har egna komponenter; de används av
    // routern i StrategicApp när underkategorin är klar. Själva rutanav
    // övningsrummet visar bara overview i första iterationen.
    return null;
  }

  return (
    <div
      className="nx nx-screen nx-safe-area nx-practice-room"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid="practice-room"
      data-pavilion={pavilionId}
    >
      <header className="nx-practice-head">
        <div className="nx-label nx-accent-text">
          {lang === 'sv' ? 'Övning och prov' : 'Practice and test'}
        </div>
        <h1 className="nx-heading">{title}</h1>
      </header>

      {bronsExam && (
        <ExamCard exam={bronsExam} practiceResults={practiceResults} lang={lang} onStart={onStartExam} />
      )}

      <section aria-label={lang === 'sv' ? 'Underkategorier' : 'Subcategories'}>
        <div className="nx-label">
          {lang === 'sv' ? 'Välj en underkategori att öva' : 'Choose a subcategory to practise'}
        </div>
        <div className="nx-practice-grid" data-testid="practice-subcategory-grid">
          {subs.map((sub) => {
            const r = resultsById.get(sub.id);
            return (
              <SubcategoryCard
                key={sub.id}
                subcategory={sub}
                result={r ?? null}
                lang={lang}
                onStart={() => onStartRound(sub)}
              />
            );
          })}
        </div>
      </section>

      <div className="nx-practice-foot">
        <button type="button" className="nx-btn nx-btn-ghost" onClick={onClose} data-testid="practice-close">
          {lang === 'sv' ? 'Stäng' : 'Close'}
        </button>
      </div>
    </div>
  );
}

function ExamCard({
  exam,
  practiceResults,
  lang,
  onStart
}: {
  exam: ExamState;
  practiceResults: PracticeResult[];
  lang: 'sv' | 'en';
  onStart: (exam: ExamState) => void;
}) {
  const status = exam.status.kind;
  const unlocked =
    status === 'open' ||
    (exam.status.kind === 'locked' && isExamUnlocked(exam.status.lock, practiceResults));
  const passed = status === 'passed';
  return (
    <div
      className="nx-practice-exam-card"
      data-status={status}
      data-unlocked={String(unlocked)}
      data-testid="practice-exam-card"
      data-level={exam.level}
    >
      <div className="nx-label">{lang === 'sv' ? `Prov · ${levelName(exam.level, lang)}` : `Test · ${levelName(exam.level, lang)}`}</div>
      <h2 className="nx-heading-2">
        {status === 'passed'
          ? lang === 'sv'
            ? `Klarat (${levelName(exam.level, lang)})`
            : `Passed (${levelName(exam.level, lang)})`
          : status === 'locked'
          ? lang === 'sv'
            ? 'Provet är låst'
            : 'The test is locked'
          : lang === 'sv'
          ? 'Provet är öppet'
          : 'The test is open'}
      </h2>
      <p className="nx-small">
        {status === 'passed'
          ? lang === 'sv'
            ? 'Ett klarat prov kan inte göras om.'
            : 'A passed test cannot be retaken.'
          : status === 'locked'
          ? lang === 'sv'
            ? `Övningsrunda med minst 4 av 5 krävs i varje underkategori du svarade fel på.`
            : 'A practice round with at least 4 of 5 is required in each subcategory you answered wrong on.'
          : lang === 'sv'
          ? 'Åtta frågor. Godkänt är 6 av 8. Övning är alltid öppen och ger inga krediter.'
          : 'Eight questions. Pass is 6 of 8. Practice is always open and gives no credits.'}
      </p>
      {exam.status.kind === 'locked' && (
        <LockedList lock={exam.status.lock} practiceResults={practiceResults} lang={lang} />
      )}
      <div className="nx-practice-exam-actions">
        <button
          type="button"
          className="nx-btn nx-btn-primary"
          disabled={!unlocked || passed}
          onClick={() => onStart(exam)}
          data-testid="practice-exam-start"
        >
          {status === 'passed'
            ? lang === 'sv'
              ? 'Klarat'
              : 'Passed'
            : lang === 'sv'
            ? 'Starta provet'
            : 'Start the test'}
        </button>
      </div>
    </div>
  );
}

function LockedList({
  lock,
  practiceResults,
  lang
}: {
  lock: { wrongSubcategoryIds: string[] };
  practiceResults: PracticeResult[];
  lang: 'sv' | 'en';
}) {
  const byId = new Map(practiceResults.map((r) => [r.subcategoryId, r]));
  return (
    <ul className="nx-practice-locked-list" data-testid="practice-locked-list">
      {lock.wrongSubcategoryIds.map((subId) => {
        const sub = SUBCATEGORIES_BY_ID[subId];
        if (!sub) return null;
        const r = byId.get(subId);
        const cleared = r != null && r.lastRoundCorrect >= 4;
        return (
          <li key={subId} data-cleared={String(cleared)} data-subcategory={subId}>
            <span className="nx-practice-locked-name">{lang === 'sv' ? sub.nameSv : sub.nameEn}</span>
            <span className="nx-practice-locked-status">
              {cleared
                ? lang === 'sv'
                  ? `${r?.lastRoundCorrect} av 5 ✓`
                  : `${r?.lastRoundCorrect} of 5 ✓`
                : lang === 'sv'
                ? r
                  ? `${r.lastRoundCorrect} av 5 — kör en runda till`
                  : 'kör en runda'
                : r
                ? `${r.lastRoundCorrect} of 5 — run another round`
                : 'run a round'}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function SubcategoryCard({
  subcategory,
  result,
  lang,
  onStart
}: {
  subcategory: Subcategory;
  result: PracticeResult | null;
  lang: 'sv' | 'en';
  onStart: () => void;
}) {
  const noContent = subcategory.forms.length === 0;
  const name = lang === 'sv' ? subcategory.nameSv : subcategory.nameEn;
  return (
    <button
      type="button"
      className="nx-practice-sub-card"
      data-empty={String(noContent)}
      data-testid={`practice-sub-${subcategory.id}`}
      onClick={onStart}
    >
      <h3 className="nx-practice-sub-name">{name}</h3>
      <p className="nx-practice-sub-score">
        {result
          ? lang === 'sv'
            ? `${result.correct} rätt av ${result.correct + result.wrong} (senast: ${result.lastRoundCorrect} av 5)`
            : `${result.correct} correct of ${result.correct + result.wrong} (last: ${result.lastRoundCorrect} of 5)`
          : lang === 'sv'
          ? 'Ingen runda genomförd än'
          : 'No round completed yet'}
      </p>
      <p className="nx-practice-round-note">
        {noContent
          ? lang === 'sv'
            ? 'Kommer snart'
            : 'Coming soon'
          : lang === 'sv'
          ? 'Fem uppgifter per runda. Inga krediter.'
          : 'Five tasks per round. No credits.'}
      </p>
    </button>
  );
}

function levelName(level: 'brons' | 'silver' | 'guld' | 'platina', lang: 'sv' | 'en'): string {
  const map = {
    brons: { sv: 'Brons', en: 'Bronze' },
    silver: { sv: 'Silver', en: 'Silver' },
    guld: { sv: 'Guld', en: 'Gold' },
    platina: { sv: 'Platina', en: 'Platinum' }
  } as const;
  return map[level][lang];
}
