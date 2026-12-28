import type { PlayerRegistration } from './types';
import { useBusiness } from './business/BusinessContext';
import { useHudSafeArea } from '../lib/useHudSafeArea';
import { ServiceCamera } from './camera/ServiceCamera';
import { SoundDirector } from './ui/sound/SoundDirector';
import { LevelBar } from './ui/LevelBar';
import { GoalRow } from './ui/GoalRow';
import { RoadMapD22 } from './ui/RoadMapD22';
import { MenuRail } from './ui/MenuRail';
import { ByniKvall } from './ui/ByniKvall';
import { KnowledgeFormsPanel, KnowledgeAboutPage } from './ui/KnowledgeForms';
import { BusinessCards } from './ui/BusinessCards';
import { DinVerksamhetPanel } from './ui/DinVerksamhetPanel';
import { WheelOfCuisine } from './business/WheelOfCuisine';
import { strings } from '../content/strings';
import { VillageNotice } from './ui/VillageNotice';
import { QueuePanel } from './ui/service/QueuePanel';
import { ServiceTabs } from './ui/service/ServiceTabs';
import { TillBar } from './ui/service/TillBar';
import { TensionRow } from './ui/service/TensionRow';
import { TensionMovesCard } from './ui/service/TensionMovesCard';
import { RadarPanel } from './ui/service/RadarPanel';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BusinessProvider } from './business/BusinessContext';
import { NameEntryOverlay } from './business/NameEntryOverlay';
import { WheelGate } from './business/WheelGate';
import { MedaljOverlay } from './business/MedaljOverlay';
import { NamnOverlay } from './business/NamnOverlay';
import { ForberedKvallen } from './business/ForberedKvallen';
// ORDER 401 Del 1/2/4 — D18-komponenter.
import { D18Inledning } from './opening/D18Inledning';
import { D18Hyttebanken } from './business/D18Hyttebanken';
import { D18Paviljongerna } from './knowledge/ui/D18Paviljongerna';
import { PracticeRoom } from './ui/practice/PracticeRoom';
import { JordglobView } from './ui/practice/jordglob/JordglobView';
import { PracticeRunner } from './ui/practice/PracticeRunner';
import { subcategoriesFor as practiceSubcategoriesFor } from './content/practice/types';
import { tasksFor as practiceTasksFor } from './content/practice/taskRegistry';
import type { PavilionKey } from './types';
import { FirstEveningPrepGate } from './business/FirstEveningPrepGate';
import { MentorPanel } from './ui/MentorPanel';
import { CameraProvider, useCamera } from './camera/CameraContext';
import { useDesktopControls } from './camera/useDesktopControls';
import { useTouchControls } from './camera/useTouchControls';
import type { Landmark } from './content/world';
import { LANDMARK_BY_ID } from './content/world';
import { AgencyOfferPanel } from './scenario/AgencyOfferPanel';
import { EveningAccountPanel } from './scenario/EveningAccountPanel';
import { OpeningPanel } from './scenario/OpeningPanel';
import { ScenarioOverlay } from './scenario/ScenarioOverlay';
import { DayActionBar } from './scenario/DayActionBar';
import { EveningBar } from './scenario/EveningBar';
import { IncidentCard } from './scenario/IncidentPanel';
import { CuriousCard } from './ui/curious/CuriousCard';
import { ClosedBox } from './economy/ClosedBox';
import { RivalBand } from './ui/host/RivalBand';
import { NoBusinessBox } from './economy/NoBusinessBox';
import { MaltidensHusDialog } from './knowledge/ui/MaltidensHusDialog';
// ORDER 413 Punkt 1 — BankDialog är ersatt av D18Hyttebanken i spelflödet.
// BankDialog-komponenten står kvar i src/strategic/economy/BankDialog.tsx
// (importeras inte längre härifrån) tills tester som refererar till den
// uppdateras i ORDER 414.
import { NewspaperDialog, useNewspaper } from './economy/NewspaperDialog';
import { SaveProvider, useSave } from './save/SaveContext';
import { SaveMenu } from './save/SaveMenu';
import { RoomGrade } from './ui/RoomGrade';
import { DayBadge } from './ui/DayBadge';
import { StrategicScene } from './scene/StrategicScene';
import { DollhouseFrame } from './ui/DollhouseFrame';
import { harnessParams } from './testHarness/urlParams';
import { SimulationProvider, useSimDispatch, useSimState } from './simulation/SimulationProvider';
import { AboutPanel } from './ui/AboutPanel';
import { RulesPanel } from './ui/RulesPanel';
import { PortfolioScreen } from './ui/portfolio/PortfolioScreen';
import { DagensVinScreen } from './ui/stensota/DagensVinScreen';
import { KunskapsstegenScreen } from './ui/stensota/KunskapsstegenScreen';
import { MenuPickerScreen } from './ui/menu/MenuPickerScreen';
import { ModeKeys } from './ui/StatusButton';
import { StatusCard } from './ui/StatusCard';
import { StatusLegend } from './ui/StatusLegend';
import { MorningReviewCard } from './ui/MorningReviewLine';
import { LadderOfferCard } from './ui/LadderOfferCard';
import { MorningBankBesked } from './business/MorningBankBesked';
import { useMentor } from './ui/screens/mentor';
import { FocusMode } from './ui/FocusMode';
import { KnowledgeFoundationLayer, openCredits } from './knowledge/ui/KnowledgeFoundation';
import { PrepHint } from './ui/service/PrepHint';
import { ControlsHint } from './ui/ControlsHint';
import { BackToDay } from './ui/BackToDay';
import { HistoryScreen } from './ui/HistoryScreen';
import { VillageMemoryScreen } from './ui/VillageMemoryScreen';
import { ReviewsInbox } from './ui/ReviewsInbox';
import { DevPanel } from './ui/DevPanel';
import { primeStreamAudio } from './ui/streamArrivalCue';
import { SpeedToggle } from './ui/SpeedToggle';
import { TopRightMenu } from './ui/TopRightMenu';
import { SelectionChrome } from './ui/SelectionChrome';
import { VerifyBadge } from './ui/VerifyBadge';
import { ViewLabel } from './ui/ViewLabel';
import { detectWebGL, WebGLFallback } from '../webgl/WebGLFallback';
import { devToggles } from '../lib/devToggles';
import './strategic.css';
import { ServiceClock } from './ui/service/ServiceClock';
import { CashCounter } from './ui/CashCounter';
import { MorningBuyScreen } from './business/MorningBuyScreen';
import { useLanguage } from '../content/language';
import { RoomNotices } from './ui/service/RoomNotices';
import { CameraButtons } from './ui/CameraButtons';
import { RoomCameraBounds } from './camera/RoomCameraBounds';
import { setCurrentPremises } from './content/playerPremises';
import { playerPremisesOf } from '../sim/districts';
import { HudBottom } from './ui/service/HudBottom';
import { MoodMeter } from './ui/host/MoodMeter';
// ORDER 413 Punkt 1 — OpeningSequence ersatt av D18Inledning i spelflödet.
// Komponenten står kvar i src/strategic/opening/OpeningSequence.tsx men
// importeras inte längre.
import { buildProvState, provBusinessName, type ProvSetup } from './prov/provState';
import { ProvBadge } from './prov/ProvBadge';
import { DEFAULT_SEED } from './simulation/model';

