// ORDER 341 C (Anders 2026-10-23: "Flytta igen: spelaren kan flytta krogen till en annan lokal under säsongen mot
// inredningskostnad, med samma lokalval som vid övertagandet") — på morgonen: var krogen står, och knappen som öppnar
// lokalvalet (PremisesPicker, med hyran, inredningen och folket på torget). Flytten görs med MOVE_PREMISES
// (sim/ladder.ts movePremises); valet syns i världen när scenen monteras om i lokalens hus (StrategicApp.tsx).
import { useState } from 'react';
import { useLanguage } from '../../content/language';
import { t as tt, type StringKey } from '../../content/nexusStrings';
import { playerPremisesOf, type PremisesId } from '../../sim/districts';
import { canMovePremises } from '../../sim/ladder';
import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { NxButton } from '../ui/system/components';
import { PremisesPicker } from './PremisesPicker';

export function PremisesMove() {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  const here = playerPremisesOf(sim);
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<PremisesId>(here);
  if (sim.economy.businessClass !== 'vinbar' || sim.day.period !== 'morning') return null;
  const name = tt(lang, `premises.name.${here}` as StringKey);
  const can = canMovePremises(sim, pick);
  return (
    <div className="nxs-dark-box nxs-mt-24" data-testid="premises-move" data-premises={here} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
      <div className="nx-label" style={{ color: 'inherit' }}>{tt(lang, 'move.label')}</div>
      <p className="nx-body" style={{ margin: 0 }}>
        {tt(lang, 'move.here', { name })}
        {sim.economy.movedOnDay === sim.day.dayNumber && <> {tt(lang, 'move.moved')}</>}
      </p>
      {!open ? (
        <NxButton kind="secondary" testId="premises-move-open" onClick={() => { setPick(here); setOpen(true); }}>{tt(lang, 'move.open')}</NxButton>
      ) : (
        <>
          <PremisesPicker value={pick} onChange={setPick} />
          <p className="nx-small" style={{ margin: 0 }}>{tt(lang, 'move.note')}</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="nx-btn nx-btn-quiet" data-testid="premises-move-cancel" onClick={() => setOpen(false)}>{tt(lang, 'move.cancel')}</button>
            <NxButton testId="premises-move-confirm" disabled={can !== 'ok'} onClick={() => { dispatch({ type: 'MOVE_PREMISES', premises: pick }); setOpen(false); }}>{tt(lang, 'move.confirm')}</NxButton>
          </div>
        </>
      )}
    </div>
  );
}
