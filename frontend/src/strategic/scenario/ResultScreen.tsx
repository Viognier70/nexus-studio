// ORDER 285 — kvällens resultat (R1), efter sopbilen och före lärdomen.
//
// Vision Owner 2026-09-29, tredje provspelet: "Efter kvällen visas tydligt
// vad man vann och förlorade: pengar, krediter, rykte, kunskap, erfarenhet,
// samt social, ekonomisk och ekologisk hållbarhet." Formen är Designs skärm
// 6 i leveransen 2026-09-29 (det varma designsystemet): kvällen som
// händelser i tidsordning till vänster, med de resurser varje händelse
// ändrade som polletter, och medaljongerna till höger. Uppgångar i guld,
// nedgångar streckade i grädde. Inga tabeller.
//
// Talen läses ur eveningResult.ts (eveningResult, eveningEvents).
// ORDER 287a — hållbarheterna som nivåer 0–10: tio prickar där förra
// kvällens nivå är streckad (Designs skärm 6), och kvällens gäster efter typ
// med vad de betydde (guestTypes.ts eveningGuests).

import { EMPTY_ROOM } from '../../sim/balance';
import { billAboveVinbarPct } from '../business/bistroPrices';
import { KnowledgePyramid } from '../ui/service/KnowledgePyramid';
import { useEffect, useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowDownRight, ArrowUpRight, BadgeCheck, BookOpen, Cake, Coins, GlassWater, GraduationCap, HeartHandshake, Leaf, Scale, Sparkles, Star, Trash2, Truck, Users, Wine } from 'lucide-react';
import { strings } from '../../content/strings';
import { useLanguage } from '../../content/language';
import { calendarFor } from '../../sim/calendar';
import { GAME_MINUTES_PER_SIM_SECOND, INCIDENTS, SITTING, CLOCK, SUSTAINABILITY_LEVELS } from '../../sim/balance';
import { WARM } from '../../ui/theme/nexusTheme.warm';
import { eveningGuests } from '../simulation/guestTypes';
import { premisesMisfit, whereGuestsWent, PLAYER_VENUE } from '../../sim/village';
import { playerTruckSpotOf, TRUCK_SPOTS } from '../../sim/districts';
import { t as tt, type StringKey } from '../../content/nexusStrings';
import type { SimulationState } from '../types';
import { NxButton, NxScreen } from '../ui/system/components';
import { formatSek } from '../ui/CashCounter';
import { popIn } from '../ui/juice/juice';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { eveningDrags, eveningEvents, eveningResult, type EveningDrag, type EveningEvent, type ResultRow } from '../simulation/eveningResult';
import '../ui/service/service.css';

const GAP_MS = 120;

// ORDER 287a — nivån som tio prickar; förra kvällens nivå är streckad.
function LevelDots({ level, previous, label }: { level: number; previous: number | null; label?: string }) {
  return (
    <div className="nx-level-dots" data-testid="level-dots" data-level={level} data-previous={previous ?? ''} title={label}>
      {Array.from({ length: SUSTAINABILITY_LEVELS.max }, (_, i) => (
        <span key={i} className="nx-level-dot" data-on={i < level} data-prev={previous !== null && i === previous - 1} />
      ))}
    </div>
  );
}

