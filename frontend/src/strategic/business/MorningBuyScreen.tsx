// ORDER 280 — morgonens inköp enligt Designs M1 (leveransen kassan och
// kvällen; Vision Owner 2026-09-29: "Använd juice.ts och skärmarna M1–K1").
//
// Två spalter, Meny och Dryckeslista, och en högerspalt med dagens inköp,
// täckningen och knappen som öppnar dörrarna. Varje rad har [−] antal [+]
// i 56 px rutor. + köper ett parti (5 portioner eller 2 flaskor) och en
// lapp med beloppet flyger från knappen till kassan, som räknas ner först
// när lappen landat. − lämnar tillbaka ett parti till inköpspriset.
// Räcker inte kassan (med kreditramen, golvet) skakar kassarutan och
// ingenting köps; finns inget att lämna tillbaka skakar knappen.
// HUD:en (klockan, kassan, krediterna) ligger över skärmen.

import { useRef, useState } from 'react';
import { strings } from '../../content/strings';
import { creditLineSek } from '../../sim/economy';
import { doorsOpenMinutes, formatClock } from '../../sim/clock';
import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { itemsCostSek, packagesFor } from '../simulation/packages';
import { misePlan } from '../../sim/miseEnPlace';
import { MISE_EN_PLACE } from '../../sim/balance';
import { t as tt } from '../../content/nexusStrings';
import { billAboveVinbarPct } from './bistroPrices';
import { baseItemsFor, coverage, morningRows, spentTodaySek, stockValueSek, type DishRow, type DrinkRow } from '../simulation/morningBuy';
import { ITEM_BATCH, PRICE_BAND } from '../../sim/balance';
import { priceBandSek, dishPrice } from '../../sim/pricing';
import { MorningActivityPanel } from './MorningActivityPanel';
import { stockReadiness } from '../simulation/stockPackages';
import { NxButton, NxLabel, u } from '../ui/system/components';
import { formatSek } from '../ui/CashCounter';
import { shake } from '../ui/juice/juice';
import { flyTo, targetElement } from '../ui/juice/fx';
import '../ui/screens/screens.css';
import { numberLocale, useLanguage } from '../../content/language';
import { useOpenGuard } from '../ui/OpenGuard';

const T = strings.morningBuy;
const BOX = u(52);

function Stepper({ id, qty, unit, name, onLess, onMore }: { id: string; qty: number; unit: string; name: string; onLess: (el: HTMLElement) => void; onMore: (el: HTMLElement) => void }) {
  const lessRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  // ORDER 285 — runda plus och minus, minst 36 px (Designs inköpen).
  const btn: React.CSSProperties = { width: `max(36px, ${BOX})`, height: `max(36px, ${BOX})`, minWidth: 0, padding: 0, display: 'grid', placeItems: 'center', fontSize: u(28), fontWeight: 800, cursor: 'pointer', borderRadius: 999, justifyContent: 'center' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: u(14) }}>
      <button ref={lessRef} type="button" className="nx-btn nx-btn-secondary" style={btn} aria-label={T.less(name)} data-testid={`buy-less-${id}`} onClick={() => lessRef.current && onLess(lessRef.current)}>
        <span>−</span>
      </button>
      <div style={{ textAlign: 'center', minWidth: u(52) }}>
        <div className="nx-num" style={{ fontSize: u(34), lineHeight: 1 }} data-testid={`buy-qty-${id}`}>{qty}</div>
        <div className="nx-label" style={{ fontSize: `max(12px, ${u(14)})`, letterSpacing: '0.06em' }}>{unit}</div>
        {/* ORDER 318 — talet är dagens inköp; lagret står under varans namn. */}
        <div className="nx-label" style={{ fontSize: `max(12px, ${u(12)})`, letterSpacing: '0.04em', opacity: 0.75 }}>{T.today}</div>
      </div>
      <button ref={moreRef} type="button" className="nx-btn nx-btn-primary nxs-buy-more" style={{ ...btn, background: 'var(--w-ink)', color: 'var(--w-paper)' }} aria-label={T.more(name)} data-testid={`buy-more-${id}`} onClick={() => moreRef.current && onMore(moreRef.current)}>
        <span>+</span>
      </button>
    </div>
  );
}

