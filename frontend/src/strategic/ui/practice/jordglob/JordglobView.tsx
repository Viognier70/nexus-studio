// ORDER 409 Del 4 + iter 6 (Anders 2026-12-26) — Jordgloben i 3D + zoom
// + G4-frågeflödet.
//
// Tre vyer:
//   1. Globe (3D) — Three.js-sfär med alla 78 vinländer, snurra med drag.
//   2. Zoom (2D SVG, d3-geo ortografisk) — när spelaren klickar ett land
//      zoomas det in. För Frankrike finns hela zoom-vägen
//      land → distrikt → underdistrikt → by enligt D21 del 3 v3.
//   3. G4-frågor — tre frågor om platsen (platsen/ursprung/servering).
//      Visar "Kommer snart" tills Anders har godkänt frågorna.
//
// Zoomdjupet per nivå (ORDER 409 beslut 5):
//   brons — stannar på distrikt.
//   silver — går en nivå till (underdistrikt).
//   guld — går till by.
// Nivån tas ur `playerLevel`-prop; default 'brons'.

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { PracticeResult } from '../../../content/practice/types';
import { subcategoryStatus } from '../../../content/practice/portfolioEvidence';
import { JordglobZoomView, type ZoomLevel } from './JordglobZoomView';
import { JordglobQuestions } from './JordglobQuestions';
// ORDER 411b Punkt 4 (Anders 2026-12-27) — G06 nivåerna + G05 övningsläget.
import { JordglobLevels } from './JordglobLevels';
// ORDER 411b Punkt 5 (Anders 2026-12-27) — distrikt-lista för ITA/ESP/PRT/USA.
import { countryRegions, type District } from '../../../content/practice/jordglob/wineRegionsRegistry';
// ORDER 411c Punkt 2 (Anders 2026-12-27) — GeoJSON-polygoner för zoom-vyn.
import { getCountryGeo } from '../../../content/practice/jordglob/wineRegionGeoRegistry';
import type { Globdata, GeoJsonGeom } from './globdataTypes';
import { JORDGLOB_SPIN } from '../../../../sim/balance';
import './jordglob.css';

// ORDER 412 Del 2 (Anders 2026-12-27) — snurrets fyra steg (G02a → G02d):
//   'idle'         — vilar; "Tryck för att snurra"-knappen är klickbar.
//   'spinning'     — full fart, land under topp-markören lyser kort.
//   'decelerating' — gradvis in till stopp (3–4 s).
//   'continent'   — landet lyser, globen vrids mitt på, kameran zoomar lugnt
//                    in på världsdelen, kontinentens namn visas en stund.
//   'country'     — kameran zoomar vidare till landet; övergång till G03a.
type SpinPhase = 'idle' | 'spinning' | 'decelerating' | 'continent' | 'country';

// Mappning land → världsdel (sv + en). Används för steg 3 ("Världsdelen" visas
// en stund när globen har stannat).
const CONTINENT_BY_COUNTRY: Record<string, { sv: string; en: string }> = {
  FRA: { sv: 'Europa', en: 'Europe' },
  ITA: { sv: 'Europa', en: 'Europe' },
  ESP: { sv: 'Europa', en: 'Europe' },
  PRT: { sv: 'Europa', en: 'Europe' },
  DEU: { sv: 'Europa', en: 'Europe' },
  AUT: { sv: 'Europa', en: 'Europe' },
  GRC: { sv: 'Europa', en: 'Europe' },
  HUN: { sv: 'Europa', en: 'Europe' },
  USA: { sv: 'Nordamerika', en: 'North America' },
  CAN: { sv: 'Nordamerika', en: 'North America' },
  MEX: { sv: 'Nordamerika', en: 'North America' },
  ARG: { sv: 'Sydamerika', en: 'South America' },
  CHL: { sv: 'Sydamerika', en: 'South America' },
  BRA: { sv: 'Sydamerika', en: 'South America' },
  URY: { sv: 'Sydamerika', en: 'South America' },
  ZAF: { sv: 'Afrika', en: 'Africa' },
  MAR: { sv: 'Afrika', en: 'Africa' },
  AUS: { sv: 'Oceanien', en: 'Oceania' },
  NZL: { sv: 'Oceanien', en: 'Oceania' },
  CHN: { sv: 'Asien', en: 'Asia' },
  JPN: { sv: 'Asien', en: 'Asia' },
  GEO: { sv: 'Asien', en: 'Asia' }
};

function continentFor(countryId: string, lang: 'sv' | 'en'): string {
  return CONTINENT_BY_COUNTRY[countryId]?.[lang] ?? (lang === 'sv' ? 'Världen' : 'The world');
}

// ORDER 411 Del C (Anders 2026-12-27) — D21 del 3 v3 färger (LEVERANSNOT.md
// §Färger). Ocean ljusare än 410:s placeholder, land-utan-vin ljusare så att
// vinländer syns mot fältet. Statusfärgerna är prototypens exakta värden
// (globen.js COL).
const OCEAN_COLOR = '#1f3a4a';
const LAND_NO_WINE = '#3e5868';
const STATUS_FILL: Record<string, string> = {
  ny: '#ead9b4',
  ovad: '#e0b45c',
  svag: '#d4715a',
  saker: '#7ea86c',
  last: '#9e998e'
};
const LIT_COLOR = '#f0cd82';
// Små vinländer (Malta och Mauritius, LEVERANSNOT.md §Markering): prick 4.5 px
// + ring 8 px. I 3D ger vi dem en liten sphere + en större ring runt.

type Mode = 'globe' | 'zoom' | 'questions' | 'levels' | 'country-districts';

/** Länder som kan väljas direkt via knapp i stället för att snurras fram i
 * 3D. Lägg till fler här när globdata.json har distrikt-data för dem.
 *
 * ORDER 411 Del D (Anders 2026-12-27) — Italien, Spanien, Portugal och USA
 * läggs till som choosable efter att EU PDO-datan (Candiago m.fl. 2022) är
 * CC BY 4.0-verifierad och UC Davis AVA är CC0. Geodata för zoom-vyn (region
 * → distrikt → underdistrikt → by) införs i följdorder; just nu har bara
 * Frankrike full zoom-data. De nya länderna visar "Kommer snart" när man
 * klickar dem (approved === false i questionRegistry filtrerar bort frågorna).
 *
 * Tyskland, Australien, Nya Zeeland och Sydafrika läggs till när deras
 * licenser är verifierade — i rapporten. */
const CHOOSABLE_COUNTRIES: Array<{ id: string }> = [
  { id: 'FRA' },
  { id: 'ITA' },
  { id: 'ESP' },
  { id: 'PRT' },
  { id: 'USA' },
  // ORDER 412 Del 4 (Anders 2026-12-27) — nya länder ur EU PDO (Candiago m.fl.
  // 2022, CC BY 4.0): Tyskland, Österrike, Grekland, Ungern. Distrikt-data
  // införd via scripts/order411c-build-eu-regions.py.
  { id: 'DEU' },
  { id: 'AUT' },
  { id: 'GRC' },
  { id: 'HUN' },
  // ORDER 413 Punkt 4 (Anders 2026-12-28) — Australien via Wine Australia
  // GI (CC BY 4.0, Wine Australia Open Data Hub). 64 distrikt + 14 subs.
  // Infört via scripts/order413-build-au-regions.py.
  { id: 'AUS' }
];

