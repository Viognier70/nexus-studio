// ORDER 267 (Nexus v1 etapp 5) — mentorn i introduktionen.
// ORDER 271 — formen efter Designs skärmar M1 och M2 (paket 1).
//
// Speldesign > Introduktionen: "En mentor från Campus möter spelaren och
// följer henne genom första dagen: ett övningsbesök, ett prov och
// bankmötet. […] Mentorn försvinner sedan och dyker bara upp igen om
// spelaren nedgraderas."
//
// En replik per steg (sim/introduction.ts introductionStep), och ett
// avsked när verksamheten har fått sitt namn. När och vad är oförändrat;
// se ui/screens/mentor.ts för hur skärmen (M1) och raden i morgonens
// schema delar på repliken. M2: vid första servicen pekar mentorn på
// raketkortet och mätarna.

import { strings } from '../../content/strings';
import { calendarFor } from '../../sim/calendar';
import { SEASON } from '../../sim/balance';
import { useSimDispatch, useSimSelector } from '../simulation/SimulationProvider';
import { NxButton } from './system/components';
import { MENTOR_STEPS, useMentor } from './screens/mentor';
import { AsaBubble, AsaPortrait } from './AsaBubble';
import { rulesCardDue } from './RulesPanel';
import { BankBeskedPanel } from '../business/BankBeskedPanel';
import { progression } from '../business/progressionRules';
import './screens/screens.css';
import { SenderTag } from './SenderTag';
import { t as tt, type StringKey } from '../../content/nexusStrings';
import { useLanguage } from '../../content/language';
import type { PavilionKey } from '../types';

const t = strings.introduction;
const s = strings.screens;

// Första meningen blir rubrik, resten bröd (M1: "Välkommen till Grythyttan." över repliken).
export function splitLine(line: string): { head: string; body: string } {
  const m = line.match(/^(.+?[.!?])\s+(.*)$/s);
  return m ? { head: m[1], body: m[2] } : { head: line, body: '' };
}

// ORDER 410 Del 1.8 (Anders 2026-12-26) — "Åsas sista ruta" leder direkt in i
// en första övningsrunda i Stensöta. Anropas från M1-skärmens Vidare-knapp
// när step === 'practice'. Passas från StrategicApp där setPracticeOpen bor.
interface MentorPanelProps {
  onOpenPractice?: (pavilion: PavilionKey) => void;
}