// ORDER 333 F — vart kvarterets gäster gick och varför (avsnitt 8 punkt 6): varje grupp med andelen som valde
// vinnaren, skälet och andelen som valde spelaren. Ingen siffra utan förklaring.
export function WhereGuestsWentPanel({ sim }: { sim: SimulationState }) {
  const lang = useLanguage();
  const v = strings.village, w = v.whereWent, g = strings.guestTypes;
  const { district, rows } = whereGuestsWent(sim);
  if (rows.length === 0) return null;
  // Magasinsgatan ligger utanför kvarteren (ORDER 333 B): platsens namn, inte kvarterets vars gäster den har.
  const spot = sim.economy.businessClass === 'foodtruck' ? playerTruckSpotOf(sim) : null;
  const place = spot && TRUCK_SPOTS[spot].outsideDistricts ? tt(lang, `spot.name.${spot}` as StringKey) : v.districts[district] ?? district;
  const name = (id: string) => v.venues[id] ?? id;
  const pct = (x: number) => Math.round(x * 100);
  return (
    <div className="nx-result-guests" data-testid="result-where" data-district={district}>
      <div className="nx-label">{w.heading(place)}</div>
      {rows.map((r) => {
        const group = g.label[r.type];
        const key = r.reason === 'quality' ? r.quality : r.reason;
        const text = r.versusId === null ? w.alone(group)
          : r.topId === PLAYER_VENUE ? w.playerWon(group, pct(r.playerShare), w.whyPlayer[key](name(r.versusId)))
          : w.rivalWon(group, name(r.topId), pct(r.topShare), pct(r.playerShare), w.whyRival[key]);
        return (
          <p key={r.type} className="nx-small" data-testid={`result-where-${r.type}`} data-top={r.topId} data-reason={r.reason} style={{ margin: 0 }}>
            {text}
          </p>
        );
      })}
      {/* ORDER 334 B — stamgästerna på Magasinsgatan; ORDER 334 A — byborna på AW i källaren. */}
      {(sim.day.regularsTonight ?? 0) > 0 && (
        <p className="nx-small" data-testid="result-regulars" data-regulars={sim.day.regularsTonight} style={{ margin: 0 }}>
          {spot
            ? tt(lang, 'spot.regularsCame', { n: sim.day.regularsTonight ?? 0, nights: sim.economy.truckNights?.[spot] ?? 0 })
            : tt(lang, 'spot.regularsFollowed', { n: sim.day.regularsTonight ?? 0 })}
        </p>
      )}
      {(sim.day.booking?.afterWork ?? 0) > 0 && (
        <p className="nx-small" data-testid="result-after-work" data-guests={sim.day.booking?.afterWork} style={{ margin: 0 }}>
          {tt(lang, 'afterWork.came', { n: sim.day.booking?.afterWork ?? 0 })}
        </p>
      )}
    </div>
  );
}

// ORDER 339 C — ett halvtomt rum (balance.ts EMPTY_ROOM): stämningen sjönk, och raden säger hur fullt det var. Egen
// rad, så att den syns också när panelen om vart gästerna gick saknar rader.
export function EmptyRoomLine({ sim }: { sim: SimulationState }) {
  const lang = useLanguage();
  if ((sim.day.emptyRoomMinutes ?? 0) < EMPTY_ROOM.resultMinutes) return null;
  const pct = Math.round(((sim.day.occupancyMinutes ?? 0) / Math.max(1, sim.day.servedMinutes ?? 0)) * 100);
  return (
    <div className="nx-result-guests">
      <p className="nx-small" data-testid="result-empty-room" data-occupancy={pct} style={{ margin: 0 }}>
        {tt(lang, 'result.emptyRoom', { pct })}
      </p>
    </div>
  );
}

// ORDER 341 C (Anders 2026-10-23: "Kvällens resultat ska tidigt visa varför en lokal inte passar") — överst i
// resultatet, med skälet och att krogen kan flyttas på morgonen (business/PremisesMove.tsx). ORDER 342 C — raden
// kommer efter en vecka då kvällarna inte täckte hyran, eller när kvarterets största gästgrupp valt en annan krog tre
// kvällar i rad (sim/village.ts premisesMisfit); första raden säger vilket.
export function PremisesMisfitLine({ sim }: { sim: SimulationState }) {
  const lang = useLanguage();
  const m = premisesMisfit(sim);
  if (!m) return null;
  const r = m.row;
  const reason = r ? (r.reason === 'quality' ? r.quality : r.reason) : null;
  const group = (t: string) => tt(lang, `misfit.group.${t}` as StringKey);
  return (
    <div className="nx-result-misfit" data-testid="result-misfit" data-cause={m.cause} data-evenings={m.evenings} data-group={r?.type ?? ''} data-reason={reason ?? ''} data-share={r ? Math.round(r.playerShare * 100) : ''} style={{ marginTop: 'calc(8 * var(--nx-u))' }}>
      <p className="nx-body" style={{ margin: 0, fontWeight: 700 }}>
        {m.cause === 'rent'
          ? tt(lang, 'misfit.rent', { evenings: formatSek(m.eveningsSek), rent: formatSek(m.rentSek) })
          : tt(lang, 'misfit.streak', { group: group(r?.type ?? 'middle'), n: m.evenings })}
      </p>
      {r && reason && (
        <p className="nx-body" style={{ margin: 0 }}>
          {tt(lang, `misfit.${reason}` as StringKey, { group: group(r.type), pct: Math.round(r.playerShare * 100) })}
        </p>
      )}
      <p className="nx-small" style={{ margin: 0 }}>{tt(lang, 'misfit.hint')}</p>
    </div>
  );
}

