// ORDER 387 (Anders 2026-12-14, D14b §4) — Förbered kvällen (fem flikar).
// Layouten ordagrant från Designs prototyp (isPrep-grenen, rad 148–273).
// Lagret, Inköp, Priset, Meny och satsningar, Platsen. Vänster spalt alltid
// synlig: Kassan, kvällens kostnad, portioner, samma-dag-förra-veckan.
// Längst ned Öppna för kvällen med luckans tid.
//
// ORDER 391 beslut 2 (Anders 2026-12-16) — "Väntade gäster i kväll 55-70" är
// borttagen (BESLUT_SPELET_VARNAR_INTE). I stället: fakta från förra veckans
// samma veckodag (seated + walked), ur eveningHistory. Första veckan saknar
// jämförelse → raden visar "—" och blir meningsfull först vecka 2.

import { useState } from 'react';
import { useLanguage } from '../../content/language';
import { strings } from '../../content/strings';
import { useSimState } from '../simulation/SimulationProvider';
import { truckWeatherForecast } from '../../sim/truckLife';
import { FOODTRUCK, ITEM_BATCH } from '../../sim/balance';
import { calendarFor } from '../../sim/calendar';
import { KylForradPanel } from '../ui/foodtruck/KylForradPanel';
import { TruckSpotPicker } from './TruckSpotPicker';
import { ShortDateOfferCard } from '../ui/foodtruck/ShortDateOfferCard';
import { SatsningarPanel } from '../ui/foodtruck/SatsningarPanel';
import './forbered.css';

type TabKey = 'lager' | 'inkop' | 'pris' | 'meny' | 'plats';

interface Props {
  // Dev-override: öppna direkt på viss flik för skärmbild.
  initialTab?: TabKey;
  onOpen?: () => void;
  onClose?: () => void;
  // ORDER 403 Del 0 (Anders 2026-12-20) — vägen ut ur första-kvällens prep-
  // overlay: spelaren måste kunna besöka Hyttebanken och Måltidens hus innan
  // kvällen öppnas, inte vara inlåst i prep-vyn.
  onOpenBank?: () => void;
  onOpenHouse?: () => void;
}

