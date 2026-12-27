// ORDER 264 (Nexus v1 etapp 2) — Måltidens hus: välj paviljong, öva
// eller gör prov, svara, se resultatet.
// ORDER 271 — formen efter Designs skärmar i paket 1:
//   MD1 medaljerna — huset: fem paviljonger × fyra steg, Teatern låst,
//       med övning och prov per paviljong;
//   O1  öva/prov   — frågeställaren till vänster, frågan till höger
//       (QuestionCard);
//   MD2 ny medalj  — ögonblicket när ett prov ger en medalj: rött fält,
//       medaljen faller in, två ringar, raderna, hållbild vid 1,2 s.
//       Spelet går inte vidare av sig självt. Utan rörelse vid
//       reduced motion;
//   O2  resultatet — en ruta per fråga i stället för en poängsiffra,
//       medaljen.
// Samma dispatch som förut (VISIT_PAVILION, ANSWER_VISIT,
// NEXT_VISIT_QUESTION, CLOSE_VISIT).
//
// Speldesign > Kunskapen. Paviljongerna som platser på kartan byggs i
// etapp 11; tills dess nås de härifrån, från morgonens schema. Dialogen
// är öppen så länge ett besök pågår, också efter en omladdning mitt i
// ett besök (besöket ligger i simuleringens tillstånd).

import { openKnowledgeFoundation } from './KnowledgeFoundation';
import { useEffect, useState } from 'react';
import { strings } from '../../../content/strings';
import { EXAM, MEDAL_LEVELS } from '../../../sim/balance';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { introductionStep } from '../../../sim/introduction';
import type { MedalLevelId, PavilionKey, PavilionVisitState } from '../../types';
import {
  canVisit,
  isPavilionUnlocked,
  medalRank,
  nextExamLevel,
  scheduleSlotsLeft,
  THEATRE
} from '../pavilionVisit';
import { bankQuestionById } from '../questionBank';
import { QuestionCard } from './QuestionCard';
import { MaltidensHusRoom } from './MaltidensHusRoom';
import { OrdningCard } from '../../ui/service/OrdningCard';
import { BildvalCard } from '../../ui/service/BildvalCard';
import { InspektionScreen } from '../../ui/service/InspektionScreen';
import { forloppQuestionById, isForloppId } from '../forloppRegistry';
import { bildvalQuestionById, isBildvalId } from '../bildvalRegistry';
import { numberWord } from '../../simulation/eveningAccount';
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion';
import { NxButton } from '../../ui/system/components';
import { NxIcon, PAVILION_ICON } from '../../ui/screens/icons';
import { MedalDisc } from '../../ui/screens/MedalDisc';
import { Portrait } from '../../ui/screens/Portrait';
import '../../ui/screens/screens.css';
import { SenderTag } from '../../ui/SenderTag';

const ORDER: readonly PavilionKey[] = ['maltidbiblioteket', 'metodkoket', 'stensota', 'kalastorget', THEATRE];
const k = strings.knowledge;
const h = strings.screens.house;

