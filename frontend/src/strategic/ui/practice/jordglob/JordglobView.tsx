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
import './jordglob.css';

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
  { id: 'USA' }
];

/** ORDER 410 Del 6.1 (Anders 2026-12-26) — snurr-läget: spelaren trycker
 * "Tryck för att snurra", globen snurrar, saktar in, landar på ett land och
 * zoomar in. Länderna som kan landas på är de som har distrikt-data; tills
 * fler länder läggs till landar snurret alltid på Frankrike. */
const SPIN_DURATION_MS = 3200; // snurr + inbromsning (D21 del 3 v3 G02a-d, 3,2 s)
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
  // ORDER 410 Del 6.1 (Anders 2026-12-26) — snurr-läget.
  const [spinning, setSpinning] = useState(false);
  // ORDER 411b Punkt 2 (Anders 2026-12-27) — snurret stannar här; G02d visar
  // landet tänt och en "Zooma in"-knapp. OBS: måste stå FÖRE if (!data) för
  // React rules of hooks (alla hooks anropas i samma ordning varje render).
  const [landedTarget, setLandedTarget] = useState<string | null>(null);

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
    } else if (d && ['ITA', 'ESP', 'PRT', 'USA'].includes(countryId)) {
      const regionIdMap: Record<string, string> = { ITA: 'it', ESP: 'es', PRT: 'pt', USA: 'us' };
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

  // ORDER 411 Del C + ORDER 411b Punkt 2 (Anders 2026-12-27) — snurret
  // enligt D21 del 3 v3:
  //   G02a full fart → G02b saktar in → G02c nästan stilla → G02d stannat.
  // Animationskurvan är easeOutCubic över SPIN_DURATION_MS (3,2 s per
  // prototypen globen.js spin), två varv + vägen till landet. Efter
  // snurret är spelaren i G02d — globen står still, landet är tänt men
  // namnet visas inte. Spelaren klickar "Zooma in" för att gå till G03a.
  // Det här skiljer G02d tydligt från G03a i skärmbilderna och ger spelaren
  // en kort stund att se vilket land som landades. (landedTarget-hook är
  // flyttad upp till före if (!data)-returen.)
  function handleSpin() {
    if (spinning) return;
    setSpinning(true);
    setLandedTarget(null);
    const target = SPIN_LANDABLE[Math.floor(Math.random() * SPIN_LANDABLE.length)];
    window.setTimeout(() => {
      // Snurret klart: G02d "stannat" — landet tänds, ingen zoom än.
      setSpinning(false);
      setLitId(target);
      setLandedTarget(target);
    }, SPIN_DURATION_MS);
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
        <div className="nx-jordglob-stage">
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
                onPick={handleCountryPick}
                lang={lang}
                spinning={spinning}
              />
            </Suspense>
            <OrbitControls
              enablePan={false}
              enableZoom
              zoomSpeed={0.6}
              minDistance={2.2}
              maxDistance={6}
              rotateSpeed={0.5}
              autoRotate={false}
              enabled={!spinning}
            />
          </Canvas>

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
  const parts: Array<{ target: 'globe' | ZoomLevel; label: string; current: boolean }> = [
    { target: 'globe', label: lang === 'sv' ? 'Jordgloben' : 'Globe', current: false },
    { target: 'land', label: lang === 'sv' ? 'Frankrike' : 'France', current: zoom.level === 'land' },
    { target: 'dist', label: lang === 'sv' ? 'Bourgogne' : 'Burgundy', current: zoom.level === 'dist' },
    { target: 'sub', label: 'Côte de Nuits', current: zoom.level === 'sub' },
    { target: 'vil', label: 'Gevrey-Chambertin', current: zoom.level === 'vil' }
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

function levelCap(playerLevel: 'brons' | 'silver' | 'guld'): ZoomLevel {
  if (playerLevel === 'brons') return 'dist';
  if (playerLevel === 'silver') return 'sub';
  return 'vil';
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
  if (zoom.level === 'land') return lang === 'sv' ? 'Frankrike' : 'France';
  if (zoom.level === 'dist') return lang === 'sv' ? 'Frankrike · Bourgogne' : 'France · Burgundy';
  if (zoom.level === 'sub') return 'Bourgogne · Côte de Nuits';
  return 'Côte de Nuits · Gevrey-Chambertin';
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
  onPick: (countryId: string, countryName: string) => void;
  lang: 'sv' | 'en';
  spinning: boolean;
}

function GlobeMesh({ data, statusById, litId, onPick, lang, spinning }: GlobeMeshProps) {
  const R = 1;
  const linesGeom = useMemo(() => buildLineSegments(data, statusById, litId, R + 0.002), [data, statusById, litId]);
  const litLinesGeom = useMemo(() => buildLitLines(data, litId, R + 0.004), [data, litId]);
  // ORDER 411c Punkt 1 (Anders 2026-12-27) — ljus landyta mot mörkt hav:
  // equirectangular canvas-texture där hav är mörkt, vinländer är i statusfärg
  // och icke-vinland är dämpat ljust. Appliceras på sphere som albedo.
  const landTexture = useMemo(() => buildLandTexture(data, statusById, litId), [data, statusById, litId]);
  // ORDER 411 Del C — snurr-animationen enligt D21 del 3 v3 (globen.js spin):
  // easeOutCubic över 3.2 s, två varv runt Y-axeln. Globen roterar; när
  // spinning blir false av föräldern (JordglobView.handleSpin timer) landar
  // den. Hela gruppen roteras så att alla länder följer med.
  const groupRef = useRef<THREE.Group>(null);
  const startTimeRef = useRef<number | null>(null);
  const SPIN_DURATION_S = 3.2;
  const SPIN_TOTAL_RAD = Math.PI * 4; // två fulla varv
  useFrame((_state, dt) => {
    if (!groupRef.current) return;
    if (spinning) {
      if (startTimeRef.current === null) startTimeRef.current = 0;
      startTimeRef.current = Math.min(SPIN_DURATION_S, startTimeRef.current + dt);
      const p = startTimeRef.current / SPIN_DURATION_S;
      const eased = 1 - Math.pow(1 - p, 3);
      // Rotation kring Y-axeln: easeOutCubic över totalen.
      groupRef.current.rotation.y = eased * SPIN_TOTAL_RAD;
    } else if (startTimeRef.current !== null) {
      // Snurret klart: nollställ så nästa snurr börjar från samma vilat läge.
      startTimeRef.current = null;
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
