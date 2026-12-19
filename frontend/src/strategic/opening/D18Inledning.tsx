// ORDER 401 Del 1 (Anders 2026-12-18 16:14, godkänt) — Inledningens fem steg
// enligt D18 bild 01-05. Tre zoner: bild (översta ytan), berättelse (papper
// under) och val (mörk rad längst ned). På telefonen är bilden kvadratisk
// så Åsa syns, berättelsen och valen stackade under.

import { useState } from 'react';
import { strings } from '../../content/strings';
import { TABLE, pickLang } from '../../content/nexusStrings';
import { useLanguage } from '../../content/language';
import './d18-inledning.css';

interface Props {
  onDone: () => void;
  onSkip: () => void;
}

const STEPS = 5 as const;

export function D18Inledning({ onDone, onSkip }: Props) {
  const lang = useLanguage();
  const t = strings.d18.intro;
  // treSattAttKunna via språkpickad TABLE (strings.treSattAttKunna existerar inte
  // direkt i strings.ts-strukturen; vi läser via pickLang).
  const t3 = pickLang(TABLE, lang).treSattAttKunna;
  const [step, setStep] = useState<number>(1);

  const next = () => {
    if (step < STEPS) setStep(step + 1);
    else onDone();
  };
  const again = () => setStep(1);

  return (
    <div className="nx nx-d18-inledning" role="dialog" aria-modal="true" data-testid="d18-inledning" data-step={step}>
      {/* Zon 1: bild + Åsa */}
      <div className="nx-d18-in-image" aria-label={step === 1 ? t.altAsa : step === 2 ? t.altHus : step === 3 ? '' : step === 4 ? t.altBank : t.altRoad}>
        <StepImage step={step} />
      </div>

      {/* Zon 2: berättelse på papper */}
      <div className="nx-d18-in-story">
        <div className="nx-d18-in-kicker">
          {step === 1 ? t.s1.kicker : step === 2 ? t.s2.kicker : step === 3 ? t.s3.kicker : step === 4 ? t.s4.kicker : t.s5.kicker}
        </div>
        {step !== 3 ? (
          <>
            <h2 className="nx-d18-in-head">
              {step === 1 ? t.s1.head : step === 2 ? t.s2.head : step === 4 ? t.s4.head : t.s5.head}
            </h2>
            <p className="nx-d18-in-text">
              {step === 1 ? t.s1.text : step === 2 ? t.s2.text : step === 4 ? t.s4.text : t.s5.text}
            </p>
          </>
        ) : (
          <>
            <h2 className="nx-d18-in-head">{t3.heading}</h2>
            <div className="nx-d18-in-forms">
              {(['veta', 'gora', 'bedoma'] as const).map((k) => (
                <div key={k} className="nx-d18-in-form" data-form={k} data-testid={`d18-form-${k}`}>
                  <div className="nx-d18-in-form-name">
                    {t3[k].name} <span className="nx-d18-in-form-greek">{t3[k].greek}</span>
                  </div>
                  <div className="nx-d18-in-form-headline">{t3[k].headline}</div>
                  <p className="nx-d18-in-form-text">{t3[k].description}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Zon 3: val (mörk rad längst ned) */}
      <div className="nx-d18-in-actions">
        {step === 1 && (
          <button type="button" className="nx-d18-in-skip" data-testid="d18-skip" onClick={onSkip}>
            {t.skip}
          </button>
        )}
        <div className="nx-d18-in-dots" aria-label={t.stepOf(step, STEPS)} role="img">
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className="nx-d18-in-dot" data-on={n === step} />
          ))}
        </div>
        {step < STEPS ? (
          <button type="button" className="nx-d18-in-next" data-testid="d18-next" onClick={next} autoFocus>
            {t.next}
          </button>
        ) : (
          <div className="nx-d18-in-final">
            <button type="button" className="nx-d18-in-again" data-testid="d18-again" onClick={again}>
              {t.again}
            </button>
            <button type="button" className="nx-d18-in-start" data-testid="d18-start" onClick={onDone} autoFocus>
              {t.start}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Placeholder scen-grafik tills D18:s SVG-scener importerats från leveransen.
// Visuella markörer med rätt färg och enkel form så varje steg syns.
function StepImage({ step }: { step: number }) {
  if (step === 1) return <PlaceholderAsa />;
  if (step === 2) return <PlaceholderHus />;
  if (step === 3) return <PlaceholderForms />;
  if (step === 4) return <PlaceholderBank />;
  return <PlaceholderRoad />;
}

function PlaceholderAsa() {
  return (
    <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" className="nx-d18-in-svg" data-testid="d18-scene-asa">
      <defs>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#d7a24c" />
          <stop offset="1" stopColor="#8a4f0a" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#sky)" />
      {/* sjön nedre halvan */}
      <rect y="210" width="400" height="90" fill="#2f4b6e" opacity="0.8" />
      {/* kyrka */}
      <polygon points="80,195 95,160 110,195" fill="#c8102e" />
      <rect x="86" y="195" width="18" height="18" fill="#c8102e" />
      {/* gästgivaregården (gul gård) */}
      <rect x="150" y="170" width="60" height="30" fill="#fcdd09" />
      {/* Åsa stor i bild */}
      <ellipse cx="280" cy="230" rx="45" ry="60" fill="#2c1e15" />
      <ellipse cx="280" cy="170" rx="30" ry="34" fill="#8a4f0a" />
      <ellipse cx="280" cy="150" rx="70" ry="14" fill="#003da5" />
    </svg>
  );
}

function PlaceholderHus() {
  return (
    <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" className="nx-d18-in-svg" data-testid="d18-scene-hus">
      <rect width="400" height="300" fill="#efe1bf" />
      <polygon points="200,30 320,100 320,270 80,270 80,100" fill="#8a4f0a" />
      <rect x="100" y="140" width="40" height="40" fill="#efc75e" />
      <rect x="160" y="140" width="40" height="40" fill="#efc75e" />
      <rect x="220" y="140" width="40" height="40" fill="#efc75e" />
      <rect x="130" y="210" width="40" height="60" fill="#efc75e" />
      <rect x="230" y="210" width="40" height="60" fill="#efc75e" />
    </svg>
  );
}

function PlaceholderForms() {
  return (
    <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" className="nx-d18-in-svg" data-testid="d18-scene-forms">
      <rect width="400" height="300" fill="#f5ead5" />
      <circle cx="120" cy="150" r="60" fill="#2f4b6e" />
      <circle cx="200" cy="150" r="60" fill="#7a4e1a" />
      <circle cx="280" cy="150" r="60" fill="#4f6b45" />
      <text x="120" y="158" textAnchor="middle" fill="#fff" fontSize="22" fontFamily="Young Serif">V</text>
      <text x="200" y="158" textAnchor="middle" fill="#fff" fontSize="22" fontFamily="Young Serif">G</text>
      <text x="280" y="158" textAnchor="middle" fill="#fff" fontSize="22" fontFamily="Young Serif">B</text>
    </svg>
  );
}

function PlaceholderBank() {
  return (
    <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" className="nx-d18-in-svg" data-testid="d18-scene-bank">
      <rect width="400" height="300" fill="#2c1e15" />
      <rect x="40" y="80" width="320" height="180" fill="#5a3a24" />
      <text x="200" y="130" textAnchor="middle" fill="#efc75e" fontSize="26" fontFamily="Young Serif">Hyttebanken</text>
      <rect x="80" y="180" width="240" height="60" fill="#8a6624" />
      <circle cx="120" cy="210" r="14" fill="#f5ead5" />
      <circle cx="160" cy="210" r="14" fill="#f5ead5" />
      <circle cx="200" cy="210" r="14" fill="#f5ead5" />
      <circle cx="240" cy="210" r="14" fill="#f5ead5" />
      <circle cx="280" cy="210" r="14" fill="#f5ead5" />
    </svg>
  );
}

function PlaceholderRoad() {
  return (
    <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" className="nx-d18-in-svg" data-testid="d18-scene-road">
      <rect width="400" height="300" fill="#efe1bf" />
      {/* Väg */}
      <polygon points="0,290 60,120 340,120 400,290" fill="#8a6624" opacity="0.6" />
      {/* Foodtruck framtill */}
      <rect x="40" y="220" width="80" height="50" fill="#c8102e" />
      <circle cx="55" cy="275" r="8" fill="#2c1e15" />
      <circle cx="105" cy="275" r="8" fill="#2c1e15" />
      {/* Vinbar mitten */}
      <rect x="170" y="170" width="60" height="50" fill="#8a4f0a" />
      {/* Krog upp i backen */}
      <rect x="280" y="100" width="70" height="60" fill="#d7a24c" />
      <polygon points="280,100 315,70 350,100" fill="#8a4f0a" />
      <circle cx="315" cy="130" r="8" fill="#ffcd00" />
    </svg>
  );
}