// ORDER 287a — vilka som kom och vad de betydde.
function EveningGuestsPanel({ sim }: { sim: SimulationState }) {
  const lang = useLanguage();
  const g = strings.guestTypes;
  const e = eveningGuests(sim);
  if (e.rows.length === 0 && !e.social && !e.billionaire) return null;
  return (
    <div className="nx-result-guests" data-testid="result-guests">
      <div className="nx-label">{g.result.heading}</div>
      {e.rows.map((r) => (
        <div key={r.type} className="nx-result-guest" data-testid={`result-guests-${r.type}`} data-guests={r.guests} data-revenue={r.revenueSek}>
          <span className="nxs-book-dot" style={{ background: WARM.guest[r.type] }} aria-hidden />
          <span className="nx-result-guest-label">{g.label[r.type]}</span>
          <span className="nx-num">{g.result.row(r.guests, formatSek(r.revenueSek))}</span>
          <span className="nx-small nx-muted">{g.result.perGuest(formatSek(r.guests > 0 ? Math.round(r.revenueSek / r.guests) : 0))}</span>
        </div>
      ))}
      {/* ORDER 340 B — bistrons högre nota (stegets nota, sim/ladderStep.ts), som gästerna ovan betalade. */}
      {billAboveVinbarPct(sim) > 0 && (
        <p className="nx-small" data-testid="result-bistro-bill" data-pct={billAboveVinbarPct(sim)} style={{ margin: 0 }}>{tt(lang, 'result.bistroBill', { pct: billAboveVinbarPct(sim) })}</p>
      )}
      {e.social && (
        <p className="nx-small" data-testid="result-social" data-outcome={e.social.outcome ?? 'open'} style={{ margin: 0 }}>
          {e.social.outcome === 'good' ? g.result.socialGood(e.social.name)
            : e.social.outcome === 'bad' ? g.result.socialBad(e.social.name)
            : e.social.outcome === 'away' ? g.result.socialAway(e.social.name)
            : g.result.socialNeutral(e.social.name)}
        </p>
      )}
      {e.billionaire && (
        <p className="nx-small" data-testid="result-billionaire" style={{ margin: 0 }}>
          {e.billionaire === 'elsewhere' ? g.result.billionaireElsewhere
            : e.billionaire === 'left' ? g.result.billionaireLeft
            : `${g.result.billionaire(formatSek(e.billionaire.billSek))}${e.billionaire.treated ? ` ${g.result.billionaireTreat(e.billionaire.glasses)}` : ''}`}
        </p>
      )}
    </div>
  );
}
const MPH = INCIDENTS.minutesPerHour;

const ICON: Record<ResultRow['key'] | 'waste', LucideIcon> = {
  money: Coins, credits: GraduationCap, reputation: Star, knowledge: BookOpen, experience: Sparkles,
  ecological: Leaf, economic: Scale, social: HeartHandshake, waste: Trash2
};

function eventIcon(e: EveningEvent): LucideIcon {
  if (e.kind === 'truck') return Truck;
  if (e.kind === 'chance') return e.id === 'chance_birthday' ? Cake : GlassWater;
  return e.steps && e.steps.cleared === e.steps.total ? BadgeCheck : Wine;
}

