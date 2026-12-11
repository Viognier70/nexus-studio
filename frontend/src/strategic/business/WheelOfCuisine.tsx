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
import './wheel.css';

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
                const fill = c.playable ? '#c9a24a' : '#3a352e';
                const stroke = '#1e1915';
                const labelAngle = i * sliceAngle;
                const lx = Math.sin((labelAngle) * Math.PI / 180) * (r * 0.65);
                const ly = -Math.cos((labelAngle) * Math.PI / 180) * (r * 0.65);
                return (
                  <g key={c.id} data-testid={`wheel-slice-${c.id}`} data-playable={c.playable}>
                    <path d={d} fill={fill} stroke={stroke} strokeWidth={0.4} />
                    <text x={lx} y={ly} fontSize={4.2} textAnchor="middle" fill={c.playable ? '#1a120a' : '#8a7f6e'} transform={`rotate(${labelAngle} ${lx} ${ly})`}>
                      {c.name[lang].length > 14 ? c.name[lang].slice(0, 12) + '…' : c.name[lang]}
                    </text>
                  </g>
                );
              })}
              <circle cx="0" cy="0" r="10" fill="#1e1915" stroke="#c9a24a" strokeWidth={0.6} />
            </svg>
          </div>
          {/* ORDER 384A §10 (Anders 2026-12-11) — fulltextlista bredvid tills D15 kommer. */}
          <ul className="nx-wheel-list" data-testid="wheel-list" aria-label={tt(lang, 'wheel.listLabel')}>
            {list.map((c) => (
              <li
                key={c.id}
                data-testid={`wheel-list-${c.id}`}
                data-playable={c.playable}
                data-landed={!spinning && landedId === c.id}
              >
                {c.name[lang]}
              </li>
            ))}
          </ul>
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