export function ForberedKvallen({ initialTab = 'lager', onOpen, onClose, onOpenBank, onOpenHouse }: Props) {
  const lang = useLanguage();
  const sim = useSimState();
  const d14b = strings.d14b;
  const sv = lang === 'sv';
  const [tab, setTab] = useState<TabKey>(initialTab);
  // ORDER 390A/B k5 §5 — knappen "Öppna kylen och förrådet" från Lagret-fliken.
  const [kylOpen, setKylOpen] = useState(false);

  const n = (x: number) => Math.round(x).toLocaleString(sv ? 'sv-SE' : 'en-GB').replace(/,/g, ' ');

  // ORDER 391 beslut 2 — samma dag förra veckan (fakta, inte prognos).
  // Letar i eveningHistory efter senaste kväll på samma veckodag.
  const todayWeekday = calendarFor(sim.day.dayNumber).weekday;
  const lastWeekSameDay = (sim.economy.eveningHistory ?? [])
    .filter((e) => e.weekday === todayWeekday && e.dayNumber < sim.day.dayNumber)
    .sort((a, b) => b.dayNumber - a.dayNumber)[0];
  const sameDayLabel = sv ? 'Samma dag förra veckan' : 'Same day last week';
  const sameDayValue = lastWeekSameDay
    ? (sv
        ? `${lastWeekSameDay.demanded} ville äta · ${lastWeekSameDay.walked} blev utan`
        : `${lastWeekSameDay.demanded} wanted to eat · ${lastWeekSameDay.walked} turned away`)
    : (sv ? '—' : '—');

  // Konkurrenter: andra foodtruck-aktörer från spelets data.
  // Grillvagnen är den kanoniska konkurrenten (byns NPC). En andra platshållare "Stuga 7".
  const rivals: Array<[string, number]> = [[sv ? 'Grillvagnen' : 'Grillvagnen', 45], ['Stuga 7', 55]];

  // Icons SVG-paths från Designs prototyp.
  const IC = {
    box: 'M3 7l9-4 9 4v10l-9 4-9-4V7ZM3 7l9 4 9-4M12 11v10',
    cart: 'M3 4h2l2 12h11l2-8H6M9 20a1 1 0 1 0 .1 0M17 20a1 1 0 1 0 .1 0',
    tag: 'M3 12V4h8l10 10-8 8L3 12ZM7.5 7.5h.1',
    menu: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5',
    pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11ZM12 12a2 2 0 1 0 0-.1',
    spoon: 'M12 3c2 0 3 2 3 4s-1 4-3 4-3-2-3-4 1-4 3-4ZM12 11v10',
    leaf: 'M5 21c0-9 6-15 15-16-1 9-7 15-15 16ZM5 21l8-8',
    music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    chef: 'M6 13a4 4 0 0 1 1-7.9 5 5 0 0 1 10 0A4 4 0 0 1 18 13v7H6v-7ZM6 17h12'
  };

  const TABS: Array<[TabKey, string, string]> = [
    ['lager', d14b.prep.tabLager, IC.box],
    ['inkop', d14b.prep.tabInkop, IC.cart],
    ['pris', d14b.prep.tabPris, IC.tag],
    ['meny', d14b.prep.tabMeny, IC.menu],
    ['plats', d14b.prep.tabPlats, IC.pin]
  ];

  // Lagret — råvarulista med en gräns-sättare (exempel per Designs prototyp).
  const stockRows: Array<{ name: string; left: string; enough: number; days: number; limit: boolean }> = [
    { name: sv ? 'Grillkorv' : 'Sausages', left: '46', enough: 46, days: 3, limit: true },
    { name: sv ? 'Vegokorv' : 'Vegan sausages', left: '12', enough: 12, days: 5, limit: false },
    { name: sv ? 'Bröd' : 'Bread rolls', left: '52', enough: 52, days: 2, limit: false },
    { name: sv ? 'Senap' : 'Mustard', left: '3 l', enough: 80, days: 30, limit: false },
    { name: sv ? 'Rostad lök' : 'Crispy onions', left: '1,2 kg', enough: 60, days: 20, limit: false },
    { name: sv ? 'Räkmos' : 'Prawn mayo', left: '0,8 kg', enough: 16, days: 1, limit: false }
  ];
  const stockLimit = stockRows.find((r) => r.limit)!;

  // Inköp — storpack / småpack per råvara.
  const buyRows: Array<{ name: string; big: [string, string, number]; small: [string, string, number] }> = [
    { name: sv ? 'Grillkorv' : 'Sausages', big: ['100 st', '6,2 kr/st', 1], small: ['20 st', '8,9 kr/st', 0] },
    { name: sv ? 'Bröd' : 'Bread rolls', big: ['60 st', '2,1 kr/st', 1], small: ['12 st', '3,4 kr/st', 0] },
    { name: sv ? 'Vegokorv' : 'Vegan sausages', big: ['40 st', '9,5 kr/st', 0], small: ['10 st', '12,8 kr/st', 1] },
    { name: sv ? 'Senap' : 'Mustard', big: ['5 l', '0,4 kr/st', 0], small: ['1 l', '0,7 kr/st', 0] },
    { name: sv ? 'Räkmos' : 'Prawn mayo', big: ['2 kg', '1,9 kr/st', 0], small: ['0,5 kg', '2,8 kr/st', 1] }
  ];

  // Priset — tre rätter med sitt spann, råvarukost och konkurrenternas priser.
  const priceRows: Array<{ name: string; lo: number; hi: number; price: number; raw: number; rivals: Array<[string, number]> }> = [
    { name: sv ? 'Grillkorv med bröd' : 'Sausage in a roll', lo: 35, hi: 75, price: 49, raw: 14, rivals: [['Grillvagnen', 45], ['Stuga 7', 55]] },
    { name: sv ? 'Halv special' : 'Half special', lo: 45, hi: 95, price: 65, raw: 21, rivals: [['Grillvagnen', 59]] },
    { name: sv ? 'Vegokorv med bröd' : 'Vegan sausage in a roll', lo: 35, hi: 75, price: 52, raw: 17, rivals: [['Grillvagnen', 49]] }
  ];

  // Menyn — 3/3 rader + en låst (Älgkorv kräver silver i Metodköket).
  const menuRows: Array<{ name: string; price: string; group: string; medal: string | null; on: 0 | 1; locked?: boolean }> = [
    { name: sv ? 'Grillkorv med bröd' : 'Sausage in a roll', price: '49 kr', group: sv ? 'alla' : 'everyone', medal: sv ? 'start' : 'start', on: 1 },
    { name: sv ? 'Halv special' : 'Half special', price: '65 kr', group: sv ? 'studenter' : 'students', medal: sv ? 'brons' : 'bronze', on: 1 },
    { name: sv ? 'Vegokorv med bröd' : 'Vegan sausage in a roll', price: '52 kr', group: sv ? 'familjer' : 'families', medal: sv ? 'brons' : 'bronze', on: 1 },
    { name: sv ? 'Räksmörgås på tunnbröd' : 'Prawns on flatbread', price: '89 kr', group: sv ? 'turister' : 'tourists', medal: sv ? 'brons' : 'bronze', on: 0 },
    { name: sv ? 'Älgkorv med lingon' : 'Elk sausage with lingonberries', price: '79 kr', group: '', medal: null, on: 0, locked: true }
  ];
  const ventureRows: Array<{ name: string; sub: string; icon: string; locked?: boolean; on?: boolean }> = [
    { name: sv ? 'Provsmakning på torget' : 'A tasting on the square', sub: sv ? 'Eftermiddagen före luckan öppnar · 600 kr' : 'In the afternoon before the hatch opens · SEK 600', icon: IC.spoon, on: true },
    { name: sv ? 'Lokala råvaror' : 'Local produce', sub: sv ? 'Korv från gården i Bergslagen · 900 kr' : 'Sausages from the farm in Bergslagen · SEK 900', icon: IC.leaf },
    { name: sv ? 'En DJ i kväll' : 'A DJ tonight', sub: d14b.prep.venReq(sv ? 'vinbaren' : 'the wine bar'), icon: IC.music, locked: true },
    { name: sv ? 'Gästkock i kväll' : 'Guest chef tonight', sub: d14b.prep.venReq(sv ? 'vinbaren och silver i Metodköket' : 'the wine bar and silver at Metodköket'), icon: IC.chef, locked: true }
  ];

  // Platsen — fyra platser varav Måltidens hus är låst siluett.
  const pitchRows: Array<{ name: string; cost: string; gives: string; included?: boolean; locked?: boolean; tonight?: boolean }> = [
    { name: 'Torget', cost: d14b.prep.pitchIncluded, gives: sv ? 'Flest förbipasserande, alla gästgrupper. Grillvagnen står också här.' : 'Most passers-by, every guest group. Grillvagnen stands here too.', tonight: true, included: true },
    { name: sv ? 'Vid sjön' : 'By the lake', cost: d14b.prep.pitchFee('400'), gives: sv ? 'Turister och familjer, fler en sommarhelg, färre en regnig vardag.' : 'Tourists and families, more on a summer weekend, fewer on a rainy weekday.' },
    { name: 'Campus', cost: d14b.prep.pitchFee('250'), gives: sv ? 'Studenter efter föreläsningarna, priskänsliga, många mellan 17 och 19.' : 'Students after lectures, price-conscious, many between 5 and 7 pm.' },
    { name: sv ? 'Måltidens hus' : 'Måltidens Hus', cost: d14b.prep.venReq(sv ? 'silver i en paviljong' : 'silver at one pavilion'), gives: sv ? 'Besökare till paviljongen och konferensgäster.' : 'Visitors to the pavilion and conference guests.', locked: true }
  ];

  // Kvällens kostnad — exempel 1 860 kr (prototypens tal).
  const spendSek = 1860;
  const portions = 46;

  // Rubriktexten under flikens namn (växlar per flik).
  const headSub: Record<TabKey, string> = {
    lager: d14b.prep.stockLimit(stockLimit.name, 46),
    inkop: '',
    pris: `${d14b.prep.priceRivals}: Grillvagnen, Stuga 7`,
    meny: '',
    plats: d14b.prep.pitchPermit(n(FOODTRUCK.pitchFeeWeeklySek))
  };
  // Använd rivals konstant (undvik lint warning för oanvänd).
  void rivals;
  void ITEM_BATCH;

  const headLabel: Record<TabKey, string> = {
    lager: d14b.prep.tabLager,
    inkop: d14b.prep.tabInkop,
    pris: d14b.prep.tabPris,
    meny: d14b.prep.tabMeny,
    plats: d14b.prep.tabPlats
  };

  return (
    <div className="nx nx-prep-overlay nx-safe-area" role="dialog" aria-modal="true" data-testid="prep-overlay">
      <div className="nx-prep-bg" />
      <div className="nx-prep-stage">
        {/* Rubriken + flikar */}
        <div className="nx-prep-topbar">
          <span className="nx-prep-title">{d14b.prep.title}</span>
          <div className="nx-prep-tabs">
            {TABS.map(([k, label, icon]) => (
              <button
                key={k}
                type="button"
                className="nx-prep-tab"
                data-active={tab === k}
                onClick={() => setTab(k)}
                data-testid={`prep-tab-${k}`}
              >
                <svg viewBox="0 0 24 24"><path d={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {label}
              </button>
            ))}
          </div>
          {/* ORDER 403 Del 0 (Anders 2026-12-20) — vägen ut ur prep-overlayn
              till Hyttebanken och Måltidens hus. Utan dem är prep-overlayn en
              återvändsgränd under första kvällen. */}
          {(onOpenBank || onOpenHouse) && (
            <div className="nx-prep-nav">
              {onOpenHouse && (
                <button
                  type="button"
                  className="nx-prep-nav-btn"
                  onClick={onOpenHouse}
                  data-testid="prep-nav-house"
                >
                  {sv ? 'Till Måltidens hus' : "To the House of the Meal"}
                </button>
              )}
              {onOpenBank && (
                <button
                  type="button"
                  className="nx-prep-nav-btn"
                  onClick={onOpenBank}
                  data-testid="prep-nav-bank"
                >
                  {sv ? 'Till Hyttebanken' : 'To Hyttebanken'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Vänster spalt: summa + Öppna för kvällen */}
        <div className="nx-prep-left">
          <div className="nx-prep-sum">
            <div className="nx-prep-sum-row">
              <span className="nx-prep-sum-k">{d14b.prep.cash}</span>
              <span className="nx-prep-sum-v">{n(sim.cash)} kr</span>
            </div>
            <div className="nx-prep-sum-row">
              <span className="nx-prep-sum-k">{d14b.prep.spend}</span>
              <span className="nx-prep-sum-v" data-accent>{n(spendSek)} kr</span>
            </div>
            <div className="nx-prep-sum-row">
              <span className="nx-prep-sum-k">{d14b.prep.portions}</span>
              <span className="nx-prep-sum-v">{d14b.prep.portionsN(portions)}</span>
            </div>
            <div className="nx-prep-sum-row">
              <span className="nx-prep-sum-k">{sameDayLabel}</span>
              <span className="nx-prep-sum-v" data-testid="prep-samedayhistory">{sameDayValue}</span>
            </div>
            {/* ORDER 389F.2 — väderprognosen för kvällen (stämmer 7/10). */}
            <div className="nx-prep-sum-row" data-testid="prep-forecast">
              <span className="nx-prep-sum-k">{sv ? 'Prognos' : 'Forecast'}</span>
              <span className="nx-prep-sum-v">{weatherLabel(truckWeatherForecast(sim.seed ?? 0, sim.day.dayNumber), sv)}</span>
            </div>
          </div>
          <button type="button" className="nx-prep-open" data-testid="prep-open" onClick={onOpen}>
            <span className="nx-prep-open-main">
              {d14b.prep.open}
              <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="#2a1c13" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="nx-prep-open-sub">{d14b.prep.openSub('17.00')}</span>
          </button>
        </div>

        {/* Höger spalt: aktuell flik */}
        <div className="nx-prep-right">
          <div className="nx-prep-head">
            <span className="nx-prep-head-name">{headLabel[tab]}</span>
            {headSub[tab] && <span className="nx-prep-head-sub">{headSub[tab]}</span>}
          </div>

          {tab === 'lager' && (
            <>
              <div className="nx-prep-stock-head">
                <span />
                <span>{d14b.prep.stockLeft}</span>
                <span />
                <span>{d14b.prep.stockKeeps}</span>
              </div>
              {stockRows.map((r) => (
                <div key={r.name} className="nx-prep-stock-row" data-limit={r.limit}>
                  <span className="nx-prep-stock-name">{r.name}</span>
                  <span className="nx-prep-stock-n">{r.left}</span>
                  <span className="nx-prep-stock-bar">
                    <span className="nx-prep-stock-bar-track"><span className="nx-prep-stock-bar-fill" style={{ width: `${Math.min(100, (r.enough / 80) * 100).toFixed(0)}%` }} /></span>
                    <span className="nx-prep-stock-bar-text">{d14b.prep.stockEnough(r.enough)}</span>
                  </span>
                  <span className="nx-prep-stock-keep" data-urgent={r.days <= 1} data-warn={r.days === 2}>
                    <svg viewBox="0 0 24 24"><path d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                    {r.days === 1 ? d14b.prep.stockDay1 : d14b.prep.stockDays(r.days)}
                  </span>
                </div>
              ))}
              <span className="nx-prep-stock-short">{d14b.prep.stockShort}</span>
              {/* ORDER 390A/B k5 §5 — knappen för kylen och förrådet (krävs aldrig).
                  BESLUT_SPELET_VARNAR_INTE: knappen ser likadan ut varje morgon. */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
                <button type="button" className="nx-btn nx-btn-quiet"
                  data-testid="prep-open-kyl"
                  onClick={() => setKylOpen(true)}
                >
                  {strings.d16.prep.open}
                </button>
                <span className="nx-small" style={{ opacity: 0.7 }}>{strings.d16.prep.never}</span>
              </div>
              {/* ORDER 390C k5 §5 — morgonens kort-datum-erbjudande, D16 §3. */}
              <div style={{ marginTop: '12px' }}>
                <ShortDateOfferCard />
              </div>
            </>
          )}

          {tab === 'inkop' && (
            <>
              <div className="nx-prep-buy-head">
                <span />
                <span>
                  <span className="nx-prep-buy-h-main">{d14b.prep.buyBig}</span>
                  <span className="nx-prep-buy-h-sub">{d14b.prep.buyBigSub}</span>
                </span>
                <span>
                  <span className="nx-prep-buy-h-main">{d14b.prep.buySmall}</span>
                  <span className="nx-prep-buy-h-sub">{d14b.prep.buySmallSub}</span>
                </span>
              </div>
              {buyRows.map((r) => (
                <div key={r.name} className="nx-prep-buy-row">
                  <span className="nx-prep-buy-name">{r.name}</span>
                  {[r.big, r.small].map((p, j) => (
                    <div key={j} className="nx-prep-buy-pack" data-active={p[2] > 0}>
                      <span className="nx-prep-buy-pack-text">
                        <span className="nx-prep-buy-pack-size">{(j ? d14b.prep.buySmall : d14b.prep.buyBig)} · {p[0]}</span>
                        <span className="nx-prep-buy-pack-each">{p[1]}</span>
                      </span>
                      <span className="nx-prep-buy-step">−</span>
                      <span className="nx-prep-buy-qty">{p[2]}</span>
                      <span className="nx-prep-buy-step">+</span>
                    </div>
                  ))}
                </div>
              ))}
              <div className="nx-prep-buy-total">
                <span className="nx-prep-buy-waste">{d14b.prep.buyWaste}</span>
                <span className="nx-prep-buy-total-right">
                  <span className="nx-prep-buy-total-k">{d14b.prep.buyTotal}</span>
                  <span className="nx-prep-buy-total-v">{n(spendSek)} kr</span>
                </span>
              </div>
            </>
          )}

          {tab === 'pris' && (
            <>
              {priceRows.map((r) => {
                const xFor = (q: number) => ((q - r.lo) / (r.hi - r.lo)) * 100;
                return (
                  <div key={r.name} className="nx-prep-price-row">
                    <div className="nx-prep-price-head">
                      <span className="nx-prep-price-name">{r.name}</span>
                      <span className="nx-prep-price-raw">{d14b.prep.priceRaw} {r.raw} kr</span>
                      <span className="nx-prep-price-margin">{d14b.prep.priceMargin} {r.price - r.raw} kr</span>
                      <span className="nx-prep-price-val">{r.price} kr</span>
                    </div>
                    <div className="nx-prep-price-slider">
                      <div className="nx-prep-price-track" />
                      {r.rivals.map(([name, q]) => (
                        <span key={name} className="nx-prep-price-rival" style={{ left: `${xFor(q).toFixed(1)}%` }}>
                          <span className="nx-prep-price-rival-tick" />
                          <span className="nx-prep-price-rival-label">{name} {q}</span>
                        </span>
                      ))}
                      <span className="nx-prep-price-dot" style={{ left: `${xFor(r.price).toFixed(1)}%` }} />
                      <span className="nx-prep-price-lo">{r.lo} kr</span>
                      <span className="nx-prep-price-hi">{r.hi} kr</span>
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {tab === 'meny' && (
            <div className="nx-prep-meny">
              {/* ORDER 391A + ORDER 393 Del 4 — satsnings-panelen i förberedelsen.
                  Pixel-perfect D17 flaggad som senare arbete; funktionell nu. */}
              <div className="nx-prep-meny-col" style={{ flex: '0 0 100%' }}>
                <SatsningarPanel />
              </div>
              <div className="nx-prep-meny-col">
                <span className="nx-prep-meny-col-h">{d14b.prep.menuSlots(3)} · 3/3</span>
                {menuRows.map((r) => (
                  <div key={r.name} className="nx-prep-meny-row" data-on={r.on === 1} data-locked={r.locked}>
                    <span className="nx-prep-meny-mark">{r.on ? '✓' : ''}</span>
                    <span className="nx-prep-meny-text">
                      <span className="nx-prep-meny-name">{r.name}</span>
                      <span className="nx-prep-meny-sub">
                        {r.locked ? d14b.prep.venReq(sv ? 'silver i Metodköket' : 'silver at Metodköket') : `${d14b.prep.menuDraws(r.group)} · ${d14b.prep.menuOpened(r.medal ?? '')}`}
                      </span>
                    </span>
                    <span className="nx-prep-meny-price">{r.price}</span>
                  </div>
                ))}
              </div>
              <div className="nx-prep-meny-col">
                <span className="nx-prep-meny-col-h">{d14b.prep.venTitle}</span>
                {ventureRows.map((r) => (
                  <div key={r.name} className="nx-prep-ven-row" data-on={r.on} data-locked={r.locked}>
                    <span className="nx-prep-ven-icon">
                      <svg viewBox="0 0 24 24"><path d={r.icon} fill="none" stroke={r.locked ? '#8a8076' : r.on ? '#f0cd82' : '#8a6224'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                    <span>
                      <span className="nx-prep-ven-name">{r.name}</span>
                      <span className="nx-prep-ven-sub">{r.sub}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'plats' && (
            <div className="nx-prep-plats" style={{ width: '100%', minWidth: '100%' }}>
              {/* ORDER 397 Del 6 + ORDER 398 Del 4 (Anders 2026-12-18) — samma
                  platsväljare som morgonrutans. 2 kolumner, mörk text på
                  ljus bakgrund så alla sex platser och kapital-raderna syns. */}
              <style>{`
                .nx-prep-plats .nxs-spot-grid {
                  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                  width: 100% !important;
                }
                .nx-prep-plats .nxs-spot {
                  text-align: left;
                  padding: 12px 14px;
                  min-height: 90px;
                  display: grid;
                  gap: 4px;
                  color: #2c1e15;
                  background: #ede1c8;
                  border: 1px solid #c8b088;
                }
                .nx-prep-plats .nxs-spot[data-locked="true"] {
                  color: #8a7a5f;
                  background: #e3d4b3;
                  border-style: dashed;
                  opacity: 0.85;
                }
                .nx-prep-plats .nxs-spot[aria-checked="true"] {
                  background: #efc75e;
                  border-color: #d7a24c;
                  color: #2c1e15;
                }
                .nx-prep-plats .nxs-spot .nx-small {
                  color: inherit;
                }
              `}</style>
              <TruckSpotPicker />
              {void pitchRows}
            </div>
          )}
        </div>
      </div>
      {onClose && (
        <button type="button" className="nx-prep-close" data-testid="prep-close" onClick={onClose} aria-label="Close">×</button>
      )}
      {kylOpen && <KylForradPanel onClose={() => setKylOpen(false)} />}
    </div>
  );
}

// ORDER 389F.2 — enkel etikett för väderprognosen (sun/rain/wind/cool).
function weatherLabel(w: 'sun' | 'rain' | 'wind' | 'cool', sv: boolean): string {
  if (sv) return ({ sun: 'Sol', rain: 'Regn', wind: 'Blåst', cool: 'Svalt' })[w];
  return ({ sun: 'Sunny', rain: 'Rain', wind: 'Windy', cool: 'Cool' })[w];
}
