// ORDER 389C (Anders 2026-12-16) — spelarens drag mitt i kvällen.
// Visas när kön är längre än lagret. Tre val, varje en gång per kväll.
// Form i D14c:s stil (varmt papper, guldkant); en egen brief kan komma.

import { strings } from '../../../content/strings';
import { TENSION, CLOCK } from '../../../sim/balance';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { totalTruckPortions, truckPackDetails } from '../../../sim/truckInventory';

export function TensionMovesCard() {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const inService = sim.day.period === 'lunch' || sim.day.period === 'dinner';
  if (!inService) return null;
  if (sim.economy.businessClass !== 'foodtruck') return null;
  if (!sim.day.truckInventory) return null;

  const left = totalTruckPortions(sim.day.truckInventory);
  const soldOut = Boolean(sim.day.truckSoldOutAt) || left <= 0;
  const queueLen = sim.guests.filter((g) => g.state === 'waiting').length;
  const short = Math.max(0, queueLen - left);
  // Visas bara när valen är möjliga: kön längre än lagret, inte sålt slut än.
  if (short <= 0 || soldOut) return null;

  const t = strings.tension.moves;
  const moves = sim.day.tensionMoves ?? {};
  const smallPack = truckPackDetails('small');
  const rushCost = Math.round(smallPack.costSek * TENSION.rushBuyPriceK);
  const kr = (n: number) => Math.round(n).toLocaleString('sv-SE').replace(/,/g, ' ');

  return (
    <div
      className="nx nx-tension-moves"
      data-testid="tension-moves"
      style={{
        // ORDER 389G.3 (Anders 2026-12-16) — top-anchored under TensionRow
        // (top=20, h~250). Smalare bredd (260) så radarn (w=150, right=24)
        // kan ligga bredvid utan visuell överlapp. Testat i 1280×720.
        position: 'fixed',
        top: '280px',
        right: '24px',
        width: 260,
        padding: '12px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        zIndex: 60,
        background: '#f5ead5',
        color: '#2a1c13',
        borderRadius: 14,
        border: '2px solid #d7a24c',
        boxShadow: '0 1.2em 3em rgba(0,0,0,.45)',
        fontFamily: "'Figtree', system-ui, sans-serif",
        pointerEvents: 'auto'
      }}
    >
      <span style={{ fontWeight: 800, fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8a6224' }}>
        {t.heading}
      </span>

      <TensionMoveButton
        disabled={!!moves.rushBuyAt || sim.cash < rushCost}
        done={!!moves.rushBuyAt}
        label={t.rushBuy}
        sub={t.rushBuySub(smallPack.portions, kr(rushCost))}
        onClick={() => dispatch({ type: 'TENSION_RUSH_BUY' })}
        testid="tension-rush-buy"
      />
      <TensionMoveButton
        disabled={!!moves.tellQueueAt}
        done={!!moves.tellQueueAt}
        label={t.tellQueue}
        sub={t.tellQueueSub}
        onClick={() => dispatch({ type: 'TENSION_TELL_QUEUE' })}
        testid="tension-tell-queue"
      />
      <TensionMoveButton
        disabled={!!moves.halfPortionAt}
        done={!!moves.halfPortionAt}
        label={t.halfPortion}
        sub={t.halfPortionSub}
        onClick={() => dispatch({ type: 'TENSION_HALF_PORTION' })}
        testid="tension-half-portion"
      />
      {/* Ljud-flagga: 389B ljudraden saknar system-koppling. Renderas inte här. */}
      {void CLOCK /* satisfy linter */}
    </div>
  );
}

interface MoveBtnProps {
  disabled: boolean;
  done: boolean;
  label: string;
  sub: string;
  onClick: () => void;
  testid: string;
}

function TensionMoveButton({ disabled, done, label, sub, onClick, testid }: MoveBtnProps) {
  const t = strings.tension.moves;
  return (
    <button
      type="button"
      data-testid={testid}
      data-done={done}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        alignItems: 'flex-start',
        padding: '8px 12px',
        border: 0,
        borderRadius: 10,
        background: done ? '#e9d5b2' : '#efc75e',
        color: '#2a1c13',
        fontFamily: 'inherit',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled && !done ? 0.5 : 1,
        textAlign: 'left',
        boxShadow: done ? 'none' : '0 0.4em 1em rgba(0,0,0,.25)'
      }}
    >
      <span style={{ fontWeight: 800, fontSize: 15 }}>
        {label}{done ? ` · ${t.used}` : ''}
      </span>
      <span style={{ fontSize: 12, color: '#4a3a2c', lineHeight: 1.25 }}>{sub}</span>
    </button>
  );
}
