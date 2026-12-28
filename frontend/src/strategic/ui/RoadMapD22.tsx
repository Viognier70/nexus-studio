// ORDER 412 Del 8 (Anders 2026-12-27, D22) — Kartan "Vägen mot stjärnan", version 2.
// Ersätter RoadMapSvg (D15 C2). Panelen täcker hela ytan utom menyraden; ingenting
// från dagens skärm syns bakom den, och knappen "Till dagens val" döljs medan
// kartan är öppen (sker i StrategicApp.tsx).
//
// Kraven (medaljer + belopp) hämtas ur sim/balance.ts LADDER.requirements. Vinbaren
// visar kontantkravet (cashSek = 30 000), inte stegets totala pris (stepPriceSek =
// insats + köpelån = 84 180). Restaurangen och stjärnkrogen saknar fortfarande
// LADDER.requirements, så där faller vi tillbaka på Designs exempelbelopp
// (FLAGGADE — uppdateras när orderstegen för dem landar).

import { strings } from '../../content/strings';
import { getLanguage, numberLocale } from '../../content/language';
import { LADDER } from '../../sim/balance';
import { d22MapSvg, type D22State, type D22Texts, type D22StepText } from './d22MapSvg';
import { useSimSelector } from '../simulation/SimulationProvider';
import { ladderStep } from '../../sim/ladderStep';

interface Props {
  open: boolean;
  onClose: () => void;
}

const MEDAL_LEVEL: Record<string, { sv: string; en: string }> = {
  brons: { sv: 'brons', en: 'bronze' },
  silver: { sv: 'silver', en: 'silver' },
  guld: { sv: 'guld', en: 'gold' },
  platina: { sv: 'platina', en: 'platinum' }
};
const PAVILION: Record<string, { sv: string; en: string }> = {
  stensota: { sv: 'Stensöta', en: 'Stensöta' },
  metodkoket: { sv: 'Metodköket', en: 'Metodköket' },
  maltidbiblioteket: { sv: 'Måltidsbiblioteket', en: 'Måltidsbiblioteket' },
  kalastorget: { sv: 'Kalastorget', en: 'Kalastorget' },
  gastronomiskateatern: { sv: 'Gastronomiska Teatern', en: 'Gastronomiska Teatern' }
};

function medalText(reqs: readonly { pavilion: string; level: string }[], lang: 'sv' | 'en'): string {
  if (!reqs.length) return '';
  // Kort form när det är flera medaljer i olika paviljonger: "silver Metodköket, brons Stensöta"
  // ryms på kartans kort, till skillnad från "silvermedalj i Metodköket och bronsmedalj i Stensöta".
  // Enskild medalj behåller den fullare formen Design skrev i D22: "bronsmedalj i Stensöta".
  if (reqs.length === 1) {
    const r = reqs[0];
    const level = MEDAL_LEVEL[r.level]?.[lang] ?? r.level;
    const pav = PAVILION[r.pavilion]?.[lang] ?? r.pavilion;
    return lang === 'sv' ? `${level}medalj i ${pav}` : `a ${level} medal in ${pav}`;
  }
  const parts = reqs.map((r) => {
    const level = MEDAL_LEVEL[r.level]?.[lang] ?? r.level;
    const pav = PAVILION[r.pavilion]?.[lang] ?? r.pavilion;
    return lang === 'sv' ? `${level} ${pav}` : `${level} ${pav}`;
  });
  return parts.join(', ');
}

// Designs exempel för steg som ännu saknar LADDER.requirements. FLAGGAT.
const DESIGN_FALLBACK: Record<'restaurang' | 'stjarnkrog', { amountSek: number; medals: { sv: string; en: string } }> = {
  restaurang: { amountSek: 120000, medals: { sv: '4 silvermedaljer', en: '4 silver medals' } },
  stjarnkrog: { amountSek: 250000, medals: { sv: 'guldmedalj', en: 'a gold medal' } }
};

// Dev-övertag för kartans läge via URL-hash `#playtest=1&d22state=<läge>`;
// används av skärmbildsskriptet (scripts/order412-del-8-d22-shots.mjs).
function readD22StateOverride(): D22State | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  if (!/\bplaytest=1\b/.test(hash)) return null;
  const m = hash.match(/\bd22state=([a-z]+)/i);
  const v = m?.[1]?.toLowerCase();
  if (v === 'fore' || v === 'foodtruck' || v === 'vinbar' || v === 'bistro') return v;
  return null;
}

export function RoadMapD22({ open, onClose }: Props) {
  const lang = (getLanguage() === 'sv' ? 'sv' : 'en') as 'sv' | 'en';
  const currentStep = useSimSelector((s) => ladderStep(s));
  const T = strings.d22;

  if (!open) return null;

  const kr = (n: number) => Math.round(n).toLocaleString(numberLocale()) + ' kr';
  const sek = (n: number) => lang === 'sv' ? kr(n) : `SEK ${Math.round(n).toLocaleString(numberLocale())}`;

  // Läget: fore → foodtruck → vinbar → bistro. Spelets steg utöver bistron hamnar i bistro-läget.
  const stateMap: Record<string, D22State> = { foodtruck: 'foodtruck', vinbar: 'vinbar', bistro: 'bistro' };
  const stateFromGame: D22State = currentStep ? (stateMap[currentStep] ?? 'bistro') : 'fore';
  // Dev-override för skärmbilder: `#playtest=1&d22state=<fore|foodtruck|vinbar|bistro>`.
  // Aktiv endast när playtest-flaggan står; ignoreras i produktion utan den.
  const devOverride = readD22StateOverride();
  const state: D22State = devOverride ?? stateFromGame;

  const reqFor = (id: 'vinbar' | 'bistro' | 'restaurang' | 'stjarnkrog'): string => {
    const r = LADDER.requirements[id];
    if (r) {
      const medals = medalText(r.medalsRequired, lang);
      return T.req.withMedalsAndAmount(medals, sek(r.cashSek));
    }
    const fb = DESIGN_FALLBACK[id as 'restaurang' | 'stjarnkrog'];
    if (!fb) return '';
    return T.req.withMedalsAndAmount(fb.medals[lang], sek(fb.amountSek));
  };

  const step = (name: string, requirement: string): D22StepText => ({ name, requirement });
  const texts: D22Texts = {
    knowledge: T.knowledge,
    knowledgeLine: T.knowledgeLine,
    shortcut: T.shortcut,
    shortcutLine: T.shortcutLine,
    house: T.house,
    here: T.here,
    yours: T.yours,
    next: T.next,
    steps: {
      foodtruck: step(T.steps.foodtruck, T.req.foodtruck),
      vinbar: step(T.steps.vinbar, reqFor('vinbar')),
      bistro: step(T.steps.bistro, reqFor('bistro')),
      restaurang: step(T.steps.restaurang, reqFor('restaurang')),
      stjarnkrog: step(T.steps.stjarnkrog, reqFor('stjarnkrog'))
    }
  };

  const svg = d22MapSvg(state, texts);

  return (
    <div className="nx nx-d22-backdrop" role="dialog" aria-modal="true" aria-label={T.title} data-testid="road-map-d22">
      <div className="nx-d22-panel">
        <div className="nx-d22-head">
          <h1 className="nx-d22-title">{T.title}</h1>
          <button type="button" className="nx-d22-close" data-testid="road-map-d22-close" onClick={onClose}>
            <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2 L12 12 M12 2 L2 12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/></svg>
            <span>{T.close}</span>
          </button>
        </div>
        <div className="nx-d22-map" dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
    </div>
  );
}
