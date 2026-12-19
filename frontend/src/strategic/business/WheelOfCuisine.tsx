// ORDER 386 forts. (Anders 2026-12-14, D15 §C4) — Lyckohjulet med Designs
// faktiska SVG (strategic/ui/wheelSvg.ts) som bakgrund och Designs layout för
// sidopanelen. Tre lägen enligt choices: Hjulet avgör (1) / Snurra igen eller
// välj mellan två (2) / Välj fritt (3). Knapparna i spelets stil.

import { useState } from 'react';
import { useLanguage } from '../../content/language';
import { TRUCK_CUISINES, playableTruckCuisines, type TruckCuisineId } from '../../sim/balance';
import { strings } from '../../content/strings';
import { CZ, PLAYABLE, wheelSvgString } from '../ui/wheelSvg';
import './wheel.css';

// Bron mellan Designs CZ-id och spelets TruckCuisineId.
const CZ_TO_GAME: Record<string, TruckCuisineId> = {
  grill: 'svensk-grill',
  mexiko: 'mexikanskt',
  libanon: 'libanesiskt',
  italien: 'italienskt',
  // ORDER 401 Del 3 — resterande CZ-nycklar mappas för att UI-listan ska
  // kunna visa alla 24 kök med sina flaggor. Playable styrs av TRUCK_CUISINES.
  balkan: 'balkan',
  nordafrika: 'nordafrikanskt',
  brasilien: 'brasilianskt',
  thai: 'thailandskt',
  smorrebrod: 'smorrebrod',
  pinchos: 'pinchos-tapas',
  indisk: 'indisk-gatumat',
  vietnam: 'vietnamesiskt',
  japan: 'japanskt',
  korea: 'koreanskt',
  grekland: 'grekiskt',
  turkiet: 'turkiskt',
  etiopien: 'etiopiskt',
  peru: 'peruanskt',
  karibien: 'karibiskt',
  bbq: 'amerikansk-bbq',
  dumplings: 'kinesiska-dumplings',
  georgien: 'georgiskt',
  finskt: 'finskt',
  samiskt: 'samiskt'
};

// Flaggan som public-asset URL baserat på TRUCK_CUISINES.list.flag.
function flagUrlFor(czId: string): string | null {
  const gameId = CZ_TO_GAME[czId];
  if (!gameId) return null;
  const spec = TRUCK_CUISINES.list.find((c) => c.id === gameId);
  if (!spec) return null;
  const flag = (spec as { flag?: string }).flag;
  return flag ? `/assets/flags/${flag}.svg` : null;
}

interface Props {
  // Antal val spelaren får (1 = hjulet avgör, 2 = välj mellan två, 3 = fritt val).
  choices: number;
  onDone: (cuisineId: TruckCuisineId) => void;
}

// Designs D15 cz-nycklar till kort- och fullnamn, från d15Strings.js.
// Hämtar namn med fallback till TRUCK_CUISINES.list.
const CZ_NAMES: Record<string, { sv: [string, string]; en: [string, string] }> = {
  grill: { sv: ['Svensk grill', 'Svensk grill'], en: ['Swedish grill', 'Swedish grill'] },
  balkan: { sv: ['Balkan', 'Balkan'], en: ['Balkan', 'Balkan'] },
  nordafrika: { sv: ['Nordafrika', 'Nordafrikanskt'], en: ['N. Africa', 'North African'] },
  mexiko: { sv: ['Mexiko', 'Mexikanskt'], en: ['Mexico', 'Mexican'] },
  brasilien: { sv: ['Brasilien', 'Brasilianskt'], en: ['Brazil', 'Brazilian'] },
  thai: { sv: ['Thai', 'Thailändskt'], en: ['Thai', 'Thai'] },
  smorrebrod: { sv: ['Smørrebrød', 'Dansk smørrebrød'], en: ['Smørrebrød', 'Danish smørrebrød'] },
  pinchos: { sv: ['Pinchos', 'Pinchos och tapas'], en: ['Pinchos', 'Pinchos and tapas'] },
  libanon: { sv: ['Libanon', 'Libanesiskt'], en: ['Lebanon', 'Lebanese'] },
  indisk: { sv: ['Indisk', 'Indisk gatumat'], en: ['Indian', 'Indian street food'] },
  vietnam: { sv: ['Vietnam', 'Vietnamesiskt'], en: ['Vietnam', 'Vietnamese'] },
  japan: { sv: ['Japan', 'Japanskt'], en: ['Japan', 'Japanese'] },
  korea: { sv: ['Korea', 'Koreanskt'], en: ['Korea', 'Korean'] },
  grekland: { sv: ['Grekland', 'Grekiskt'], en: ['Greece', 'Greek'] },
  turkiet: { sv: ['Turkiet', 'Turkiskt'], en: ['Turkey', 'Turkish'] },
  etiopien: { sv: ['Etiopien', 'Etiopiskt'], en: ['Ethiopia', 'Ethiopian'] },
  peru: { sv: ['Peru', 'Peruanskt'], en: ['Peru', 'Peruvian'] },
  karibien: { sv: ['Karibien', 'Karibiskt'], en: ['Caribbean', 'Caribbean'] },
  italien: { sv: ['Italien', 'Italienskt'], en: ['Italy', 'Italian'] },
  bbq: { sv: ['BBQ', 'Amerikansk barbecue'], en: ['BBQ', 'American barbecue'] },
  dumplings: { sv: ['Dumplings', 'Kinesiska dumplings'], en: ['Dumplings', 'Chinese dumplings'] },
  georgien: { sv: ['Georgien', 'Georgiskt'], en: ['Georgia', 'Georgian'] },
  // ORDER 401 Del 3 — finskt och samiskt delat (beslut 2026-12-18 16:14).
  // Behåller den gamla 'norden'-nyckeln för bakåtkompatibilitet (hjul-SVG:n kan ha den).
  norden: { sv: ['Finskt/samiskt', 'Finskt och samiskt'], en: ['Finnish/Sámi', 'Finnish and Sámi'] },
  finskt: { sv: ['Finskt', 'Finskt'], en: ['Finnish', 'Finnish'] },
  samiskt: { sv: ['Samiskt', 'Samiskt'], en: ['Sámi', 'Sámi'] }
};