export function ResultScreen({ sim, onContinue }: { sim: SimulationState; onContinue: () => void }) {
  const t = strings.result;
  const lang = useLanguage();
  const locale = lang === 'sv' ? 'sv-SE' : 'en-GB';
  const still = usePrefersReducedMotion();
  const rows = eveningResult(sim);
  const events = eveningEvents(sim);
  const drags = eveningDrags(sim);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    (rootRef.current?.querySelectorAll('[data-pop]') ?? []).forEach((el, i) => popIn(el, still ? 0 : i * GAP_MS));
    // Skärmen spelas en gång per kväll.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim.day.dayNumber]);
  const num = (v: number, digits = 0) => Math.abs(v).toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const sign = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '±');
  const signedSek = (v: number) => `${sign(v)}${formatSek(Math.abs(v))}`;
  const kg = (v: number) => t.kg(v.toLocaleString(locale, { maximumFractionDigits: 1 }));
  const pct = (v: number) => v.toLocaleString(locale, { style: 'percent', maximumFractionDigits: 0 });
  const clock = (at: number) => {
    const doors = sim.day.doorsOpenAt ?? sim.day.periodStartAt;
    const min = at === Number.MAX_SAFE_INTEGER
      ? SITTING.serviceStartHour * MPH + CLOCK.cells * CLOCK.cellMinutes + CLOCK.pickupAfterCloseMinutes
      : SITTING.serviceStartHour * MPH + Math.floor(Math.max(0, at - doors) * GAME_MINUTES_PER_SIM_SECOND);
    return strings.clock.time(String(Math.floor(min / MPH)), String(min % MPH).padStart(INCIDENTS.clockDigits, '0'));
  };
  const value = (r: ResultRow): string => {
    switch (r.key) {
      case 'money': return signedSek(r.delta);
      case 'credits': case 'experience': return `${sign(r.delta)}${num(r.delta)}`;
      case 'social': case 'ecological': return r.level !== undefined ? t.level(r.level, SUSTAINABILITY_LEVELS.max) : t.points(`${sign(r.delta)}${num(r.delta, 1)}`);
      case 'reputation': return t.points(`${sign(r.delta)}${num(r.delta, 1)}`);
      case 'knowledge': return `${r.detail.cleared}/${r.detail.total}`;
      case 'economic': return r.level !== undefined ? t.level(r.level, SUSTAINABILITY_LEVELS.max) : pct(r.delta);
    }
  };
  const note = (r: ResultRow): string => {
    switch (r.key) {
      case 'money': return t.notes.money(formatSek(r.detail.revenue), formatSek(r.detail.cost));
      case 'credits': return t.notes.credits;
      case 'reputation': return t.notes.reputation;
      case 'knowledge': return t.notes.knowledge(r.detail.cleared, r.detail.total);
      case 'experience': return t.notes.experience(r.detail.served, r.detail.rockets);
      case 'social': return t.notes.social;
      case 'economic': return t.notes.economic(pct(r.detail.margin));
      case 'ecological': return t.notes.ecological(kg(r.detail.kg));
    }
  };
  // Polletterna: det en händelse ändrade.
  const chips = (e: EveningEvent) => {
    const out: { key: string; Icon: LucideIcon; text: string; down: boolean }[] = [];
    if (e.credits) out.push({ key: 'credits', Icon: GraduationCap, text: `${sign(e.credits)}${num(e.credits)}`, down: e.credits < 0 });
    if (e.reputation) out.push({ key: 'reputation', Icon: Star, text: `${sign(e.reputation)}${num(e.reputation, 1)}`, down: e.reputation < 0 });
    if (e.guestsIn) out.push({ key: 'guests', Icon: Users, text: `+${e.guestsIn}`, down: false });
    if (e.kg) out.push({ key: 'kg', Icon: Trash2, text: kg(e.kg), down: true });
    if (e.cashSek) out.push({ key: 'cash', Icon: Coins, text: signedSek(e.cashSek), down: e.cashSek < 0 });
    return out;
  };
  const line = (e: EveningEvent): string => {
    if (e.kind === 'truck') return t.truckLine(kg(e.kg ?? 0));
    if (e.kind === 'chance') return t.chance;
    return e.steps ? t.stepsOf(e.steps.cleared, e.steps.total) : '';
  };
  const wasteKg = rows.find((r) => r.key === 'ecological')!.detail.kg;
  const dragLine = (d: EveningDrag): string => {
    switch (d.key) {
      case 'waste': return t.drags.waste(formatSek(d.detail.thrown), formatSek(d.detail.fee));
      case 'wrong': return t.drags.wrong(d.detail.count, signedSek(-d.sek));
      case 'stock': return t.drags.stock(formatSek(d.sek));
    }
  };
  const day = strings.calendar.weekdays[calendarFor(sim.day.dayNumber).weekday];
  return (
    <NxScreen testId="screen-R1" label={t.title} className="nx-result-screen">
      <div className="nx-result-grid" ref={rootRef}>
        <section className="nx-panel nx-result-stream" data-testid="result-events">
          <header className="nx-result-head">
            <div className="nx-label">{t.kicker(day)}</div>
            <h1 className="nx-heading" style={{ margin: 0 }}>{t.title}</h1>
            <div className="nx-small nx-muted">{t.stream}</div>
            {/* ORDER 341 C — överst: varför lokalen inte passar (kvarterets största gästgrupp valde någon annan). */}
            <PremisesMisfitLine sim={sim} />
            {/* ORDER 290 — kvällens pyramider: en per raket, fyllda med klarade steg. */}
            {events.some((e) => e.kind === 'rocket') && (
              <div className="nx-result-pyramids" data-testid="result-pyramids">
                <span className="nx-label">{strings.pyramid.tonight}</span>
                {events.filter((e) => e.kind === 'rocket' && e.steps).map((e, i) => (
                  <KnowledgePyramid key={`${e.id}-${i}`} small testId={`result-pyramid-${i}`} full={e.steps!.cleared === e.steps!.total}
                    levels={Array.from({ length: e.steps!.total }, (_, k) => (k < e.steps!.cleared ? 'filled' : k === e.steps!.cleared ? 'cracked' : 'empty'))} />
                ))}
              </div>
            )}
          </header>
          <ol className="nx-result-events">
            {events.length === 0 && <li className="nx-small nx-muted" style={{ padding: 'calc(20 * var(--nx-u)) calc(30 * var(--nx-u))' }}>{t.none}</li>}
            {events.map((e, i) => {
              const Icon = eventIcon(e);
              return (
                <li key={`${e.id}-${i}`} className="nx-result-event" data-testid="result-event" data-kind={e.kind} data-pop>
                  <span className="nx-result-icon" data-dim={e.kind === 'rocket' && e.steps ? e.steps.cleared < e.steps.total : false}><Icon size={22} strokeWidth={1.8} aria-hidden /></span>
                  <div style={{ minWidth: 0 }}>
                    <div className="nx-result-event-title">
                      <span className="nx-result-time">{e.clock ?? clock(e.at)}</span>
                      <span>{e.kind === 'truck' ? t.truck : e.title}</span>
                    </div>
                    <div className="nx-small nx-muted">{line(e)}</div>
                  </div>
                  <div className="nx-result-chips">
                    {chips(e).map((c) => (
                      <span key={c.key} className="nx-result-chip" data-down={c.down}><c.Icon size={14} strokeWidth={2} aria-hidden />{c.text}</span>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
          <EveningGuestsPanel sim={sim} />
          <WhereGuestsWentPanel sim={sim} />
          <EmptyRoomLine sim={sim} />
        </section>
        <section className="nx-result-gains" aria-label={t.gains}>
          <div className="nx-label" style={{ marginBottom: 'calc(12 * var(--nx-u))' }}>{t.gains}</div>
          <div className="nx-result-medals">
            {rows.map((r) => {
              const Icon = ICON[r.key];
              const Arrow = r.tone === 'lost' ? ArrowDownRight : ArrowUpRight;
              return (
                <div key={r.key} className="nx-panel nx-result-medal" data-pop data-result-row data-testid={`result-${r.key}`} data-tone={r.tone} data-delta={r.delta}>
                  <div className="nx-result-medal-top">
                    <span className="nx-result-icon"><Icon size={22} strokeWidth={1.8} aria-hidden /></span>
                    {r.tone !== 'even' && <Arrow size={20} strokeWidth={2} aria-label={r.tone === 'won' ? t.won : t.lost} />}
                  </div>
                  <div className="nx-num nx-result-value">{value(r)}</div>
                  {r.level !== undefined && <LevelDots level={r.level} previous={r.previousLevel ?? null} label={r.previousLevel != null ? t.previousLevel(r.previousLevel) : undefined} />}
                  <div className="nx-result-medal-label">{t.rows[r.key]}</div>
                  <div className="nx-small nx-muted">{note(r)}</div>
                </div>
              );
            })}
            <div className="nx-panel nx-result-medal" data-pop data-testid="result-waste" data-tone={wasteKg > 0 ? 'lost' : 'even'}>
              <div className="nx-result-medal-top"><span className="nx-result-icon"><Trash2 size={22} strokeWidth={1.8} aria-hidden /></span></div>
              <div className="nx-num nx-result-value">{kg(wasteKg)}</div>
              <div className="nx-result-medal-label">{t.waste}</div>
              <div className="nx-small nx-muted">{t.wasteNote}</div>
            </div>
          </div>
          {/* ORDER 318 — vad som drog ned kvällen (svinn, fel svar, inköp), störst först. */}
          {drags.length > 0 && (
            <div className="nx-panel nx-result-drags" data-pop data-testid="result-drags">
              <div className="nx-label">{t.drags.title}</div>
              <ul>
                {drags.map((d) => <li key={d.key} data-testid={`result-drag-${d.key}`} data-sek={d.sek}>{dragLine(d)}</li>)}
              </ul>
              {drags.some((d) => d.key === 'waste') && drags.some((d) => d.key === 'stock') && <div className="nx-small nx-muted">{t.drags.note}</div>}
            </div>
          )}
        </section>
      </div>
      {/* ORDER 323 §2 — knappen står fast nederst, utanför det som rullar (förut sticky ovanpå innehållet). */}
      <div className="nx-result-foot">
        <NxButton testId="result-continue" onClick={onContinue}>{t.continue}</NxButton>
      </div>
    </NxScreen>
  );
}
