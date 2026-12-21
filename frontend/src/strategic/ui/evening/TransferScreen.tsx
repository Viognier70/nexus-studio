// ORDER 290 — skärmen efter servicen (Designs leverans serviceläget
// 2026-09-30 §4, skärm 5 och 6; Vision Owner: "Efter servicen visas
// täckningsbidrag, täckningsgrad och kvällens resultat. Resultatet förs till
// företagskontot, eller dras från det vid förlust. Det ska synas som en
// överföring. Prognos: Med det här konceptet klarar du dig {weeks} veckor").
//
// Pappret till vänster räknar uppifrån: försäljning, råvaror,
// täckningsbidrag, täckningsgrad, resten av insatsen och kvällens resultat.
// Panelen till höger är överföringen: stapeln en sista gång, kvällskassan och
// företagskontot. Knappen flyttar kvällskassan till kontot, och personal, DJ
// och kompetens dras i samma steg; kontot räknas upp (eller ned) och knappen
// byter till Till kvällens resultat. Förlust är aldrig rött.
//
// Talen läses ur day.transfer (eveningEconomy.ts eveningTransfer, satt när
// servicen stängde) och prognosen ur forecastWeeks.

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowRightLeft } from 'lucide-react';
import { t as tt } from '../../../content/nexusStrings';
import { strings } from '../../../content/strings';
import { useLanguage } from '../../../content/language';
import type { SimulationState } from '../../types';
import { NxButton, NxScreen } from '../system/components';
import { formatSek } from '../CashCounter';
import { countTo, popIn, type Counter } from '../juice/juice';
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion';
import { forecastWeeks } from '../../simulation/eveningEconomy';
import { weeklyTargetSek } from '../../../sim/economy';
import { formatClock } from '../../../sim/incidents';
import { CLOCK, ECOLOGICAL, INCIDENTS, SITTING, TRUCK_WASTE, SHORT_DATE } from '../../../sim/balance';
import { kitchenPercent, truckPackDetails } from '../../../sim/truckInventory';
import { cachedBusinessValue, type BusinessValue } from '../../economy/businessValue';
import { play } from '../sound/sound';
import '../service/service.css';

const OVERSHOOT = 1.3;

