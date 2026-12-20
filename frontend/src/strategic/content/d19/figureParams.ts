// ORDER 404 Del 2 (Anders 2026-12-20, D19) — människornas parametrar.
//
// Baserat på `d19/figurer.js`-ritmotorn i leveransen:
// `documentation/leveranser/nexus-leverans-2026-12-20-d19-byn-som-lever/prototyp/d19/figurer.js`.
//
// Varje figur är en uppsättning värden: hudton, hår, längd, plagg, färger,
// väska och huvudbonad. Samma värden går att använda till D19:s SVG-motor för
// 2D-rendering och som input till det låga 3D-meshet (300–600 trianglar per
// figur, D19 öppna fråga 5, godkänt 2026-12-20).
//
// Fem gästtyper × fyra varianter = 20 fasta figurer. Två barn, fem vinter-
// varianter. Beslutet att göra turister egen radarfärg och att markera bybor
// som gråa med kasse syns här: `radarColor` finns för alla fem typer.

export type GuestTypeId = 'student' | 'medel' | 'hog' | 'turist' | 'bybo';
export type HairStyle = 'short' | 'long' | 'bob' | 'bun' | 'pony' | 'curly' | 'buzz' | 'bald';
export type TopKind =
  | 'tee' | 'hoodie' | 'sweater' | 'jacket' | 'cardigan' | 'coat'
  | 'blazer' | 'puffer' | 'shirt' | 'dress';
export type BotKind = 'jeans' | 'trousers' | 'shorts' | 'skirt';
export type BagKind = 'backpack' | 'cross' | 'handbag' | 'tote' | null;
export type HatKind = 'cap' | 'sunhat' | 'beanie' | null;
export type Season = 'summer' | 'winter';

export interface D19FigureParams {
  type: GuestTypeId;
  kid?: boolean;
  skin: string;      // hudtonens hex
  hair: HairStyle;
  hairCol: string;
  h: number;         // höjdskala (0.52–1.05); vuxen 1.0 ≈ 1,72 m
  w?: number;        // breddskala, default 1
  top: TopKind;
  topCol: string;
  innerCol?: string; // för jacket/cardigan/blazer/coat
  bot: BotKind;
  botCol: string;
  shoe: string;
  bag: BagKind;
  bagCol?: string;   // radarns detalj för student/medel; väskans färg för andra
  hat?: HatKind;
  hatCol?: string;
  hatBand?: string;
  pomCol?: string;
  scarf?: string;    // radarns detalj för höginkomst
  beard?: boolean;
  glasses?: boolean;
  check?: boolean;   // rutig skjorta
  camera?: boolean;
  map?: boolean;
  belt?: boolean;
  pocket?: string;   // näsduk i samma färg som sjalen (höginkomst variant 4)
  season: Season;
}

// Radarns färger per gästtyp. Anders beslut 2026-12-20 (ORDER 404):
// - Turister får egen radarfärg; detaljen är kepsen eller solhatten.
// - Bybor blir grå prickar; detaljen är tygkassen.
export const RADAR_COLOR: Record<GuestTypeId, string> = {
  student: '#1f5aa8',  // mörkblå (D19 ryggsäck)
  medel: '#8a4f0a',    // mörk ockra (D19 axelremsväska)
  hog: '#5b2a7a',      // mörk lila (D19 sjal)
  turist: '#1f7a63',   // djup teal (D19 beslut 2026-12-20: kepsen/solhatten)
  bybo: '#6b6560'      // mellangrå (D19 beslut 2026-12-20: kassen)
};

// Paletter ur figurer.js (SK = hudtoner, HC = hårfärg).
const SK = ['#f1c7a5', '#e3b08a', '#c98a5e', '#a96f49', '#7a4a2e', '#5a3420'] as const;
const HC = {
  black: '#1f1814',
  brown: '#4a2f1d',
  light: '#8b5a2b',
  blond: '#d9b46a',
  red: '#b5532e',
  grey: '#a9a49c',
  white: '#e9e4dc'
} as const;