export function MorningBuyScreen({ open, onClose }: { open: boolean; onClose: () => void }) {
  // ORDER 296 — "Köp råvaror" stannar kvar i inköpen (hooken före de tidiga returerna).
  const guard = useOpenGuard(() => {});
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  const [notice, setNotice] = useState<string | null>(null);
  if (!open || sim.day.period !== 'morning' || !packagesFor(sim.economy.businessClass)) return null;
  const { dishes, drinks } = morningRows(sim);
  const cov = coverage(sim);
  const spent = spentTodaySek(sim);
  const readiness = stockReadiness(sim);
  const prep = misePlan(sim);


  const buy = (items: Record<string, number>, from: HTMLElement, discount = 1) => {
    const cost = itemsCostSek(items) * discount;
    if (sim.cash - cost < -creditLineSek(sim)) {
      shake(targetElement('cash'), 12);
      setNotice(T.notEnough);
      return;
    }
    setNotice(null);
    dispatch({ type: 'BUY_ITEMS', items, discount });
    flyTo('cash', from, strings.money.minus(Math.round(cost).toLocaleString(numberLocale())), -cost, { bg: 'var(--nx-accent)' });
  };
  const giveBack = (items: Record<string, number>, have: number, from: HTMLElement) => {
    if (have <= 0) { shake(from, 6); return; }
    const refund = itemsCostSek(Object.fromEntries(Object.entries(items).map(([k, n]) => [k, Math.min(n, have)])));
    dispatch({ type: 'RETURN_ITEMS', items });
    flyTo('cash', from, strings.money.plus(Math.round(refund).toLocaleString(numberLocale())), refund, { bg: 'var(--nx-ink)' });
  };
  // ORDER 360J §1 — priset per rätt: en liten stepper som sätter menuPrices[dishId].
  const setPrice = (dishId: string, delta: number) => {
    const current = dishPrice(sim.economy, dishId);
    dispatch({ type: 'SET_DISH_PRICE', dishId, priceSek: current + delta * PRICE_BAND.stepSek });
  };
  const dishRow = (r: DishRow) => {
    const band = priceBandSek(r.dishId);
    const atMin = band ? r.priceSek <= band.min : false;
    const atMax = band ? r.priceSek >= band.max : false;
    return (
    <div key={r.dishId} className="nxs-buy-row" data-testid={`buy-row-${r.dishId}`}>
      <div style={{ minWidth: 0 }}>
        <div className="nxs-row-title">{r.name}</div>
        <div className="nxs-row-sub">{T.dishSub(formatSek(r.costSek), formatSek(r.priceSek), formatSek(Math.max(0, r.priceSek - r.costSek)))}</div>
        {/* ORDER 360J §1 — pris-sättare per rätt: ±10 kr-knappar inom ±40 % kring grundpriset. */}
        {band && (
          <div className="nxs-row-sub" data-testid={`price-${r.dishId}`} data-price={r.priceSek} data-min={band.min} data-max={band.max} style={{ display: 'flex', alignItems: 'center', gap: u(10), marginTop: u(4) }}>
            <span className="nx-label" style={{ fontSize: `max(11px, ${u(12)})`, letterSpacing: '0.04em', opacity: 0.75 }}>{T.priceLabel}</span>
            <button type="button" className="nx-btn nx-btn-secondary" style={{ padding: `${u(2)} ${u(10)}`, minWidth: u(28), borderRadius: 999 }} data-testid={`price-less-${r.dishId}`} disabled={atMin} onClick={() => setPrice(r.dishId, -1)}>−</button>
            <span className="nx-num" style={{ minWidth: u(44), textAlign: 'center' }}>{formatSek(r.priceSek)}</span>
            <button type="button" className="nx-btn nx-btn-secondary" style={{ padding: `${u(2)} ${u(10)}`, minWidth: u(28), borderRadius: 999 }} data-testid={`price-more-${r.dishId}`} disabled={atMax} onClick={() => setPrice(r.dishId, +1)}>+</button>
            <span className="nx-label" style={{ fontSize: `max(10px, ${u(11)})`, opacity: 0.6 }}>{T.priceBand(formatSek(band.min), formatSek(band.max))}</span>
          </div>
        )}
        <div className="nxs-row-sub nxs-row-stock" data-testid={`stock-${r.dishId}`} data-portions={r.portions} data-evenings={r.evenings ?? ''} data-expires={r.expiresInDays ?? ''}>
          {r.portions > 0 ? [T.stockDish(r.portions), r.evenings !== null ? T.lasts(r.evenings) : null, r.expiresInDays !== null ? T.expires(r.expiresInDays) : null].filter(Boolean).join(' · ') : T.stockEmpty}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: u(6) }}>
        <Stepper id={r.dishId} qty={r.today} unit={T.unitPortion} name={r.name}
          onLess={(el) => giveBack(r.items, r.today, el)} onMore={(el) => buy(r.items, el)} />
        {/* ORDER 360J §3 — storpack: 4× dish-stepet (20 portioner) med 15 % rabatt per portion. */}
        <button type="button" className="nx-btn nx-btn-quiet" data-testid={`buy-large-${r.dishId}`}
          style={{ fontSize: `max(11px, ${u(12)})`, padding: `${u(4)} ${u(12)}` }}
          onClick={(e) => buy(
            Object.fromEntries(Object.entries(r.items).map(([k, n]) => [k, n * ITEM_BATCH.dishLargeMultiplier])),
            e.currentTarget as HTMLElement,
            ITEM_BATCH.dishLargeDiscount
          )}>
          {T.largePack(ITEM_BATCH.dish * ITEM_BATCH.dishLargeMultiplier, Math.round((1 - ITEM_BATCH.dishLargeDiscount) * 100))}
        </button>
      </div>
    </div>
    );
  };
  const drinkRow = (r: DrinkRow) => (
    <div key={r.ingredientId} className="nxs-buy-row" data-testid={`buy-row-${r.ingredientId}`}>
      <div style={{ minWidth: 0 }}>
        <div className="nxs-row-title">{r.name}</div>
        <div className="nxs-row-sub">
          {r.beer ? T.beerSub(formatSek(r.costPerBottleSek), formatSek(r.glassPriceSek)) : T.wineSub(formatSek(r.costPerBottleSek), r.glassesPerBottle, formatSek(r.glassPriceSek))}
        </div>
        <div className="nxs-row-sub nxs-row-stock" data-testid={`stock-${r.ingredientId}`} data-bottles={r.bottles} data-open={r.openGlasses} data-evenings={r.evenings ?? ''} data-open-expires={r.openExpiresInDays ?? ''}>
          {r.bottles > 0 || r.openGlasses > 0
            ? [T.stockDrink(r.bottles, r.openGlasses), r.evenings !== null ? T.lasts(r.evenings) : null, r.bottles > 0 && !r.beer ? T.unopenedKeeps : null, r.openExpiresInDays !== null ? T.openExpires(r.openExpiresInDays) : null].filter(Boolean).join(' · ')
            : T.stockEmpty}
        </div>
      </div>
      <Stepper id={r.ingredientId} qty={r.todayBottles} unit={T.unitBottle} name={r.name}
        onLess={(el) => giveBack(r.items, r.todayBottles * r.glassesPerBottle, el)} onMore={(el) => buy(r.items, el)} />
    </div>
  );
  const portionsTotal = dishes.reduce((a, d) => a + d.portions, 0);
  const bottlesTotal = drinks.reduce((a, d) => a + d.bottles, 0);
  const base = packagesFor(sim.economy.businessClass)!.base;
  return (
    <div className="nx nx-screen nxs-buy nx-safe-area" role="dialog" aria-label={T.phase} data-testid="screen-M1">
      <div className="nxs-buy-grid">
        <section className="nx-panel nx-paper nxs-buy-col" data-testid="buy-menu">
          <header className="nxs-buy-head"><NxLabel>{T.menu}</NxLabel><span className="nxs-row-sub">{T.menuStep}</span></header>
          {/* ORDER 340 B — bistrons priser (stegets nota, sim/ladderStep.ts); radernas priser är redan bistrons. */}
          {billAboveVinbarPct(sim) > 0 && <p className="nxs-row-sub" data-testid="buy-bistro-prices" data-pct={billAboveVinbarPct(sim)} style={{ margin: 0, padding: 'calc(10 * var(--nx-u)) calc(24 * var(--nx-u))', borderBottom: '1px solid var(--nx-rule)' }}>{tt(lang, 'buy.bistroPrices', { pct: billAboveVinbarPct(sim) })}</p>}
          <div className="nxs-buy-rows">{dishes.map(dishRow)}</div>
          <footer className="nxs-buy-foot">{T.dishSum(portionsTotal, formatSek(stockValueSek(sim, 'food')))}</footer>
        </section>
        <section className="nx-panel nx-paper nxs-buy-col" data-testid="buy-wine">
          <header className="nxs-buy-head"><NxLabel>{T.wine}</NxLabel><span className="nxs-row-sub">{T.wineStep}</span></header>
          <div className="nxs-buy-rows">{drinks.map(drinkRow)}</div>
          <footer className="nxs-buy-foot">{T.wineSum(bottlesTotal, formatSek(stockValueSek(sim, 'drink')))}</footer>
        </section>
        <aside className="nx-panel nxs-buy-side" data-testid="buy-side">
          <div className="nxs-buy-block">
            <NxLabel>{T.spent}</NxLabel>
            <div className="nx-num" style={{ fontSize: u(44) }} data-testid="buy-spent" data-value={spent}>{formatSek(spent)}</div>
          </div>
          <div className="nxs-buy-block">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: u(12) }}>
              <NxLabel>{T.mains}</NxLabel>
              {/* ORDER 290 — varmrätter som inte räcker pulserar i ljuslåga (Designs beslut 2026-09-30). */}
              <strong className={cov.share < 1 ? 'nx-pulse' : undefined} data-testid="buy-coverage" data-covers={cov.covers} data-guests={cov.guests}>{T.mainsCover(cov.covers, cov.guests)}</strong>
            </div>
            <div style={{ height: u(14), background: 'rgba(244,230,204,.12)', borderRadius: 999, overflow: 'hidden', marginTop: u(10) }}>
              <div className={cov.share < 1 ? 'nx-pulse' : undefined} style={{ height: '100%', width: `${cov.share * 100}%`, background: cov.share < 1 ? 'var(--w-candle)' : 'var(--w-gold)', borderRadius: 999 }} />
            </div>
            <div className="nxs-row-sub" style={{ marginTop: u(8) }}>{T.booked(cov.guests)}</div>
          </div>
          <div className="nxs-buy-block" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <NxLabel>{T.wineLabel}</NxLabel>
            <strong data-testid="buy-glasses">{T.wineCover(cov.glasses, cov.glassesPerGuest.toLocaleString(numberLocale(), { maximumFractionDigits: 1, minimumFractionDigits: 1 }))}</strong>
          </div>
          {(cov.overFood || cov.overDrink) && (
            <div className="nxs-buy-block" data-testid="buy-overbuy" role="status">
              {cov.overFood && <p className="nx-small nx-accent-text" style={{ fontWeight: 700, margin: 0 }} data-testid="buy-over-food">{T.overFood(cov.covers, cov.guests)}</p>}
              {cov.overDrink && <p className="nx-small nx-accent-text" style={{ fontWeight: 700, margin: 0 }} data-testid="buy-over-drink">{T.overDrink(cov.glasses, cov.glassesNeeded)}</p>}
            </div>
          )}
          {/* ORDER 296 (kärnan punkt 5) — förberedelsen efter inköpen och bokningen. */}
          <div className="nxs-buy-block" data-testid="buy-prep" data-need={prep.needMin} data-capacity={prep.capacityMin} data-backlog={prep.backlogMin}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: u(12) }}>
              <NxLabel>{tt(lang, 'prep.label')}</NxLabel>
              <strong className={prep.backlogMin > 0 ? 'nx-pulse' : undefined}>{tt(lang, 'prep.minutes', { need: prep.needMin, capacity: prep.capacityMin })}</strong>
            </div>
            <p className="nx-small" style={{ margin: `${u(6)} 0 0` }}>{prep.backlogMin > 0 ? tt(lang, 'prep.backlog', { n: prep.backlogMin }) : tt(lang, 'prep.ready')}</p>
            {!prep.extraHand ? (
              <button type="button" className="nx-btn nx-btn-quiet" style={{ width: 'auto', marginTop: u(8) }} data-testid="prep-hand" onClick={() => dispatch({ type: 'HIRE_PREP_HAND' })}>
                {/* ORDER 330 G — vid vagnen syns valet: Jonas vid grillen och Nils längs kön. */}
                {sim.economy.businessClass === 'foodtruck'
                  ? tt(lang, 'prep.handTruck', { price: formatSek(MISE_EN_PLACE.extraHandCostSek) })
                  : tt(lang, 'prep.hand', { price: formatSek(MISE_EN_PLACE.extraHandCostSek), n: MISE_EN_PLACE.extraHandMin })}
              </button>
            ) : (
              <p className="nx-small" style={{ margin: `${u(6)} 0 0`, fontWeight: 700 }} data-testid="prep-hand-hired">{tt(lang, sim.economy.businessClass === 'foodtruck' ? (sim.day.prepHandFromFika ? 'prep.handFromFikaTruck' : 'prep.handHiredTruck') : (sim.day.prepHandFromFika ? 'prep.handFromFika' : 'prep.handHired'))}</p>
            )}
          </div>
          <div className="nxs-buy-block">
            <NxLabel>{T.potential}</NxLabel>
            <div className="nx-num" style={{ fontSize: u(30), marginTop: u(6) }}>{T.potentialIn(formatSek(cov.potentialSek))}</div>
            <div className="nxs-row-sub" style={{ marginTop: u(6) }}>{T.potentialNote}</div>
          </div>
          {/* ORDER 360K §3 — satsningarna flyttade hit från morgonens rullflik. */}
          <div className="nxs-buy-block" data-testid="buy-activities">
            <NxLabel>{strings.morning.activitiesHeading}</NxLabel>
            <div style={{ maxHeight: u(200), overflowY: 'auto', marginTop: u(8) }}>
              <MorningActivityPanel />
            </div>
          </div>
          <div className="nxs-buy-actions" data-testid="buy-actions">
            {notice && <p className="nx-small nx-accent-text" style={{ fontWeight: 700 }} role="status" data-testid="buy-notice">{notice}</p>}
            {!readiness.ready && <p className="nx-small nx-accent-text" style={{ fontWeight: 700 }} data-testid="start-blocked-m1">{strings.stock.notReady(readiness.dishes, readiness.drinks)}</p>}
            <button type="button" className="nx-btn nx-btn-quiet" style={{ width: 'auto' }} data-testid="buy-base"
              onClick={(e) => buy(baseItemsFor(sim, base), e.currentTarget)}>
              <span>{T.base}</span>
            </button>
            <NxButton kind="secondary" testId="buy-back" onClick={onClose} arrow={false}>{T.back}</NxButton>
            <NxButton testId="open-doors" disabled={!readiness.ready} onClick={() => guard.request(onClose)}>{T.openDoors(formatClock(doorsOpenMinutes(sim)))}</NxButton>
            {guard.dialog}
          </div>
        </aside>
      </div>
    </div>
  );
}