function capital(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ORDER 360M §4 — summering per kunskapsaxel efter provet.
function AxisSummary({ visit }: { visit: PavilionVisitState }) {
  const byAxis: Record<string, { correct: number; total: number }> = {
    episteme: { correct: 0, total: 0 },
    techne: { correct: 0, total: 0 },
    phronesis: { correct: 0, total: 0 }
  };
  visit.answers.forEach((a, i) => {
    const id = visit.questionIds[i];
    let axis: string | undefined;
    if (isForloppId(id)) axis = forloppQuestionById(id)?.axis;
    else if (isBildvalId(id)) axis = bildvalQuestionById(id)?.axis;
    else axis = bankQuestionById(id)?.axis;
    if (axis && byAxis[axis]) {
      byAxis[axis].total += 1;
      if (a.correct) byAxis[axis].correct += 1;
    }
  });
  const rows = Object.entries(byAxis).filter(([_, v]) => v.total > 0);
  if (rows.length === 0) return null;
  const a = strings.screens.house.axisSummary;
  return (
    <div className="nxs-mt-24" data-testid="axis-summary">
      <div className="nx-label nx-accent-text">{a.heading}</div>
      <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
        {rows.map(([axis, v]) => (
          <li key={axis} data-testid={`axis-${axis}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
            <span>{k.axes[axis as keyof typeof k.axes]}</span>
            <strong>{v.correct} / {v.total}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  /** ORDER 409c (Anders 2026-12-26) — öppnar ORDER 409:s PracticeRoom för
   * en paviljong. När prop:en är satt visas en "Öva"-knapp per paviljong
   * i medaljerna-vyn (MD1) som tar spelaren direkt in i övningsrummet.
   * Utan prop:en döljs knappen (så gamla tester fortfarande passerar). */
  onOpenPractice?: (pavilion: PavilionKey) => void;
}

// En nyckel per besök, så att ögonblicket (MD2) visas en gång per medalj.
function visitKey(v: PavilionVisitState): string {
  return `${v.pavilion}:${v.level}:${v.questionIds.join(',')}`;
}

export function MaltidensHusDialog({ open, onClose, onOpenPractice }: Props) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const still = usePrefersReducedMotion();
  const visit = sim.pavilionVisit;
  // Medaljen som just tagits (MD1: "Silver i dag"), tills huset stängs.
  const [fresh, setFresh] = useState<{ pavilion: PavilionKey; level: MedalLevelId } | null>(null);
  const [momentSeen, setMomentSeen] = useState<string | null>(null);
  // ORDER 360M §3 — övningens ämnesvalssida visas en gång per visit.
  const [practiceStarted, setPracticeStarted] = useState(false);
  const awarded = visit?.result?.medalAwarded ?? null;
  useEffect(() => {
    if (visit && awarded) setFresh({ pavilion: visit.pavilion, level: awarded });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awarded, visit?.pavilion]);
  useEffect(() => {
    if (!open && !visit) setFresh(null);
  }, [open, visit]);
  // Nollställ ämnesvalet mellan besök (visit.mode === exam saknar skärmen helt).
  useEffect(() => {
    if (!visit || visit.answers.length > 0) return;
    setPracticeStarted(false);
  }, [visit?.pavilion, visit?.mode, visit]);
  // ORDER 380C §3 (Anders 2026-12-10) — inspektionen renderas bara när spelaren aktivt är
  // inne i Måltidens hus (open=true). Reducern rensar sim.inspektion vid CLOSE_VISIT,
  // dygnsrollover och vid husstängning (StrategicApp.onClose dispatchar INSPEKTION_CLOSE),
  // så orphan-läge skymtar inte bakom morgonpanelerna. Period-check bevaras som extra
  // försvar.
  const inspektionActive = !!sim.inspektion && open && sim.day.period === 'morning';
  if (!open && !visit && !inspektionActive) return null;

  // ORDER 377 §2 — Inspektionen i Metodköket. Visa dess skärm så länge rundan pågår;
  // post-runda kör InspektionScreen själv facitet och ropar onClose när spelaren stänger.
  if (inspektionActive) {
    return <InspektionScreen onClose={onClose} />;
  }

  // MD2 — ny medalj.
  if (visit && visit.result && awarded && momentSeen !== visitKey(visit)) {
    const level = capital(k.medals[awarded]);
    return (
      <div className="nx nxs-moment" data-still={still ? 'true' : 'false'} role="dialog" aria-modal="true" aria-label={h.newMedal} data-testid="screen-MD2">
        <div className="nxs-moment-medal">
          <span className="nxs-moment-ring" />
          <span className="nxs-moment-ring" data-ring="inner" />
          <span className="nxs-moment-drop">
            <MedalDisc level={awarded} size={420} pavilion={visit.pavilion} label={h.medalCaption(level, k.pavilions[visit.pavilion])} />
          </span>
        </div>
        <div>
          <div className="nx-label nxs-line-1">{h.newMedal}</div>
          <h1 className="nxs-moment-title nxs-line-2">{h.medalTitle(level, k.pavilions[visit.pavilion])}</h1>
          <div className="nxs-hold nxs-mt-40 nxs-w-300">
            <button type="button" className="nx-btn nxs-btn-white" data-testid="medal-continue" onClick={() => setMomentSeen(visitKey(visit))} autoFocus>
              <span>{h.continue}</span>
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // O2 — resultatet.
  if (visit && visit.result) {
    const r = visit.result;
    const pavilionName = k.pavilions[visit.pavilion];
    const wrong = r.total - r.correct;
    const headline =
      visit.mode === 'practice'
        ? h.practiceDone
        : r.passed
          ? h.passed(capital(k.medals[visit.level]), pavilionName)
          : h.almost;
    const lines: string[] = [];
    if (visit.mode === 'practice') lines.push(h.practiceCredits);
    if (wrong > 0) lines.push(h.waited(wrong, capital(numberWord(wrong))));
    if (visit.mode === 'exam' && !r.passed) lines.push(h.need(numberWord(EXAM.correctToPass), numberWord(r.total)));
    const shown: MedalLevelId | undefined = r.passed ? visit.level : sim.medals[visit.pavilion];
    return (
      <div className="nx nx-screen nxs-over nx-safe-area" role="dialog" aria-modal="true" aria-label={k.houseHeading} data-testid="maltidens-hus">
        <div data-testid="visit-result" style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
          <header className="nxs-head" data-testid="screen-O2">
            <div>
              <SenderTag sender="house" />
              <div className="nx-label nx-accent-text">
                {pavilionName} · {visit.mode === 'practice' ? k.practice : k.exam(k.medals[visit.level])}
              </div>
              <h1 className="nx-heading">{visit.mode === 'practice' ? h.practiceHeading : h.examHeading}</h1>
            </div>
          </header>
          <div className="nxs-result-grid">
            <div>
              <div className="nxs-boxes" role="img" aria-label={h.boxesAria(r.correct, r.total)} data-testid="result-boxes" data-correct={r.correct}>
                {visit.answers.map((a, i) => <span key={i} data-on={a.correct} />)}
              </div>
              <h2 className="nx-display nxs-mt-40" data-testid="result-headline">{headline}</h2>
              <p className="nx-body nxs-mt-24">{lines.join(' ')}</p>
              {/* ORDER 360M §4 — summering: antal rätt per kunskapsaxel (episteme/techne/phronesis). */}
              {visit.mode === 'exam' && <AxisSummary visit={visit} />}
            </div>
            <div>
              <MedalDisc level={shown} size={280} pavilion={visit.pavilion} />
              <div className="nxs-row-title nxs-mt-24">
                {shown ? h.medalCaption(capital(k.medals[shown]), pavilionName) : k.noMedal}
              </div>
            </div>
          </div>
          <footer className="nxs-foot" style={{ marginTop: 'auto' }}>
            <span />
            <div className="nxs-foot-buttons">
              <div className="nxs-btn-secondary-w">
                <NxButton
                  kind="secondary"
                  testId="close-visit"
                  arrow={false}
                  onClick={() => {
                    dispatch({ type: 'CLOSE_VISIT' });
                    onClose();
                  }}
                >
                  {k.back}
                </NxButton>
              </div>
              {/* ORDER 360L §1 — direkt väg från medaljsidan till foodtrucken när
                  spelaren just har klarat inträdesprovet. Stänger huset och lämnar
                  Åsas erbjudande och lyckohjulet på morgonens vy. */}
              {introductionStep(sim) === 'bank' && r.passed ? (
                <div className="nxs-btn-primary-w">
                  <NxButton testId="visit-to-truck" onClick={() => { dispatch({ type: 'CLOSE_VISIT' }); onClose(); }} autoFocus>
                    {h.toTruck}
                  </NxButton>
                </div>
              ) : (
                <div className="nxs-btn-primary-w">
                  <NxButton testId="visit-to-medals" onClick={() => dispatch({ type: 'CLOSE_VISIT' })} autoFocus>
                    {h.toMedals}
                  </NxButton>
                </div>
              )}
            </div>
          </footer>
        </div>
      </div>
    );
  }

  // ORDER 360M §3 — övningens ämnesval och bakgrund: innan första frågan visas en kort
  // sida med paviljongens ämnen och en "Börja öva"-knapp. Visas bara i övningen och bara
  // innan första svar.
  if (visit && visit.mode === 'practice' && visit.answers.length === 0 && !practiceStarted) {
    const pavilionName = k.pavilions[visit.pavilion];
    const ps = strings.screens.house.practiceStart;
    return (
      <div className="nx nx-screen nxs-over nx-safe-area" role="dialog" aria-modal="true" aria-label={k.houseHeading} data-testid="maltidens-hus">
        <div data-testid="practice-start" style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
          <header className="nxs-head">
            <div>
              <SenderTag sender="house" />
              <div className="nx-label nx-accent-text">{pavilionName} · {k.practice}</div>
              <h1 className="nx-heading">{ps.heading}</h1>
            </div>
          </header>
          <div style={{ padding: '24px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p className="nx-body nxs-measure">{ps.intro(pavilionName)}</p>
            <div>
              <div className="nx-label nx-accent-text">{ps.axesHeading}</div>
              {/* ORDER 384A §10 / 384C (Anders 2026-12-11, A6) — spelets kortform först
                  (Veta/Göra/Bedöma), de grekiska orden som underetikett. */}
              <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
                <li style={{ padding: '6px 0' }}><strong>{k.axesShort.episteme}</strong> <span className="nx-small nx-muted">({k.axes.episteme})</span> — {ps.axisBodies.episteme}</li>
                <li style={{ padding: '6px 0' }}><strong>{k.axesShort.techne}</strong> <span className="nx-small nx-muted">({k.axes.techne})</span> — {ps.axisBodies.techne}</li>
                <li style={{ padding: '6px 0' }}><strong>{k.axesShort.phronesis}</strong> <span className="nx-small nx-muted">({k.axes.phronesis})</span> — {ps.axisBodies.phronesis}</li>
              </ul>
            </div>
          </div>
          <footer className="nxs-foot" style={{ marginTop: 'auto' }}>
            <span />
            <div className="nxs-btn-primary-w">
              <NxButton testId="practice-start-begin" onClick={() => setPracticeStarted(true)} autoFocus>
                {ps.begin}
              </NxButton>
            </div>
          </footer>
        </div>
      </div>
    );
  }

  // O1 — en fråga.
  if (visit) {
    const i = visit.showingExplanation ? visit.answers.length - 1 : visit.answers.length;
    const currentId = visit.questionIds[i];
    const answer = visit.showingExplanation ? visit.answers[i] : null;
    const last = visit.answers.length >= visit.questionIds.length;
    const pavilionName = k.pavilions[visit.pavilion];
    const modeLabel = visit.mode === 'practice' ? k.practice : k.exam(k.medals[visit.level]);

    // ORDER 377 — bildval (BildvalQuestion): markera rätt bild(er) i rutnätet.
    if (currentId && isBildvalId(currentId)) {
      const bild = bildvalQuestionById(currentId);
      if (!bild) return null;
      return (
        <div className="nx nxs-q nxs-q-with-room nx-safe-area" role="dialog" aria-modal="true" aria-label={k.houseHeading} data-testid="maltidens-hus">
          <MaltidensHusRoom pavilion={visit.pavilion} mode={visit.mode} medal={sim.medals[visit.pavilion] ?? null} />
          <div className="nxs-q-left">
            <div className="nxs-q-name">
              <div className="nx-label">{pavilionName} · {modeLabel}</div>
              <div className="nx-mid nxs-mt-8">{k.askers[bild.askerRole ?? 'kock']}</div>
            </div>
          </div>
          <div className="nxs-q-right" data-testid="screen-O1-bildval">
            <div className="nx-label nx-accent-text" style={{ marginBottom: 8 }}>
              {(visit.mode === 'practice' ? h.practiceLabel : modeLabel)} · {k.questionOf(i + 1, visit.questionIds.length)}
            </div>
            {/* ORDER 408 Del 5 punkt 4 (Anders 2026-12-26): placeholder-noten syns bara i testläget. */}
            {bild.placeholder && import.meta.env.DEV && <p className="nx-small nx-muted" style={{ marginBottom: 'calc(12 * var(--nx-u))' }}>{k.placeholderNote}</p>}
            {!answer ? (
              <BildvalCard
                key={currentId}
                question={bild}
                onSubmit={(_score, selected) => dispatch({ type: 'ANSWER_VISIT_BILDVAL', selected })}
              />
            ) : (
              <div data-testid="bildval-answered">
                <h3>{bild.prompt}</h3>
                <p className="nx-body">
                  <strong>{answer.correct ? k.right : k.wrong}.</strong> {bild.explanation}
                </p>
                <div className="nxs-btn-primary-w" style={{ marginTop: 16 }}>
                  <NxButton testId="next-question" onClick={() => dispatch({ type: 'NEXT_VISIT_QUESTION' })} autoFocus>
                    {last ? k.seeResult : k.nextQuestion}
                  </NxButton>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    // ORDER 350J — förlopp (OrdningQuestion): dra stegen i rätt ordning.
    if (currentId && isForloppId(currentId)) {
      const ord = forloppQuestionById(currentId);
      if (!ord) return null;
      return (
        <div className="nx nxs-q nxs-q-with-room nx-safe-area" role="dialog" aria-modal="true" aria-label={k.houseHeading} data-testid="maltidens-hus">
          {/* ORDER 370A — rummet bakom dialogen (D13a). */}
          <MaltidensHusRoom pavilion={visit.pavilion} mode={visit.mode} medal={sim.medals[visit.pavilion] ?? null} />
          <div className="nxs-q-left">
            <div className="nxs-q-name">
              <div className="nx-label">{pavilionName} · {modeLabel}</div>
              <div className="nx-mid nxs-mt-8">{k.forloppKicker}</div>
            </div>
          </div>
          <div className="nxs-q-right" data-testid="screen-O1-ordning">
            <div className="nx-label nx-accent-text" style={{ marginBottom: 8 }}>
              {(visit.mode === 'practice' ? h.practiceLabel : modeLabel)} · {k.questionOf(i + 1, visit.questionIds.length)}
            </div>
            {!answer ? (
              <OrdningCard
                key={currentId}
                question={ord}
                onSubmit={(_score, ordering) => dispatch({ type: 'ANSWER_VISIT_ORDNING', ordering })}
              />
            ) : (
              <div data-testid="ordning-answered">
                <h3>{ord.prompt}</h3>
                <p className="nx-body">
                  <strong>{answer.correct ? k.right : k.wrong}.</strong> {ord.explanation}
                </p>
                <ol>
                  {ord.steps.map((s, idx) => <li key={idx}>{s}</li>)}
                </ol>
                <div className="nxs-btn-primary-w" style={{ marginTop: 16 }}>
                  <NxButton testId="next-question" onClick={() => dispatch({ type: 'NEXT_VISIT_QUESTION' })} autoFocus>
                    {last ? k.seeResult : k.nextQuestion}
                  </NxButton>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    const question = bankQuestionById(currentId);
    return (
      <div className="nx nxs-q nxs-q-with-room nx-safe-area" role="dialog" aria-modal="true" aria-label={k.houseHeading} data-testid="maltidens-hus">
        {/* ORDER 370A — rummet bakom dialogen (D13a). */}
        <MaltidensHusRoom pavilion={visit.pavilion} mode={visit.mode} medal={sim.medals[visit.pavilion] ?? null} />
        <div className="nxs-q-left">
          {question?.asker === 'sommelier' && <Portrait who="sommelier" />}
          <div className="nxs-q-name">
            <div className="nx-label">{pavilionName} · {modeLabel}</div>
            <div className="nx-mid nxs-mt-8">{question ? k.askers[question.asker] : ''}</div>
          </div>
        </div>
        <div className="nxs-q-right" data-testid="screen-O1">
          {/* ORDER 408 Del 5 punkt 4 (Anders 2026-12-26): placeholder-noten syns bara i testläget. */}
          {question?.placeholder && import.meta.env.DEV && <p className="nx-small nx-muted" style={{ marginBottom: 'calc(12 * var(--nx-u))' }}>{k.placeholderNote}</p>}
          {question && (
            <QuestionCard
              question={question}
              index={i}
              total={visit.questionIds.length}
              answered={answer}
              onAnswer={(chosenIndex) => dispatch({ type: 'ANSWER_VISIT', chosenIndex })}
              onNext={() => dispatch({ type: 'NEXT_VISIT_QUESTION' })}
              nextLabel={last ? k.seeResult : k.nextQuestion}
              secondsPerQuestion={visit.mode === 'exam' ? EXAM.secondsPerQuestion : undefined}
              label={visit.mode === 'practice' ? h.practiceLabel : modeLabel}
            />
          )}
        </div>
      </div>
    );
  }

  // ORDER 283 — första besöket: introduktionen till de tre kunskapsformerna.
  if (!sim.houseIntroSeen) {
    const t = strings.houseIntro;
    return (
      <div className="nx nx-screen nxs-over nx-safe-area" role="dialog" aria-modal="true" aria-label={t.heading} data-testid="house-intro">
        <div className="nx-label nx-accent-text">{t.label}</div>
        <h1 className="nx-heading">{t.heading}</h1>
        <p className="nx-body nxs-measure" style={{ marginTop: 'calc(12 * var(--nx-u))' }}>{t.lead}</p>
        {/* ORDER 313 §4 — de tre formerna, slutet och utmaningen; källorna i biblioteket. */}
        <ul className="nxs-ways-list" data-testid="house-intro-forms">
          {t.forms.map((f) => (
            <li key={f.name} data-testid={`house-intro-${f.name.toLowerCase()}`}><strong>{f.name}</strong>: {f.title}.</li>
          ))}
        </ul>
        <p className="nx-body nxs-measure" data-testid="house-intro-closing">{t.closing}</p>
        <p className="nx-body nxs-measure" data-testid="house-intro-challenge"><em>{t.challenge}</em></p>
        <div className="nxs-mt-8 nxs-row">
          <NxButton kind="quiet" testId="house-intro-read-more" onClick={openKnowledgeFoundation}>{t.readMore}</NxButton>
          <span className="nx-small nx-muted">→ {t.readMoreWhere}</span>
        </div>
        <div style={{ marginTop: 'calc(24 * var(--nx-u))', maxWidth: 'calc(420 * var(--nx-u))' }}>
          <NxButton testId="house-intro-continue" onClick={() => dispatch({ type: 'SEE_HOUSE_INTRO' })} autoFocus>{t.continue}</NxButton>
        </div>
      </div>
    );
  }

  // MD1 — medaljerna, och vägen till övning och prov.
  const slotsLeft = scheduleSlotsLeft(sim);
  return (
    <div className="nx nx-screen nxs-over nx-safe-area" role="dialog" aria-modal="true" aria-label={k.houseHeading} data-testid="maltidens-hus">
      <div className="nxs-mtable-row" style={{ borderBottom: '1px solid var(--nx-rule)', alignItems: 'end', minHeight: 0, paddingBottom: 'calc(24 * var(--nx-u))' }} data-testid="screen-MD1">
        <div>
          <div className="nx-label nx-accent-text">{k.houseHeading}</div>
          <h1 className="nx-heading">{h.medals}</h1>
        </div>
        {MEDAL_LEVELS.map((l) => (
          <div key={l} className="nx-label">{k.medals[l]}</div>
        ))}
      </div>
      {ORDER.map((p) => {
        const held = sim.medals[p];
        const next = nextExamLevel(held);
        const unlocked = isPavilionUnlocked(sim, p);
        const isFresh = fresh?.pavilion === p;
        if (!unlocked) {
          // Anders tillägg till ORDER 410 Del 2 (2026-12-26): alla fem
          // paviljongerna ska finnas i listan med Öva. ORDER 409 regel 1:
          // övningen är alltid öppen. Låset gäller provet (next exam-level),
          // inte övningen.
          return (
            <div key={p} className="nxs-mtable-row" data-locked="true" data-testid={`pavilion-${p}`}>
              <div className="nxs-mtable-name">
                <NxIcon name="lock" size={40} />
                <div>
                  <div className="nx-mid">{k.pavilions[p]}</div>
                  <div className="nxs-row-sub" data-testid={`medal-${p}`}>{held ? k.medalLine(k.medals[held]) : k.noMedal}</div>
                  <div className="nxs-mtable-actions">
                    {onOpenPractice && (
                      <NxButton
                        kind="quiet"
                        testId={`md1-practice-${p}`}
                        onClick={() => onOpenPractice(p)}
                      >
                        {k.practice}
                      </NxButton>
                    )}
                  </div>
                </div>
              </div>
              <div className="nx-body" style={{ gridColumn: '2 / span 4', fontWeight: 700 }}>{k.theatreLocked}</div>
            </div>
          );
        }
        return (
          <div key={p} className="nxs-mtable-row" data-fresh={isFresh} data-testid={`pavilion-${p}`}>
            <div className="nxs-mtable-name">
              <NxIcon name={PAVILION_ICON[p]} size={40} />
              <div>
                <div className="nx-mid">{k.pavilions[p]}</div>
                {isFresh ? (
                  <div className="nxs-row-sub nx-accent-text" style={{ fontWeight: 700 }} data-testid={`medal-${p}`}>
                    {h.today(capital(k.medals[fresh!.level]))}
                  </div>
                ) : (
                  <div className="nxs-row-sub" data-testid={`medal-${p}`}>{held ? k.medalLine(k.medals[held]) : k.noMedal}</div>
                )}
                <div className="nxs-mtable-actions">
                  {/* ORDER 301 — sidan Kunskapsgrunden ligger i Måltidsbiblioteket. */}
                  {p === 'maltidbiblioteket' && (
                    <NxButton kind="quiet" testId="open-knowledge-foundation" onClick={openKnowledgeFoundation}>{strings.knowledgeBase.open}</NxButton>
                  )}
                  {/* ORDER 409c + Anders 2026-12-26 (tillägg Del 2): en enda
                   * väg in — "Öva" leder till ORDER 409:s övningsrum
                   * (PracticeRoom). Den gamla vägen (`practice-${p}` som
                   * dispatchade VISIT_PAVILION mode=practice → gamla
                   * questionBank-övningen) är borttagen. Prov-knappen kvar. */}
                  {onOpenPractice && (
                    <NxButton
                      kind="quiet"
                      testId={`md1-practice-${p}`}
                      onClick={() => onOpenPractice(p)}
                    >
                      {k.practice}
                    </NxButton>
                  )}
                  <NxButton
                    kind="quiet"
                    testId={`exam-${p}`}
                    disabled={!canVisit(sim, p, 'exam')}
                    onClick={() => dispatch({ type: 'VISIT_PAVILION', pavilion: p, mode: 'exam' })}
                  >
                    {next ? k.exam(k.medals[next]) : k.examDone}
                  </NxButton>
                  {/* ORDER 377 §2 — Inspektionen är en tredje aktivitet i Metodköket. */}
                  {p === 'metodkoket' && (
                    <NxButton
                      kind="quiet"
                      testId="metodkoket-inspektion"
                      disabled={sim.day.period !== 'morning' || sim.pavilionVisit !== null || !!sim.inspektion}
                      onClick={() => dispatch({ type: 'INSPEKTION_START' })}
                    >
                      {strings.knowledge.inspektion.enter}
                    </NxButton>
                  )}
                </div>
              </div>
            </div>
            {MEDAL_LEVELS.map((l, i) => (
              <div key={l} className="nxs-mtable-cell">
                <MedalDisc
                  level={medalRank(held) >= i + 1 ? l : null}
                  size={104}
                  fresh={isFresh && fresh!.level === l}
                  label={medalRank(held) >= i + 1 ? `${k.pavilions[p]}: ${k.medals[l]}` : undefined}
                />
              </div>
            ))}
          </div>
        );
      })}
      {/* ORDER 410 Del 3.2 (Anders 2026-12-26) — krediterna E/T/P i Måltidens hus
          istället för i topplisten (HUD:en). De spenderas inte (B3). */}
      <section className="nxs-credits-panel" data-testid="credits-panel-house">
        <div className="nx-label nx-accent-text">{strings.back.creditsPanelHeading}</div>
        <div className="nxs-credits-axes" data-testid="credits-axes">
          <div className="nxs-credits-axis" data-axis="episteme" data-testid="credits-axis-episteme">
            <span className="nx-small nx-muted">{strings.back.creditsPanelAxisE}</span>
            <span className="nx-num" data-testid="credits-episteme">{sim.knowledgeCredits.episteme}</span>
          </div>
          <div className="nxs-credits-axis" data-axis="techne" data-testid="credits-axis-techne">
            <span className="nx-small nx-muted">{strings.back.creditsPanelAxisT}</span>
            <span className="nx-num" data-testid="credits-techne">{sim.knowledgeCredits.techne}</span>
          </div>
          <div className="nxs-credits-axis" data-axis="phronesis" data-testid="credits-axis-phronesis">
            <span className="nx-small nx-muted">{strings.back.creditsPanelAxisP}</span>
            <span className="nx-num" data-testid="credits-phronesis">{sim.knowledgeCredits.phronesis}</span>
          </div>
        </div>
        <p className="nx-small nx-muted nxs-measure">{strings.back.creditsPanelBody}</p>
      </section>
      <footer className="nxs-foot">
        <p className="nx-small nx-muted nxs-measure">
          {k.houseBody}
          {slotsLeft <= 0 && <strong className="nx-accent-text"> {k.noSlotsLeft}.</strong>}
        </p>
        <div className="nxs-btn-secondary-w">
          <NxButton kind="secondary" testId="close-house" onClick={onClose} arrow={false}>{k.close}</NxButton>
        </div>
      </footer>
    </div>
  );
}