// 4 varianter per typ, ordagrant från figurer.js `people` (summer-default).
export const SUMMER: Record<GuestTypeId, readonly D19FigureParams[]> = {
  student: [
    { type: 'student', skin: SK[1], hair: 'short', hairCol: HC.brown, h: 0.98, top: 'hoodie', topCol: '#d9a441', bot: 'jeans', botCol: '#3d5a80', shoe: '#f1ece2', bag: 'backpack', bagCol: RADAR_COLOR.student, season: 'summer' },
    { type: 'student', skin: SK[4], hair: 'curly', hairCol: HC.black, h: 0.95, top: 'tee', topCol: '#e9e2d4', bot: 'trousers', botCol: '#2b2f3a', shoe: '#c94f3d', bag: 'backpack', bagCol: RADAR_COLOR.student, season: 'summer' },
    { type: 'student', skin: SK[0], hair: 'pony', hairCol: HC.red, h: 0.93, top: 'sweater', topCol: '#7aa6c2', bot: 'skirt', botCol: '#3a3533', shoe: '#2b2622', bag: 'backpack', bagCol: RADAR_COLOR.student, glasses: true, season: 'summer' },
    { type: 'student', skin: SK[3], hair: 'bun', hairCol: HC.black, h: 0.96, top: 'tee', topCol: '#c94f3d', bot: 'jeans', botCol: '#5b7698', shoe: '#f1ece2', bag: 'backpack', bagCol: RADAR_COLOR.student, season: 'summer' }
  ],
  medel: [
    { type: 'medel', skin: SK[2], hair: 'short', hairCol: HC.light, h: 1.02, top: 'jacket', topCol: '#3f6e8c', innerCol: '#e9e2d4', bot: 'jeans', botCol: '#2f3e57', shoe: '#5a4636', bag: 'cross', bagCol: RADAR_COLOR.medel, beard: true, season: 'summer' },
    { type: 'medel', skin: SK[0], hair: 'bob', hairCol: HC.blond, h: 0.97, top: 'cardigan', topCol: '#c96b4a', innerCol: '#f1ece2', bot: 'trousers', botCol: '#4c4f57', shoe: '#2b2622', bag: 'cross', bagCol: RADAR_COLOR.medel, season: 'summer' },
    { type: 'medel', skin: SK[5], hair: 'buzz', hairCol: HC.black, h: 1.04, top: 'shirt', topCol: '#a84a3a', bot: 'trousers', botCol: '#b9a27a', shoe: '#2b2622', bag: 'cross', bagCol: RADAR_COLOR.medel, check: true, season: 'summer' },
    { type: 'medel', skin: SK[3], hair: 'long', hairCol: HC.brown, h: 0.96, top: 'cardigan', topCol: '#d9c49a', innerCol: '#6f8fa8', bot: 'jeans', botCol: '#3d5a80', shoe: '#7a4e2a', bag: 'cross', bagCol: RADAR_COLOR.medel, season: 'summer' }
  ],
  hog: [
    { type: 'hog', skin: SK[1], hair: 'short', hairCol: HC.grey, h: 1.03, top: 'blazer', topCol: '#22314f', innerCol: '#f4efe6', bot: 'trousers', botCol: '#22314f', shoe: '#3a2a1e', bag: null, scarf: RADAR_COLOR.hog, glasses: true, season: 'summer' },
    { type: 'hog', skin: SK[4], hair: 'bun', hairCol: HC.black, h: 0.99, top: 'coat', topCol: '#c19a6b', innerCol: '#2d2d33', bot: 'trousers', botCol: '#2d2d33', shoe: '#2d2d33', bag: 'handbag', bagCol: '#3a2a1e', scarf: RADAR_COLOR.hog, belt: true, season: 'summer' },
    { type: 'hog', skin: SK[0], hair: 'long', hairCol: HC.blond, h: 0.97, top: 'coat', topCol: '#e8dcc4', innerCol: '#3a3533', bot: 'trousers', botCol: '#3a3533', shoe: '#2b2622', bag: null, scarf: RADAR_COLOR.hog, season: 'summer' },
    { type: 'hog', skin: SK[3], hair: 'bald', hairCol: HC.black, h: 1.05, top: 'blazer', topCol: '#7a2e3a', innerCol: '#f4efe6', bot: 'trousers', botCol: '#2b2f3a', shoe: '#2b2622', bag: null, scarf: RADAR_COLOR.hog, pocket: RADAR_COLOR.hog, beard: true, season: 'summer' }
  ],
  turist: [
    { type: 'turist', skin: SK[0], hair: 'short', hairCol: HC.blond, h: 1.02, top: 'tee', topCol: '#4bb0c8', bot: 'shorts', botCol: '#b9a27a', shoe: '#f1ece2', bag: null, hat: 'cap', hatCol: RADAR_COLOR.turist, camera: true, season: 'summer' },
    { type: 'turist', skin: SK[2], hair: 'long', hairCol: HC.brown, h: 0.95, top: 'tee', topCol: '#f2c94c', bot: 'skirt', botCol: '#4f7aa1', shoe: '#c9a27a', bag: null, hat: 'sunhat', hatCol: RADAR_COLOR.turist, hatBand: '#c94f3d', map: true, season: 'summer' },
    { type: 'turist', skin: SK[4], hair: 'short', hairCol: HC.black, h: 1.0, top: 'shirt', topCol: '#f1ece2', bot: 'shorts', botCol: '#5f7d5a', shoe: '#2b2622', bag: 'tote', bagCol: '#e9dcc0', hat: 'cap', hatCol: RADAR_COLOR.turist, map: true, season: 'summer' },
    { type: 'turist', skin: SK[1], hair: 'bob', hairCol: HC.white, h: 0.94, top: 'jacket', topCol: '#e5603a', innerCol: '#f1ece2', bot: 'trousers', botCol: '#d8cfbd', shoe: '#f1ece2', bag: null, hat: 'sunhat', hatCol: RADAR_COLOR.turist, hatBand: '#2f4b6e', camera: true, glasses: true, season: 'summer' }
  ],
  bybo: [
    { type: 'bybo', skin: SK[1], hair: 'short', hairCol: HC.grey, h: 1.01, top: 'shirt', topCol: '#7da0c4', bot: 'trousers', botCol: '#5a5048', shoe: '#3a2a1e', bag: 'tote', bagCol: RADAR_COLOR.bybo, check: true, beard: true, season: 'summer' },
    { type: 'bybo', skin: SK[0], hair: 'short', hairCol: HC.white, h: 0.93, top: 'cardigan', topCol: '#9b6b8e', innerCol: '#f1ece2', bot: 'skirt', botCol: '#4c4f57', shoe: '#2b2622', bag: 'tote', bagCol: RADAR_COLOR.bybo, glasses: true, season: 'summer' },
    { type: 'bybo', skin: SK[2], hair: 'pony', hairCol: HC.light, h: 0.97, top: 'tee', topCol: '#e7d8b8', bot: 'jeans', botCol: '#3d5a80', shoe: '#7a4e2a', bag: 'tote', bagCol: RADAR_COLOR.bybo, season: 'summer' },
    { type: 'bybo', skin: SK[5], hair: 'short', hairCol: HC.black, h: 1.0, top: 'sweater', topCol: '#c94f3d', bot: 'trousers', botCol: '#2b2f3a', shoe: '#2b2622', bag: 'tote', bagCol: RADAR_COLOR.bybo, season: 'summer' }
  ]
};

