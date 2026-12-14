// ORDER 360L §3 (Anders 2026-12-08) — lyckohjulet som avgör foodtruckens kök.
//
// 23 kök (TRUCK_CUISINES.list) renderade som sektorer runt en cirkel. Hjulet snurrar
// och stannar på en spelbar id (playable: true). I v1 finns bara svensk-grill som
// spelbar, så hjulet landar deterministiskt på den — men visuellt snurrar den förbi
// alla fält en gång innan.
//
// Vinst-logik enligt ORDER 360E §3:
//   1 medalj eller 6/8: hjulet avgör (inga val)
//   2 medaljer eller 7/8: ett nytt snurr eller val mellan två
//   3 medaljer eller 8/8: fritt val

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../content/language';
import { TRUCK_CUISINES, playableTruckCuisines, type TruckCuisineId } from '../../sim/balance';
import { useSimState } from '../simulation/SimulationProvider';
import { t as tt } from '../../content/nexusStrings';
import { strings } from '../../content/strings';
import './wheel.css';

// ORDER 386 (Anders 2026-12-14, D15 §C4) — en enkel symbol per kök (en bokstav
// eller glyph). Designs leverans säger "egna, enkla symboler" per kök;
// tills riktiga SVG-ikoner levereras använder vi en första bokstav.
const CUISINE_SYMBOL: Record<string, string> = {
  'svensk-grill': '🔥',
  balkan: 'ⱯⱭ',
  'nord-afrika': '⌘',
  mexiko: '✦',
  brasilien: '🥩',
  thai: '🌶',
  smorrebrod: '✶',
  pinchos: '🍢',
  libanon: '◉',
  indisk: '◉',
  vietnam: '◇',
  japan: '●',
  korea: '✺',
  grekland: '◆',
  turkiet: '✵',
  etiopien: '●',
  peru: '◈',
  karibien: '✦',
  italien: '◎',
  bbq: '🔥',
  dumplings: '◉',
  georgien: '◇',
  norden: '◆'
};

interface Props {
  // Antal val spelaren får (1 = bara snurra, 2 = två val, 3 = fritt val).
  choices: number;
  onDone: (cuisineId: TruckCuisineId) => void;
}