/** ORDER 410 Del 6.1 (Anders 2026-12-26) — snurr-läget: spelaren trycker
 * "Tryck för att snurra", globen snurrar, saktar in, landar på ett land och
 * zoomar in. Länderna som kan landas på är de som har distrikt-data; tills
 * fler länder läggs till landar snurret alltid på Frankrike. */
// ORDER 412 Del 2 (Anders 2026-12-27) — snurr-tiderna står i balance.ts
// (JORDGLOB_SPIN). SPIN_LANDABLE är vilka vinländer globen kan stanna på.
const SPIN_LANDABLE: readonly string[] = ['FRA'];

interface ZoomState {
  country: string; // 'FRA' etc.
  level: ZoomLevel;
  litKey: string | null;
  regionId: string | null;
  regionNameSv: string | null;
  regionNameEn: string | null;
}

export interface JordglobViewProps {
  lang: 'sv' | 'en';
  practiceResults?: PracticeResult[];
  playerLevel?: 'brons' | 'silver' | 'guld';
  onPick?: (countryId: string, countryName: string) => void;
  onClose: () => void;
}

export function JordglobView({ lang, practiceResults, playerLevel = 'brons', onPick, onClose }: JordglobViewProps) {
  const [data, setData] = useState<Globdata | null>(null);
  const [litId, setLitId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('globe');
  const [zoom, setZoom] = useState<ZoomState | null>(null);
  // ORDER 412 Del 2 (Anders 2026-12-27) — fyrstegssnurret. 'idle' tills
  // spelaren trycker, sedan 'spinning' → 'decelerating' → 'continent' →
  // 'country' (transition till G03a). Hooks måste stå FÖRE if (!data)-returen.
  const [spinPhase, setSpinPhase] = useState<SpinPhase>('idle');
  const [landedTarget, setLandedTarget] = useState<string | null>(null);
  const [flashedCountryId, setFlashedCountryId] = useState<string | null>(null);
  const [tickingOn, setTickingOn] = useState<boolean>(JORDGLOB_SPIN.tickingEnabled);
  // Legacy-kompatibilitet: spinning är true under spin + decel; använd till
  // att stänga av OrbitControls och till bak-knappar.
  const spinning = spinPhase === 'spinning' || spinPhase === 'decelerating';
  // DEV-diagnostik för Playwright: spegla state till body.dataset.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.dataset.jgPhase = spinPhase;
    document.body.dataset.jgMode = mode;
    document.body.dataset.jgLit = litId ?? '';
    document.body.dataset.jgLanded = landedTarget ?? '';
  }, [spinPhase, mode, litId, landedTarget]);

  useEffect(() => {
    let cancelled = false;
    fetch('/assets/jordglob/globdata.json')
      .then((r) => r.json() as Promise<Globdata>)
      .then((d) => { if (!cancelled) setData(d); })
      .catch((e) => console.error('Globdata load failed', e));
    return () => { cancelled = true; };
  }, []);

  const statusById = useMemo(() => {
    const m = new Map<string, string>();
    if (!practiceResults) return m;
    for (const r of practiceResults) {
      const match = r.subcategoryId.match(/^wine\.([A-Z]{3})/);
      if (match) m.set(match[1], subcategoryStatus(r));
    }
    return m;
  }, [practiceResults]);

  if (!data) {
    return (
      <div className="nx nx-screen nx-safe-area nx-jordglob" role="dialog" aria-modal="true" data-testid="jordglob">
        <p>{lang === 'sv' ? 'Laddar jordgloben…' : 'Loading the globe…'}</p>
      </div>
    );
  }

  const lit = litId ? data.world.find((c) => c.id === litId) ?? null : null;

  function handleCountryPick(countryId: string, countryName: string) {
    setLitId(countryId);
    if (onPick) onPick(countryId, countryName);
    // ORDER 411 Del D (Anders 2026-12-27) — Frankrike har full distrikt-data.
    // ITA, ESP, PRT, USA är licensierade (CC BY 4.0 / CC0) men zoom-data
    // införs i följdorder; de går direkt till frågorna som filtrerar till
    // "Kommer snart" (approved === false).
    const d = data;
    if (d && countryId === 'FRA' && d.districts && Object.keys(d.districts).length > 0) {
      setZoom({ country: 'FRA', level: 'land', litKey: null, regionId: 'fr', regionNameSv: 'Frankrike', regionNameEn: 'France' });
      setMode('zoom');
    } else if (d && ['ITA', 'ESP', 'PRT', 'USA', 'DEU', 'AUT', 'GRC', 'HUN', 'AUS'].includes(countryId)) {
      const regionIdMap: Record<string, string> = { ITA: 'it', ESP: 'es', PRT: 'pt', USA: 'us', DEU: 'de', AUT: 'at', GRC: 'gr', HUN: 'hu', AUS: 'au' };
      setZoom({
        country: countryId,
        level: 'land',
        litKey: null,
        regionId: regionIdMap[countryId],
        regionNameSv: countryName,
        regionNameEn: countryName
      });
      // ORDER 411b Punkt 5 (Anders 2026-12-27) — ITA/ESP/PRT/USA har distrikt
      // + underdistrikt i wine-regions.json. Visa listan i stället för att
      // gå direkt till "Kommer snart"-frågorna.
      setMode('country-districts');
    }
  }

  // ORDER 412 Del 2 (Anders 2026-12-27) — fyrstegssnurret enligt briefen.
  //   1. Snurret: globen snurrar fort (spinMs), land under topp-markören
  //      lyser kort (flashMs) — flimmer en i taget, flashedCountryId styr
  //      vilket land som är "under markören".
  //   2. Inbromsningen: gradvis in till stopp (decelMs ~3.5 s).
  //   3. Världsdelen: globen stannar, landet tänds, globen vrids mitt på,
  //      kameran zoomar lugnt in (continentZoomMs), kontinentens namn syns
  //      (continentShowMs).
  //   4. Landet: kameran zoomar vidare (countryZoomMs), mjuk övergång till
  //      landets karta (G03a). Landets namn visas när zoomen är klar
  //      (countryNameDelayMs). Här tar handleCountryPick över till zoom-vyn.
  //
  // Det land som globen stannar på väljs bland SPIN_LANDABLE (vinländer som
  // spelaren har tillgång till på sin nivå). Just nu alltid FRA; utökas i
  // Del 4 (fler vinländer).
  function handleSpin() {
    if (spinPhase !== 'idle') return;
    setLandedTarget(null);
    setFlashedCountryId(null);
    setLitId(null);
    const target = SPIN_LANDABLE[Math.floor(Math.random() * SPIN_LANDABLE.length)];
    setSpinPhase('spinning');
    // Steg 1 → 2 efter spinMs.
    window.setTimeout(() => {
      setSpinPhase('decelerating');
    }, JORDGLOB_SPIN.spinMs);
    // Steg 2 → 3 efter spinMs + decelMs — globen stannar, landet tänds.
    window.setTimeout(() => {
      setFlashedCountryId(null);
      setLitId(target);
      setSpinPhase('continent');
    }, JORDGLOB_SPIN.spinMs + JORDGLOB_SPIN.decelMs);
    // Steg 3 → 4 efter continentZoom + continentShow.
    window.setTimeout(() => {
      setSpinPhase('country');
    }, JORDGLOB_SPIN.spinMs + JORDGLOB_SPIN.decelMs + JORDGLOB_SPIN.continentZoomMs + JORDGLOB_SPIN.continentShowMs);
    // Steg 4: efter countryZoom (kameran zoomar vidare till landet), mjuk
    // övergång till G03a (landskartan). Landets namn visas först när zoomen
    // är klar (countryNameDelayMs) — det hanteras av JordglobZoomView via
    // onZoomSettled. Vi anropar handleCountryPick som sätter mode='zoom'.
    const dataSnap = data;
    window.setTimeout(() => {
      // Sätt landedTarget FÖRST så G02d "Zooma in"-knappen syns, och gå till
      // idle så useFrame slutar animera.
      setLandedTarget(target);
      setSpinPhase('idle');
      // Kort fördröjning (countryNameDelayMs) innan övergången till G03a så
      // spelaren ser landets namn ("Stannade på … / Zooma in") en stund.
      window.setTimeout(() => {
        if (!dataSnap) return;
        const country = dataSnap.world.find((c) => c.id === target);
        const countryName = country ? country.n[lang === 'sv' ? 0 : 1] : target;
        setLandedTarget(null);
        handleCountryPick(target, countryName);
      }, JORDGLOB_SPIN.countryNameDelayMs);
    }, JORDGLOB_SPIN.spinMs + JORDGLOB_SPIN.decelMs + JORDGLOB_SPIN.continentZoomMs + JORDGLOB_SPIN.continentShowMs + JORDGLOB_SPIN.countryZoomMs);
  }
  function handleZoomIntoLanded() {
    if (!landedTarget || !data) return;
    const country = data.world.find((c) => c.id === landedTarget);
    if (!country) return;
    setLandedTarget(null);
    handleCountryPick(landedTarget, country.n[lang === 'sv' ? 0 : 1]);
  }

  function zoomPickDistrict(key: string, nameSv: string, nameEn: string) {
    if (!zoom) return;
    // Brons stannar vid distrikt; högre nivå går vidare.
    const maxLevel = levelCap(playerLevel);
    const nextLevel = nextZoomLevel(zoom.level);
    if (!nextLevel || levelRank(nextLevel) > levelRank(maxLevel)) {
      // Spelaren klickade ett distrikt på sin maxnivå → gå till frågor.
      setZoom({ ...zoom, litKey: key, regionId: `fr.${key}`, regionNameSv: nameSv, regionNameEn: nameEn });
      setMode('questions');
    } else {
      setZoom({ ...zoom, level: nextLevel, litKey: key, regionId: `fr.${key}`, regionNameSv: nameSv, regionNameEn: nameEn });
    }
  }

  function goBackCrumbs(target: 'globe' | ZoomLevel) {
    if (target === 'globe') {
      setZoom(null);
      setMode('globe');
    } else {
      setZoom(zoom ? { ...zoom, level: target, litKey: null } : null);
      setMode('zoom');
    }
  }

  return (
    <div
      className="nx nx-screen nx-safe-area nx-jordglob"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'sv' ? 'Jordgloben' : 'The globe'}
      data-testid="jordglob"
      data-mode={mode}
    >
      <header className="nx-jordglob-head">
        <div className="nx-practice-kick">
          {lang === 'sv' ? 'Stensöta · jordgloben' : 'Stensöta · the globe'}
        </div>
        <h1 className="nx-practice-title">
          {lang === 'sv' ? 'Vinvärlden' : 'The wine world'}
        </h1>
        {mode === 'globe' && (
          <p className="nx-practice-lead">
            {lang === 'sv'
              ? `Alla ${data.nWine} vinländer enligt OIV, även Oceanien och Norden. Dra för att snurra, klicka ett land för att välja.`
              : `All ${data.nWine} wine countries per OIV, including Oceania and the Nordics. Drag to spin, click a country to select.`}
          </p>
        )}
        {mode !== 'globe' && zoom && (
          <Crumbs zoom={zoom} lang={lang} onGo={goBackCrumbs} playerLevel={playerLevel} />
        )}
      </header>

      {mode === 'globe' && (
        <div className="nx-jordglob-stage" data-spin-phase={spinPhase}>
          <Canvas
            camera={{ position: [0, 0, 3.6], fov: 35 }}
            gl={{ antialias: true, alpha: true }}
            dpr={[1, 2]}
            data-testid="jordglob-canvas"
          >
            <ambientLight intensity={0.85} />
            <directionalLight position={[2, 2, 4]} intensity={0.45} />
            <Suspense fallback={null}>
              <GlobeMesh
                data={data}
                statusById={statusById}
                litId={litId}
                flashedId={flashedCountryId}
                onPick={handleCountryPick}
                lang={lang}
                spinPhase={spinPhase}
                targetCountryId={landedTarget ?? (spinPhase === 'continent' || spinPhase === 'country' ? litId : null)}
                onFlashCountry={setFlashedCountryId}
              />
              <GlobeCameraRig phase={spinPhase} />
            </Suspense>
            <OrbitControls
              enablePan={false}
              enableZoom
              zoomSpeed={0.6}
              minDistance={2.2}
              maxDistance={6}
              rotateSpeed={0.5}
              autoRotate={false}
              enabled={spinPhase === 'idle' && !landedTarget}
            />
          </Canvas>
          {/* ORDER 412 Del 2 (Anders 2026-12-27) — fast topp-markör: diskret
              triangel vid globens översta synliga punkt. Länder lyser kort
              när de passerar under markören (G02a-b). Ren DOM, ingen text. */}
          <div className="nx-jordglob-topmark" aria-hidden="true" data-testid="jordglob-topmark" />
          {/* Steg 3: världsdelens namn under continent-fasen. Steg 4: landets
              namn efter countryNameDelay. Inga känsloord, bara namn. */}
          {spinPhase === 'continent' && litId && (
            <div className="nx-jordglob-continent" data-testid="jordglob-continent-name">
              {continentFor(litId, lang)}
            </div>
          )}
          {/* Tystnads-knapp för tickande ljudet (frivilligt). */}
          <button
            type="button"
            className="nx-jordglob-sound"
            data-testid="jordglob-sound-toggle"
            aria-label={lang === 'sv' ? (tickingOn ? 'Stäng av ljudet' : 'Slå på ljudet') : (tickingOn ? 'Mute' : 'Unmute')}
            onClick={() => setTickingOn((v) => !v)}
          >
            {tickingOn ? '♪' : '✕'}
          </button>
          {/* Ljudspelaren själv (rent beteende, ingen UI). */}
          <GlobeSpinTicker phase={spinPhase} enabled={tickingOn} />

          <aside className="nx-jordglob-panel">
            <Legend lang={lang} />
            {/* ORDER 411b Punkt 4 (Anders 2026-12-27) — G06 Nivåerna. */}
            <button
              type="button"
              className="nx-jordglob-levels-btn"
              data-testid="jordglob-open-levels"
              onClick={() => setMode('levels')}
            >
              {lang === 'sv' ? 'Nivåerna' : 'The levels'}
            </button>
            {/* ORDER 410 Del 6.1 (Anders 2026-12-26) — snurret är huvudsaken:
                "Tryck för att snurra" → globen snurrar → landar → zoomar in → G4.
                Full D21 del 3 v3 G02a-G02d-animation FLAGGAD i rapporten. */}
            <div className="nx-jordglob-spin" data-testid="jordglob-spin">
              <button
                type="button"
                className="nx-jordglob-spin-btn"
                data-testid="jordglob-spin-btn"
                data-spinning={spinning}
                onClick={handleSpin}
                disabled={spinning || !!landedTarget}
              >
                {spinning
                  ? (lang === 'sv' ? 'Snurrar…' : 'Spinning…')
                  : (lang === 'sv' ? 'Tryck för att snurra' : 'Press to spin')}
              </button>
              {/* ORDER 411b Punkt 2 + ORDER 411c Punkt 1 (Anders 2026-12-27)
                  — G02d: landet tänt, NAMNET SYNS, "Zooma in" med spelets
                  knappstil. */}
              {landedTarget && !spinning && (() => {
                const country = data.world.find((c) => c.id === landedTarget);
                const name = country ? country.n[lang === 'sv' ? 0 : 1] : landedTarget;
                return (
                  <div className="nx-jordglob-landed" data-testid="jordglob-landed">
                    <span className="nx-practice-exam-cap">
                      {lang === 'sv' ? 'Stannade på' : 'Stopped on'}
                    </span>
                    <h2 className="nx-practice-exam-title" data-testid="jordglob-landed-name">{name}</h2>
                    <button
                      type="button"
                      className="nx-button nx-jordglob-zoom-btn"
                      data-testid="jordglob-zoom-into"
                      onClick={handleZoomIntoLanded}
                    >
                      {lang === 'sv' ? 'Zooma in' : 'Zoom in'}
                    </button>
                  </div>
                );
              })()}
            </div>
            {/* ORDER 409c (Anders 2026-12-26) — "Välj plats själv" per D21
             * del 3 v3: en lista med de vinländer som har zoom-data, så
             * spelaren kan välja plats utan att behöva snurra fram den i
             * 3D. Just nu är bara Frankrike med i globdata.json; när fler
             * länder har distrikt-data läggs de till här. */}
            <div className="nx-jordglob-picks" data-testid="jordglob-picks">
              <span className="nx-practice-exam-cap">
                {lang === 'sv' ? 'Välj plats själv' : 'Choose a place'}
              </span>
              {CHOOSABLE_COUNTRIES.map((cc) => {
                const country = data.world.find((c) => c.id === cc.id);
                if (!country) return null;
                return (
                  <button
                    key={cc.id}
                    type="button"
                    className="nx-jordglob-pick-btn"
                    onClick={() => handleCountryPick(cc.id, country.n[lang === 'sv' ? 0 : 1])}
                    data-testid={`jordglob-pick-${cc.id}`}
                  >
                    {country.n[lang === 'sv' ? 0 : 1]}
                  </button>
                );
              })}
            </div>
            {lit && (
              <div className="nx-jordglob-lit" data-testid="jordglob-lit">
                <span className="nx-practice-exam-cap">
                  {lang === 'sv' ? 'Valt land' : 'Selected'}
                </span>
                <h2 className="nx-practice-exam-title">{lit.n[lang === 'sv' ? 0 : 1]}</h2>
                <p>
                  {lit.w
                    ? lang === 'sv'
                      ? 'Vinland. Status: ' + statusLabel(statusById.get(lit.id) || 'ny', lang)
                      : 'Wine country. Status: ' + statusLabel(statusById.get(lit.id) || 'ny', lang)
                    : lang === 'sv'
                    ? 'Inget vinland.'
                    : 'Not a wine country.'}
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {mode === 'zoom' && zoom && (
        <div className="nx-jordglob-stage">
          <div className="nx-jordglob-zoom-host">
            <JordglobZoomView
              data={data}
              level={zoom.level}
              lang={lang}
              litKey={zoom.litKey}
              onPick={zoomPickDistrict}
              width={900}
              height={500}
            />
          </div>
          <aside className="nx-jordglob-panel">
            <div className="nx-jordglob-lit">
              <span className="nx-practice-exam-cap">{levelLabel(zoom.level, lang)}</span>
              <h2 className="nx-practice-exam-title">{zoomTitle(zoom, lang)}</h2>
              <p>{zoomHelp(zoom.level, playerLevel, lang)}</p>
            </div>
          </aside>
        </div>
      )}

      {mode === 'levels' && (
        <JordglobLevels lang={lang} playerLevel={playerLevel} onClose={() => setMode('globe')} />
      )}

      {mode === 'country-districts' && zoom && (
        <CountryDistricts
          lang={lang}
          countryId={zoom.country}
          countryNameSv={zoom.regionNameSv ?? zoom.country}
          countryNameEn={zoom.regionNameEn ?? zoom.country}
          onClose={() => setMode('globe')}
          onPickDistrict={(district) => {
            // Klickar man ett distrikt → frågor-vyn ("Kommer snart" tills frågor godkänts)
            setZoom({ ...zoom, litKey: district.id, regionId: `${zoom.regionId}.${district.id}`, regionNameSv: district.nameSv, regionNameEn: district.nameEn });
            setMode('questions');
          }}
        />
      )}

      {mode === 'questions' && zoom && zoom.regionId && (
        <JordglobQuestions
          regionId={zoom.regionId}
          regionNameSv={zoom.regionNameSv ?? ''}
          regionNameEn={zoom.regionNameEn ?? ''}
          lang={lang}
          onFinished={() => {
            // Framtida: spara resultat per plats i state. Nu: gå tillbaka.
            setMode('zoom');
          }}
          onClose={() => setMode('zoom')}
        />
      )}

      <div className="nx-practice-foot">
        <button type="button" onClick={onClose} data-testid="jordglob-close">
          {lang === 'sv' ? 'Stäng' : 'Close'}
        </button>
      </div>
    </div>
  );
}

function Crumbs({ zoom, lang, onGo, playerLevel }: { zoom: ZoomState; lang: 'sv' | 'en'; onGo: (t: 'globe' | ZoomLevel) => void; playerLevel: 'brons' | 'silver' | 'guld' }) {
  // ORDER 412 Del 1 Punkt 1 (Anders 2026-12-27) — brödsmulorna läser det faktiskt
  // klickade namnet ur zoom.regionNameSv/En. Tidigare var namnen hårdkodade
  // till "Bourgogne / Côte de Nuits / Gevrey-Chambertin" oavsett vilket
  // distrikt spelaren klickade (Alsace öppnade Bourgogne).
  const countryName = zoom.country === 'FRA'
    ? (lang === 'sv' ? 'Frankrike' : 'France')
    : (zoom.regionNameSv ?? zoom.country);
  const clicked = (lang === 'sv' ? zoom.regionNameSv : zoom.regionNameEn) ?? '';
  const parts: Array<{ target: 'globe' | ZoomLevel; label: string; current: boolean }> = [
    { target: 'globe', label: lang === 'sv' ? 'Jordgloben' : 'Globe', current: false },
    { target: 'land', label: countryName, current: zoom.level === 'land' },
    { target: 'dist', label: clicked || '—', current: zoom.level === 'dist' },
    { target: 'sub', label: clicked || '—', current: zoom.level === 'sub' },
    { target: 'vil', label: clicked || '—', current: zoom.level === 'vil' }
  ];
  const upto = levelRank(zoom.level);
  const cap = levelRank(levelCap(playerLevel));
  return (
    <div className="nx-jordglob-crumbs" data-testid="jordglob-crumbs">
      {parts.slice(0, Math.max(upto + 2, 2)).slice(0, cap + 2).map((p, i, arr) => (
        <span key={p.target as string}>
          <button
            type="button"
            aria-current={p.current}
            onClick={() => !p.current && onGo(p.target)}
            data-testid={`jordglob-crumb-${p.target}`}
          >
            {p.label}
          </button>
          {i < arr.length - 1 && <span className="sep">›</span>}
        </span>
      ))}
    </div>
  );
}

function levelRank(level: ZoomLevel): number {
  return { land: 0, dist: 1, sub: 2, vil: 3 }[level];
}

// ORDER 412 Del 1 Punkt 1 (Anders 2026-12-27) — "Varje distrikt ska öppna sig
// självt, och på bronsnivå visas distriktet (G03b), inte en plats inuti det."
// Cap-nivån är djupaste zoom-nivån spelaren får nå. Tidigare gick brons till
// level='dist' (Bourgognes hårdkodade vy) — nu stannar brons på land, klick
// på ett distrikt → frågor om distriktet. Silver går till distrikt-vyn, guld
// till underdistrikt-vyn.
function levelCap(playerLevel: 'brons' | 'silver' | 'guld'): ZoomLevel {
  if (playerLevel === 'brons') return 'land';
  if (playerLevel === 'silver') return 'dist';
  return 'sub';
}

function nextZoomLevel(level: ZoomLevel): ZoomLevel | null {
  if (level === 'land') return 'dist';
  if (level === 'dist') return 'sub';
  if (level === 'sub') return 'vil';
  return null;
}

function levelLabel(level: ZoomLevel, lang: 'sv' | 'en'): string {
  if (level === 'land') return lang === 'sv' ? 'Nivå · Brons' : 'Level · Bronze';
  if (level === 'dist') return lang === 'sv' ? 'Nivå · Brons' : 'Level · Bronze';
  if (level === 'sub') return lang === 'sv' ? 'Nivå · Silver' : 'Level · Silver';
  return lang === 'sv' ? 'Nivå · Guld' : 'Level · Gold';
}

function zoomTitle(zoom: ZoomState, lang: 'sv' | 'en'): string {
  // ORDER 412 Del 1 Punkt 1 (Anders 2026-12-27) — läs titeln från det faktiskt
  // klickade distriktet; tidigare var allt hårdkodat till Bourgogne/Côte de
  // Nuits/Gevrey-Chambertin.
  const countryName = zoom.country === 'FRA'
    ? (lang === 'sv' ? 'Frankrike' : 'France')
    : (zoom.regionNameSv ?? zoom.country);
  const clicked = (lang === 'sv' ? zoom.regionNameSv : zoom.regionNameEn) ?? '';
  if (zoom.level === 'land') return countryName;
  return `${countryName} · ${clicked}`;
}

function zoomHelp(level: ZoomLevel, playerLevel: 'brons' | 'silver' | 'guld', lang: 'sv' | 'en'): string {
  const cap = levelCap(playerLevel);
  if (level === cap) {
    return lang === 'sv'
      ? 'Klicka ett område för att öppna frågorna om platsen.'
      : 'Click an area to open the questions for the place.';
  }
  if (level === 'land') return lang === 'sv' ? 'Distrikten tänds. Klicka ett distrikt för att zooma in.' : 'The districts light up. Click a district to zoom in.';
  if (level === 'dist') return lang === 'sv' ? 'Underdistrikten tänds. På silver går zoomen en nivå till.' : 'The sub-districts light up. At silver the zoom goes one more step.';
  if (level === 'sub') return lang === 'sv' ? 'Byarna tänds. På guld går zoomen in på en by.' : 'The villages light up. At gold the zoom goes into a village.';
  return '';
}

function Legend({ lang }: { lang: 'sv' | 'en' }) {
  const items: Array<[string, string, string]> = [
    ['ny', STATUS_FILL.ny, lang === 'sv' ? 'Ej prövad' : 'Not tried'],
    ['ovad', STATUS_FILL.ovad, lang === 'sv' ? 'Övad' : 'Practised'],
    ['saker', STATUS_FILL.saker, lang === 'sv' ? 'Säker' : 'Confident'],
    ['svag', STATUS_FILL.svag, lang === 'sv' ? 'Svag' : 'Weak'],
    ['land', LAND_NO_WINE, lang === 'sv' ? 'Inget vinland' : 'Not a wine country']
  ];
  return (
    <ul className="nx-jordglob-legend" data-testid="jordglob-legend">
      {items.map(([k, color, label]) => (
        <li key={k}>
          <span className="nx-jordglob-swatch" style={{ background: color }} />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}

function statusLabel(s: string, lang: 'sv' | 'en'): string {
  const map = {
    ny: { sv: 'ej prövad', en: 'not tried' },
    ovad: { sv: 'övad', en: 'practised' },
    saker: { sv: 'säker', en: 'confident' },
    svag: { sv: 'svag', en: 'weak' }
  } as const;
  return (map as Record<string, { sv: string; en: string }>)[s]?.[lang] ?? s;
}

interface GlobeMeshProps {
  data: Globdata;
  statusById: Map<string, string>;
  litId: string | null;
  flashedId: string | null;
  onPick: (countryId: string, countryName: string) => void;
  lang: 'sv' | 'en';
  spinPhase: SpinPhase;
  targetCountryId: string | null;
  onFlashCountry: (id: string | null) => void;
}

function GlobeMesh({ data, statusById, litId, flashedId, onPick, lang, spinPhase, targetCountryId, onFlashCountry }: GlobeMeshProps) {
  const R = 1;
  // Både tänt land (litId, G02d) och flimrande land under topp-markören
  // (flashedId, G02a-b) räknas som "lit" för linje-geometrin.
  const effectiveLitId = litId ?? flashedId;
  const linesGeom = useMemo(() => buildLineSegments(data, statusById, effectiveLitId, R + 0.002), [data, statusById, effectiveLitId]);
  const litLinesGeom = useMemo(() => buildLitLines(data, effectiveLitId, R + 0.004), [data, effectiveLitId]);
  const landTexture = useMemo(() => buildLandTexture(data, statusById, effectiveLitId), [data, statusById, effectiveLitId]);
  const groupRef = useRef<THREE.Group>(null);
  const phaseStartRef = useRef<{ phase: SpinPhase; t0: number; rot0: number } | null>(null);
  const lastFlashedRef = useRef<{ id: string | null; t: number }>({ id: null, t: 0 });

  // Beräkna mål-rotation så att targetCountryId hamnar under topp-markören
  // (lon=0 på sfären, fram-sidan mot kameran). Rotation.y vänder världen
  // moturs sett uppifrån; för att placera lon=L i mitten: rotation.y = -L (radianer).
  const targetLon = useMemo(() => {
    if (!targetCountryId) return 0;
    const c = data.world.find((w) => w.id === targetCountryId);
    if (!c) return 0;
    const [lon] = geomCentroid(c.g);
    return (lon * Math.PI) / 180;
  }, [targetCountryId, data]);

  // Flimmer-logik: vid varje "steg" under snurr/decel, välj nästa vinland i
  // rotationsordning och sätt flashedCountryId. Använd vinländernas longitud
  // för att välja det land som ligger närmast topp-markören.
  const wineCountries = useMemo(() => {
    return data.world
      .filter((c) => c.w)
      .map((c) => ({ id: c.id, name: c.n[0], lon: geomCentroid(c.g)[0] }))
      .sort((a, b) => a.lon - b.lon);
  }, [data]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const now = state.clock.elapsedTime;
    // Byt fas → initialisera.
    if (!phaseStartRef.current || phaseStartRef.current.phase !== spinPhase) {
      phaseStartRef.current = { phase: spinPhase, t0: now, rot0: groupRef.current.rotation.y };
    }
    const elapsed = now - phaseStartRef.current.t0;
    const rot0 = phaseStartRef.current.rot0;

    if (spinPhase === 'spinning') {
      // Full fart, linjär rotation: spinFullRotations varv under spinMs.
      const spinS = JORDGLOB_SPIN.spinMs / 1000;
      const totalRad = JORDGLOB_SPIN.spinFullRotations * Math.PI * 2;
      const p = Math.min(1, elapsed / spinS);
      groupRef.current.rotation.y = rot0 + p * totalRad;
    } else if (spinPhase === 'decelerating') {
      // Inbromsning: easeOutCubic över decelMs, decelRotations varv totalt,
      // landar exakt på targetLon (så landet hamnar under topp-markören).
      const decelS = JORDGLOB_SPIN.decelMs / 1000;
      const p = Math.min(1, elapsed / decelS);
      const eased = 1 - Math.pow(1 - p, 3);
      const decelTotal = JORDGLOB_SPIN.decelRotations * Math.PI * 2;
      // Slutlig rotation = -targetLon (så lon=targetLon hamnar vid lon=0, dvs
      // mitten av kameravyn). Vi räknar fram till det via rot0 + decelTotal
      // + justering till närmaste multipel som landar på -targetLon.
      const targetFinal = alignRotationTo(rot0 + decelTotal, -targetLon);
      groupRef.current.rotation.y = rot0 + eased * (targetFinal - rot0);
    } else if (spinPhase === 'continent' || spinPhase === 'country') {
      // Steg 3 & 4: globen står still, vridd så landet är mitt på.
      const targetFinal = alignRotationTo(rot0, -targetLon);
      groupRef.current.rotation.y = targetFinal;
    }
    // Flimmer: välj land under topp-markören (effektiv lon = -rotation.y mod 2π).
    if (spinPhase === 'spinning' || spinPhase === 'decelerating') {
      const flashSec = JORDGLOB_SPIN.flashMs / 1000;
      if (now - lastFlashedRef.current.t >= flashSec) {
        const rotLon = -((groupRef.current.rotation.y * 180) / Math.PI);
        // Normalisera till [-180, 180]
        const normLon = ((rotLon + 180) % 360 + 360) % 360 - 180;
        // Hitta vinland närmast normLon.
        let best = wineCountries[0];
        let bestD = 1e9;
        for (const c of wineCountries) {
          const dist = Math.abs(shortestAngularDiff(c.lon, normLon));
          if (dist < bestD) { bestD = dist; best = c; }
        }
        if (best && best.id !== lastFlashedRef.current.id) {
          lastFlashedRef.current = { id: best.id, t: now };
          onFlashCountry(best.id);
        }
      }
    } else if (spinPhase === 'idle' || spinPhase === 'continent' || spinPhase === 'country') {
      if (lastFlashedRef.current.id !== null) {
        lastFlashedRef.current = { id: null, t: now };
        onFlashCountry(null);
      }
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[R, 128, 128]} />
        <meshStandardMaterial map={landTexture} roughness={0.85} />
      </mesh>

      <lineSegments geometry={linesGeom}>
        <lineBasicMaterial vertexColors transparent opacity={0.75} linewidth={1} />
      </lineSegments>

      {litLinesGeom && (
        <lineSegments geometry={litLinesGeom}>
          <lineBasicMaterial color={LIT_COLOR} linewidth={2} />
        </lineSegments>
      )}

      <group>
        {data.world
          .filter((c) => c.w)
          .map((c) => (
            <CountryPicker
              key={c.id}
              country={c}
              radius={R + 0.001}
              onClick={() => onPick(c.id, c.n[lang === 'sv' ? 0 : 1])}
            />
          ))}
      </group>

      <group>
        {data.points.map((pt) => (
          <PointMarker
            key={pt.id}
            point={pt}
            radius={R + 0.012}
            onClick={() => onPick(pt.id, pt.n[lang === 'sv' ? 0 : 1])}
            lit={litId === pt.id}
          />
        ))}
      </group>
    </group>
  );
}

function CountryPicker({ country, radius, onClick }: { country: Globdata['world'][number]; radius: number; onClick: () => void }) {
  const centroid = useMemo(() => geomCentroid(country.g), [country.g]);
  const pos = lonLatToVec3(centroid[0], centroid[1], radius);
  return (
    <mesh position={pos} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <sphereGeometry args={[0.025, 8, 8]} />
      <meshBasicMaterial color={LAND_NO_WINE} transparent opacity={0.0} />
    </mesh>
  );
}

function PointMarker({ point, radius, onClick, lit }: { point: Globdata['points'][number]; radius: number; onClick: () => void; lit: boolean }) {
  // ORDER 411 Del C (D21 del 3 v3 LEVERANSNOT.md §Markeringen för små
  // länder): "en prick på 4,5 px med en ring på 8 px, i statusens färg".
  // I 3D: inner sphere + omgivande RingGeometry (planar ring orienterad mot
  // kameran via lookAt för enkelhetens skull — normal radial från origo).
  const pos = lonLatToVec3(point.p[0], point.p[1], radius);
  const color = lit ? LIT_COLOR : STATUS_FILL[point.st] || STATUS_FILL.ny;
  // Ring-plane: orientera normalen radiellt från origo (dvs mot utsidan av sfären).
  const outward = pos.clone().normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), outward);
  return (
    <group position={pos}>
      <mesh onClick={(e) => { e.stopPropagation(); onClick(); }}>
        <sphereGeometry args={[0.018, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh quaternion={quat}>
        <ringGeometry args={[0.028, 0.034, 20]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// ORDER 412 Del 2 (Anders 2026-12-27) — kameran zoomar lugnt in på kontinenten
// och sedan landet. Enkel implementation: animera camera.position.z från 3.6
// (vila) till 2.4 (kontinenten) till 1.9 (landet). Easing: easeInOutCubic.
function GlobeCameraRig({ phase }: { phase: SpinPhase }) {
  const target = phase === 'continent' ? 2.4 : phase === 'country' ? 1.9 : 3.6;
  const startRef = useRef<{ phase: SpinPhase; t0: number; from: number } | null>(null);
  useFrame((state) => {
    const cam = state.camera;
    const now = state.clock.elapsedTime;
    if (!startRef.current || startRef.current.phase !== phase) {
      startRef.current = { phase, t0: now, from: cam.position.z };
    }
    const dur = phase === 'continent'
      ? JORDGLOB_SPIN.continentZoomMs / 1000
      : phase === 'country'
        ? JORDGLOB_SPIN.countryZoomMs / 1000
        : 0.8;
    const p = Math.min(1, (now - startRef.current.t0) / dur);
    const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    cam.position.z = startRef.current.from + (target - startRef.current.from) * eased;
    cam.updateProjectionMatrix();
  });
  return null;
}

// ORDER 412 Del 2 (Anders 2026-12-27) — mjukt tickande ljud under snurret +
// inbromsningen; glesnar när globen bromsar. Rent Web Audio, ingen fil.
// Spelaren kan slå av via sound-toggle-knappen.
function GlobeSpinTicker({ phase, enabled }: { phase: SpinPhase; enabled: boolean }) {
  const ctxRef = useRef<AudioContext | null>(null);
  const timeoutRef = useRef<number | null>(null);
  useEffect(() => {
    const active = enabled && (phase === 'spinning' || phase === 'decelerating');
    if (!active) {
      if (timeoutRef.current != null) { window.clearTimeout(timeoutRef.current); timeoutRef.current = null; }
      return;
    }
    if (!ctxRef.current) {
      try {
        const AC = (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
        if (AC) ctxRef.current = new AC();
      } catch {}
    }
    const ctx = ctxRef.current;
    if (!ctx) return;
    const t0 = performance.now();
    // Hz interpolerar linjärt från start till end över spin+decel-perioden.
    const totalMs = JORDGLOB_SPIN.spinMs + JORDGLOB_SPIN.decelMs;
    const schedule = () => {
      const elapsed = performance.now() - t0;
      const p = Math.min(1, elapsed / totalMs);
      const hz = JORDGLOB_SPIN.tickingStartHz + p * (JORDGLOB_SPIN.tickingEndHz - JORDGLOB_SPIN.tickingStartHz);
      const intervalMs = 1000 / Math.max(0.3, hz);
      // Klick: en kort gain-envelope på en square-osc.
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 900;
        gain.gain.value = 0;
        osc.connect(gain); gain.connect(ctx.destination);
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.03, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.07);
      } catch {}
      if (phase === 'spinning' || phase === 'decelerating') {
        timeoutRef.current = window.setTimeout(schedule, intervalMs);
      }
    };
    schedule();
    return () => {
      if (timeoutRef.current != null) window.clearTimeout(timeoutRef.current);
    };
  }, [phase, enabled]);
  return null;
}

// ORDER 412 Del 2 (Anders 2026-12-27) — hjälpfunktioner för fyrstegssnurret.
// alignRotationTo(from, target): hitta det värde närmast "from" som är
// kongruent med "target" modulo 2π. Används så inbromsningen landar rakt på
// targetLon oavsett hur många varv som gick innan.
function alignRotationTo(from: number, target: number): number {
  const TAU = Math.PI * 2;
  const diff = ((target - from) % TAU + TAU) % TAU;
  return diff <= Math.PI ? from + diff : from + diff - TAU;
}

// shortestAngularDiff(a, b) för longituder i grader; returnerar [-180, 180].
function shortestAngularDiff(a: number, b: number): number {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

function lonLatToVec3(lon: number, lat: number, r: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

function geomCentroid(g: GeoJsonGeom): [number, number] {
  let sx = 0, sy = 0, n = 0;
  const polys: number[][][] = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((p) => p[0]);
  for (const ring of polys) {
    for (const [lon, lat] of ring) {
      sx += lon;
      sy += lat;
      n++;
    }
  }
  if (n === 0) return [0, 0];
  return [sx / n, sy / n];
}

function buildLineSegments(data: Globdata, statusById: Map<string, string>, litId: string | null, r: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const litCol = new THREE.Color(LIT_COLOR);
  const noWineCol = new THREE.Color(LAND_NO_WINE);
  const statusCols: Record<string, THREE.Color> = {
    ny: new THREE.Color(STATUS_FILL.ny),
    ovad: new THREE.Color(STATUS_FILL.ovad),
    svag: new THREE.Color(STATUS_FILL.svag),
    saker: new THREE.Color(STATUS_FILL.saker)
  };

  for (const c of data.world) {
    let col: THREE.Color;
    if (litId === c.id) {
      col = litCol;
    } else if (!c.w) {
      col = noWineCol;
    } else {
      const s = statusById.get(c.id) || c.st || 'ny';
      col = statusCols[s] || statusCols.ny;
    }
    const rings = geomRings(c.g);
    for (const ring of rings) {
      for (let i = 0; i < ring.length - 1; i++) {
        const a = lonLatToVec3(ring[i][0], ring[i][1], r);
        const b = lonLatToVec3(ring[i + 1][0], ring[i + 1][1], r);
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        colors.push(col.r, col.g, col.b, col.r, col.g, col.b);
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geom;
}

function buildLitLines(data: Globdata, litId: string | null, r: number): THREE.BufferGeometry | null {
  if (!litId) return null;
  const country = data.world.find((c) => c.id === litId);
  if (!country) return null;
  const positions: number[] = [];
  const rings = geomRings(country.g);
  for (const ring of rings) {
    for (let i = 0; i < ring.length - 1; i++) {
      const a = lonLatToVec3(ring[i][0], ring[i][1], r);
      const b = lonLatToVec3(ring[i + 1][0], ring[i + 1][1], r);
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geom;
}

function geomRings(g: GeoJsonGeom): number[][][] {
  if (g.type === 'Polygon') return g.coordinates;
  return g.coordinates.flat();
}

// ORDER 411c Punkt 1 (Anders 2026-12-27) — equirectangular canvas-texture
// som läggs på globens sphere: mörkt hav + ljusa statusfärgade landområden.
// Projektion: lon → x (0..W), lat → y (0..H), dvs enkel plate-carrée. Vi
// använder W=2048, H=1024 så landgränser är skarpa nog på sphere-ytan.
function buildLandTexture(data: Globdata, statusById: Map<string, string>, litId: string | null): THREE.CanvasTexture {
  const W = 2048;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  // Mörkt hav.
  ctx.fillStyle = OCEAN_COLOR;
  ctx.fillRect(0, 0, W, H);
  // Rita varje land. Vinländer i statusfärg, övriga i dämpat ljust.
  for (const country of data.world) {
    const lit = litId === country.id;
    const fill = lit
      ? LIT_COLOR
      : country.w
        ? (STATUS_FILL[statusById.get(country.id) || country.st || 'ny'] || STATUS_FILL.ny)
        : LAND_NO_WINE;
    ctx.fillStyle = fill;
    const rings = geomRings(country.g);
    for (const ring of rings) {
      ctx.beginPath();
      for (let i = 0; i < ring.length; i++) {
        const lon = ring[i][0];
        const lat = ring[i][1];
        const x = ((lon + 180) / 360) * W;
        const y = ((90 - lat) / 180) * H;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ORDER 411b Punkt 5 (Anders 2026-12-27) — distrikt-vy för ITA/ESP/PRT/USA.
interface CountryDistrictsProps {
  lang: 'sv' | 'en';
  countryId: string;
  countryNameSv: string;
  countryNameEn: string;
  onClose: () => void;
  onPickDistrict: (district: District) => void;
}

function CountryDistricts({ lang, countryId, countryNameSv, countryNameEn, onClose, onPickDistrict }: CountryDistrictsProps) {
  const regions = countryRegions(countryId);
  const geo = getCountryGeo(countryId);
  const name = lang === 'sv' ? countryNameSv : countryNameEn;
  return (
    <div className="nx-jordglob-country-districts" data-testid="jordglob-country-districts" data-country={countryId}>
      <header className="nx-jordglob-head">
        <div className="nx-practice-kick">
          {lang === 'sv' ? 'Stensöta · jordgloben · distrikt' : 'Stensöta · the globe · districts'}
        </div>
        <h1 className="nx-practice-title">{name}</h1>
        <p className="nx-practice-lead">
          {regions
            ? (lang === 'sv'
                ? `${regions.districts.length} huvuddistrikt. Källa: ${regions.source}. Klicka ett distrikt för att öppna frågorna.`
                : `${regions.districts.length} main districts. Source: ${regions.source}. Click a district to open its questions.`)
            : (lang === 'sv' ? 'Inga distrikt än.' : 'No districts yet.')}
        </p>
      </header>
      <div className="nx-jordglob-country-body" data-testid="jordglob-country-body">
        {/* ORDER 411c Punkt 2 — zoom-karta per land, klickbara distrikt. */}
        {geo && <CountryGeoMap geo={geo} lang={lang} onPickDistrict={(did) => {
          const r = regions?.districts.find((x) => x.id === did);
          if (r) onPickDistrict(r);
        }} />}
        {regions && (
          <ul className="nx-jordglob-district-list" data-testid="jordglob-district-list">
            {regions.districts.map((d) => (
              <li
                key={d.id}
                className="nx-jordglob-district-row"
                data-testid={`jordglob-district-${d.id}`}
                onClick={() => onPickDistrict(d)}
                style={{ cursor: 'pointer', padding: '8px 12px', background: '#fffaf0', borderRadius: 8, margin: '4px 0', color: '#2c1e15' }}
              >
                <strong>{lang === 'sv' ? d.nameSv : d.nameEn}</strong>
                {d.subs.length > 0 && (
                  <span className="nx-jordglob-subs" style={{ marginLeft: 8, fontSize: 12, opacity: 0.7 }}>
                    {' · '}
                    {d.subs.map((s) => lang === 'sv' ? s.nameSv : s.nameEn).join(', ')}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="nx-practice-foot">
        <button type="button" onClick={onClose} data-testid="jordglob-country-districts-close">
          {lang === 'sv' ? 'Tillbaka till jordgloben' : 'Back to the globe'}
        </button>
      </div>
    </div>
  );
}

// ORDER 411c Punkt 2 (Anders 2026-12-27) — SVG-karta per land. Ritar
// huvuddistriktens polygoner från EU PDO / UC Davis AVA. Klickbara.
import type { GeoCountry as _GeoCountry } from '../../../content/practice/jordglob/wineRegionGeoRegistry';
interface CountryGeoMapProps {
  geo: _GeoCountry;
  lang: 'sv' | 'en';
  onPickDistrict: (districtId: string) => void;
}

function CountryGeoMap({ geo, lang, onPickDistrict }: CountryGeoMapProps) {
  // Beräkna bounds över alla distrikt.
  let minLon = 180, maxLon = -180, minLat = 90, maxLat = -90;
  const walkRing = (ring: number[][]) => {
    for (const p of ring) {
      if (p[0] < minLon) minLon = p[0];
      if (p[0] > maxLon) maxLon = p[0];
      if (p[1] < minLat) minLat = p[1];
      if (p[1] > maxLat) maxLat = p[1];
    }
  };
  const walkGeom = (g: { type: string; coordinates: unknown }) => {
    if (g.type === 'Polygon') {
      for (const ring of g.coordinates as number[][][]) walkRing(ring);
    } else if (g.type === 'MultiPolygon') {
      for (const poly of g.coordinates as number[][][][]) for (const ring of poly) walkRing(ring);
    }
  };
  for (const d of Object.values(geo.districts)) {
    walkGeom(d.g as { type: string; coordinates: unknown });
  }
  const padLon = (maxLon - minLon) * 0.08;
  const padLat = (maxLat - minLat) * 0.08;
  minLon -= padLon; maxLon += padLon;
  minLat -= padLat; maxLat += padLat;

  const W = 420, H = 240;
  const lonSpan = maxLon - minLon, latSpan = maxLat - minLat;
  // Behåll aspekt: välj skala så båda axlar får plats.
  const sx = W / lonSpan, sy = H / latSpan;
  const s = Math.min(sx, sy);
  const offX = (W - lonSpan * s) / 2;
  const offY = (H - latSpan * s) / 2;
  const proj = (lon: number, lat: number): [number, number] => [
    offX + (lon - minLon) * s,
    offY + (maxLat - lat) * s
  ];
  const toPath = (g: { type: string; coordinates: unknown }): string => {
    const parts: string[] = [];
    const ringToPath = (ring: number[][]) => {
      if (ring.length < 2) return;
      const pts = ring.map((p) => proj(p[0], p[1]));
      parts.push('M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z');
    };
    if (g.type === 'Polygon') for (const ring of g.coordinates as number[][][]) ringToPath(ring);
    else if (g.type === 'MultiPolygon') for (const poly of g.coordinates as number[][][][]) for (const ring of poly) ringToPath(ring);
    return parts.join(' ');
  };
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="auto"
      style={{ background: '#1f3a4a', borderRadius: 12, maxWidth: 600, marginBottom: 12 }}
      data-testid="jordglob-country-map"
    >
      {Object.entries(geo.districts).map(([id, d]) => {
        const d2 = d as { nameSv: string; nameEn: string; g: { type: string; coordinates: unknown } };
        return (
          <path
            key={id}
            d={toPath(d2.g)}
            fill="#d4a278"
            stroke="#f4d58a"
            strokeWidth={0.8}
            style={{ cursor: 'pointer' }}
            data-testid={`jordglob-map-district-${id}`}
            onClick={() => onPickDistrict(id)}
          >
            <title>{lang === 'sv' ? d2.nameSv : d2.nameEn}</title>
          </path>
        );
      })}
    </svg>
  );
}
