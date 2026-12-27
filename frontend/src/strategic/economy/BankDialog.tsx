// ORDER 265 (Nexus v1 etapp 3) — banken: diagnos i ord och byte av
// verksamhet.
//
// Speldesign > Lånet: "Bankens besked formuleras som en diagnos i ord,
// aldrig som siffror: vad spelaren visat att hon kan och vad som saknas
// för nästa klass." > Uppgradering: byte vid veckoavräkningen (söndagen),
// eller vilken morgon som helst utan verksamhet.
//
// ORDER 271 — formen efter Designs skärmar B0a, B0b (första mötet med
// banken, introduktionen) och B1 (samtal med banken), paket 1. Reglerna
// är oförändrade (sim/economy.ts classOptions, requirementsFor): i
// introduktionen gäller klassens startkrav (F33, brons i Stensöta räcker
// för den första vinbaren), annars klasstabellens krav.

import { strings } from '../../content/strings';
import { BUSINESS_CLASSES, MEDAL_LEVELS, RENT, RISK, type BusinessClassId, type MedalRequirement } from '../../sim/balance';
import { ALL_PAVILIONS, canChangeClassToday, classOptions, classSpec, isIntroRentWeek, meetsRequirement, requirementsFor, upgradeDepositSek, weeklyRentSek, weeklyTargetSek, type ClassOption } from '../../sim/economy';
import { cachedBusinessValue as businessValue } from './businessValue';
import { restartLoanOffer } from '../simulation/restartLoan';
import { t as tt } from '../../content/nexusStrings';
import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import type { PavilionKey, SimulationState } from '../types';
import { calendarFor } from '../../sim/calendar';
import { numberWord } from '../simulation/eveningAccount';
import { NxButton } from '../ui/system/components';
import { CLASS_ICON, NxIcon, PAVILION_ICON } from '../ui/screens/icons';
import { MedalDisc } from '../ui/screens/MedalDisc';
import '../ui/screens/screens.css';
import { getLanguage, numberLocale } from '../../content/language';
import { SpeakerLine } from '../ui/SenderTag';

const e = strings.economy;

// ORDER 294 — introduktionshyran och den fulla hyran, i kronor.
// ORDER 296 — bankens villkor under säsongen: bara ränta, veckomålet,
// omförhandlingen och stängningen (balance.ts RISK).
function riskTermsLine(id: BusinessClassId): string {
  const target = strings.service.meters.sek(weeklyTargetSek(id).toLocaleString(numberLocale()));
  return tt(getLanguage(), 'risk.bank.terms', { target });
}

function introRentLine(id: BusinessClassId, week: number): string {
  const kr = (n: number) => n.toLocaleString(numberLocale());
  const weeks = numberWord(RENT.introWeeks);
  const firstFull = String(RENT.introWeeks + 1);
  const intro = weeklyRentSek(id, week);
  return intro === 0 ? e.introRentFree(weeks, firstFull, kr(weeklyRentSek(id))) : e.introRent(weeks, firstFull, kr(intro), kr(weeklyRentSek(id)));
}

function countWord(n: number): string {
  return e.counts[n] ?? String(n);
}