// Barn (hör till en förälder; får ingen radarfärg).
export const KIDS: readonly D19FigureParams[] = [
  { type: 'medel', kid: true, skin: SK[2], hair: 'short', hairCol: HC.light, h: 0.6, top: 'tee', topCol: '#f2c94c', bot: 'shorts', botCol: '#3d5a80', shoe: '#c94f3d', bag: null, season: 'summer' },
  { type: 'medel', kid: true, skin: SK[2], hair: 'pony', hairCol: HC.brown, h: 0.52, top: 'dress', topCol: '#e5603a', bot: 'skirt', botCol: '#e5603a', shoe: '#2f4b6e', bag: null, season: 'summer' }
];

// Vinter — samma människor, andra kläder (puffer/coat + beanie + ev. scarf).
// Fem representativa varianter per LEVERANSNOT (student×2, bybo×2, medel×1).
export const WINTER: Record<string, D19FigureParams> = {
  student0: { ...SUMMER.student[0], season: 'winter', top: 'puffer', topCol: '#c94f3d', hat: 'beanie', hatCol: '#e9e2d4', pomCol: '#d9a441' },
  student1: { ...SUMMER.student[1], season: 'winter', top: 'coat', topCol: '#5b5f6b', innerCol: '#e9e2d4', hat: 'beanie', hatCol: '#d9a441', pomCol: '#c94f3d', scarf: '#e9e2d4' },
  bybo0: { ...SUMMER.bybo[0], season: 'winter', top: 'puffer', topCol: '#3b4a6b', hat: 'beanie', hatCol: '#a84a3a', pomCol: '#efe6d6' },
  bybo1: { ...SUMMER.bybo[1], season: 'winter', top: 'coat', topCol: '#8a3a3a', innerCol: '#efe6d6', hat: 'beanie', hatCol: '#5b7f9a', pomCol: '#efe6d6', scarf: '#e7d8b8' },
  medel0: { ...SUMMER.medel[0], season: 'winter', top: 'puffer', topCol: '#3f6e8c', hat: 'beanie', hatCol: '#d9a441', pomCol: '#efe6d6' }
};

// Hämta en specifik figur (typ + variant 0..3).
export function figureFor(type: GuestTypeId, variant: 0 | 1 | 2 | 3, season: Season = 'summer'): D19FigureParams {
  const summer = SUMMER[type][variant];
  if (season === 'summer') return summer;
  const winterKey = `${type}${variant}`;
  return WINTER[winterKey] ?? summer;
}

// Given en typ och en slumpkälla, välj variant 0..3.
export function randomFigure(type: GuestTypeId, rand: () => number, season: Season = 'summer'): D19FigureParams {
  const idx = Math.floor(rand() * 4) as 0 | 1 | 2 | 3;
  return figureFor(type, Math.max(0, Math.min(3, idx)) as 0 | 1 | 2 | 3, season);
}
