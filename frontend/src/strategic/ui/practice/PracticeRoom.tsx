// ORDER 409 Del 2 (Anders 2026-12-22, iter 5) — Övningsrummet enligt D21
// del 1 version 2 (Design 2026-12-26). Styling: paper-bakgrund, dark
// provkort, statusfärgade kort med spelformskoder. D21 LEVERANSNOT.md
// definierar paletten + typografin.

import type { PavilionId } from '../../knowledge/pavilions';
import {
  SUBCATEGORIES_BY_ID,
  isExamUnlocked,
  subcategoriesFor,
  type ExamState,
  type FormId,
  type PracticeResult,
  type Subcategory
} from '../../content/practice/types';
import { subcategoryStatus, type SubcategoryStatus } from '../../content/practice/portfolioEvidence';
import { hasApprovedContent } from '../../content/practice/taskRegistry';
import './practiceRoom.css';

export interface PracticeRoomProps {
  pavilionId: PavilionId;
  titleSv: string;
  titleEn: string;
  lang: 'sv' | 'en';
  exams: ExamState[];
  practiceResults: PracticeResult[];
  onStartRound: (subcategory: Subcategory) => void;
  onStartExam: (exam: ExamState) => void;
  /** Stensöta: öppna jordgloben för F4-rundan. */
  onOpenJordglob?: () => void;
  onClose: () => void;
}

const KICK_TEXT: Record<'sv' | 'en', string> = {
  sv: 'Övning och prov · Övningsrummet',
  en: 'Practice and test · The practice room'
};

const RULE_TEXT: Record<'sv' | 'en', string> = {
  sv: 'Övning ger evidens i portföljen, inga krediter. Krediter och medalj kommer bara från provet.',
  en: 'Practice gives evidence in the portfolio, no credits. Credits and medal come only from the test.'
};

const STATUS_TEXT: Record<SubcategoryStatus | 'last', { sv: string; en: string }> = {
  ny: { sv: 'Ej påbörjad', en: 'Not started' },
  ovad: { sv: 'Övad', en: 'Practised' },
  saker: { sv: 'Säker', en: 'Confident' },
  svag: { sv: 'Svag', en: 'Weak' },
  last: { sv: 'Låst', en: 'Locked' }
};