export function TransferScreen({ sim, onContinue }: { sim: SimulationState; onContinue: () => void }) {
  const tr = sim.day.transfer!;
  const lang = useLanguage();
  const still = usePrefersReducedMotion();
  const locale = lang === 'sv' ? 'sv-SE' : 'en-GB';
  const rootRef = useRef<HTMLDivElement>(null);
  const tillRef = useRef<HTMLSpanElement>(null);
  const accountRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState<string | null>(null);
  const weeks = forecastWeeks(sim);
  const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}${formatSek(Math.abs(v))}`;
  const pct = (v: number) => `${(v * 100).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
  const loss = tr.resultSek < 0;
  const target = weeklyTargetSek(sim.economy.businessClass);
  const weekSek = Math.round(sim.revenue - sim.economy.weekRevenueStartSek);
  useEffect(() => {
    (rootRef.current?.querySelectorAll('[data-pop]') ?? []).forEach((el, i) => popIn(el, still ? 0 : i * 110));
    if (tillRef.current) tillRef.current.textContent = formatSek(tr.revenueSek);
    if (accountRef.current) accountRef.current.textContent = formatSek(tr.accountBeforeSek);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tr.dayNumber]);
  const transfer = () => {
    if (done) return;
    // Klockan efter stängning, som servicens klocka visar den (ServiceClock).
    setDone(formatClock(SITTING.serviceStartHour * INCIDENTS.minutesPerHour + CLOCK.cells * CLOCK.cellMinutes + CLOCK.pickupAfterCloseMinutes));
    const till: Counter = { value: tr.revenueSek, shown: tr.revenueSek, paint: (v) => { if (tillRef.current) tillRef.current.textContent = formatSek(v); } };
    const acc: Counter = { value: tr.accountBeforeSek, shown: tr.accountBeforeSek, paint: (v) => { if (accountRef.current) accountRef.current.textContent = formatSek(v); } };
    countTo(till, 0, { ticks: 10, pop: tillRef.current });
    countTo(acc, tr.accountAfterSek, { ticks: 12, pop: accountRef.current, big: true });
    play('pay');
  };
  const fill = tr.breakEvenSek > 0 ? Math.min(1, tr.revenueSek / (tr.breakEvenSek * OVERSHOOT)) : 0;
  const over = tr.breakEvenSek > 0 && tr.revenueSek >= tr.breakEvenSek;
  // ORDER 384A §1 (Anders 2026-12-11) — extrapersonalen (agency) på egen rad under
  // Personal, så spelaren ser vad en inringd medhjälpare kostade. Visas bara när rost > 0.
  const restRows: { key: string; label: string; sub: string; sek: number }[] = [
    { key: 'staff', label: tt(lang, 'cost.staff'), sub: tt(lang, 'cost.staff.sub', { n: tr.staffOnShift }), sek: tr.rest.staff },
    { key: 'agency', label: tt(lang, 'cost.agency'), sub: tt(lang, 'cost.agency.sub'), sek: tr.rest.agency },
    { key: 'dj', label: tt(lang, 'cost.dj'), sub: tt(lang, 'cost.dj.sub'), sek: tr.rest.dj },
    { key: 'investments', label: strings.stake.lines.investments, sub: '', sek: tr.rest.investments },
    { key: 'incidents', label: strings.transfer.incidents, sub: '', sek: tr.rest.incidents },
    { key: 'waste', label: strings.transfer.waste, sub: '', sek: tr.rest.waste }
  ].filter((r) => r.key === 'staff' || r.sek !== 0);
  return (
    <NxScreen testId="screen-T2" label={tt(lang, 'settle.title')} className="nx-transfer-screen">
      <div className="nx-settle" ref={rootRef}>
        <section className="nx-paper nx-settle-paper" data-testid="transfer-rows">
          <div className="nx-label">{tt(lang, 'settle.kicker')}</div>
          <h1 className="nx-heading nx-settle-title">{tt(lang, 'settle.title')}</h1>
          <div className="nx-settle-row" data-pop>
            <span className="nx-settle-sign" />
            <span><strong>{tt(lang, 'settle.sales')}</strong><span className="nx-small">{tt(lang, 'settle.sales.sub', { n: tr.bills })}</span></span>
            <span className="nx-num nx-settle-sek" data-testid="transfer-revenue" data-value={tr.revenueSek}>{formatSek(tr.revenueSek)}</span>
          </div>
          <div className="nx-settle-row" data-pop>
            <span className="nx-settle-sign">−</span>
            <span><strong>{tt(lang, 'settle.food')}</strong><span className="nx-small">{tt(lang, 'settle.food.sub')}</span></span>
            <span className="nx-num nx-settle-sek">{formatSek(tr.variableSek)}</span>
          </div>
          <div className="nx-settle-cm" data-pop>
            <div>
              <div className="nx-label">{tt(lang, 'settle.cm')}</div>
              <div className="nx-num nx-settle-big" data-testid="transfer-contribution" data-value={tr.contributionSek}>{formatSek(tr.contributionSek)}</div>
              <div className="nx-small">{tt(lang, 'settle.cm.sub')}</div>
            </div>
            <div>
              <div className="nx-label">{tt(lang, 'settle.cmr')}</div>
              <div className="nx-num nx-settle-big" data-testid="transfer-ratio" data-value={tr.contributionRatio}>{pct(tr.contributionRatio)}</div>
              <span className="nx-settle-ratio"><span style={{ width: `${Math.max(0, Math.min(1, tr.contributionRatio)) * 100}%` }} /></span>
              <div className="nx-small">{tt(lang, 'settle.cmr.sub', { n: Math.round(Math.max(0, tr.contributionRatio) * 100) })}</div>
            </div>
          </div>
          <div className="nx-label nx-settle-rest">{tt(lang, 'settle.rest')}</div>
          {restRows.map((r) => (
            <div key={r.key} className="nx-settle-row nx-settle-row-small" data-pop data-testid={`transfer-rest-${r.key}`} data-value={r.sek}>
              <span className="nx-settle-sign">{r.sek < 0 ? '+' : '−'}</span>
              <span><strong>{r.label}</strong> <span className="nx-small">{r.sub}</span></span>
              <span className="nx-num nx-settle-sek">{formatSek(Math.abs(r.sek))}</span>
            </div>
          ))}
          {/* ORDER 390 k5 §5 (Anders 2026-12-16) — bokslutets kort-datum-rad.
              Fakta i samma ton. Ljusgul bakgrund via data-testid i D16 bild 06/07. */}
          {sim.economy.businessClass === 'foodtruck' && (sim.day.shortDatePurchasedPortions ?? 0) > 0 && (() => {
            const purchased = sim.day.shortDatePurchasedPortions ?? 0;
            const sold = sim.day.shortDateSoldPortions ?? 0;
            const waste = sim.day.shortDateWastedPortions ?? 0;
            const price = truckPackDetails('large').perPortionSek * (1 - SHORT_DATE.discount);
            // ORDER 392 del 1 — en fast bonus per sålt parti (ECOLOGICAL.shortDateRescueBonus),
            // inte per portion.
            const ecoDelta = sold > 0 ? ECOLOGICAL.shortDateRescueBonus : 0;
            const feeSek = Math.round(waste * truckPackDetails('large').perPortionSek * TRUCK_WASTE.feeShareOfGoods);
            const b = strings.d16.bokslut;
            return (
              <div className="nx-settle-row nx-settle-row-small" data-pop data-testid="transfer-shortdate" data-sold={sold} data-waste={waste}
                style={{ background: '#fff5c9', padding: '6px 8px', borderRadius: '4px' }}
              >
                <span className="nx-settle-sign" />
                <span>
                  <strong>{b.shortDate}</strong>{' '}
                  {waste > 0
                    ? <span className="nx-small">{b.shortDateWaste(waste, formatSek(feeSek), ecoDelta.toFixed(2))}</span>
                    : <span className="nx-small">{b.shortDateSold(sold, purchased, ecoDelta.toFixed(2))}</span>
                  }
                  <span className="nx-small" style={{ display: 'block', opacity: 0.75 }}>
                    {waste > 0
                      ? b.shortDateWasteSub(sold, waste, Math.round(price).toString())
                      : b.shortDateSoldSub(Math.round(price).toString())}
                  </span>
                </span>
                <span />
              </div>
            );
          })()}
          {/* ORDER 390 k5 §5 — gårdagens bröd, antal portioner serverade. */}
          {sim.economy.businessClass === 'foodtruck' && (sim.day.staleBreadServed ?? 0) > 0 && (
            <div className="nx-settle-row nx-settle-row-small" data-pop data-testid="transfer-stale-bread" data-value={sim.day.staleBreadServed}>
              <span className="nx-settle-sign" />
              <span><span className="nx-small">{strings.d16.bokslut.stale(sim.day.staleBreadServed ?? 0)}</span></span>
              <span />
            </div>
          )}
          {/* ORDER 390 k5 §5 — köksprocent, varor delat med intäkt, mot målet. */}
          {sim.economy.businessClass === 'foodtruck' && tr.revenueSek > 0 && (() => {
            const consumed = sim.day.truckInventory?.servedCostSek ?? 0;
            const wasteGoods = sim.lastTruckWaste && sim.lastTruckWaste.dayNumber === sim.day.dayNumber ? (sim.lastTruckWaste.wastedGoodsSek ?? 0) : 0;
            const kp = kitchenPercent(consumed, tr.wasteFeeSek, wasteGoods, tr.revenueSek);
            const over = kp > TRUCK_WASTE.kitchenPercentTarget;
            const b = strings.d16.bokslut;
            return (
              <div className="nx-settle-row nx-settle-row-small" data-pop data-testid="transfer-kitchen" data-over={over} data-value={kp}
                style={over ? { color: '#c86a2a' } : undefined}
              >
                <span className="nx-settle-sign" />
                <span>
                  <strong>{b.kitchen}</strong>{' '}
                  <span className="nx-num">{pct(kp)}</span>
                  <span className="nx-small" style={{ marginLeft: '6px' }}>{b.kitchenSub}</span>
                  <span className="nx-settle-ratio" style={{ display: 'block', marginTop: '4px' }}>
                    <span style={{ width: `${Math.min(100, kp * 100 * (1 / 0.6))}%`, background: over ? '#d7761f' : undefined }} />
                  </span>
                </span>
                <span className="nx-small">{over ? b.kitchenOver : b.kitchenUnder}</span>
              </div>
            );
          })()}
          {/* ORDER 393 Del 1 (Anders 2026-12-17) — gäster som valde en konkurrent.
              Fakta i samma ton, ingen varning. switchedFromPlayer räknas i reducern
              via tickVillageWalkers (unik walker, inte per-switch). */}
          {sim.economy.businessClass === 'foodtruck' && (sim.day.switchedFromPlayer ?? 0) > 0 && (
            <div className="nx-settle-row nx-settle-row-small" data-pop data-testid="transfer-switched-to-rival" data-value={sim.day.switchedFromPlayer}>
              <span className="nx-settle-sign" />
              <span>
                <strong>{lang === 'sv' ? 'Valde en konkurrent' : 'Chose a competitor'}</strong>{' '}
                <span className="nx-num">{sim.day.switchedFromPlayer}</span>
                <span className="nx-small" style={{ marginLeft: '6px' }}>
                  {lang === 'sv' ? 'planerade till oss men valde en annan vagn/krog' : 'planned to us but chose another truck/restaurant'}
                </span>
              </span>
              <span />
            </div>
          )}
          {/* ORDER 392 del 1 — kvällens svinnandel som fakta-rad bredvid köksprocenten. */}
          {sim.economy.businessClass === 'foodtruck' && sim.day.wasteShare !== undefined && (
            <div className="nx-settle-row nx-settle-row-small" data-pop data-testid="transfer-waste-share" data-value={sim.day.wasteShare}>
              <span className="nx-settle-sign" />
              <span>
                <strong>{lang === 'sv' ? 'Svinnandel' : 'Waste share'}</strong>{' '}
                <span className="nx-num">{pct(sim.day.wasteShare)}</span>
                <span className="nx-small" style={{ marginLeft: '6px' }}>
                  {lang === 'sv' ? 'kr slängt delat med kr förbrukat + slängt' : 'SEK wasted / consumed + wasted'}
                </span>
              </span>
              <span />
            </div>
          )}
          {/* ORDER 388 C + ORDER 396 Del 4 — platsens bidrag som en rad under
              Hållbarheten. Fakta om vad som växte den kvällen på platsen. */}
          {sim.economy.businessClass === 'foodtruck' && sim.economy.truckSpot && (() => {
            const spot = sim.economy.truckSpot;
            const switched = sim.day.switchedToPlayer ?? 0;
            const switchedAway = sim.day.switchedFromPlayer ?? 0;
            const satisfaction = (sim.day.seatedTonight ?? 0) > 0 ? (sim.day.contentTonight ?? 0) / (sim.day.seatedTonight ?? 1) : 0;
            let effect = '';
            if (spot === 'prastgatan') effect = lang === 'sv' ? `ryktet spreds (×1,5)` : `word spread (×1.5)`;
            else if (spot === 'magasinsgatan') effect = lang === 'sv' ? `stamgäster står kvar` : `regulars stay`;
            else if (spot === 'campus' && satisfaction >= 0.7) effect = lang === 'sv' ? `evidens i portfolion` : `evidence in portfolio`;
            else if (spot === 'gastgivaregarden') effect = lang === 'sv' ? `recensioner väger tungt (×1,5)` : `reviews weigh heavily (×1.5)`;
            else if (spot === 'sjon') effect = lang === 'sv' ? `fler gäster vid vattnet` : `more guests by the water`;
            else effect = lang === 'sv' ? `flödet genom byn` : `the village flow`;
            void switched; void switchedAway;
            const spotLabels: Record<string, string> = {
              torget: 'Torget', prastgatan: 'Prästgatan', magasinsgatan: 'Magasinsgatan',
              campus: 'Campus', sjon: 'Sjön', gastgivaregarden: 'Gästgivaregården'
            };
            return (
              <div className="nx-settle-row nx-settle-row-small" data-pop data-testid="transfer-district-capital" data-spot={spot}>
                <span className="nx-settle-sign" />
                <span>
                  <strong>{spotLabels[spot] ?? spot}:</strong>{' '}
                  <span className="nx-small">{effect}</span>
                </span>
                <span />
              </div>
            );
          })()}
          <div className="nx-settle-result" data-pop data-tone={loss ? 'lost' : 'won'}>
            <span><strong className="nx-heading">{tt(lang, 'settle.result')}</strong><span className="nx-small">{tt(lang, 'settle.result.sub')}</span></span>
            <span className="nx-num nx-settle-result-sek" data-testid="transfer-result" data-value={tr.resultSek}>{signed(tr.resultSek)}</span>
          </div>
          {/* ORDER 291 — kurserna är investeringar, inte kvällens kostnad (Vision Owner 2026-09-30). */}
          {tr.coursesSek > 0 && (
            <div className="nx-settle-row nx-settle-row-small" data-testid="transfer-courses" data-value={tr.coursesSek}>
              <span className="nx-settle-sign">−</span>
              <span><strong>{strings.transfer.courses}</strong> <span className="nx-small">{strings.transfer.coursesSub}</span></span>
              <span className="nx-num nx-settle-sek">{formatSek(tr.coursesSek)}</span>
            </div>
          )}
          <BusinessValueRow sim={sim} />
        </section>
        <section className="nx-panel nx-settle-transfer" data-testid="transfer-move" data-value={tr.transferSek} data-done={!!done}>
          <div className="nx-label">{tt(lang, 'settle.transfer.kicker')}</div>
          <h2 className="nx-heading" style={{ margin: 0 }}>{tt(lang, 'settle.transfer.title')}</h2>
          <span className="nx-till-bar" data-over={over}>
            <span className="nx-till-fill" style={{ width: `${fill * 100}%` }} />
            {tr.breakEvenSek > 0 && <span className="nx-till-line" style={{ left: `${100 / OVERSHOOT}%` }} />}
          </span>
          {tr.passedAt && <div className="nx-small" style={{ fontWeight: 700 }} data-testid="transfer-passed">{tt(lang, 'serviceMode.passedAt', { time: tr.passedAt })}</div>}
          <div className="nx-settle-boxes">
            <div className="nx-settle-box">
              <div className="nx-label">{tt(lang, 'serviceMode.till')}</div>
              <span ref={tillRef} className="nx-num nx-settle-box-sek" data-testid="transfer-till" />
            </div>
            <ArrowRight size={22} aria-hidden className="nx-settle-arrow" />
            <div className="nx-settle-box" data-glow={!!done}>
              <div className="nx-label">{tt(lang, 'settle.account')}</div>
              <span ref={accountRef} className="nx-num nx-settle-box-sek" data-testid="transfer-account" data-value={tr.accountAfterSek} />
              {done && <span className="nx-small" style={{ fontWeight: 700 }} data-testid="transfer-vs-morning">{tt(lang, 'settle.vsMorning', { n: signed(tr.accountAfterSek - tr.accountMorningSek) })}</span>}
            </div>
          </div>
          <dl className="nx-settle-flow" data-done={!!done}>
            <div><dt>{tt(lang, 'settle.flow.in')}</dt><dd className="nx-num">{signed(tr.revenueSek)}</dd></div>
            <div><dt>{tt(lang, 'settle.flow.out')}</dt><dd className="nx-num">{signed(-tr.fixedSek)}</dd></div>
            <div><dt>{tt(lang, 'settle.flow.morning')}</dt><dd className="nx-num">{signed(-tr.variableSek)}</dd></div>
            <div className="nx-settle-flow-net"><dt>{tt(lang, 'settle.flow.net')}</dt><dd className="nx-num">{signed(tr.resultSek)}</dd></div>
            {tr.coursesSek > 0 && <div><dt>{strings.transfer.courses}</dt><dd className="nx-num">{signed(-tr.coursesSek)}</dd></div>}
          </dl>
          <p className="nx-small" style={{ margin: 0 }}>{loss ? tt(lang, 'settle.loss.note') : tt(lang, 'settle.transfer.note')}</p>
          <div className="nx-settle-mentor">
            <span className="nx-settle-avatar" aria-hidden>IM</span>
            <p style={{ margin: 0 }}>{tt(lang, 'settle.mentor')}</p>
          </div>
          <p className="nx-body nx-transfer-forecast" data-testid="transfer-forecast" data-weeks={weeks ?? 'season'}>{weeks === null ? strings.transfer.forecastSeason : strings.transfer.forecastWeeks(weeks)}</p>
          {/* ORDER 296 — veckans intäkt mot bankens veckomål (balance.ts RISK). */}
          {target > 0 && (
            <p className="nx-small" style={{ margin: 0 }} data-testid="transfer-week-target" data-hit={weekSek >= target}>
              {tt(lang, 'risk.week.progress', { n: formatSek(weekSek), target: formatSek(target) })}
            </p>
          )}
          {done && <div className="nx-small" data-testid="transfer-done">{tt(lang, loss ? 'settle.loss.done' : 'settle.transfer.done', { time: done })}</div>}
          {done ? (
            <NxButton testId="transfer-continue" onClick={onContinue}>{tt(lang, 'settle.next')}</NxButton>
          ) : (
            <button type="button" className="nx-btn nx-btn-primary nx-settle-do" data-testid="transfer-do" onClick={transfer}>
              {/* ORDER 291 — knappen visar kvällens resultat, inte kvällskassan. */}
              {/* ORDER 296 — vid förlust: "Dras från kontot", inte "För över". */}
              <span>{loss ? tt(lang, 'settle.loss.do', { n: signed(tr.resultSek) }) : tt(lang, 'settle.transfer.do', { n: signed(tr.resultSek) })}</span>
              <ArrowRightLeft size={20} aria-hidden />
            </button>
          )}
        </section>
      </div>
    </NxScreen>
  );
}