interface StrategicAppProps {
  // ORDER 267 — introduktionen börjar (ORDER 300: efter registreringen).
  startIntroduction?: boolean;
  // ORDER 300 §4 — "Nytt spel" på startrutan: registreringen (namn och
  // samtycke) och sedan första morgonen.
  onNewGame?: (player: PlayerRegistration) => void;
  player?: PlayerRegistration;
  // ORDER 308 — öppningen (Designs D2) spelas före första morgonen, över
  // samma scen som morgonen sedan tonar upp i; onOpeningDone när den är slut.
  opening?: boolean;
  onOpeningDone?: () => void;
  // ORDER 321 — provspelsläget (?prov): börjar i det valda steget utan startskärm, registrering och sparande.
  prov?: ProvSetup;
}

export function StrategicApp({ startIntroduction = false, onNewGame, player, opening = false, onOpeningDone, prov }: StrategicAppProps = {}) {
  const [webglOk] = useState<boolean>(() => detectWebGL());
  // ORDER 273 — språkbytet (menyn) ritar om hela gränssnittet: roten ritas
  // om när språket byts, och alla komponenter under läser `strings` på nytt.
  // Ingen nyckel (remount), så speltillståndet och scenen står kvar.
  const lang = useLanguage();
  const [provState] = useState(() => (prov ? buildProvState(prov, harnessParams.seed ?? DEFAULT_SEED) : undefined));
  if (!webglOk) {
    return <WebGLFallback onRestart={() => window.location.reload()} />;
  }
  return (
    <BusinessProvider initialName={provState ? provBusinessName(prov!.name, lang) : (harnessParams.business === 'foodtrucken' ? 'Testvagnen' : null)}>
      <CameraProvider>
        <SimulationProvider seed={harnessParams.seed ?? undefined} startIntroduction={startIntroduction} player={player} initialState={provState}>
          <SaveProvider>
            <StrategicShell />
            {provState && <ProvBadge />}
            <NameEntryOverlay onNewGame={onNewGame} />
            {/* ORDER 360L §3 — lyckohjulet avgör köket efter LADDER_TAKE. Måste
                renderas EFTER NameEntryOverlay så att det ligger överst i DOM. */}
            <WheelGate />
            <SaveMenu />
            {/* ORDER 413 Punkt 1 (Anders 2026-12-28) — D18Inledning är spelets
                officiella inledning (ersätter OpeningSequence från ORDER 308).
                Fem steg i papper/berättelse/val-layouten enligt D18 bild 01-05.
                Spelartestet går denna väg; dev-hooken __nxShowD18('inledning')
                finns kvar för shots utan att starta ett nytt spel. */}
            {opening && <D18Inledning onDone={() => onOpeningDone?.()} onSkip={() => onOpeningDone?.()} />}
          </SaveProvider>
        </SimulationProvider>
      </CameraProvider>
    </BusinessProvider>
  );
}