function joinWords(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} ${e.and} ${items[items.length - 1]}`;
}

function requirementInWords(req: MedalRequirement): string {
  const level = strings.knowledge.medals[req.level];
  const where = req.count === 1 && req.including.length === 1
    ? strings.knowledge.pavilions[req.including[0] as PavilionKey]
    : `${countWord(req.count)} ${req.count === 1 ? e.pavilionOne : e.pavilionMany}`;
  const including = req.including.length > 0 && !(req.count === 1 && req.including.length === 1)
    ? e.reqIncluding(joinWords(req.including.map((p) => strings.knowledge.pavilions[p as PavilionKey])))
    : '';
  return `${e.reqLevelIn(level, where)}${including}`;
}

/** ORDER 330 C — dag 1, innan spelaren har gjort något: ingen verksamhet, ingen medalj, inget övningsbesök och
 *  inget prov. Då har banken en egen diagnos (bankDayOne); senare dagar gäller den vanliga. */
export function bankNothingYet(sim: Pick<SimulationState, 'day' | 'medals' | 'economy' | 'introduction' | 'examsTaken'>): boolean {
  return sim.day.dayNumber === 1 && !sim.economy.businessClass && !Object.values(sim.medals).some(Boolean) && !sim.introduction?.practiced && !(sim.examsTaken ?? 0);
}

/** Bankens diagnos i ord: dag 1 innan spelaren har gjort något bankDayOne, annars medaljerna (shownInWords). */
export function bankDiagnosisInWords(sim: Pick<SimulationState, 'day' | 'medals' | 'economy' | 'introduction' | 'examsTaken'>): string {
  return bankNothingYet(sim) ? e.bankDayOne : shownInWords(sim.medals);
}

export function shownInWords(medals: SimulationState['medals']): string {
  const held = ALL_PAVILIONS.filter((p) => medals[p]);
  if (held.length === 0) return e.shownNothing;
  const byLevel = [...held].sort((a, b) => MEDAL_LEVELS.indexOf(medals[b]!) - MEDAL_LEVELS.indexOf(medals[a]!));
  return e.shown(joinWords(byLevel.map((p) => e.topics[p])));
}

export function missingInWords(id: BusinessClassId, medals: SimulationState['medals'], requirements: readonly MedalRequirement[] = classSpec(id).requirements): string | null {
  const unmet = requirements.filter((r) => !meetsRequirement(r, medals));
  if (unmet.length === 0) return null;
  return e.missing(e.classesDefinite[id], joinWords(unmet.map(requirementInWords)));
}

function optionLine(o: ClassOption, sim: SimulationState): string {
  switch (o.status) {
    case 'current': return e.current;
    case 'requirements': return missingInWords(o.id, sim.medals, requirementsFor(sim, o.id)) ?? '';
    case 'cash': return e.cashShort(e.classesDefinite[o.id]);
    case 'upgradeOnly': return e.upgradeOnly;
    case 'bankWait': return e.bankWait;
    case 'notBuilt': return e.notBuilt;
    case 'notFirst': return e.notFirst;
    case 'available': return '';
  }
}

interface Props {
  open: boolean;
  onClose: () => void;
  // ORDER 411 Del A — när spelaren klickar "Till Måltidens hus" i revansch-kortet.
  onOpenHouse?: () => void;
}

const sb = strings.screens.bank;

// ORDER 411 Del A (Anders 2026-12-27) — revansch-kortet i Hyttebanken.
// Visas när state.bankruptcyEvents har minst en händelse (dvs spelaren
// har gått igenom en konkurs) och spelaren inte har någon aktiv krog.
//
// Två lägen:
//   - inget nytt prov sedan konkursen (newMedals === 0): bankens besked
//     "Visa mig något nytt i Måltidens hus, så pratar vi." + knapp till huset.
//   - minst ett nytt prov: visa erbjudandet som fakta med uppdelning.
function RestartLoanCard({ onOpenHouse, onClose }: { onOpenHouse?: () => void; onClose: () => void }) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = getLanguage();
  const events = sim.bankruptcyEvents ?? [];
  if (events.length === 0) return null;
  const last = events[events.length - 1];
  const offer = restartLoanOffer(sim, last);
  const krs = (n: number) => n.toLocaleString(numberLocale());
  // ORDER 411c Punkt 4 (Anders 2026-12-27, väg A) — "Kvar på det gamla lånet: X kr".
  const carriedDebt = sim.economy.carriedDebt;
  const carriedDebtRow = carriedDebt && carriedDebt.principalSek > 0 ? (
    <p className="nx-small nx-muted" data-testid="bank-revansch-carried-debt">
      {tt(lang, 'risk.restartLoan.carriedDebt', { amount: krs(carriedDebt.principalSek) })}
    </p>
  ) : null;
  // ORDER 411b Punkt 1 (Anders 2026-12-27) — spelaren tog redan omstartslånet
  // efter senaste konkursen: visa det som bevisrad, ingen knapp.
  const alreadyTaken = sim.restartLoanTaken && sim.restartLoanTaken.atBankruptcyAt === last.at;
  if (offer.amountSek === null) {
    return (
      <div className="nxs-card" data-testid="bank-revansch-waiting">
        <div className="nx-label nx-accent-text">{tt(lang, 'risk.closed.bankSender')}</div>
        <p className="nx-body">{tt(lang, 'risk.restartLoan.waitingLine')}</p>
        {carriedDebtRow}
        {onOpenHouse && (
          <div className="nxs-mt-16 nxs-btn-secondary-w">
            <NxButton kind="secondary" testId="bank-revansch-open-house" onClick={onOpenHouse} arrow={false}>
              {tt(lang, 'risk.restartLoan.goToHouse')}
            </NxButton>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="nxs-card" data-testid="bank-revansch-offer">
      <div className="nx-label nx-accent-text">{tt(lang, 'risk.restartLoan.amountHeading')}</div>
      <p className="nx-body"><strong>{krs(offer.amountSek)} kr</strong></p>
      <p className="nx-small nx-muted" data-testid="bank-revansch-breakdown">
        {tt(lang, 'risk.restartLoan.breakdown', {
          base: krs(offer.breakdown.baseSek),
          extra: krs(offer.breakdown.perExtraMedalSek),
          newMedals: offer.newMedals,
          amount: krs(offer.amountSek)
        })}
      </p>
      {offer.breakdown.cappedAt !== null && offer.breakdown.raw > offer.breakdown.cappedAt && (
        <p className="nx-small nx-muted" data-testid="bank-revansch-capped">
          {tt(lang, 'risk.restartLoan.cappedNote', { max: krs(offer.breakdown.cappedAt) })}
        </p>
      )}
      {carriedDebtRow}
      {!alreadyTaken ? (
        <div className="nxs-mt-16 nxs-btn-primary-w">
          <NxButton testId="bank-revansch-take" onClick={() => { dispatch({ type: 'TAKE_RESTART_LOAN' }); onClose(); }}>
            {tt(lang, 'risk.restartLoan.takeLoan')}
          </NxButton>
        </div>
      ) : (
        <p className="nx-small nx-muted" data-testid="bank-revansch-taken">
          {tt(lang, 'risk.restartLoan.taken', { amount: krs(sim.restartLoanTaken!.amountSek) })}
        </p>
      )}
      <p className="nx-small nx-muted" data-testid="bank-revansch-flagged" data-flagged="true">
        {tt(lang, 'risk.restartLoan.evidenceFlagged')}
      </p>
    </div>
  );
}

// Paviljongerna i den ordning banken går igenom dem.
const SEEN_ORDER: readonly PavilionKey[] = ['maltidbiblioteket', 'stensota', 'metodkoket', 'kalastorget', 'gastronomiskateatern'];

function Say({ who, children, you }: { who: string; children: React.ReactNode; you?: boolean }) {
  // ORDER 330 A — banken talar med talarmärket (ikonen, namnet och rollen under) och repliken till höger.
  if (!you) return <SpeakerLine sender="bank" className="nxs-say-bank"><p className="nx-body">{children}</p></SpeakerLine>;
  return (
    <div className="nxs-say" data-you="true">
      <div className="nx-label">{who}</div>
      <p className="nx-body">{children}</p>
    </div>
  );
}

// "Det banken ser": medaljerna paviljong för paviljong.
function MedalsSeen({ held: medals, onlyHeld }: { held: SimulationState["medals"]; onlyHeld?: boolean }) {
  const k = strings.knowledge;
  const rows = SEEN_ORDER.filter((p) => !onlyHeld || medals[p]);
  return (
    <div className="nxs-mt-24" data-testid="bank-seen">
      <div className="nx-label" style={{ paddingBottom: 'calc(12 * var(--nx-u))', borderBottom: '1px solid var(--nx-rule)' }}>{sb.seen}</div>
      {rows.length === 0 && <p className="nx-body nx-muted nxs-mt-16">{e.shownNothing}</p>}
      {rows.map((p) => {
        const level = medals[p];
        return (
          <div key={p} className="nxs-medal-row" data-testid={`bank-seen-${p}`}>
            <NxIcon name={PAVILION_ICON[p]} size={30} />
            <span className="nxs-row-title">{k.pavilions[p]}</span>
            <span className="nxs-level">{level ? k.medals[level] : sb.none}</span>
            <MedalDisc level={level} size={36} />
          </div>
        );
      })}
    </div>
  );
}

function ClassTitle({ id }: { id: BusinessClassId }) {
  return (
    <div className="nxs-card-title">
      <NxIcon name={CLASS_ICON[id]} size={40} />
      <span>{e.classes[id]}</span>
    </div>
  );
}

function classBlurb(id: BusinessClassId): string {
  const seats = classSpec(id).seats;
  return `${seats === null ? sb.queue : sb.seats(seats)} ${sb.traits[id]}`;
}

function Header({ label, heading }: { label: string; heading: string }) {
  return (
    <header className="nxs-head">
      <div>
        <div className="nx-label nx-accent-text">{label}</div>
        <h1 className="nx-heading">{heading}</h1>
      </div>
      <NxIcon name="bank" size={56} />
    </header>
  );
}

// ORDER 384D (Anders 2026-12-11, A2) — "Verksamhetens värde = tillgångar
// + affärens värde (7-dagars snitt × 2–6 multiplikator, speglar rykte,
// kunskap, stämning och hållbarhet)." Samma rad visar också veckans mål
// så spelaren ser både nu-värdet och vad säsongen går mot.
function BusinessValueBlock() {
  const sim = useSimState();
  const v = businessValue(sim);
  const current = sim.economy.businessClass;
  const target = current ? weeklyTargetSek(current) : 0;
  const kr = (n: number) => `${Math.round(n).toLocaleString(numberLocale())} ${strings.economy.kr ?? 'kr'}`;
  const vl = strings.economy.value;
  return (
    <div className="nxs-card" data-testid="bank-business-value">
      <div className="nx-label nx-accent-text">{vl.heading}</div>
      <div className="nxs-value-rows">
        <div className="nxs-value-row">
          <span className="nx-small nx-muted">{vl.assets}</span>
          <strong data-testid="bv-assets">{kr(v.assetsSek)}</strong>
        </div>
        <div className="nxs-value-row">
          <span className="nx-small nx-muted">{vl.goodwill(v.multiplier.toLocaleString(numberLocale()))}</span>
          <strong data-testid="bv-goodwill">{kr(v.goodwillSek)}</strong>
        </div>
        <div className="nxs-value-row" data-kind="total">
          <span className="nx-label">{vl.total}</span>
          <strong data-testid="bv-total" className="nx-accent-text">{kr(v.totalSek)}</strong>
        </div>
        {target > 0 && (
          <div className="nxs-value-row" data-kind="target">
            <span className="nx-small nx-muted">{vl.target}</span>
            <strong data-testid="bv-target">{kr(target)}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

// ORDER 386 (Anders 2026-12-14, D15 §C3) — Bankens tre val efter veckan:
// Sälj och ta steget (CHOOSE_CLASS till nästa om det går), Låna (visar
// lånetaket) och Vänta en vecka (stäng utan åtgärd).
//
// ORDER 386 v12 (Anders 2026-12-14) — "Sälj och ta steget" är valbar bara
// när kassan OCH värdet räcker; annars visar knappen hur mycket som saknas.
// kravet för att ta steget: cash + businessValue(sim).totalSek >= upgradeDepositSek(next, medals).
function BankThreeChoices({ current, onClose }: { current: BusinessClassId; onClose: () => void }) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const t = strings.d15.bank;
  // Nästa klass i LADDER.playable som spelaren har krav för.
  const nextIdx = BUSINESS_CLASSES.list.findIndex((c) => c.id === current) + 1;
  const nextClass = BUSINESS_CLASSES.list[nextIdx]?.id as BusinessClassId | undefined;
  const option = nextClass !== undefined ? classOptions(sim).find((o) => o.id === nextClass) : undefined;
  const medalsMet = option?.status === 'available' || option?.status === 'cash';
  const depositSek = nextClass ? upgradeDepositSek(nextClass, sim.medals) : 0;
  const value = businessValue(sim).totalSek;
  const totalResources = sim.cash + value;
  const cashMet = depositSek === 0 || totalResources >= depositSek;
  const canStepUp = nextClass !== undefined && medalsMet && cashMet;
  const missing = Math.max(0, depositSek - totalResources);
  const loanCeiling = nextClass ? Math.round(weeklyRentSek(nextClass) * 20) : 0;
  const kr = (n: number) => `${Math.round(n).toLocaleString(numberLocale())} kr`;
  return (
    <div className="nxs-card" data-testid="bank-three-choices">
      <div className="nx-label nx-accent-text">{t.title}</div>
      <div className="nxs-bank-choices">
        <button
          type="button"
          className="nxs-bank-choice"
          data-testid="bank-sell-step"
          data-cash-met={cashMet}
          data-medals-met={medalsMet}
          disabled={!canStepUp}
          onClick={() => {
            if (!canStepUp || !nextClass) return;
            dispatch({ type: 'CHOOSE_CLASS', to: nextClass });
            onClose();
          }}
        >
          <strong>{t.sell}</strong>
          <span className="nx-small nx-muted" data-testid="bank-sell-sub">
            {canStepUp ? t.sellSub : missing > 0 ? t.sellMissing(kr(missing)) : (option ? optionLine(option, sim) : t.sellSub)}
          </span>
        </button>
        <button type="button" className="nxs-bank-choice" data-testid="bank-loan">
          <strong>{t.loan}</strong>
          <span className="nx-small nx-muted">{t.loanSub(kr(loanCeiling))}</span>
        </button>
        <button
          type="button"
          className="nxs-bank-choice"
          data-testid="bank-wait"
          onClick={onClose}
        >
          <strong>{t.wait}</strong>
          <span className="nx-small nx-muted">{t.waitSub}</span>
        </button>
      </div>
    </div>
  );
}

export function BankDialog({ open, onClose, onOpenHouse }: Props) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  if (!open) return null;
  const hasBankruptcyHistory = (sim.bankruptcyEvents?.length ?? 0) > 0;
  const current = sim.economy.businessClass;
  const week = calendarFor(sim.day.dayNumber).week;
  const canChange = canChangeClassToday(sim);
  const options = classOptions(sim);
  const anyMedal = ALL_PAVILIONS.some((p) => sim.medals[p]);
  const cal = calendarFor(sim.day.dayNumber);
  const weekday = strings.calendar.weekdays[cal.weekday];
  const choose = (id: BusinessClassId) => {
    dispatch({ type: 'CHOOSE_CLASS', to: id });
    onClose();
  };
  const diagnosis = (
    <div className="nxs-diag" data-testid="bank-diagnosis-box">
      <div className="nx-label">{sb.diagnosis}</div>
      <p data-testid="bank-diagnosis">
        {bankNothingYet(sim) ? e.bankDayOne : <>
          {current ? e.bankCurrent(e.classesDefinite[current]) : e.bankNone}{' '}
          {shownInWords(sim.medals)}{' '}
          {!anyMedal && !current ? e.bankNoLoan : ''}
        </>}
      </p>
    </div>
  );

  // ORDER 411 Del A (Anders 2026-12-27) — efter konkurs: banken visar
  // revansch-kortet i stället för introduktionen. Revansch-kortet visas
  // ovanför B1-samtalet när current === null och det finns en
  // konkurshändelse i historiken.
  if (hasBankruptcyHistory && current === null) {
    return (
      <div className="nx nx-screen nxs-over nx-safe-area" role="dialog" aria-modal="true" aria-label={e.bankHeading} data-testid="bank-dialog">
        <div data-testid="screen-B-revansch">
          <Header label={sb.firstLabel(weekday)} heading={sb.firstHeading} />
        </div>
        <div className="nxs-bank-grid">
          <div>
            <Say who={sb.speaker}>{tt(getLanguage(), 'risk.restartLoan.waitingLine')}</Say>
            <MedalsSeen held={sim.medals} />
          </div>
          <div>
            <RestartLoanCard onClose={onClose} onOpenHouse={onOpenHouse ? () => { onClose(); onOpenHouse(); } : undefined} />
            {diagnosis}
          </div>
        </div>
        <footer className="nxs-foot">
          <NxButton kind="quiet" testId="close-bank" onClick={onClose}>{strings.knowledge.close}</NxButton>
        </footer>
      </div>
    );
  }
  // ORDER 315b — i introduktionen erbjuder Åsa foodtrucken (sim/ladder.ts
  // introOffer); banken lånar ut först vid köpet av vinbaren.
  if (sim.introduction && current === null) {
    return (
      <div className="nx nx-screen nxs-over nx-safe-area" role="dialog" aria-modal="true" aria-label={e.bankHeading} data-testid="bank-dialog">
        <div data-testid="screen-B0-truck">
          <Header label={sb.firstLabel(weekday)} heading={sb.firstHeading} />
        </div>
        <div className="nxs-bank-grid">
          <div>
            <Say who={sb.speaker}>{strings.ladder.bankIntro}</Say>
          </div>
          <div>{diagnosis}</div>
        </div>
        <footer className="nxs-foot">
          <NxButton kind="quiet" testId="close-bank" onClick={onClose}>{strings.knowledge.close}</NxButton>
        </footer>
      </div>
    );
  }
  // B1 — samtal med banken: diagnos i ord, det som går att byta till och
  // det som saknas.
  const others = BUSINESS_CLASSES.list.filter((c) => c.id !== current);
  const availableIds = others.filter((c) => options.find((o) => o.id === c.id)?.status === 'available').map((c) => c.id);
  const missing = others.filter((c) => options.find((o) => o.id === c.id)?.status !== 'available');
  const label = !cal.isServiceDay
    ? `${weekday} · ${e.settlement.heading} · ${e.bankHeading}`
    : `${weekday} · ${e.bankHeading}`;
  return (
    <div className="nx nx-screen nxs-over nx-safe-area" role="dialog" aria-modal="true" aria-label={e.bankHeading} data-testid="bank-dialog">
      <div data-testid="screen-B1">
        <Header label={label} heading={sb.heading} />
      </div>
      <div className="nxs-bank-grid">
        <div>
          <Say who={sb.speaker}>
            {current ? e.bankCurrent(e.classesDefinite[current]) : e.bankNone} {shownInWords(sim.medals)}
          </Say>
          {!canChange && <Say who={sb.speaker}>{e.onlySunday}</Say>}
          {current && isIntroRentWeek(week) && <div data-testid="bank-intro-rent"><Say who={sb.speaker}>{introRentLine(current, week)}</Say></div>}
          {current && <div data-testid="bank-risk-terms"><Say who={sb.speaker}>{riskTermsLine(current)}</Say></div>}
          <MedalsSeen held={sim.medals} />
        </div>
        <div>
          {diagnosis}
          {current && <BusinessValueBlock />}
          {current && (
            <div className="nxs-card" data-kind="current" data-testid={`class-${current}`}>
              <div className="nx-label nx-muted">{e.current}</div>
              <ClassTitle id={current} />
              {/* ORDER 384D del 2 (Anders 2026-12-12, A2) — Sälj verksamheten tillbaka
                  till banken. canChange styr samma gate som byte av klass (söndagen). */}
              {canChange && (
                <div className="nxs-mt-16 nxs-btn-secondary-w">
                  <NxButton
                    kind="secondary"
                    testId="sell-business"
                    onClick={() => { dispatch({ type: 'SELL_BUSINESS' }); onClose(); }}
                    arrow={false}
                  >
                    {strings.economy.sellBusiness}
                  </NxButton>
                </div>
              )}
            </div>
          )}
          {/* ORDER 386 (Anders 2026-12-14, D15 §C3) — Bankens tre val efter veckan.
              Sälj-och-stig är CHOOSE_CLASS till nästa; Låna visar nuvarande lånetak;
              Vänta en vecka stänger. Visas bara på söndag (canChange) med egen verksamhet. */}
          {current && canChange && <BankThreeChoices current={current} onClose={onClose} />}
          {availableIds.map((id) => (
            <div key={id} className="nxs-card" data-testid={`class-${id}`}>
              <div className="nx-label nx-accent-text">{sb.canChange}</div>
              <ClassTitle id={id} />
              <p className="nx-small nxs-mt-8">{classBlurb(id)}</p>
              {canChange && (
                <div className="nxs-mt-16 nxs-btn-secondary-w">
                  <NxButton kind="secondary" testId={`choose-${id}`} onClick={() => choose(id)} arrow={false}>
                    {e.choose(e.classes[id])}
                  </NxButton>
                </div>
              )}
            </div>
          ))}
          {missing.map((c) => {
            const o = options.find((x) => x.id === c.id)!;
            return (
              <div key={c.id} className="nxs-card" data-kind="missing" data-testid={`class-${c.id}`}>
                <div className="nx-label nx-muted">{sb.missing}</div>
                <div className="nxs-card-title" style={{ fontSize: 'calc(32 * var(--nx-u))' }}>
                  <NxIcon name="lock" size={32} />
                  <span>{e.classes[c.id]}</span>
                </div>
                <p className="nx-small nxs-mt-8">{optionLine(o, sim)}</p>
              </div>
            );
          })}
        </div>
      </div>
      <footer className="nxs-foot">
        <span />
        <div className="nxs-foot-buttons">
          <div className="nxs-btn-primary-w">
            <NxButton testId="close-bank" onClick={onClose}>
              {current ? sb.stay(e.classesDefinite[current]) : strings.knowledge.close}
            </NxButton>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ORDER 318 (Anders 2026-10-07, provspelet: kassan nådde −5 409 kr i vecka 1)
// — Bankens varning före stängningen, efter första och andra bokslutet under
// noll i rad (RISK.closeAfterWeeksBelowZero). Null när ingen varning gäller.
export function bankBelowZeroWarning(sim: SimulationState): string | null {
  const below = sim.economy.risk?.belowZeroInRow ?? 0;
  if (!sim.economy.businessClass || below <= 0 || sim.economy.risk?.closedWeek != null) return null;
  const left = RISK.closeAfterWeeksBelowZero - below;
  const lang = getLanguage();
  if (left === 2) return tt(lang, 'risk.bank.twoLeft');
  if (left === 1) return tt(lang, 'risk.bank.oneLeft');
  return null;
}

// Söndagens avräkning i ord (tidningen kommer i etapp 5).
export function settlementInWords(sim: SimulationState): string[] {
  const s = sim.economy.lastSettlement;
  if (!s) return [];
  const lines: string[] = [];
  if (s.floorSek <= 0) lines.push(e.settlement.noFloor);
  else if (s.topUpSek > 0) lines.push(e.settlement.topUp);
  else lines.push(e.settlement.aboveFloor);
  if (s.amortisationSek > 0) lines.push(e.settlement.amortised);
  // ORDER 280 — hyran och veckans löner står i avräkningen och i tidningen.
  const sek = (v: number) => strings.service.meters.sek(Math.round(v).toLocaleString(numberLocale()));
  if ((s.rentSek ?? 0) > 0) lines.push(e.settlement.rent(sek(s.rentSek!)));
  if ((s.wagesSek ?? 0) > 0) lines.push(e.settlement.wages(sek(s.wagesSek!)));
  if ((s.coursesSek ?? 0) > 0) lines.push(e.settlement.courses(sek(s.coursesSek!)));
  // ORDER 296 — veckomålet, omförhandlingen och kassan under noll.
  const lang = getLanguage();
  if (s.targetSek !== undefined && s.targetSek > 0) {
    lines.push(tt(lang, s.targetHit ? 'risk.settle.hit' : 'risk.settle.miss', { n: sek(s.revenueSek), target: sek(s.targetSek) }));
  }
  if (s.renegotiatedNow) lines.push(tt(lang, 'risk.settle.renegotiated'));
  // ORDER 303 E — dricksen till personalen och veckans sociala hållbarhet.
  if (s.social) lines.push(e.settlement.social(sek(s.social.tipsSek), Math.round(s.social.stamina * 100), Math.round(s.social.wellbeing * 100)));
  const below = sim.economy.risk?.belowZeroInRow ?? 0;
  if (below > 0 && !s.closedNow) {
    const warning = bankBelowZeroWarning(sim);
    lines.push(warning ?? tt(lang, 'risk.settle.below', { weeks: below, max: RISK.closeAfterWeeksBelowZero }));
  }
  if (s.downgradedFrom) {
    lines.push(
      s.downgradedTo
        ? e.settlement.downgraded(e.classesDefinite[s.downgradedFrom], e.classesDefinite[s.downgradedTo])
        : e.settlement.downgradedToNothing(e.classesDefinite[s.downgradedFrom])
    );
  }
  return lines;
}