/**
 * ORDER 403 Del 1C (Anders 2026-12-20) — bokslutets rad för verksamhetens
 * värde. Räknas en gång efter servicekvällen (cachad i state.economy.
 * lastBusinessValue från reducer CLOSE_SERVICE). Klick öppnar uppdelningen:
 * tillgångar, goodwill, normal veckovinst, multipeln + fyra delar, samt
 * kvällens TB/TG/rörelseresultat.
 */
function BusinessValueRow({ sim }: { sim: SimulationState }) {
  const [open, setOpen] = useState(false);
  const v: BusinessValue = cachedBusinessValue(sim);
  // Diff mot i går: hitta senaste cachade värde före detta (ej enkel i state —
  // visas som absolut tal nu; +/− mot i går kräver ytterligare history).
  const kr = (n: number) => formatSek(n);
  return (
    <div
      className="nx-settle-row nx-settle-row-small"
      data-pop
      data-testid="transfer-business-value"
      data-value={v.totalSek}
      style={{ background: '#f5ead5', padding: '8px 10px', borderRadius: '4px', cursor: 'pointer' }}
      onClick={() => setOpen(!open)}
      role="button"
      aria-expanded={open}
    >
      <span className="nx-settle-sign" />
      <span>
        <strong>Verksamhetens värde i kväll</strong>{' '}
        <span className="nx-num nx-accent-text" data-testid="transfer-bv-total">{kr(v.totalSek)}</span>
        {open && (
          <div style={{ marginTop: 8, fontSize: '0.9em', display: 'grid', gap: 2 }} data-testid="transfer-bv-detail">
            <div>Tillgångar: <span className="nx-num">{kr(v.assetsSek)}</span></div>
            <div>Goodwill: <span className="nx-num">{kr(v.goodwillSek)}</span></div>
            <div>Normal veckovinst: <span className="nx-num">{kr(v.normalWeeklyResultSek)}</span></div>
            <div>Multipel: <span className="nx-num">{v.multiplier.toFixed(2)} veckor</span></div>
            <div style={{ paddingLeft: 12, fontSize: '0.9em', opacity: 0.8 }}>
              Bas: {v.multiplierParts.base} · rykte: {v.multiplierParts.reputation} · TG: {v.multiplierParts.tg} · stabilitet: {v.multiplierParts.stability}
            </div>
            <div style={{ marginTop: 4 }}>
              Kvällen: TB {kr(sim.day.transfer?.contributionSek ?? 0)} · TG {((sim.day.transfer?.contributionRatio ?? 0) * 100).toFixed(1)} % · resultat {kr(sim.day.transfer?.resultSek ?? 0)}
            </div>
          </div>
        )}
      </span>
      <span className="nx-small">{open ? '▲' : '▼'}</span>
    </div>
  );
}
