// ORDER 360L §3 — wrapper som visar lyckohjulet när foodtrucken just har öppnats
// men köket inte är satt ännu. Räknar antal val efter medaljer och bästa provresultat
// (ORDER 360E §3).

import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { WheelOfCuisine } from './WheelOfCuisine';
import { countMedals } from '../../sim/ladder';
import type { TruckCuisineId } from '../../sim/balance';

export function WheelGate() {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  if (sim.economy.businessClass !== 'foodtruck') return null;
  if (sim.economy.foodtruckCuisine) return null;
  // Räkna val: medaljantal + bästa provresultat (6/7/8).
  const held = countMedals(sim);
  const best = sim.introduction?.bestExamCorrect ?? 6;
  let choices = 1;
  if (held >= 2 || best >= 7) choices = 2;
  if (held >= 3 || best >= 8) choices = 3;
  const commit = (id: TruckCuisineId) => dispatch({ type: 'SET_TRUCK_CUISINE', cuisineId: id });
  return <WheelOfCuisine choices={choices} onDone={commit} />;
}