function StrategicShell() {
  const hostRef = useRef<HTMLDivElement>(null);
  // ORDER 408 städ (Anders 2026-12-26) — mät HUD-elementens faktiska
  // höjd + bredd och publicera som CSS-variabler (--hud-top, --rail-left,
  // --rail-bottom). Ersätter de tidigare hårdkodade golvet 250 px.
  useHudSafeArea();
  // ORDER 289 — morgonen visas först när krogen har ett namn.
  const { hasName } = useBusiness();
  const [aboutOpen, setAboutOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  // ORDER 350I — portföljen från menyn.
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  // ORDER 409 Del 1 (Anders 2026-12-26) — övningsrummet öppnas för en paviljong.
  const [practiceOpen, setPracticeOpen] = useState<PavilionKey | null>(null);
  const [jordglobOpen, setJordglobOpen] = useState<boolean>(false);
  // ORDER 409 Del 3 (Anders 2026-12-26) — rundan eller provet i gång.
  const [practiceRound, setPracticeRound] = useState<null | import('./content/practice/types').Subcategory>(null);
  const [practiceExam, setPracticeExam] = useState<null | import('./content/practice/types').ExamState>(null);
  // ORDER 350K — Dagens vin från menyn.
  const [dagensVinOpen, setDagensVinOpen] = useState(false);
  // ORDER 350L — Kunskapsstegen från menyn.
  const [kunskapsstegenOpen, setKunskapsstegenOpen] = useState(false);
  // ORDER 350Q — menyvalet från menyn.
  const [menuPickerOpen, setMenuPickerOpen] = useState(false);
  // ORDER 360O §3 — historiken från menyn.
  const [historyOpen, setHistoryOpen] = useState(false);
  // ORDER 360Q — byn minns från menyn.
  const [villageMemoryOpen, setVillageMemoryOpen] = useState(false);
  // ORDER 385 (Anders 2026-12-14, D14a §5) — Kartan över vägen.
  const [roadMapOpen, setRoadMapOpen] = useState(false);
  // ORDER 386 (Anders 2026-12-14, D15 §C6, §C7) — Byn i kväll, Kunskapsformer, Om-sida.
  const [byniKvallOpen, setByniKvallOpen] = useState(false);
  const [formsOpen, setFormsOpen] = useState(false);
  const [aboutOpen2, setAboutOpen2] = useState(false);
  // ORDER 386 v12 (Anders 2026-12-14, D15 §C3) — Verksamhetskorten (gamla panel).
  const [businessCardsOpen, setBusinessCardsOpen] = useState(false);
  // ORDER 386 forts. — Din verksamhet-panelen med fyra flikar.
  const [verkOpen, setVerkOpen] = useState(false);
  // Dev-only: visa lyckohjulet direkt för skärmbild.
  const [wheelDemo, setWheelDemo] = useState(false);
  // ORDER 387 — hjulet i tre lägen (1/2/3 val) för skärmbild.
  const [wheelChoices, setWheelChoices] = useState<1 | 2 | 3>(3);
  // ORDER 387 — dev-demo av D14b-flödena.
  const [medalDemo, setMedalDemo] = useState<6 | 7 | 8 | null>(null);
  const [namnDemo, setNamnDemo] = useState(false);
  const [prepDemo, setPrepDemo] = useState<null | 'lager' | 'inkop' | 'pris' | 'meny' | 'plats'>(null);
  // ORDER 401 Del 1/2/4 dev-hook: visa inledning, bank, paviljongerna direkt.
  const [d18Demo, setD18Demo] = useState<null | 'inledning' | 'bank' | 'paviljongerna'>(null);
  // Dev-hook: __nxOpenForms/__nxOpenAbout/__nxOpenCards för Playwright-skripten.
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    (window as unknown as { __nxOpenForms?: (b: boolean) => void }).__nxOpenForms = setFormsOpen;
    (window as unknown as { __nxOpenAbout?: (b: boolean) => void }).__nxOpenAbout = setAboutOpen2;
    (window as unknown as { __nxOpenCards?: (b: boolean) => void }).__nxOpenCards = setBusinessCardsOpen;
    (window as unknown as { __nxOpenVerk?: (b: boolean) => void }).__nxOpenVerk = setVerkOpen;
    (window as unknown as { __nxShowWheel?: (b: boolean) => void }).__nxShowWheel = setWheelDemo;
    (window as unknown as { __nxWheelChoices?: (n: 1 | 2 | 3) => void }).__nxWheelChoices = setWheelChoices;
    (window as unknown as { __nxShowMedal?: (s: 6 | 7 | 8 | null) => void }).__nxShowMedal = setMedalDemo;
    (window as unknown as { __nxShowNamn?: (b: boolean) => void }).__nxShowNamn = setNamnDemo;
    (window as unknown as { __nxShowPrep?: (t: null | 'lager' | 'inkop' | 'pris' | 'meny' | 'plats') => void }).__nxShowPrep = setPrepDemo;
    (window as unknown as { __nxShowD18?: (v: null | 'inledning' | 'bank' | 'paviljongerna') => void }).__nxShowD18 = setD18Demo;
    (window as unknown as { __nxOpenPractice?: (p: PavilionKey | null) => void }).__nxOpenPractice = setPracticeOpen;
    (window as unknown as { __nxOpenJordglob?: (b: boolean) => void }).__nxOpenJordglob = setJordglobOpen;
  }
  const [reviewsOpen, setReviewsOpen] = useState(false);
  // ORDER 264 — Måltidens hus öppnas från morgonens rad.
  const [houseOpen, setHouseOpen] = useState(false);
  // ORDER 280 — morgonens inköp (Designs M1).
  const [buyOpen, setBuyOpen] = useState(false);
  // ORDER 265 — banken öppnas från morgonens rad.
  const [bankOpen, setBankOpen] = useState(false);
  // ORDER 412 Punkt 8 (Anders 2026-12-28) — dev-hook för dagens BankDialog
  // (BankDialog nås annars bara via NoBusinessBox/MorningBankBesked i
  // det riktiga morgonsflödet). Används av scripts/order412-del10-d18-vs-idag.mjs
  // för att ställa D18 Hyttebanken sida vid sida med dagens BankDialog.
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    (window as unknown as { __nxOpenBank?: (b: boolean) => void }).__nxOpenBank = setBankOpen;
  }
  // ORDER 267 — söndagstidningen.
  const newspaper = useNewspaper();
  // ORDER 384A §7 (Anders 2026-12-11) — en panel i taget. Provspelet 2026-12-11
  // visade meny-på-meny (recensioner öppnades ovanpå tidningen, Åsa pratade genom
  // bankfönstret). openOnly stänger alla andra overlays innan en ny öppnas; menyns
  // val, tidnings-länkarna och andra vägar som tidigare kunde öppna två saker
  // samtidigt går nu alla via samma funktion.
  const closeAllOverlays = useCallback(() => {
    setAboutOpen(false);
    setRulesOpen(false);
    setPortfolioOpen(false);
    setDagensVinOpen(false);
    setKunskapsstegenOpen(false);
    setMenuPickerOpen(false);
    setHistoryOpen(false);
    setVillageMemoryOpen(false);
    setRoadMapOpen(false);
    setByniKvallOpen(false);
    setFormsOpen(false);
    setAboutOpen2(false);
    setBusinessCardsOpen(false);
    setVerkOpen(false);
    setReviewsOpen(false);
    setHouseOpen(false);
    setBuyOpen(false);
    setBankOpen(false);
    // ORDER 410 Del 2 fynd 1 (Anders 2026-12-26) — en panel i taget: stäng
    // även ORDER 409:s PracticeRoom, jordgloben och pågående runda/prov.
    setPracticeOpen(null);
    setJordglobOpen(false);
    setPracticeRound(null);
    setPracticeExam(null);
    newspaper.close();
  }, [newspaper]);
  const openOnly = useCallback((open: () => void) => () => {
    closeAllOverlays();
    open();
  }, [closeAllOverlays]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // ORDER 043 B.1 dev readout — the last key the shortcut handler
  // processed. Renders in DevPanel (dev-only) so the Vision Owner can
  // verify a keypress actually reached the handler without opening
  // browser dev tools.
  const [lastKey, setLastKey] = useState('');
  // ORDER 053 Del D — dev-only scale-reference toggle (G).
  const [showScaleRef, setShowScaleRef] = useState(false);
  const { focusOn, jumpToPreset, atLevel4 } = useCamera();
  const simDispatch = useSimDispatch();
  // ORDER 293 — provspel av händelserna: #playtest=1&rocket=<id> köar raketen
  // när dörrarna öppnar, en gång per kväll.
  const simForRocket = useSimState();
  // ORDER 409 Del 1 — behövs i både D18Paviljongerna-knappen (Öva) och
  // i mount av PracticeRoom.
  const sim = simForRocket;
  const strategicLang = useLanguage();
  // ORDER 333 D — vinbarens lokal (sim economy.premises) sätts innan scenen ritas; scenen monteras om när den byts,
  // så att rummet, gatans hus och dörrarna byggs i lokalens hus (content/playerPremises.ts).
  const premises = playerPremisesOf(simForRocket);
  setCurrentPremises(premises);
  // ORDER 315b — Åsas erbjudande väntar tills hennes egen skärm (M1) är läst.
  const mentorView = useMentor();
  const queuedRocketDay = useRef(-1);
  useEffect(() => {
    // ORDER 321 — provspelets situation den första kvällen (strategic/prov/provState.ts).
    const p = simForRocket.prov;
    const id = harnessParams.rocket ?? (p?.incidentId && p.incidentDay === simForRocket.day.dayNumber ? p.incidentId : null);
    if (!id || !simForRocket.day.doorsOpenedThisService || queuedRocketDay.current === simForRocket.day.dayNumber) return;
    queuedRocketDay.current = simForRocket.day.dayNumber;
    simDispatch({ type: 'QUEUE_INCIDENT', incidentId: id });
  }, [simForRocket.day.doorsOpenedThisService, simForRocket.day.dayNumber, simForRocket.prov, simDispatch]);
  const save = useSave();

  // ORDER 384A §9 (Anders 2026-12-11) — när en läs-panel öppnas mitt i servicen
  // ska klockan pausas. Provspel 2026-12-11: lokaltidningen och situationsfrågan
  // låg samtidigt på skärmen, och klockan tickade i bakgrunden. Pausa farten och
  // återställ när panelen stängs. Gäller bara under service (period 'dinner' eller
  // 'lunch'); utanför service står klockan i sim redan still.
  const prePauseSpeedRef = useRef<number | null>(null);
  const overlayOpen = reviewsOpen || newspaper.open || portfolioOpen || historyOpen || villageMemoryOpen || kunskapsstegenOpen || dagensVinOpen;
  const inService = simForRocket.day.period === 'dinner' || simForRocket.day.period === 'lunch';
  useEffect(() => {
    if (overlayOpen && inService) {
      if (prePauseSpeedRef.current === null) {
        const current = (simForRocket.speed ?? 1) as 0 | 1 | 2 | 4;
        prePauseSpeedRef.current = current;
        simDispatch({ type: 'SET_SPEED', speed: 0 });
      }
    } else if (prePauseSpeedRef.current !== null) {
      simDispatch({ type: 'SET_SPEED', speed: prePauseSpeedRef.current as 0 | 1 | 2 | 4 });
      prePauseSpeedRef.current = null;
    }
  }, [overlayOpen, inService, simForRocket.speed, simDispatch]);

  const getHost = useCallback(() => hostRef.current, []);
  useDesktopControls({
    enabled: true,
    targetElement: getHost,
    onJumpPreset: jumpToPreset
  });
  useTouchControls({ enabled: true, targetElement: getHost });

  // ORDER 048 §8 — install the audio-unlock listeners at mount so the
  // first real user gesture (any click, key, or touch) resumes the
  // AudioContext. Without this the stream arrival cue is silent for
  // the entire session because browsers keep the context suspended
  // until an actual gesture. Idempotent — safe to call every render.
  useEffect(() => {
    primeStreamAudio();
  }, []);

  // Dev shortcuts alongside the camera-preset digit keys 1–4:
  //   5 — trigger the walk-in-of-five scenario now (bypasses the 30-s
  //       auto-trigger; useful for one-and-done playtest)
  //   R — reset the simulation only (scenario, guests, tick counter,
  //       seatedIds). Explicitly scoped to simDispatch — this handler
  //       does not touch BusinessContext, and there is no other code
  //       path in the app that can null `business.name` once set (the
  //       only mutator, BusinessContext.setName, filters empty inputs).
  //       If a full reset including the business name is ever needed,
  //       browser reload (Cmd+R / Ctrl+R) is the intended path.
  //
  //   ORDER 043 B.1 gate shortcuts — no numeric HUD, no on-screen
  //   readout; the room itself is the reading. Cycle the capital
  //   through [1.0, 0.7, 0.4, 0.15, 0.0] to see the phenomenon respond.
  //   Bindings moved off letter mnemonics (s/e/c) 2026-08-08 after
  //   `e` collided with camera yaw-rotate; the punctuation triplet
  //   , . / has no overlap with camera (q/e/1-4/Esc) or sim shortcuts
  //   (5/r) and reads as an obvious dev keybind — no player would
  //   press comma expecting a game effect.
  //     , — social capital cycle (watch the queue grow / shrink)
  //     . — economic capital cycle (watch tables empty, walk-aways rise)
  //     / — ecological capital cycle (watch the delivery van cadence)
  //   These get removed at B.3 when the wager UI + scenario-driven
  //   capital movement replace them.
  //
  // Modifier keys are ignored so that Cmd+R / Ctrl+R (browser reload)
  // and any future keyboard chords aren't hijacked by the dev handler.
  // Ignored when an <input> or <textarea> has focus (name-entry etc.)
  // so typing a business name doesn't accidentally trigger scenarios.
  useEffect(() => {
    const cycleSteps = [1.0, 0.7, 0.4, 0.15, 0.0];
    const cyclePosition: Record<'economic' | 'social' | 'ecological', number> = {
      economic: 0, social: 0, ecological: 0
    };
    // ORDER 050 §3 (2026-08-10) — economic now dispatches SET_CASH
    // (SEK) rather than SET_CAPITAL (0..1). The cycle step maps to
    // 0..2× starting cash so keyboard sweeps still visibly move the
    // arrivals/walk-away curves.
    const CASH_CYCLE_SEK = [240_000, 168_000, 96_000, 36_000, 0];
    const cycle = (cap: 'economic' | 'social' | 'ecological') => {
      cyclePosition[cap] = (cyclePosition[cap] + 1) % cycleSteps.length;
      if (cap === 'economic') {
        simDispatch({
          type: 'SET_CASH',
          valueSek: CASH_CYCLE_SEK[cyclePosition[cap]]
        });
      } else {
        simDispatch({
          type: 'SET_CAPITAL',
          capital: cap,
          value: cycleSteps[cyclePosition[cap]]
        });
      }
    };
    const onKey = (event: KeyboardEvent) => {
      // ORDER 047 §8 — Shift+C forces a service collapse (DEV only).
      // Handled BEFORE the meta/ctrl/alt guard so Shift stays allowed;
      // other modifier chords still short-circuit. Guarded by
      // import.meta.env.DEV so it never ships in a prod build (Vite
      // tree-shakes the branch away).
      if (
        import.meta.env.DEV &&
        event.shiftKey &&
        (event.key === 'C' || event.key === 'c')
      ) {
        const t = event.target as HTMLElement | null;
        if (t?.tagName !== 'INPUT' && t?.tagName !== 'TEXTAREA') {
          setLastKey('Shift+C');
          simDispatch({ type: 'FORCE_COLLAPSE' });
          event.preventDefault();
          return;
        }
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      // Record every reachable keypress for the DevPanel readout so
      // the Vision Owner can see whether a key even reached the
      // handler — separate from whether it hit a binding.
      setLastKey(event.key);
      if (event.key === '5') simDispatch({ type: 'TRIGGER_SCENARIO' });
      if (event.key === 'r' || event.key === 'R') simDispatch({ type: 'RESET' });
      if (event.key === ',') cycle('social');
      if (event.key === '.') cycle('economic');
      if (event.key === '/') cycle('ecological');
      // ORDER 053 Del D — G toggles the scale reference. Guarded by
      // import.meta.env.DEV so it never fires in production.
      if (
        import.meta.env.DEV &&
        (event.key === 'g' || event.key === 'G')
      ) {
        setShowScaleRef((v) => !v);
      }
      // ORDER 056 Del A — J toggles the season dev override so 21 Jun
      // and 25 Sep sun paths can be compared in the browser. Default
      // is autumn (25 Sep); the toggle flips summer/autumn.
      // ORDER 303 G — flyttad från H, som nu är fokusläget.
      if (
        import.meta.env.DEV &&
        (event.key === 'j' || event.key === 'J')
      ) {
        devToggles.toggleSeason();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [simDispatch]);

  const handleSelect = useCallback(
    (landmark: Landmark) => {
      setSelectedId(landmark.id);
      focusOn({ x: landmark.position[0], z: landmark.position[1] });
    },
    [focusOn]
  );

  const selected = selectedId ? LANDMARK_BY_ID[selectedId] ?? null : null;

  return (
    <div className="gb-root">
      <RoomGrade />
      <div ref={hostRef} className="gb-canvas-host">
        {/*
          TEMPORÄR växel (Vision Owner-begäran 2026-08-15): två villkor,
          inte ett globalt läge — dockskåpet ersätter 3D-scenen ENDAST i
          nivå 4 (din verksamhet). Nivåerna 1–3 (byn, kvarteret, ditt
          kvarter) förblir 3D enligt SD-003 §3. Dockskåpet lever på
          verksamhets-lagret, inte över hela världen.

          Villkor:
            harnessParams.dollhouse && atLevel4  → DollhouseFrame (ingen
                                                    3D, ingen kamera-input)
            annars                                → StrategicScene (3D som
                                                    vanligt)

          `atLevel4` från CameraContext flippas vid distance-tröskeln
          `restaurantRoofFadeMid − restaurantRoofFadeHalf` (28 m —
          myBusiness-preset:et landar där). Keyboard 1/2/3 (nivå 1–3) tar
          spelaren ut ur nivå 4 → StrategicScene monteras om och 3D är
          tillbaka; 4 (nivå 4) tar in i dockskåpet igen. Ingen permanent
          koppling; food truck-ordern (SD-003 §8 följdorder 3) landar
          den riktiga inflätningen.
        */}
        {harnessParams.dollhouse && atLevel4 ? (
          <DollhouseFrame />
        ) : (
          <StrategicScene
            key={premises}
            onSelect={handleSelect}
            selectedId={selectedId}
            showScaleRef={showScaleRef}
          />
        )}
        {/* ORDER 315b del 3 (Anders 2026-10-07) — foodtrucken på krogens nivå är inte längre
            den gamla 2D-scenen: kameran går nära den egna vagnen i 3D (scene/village/PlayerTruckCrew.tsx). */}
      </div>
      <ViewLabel />
      <VerifyBadge />
      {/* ORDER 280 — Designs K1: dagen till vänster, klockan i mitten,
          kassan och krediterna, farten och menyn till höger. Kontot
          (PlayerPanel) står inte längre i raden; kassan är rutan. */}
      <div className="gb-topleft">
        <DayBadge />
        {/* ORDER 296 — bandet i byn under klockan och kvällskassan, lika brett som de två. */}
        <div className="nx-hud-stack">
          <div className="nx-hud-row">
            <ServiceClock />
            {/* ORDER 290 — Designs serviceläget: kvällskassan bredvid klockan. */}
            <TillBar />
          </div>
          <RivalBand />
          {/* ORDER 300 §6 — vad spelaren kan göra före dörröppningen. */}
          <PrepHint />
        </div>
        {/* ORDER 299b — Stämningen i rummet till höger om kassan (Designs D1 §5);
            bredvid kolumnen, så att bandet under klockan och kassan inte blir bredare. */}
        <MoodMeter />
        {/* ORDER 360R — foodtruckens lager vid luckan under servicen.
            ORDER 389 (Anders 2026-12-16) — ersätts av TensionRow som ligger utanför
            gb-topleft så den kan ankras till viewportens högra kant. */}
      </div>
      {/* ORDER 288 — fyra nivåer med egna knappar och tangenter (byn och
          tillbaka med V som i ORDER 290), och byns aviseringar. */}
      <div className="nx-hud-tools">
        {/* ORDER 299 — kamerans knappar (vrid, zooma, återställ). */}
        <CameraButtons />
        {/* ORDER 309 — Status (S) och Fokus (H), Designs D5. */}
        <ModeKeys />
        <LevelBar />
      </div>
      {/* ORDER 360K §2 — "Till dagens val"-knappen, alltid synlig på morgonen.
          ORDER 412 Del 7 (Anders 2026-12-27) — DOCK ej när kartan är öppen
          (D22-briefen: "den extra knappen 'Till dagens val' tas bort"). */}
      {!roadMapOpen && <BackToDay />}
      <VillageNotice />
      {/* ORDER 290 — Designs serviceläget: panelerna som tre flikar nere till vänster. */}
      <ServiceTabs />
      {/* ORDER 292 — kön vid dörren och vågorna under servicen. */}
      <QueuePanel />
      <div className="gb-topright">
        <CashCounter />
        <SpeedToggle />
        <TopRightMenu onOpenAbout={openOnly(() => setAboutOpen(true))} onOpenRules={openOnly(() => setRulesOpen(true))} onOpenCredits={openCredits} onOpenSave={save.openMenu} onOpenPortfolio={openOnly(() => setPortfolioOpen(true))} onOpenDagensVin={openOnly(() => setDagensVinOpen(true))} onOpenKunskapsstegen={openOnly(() => setKunskapsstegenOpen(true))} onOpenMenuPicker={openOnly(() => setMenuPickerOpen(true))} onOpenHistory={openOnly(() => setHistoryOpen(true))} onOpenVillageMemory={openOnly(() => setVillageMemoryOpen(true))} onOpenReviews={openOnly(() => setReviewsOpen(true))} />
      </div>
      {/* ORDER 300 §6 — den separata knappen Tillbaka är borttagen; nivåraden och Esc (Krogen) räcker. */}
      <ControlsHint />
      <SelectionChrome
        landmark={selected}
        onClose={() => setSelectedId(null)}
      />
      <ScenarioOverlay />
      {/* ORDER 280 — händelserna i högerkanten (Designs H1), med Back your knowledge. */}
      {/* ORDER 314 — Stå för ditt svar är borttagen (inga egna raketer). */}
      {/* ORDER 385 (Anders 2026-12-14, D14a §4 + A2) — målraden ovanför dagens val.
          ORDER 386 forts. — klick öppnar Din verksamhet på Värde-fliken. */}
      <GoalRow onClick={openOnly(() => setVerkOpen(true))} />
      {/* ORDER 386 (Anders 2026-12-14, D15 §C1) — Menyraden, fem fasta knappar. */}
      <MenuRail
        currentOpen={roadMapOpen ? 'karta' : houseOpen ? 'hus' : verkOpen ? 'verk' : byniKvallOpen ? 'byn' : portfolioOpen ? 'port' : null}
        onOpenKarta={openOnly(() => setRoadMapOpen(true))}
        onOpenHus={openOnly(() => setHouseOpen(true))}
        onOpenVerk={openOnly(() => setVerkOpen(true))}
        onOpenByn={openOnly(() => setByniKvallOpen(true))}
        onOpenPort={openOnly(() => setPortfolioOpen(true))}
      />
      <DayActionBar
        onOpenHouse={openOnly(() => setHouseOpen(true))}
        onOpenBank={openOnly(() => setBankOpen(true))}
        onOpenNewspaper={newspaper.available ? openOnly(newspaper.openAgain) : undefined}
        onOpenBuy={openOnly(() => setBuyOpen(true))}
        hidden={buyOpen}
        // ORDER 289 — morgonen visas först när krogen har ett namn (utanför
        // introduktionen, där namnet frågas efteråt).
        waitForName={!hasName}
      />
      {/* ORDER 280 — morgonens inköp (Designs M1). */}
      <MorningBuyScreen open={buyOpen} onClose={() => setBuyOpen(false)} />
      {/* ORDER 309 — Recensioner i morse som tidningens kort (Designs D5), före inköpen. */}
      {!buyOpen && <MorningReviewCard onOpenBuy={openOnly(() => setBuyOpen(true))} />}
      {/* ORDER 315a — Åsas erbjudande om nästa steg, efter recensionerna. */}
      <LadderOfferCard hidden={buyOpen || bankOpen || houseOpen || mentorView.showScreen} />
      {/* ORDER 398 Del 4 — Bankens besked i morgonrutan när ett besked finns:
          needMedal, offerFoodtruck eller offerShortcut (ORDER 388 A §3-4). */}
      {!buyOpen && !bankOpen && !houseOpen && <MorningBankBesked />}
      <NoBusinessBox hidden={houseOpen || bankOpen} onOpenHouse={openOnly(() => setHouseOpen(true))} onOpenBank={openOnly(() => setBankOpen(true))} />
      {/* ORDER 413 Punkt 1 (Anders 2026-12-28) — D18Hyttebanken är spelets
          officiella bankvy (ersätter BankDialog från ORDER 265). Öppnas via
          samma `bankOpen`-state som förut så alla ingångar (NoBusinessBox,
          MorningBankBesked, FirstEveningPrepGate, __nxOpenBank-hook) landar
          i D18. BankDialog-komponenten står kvar i källan tills ORDER 414
          bekräftar att inga tester eller flöden behöver den. */}
      {bankOpen && <D18Hyttebanken onClose={() => setBankOpen(false)} />}
      {/* ORDER 296 — krogen har stängt: säsongen är slut. */}
      <ClosedBox />
      <NewspaperDialog
        open={newspaper.open}
        onClose={newspaper.close}
        onOpenBank={openOnly(() => setBankOpen(true))}
      />
      <EveningBar />
      {/* ORDER 290 — ljudet (Web Audio), efter vad som händer i simuleringen. */}
      <SoundDirector />
      {/* ORDER 290 — kameran till krogen när servicen och raketen börjar. */}
      <ServiceCamera />
      <IncidentCard />
      {/* ORDER 319b — frågekortet vid en nyfiken gäst vid foodtruckens lucka. */}
      <CuriousCard />
      {/* ORDER 299 — svarens händelser som notiser i rummets fria del. */}
      <RoomNotices />
      <RoomCameraBounds />
      <HudBottom />
      {/* ORDER 380C §3 (Anders 2026-12-10) — stängning av Måltidens hus rensar också
          en kvarglömd inspektion så D14d-köket inte skymtar bakom morgonpanelerna. */}
      {/* ORDER 409c (Anders 2026-12-26) — "Öva" per paviljong öppnar ORDER
          409:s nya övningsrum (PracticeRoom). Vägen är: morgonen →
          Måltidens hus → medaljerna-raden (MD1) → Öva → PracticeRoom. För
          Stensöta öppnar "Snurra jordgloben" i övningsrummet jordgloben;
          klick på Frankrike zoomar in enligt D21 del 3 v3. */}
      <MaltidensHusDialog
        open={houseOpen}
        onClose={() => { simDispatch({ type: 'INSPEKTION_CLOSE' }); setHouseOpen(false); }}
        onOpenPractice={(pavilion) => { setHouseOpen(false); setPracticeOpen(pavilion); }}
      />
      {/* ORDER 271 — mentorn (M1/M2) inne i .gb-root, så att banken, huset och tidningen ligger över den.
          ORDER 410 Del 1.8 (Anders 2026-12-26) — Åsas sista ruta öppnar övningsrummet direkt. */}
      <MentorPanel onOpenPractice={(pavilion) => { closeAllOverlays(); setPracticeOpen(pavilion); }} />
      {/*
        ORDER 090 §6 — panels flow inside two PanelColumns instead of
        each picking its own `position: absolute; top: N` value. See
        ui/PanelColumn.tsx for the anchor/flow contract and
        scene/__tests__/panelLayout.smoke.test.tsx for the
        no-overlap regression across 1280×720, 1920×1080, 2560×1440.

        Left column: TeamPanel above the InvestmentPanel + ScaleDownPanel
        pair (row wrapper keeps the "grow-forward / retreat" side-by-side
        design from ORDER 049 §5.3 intact when TeamPanel grows).

        Right column: single stack, period-mutually-exclusive children.
        MorningActivityPanel shows during morning; EventStream +
        Instruments + RoomCardPanel show during service. They never
        render at the same time.
      */}
      {/* ORDER 291 punkt 8 — laget, investeringen och skala ner visas i
          morgonens Rummet och personalen (DayActionBar, RoomAndStaff). */}
      {/* ORDER 290 — högerkolumnen är tom i v1: mätarna ligger i fliken Rummet
          (ServiceTabs); InstrumentsPanel och RoomCardPanel visas inte (ORDER
          270, ORDER 112). */}
      {/* ORDER 290 — lagret och mise en place ligger i fliken Lagret (ServiceTabs). */}
      <AgencyOfferPanel />
      <OpeningPanel />
      <EveningAccountPanel />
      <DevPanel lastKey={lastKey} />
      <AboutPanel open={aboutOpen} onClose={() => setAboutOpen(false)} />
      {/* ORDER 309 — fokusläget (Designs D5: under 14 m eller H, av över 15,5 m) och kortet för gäst och personal. */}
      <StatusCard />
      <StatusLegend />
      <FocusMode />
      {/* ORDER 300 §5 — regelkortet första morgonen och sidan i menyn. */}
      <RulesPanel open={rulesOpen} onClose={() => setRulesOpen(false)} />
      {/* ORDER 350I — portföljen som vy, öppnas från menyn. */}
      {portfolioOpen && <PortfolioScreen onDone={() => setPortfolioOpen(false)} />}
      {/* ORDER 360O §3 — historiken från menyn. */}
      {historyOpen && <HistoryScreen onClose={() => setHistoryOpen(false)} />}
      {/* ORDER 412 Del 8 (Anders 2026-12-27, D22) — Kartan "Vägen mot stjärnan" v2.
          Ersätter RoadMap/RoadMapSvg (D14a §5 / D15 §C2). */}
      <RoadMapD22 open={roadMapOpen} onClose={() => setRoadMapOpen(false)} />
      {/* ORDER 386 (Anders 2026-12-14, D15 §C6) — Byn i kväll-panelen. */}
      <ByniKvall open={byniKvallOpen} onClose={() => setByniKvallOpen(false)} />
      {/* ORDER 386 (Anders 2026-12-14, D15 §C7) — Kunskapsformer + Om-sidan. */}
      {formsOpen && <KnowledgeFormsPanel onOpenAbout={() => { setFormsOpen(false); setAboutOpen2(true); }} onClose={() => setFormsOpen(false)} />}
      {aboutOpen2 && <KnowledgeAboutPage onClose={() => setAboutOpen2(false)} />}
      {/* ORDER 386 v12 (Anders 2026-12-14, D15 §C3) — Verksamhetskorten (gamla separata panel). */}
      <BusinessCards open={businessCardsOpen} onClose={() => setBusinessCardsOpen(false)} />
      {/* ORDER 386 forts. (Anders 2026-12-14, D15 §C3) — Din verksamhet-panel med fyra flikar. */}
      <DinVerksamhetPanel open={verkOpen} onClose={() => setVerkOpen(false)} />
      {/* Dev-only: lyckohjulet som overlay för skärmbild. */}
      {wheelDemo && <WheelOfCuisine choices={wheelChoices} onDone={() => setWheelDemo(false)} />}
      {/* ORDER 387 — dev-demo av D14b-flödena (medalj, namn, förbered kvällen). */}
      {medalDemo && <MedaljOverlay forceScore={medalDemo} onTake={() => setMedalDemo(null)} onPractice={() => setMedalDemo(null)} />}
      {namnDemo && <NamnOverlay onDone={() => setNamnDemo(false)} />}
      {prepDemo && <ForberedKvallen initialTab={prepDemo} onClose={() => setPrepDemo(null)} />}
      {/* ORDER 401 Del 1/2/4 dev-demo av D18-flödena (inledning, bank, paviljongerna). */}
      {d18Demo === 'inledning' && <D18Inledning onDone={() => setD18Demo(null)} onSkip={() => setD18Demo(null)} />}
      {d18Demo === 'bank' && <D18Hyttebanken onClose={() => setD18Demo(null)} />}
      {d18Demo === 'paviljongerna' && (
        <D18Paviljongerna
          onClose={() => setD18Demo(null)}
          onOpenPavilion={(pav) => {
            setD18Demo(null);
            setHouseOpen(true);
            simDispatch({ type: 'VISIT_PAVILION', pavilion: pav, mode: 'practice' });
          }}
          onOpenPractice={(pav) => { setD18Demo(null); setPracticeOpen(pav); }}
        />
      )}
      {/* ORDER 409 Del 1 (Anders 2026-12-26) — övningsrummet för en paviljong. */}
      {practiceOpen && (() => {
        const sim2 = sim;
        const pav = practiceOpen;
        const practiceLang: 'sv' | 'en' = strategicLang === 'en' ? 'en' : 'sv';
        const pavName: Record<PavilionKey, { sv: string; en: string }> = {
          maltidbiblioteket: { sv: 'Måltidsbiblioteket', en: 'Måltidsbiblioteket' },
          gastronomiskateatern: { sv: 'Gastronomiska teatern', en: 'Gastronomiska teatern' },
          metodkoket: { sv: 'Metodköket', en: 'Metodköket' },
          stensota: { sv: 'Stensöta', en: 'Stensöta' },
          kalastorget: { sv: 'Kalastorget', en: 'Kalastorget' }
        };
        const practiceState = sim2.practice ?? { results: [], exams: [] };
        const pavExams = practiceState.exams.filter((e: { pavilionId: string }) => e.pavilionId === pav);
        const bronsExists = pavExams.some((e: { level: string }) => e.level === 'brons');
        const examsForRoom = bronsExists
          ? pavExams
          : [...pavExams, { key: `${pav}:brons`, pavilionId: pav, level: 'brons' as const, status: { kind: 'open' as const } }];
        return (
          <PracticeRoom
            pavilionId={pav as unknown as import('./content/practice/types').Subcategory['pavilionId']}
            titleSv={pavName[pav].sv}
            titleEn={pavName[pav].en}
            lang={practiceLang}
            exams={examsForRoom as unknown as import('./content/practice/types').ExamState[]}
            practiceResults={practiceState.results as unknown as import('./content/practice/types').PracticeResult[]}
            onStartRound={(sub) => setPracticeRound(sub)}
            onStartExam={(exam) => setPracticeExam(exam)}
            onOpenJordglob={pav === 'stensota' ? () => setJordglobOpen(true) : undefined}
            onClose={() => setPracticeOpen(null)}
          />
        );
      })()}
      {/* ORDER 409 Del 4 — Jordgloben, 3D-vy över vinvärlden. */}
      {jordglobOpen && (
        <JordglobView
          lang={strategicLang === 'en' ? 'en' : 'sv'}
          practiceResults={sim.practice?.results as unknown as import('./content/practice/types').PracticeResult[] | undefined}
          onClose={() => setJordglobOpen(false)}
        />
      )}
      {/* ORDER 409 Del 3 — en övningsrunda i gång. Tar uppgifter från
          tasksFor(subcategory.id); om tom visas "Kommer snart". */}
      {practiceRound && (() => {
        const practiceLang: 'sv' | 'en' = strategicLang === 'en' ? 'en' : 'sv';
        const tasks = practiceTasksFor(practiceRound.id);
        return (
          <PracticeRunner
            kind="round"
            subcategory={practiceRound}
            tasks={tasks}
            lang={practiceLang}
            onRoundDone={(correct) => {
              simDispatch({ type: 'PRACTICE_RECORD_ROUND', subcategoryId: practiceRound.id, correct, at: new Date().toISOString() });
            }}
            onDone={() => setPracticeRound(null)}
          />
        );
      })()}
      {/* ORDER 409 Del 3 — provet i gång. 8 frågor blandade från paviljongens
          underkategorier. Resultatet sparas; <6 → provet låses. */}
      {practiceExam && (() => {
        const practiceLang: 'sv' | 'en' = strategicLang === 'en' ? 'en' : 'sv';
        const subs = practiceSubcategoriesFor(practiceExam.pavilionId as unknown as import('./knowledge/pavilions').PavilionId);
        const allTasks = subs.flatMap((s) => practiceTasksFor(s.id));
        return (
          <PracticeRunner
            kind="exam"
            pavilionId={practiceExam.pavilionId}
            level={practiceExam.level}
            tasks={allTasks}
            lang={practiceLang}
            onRoundDone={() => undefined}
            onExamDone={(correct, wrong) => {
              simDispatch({ type: 'EXAM_RECORD_RESULT', pavilionId: practiceExam.pavilionId, level: practiceExam.level, correct, wrongSubcategoryIds: wrong, at: new Date().toISOString() });
            }}
            onDone={() => setPracticeExam(null)}
          />
        );
      })()}
      {/* ORDER 387 — ForberedKvallen före första kvällen för nyöppnad foodtruck.
          ORDER 403 Del 0 (Anders 2026-12-20) — ger spelaren vägen ut till
          Hyttebanken (D18) och Måltidens hus så prep-overlayn inte är en
          inlåsning. Banken öppnas i D18-läget eftersom det är den officiella
          Hyttebanken-upplevelsen från ORDER 401/402. */}
      {/* ORDER 409 iter 5 (Anders 2026-12-22): prep-gate döljs när övnings-
          rummet eller jordgloben är öppet — höj inte deras z-index, dölj det
          underliggande lagret så inget osynligt lager fångar klick. När
          spelaren går tillbaka (practiceOpen/jordglobOpen = null) återuppstår
          villkoret och prep-gaten visas igen. */}
      {!houseOpen && !bankOpen && !buyOpen && d18Demo === null && !practiceOpen && !jordglobOpen && !practiceRound && !practiceExam && (
        <FirstEveningPrepGate
          onOpenBuy={openOnly(() => setBuyOpen(true))}
          /* ORDER 413 Punkt 1 — går via setBankOpen (D18Hyttebanken) i stället
             för setD18Demo('bank'), så prep-overlayns "Till Hyttebanken"-knapp
             använder samma kanal som alla andra ingångar till banken. */
          onOpenBank={openOnly(() => setBankOpen(true))}
          onOpenHouse={openOnly(() => setHouseOpen(true))}
        />
      )}
      {/* ORDER 389 (Anders 2026-12-16) — spänningen vid vagnen (lagret och kön). */}
      <TensionRow />
      {/* ORDER 389C — spelarens drag när kön är längre än lagret. */}
      <TensionMovesCard />
      {/* ORDER 389F.13 — radarn under kvällen (byns flöde). */}
      <RadarPanel />
      {/* ORDER 385 — knappen Kartan uppe till höger på morgonen. */}
      {!roadMapOpen && (
        <button
          type="button"
          className="nx nx-roadmap-btn"
          data-testid="road-map-button"
          onClick={openOnly(() => setRoadMapOpen(true))}
          aria-label={strings.d14a.map.title}
        >
          {strings.d14a.map.title}
        </button>
      )}
      {/* ORDER 360Q — byn minns från menyn. */}
      {villageMemoryOpen && <VillageMemoryScreen onClose={() => setVillageMemoryOpen(false)} />}
      {/* ORDER 360S — lokaltidningen (inkorgen med recensioner). */}
      <ReviewsInbox open={reviewsOpen} onClose={() => setReviewsOpen(false)} />
      {/* ORDER 350K — Dagens vin, öppnas från menyn. Ett försök per dag. */}
      {dagensVinOpen && <DagensVinScreen onDone={() => setDagensVinOpen(false)} />}
      {/* ORDER 350L — Kunskapsstegen, öppnas från menyn. En körning i veckan. */}
      {kunskapsstegenOpen && <KunskapsstegenScreen onDone={() => setKunskapsstegenOpen(false)} />}
      {/* ORDER 350Q — menyvalet, öppnas från menyn. */}
      {menuPickerOpen && <MenuPickerScreen onDone={() => setMenuPickerOpen(false)} />}
      {/* ORDER 301 — Kunskapsgrunden i Måltidsbiblioteket och eftertexterna. */}
      <KnowledgeFoundationLayer />
    </div>
  );
}
