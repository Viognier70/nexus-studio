// ORDER 387 (Anders 2026-12-16, D14b §4) — morgonen före första kvällen för
// en nyöppnad foodtruck visar ForberedKvallen som over-läge med "Öppna för
// kvällen" som enda vägen vidare. Villkor: businessClass = foodtruck, namnet
// satt, minst morgon i period, inga färdiga kvällar än (eveningResults = 0).
// "Öppna för kvällen" dispatchar START_SERVICE via samma guard som
// DayActionBar — om lagret är kort öppnas samma frågekort som förut.

import { useSimState } from '../simulation/SimulationProvider';
import { useBusiness } from './BusinessContext';
import { ForberedKvallen } from './ForberedKvallen';
import { useOpenGuard } from '../ui/OpenGuard';

interface Props {
  onOpenBuy?: () => void;
  // ORDER 403 Del 0 (Anders 2026-12-20) — vägen ut ur prep-overlayn.
  onOpenBank?: () => void;
  onOpenHouse?: () => void;
}

export function FirstEveningPrepGate({ onOpenBuy, onOpenBank, onOpenHouse }: Props) {
  const sim = useSimState();
  const { hasName } = useBusiness();
  const guard = useOpenGuard(onOpenBuy ?? null);
  const open = sim.economy.businessClass === 'foodtruck'
    && hasName
    && sim.day.period === 'morning'
    && (sim.economy.eveningResults?.length ?? 0) === 0;
  if (!open) return null;
  return (
    <>
      <ForberedKvallen
        onOpen={() => guard.request()}
        onOpenBank={onOpenBank}
        onOpenHouse={onOpenHouse}
      />
      {guard.dialog}
    </>
  );
}
