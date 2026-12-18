// ORDER 398 Del 4 (Anders 2026-12-18) — mounta BankBeskedPanel i morgonrutan
// bara när den har något att säga (needMedal, offerFoodtruck, offerShortcut).
// Visas inte när spelaren är i gång (operational).

import { useSimState } from '../simulation/SimulationProvider';
import { progression } from './progressionRules';
import { BankBeskedPanel } from './BankBeskedPanel';

export function MorningBankBesked() {
  const sim = useSimState();
  if (sim.day.period !== 'morning') return null;
  const p = progression(sim);
  if (p.bankState === 'operational') return null;
  return (
    <div style={{ padding: '12px 16px', display: 'grid', placeItems: 'center' }}>
      <BankBeskedPanel />
    </div>
  );
}
