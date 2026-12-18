// ORDER 360L §3 — wrapper som visar lyckohjulet när foodtrucken just har öppnats
// men köket inte är satt ännu. Räknar antal val efter medaljer och bästa provresultat
// (ORDER 360E §3).
//
// ORDER 388 D (Anders 2026-12-18, D14c bild 01) — genvägs-spelare (tookShortcut)
// ser GenvagsSida FÖRE hjulet. När hon klickar "Ta genvägen ändå" sätts
// genvagAcknowledged och hjulet visas (ett val, "hjulet avgör").

import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { WheelOfCuisine } from './WheelOfCuisine';
import { GenvagsSida } from './GenvagsSida';
import { countMedals } from '../../sim/ladder';
import type { TruckCuisineId } from '../../sim/balance';

export function WheelGate() {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  if (sim.economy.businessClass !== 'foodtruck') return null;
  if (sim.economy.foodtruckCuisine) return null;
  // ORDER 388 D — genvägs-spelare som inte sett sidan än: visa den.
  if (sim.economy.tookShortcut && !sim.economy.genvagAcknowledged) {
    return (
      <GenvagsSida
        onGoToExam={() => dispatch({ type: 'RESET_TO_EXAM' })}
        onTakeShortcut={() => dispatch({ type: 'ACKNOWLEDGE_GENVAG' })}
      />
    );
  }
  // Räkna val: ORDER 388 — genvägen (0 medaljer) alltid 1 val.
  const held = countMedals(sim);
  const best = sim.introduction?.bestExamCorrect ?? 6;
  let choices = 1;
  if (!sim.economy.tookShortcut) {
    if (held >= 2 || best >= 7) choices = 2;
    if (held >= 3 || best >= 8) choices = 3;
  }
  const commit = (id: TruckCuisineId) => dispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: id });
  return <WheelOfCuisine choices={choices} onDone={commit} />;
}
