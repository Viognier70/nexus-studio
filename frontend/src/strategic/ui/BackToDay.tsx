// ORDER 360K §2 (Anders 2026-12-08) — vägen tillbaka till dagens val.
// En synlig knapp som alltid finns på morgonen (när DayActionBar inte redan fyller skärmen,
// t.ex. när spelaren har zoomat in på rummet). Går till district-nivån, där DayActionBar
// ligger överst och täcker scenen.
//
// Den bytte plats i ORDER 300 §6 (knappen "Tillbaka" togs bort, Esc skulle räcka).
// 360K återför en tydlig knapp: Esc är inte synlig förrän man vet om den.
//
// ORDER 410 Del 1.4 (Anders 2026-12-26) — knappen får inte skymma Måltidsstjärnan
// (GoalRow .nx-goal-row-wrap, centrerad överst). Flyttad under raden med en spacer
// som använder samma --hud-top som GoalRow + höjden på raden.

import { strings } from '../../content/strings';
import { useCamera } from '../camera/CameraContext';
import { useSimSelector } from '../simulation/SimulationProvider';

export function BackToDay() {
  // ORDER 384 prestanda — bara period läses; andra sim-tick:ar triggar inte om.
  const period = useSimSelector((s) => s.day.period);
  const { jumpToPreset } = useCamera();
  if (period !== 'morning') return null;
  return (
    <button
      type="button"
      className="nx-btn nx-btn-quiet"
      data-testid="back-to-day"
      style={{
        position: 'fixed',
        // ORDER 410 Del 1.4 — ligg under GoalRow (hud-top + raden + lite marginal).
        top: 'calc(var(--hud-top) + max(44px, calc(60 * var(--nx-u))))',
        left: 'calc(16 * var(--nx-u))',
        zIndex: 50,
        padding: 'calc(8 * var(--nx-u)) calc(16 * var(--nx-u))',
        fontSize: 'max(12px, calc(14 * var(--nx-u)))',
        fontWeight: 600,
        borderRadius: 'calc(8 * var(--nx-u))',
        background: 'var(--w-paper, #f5ead5)',
        color: 'var(--w-ink, #2a1c13)',
        boxShadow: '0 4px 12px rgba(0,0,0,.25)',
        cursor: 'pointer'
      }}
      onClick={() => jumpToPreset('district')}
    >
      ← {strings.screens.morning.backToDay}
    </button>
  );
}
