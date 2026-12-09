// ORDER 360R — foodtruckens lager under servicen (synligt vid luckan):
// "Lagret: N portioner" medan vagnen säljer, "Vagnen stängd" när allt är slut.
// Render:as under servicen (lunch/dinner) och bara för foodtruck.

import { strings } from '../../../content/strings';
import { useSimState } from '../../simulation/SimulationProvider';
import { totalTruckPortions } from '../../../sim/truckInventory';

export function TruckStockHud() {
  const sim = useSimState();
  const inService = sim.day.period === 'lunch' || sim.day.period === 'dinner';
  if (!inService) return null;
  if (sim.economy.businessClass !== 'foodtruck') return null;
  if (!sim.day.truckInventory) return null;
  const left = totalTruckPortions(sim.day.truckInventory);
  const soldOut = Boolean(sim.day.truckSoldOutAt) || left <= 0;
  return (
    <div className="nx nx-panel" data-testid="truck-stock-hud" data-left={left} data-sold-out={soldOut}
      style={{
        position: 'absolute',
        top: '110px',
        right: '24px',
        padding: '10px 14px',
        display: 'grid',
        gap: '4px',
        zIndex: 33
      }}
    >
      <span className="nx-label" style={{ color: 'inherit' }}>{strings.truckStock.hudLabel}</span>
      <span className="nx-num" data-testid="truck-stock-hud-value">
        {soldOut ? strings.truckStock.hudOut : left}
      </span>
      {!soldOut && (
        <span className="nx-small" data-testid="truck-stock-hud-started">
          {strings.truckStock.inStock(left)}
        </span>
      )}
    </div>
  );
}