export function PracticeRoom({
  pavilionId,
  titleSv,
  titleEn,
  lang,
  exams,
  practiceResults,
  onStartRound,
  onStartExam,
  onOpenJordglob,
  onClose
}: PracticeRoomProps) {
  const subs = subcategoriesFor(pavilionId);
  const title = lang === 'sv' ? titleSv : titleEn;
  const resultsById = new Map(practiceResults.map((r) => [r.subcategoryId, r]));
  const bronsExam = exams.find((e) => e.level === 'brons') ?? null;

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
        <div className="nx-ph-left">
          <div className="nx-practice-kick">{KICK_TEXT[lang]}</div>
          <h1 className="nx-practice-title">{title}</h1>
        </div>
        <div className="nx-ph-right">
          <p className="nx-practice-lead">
            {lang === 'sv'
              ? 'Välj en underkategori att öva, eller gå rakt till bronsprovet.'
              : 'Choose a subcategory to practise, or go straight to the bronze test.'}
          </p>
          <span className="nx-practice-rule">{RULE_TEXT[lang]}</span>
        </div>
      </header>

      <div className="nx-practice-overview">
        <div className="nx-practice-grid" data-testid="practice-subcategory-grid">
          {subs.map((sub) => {
            const r = resultsById.get(sub.id) ?? null;
            const locked = sub.lockedUntil != null;
            const status: SubcategoryStatus | 'last' = locked ? 'last' : subcategoryStatus(r);
            const empty = sub.forms.length === 0 || !hasApprovedContent(sub.id);
            return (
              <SubcategoryCard
                key={sub.id}
                subcategory={sub}
                result={r}
                status={status}
                empty={empty}
                lang={lang}
                onStart={() => !locked && !empty && onStartRound(sub)}
              />
            );
          })}
        </div>
        {bronsExam && (
          <ExamCard
            exam={bronsExam}
            practiceResults={practiceResults}
            lang={lang}
            onStart={onStartExam}
          />
        )}
      </div>

      <div className="nx-practice-foot">
        {pavilionId === 'stensota' && onOpenJordglob && (
          <button
            type="button"
            onClick={onOpenJordglob}
            data-testid="practice-open-jordglob"
          >
            {lang === 'sv' ? 'Snurra jordgloben' : 'Spin the globe'}
          </button>
        )}
        <button type="button" onClick={onClose} data-testid="practice-close">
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
  const pchip =
    status === 'passed'
      ? { key: 'passed', sv: 'Klarat', en: 'Passed' }
      : status === 'locked'
      ? { key: 'locked', sv: 'Låst', en: 'Locked' }
      : { key: 'open', sv: 'Öppet', en: 'Open' };
  const titleText =
    lang === 'sv'
      ? `Prov · ${levelName(exam.level, lang)}`
      : `Test · ${levelName(exam.level, lang)}`;
  return (
    <div
      className="nx-practice-exam-card"
      data-status={status}
      data-unlocked={String(unlocked)}
      data-testid="practice-exam-card"
      data-level={exam.level}
    >
      <span className="nx-practice-exam-cap">
        {lang === 'sv' ? 'Provkortet' : 'Test card'}
      </span>
      <h2 className="nx-practice-exam-title">{titleText}</h2>
      <span
        className="nx-practice-exam-pchip"
        data-pstatus={pchip.key}
      >
        {lang === 'sv' ? pchip.sv : pchip.en}
      </span>
      <p>
        {status === 'passed'
          ? lang === 'sv'
            ? 'Ett klarat prov kan inte göras om.'
            : 'A passed test cannot be retaken.'
          : status === 'locked'
          ? lang === 'sv'
            ? 'Öva igen i underkategorierna du svarade fel på (≥4 av 5 i varje).'
            : 'Practise again in the subcategories you answered wrong on (≥4 of 5 each).'
          : lang === 'sv'
          ? 'Åtta frågor. Godkänt är 6 av 8. Övning är alltid öppen.'
          : 'Eight questions. Pass is 6 of 8. Practice is always open.'}
      </p>
      {exam.status.kind === 'locked' && (
        <LockedList lock={exam.status.lock} practiceResults={practiceResults} lang={lang} />
      )}
      <button
        type="button"
        className="nx-practice-exam-btn"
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
            <span className="nx-practice-locked-name">
              {lang === 'sv' ? sub.nameSv : sub.nameEn}
            </span>
            <span className="nx-practice-locked-status">
              {r
                ? lang === 'sv'
                  ? `${r.lastRoundCorrect} av 5`
                  : `${r.lastRoundCorrect} of 5`
                : lang === 'sv'
                ? 'kör en runda'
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
  status,
  empty,
  lang,
  onStart
}: {
  subcategory: Subcategory;
  result: PracticeResult | null;
  status: SubcategoryStatus | 'last';
  empty: boolean;
  lang: 'sv' | 'en';
  onStart: () => void;
}) {
  const name = lang === 'sv' ? subcategory.nameSv : subcategory.nameEn;
  const codes = subcategory.forms.join(' · ');
  const hasGlobe = subcategory.forms.includes('F4');
  const total = result ? result.correct + result.wrong : 0;
  const resultNum = result && total > 0 ? `${result.correct} ${lang === 'sv' ? 'av' : 'of'} ${total}` : '–';
  const resultLabel = empty
    ? lang === 'sv'
      ? 'Kommer snart'
      : 'Coming soon'
    : result
    ? lang === 'sv'
      ? `Senast: ${result.lastRoundCorrect} av 5`
      : `Last: ${result.lastRoundCorrect} of 5`
    : lang === 'sv'
    ? 'Ingen runda än'
    : 'No round yet';

  return (
    <button
      type="button"
      className="nx-practice-sub-card"
      data-status={status}
      data-empty={String(empty)}
      data-testid={`practice-sub-${subcategory.id}`}
      disabled={status === 'last' || empty}
      onClick={onStart}
    >
      <div className="nx-practice-forms">
        <span className="nx-practice-form-icons">
          {subcategory.forms.map((f) => (
            <FormIcon key={f} form={f} />
          ))}
        </span>
        <span>{codes || '—'}</span>
      </div>
      <h3 className="nx-practice-sub-name">{name}</h3>
      {hasGlobe && (
        <span className="nx-practice-globe-note">
          {lang === 'sv' ? 'F4 är jordgloben' : 'F4 is the globe'}
        </span>
      )}
      {status === 'last' ? (
        <div className="nx-practice-req">
          {lang === 'sv'
            ? 'Kräver: krav bestäms senare'
            : 'Requires: requirement to be set'}
        </div>
      ) : (
        <div className="nx-practice-sub-result">
          <div className="nx-practice-sub-result-figure">
            <span className="nx-practice-sub-result-num">{resultNum}</span>
            <span className="nx-practice-sub-result-label">{resultLabel}</span>
          </div>
          <span className="nx-practice-chip">
            {lang === 'sv' ? STATUS_TEXT[status].sv : STATUS_TEXT[status].en}
          </span>
        </div>
      )}
    </button>
  );
}

function FormIcon({ form }: { form: FormId }) {
  return <span className="nx-practice-form-icon">{form.replace('F', '')}</span>;
}

function levelName(level: 'brons' | 'silver' | 'guld', lang: 'sv' | 'en'): string {
  const map = {
    brons: { sv: 'Brons', en: 'Bronze' },
    silver: { sv: 'Silver', en: 'Silver' },
    guld: { sv: 'Guld', en: 'Gold' }
  } as const;
  return map[level][lang];
}
