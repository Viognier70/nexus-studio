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
  italien: 'italienskt'
};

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

export function WheelOfCuisine({ choices, onDone }: Props) {
  const lang = useLanguage();
  const w = strings.d15.wheel;
  // Index på hjulet; defaultar till första spelbara (grill = svensk-grill).
  const defaultIdx = CZ.findIndex(([id]) => id === 'grill');
  const [sel, setSel] = useState<number>(defaultIdx);
  const [spinning, setSpinning] = useState<boolean>(false);
  const playableIndexes = CZ.map((_, i) => i).filter((i) => PLAYABLE.includes(CZ[i][0]));
  const [, longName] = nameFor(CZ[sel][0], lang);

  const svg = wheelSvgString(sel, (id) => nameFor(id, lang)[0]);
  const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  const takePick = (idx: number) => {
    const id = CZ[idx][0];
    const gameId = CZ_TO_GAME[id];
    if (!gameId) return;
    onDone(gameId);
  };

  const spinAgain = () => {
    setSpinning(true);
    setTimeout(() => {
      const next = playableIndexes[(playableIndexes.indexOf(sel) + 1) % playableIndexes.length];
      setSel(next);
      setSpinning(false);
    }, 500);
  };

  // Vilket läge är aktivt?
  const modeKey: 'decide' | 'two' | 'free' = choices <= 1 ? 'decide' : choices === 2 ? 'two' : 'free';
  const modes: Array<{ key: 'decide' | 'two' | 'free'; label: string }> = [
    { key: 'decide', label: w.modeDecide },
    { key: 'two', label: w.modeTwo },
    { key: 'free', label: w.modeFree }
  ];

  return (
    <div className="nx nx-wheel-overlay" role="dialog" aria-modal="true" data-testid="wheel-of-cuisine">
      <div className="nx-wheel-card">
        <div className="nx-wheel-topbar">
          <div className="nx-wheel-kicker">{strings.d14a.map.truck}</div>
          <h2 className="nx-wheel-headline">
            {modeKey === 'decide' ? w.modeDecide : modeKey === 'two' ? w.modeTwo : w.modeFree}
          </h2>
        </div>
        <div className="nx-wheel-body">
          {/* Vänster: hjulet */}
          <div className="nx-wheel-stage" data-testid="wheel-stage" data-spinning={spinning}>
            <img src={dataUrl} alt={w.title} className="nx-wheel-svg" />
          </div>
          {/* Höger: info-ruta + modes + lista */}
          <div className="nx-wheel-side">
            <div className="nx-wheel-landed" data-testid="wheel-landed">
              <div className="nx-wheel-landed-kicker">{w.landed}</div>
              <div className="nx-wheel-landed-name">{longName}</div>
              <div className="nx-wheel-landed-actions">
                {modeKey === 'decide' && (
                  <button type="button" className="nx-btn-primary-game" data-testid="wheel-accept" onClick={() => takePick(sel)}>{w.take}</button>
                )}
                {modeKey === 'two' && (
                  <>
                    <button type="button" className="nx-btn-primary-game" data-testid="wheel-pick-this" onClick={() => takePick(sel)}>{w.take}</button>
                    <button type="button" className="nx-btn-ghost-game" data-testid="wheel-again" onClick={spinAgain}>{w.again}</button>
                  </>
                )}
                {modeKey === 'free' && (
                  <button type="button" className="nx-btn-primary-game" data-testid="wheel-pick-this" onClick={() => takePick(sel)}>
                    {`${w.take}: ${longName}`}
                  </button>
                )}
              </div>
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
                const canChooseFree = modeKey === 'free' && play;
                return (
                  <li
                    key={id}
                    data-testid={`wheel-list-${id}`}
                    data-playable={play}
                    data-landed={landed}
                  >
                    {canChooseFree ? (
                      <button type="button" className="nx-wheel-list-btn" onClick={() => setSel(i)}>
                        <span className="nx-wheel-list-sym" aria-hidden>▸</span>
                        <span className="nx-wheel-list-name">{long}</span>
                      </button>
                    ) : (
                      <>
                        <span className="nx-wheel-list-sym" aria-hidden>▸</span>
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