function nameFor(id: string, lang: 'sv' | 'en'): [string, string] {
  const entry = CZ_NAMES[id];
  if (entry) return entry[lang];
  // Fallback till TRUCK_CUISINES.list
  const spec = TRUCK_CUISINES.list.find((c) => c.id === CZ_TO_GAME[id]);
  const n = spec?.name[lang] ?? id;
  return [n, n];
}

// ORDER 401 Del 3 — hjulets tre faser per D18 bild 11-13: idle (i vila),
// spinning (snurrar), result (resultat med flagga + kök-namn).
type WheelPhase = 'idle' | 'spinning' | 'result';

export function WheelOfCuisine({ choices, onDone }: Props) {
  const lang = useLanguage();
  const w = strings.d15.wheel;
  // Index på hjulet; defaultar till första spelbara (grill = svensk-grill).
  const defaultIdx = CZ.findIndex(([id]) => id === 'grill');
  const [sel, setSel] = useState<number>(defaultIdx);
  // decide-läget startar i 'idle' — spelaren klickar "Snurra hjulet".
  // two och free startar direkt i 'result' för att behålla valfriheten.
  const modeKey: 'decide' | 'two' | 'free' = choices <= 1 ? 'decide' : choices === 2 ? 'two' : 'free';
  const [phase, setPhase] = useState<WheelPhase>(modeKey === 'decide' ? 'idle' : 'result');
  const playableIndexes = CZ.map((_, i) => i).filter((i) => PLAYABLE.includes(CZ[i][0]));
  const [, longName] = nameFor(CZ[sel][0], lang);
  const landedFlag = flagUrlFor(CZ[sel][0]);

  // ORDER 402 — inline SVG så CSS kan dölja texten vid mobil-breakpoint (390px).
  // Tidigare som <img src=data:...> vilket isolerade SVG:n från outer CSS.
  const svg = wheelSvgString(sel, (id) => nameFor(id, lang)[0]);

  const takePick = (idx: number) => {
    const id = CZ[idx][0];
    const gameId = CZ_TO_GAME[id];
    if (!gameId) return;
    onDone(gameId);
  };

  const startSpin = () => {
    setPhase('spinning');
    // Landar på en slumpad spelbar.
    const pick = playableIndexes[Math.floor(Math.random() * playableIndexes.length)];
    setTimeout(() => {
      setSel(pick);
      setPhase('result');
    }, 1800);
  };

  const spinAgain = () => {
    setPhase('spinning');
    setTimeout(() => {
      const next = playableIndexes[(playableIndexes.indexOf(sel) + 1) % playableIndexes.length];
      setSel(next);
      setPhase('result');
    }, 1200);
  };

  const modes: Array<{ key: 'decide' | 'two' | 'free'; label: string }> = [
    { key: 'decide', label: w.modeDecide },
    { key: 'two', label: w.modeTwo },
    { key: 'free', label: w.modeFree }
  ];

  return (
    <div className="nx nx-wheel-overlay" role="dialog" aria-modal="true" data-testid="wheel-of-cuisine" data-phase={phase}>
      <div className="nx-wheel-card">
        <div className="nx-wheel-topbar">
          <div className="nx-wheel-kicker">{strings.d14a.map.truck}</div>
          <h2 className="nx-wheel-headline">
            {modeKey === 'decide' ? w.modeDecide : modeKey === 'two' ? w.modeTwo : w.modeFree}
          </h2>
        </div>
        <div className="nx-wheel-body">
          {/* Vänster: hjulet */}
          <div className="nx-wheel-stage" data-testid="wheel-stage" data-spinning={phase === 'spinning'}>
            <div className="nx-wheel-svg" aria-label={w.title} role="img" dangerouslySetInnerHTML={{ __html: svg }} />
            {phase === 'idle' && (
              <div className="nx-wheel-center-label" data-testid="wheel-center-idle" aria-hidden>
                {w.centerIdle}
              </div>
            )}
          </div>
          {/* Höger: info-ruta + modes + lista */}
          <div className="nx-wheel-side">
            <div className="nx-wheel-landed" data-testid="wheel-landed">
              {phase === 'idle' ? (
                <>
                  <div className="nx-wheel-landed-kicker">{w.title}</div>
                  <button type="button" className="nx-btn-primary-game" data-testid="wheel-spin-start" onClick={startSpin}>
                    {w.spinStart}
                  </button>
                </>
              ) : phase === 'spinning' ? (
                <>
                  <div className="nx-wheel-landed-kicker">{w.title}</div>
                  <button type="button" className="nx-btn-ghost-game" data-testid="wheel-spinning" disabled>
                    {w.spinning}
                  </button>
                </>
              ) : (
                <>
                  <div className="nx-wheel-landed-kicker">{w.landed}</div>
                  <div className="nx-wheel-landed-name" data-testid="wheel-landed-name">
                    {landedFlag && (
                      <img src={landedFlag} alt="" className="nx-wheel-landed-flag" aria-hidden />
                    )}
                    <span>{longName}</span>
                  </div>
                  <div className="nx-wheel-landed-actions">
                    {modeKey === 'decide' && (
                      <>
                        <button type="button" className="nx-btn-primary-game" data-testid="wheel-accept" onClick={() => takePick(sel)}>
                          {w.pickThis(longName)}
                        </button>
                        <button type="button" className="nx-btn-ghost-game" data-testid="wheel-again" onClick={spinAgain}>
                          {w.spinOnceMore}
                        </button>
                      </>
                    )}
                    {modeKey === 'two' && (
                      <>
                        <button type="button" className="nx-btn-primary-game" data-testid="wheel-pick-this" onClick={() => takePick(sel)}>{w.pickThis(longName)}</button>
                        <button type="button" className="nx-btn-ghost-game" data-testid="wheel-again" onClick={spinAgain}>{w.again}</button>
                      </>
                    )}
                    {modeKey === 'free' && (
                      <button type="button" className="nx-btn-primary-game" data-testid="wheel-pick-this" onClick={() => takePick(sel)}>
                        {w.pickThis(longName)}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="nx-wheel-modes">
              {modes.map((mm) => (
                <span key={mm.key} className="nx-wheel-mode" data-active={mm.key === modeKey}>{mm.label}</span>
              ))}
            </div>
            <p className="nx-wheel-mode-note">{w.modeNote}</p>
            <ul className="nx-wheel-list" data-testid="wheel-list" aria-label={w.title}>
              {CZ.map(([id], i) => {
                const play = PLAYABLE.includes(id);
                const [, long] = nameFor(id, lang);
                const landed = i === sel;
                const canChooseFree = modeKey === 'free' && play && phase !== 'spinning';
                const flag = flagUrlFor(id);
                return (
                  <li
                    key={id}
                    data-testid={`wheel-list-${id}`}
                    data-playable={play}
                    data-landed={landed}
                  >
                    {canChooseFree ? (
                      <button type="button" className="nx-wheel-list-btn" onClick={() => setSel(i)}>
                        {flag && <img src={flag} alt="" className="nx-wheel-list-flag" aria-hidden />}
                        <span className="nx-wheel-list-name">{long}</span>
                      </button>
                    ) : (
                      <>
                        {flag && <img src={flag} alt="" className="nx-wheel-list-flag" aria-hidden />}
                        <span className="nx-wheel-list-name">{long}</span>
                      </>
                    )}
                    {!play && <span className="nx-wheel-list-soon">{w.soon}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// playableTruckCuisines används av WheelGate-sidan; exporten behövs inte här.
void playableTruckCuisines;