export function WheelOfCuisine({ choices, onDone }: Props) {
  const lang = useLanguage();
  const sim = useSimState();
  const [spinning, setSpinning] = useState(true);
  const [landedId, setLandedId] = useState<TruckCuisineId | null>(null);
  const [angle, setAngle] = useState(0);
  const rafRef = useRef<number | null>(null);
  void sim;

  // Snurr-animationen: 3 varv + landa på svensk-grill.
  const playable = playableTruckCuisines();
  const list = TRUCK_CUISINES.list;
  const sliceAngle = 360 / list.length;
  const targetIndex = list.findIndex((c) => c.id === 'svensk-grill');
  const targetAngle = 360 * 3 + (list.length - targetIndex) * sliceAngle; // 3 varv + landa med pekaren på target

  useEffect(() => {
    if (!spinning) return;
    const start = performance.now();
    const duration = 3500;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease-out cubic.
      const eased = 1 - Math.pow(1 - t, 3);
      setAngle(eased * targetAngle);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setSpinning(false);
        setLandedId('svensk-grill');
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [spinning, targetAngle]);

  const commit = (id: TruckCuisineId) => onDone(id);

  return (
    <div className="nx nx-wheel-overlay" role="dialog" aria-modal="true" data-testid="wheel-of-cuisine">
      <div className="nx-wheel-card">
        <div className="nx-label nx-accent-text">{tt(lang, 'wheel.kicker')}</div>
        <h2 className="nx-heading">{tt(lang, 'wheel.title')}</h2>
        <p className="nx-small nx-wheel-choices" data-testid="wheel-choices" data-choices={choices}>
          {choices === 1 ? tt(lang, 'wheel.choicesOne') : choices === 2 ? tt(lang, 'wheel.choicesTwo') : tt(lang, 'wheel.choicesFree')}
        </p>
        <div className="nx-wheel-body">
          <div className="nx-wheel-stage" style={{ position: 'relative' }}>
            {/* Pekaren längst upp */}
            <div className="nx-wheel-pointer" aria-hidden>▼</div>
            <svg viewBox="-100 -100 200 200" width="320" height="320" style={{ transform: `rotate(${angle}deg)`, transition: spinning ? 'none' : 'transform 220ms ease-out' }} data-testid="wheel-svg">
              {list.map((c, i) => {
                const a0 = (i * sliceAngle - sliceAngle / 2) * Math.PI / 180;
                const a1 = (i * sliceAngle + sliceAngle / 2) * Math.PI / 180;
                const r = 95;
                const x0 = Math.sin(a0) * r, y0 = -Math.cos(a0) * r;
                const x1 = Math.sin(a1) * r, y1 = -Math.cos(a1) * r;
                const large = sliceAngle > 180 ? 1 : 0;
                const d = `M 0 0 L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
                // ORDER 386 (D15 §C4) — spelbara i brun-accent, icke-spelbara gråbeige.
                const isLanded = !spinning && landedId === c.id;
                const fill = isLanded ? '#a84a2a' : c.playable ? '#c9a24a' : '#b8a888';
                const stroke = '#1e1915';
                // Position för symbol (ytterst) och namn (längs radien)
                const labelAngle = i * sliceAngle;
                const symRad = r * 0.82, textRad = r * 0.52;
                const symX = Math.sin(labelAngle * Math.PI / 180) * symRad;
                const symY = -Math.cos(labelAngle * Math.PI / 180) * symRad;
                const txX = Math.sin(labelAngle * Math.PI / 180) * textRad;
                const txY = -Math.cos(labelAngle * Math.PI / 180) * textRad;
                // Vänd texten så den aldrig står upp och ned: över 180° vänd 180.
                const flip = labelAngle > 90 && labelAngle < 270 ? 180 : 0;
                return (
                  <g key={c.id} data-testid={`wheel-slice-${c.id}`} data-playable={c.playable} data-landed={isLanded || undefined}>
                    <path d={d} fill={fill} stroke={stroke} strokeWidth={0.4} />
                    <text x={symX} y={symY} fontSize={6} textAnchor="middle" dominantBaseline="middle" fill={c.playable ? '#1a120a' : '#5a4a2a'}>
                      {CUISINE_SYMBOL[c.id] ?? '◦'}
                    </text>
                    <text x={txX} y={txY} fontSize={3.5} textAnchor="middle" dominantBaseline="middle" fill={isLanded ? '#fdf7e9' : c.playable ? '#1a120a' : '#5a4a2a'} transform={`rotate(${labelAngle + flip} ${txX} ${txY})`}>
                      {c.name[lang].length > 10 ? c.name[lang].slice(0, 9) + '…' : c.name[lang]}
                    </text>
                  </g>
                );
              })}
              <circle cx="0" cy="0" r="10" fill="#1e1915" stroke="#c9a24a" strokeWidth={0.6} />
            </svg>
          </div>
          {/* ORDER 386 (Anders 2026-12-14, D15 §C4) — lista bredvid med
              tre valfrihetslägen ovanför. Ikonerna till vänster, valda köket
              med ring, icke-spelbara märkta "kommer". */}
          <div className="nx-wheel-side" data-testid="wheel-side">
            <div className="nx-wheel-modes" role="group" aria-label={strings.d15.wheel.modeNote}>
              <span className="nx-wheel-mode" data-active={choices === 1}>{strings.d15.wheel.modeDecide}</span>
              <span className="nx-wheel-mode" data-active={choices === 2}>{strings.d15.wheel.modeTwo}</span>
              <span className="nx-wheel-mode" data-active={choices >= 3}>{strings.d15.wheel.modeFree}</span>
            </div>
            <p className="nx-small nx-wheel-mode-note">{strings.d15.wheel.modeNote}</p>
            <ul className="nx-wheel-list" data-testid="wheel-list" aria-label={tt(lang, 'wheel.listLabel')}>
              {list.map((c) => (
                <li
                  key={c.id}
                  data-testid={`wheel-list-${c.id}`}
                  data-playable={c.playable}
                  data-landed={!spinning && landedId === c.id}
                >
                  <span className="nx-wheel-list-sym" aria-hidden>{CUISINE_SYMBOL[c.id] ?? '◦'}</span>
                  <span className="nx-wheel-list-name">{c.name[lang]}</span>
                  {!c.playable && <span className="nx-wheel-list-soon">{strings.d15.wheel.soon}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
        {!spinning && landedId && (
          <div className="nx-wheel-result" data-testid="wheel-result" data-cuisine={landedId}>
            <p className="nx-body"><strong>{tt(lang, 'wheel.landedOn')}:</strong> {TRUCK_CUISINES.list.find((c) => c.id === landedId)?.name[lang]}</p>
            {choices >= 3 && playable.length > 1 ? (
              <div className="nx-wheel-pick">
                <p className="nx-small">{tt(lang, 'wheel.pickFree')}</p>
                {playable.map((id) => (
                  <button key={id} type="button" className="nx-btn nx-btn-quiet" data-testid={`wheel-pick-${id}`} onClick={() => commit(id)}>
                    {TRUCK_CUISINES.list.find((c) => c.id === id)?.name[lang]}
                  </button>
                ))}
              </div>
            ) : (
              <button type="button" className="nx-btn nx-btn-primary" data-testid="wheel-accept" onClick={() => commit(landedId)}>
                {tt(lang, 'wheel.accept')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
