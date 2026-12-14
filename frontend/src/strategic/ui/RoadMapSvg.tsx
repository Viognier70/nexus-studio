// ORDER 386 (Anders 2026-12-14, D15 §C2) — Kartan i tecknad form.
//
// Designs kontrollbild: en tecknad översiktskarta med sjö vid Måltidens hus,
// Kunskapsvägen som guldkurva över kullen (med moln och träd), Genvägen som
// prickad linje längs sjön, foodtrucken (bil) mellan vägarna, vinbaren som
// hus bakom träden, berg i bakgrunden med stjärnan som glimtar bakom, en
// kompassros nere till höger och tre moln upptill. Pappersfärg på bakgrunden
// med en kant som ram.
//
// Jag ritar den som inline SVG så den är skalbar till olika viewports utan
// bitmapp-raster. Positioner i vieBox-koordinater (0-1200 × 0-700).

import { strings } from '../../content/strings';
import { ladderStep } from '../../sim/ladderStep';
import { upgradeDepositSek } from '../../sim/economy';
import { numberLocale } from '../../content/language';
import { useSimSelector } from '../simulation/SimulationProvider';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function RoadMapSvg({ open, onClose }: Props) {
  const current = useSimSelector((s) => s.economy.businessClass);
  const medals = useSimSelector((s) => s.medals);
  const currentStep = useSimSelector((s) => ladderStep(s));
  if (!open) return null;

  // Namnen: d15.map har hus/star/know/shortcut/youHere; d14a.map har title/truck/vinbar/close/nextStep/yours.
  const m = {
    ...(strings.d14a.map as Record<string, unknown>),
    ...(strings.d15.map as Record<string, unknown>)
  } as unknown as {
    title: string; hus: string; truck: string; vinbar: string; star: string;
    know: string; knowLine: string; shortcut: string; shortcutLine: string;
    youHere: string; nextStep: string; close: string; yours: string;
  };
  const kr = (n: number) => `${Math.round(n).toLocaleString(numberLocale())} kr`;

  // Vinbaren är "nästa" när spelaren är på foodtruck.
  const vinbarDeposit = upgradeDepositSek('vinbar', medals);
  const onFoodtruck = current === 'foodtruck' || currentStep === 'foodtruck';

  return (
    <div className="nx nx-mapsvg-backdrop" role="dialog" aria-modal="true" aria-label={m.title} data-testid="road-map-svg">
      <div className="nx nx-mapsvg-panel">
        <header className="nx-mapsvg-head">
          <h2 className="nx-heading">{m.title}</h2>
          <button type="button" className="nx-btn" data-testid="map-svg-close" onClick={onClose}>{m.close}</button>
        </header>

        <div className="nx-mapsvg-frame">
          <svg viewBox="0 0 1200 700" xmlns="http://www.w3.org/2000/svg" aria-label={m.title} role="img" data-testid="map-svg-img">
            {/* Pappersbakgrund + ram */}
            <defs>
              <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f3e2bc" />
                <stop offset="1" stopColor="#e8d5a8" />
              </linearGradient>
              <radialGradient id="starGlow" cx="0.5" cy="0.5" r="0.6">
                <stop offset="0" stopColor="#fff4b0" stopOpacity="0.9" />
                <stop offset="0.5" stopColor="#f0d060" stopOpacity="0.3" />
                <stop offset="1" stopColor="#f0d060" stopOpacity="0" />
              </radialGradient>
              <pattern id="dots" x="0" y="0" width="12" height="12" patternUnits="userSpaceOnUse">
                <circle cx="6" cy="6" r="1.5" fill="#7a5a2a" />
              </pattern>
            </defs>

            {/* Bakgrund */}
            <rect x="0" y="0" width="1200" height="700" fill="url(#paper)" />
            <rect x="12" y="12" width="1176" height="676" fill="none" stroke="#5a4a2a" strokeWidth="3" rx="4" />
            <rect x="24" y="24" width="1152" height="652" fill="none" stroke="#5a4a2a" strokeWidth="1" opacity="0.35" rx="2" />

            {/* Titel-brickan övre vänstra hörnet */}
            <g>
              <rect x="50" y="40" width="240" height="40" fill="#fdf7e9" stroke="#5a4a2a" strokeWidth="2" rx="2" />
              <text x="170" y="66" textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="20" fill="#2a1c13">{m.title}</text>
            </g>

            {/* Moln */}
            <g fill="#ffffff" stroke="#c9a24a" strokeWidth="1.5" opacity="0.7">
              <ellipse cx="300" cy="120" rx="36" ry="14" />
              <ellipse cx="800" cy="100" rx="28" ry="12" />
              <ellipse cx="1050" cy="80" rx="32" ry="13" />
            </g>

            {/* Berg (bakom vinbaren mot stjärnan) */}
            <g fill="#b8a785" stroke="#5a4a2a" strokeWidth="2">
              <polygon points="900,260 980,120 1060,260" />
              <polygon points="1000,260 1080,150 1140,260" />
              <polygon points="950,260 1030,170 1100,260" />
            </g>
            <g fill="#ffffff" stroke="none">
              <polygon points="970,160 980,120 992,160" />
              <polygon points="1070,180 1080,150 1090,180" />
            </g>

            {/* Stjärnan bakom bergen */}
            <circle cx="1120" cy="100" r="80" fill="url(#starGlow)" />
            <g transform="translate(1120 100)">
              <polygon points="0,-35 10,-10 36,-10 15,8 23,34 0,20 -23,34 -15,8 -36,-10 -10,-10" fill="#e8b93a" stroke="#5a4a2a" strokeWidth="1.5" />
            </g>
            <text x="1120" y="200" textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="14" fill="#5a4a2a">{m.star}</text>

            {/* Sjön */}
            <g>
              <ellipse cx="200" cy="450" rx="180" ry="90" fill="#9cc0d8" stroke="#5a4a2a" strokeWidth="2" />
              <ellipse cx="200" cy="450" rx="170" ry="80" fill="none" stroke="#7aa2bb" strokeWidth="1" opacity="0.5" />
              {/* Måltidens hus vid sjöns västra kant */}
              <g transform="translate(90 435)">
                <rect x="0" y="0" width="40" height="30" fill="#c9a24a" stroke="#5a4a2a" strokeWidth="2" />
                <polygon points="-5,0 20,-20 45,0" fill="#8a3a1a" stroke="#5a4a2a" strokeWidth="2" />
                <rect x="14" y="10" width="12" height="20" fill="#5a4a2a" />
                <text x="20" y="55" textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="14" fill="#2a1c13">{m.hus}</text>
                {/* "Du är här"-tag om spelaren inte har verksamhet än */}
                {!current && (
                  <g transform="translate(-20 70)">
                    <rect x="0" y="0" width="80" height="18" fill="#e8b93a" stroke="#5a4a2a" strokeWidth="1.5" rx="2" />
                    <text x="40" y="13" textAnchor="middle" fontFamily="sans-serif" fontWeight="bold" fontSize="10" fill="#2a1c13">{m.youHere}</text>
                  </g>
                )}
              </g>
            </g>

            {/* Träd-kluster */}
            <g>
              <TreeCluster cx={430} cy={200} />
              <TreeCluster cx={500} cy={170} />
              <TreeCluster cx={570} cy={185} />
              <TreeCluster cx={700} cy={320} small />
              <TreeCluster cx={850} cy={370} small />
            </g>

            {/* Kunskapsvägen — guld båge från Måltidens hus över kullen till foodtrucken */}
            <path d="M 130 450 Q 300 100 650 500" fill="none" stroke="#e8b93a" strokeWidth="10" strokeLinecap="round" />
            <path d="M 130 450 Q 300 100 650 500" fill="none" stroke="#5a4a2a" strokeWidth="2" strokeLinecap="round" strokeDasharray="0" opacity="0.4" />
            <g transform="translate(410 160)">
              <text textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="18" fill="#5a4a2a">{m.know}</text>
              <text y="22" textAnchor="middle" fontFamily="sans-serif" fontSize="12" fill="#2a1c13">{m.knowLine}</text>
            </g>

            {/* Genvägen — streckad linje längs sjön */}
            <path d="M 180 540 Q 380 560 620 520" fill="none" stroke="#5a4a2a" strokeWidth="4" strokeDasharray="10 10" strokeLinecap="round" />
            <g transform="translate(360 600)">
              <text textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="18" fill="#5a4a2a">{m.shortcut}</text>
              <text y="22" textAnchor="middle" fontFamily="sans-serif" fontSize="12" fill="#2a1c13">{m.shortcutLine}</text>
            </g>

            {/* Foodtrucken — en liten vagn */}
            <g transform="translate(620 490)">
              <rect x="0" y="-25" width="60" height="30" fill="#e8b93a" stroke="#5a4a2a" strokeWidth="2" rx="3" />
              <rect x="5" y="-20" width="12" height="12" fill="#f3e2bc" />
              <rect x="22" y="-20" width="12" height="12" fill="#f3e2bc" />
              <circle cx="15" cy="10" r="7" fill="#2a1c13" stroke="#5a4a2a" strokeWidth="1.5" />
              <circle cx="45" cy="10" r="7" fill="#2a1c13" stroke="#5a4a2a" strokeWidth="1.5" />
              <text x="30" y="35" textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="16" fill="#2a1c13">{m.truck}</text>
              {onFoodtruck && (
                <g transform="translate(-10 50)">
                  <rect x="0" y="0" width="80" height="18" fill="#e8b93a" stroke="#5a4a2a" strokeWidth="1.5" rx="2" />
                  <text x="40" y="13" textAnchor="middle" fontFamily="sans-serif" fontWeight="bold" fontSize="10" fill="#2a1c13">{m.yours ?? 'Din verksamhet'}</text>
                </g>
              )}
            </g>

            {/* Vinbaren — hus bakom några träd, mörk silhuett som "nästa steg" */}
            <path d="M 650 500 Q 750 480 860 440" fill="none" stroke="#8a6a3a" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
            <g transform="translate(870 410)">
              <rect x="0" y="0" width="56" height="42" fill="#7a5a3a" stroke="#5a4a2a" strokeWidth="2" />
              <polygon points="-6,0 28,-24 62,0" fill="#5a3a1a" stroke="#5a4a2a" strokeWidth="2" />
              <rect x="22" y="18" width="12" height="24" fill="#2a1c13" />
              <text x="28" y="62" textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="16" fill="#2a1c13">{m.vinbar}</text>
              {onFoodtruck && vinbarDeposit > 0 && (
                <>
                  <g transform="translate(-20 78)">
                    <rect x="0" y="0" width="96" height="18" fill="#2a1c13" stroke="#5a4a2a" strokeWidth="1.5" rx="2" />
                    <text x="48" y="13" textAnchor="middle" fontFamily="sans-serif" fontWeight="bold" fontSize="10" fill="#e8b93a">{m.nextStep}</text>
                  </g>
                  <text x="28" y="118" textAnchor="middle" fontFamily="sans-serif" fontSize="11" fill="#2a1c13">{`Kräver ${kr(vinbarDeposit)}`}</text>
                </>
              )}
            </g>

            {/* De tre okända stegen bortom vinbaren — frågetecken i dimma */}
            <g fill="#8a7a5a" opacity="0.65">
              <text x="990" y="440" textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="48">?</text>
              <text x="1080" y="490" textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="42">?</text>
              <text x="1130" y="360" textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="36">?</text>
            </g>

            {/* Kompassros nere till höger */}
            <g transform="translate(1100 620)" fontFamily="serif" fontSize="12" fill="#5a4a2a">
              <circle cx="0" cy="0" r="26" fill="#fdf7e9" stroke="#5a4a2a" strokeWidth="2" />
              <polygon points="0,-24 6,0 0,24 -6,0" fill="#5a4a2a" />
              <polygon points="-24,0 0,6 24,0 0,-6" fill="#5a4a2a" opacity="0.4" />
              <text x="0" y="-32" textAnchor="middle" fontWeight="bold">N</text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

function TreeCluster({ cx, cy, small }: { cx: number; cy: number; small?: boolean }) {
  const scale = small ? 0.75 : 1;
  const r = 18 * scale;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle cx={-r * 0.7} cy={0} r={r} fill="#6a8a4a" stroke="#4a6a2a" strokeWidth="2" />
      <circle cx={0} cy={-r * 0.3} r={r * 1.1} fill="#7aa058" stroke="#4a6a2a" strokeWidth="2" />
      <circle cx={r * 0.7} cy={0} r={r} fill="#6a8a4a" stroke="#4a6a2a" strokeWidth="2" />
      <circle cx={0} cy={r * 0.4} r={r * 0.9} fill="#5a7a3a" stroke="#4a6a2a" strokeWidth="2" />
    </g>
  );
}
