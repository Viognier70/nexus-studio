// ORDER 411b Punkt 4 (Anders 2026-12-27) — G06 Nivåerna.
//
// D21 del 3 v3 LEVERANSNOT.md G06: "Brons är öppen. Silver och guld är
// silhuetter med sitt krav ('Kräver: klarat bronsprov i Stensöta' resp
// 'Kräver: klarat silverprov i Stensöta')."
//
// Tre kort i rad: brons öppen med liten karta över land→distrikt, silver
// och guld som silhuetter med låssymbol + krav-text.

import './jordglob.css';

interface Props {
  lang: 'sv' | 'en';
  playerLevel: 'brons' | 'silver' | 'guld';
  onClose: () => void;
}

const L = (sv: string, en: string, lang: 'sv' | 'en') => (lang === 'sv' ? sv : en);

export function JordglobLevels({ lang, playerLevel, onClose }: Props) {
  const bronzeUnlocked = true; // alltid upplåst
  const silverUnlocked = playerLevel !== 'brons';
  const goldUnlocked = playerLevel === 'guld';
  return (
    <div
      className="nx nx-screen nx-safe-area nx-jordglob-levels"
      role="dialog"
      aria-modal="true"
      aria-label={L('Nivåerna i jordgloben', 'The levels in the globe', lang)}
      data-testid="jordglob-levels"
    >
      <header className="nx-jordglob-head">
        <div className="nx-practice-kick">
          {L('Stensöta · jordgloben', 'Stensöta · the globe', lang)}
        </div>
        <h1 className="nx-practice-title">
          {L('Nivåerna', 'The levels', lang)}
        </h1>
        <p className="nx-practice-lead">
          {L(
            'Det som inte är upplåst syns som silhuett med sitt krav.',
            'What is not unlocked shows as a silhouette with its requirement.',
            lang
          )}
        </p>
      </header>
      <div className="nx-jordglob-levels-grid" data-testid="jordglob-levels-grid">
        <LevelCard
          lang={lang}
          level="brons"
          unlocked={bronzeUnlocked}
          titleSv="Länder och huvuddistrikt"
          titleEn="Countries and main districts"
          exampleSv="Frankrike → Bourgogne"
          exampleEn="France → Burgundy"
          requirementSv={null}
          requirementEn={null}
        />
        <LevelCard
          lang={lang}
          level="silver"
          unlocked={silverUnlocked}
          titleSv="Underdistrikt"
          titleEn="Sub-districts"
          exampleSv="Bourgogne → Côte de Nuits"
          exampleEn="Burgundy → Côte de Nuits"
          requirementSv="Kräver: klarat bronsprov i Stensöta"
          requirementEn="Requires: passed bronze test in Stensöta"
        />
        <LevelCard
          lang={lang}
          level="guld"
          unlocked={goldUnlocked}
          titleSv="Byar och lägen"
          titleEn="Villages and sites"
          exampleSv="Côte de Nuits → en by eller ett läge"
          exampleEn="Côte de Nuits → a village or a site"
          requirementSv="Kräver: klarat silverprov i Stensöta"
          requirementEn="Requires: passed silver test in Stensöta"
        />
      </div>
      <div className="nx-practice-foot">
        <button type="button" onClick={onClose} data-testid="jordglob-levels-close">
          {L('Stäng', 'Close', lang)}
        </button>
      </div>
    </div>
  );
}

interface LevelCardProps {
  lang: 'sv' | 'en';
  level: 'brons' | 'silver' | 'guld';
  unlocked: boolean;
  titleSv: string;
  titleEn: string;
  exampleSv: string;
  exampleEn: string;
  requirementSv: string | null;
  requirementEn: string | null;
}

function LevelCard({ lang, level, unlocked, titleSv, titleEn, exampleSv, exampleEn, requirementSv, requirementEn }: LevelCardProps) {
  const levelLabel = level === 'brons'
    ? L('Brons', 'Bronze', lang)
    : level === 'silver' ? L('Silver', 'Silver', lang) : L('Guld', 'Gold', lang);
  return (
    <div className={`nx-jordglob-level-card ${unlocked ? '' : 'locked'}`} data-testid={`jordglob-level-${level}`} data-locked={!unlocked}>
      <div className="nx-jordglob-level-chip" data-level={level}>
        {L('Nivå', 'Level', lang)}: {levelLabel}
      </div>
      <h3 className="nx-jordglob-level-title">{L(titleSv, titleEn, lang)}</h3>
      <p className="nx-jordglob-level-example">{L(exampleSv, exampleEn, lang)}</p>
      {!unlocked && requirementSv && (
        <div className="nx-jordglob-level-req" data-testid={`jordglob-level-${level}-req`}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="5" y="10.5" width="14" height="10.5" rx="2" />
            <path d="M8 10.5 V7.5 a4 4 0 0 1 8 0 v3" />
          </svg>
          <span>{L(requirementSv, requirementEn ?? requirementSv, lang)}</span>
        </div>
      )}
    </div>
  );
}
