// ORDER 401 Del 1 (Anders 2026-12-18 16:14, godkänt) — Inledningens fem steg
// enligt D18 bild 01-05. Tre zoner: bild (översta ytan), berättelse (papper
// under) och val (mörk rad längst ned). På telefonen är bilden kvadratisk
// så Åsa syns, berättelsen och valen stackade under.
//
// 2026-12-20: D18:s scen-SVG:er ersätter platshållarna. Vi skickar både wide
// och tall så @media byter via `<picture>`.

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

// D18:s scenbilder (2026-12-20). Både wide (1600×700) och tall (700×700) ligger
// i /assets/d18/; CSS väljer via @media. Steg 3 har ingen D18-scen (Veta/Göra/
// Bedöma visas i berättelsen); här visar vi en ljus papersyta så zonen ändå ritas.
function StepImage({ step }: { step: number }) {
  if (step === 3) {
    return <div className="nx-d18-in-formbg" data-testid="d18-scene-forms" aria-hidden />;
  }
  const slug = step === 1 ? 'scene-asa' : step === 2 ? 'scene-hus' : step === 4 ? 'scene-bank' : 'scene-road';
  const testid =
    step === 1 ? 'd18-scene-asa' : step === 2 ? 'd18-scene-hus' : step === 4 ? 'd18-scene-bank' : 'd18-scene-road';
  return (
    <picture data-testid={testid}>
      <source media="(max-width: 480px)" srcSet={`/assets/d18/${slug}-tall.svg`} />
      <img src={`/assets/d18/${slug}.svg`} alt="" className="nx-d18-in-svg" />
    </picture>
  );
}
