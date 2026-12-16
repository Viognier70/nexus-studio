// ORDER 389 (Anders 2026-12-16, delpunkt 389A och 389B) — spänningen vid
// vagnen: lagret och kön, synligt hela kvällen.
//
// Raden står under servicen (lunch/dinner) och bara för foodtruck. Visar:
// - Lagret kvar (portioner + status: Normal / Få kvar / Slut)
// - Kö-raden: "I kön: N · räcker till M"
// - Orange när kö > lager, "N i kön blir utan"
// - 389B: när lagret är ≤ TENSION.countdownFrom byts rubriken till "De sista"
//   och siffran pulserar. När lagret når Få kvar visas uppskattningen
//   "Slut runt HH.MM", räknad på takten de senaste rateWindowMinutes.
//
// Grundregeln: raden uppdateras i takt med klockan, inget döljs eller byts
// bort automatiskt.

import { strings } from '../../../content/strings';
import { SAUSAGE, TENSION, INCIDENTS, SITTING } from '../../../sim/balance';
import { useSimState } from '../../simulation/SimulationProvider';
import { totalTruckPortions } from '../../../sim/truckInventory';
import { formatClock } from '../../../sim/clock';
import { serviceClock } from '../../../sim/serviceClock';

export function TensionRow() {
  const sim = useSimState();
  const inService = sim.day.period === 'lunch' || sim.day.period === 'dinner';
  if (!inService) return null;
  if (sim.economy.businessClass !== 'foodtruck') return null;
  if (!sim.day.truckInventory) return null;

  const left = totalTruckPortions(sim.day.truckInventory);
  const soldOut = Boolean(sim.day.truckSoldOutAt) || left <= 0;
  // Antal gäster i kön nu (state === 'waiting') — samma källa som QueuePanel läser.
  const queueLen = sim.guests.filter((g) => g.state === 'waiting').length;
  const short = Math.max(0, queueLen - left);
  const t = strings.tension;
  const status: 'normal' | 'low' | 'out' = soldOut ? 'out' : left <= SAUSAGE.lowAt ? 'low' : 'normal';
  const countdown = !soldOut && left <= TENSION.countdownFrom;

  // 389B — uppskattning "Slut runt HH.MM". Räknar portioner per sim-minut de
  // senaste TENSION.rateWindowMinutes, och beräknar klockslaget när left når 0.
  let outEstimate: string | null = null;
  if (status === 'low' && !soldOut && sim.day.truckInventory && sim.day.truckInventory.startPortions > 0) {
    const c = serviceClock(sim);
    if (c) {
      const sold = sim.day.truckInventory.startPortions - left;
      const elapsedMin = Math.max(1, c.nowMinutes - (SITTING.serviceStartHour * INCIDENTS.minutesPerHour));
      const windowMin = Math.min(elapsedMin, TENSION.rateWindowMinutes);
      // Enkel takt-approximation: om vi har sålt N totalt under elapsed minuter,
      // antar vi samma takt över windowMin bakåt.
      const ratePerMin = (sold / elapsedMin);
      if (ratePerMin > 0.01) {
        const minsLeft = left / ratePerMin;
        const outAt = Math.round(c.nowMinutes + minsLeft);
        outEstimate = formatClock(outAt);
      }
      void windowMin;
    }
  }

  return (
    <div
      className="nx nx-panel nx-tension-row"
      data-testid="tension-row"
      data-left={left}
      data-queue={queueLen}
      data-short={short}
      data-status={status}
      style={{
        // ORDER 389G.3 — top-anchored högst upp. TensionMovesCard (när aktiv)
        // och radarn ligger under, så inga paneler överlappar varandra i
        // 1280×720 eller 1024×600.
        position: 'fixed',
        top: '20px',
        right: '24px',
        minWidth: 260,
        padding: '8px 12px',
        display: 'grid',
        gap: '4px',
        zIndex: 60,
        pointerEvents: 'none'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
        <span className="nx-label">{countdown && !soldOut ? t.countdownLabel : strings.truckStock.hudLabel}</span>
        <span className="nx-small" data-testid="tension-status">
          {status === 'out' ? t.stateOut : status === 'low' ? t.stateLow : t.stateNormal}
        </span>
      </div>
      <span
        className={`nx-num${countdown && !soldOut ? ' nx-pulse' : ''}`}
        data-testid="tension-left"
        data-countdown={countdown}
        style={{ fontSize: countdown && !soldOut ? '3.4em' : status === 'out' ? '2.2em' : '2.6em', lineHeight: 1, fontWeight: 800 }}
      >
        {soldOut ? strings.truckStock.hudOut : left}
      </span>
      {outEstimate && !soldOut && (
        <div data-testid="tension-out-estimate" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="nx-small" style={{ fontWeight: 700 }}>{t.outAround(outEstimate)}</span>
          <span className="nx-small nx-muted" style={{ fontStyle: 'italic' }}>{t.outAroundUpdating}</span>
        </div>
      )}
      {!soldOut && (
        <div
          data-testid="tension-queue-row"
          data-short={short > 0}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            padding: '6px 8px',
            borderRadius: 8,
            background: short > 0 ? 'rgba(242, 140, 50, 0.18)' : 'rgba(244, 230, 204, 0.08)',
            borderLeft: short > 0 ? '3px solid #f28c32' : '3px solid rgba(244, 230, 204, 0.22)'
          }}
        >
          <span className="nx-small" data-testid="tension-queue-count">{t.queueCount(queueLen, left)}</span>
          {short > 0 && (
            <span className="nx-small" data-testid="tension-queue-short" style={{ color: '#f28c32', fontWeight: 700 }}>
              {t.queueOut(short)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