export function MentorPanel({ onOpenPractice }: MentorPanelProps = {}) {
  // ORDER 384 prestanda — selektor för de två fält MentorPanel läser (period
  // räknas inte, mentor-kontexten styr själv).
  const rulesDue = useSimSelector((s) => rulesCardDue(s));
  const dayNumber = useSimSelector((s) => s.day.dayNumber);
  // ORDER 399 Del 4 §1 — bankens besked ska synas också under introt.
  // MentorPanel-skärmen är full-screen (position fixed, inset 0, opak bakgrund),
  // så morgonrutans MorningBankBesked göms bakom den. Visa besked-panelen i
  // mentor-skärmens tomma övre högra yta när banken har något att säga.
  const showBankBesked = useSimSelector((s) => progression(s).bankState !== 'operational');
  // ORDER 389G.6 (Anders 2026-12-16) — ingen Åsa-pratbubbla under kvällen
  // (servicen). Åsas text ska bara stå i morgon/eftermiddag; under kvällen
  // täckte bubblan 'Du kan ta steget' och lämnar ingen plats för kön.
  const periodNow = useSimSelector((s) => s.day.period);
  const dispatch = useSimDispatch();
  const mentor = useMentor();
  const lang = useLanguage();
  if (!mentor.showScreen || mentor.step === null || mentor.line === null) return null;
  if (periodNow === 'lunch' || periodNow === 'dinner') return null;
  // ORDER 384A §12 (Anders 2026-12-11) — reglerna och Åsa ska inte visas samtidigt.
  // Regelkortet dag 1 (rulesCardDue) står ovanpå Åsas välkomsttext i startflödet.
  // Provspel 2026-12-11: två rutor syns samtidigt — svårt att veta vilken man ska stänga.
  if (rulesDue) return null;

  // ORDER 313 §2 — Åsa när satsningarna öppnas (efter första provet).
  // ORDER 317 — i Designs pratbubbla (D6, AsaBubble).
  if (mentor.step === 'unlocked') {
    return <AsaBubble step="unlocked" line={mentor.line} nextTestId="mentor-close-unlocked" onNext={() => dispatch({ type: 'SAY_UNLOCKED' })} />;
  }

  if (mentor.step === 'service') {
    return (
      <>
        <span hidden data-testid="screen-M2" />
        <AsaBubble step="service" line={mentor.line} nextTestId="mentor-close-service" onNext={mentor.closeService} />
      </>
    );
  }

  const cal = calendarFor(dayNumber);
  const { head, body } = splitLine(mentor.line);
  const farewell = mentor.step === 'farewell';
  return (
    <div className="nx nxs-mentor-screen" role="dialog" aria-label={t.mentor} data-testid="mentor" data-step={mentor.step}>
      <div className="nx-label nxs-on-dark" data-testid="screen-M1">
        {strings.calendar.weekdays[cal.weekday]} · {s.mentor.campus} · {strings.calendar.week(cal.week, SEASON.weeks)}
      </div>
      {showBankBesked && (
        <div style={{ position: 'absolute', top: 24, right: 24, zIndex: 2 }}>
          <BankBeskedPanel />
        </div>
      )}
      {/* ORDER 317 — Designs porträtt av Åsa (D6) i stället för monogrammet. */}
      {/* ORDER 330 A — namnet och rollen under porträttet, inte i ett märke ovanför repliken. */}
      <div className="nxs-mentor-portrait nx-asa-m1" data-testid="portrait-mentor">
        <AsaPortrait />
        <div className="nxs-mentor-who" data-testid="speaker-tag">
          <span className="nx-sender-name" data-testid="sender" data-sender="asa">{tt(lang, 'sender.asa' as StringKey)}</span>
          <span className="nx-sender-sub">{tt(lang, 'sender.asa.sub' as StringKey)}</span>
        </div>
      </div>
      <div className="nxs-mentor-dialog" data-testid="speaker-text">
        <div className="nxs-row-between">
          <SenderTag sender="asa" className="nxs-mentor-narrow-tag" />
          <div className="nx-label nx-accent-text">{s.mentor.label}</div>
          <div className="nxs-dots" aria-label={s.mentor.stepOf(mentor.index ?? 1, MENTOR_STEPS.length)} role="img">
            {MENTOR_STEPS.map((st, i) => (
              <span key={st} data-on={i + 1 === mentor.index} />
            ))}
          </div>
        </div>
        <h2 className="nx-heading nxs-mt-24">{head}</h2>
        {body && <p className="nx-body nxs-mt-24 nxs-measure">{body}</p>}
        <div className="nxs-row nxs-mt-40">
          <div className="nxs-w-300">
            {farewell ? (
              <NxButton testId="mentor-close" onClick={mentor.closeFarewell} autoFocus>{t.farewellClose}</NxButton>
            ) : (
              <NxButton
                testId="mentor-next"
                onClick={() => {
                  mentor.next();
                  // ORDER 410 Del 1.8 — practice-stegets Vidare öppnar övningsrummet
                  // i Stensöta direkt, utan att spelaren själv ska leta sig via
                  // Måltidens hus → medaljerna → Öva.
                  if (mentor.step === 'practice' && onOpenPractice) onOpenPractice('stensota');
                }}
                autoFocus
              >{strings.knowledge.next}</NxButton>
            )}
          </div>
          {!farewell && (
            <NxButton kind="quiet" testId="mentor-skip" onClick={mentor.skip}>{s.mentor.skip}</NxButton>
          )}
        </div>
      </div>
    </div>
  );
}
