// ORDER 043 v3 §10 step 5 — the morning team panel.
//
// Visible during the morning phase. Lists the current team (roles,
// daily cost, remaining contract days) and offers four hire buttons
// (one per role). This is the decision surface §11 point 1 asks
// for — the team decision has to feel like a decision, not a fixed
// starting condition.
//
// Layout: top-left corner, out of the way of the DayActionBar
// (bottom-centre) and the top-right chrome. Non-modal — sits open
// while the player deliberates, closes when morning ends.
//
// Firing pays out the remaining contract days as a lump-sum buyout;
// this is shown in the button label so the cost is legible before
// the click, not after.

import { strings } from '../../content/strings';
import '../ui/screens/room.css';
import type { StaffRole } from '../types';
import { ROLE_DEFAULTS } from '../simulation/team';
import { wageFactor } from '../../sim/economy';
import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { day1Visibility, progression } from './progressionRules';

const HIRE_ROLES_FULL: readonly StaffRole[] = ['värd', 'servitör', 'kock', 'lärling'];
// ORDER 384A §4 (Anders 2026-12-11, A1) — foodtrucken har bara spelaren och en
// medhjälpare. Värd, servitör och sommelier hör hemma först i vinbaren och bistron.
// Provspel 2026-12-11: anställ-rutan vid foodtrucken erbjöd fyra roller.
const HIRE_ROLES_FOODTRUCK: readonly StaffRole[] = ['lärling'];

export function TeamPanel() {
  const sim = useSimState();
  const dispatch = useSimDispatch();

  // Morning-only. Show throughout the whole morning so the player
  // can hire before opening lunch or after skipping it (skip goes to
  // afternoon, so this closes then).
  if (sim.day.period !== 'morning') return null;
  // ORDER 384A §9 / 384B A1 (Anders 2026-12-11) — före provet (ingen verksamhet)
  // finns inget lag att visa. Panelen gör sig osynlig i stället för att visa en
  // tom ruta.
  if (!progression(sim).showTeam) return null;
  const hireRoles = sim.economy.businessClass === 'foodtruck' ? HIRE_ROLES_FOODTRUCK : HIRE_ROLES_FULL;

  const today = sim.day.dayNumber;
  // ORDER 313 §5 — kostnaden per kväll som ekonomin drar den (sim/economy.ts
  // dailyWagesSek: dagslönen gånger kvällens koncept).
  const f = wageFactor(sim);
  const krTonight = (dailyCost: number) => Math.round(dailyCost * f).toLocaleString('sv-SE');

  return (
    <div className="nx nxr-panel">
      <div className="nx-label">{strings.team.heading}</div>
      <div className="nx-small nx-muted nxr-body">{strings.team.body}</div>
      {sim.team.members.map((m) => {
        const remainingDays = Math.max(0, m.contractEndsDay - today);
        const buyout = remainingDays * m.dailyCost;
        const label = strings.team.roleLabel[m.role] + (m.isAgency ? strings.team.agencyTag : '');
        return (
          <div key={m.id} className="nxr-row" data-testid="team-row">
            <div style={{ flex: 1 }}>
              <div>{strings.team.row(label, krTonight(m.dailyCost), strings.team.gives[m.role])}</div>
              <div className="nxs-row-sub">{strings.team.contractUntil(m.contractEndsDay)}</div>
            </div>
            {/* ORDER 380D (Anders 2026-12-09) — Säg upp visas inte dag 1. Spelaren har inte
                sett laget arbeta och har inget att bedöma på. day1Rules.teamFireButton. */}
            {m.isAgency || !day1Visibility(sim).teamFireButton ? null : (
              <button
                type="button"
                className="nxr-fire"
                onClick={() =>
                  dispatch({ type: 'FIRE_TEAM_MEMBER', memberId: m.id })
                }
                title={
                  buyout > 0
                    ? `${strings.team.buyoutLabel} ${buyout} ${strings.team.kr}`
                    : ''
                }
              >
                {strings.team.fireButton}
                {buyout > 0
                  ? ` (${buyout} ${strings.team.kr})`
                  : ''}
              </button>
            )}
          </div>
        );
      })}

      <div className="nx-label nxr-group">{strings.team.hireHeading}</div>
      {hireRoles.map((role) => {
        const defaults = ROLE_DEFAULTS[role];
        return (
          <button
            key={role}
            type="button"
            className="nxs-list-row nxr-option"
            data-testid={`team-hire-${role}`}
            onClick={() => dispatch({ type: 'HIRE_TEAM_MEMBER', role })}
          >
            <div>{strings.team.row(strings.team.roleLabel[role], krTonight(defaults.dailyCost), strings.team.gives[role])}</div>
            <div className="nxs-row-sub">{strings.team.roleDescription[role]}</div>
          </button>
        );
      })}
    </div>
  );
}
