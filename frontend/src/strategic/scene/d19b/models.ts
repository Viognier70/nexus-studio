// ORDER 404 Del 3 (Anders 2026-12-21, D19b v3) — modell-definitioner ur
// `documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/prototyp/d19b/bygg.js`.
// Direktport till TypeScript så Three.js-översättaren (`translate.ts`) kan
// bygga en Group per modell och placera den på OSM-fotavtrycket.
//
// Koordinatsystem i bygg.js: `x` öster, `y` norr, `z` upp (meter). Fasaden
// mot gatan är alltid modellens södra sida (y=0). `unknown: true` ritas
// streckat — i vår översättare blir det en neutral lätt grå yta.

export interface PartBase {
  t: string;
  col?: string;
  unknown?: boolean;
}

export interface BoxPart extends PartBase {
  t: 'box';
  x: number; y: number; z?: number;
  w: number; d: number; h: number;
  top?: string;
  topUnknown?: boolean;
  noTop?: boolean;
  corner?: string;
  frame?: string;
  win?: { S?: WinSpec[]; N?: WinSpec[]; E?: WinSpec[]; W?: WinSpec[] };
}

export interface GablePart extends PartBase {
  t: 'gable';
  x: number; y: number; z: number;
  w: number; d: number; h: number;
  axis?: 'x' | 'y';
  wall?: string;
  frame?: string;
  gableWin?: boolean;
  o?: number;
}

export interface HipPart extends PartBase {
  t: 'hip';
  x: number; y: number; z: number;
  w: number; d: number; h: number;
  o?: number;
}

export interface PyrPart extends PartBase {
  t: 'pyr';
  x: number; y: number; z: number;
  w: number; d: number; h: number;
}

export interface SlabPart extends PartBase {
  t: 'slab';
  x: number; y: number;
  w: number; d: number;
  z0: number; z1: number;
  th?: number;
  under?: string;
  hideTop?: boolean;
}

export interface CylPart extends PartBase {
  t: 'cyl';
  x: number; y: number; z?: number;
  r: number; h: number;
  n?: number;
  top?: string;
  noTop?: boolean;
  frame?: string;
  rows?: Array<[number, number, number, string?]>;
  skip?: number[];
}

export interface ConePart extends PartBase {
  t: 'cone';
  x: number; y: number; z: number;
  r: number; h: number;
  n?: number;
}

export interface MansardPart extends PartBase {
  t: 'mansard';
  x: number; y: number; z: number;
  w: number; d: number;
  h1: number; h2: number;
  i?: number; o?: number;
  wall?: string;
}

export interface TilesPart extends PartBase {
  t: 'tiles';
  x: number; y: number;
  w: number; d: number;
  z0: number; z1: number;
  th?: number;
  nx?: number; ny?: number;
  cols: string[];
  glass?: string;
  topTiles?: boolean;
}

export interface BeamPart extends PartBase {
  t: 'beam';
  x0: number; y0: number; z0: number;
  x1: number; y1: number; z1: number;
  wd: number;
}

export interface TreePart extends PartBase {
  t: 'tree';
  x: number; y: number;
  r: number; h: number;
}

export interface LampPart extends PartBase {
  t: 'lamp';
  x: number; y: number;
}

export interface ParasolPart extends PartBase {
  t: 'parasol';
  x: number; y: number;
  r: number;
  table?: number;
}

export interface StonePart extends PartBase {
  t: 'stone';
  x: number; y: number;
  w: number; h: number;
}

export interface BallPart extends PartBase {
  t: 'ball';
  x: number; y: number; z: number;
  r: number;
  spike?: number;
}

export type Part =
  | BoxPart | GablePart | HipPart | PyrPart | SlabPart | CylPart
  | ConePart | MansardPart | TilesPart | BeamPart | TreePart
  | LampPart | ParasolPart | StonePart | BallPart;

// Fönsterspec: [u, v, w, h, kind]. u/v från väggens vänstra nedre hörn sett
// utifrån (meter). kind: 'round', 'arch', 'door', 'shop', 'panel', 'silver', undef.
export type WinSpec = [number, number, number, number, string?];

export interface Model {
  parts: Part[];
}

// ---------- Fönsterrader (hjälpare från bygg.js) ----------
const row = (n: number, start: number, step: number, v: number, b: number, h: number, kind?: string): WinSpec[] =>
  Array.from({ length: n }, (_, i): WinSpec => [start + i * step, v, b, h, kind]);

// ---------- Måltidens hus / Sevillapaviljongen ----------
const GLASS = ['#d8352a', '#2a4fb8', '#2f8f4e', '#f2c33a', '#f08a2a', '#f4efe6', '#1d1d22', '#6aa0d8', '#e45a8a'];
const WOOD = ['#b5532a', '#c4662c', '#a9472a', '#cf7a34'];

// En pelargrupp: fyra raka stammar av röd/orange trä står parallellt på
// betongfot, med sex gula strävor från stammens topp ut mot glastaket
// (D19b v5 — ORDER 405 Del 1, Anders beslut 2026-12-21). `cx/cy` är
// gruppens mitt. Stammen slutar 4.2 m under takets z1; från den punkten
// går sex strävor diagonalt upp till glastakets underkant.
const postCluster = (cx: number, cy: number, z0: number, z1: number): Part[] => {
  const zt = z1 - 4.2;
  const trunk: BoxPart[] = ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([sx, sy], k): BoxPart => ({
    t: 'box',
    x: cx + sx * 0.32 - 0.24,
    y: cy + sy * 0.32 - 0.24,
    z: z0 + 0.5,
    w: 0.48, d: 0.48,
    h: zt - z0 - 0.5,
    col: WOOD[k % WOOD.length],
    noTop: true
  }));
  const struts: BeamPart[] = ([[-4.2, -3.2], [4.2, -3.2], [-4.2, 3.2], [4.2, 3.2], [0, -4.6], [0, 4.6]] as const).map(([dx, dy]): BeamPart => ({
    t: 'beam',
    x0: cx, y0: cy, z0: zt,
    x1: cx + dx, y1: cy + dy, z1: z1 - 0.2,
    wd: 0.3,
    col: '#e2b83c'
  }));
  const fot: BoxPart = { t: 'box', x: cx - 0.8, y: cy - 0.8, z: z0, w: 1.6, d: 1.6, h: 0.5, col: '#8f8a83' };
  return [...trunk, ...struts, fot];
};

export const MALTID: Model = {
  parts: [
    { t: 'box', x: -6, y: 0, w: 38, d: 14, h: 7.4, col: '#ebe7df', top: '#d9d3c7', topUnknown: true,
      win: { S: [...row(9, 2, 3.9, 1.0, 2.4, 1.7), ...row(12, 1.6, 3.0, 4.4, 1.2, 1.5)], W: row(3, 2, 4, 4.4, 1.2, 1.5) } },
    { t: 'box', x: -2, y: 3, w: 13, d: 8, z: 7.4, h: 2.8, col: '#d8b45a', top: '#c9a650', win: { S: row(4, 1.2, 3, 0.8, 1.6, 1.2) } },
    // Flyglarna på var sin sida om tornet. v5 bygg.js lät dem vara ljusa
    // plåtväggar utan fönster, men Anders Del 6-rättelse 2026-12-22: dessa
    // flyglar är närmast kameran från Sevilla-gatuvinkeln och såg ut som
    // släta lådor — de ska ha sina fönsterrader och lysa på kvällen.
    // 3 våningar × 2 S-axlar + 4 W/E-axlar.
    { t: 'box', x: 32, y: 0, w: 9, d: 16, h: 10.5, col: '#dcdcd6', top: '#e0b63c',
      win: { S: [...row(2, 1.5, 4.0, 1.2, 1.4, 1.7), ...row(2, 1.5, 4.0, 4.5, 1.4, 1.6), ...row(2, 1.5, 4.0, 7.8, 1.4, 1.6)],
             W: [...row(4, 1.5, 3.4, 1.2, 1.2, 1.6), ...row(4, 1.5, 3.4, 4.5, 1.2, 1.5), ...row(4, 1.5, 3.4, 7.8, 1.2, 1.5)] } },
    { t: 'box', x: 59, y: 0, w: 9, d: 16, h: 10.5, col: '#dcdcd6', top: '#e0b63c',
      win: { S: [...row(2, 1.5, 4.0, 1.2, 1.4, 1.7), ...row(2, 1.5, 4.0, 4.5, 1.4, 1.6), ...row(2, 1.5, 4.0, 7.8, 1.4, 1.6)],
             E: [...row(4, 1.5, 3.4, 1.2, 1.2, 1.6), ...row(4, 1.5, 3.4, 4.5, 1.2, 1.5), ...row(4, 1.5, 3.4, 7.8, 1.2, 1.5)] } },
    // Runda mörka tornet. Som i D19b-ritningen: står helt under glastaket
    // (Anders beslut 2026-12-21 iter 4). Alla tre torndelarna + konen stannar
    // under z=18 (glastakets södra kant). Syns under takkanten från spelets
    // kamera — glastaket slutar vid y=-12 i söder, tornet står vid y=6 och
    // glasets takkant döljer det inte helt.
    { t: 'cyl', x: 50, y: 6, r: 8, h: 11.6, n: 18, col: '#2d2826', top: '#3a3532', frame: '#f1ece2',
      rows: [[0.2, 2.8, 0.7], [3.4, 2.0, 0.66, 'silver'], [5.6, 2.8, 0.62], [9.3, 1.3, 0.5]] },
    { t: 'cyl', x: 50, y: 6, r: 8.1, z: 11.6, h: 1.0, n: 18, col: '#d9d9d4', noTop: true },
    { t: 'cyl', x: 50, y: 6, r: 4.2, z: 11.6, h: 2.6, n: 16, col: '#eee7d6', top: '#e6dcc6' },
    { t: 'cone', x: 50, y: 6, z: 14.2, r: 3.2, h: 3.2, n: 16, col: '#d0a743' },
    // Glastaket (flackt sadeltak med färgade rutor) — ogenomskinligt.
    { t: 'slab', x: 30, y: -12, w: 40, d: 18, z0: 18.0, z1: 19.6, th: 0.5, col: '#b8b4aa', under: '#cf9b3d', hideTop: true },
    { t: 'slab', x: 30, y: 6,   w: 40, d: 18, z0: 19.6, z1: 18.0, th: 0.5, col: '#b8b4aa', under: '#cf9b3d', hideTop: true },
    { t: 'tiles', x: 30.5, y: -11.5, w: 39, d: 17.5, z0: 18.0, z1: 19.6, th: 0.5, nx: 16, ny: 7, cols: GLASS, topTiles: true, glass: '#c9cdd2' },
    { t: 'tiles', x: 30.5, y: 6,     w: 39, d: 17.5, z0: 19.6, z1: 18.0, th: 0.5, nx: 16, ny: 7, cols: GLASS, topTiles: true, glass: '#c9cdd2' },
    // Pelargrupper (D19b v5): raka stammar + gula strävor upp mot glastaket.
    // z1=17.6 slutar precis under glastakets södra kant (18 m).
    ...([[33, -9], [44, -9], [56, -9], [67, -9], [33, 21], [67, 21]] as const).flatMap(([x, y]) => postCluster(x, y, 0, 17.6))
  ]
};

// ---------- Gästgivaregården ----------
const RED = '#94392c', WHITE = '#f1ece2';

export const GAST: Model = {
  parts: [
    // Gavelhuset mot gatan: två våningar, runt fönster i gaveln
    { t: 'box', x: 0, y: 0, w: 10, d: 15, h: 6.6, col: RED, corner: WHITE,
      win: { S: [[1.4, 1.0, 1.4, 1.9], [7.2, 1.0, 1.4, 1.9], [1.4, 4.0, 1.4, 1.8], [7.2, 4.0, 1.4, 1.8], [4.3, 0, 1.5, 2.5, 'door']],
             W: [...row(4, 1.5, 3.4, 1.0, 1.3, 1.8), ...row(4, 1.5, 3.4, 4.0, 1.3, 1.7)] } },
    { t: 'gable', x: 0, y: 0, z: 6.6, w: 10, d: 15, h: 4.4, axis: 'y', col: '#8d8a85', wall: RED, frame: WHITE },
    { t: 'box', x: 4.5, y: -0.05, z: 8.0, w: 1.0, d: 0.05, h: 1.0, col: RED, noTop: true, win: { S: [[0, 0, 1.0, 1.0, 'round']] }, frame: WHITE },
    // Långa delen mot Prästgatan: två våningar, vita lister
    { t: 'box', x: 10, y: 0, w: 28, d: 10, h: 6.4, col: RED, corner: WHITE,
      win: { S: [...row(7, 1.4, 3.9, 1.0, 1.2, 1.7), ...row(7, 1.4, 3.9, 4.0, 1.1, 1.6)] } },
    { t: 'gable', x: 10, y: 0, z: 6.4, w: 28, d: 10, h: 3.0, axis: 'x', col: '#8d8a85', wall: RED },
    // Skorsten
    { t: 'box', x: 18, y: 4.5, z: 8.2, w: 1.0, d: 1.0, h: 2.0, col: '#7a6a5c' },
    // Gårdslängan: mörkgrått brutet tak + takkupor + skorstenar
    { t: 'box', x: 2, y: 26, w: 38, d: 9, h: 3.4, col: RED, corner: WHITE,
      win: { S: [[2, 0.5, 1.3, 2.2], [6, 0, 1.6, 2.7, 'door'], [10, 0.5, 1.3, 2.2], [14, 0, 2.6, 2.8, 'door'],
                 [19, 0.5, 1.3, 2.2], [23, 0.5, 1.3, 2.2], [27, 0, 1.6, 2.7, 'door'], [31, 0.5, 1.3, 2.2], [35, 0.5, 1.3, 2.2]] } },
    { t: 'mansard', x: 2, y: 26, z: 3.4, w: 38, d: 9, h1: 2.2, h2: 1.4, i: 1.4, col: '#4b4a4a', wall: RED },
    // Takkupor: två runda + en rundbågad
    ...([[9, 'round'], [21, 'round'], [31, 'arch']] as const).flatMap(([x, k]) => ([
      { t: 'box' as const, x: x as number, y: 26.6, z: 4.0, w: 2.6, d: 1.6, h: 2.0, col: WHITE,
        win: { S: k === 'round' ? [[0.55, 0.3, 1.5, 1.5, 'round'] as WinSpec] : [[0.4, 0.2, 1.8, 1.6, 'arch'] as WinSpec] }, frame: '#9a9690' },
      { t: 'gable' as const, x: x as number, y: 26.6, z: 6.0, w: 2.6, d: 1.6, h: 1.1, axis: 'y' as const, col: '#4b4a4a', wall: WHITE, o: 0.15 }
    ])),
    { t: 'box', x: 6,  y: 30, z: 6.4, w: 0.9, d: 0.9, h: 2.2, col: '#8e4a36' },
    { t: 'box', x: 17, y: 30, z: 6.4, w: 0.9, d: 0.9, h: 2.2, col: '#8e4a36' },
    { t: 'box', x: 28, y: 30, z: 6.4, w: 0.9, d: 0.9, h: 2.2, col: '#8e4a36' },
    // Uteservering på innergården
    { t: 'parasol', x: 10, y: 18, r: 1.8, table: 1 },
    { t: 'parasol', x: 18, y: 21, r: 1.8, table: 1 },
    { t: 'parasol', x: 27, y: 18, r: 1.8, table: 1 }
  ]
};

// ---------- Kyrkan ----------
const CH = '#9b3426', CROOF = '#4f5d53';

export const KYRKAN: Model = {
  parts: [
    // Stenmuren runt kyrkogården
    { t: 'box', x: -12, y: -10, w: 54, d: 0.9, h: 0.9, col: '#9c958a' },
    // Långhuset
    { t: 'box', x: 6, y: 0, w: 24, d: 12, h: 6.4, col: CH,
      win: { S: [[3, 1.4, 2.0, 3.8, 'arch'], [9.5, 1.4, 2.0, 3.8, 'arch'], [19, 1.4, 2.0, 3.8, 'arch']],
             N: [[3, 1.4, 2.0, 3.8, 'arch'], [12, 1.4, 2.0, 3.8, 'arch'], [19, 1.4, 2.0, 3.8, 'arch']] }, frame: '#f4efe6' },
    { t: 'hip', x: 6, y: 0, z: 6.4, w: 24, d: 12, h: 4.8, col: CROOF, o: 0.6 },
    // Korsarmen
    { t: 'box', x: 18, y: -5, w: 9, d: 22, h: 6.4, col: CH,
      win: { S: [[3.4, 0, 2.2, 3.2, 'arch'], [3.5, 4.0, 2.0, 1.2, 'round']],
             E: [[3, 1.4, 2.0, 3.8, 'arch'], [16, 1.4, 2.0, 3.8, 'arch']] }, frame: '#f4efe6' },
    { t: 'hip', x: 18, y: -5, z: 6.4, w: 9, d: 22, h: 4.8, col: CROOF, o: 0.6 },
    // Takkupor
    ...([[10, 0.2], [24.5, -5.3]] as const).flatMap(([x, y]) => ([
      { t: 'box' as const, x: x as number, y: (y as number) + 1.2, z: 7.0, w: 1.8, d: 1.4, h: 1.6, col: '#f1ece2',
        win: { S: [[0.35, 0.25, 1.1, 1.1] as WinSpec] }, frame: '#9a9690' },
      { t: 'gable' as const, x: x as number, y: (y as number) + 1.2, z: 8.6, w: 1.8, d: 1.4, h: 0.9, axis: 'y' as const, col: CROOF, wall: '#f1ece2', o: 0.12 }
    ])),
    // Tornet i väster med spetsig huv, urtavlor och kula
    { t: 'box', x: 0, y: 3, w: 6, d: 6, h: 15.5, col: CH,
      win: { S: [[2.2, 11.5, 1.6, 1.8]], W: [[2.2, 11.5, 1.6, 1.8]], E: [[2.2, 11.5, 1.6, 1.8]] }, frame: '#4a3426' },
    { t: 'hip', x: 0, y: 3, z: 15.5, w: 6, d: 6, h: 1.0, col: CROOF, o: 0.5 },
    { t: 'box', x: 1.3, y: 4.3, z: 16.5, w: 3.4, d: 3.4, h: 1.8, col: CROOF,
      win: { S: [[0.95, 0.25, 1.5, 1.5, 'round']], W: [[0.95, 0.25, 1.5, 1.5, 'round']] }, frame: '#f4efe6' },
    { t: 'pyr', x: 1.3, y: 4.3, z: 18.3, w: 3.4, d: 3.4, h: 4.6, col: CROOF },
    { t: 'ball', x: 3, y: 6, z: 23.1, r: 0.35, spike: 1 }
  ]
};

// Campus-paviljongen slopas (D19b v4, Anders 2026-12-21 18:24): campus ÄR
// Måltidens hus med Sevillapaviljongen. Ingen separat modell behövs.
// Byggnaden vid Kvarnvägen (07-26 15.56.59) väntar på foto innan den ritas.

// ---------- Husen vid torget ----------
const ROOF = '#4b4744';

// Torget är flera byggnader i rad — vi styckar upp dem per hus så att varje
// bit kan placeras på rätt OSM-polygon via separata overrides.
export const TORGET_VITA: Model = {
  parts: [
    { t: 'box', x: 0, y: 2, w: 14, d: 10, h: 6.4, col: '#e6ebee', corner: '#ffffff',
      win: { S: [...row(4, 1.4, 3.2, 1.1, 1.3, 1.8), ...row(4, 1.4, 3.2, 4.2, 1.3, 1.6), [6.2, 0, 1.6, 2.5, 'door']],
             W: row(2, 2, 4.5, 1.1, 1.3, 1.8) }, frame: '#ffffff' },
    { t: 'gable', x: 0, y: 2, z: 6.4, w: 14, d: 10, h: 3.6, axis: 'x', col: '#8d8c8a', wall: '#e6ebee' },
    { t: 'box', x: 4, y: 6.5, z: 8.4, w: 1, d: 1, h: 2.2, col: '#8e4a36' }
  ]
};

export const TORGET_GULDKRINGLAN: Model = {
  parts: [
    { t: 'box', x: 18, y: 2, w: 16, d: 11, h: 9.4, col: '#9a3328',
      win: { S: [[1.2, 1.2, 1.8, 2.2], [5.0, 1.2, 1.4, 2.0], [7.4, 0.6, 1.6, 2.8, 'door'], [10.2, 1.2, 1.4, 2.0], [13.2, 1.2, 1.6, 2.0],
                 ...row(5, 1.0, 3.1, 4.3, 1.4, 1.8), ...row(5, 1.0, 3.1, 7.5, 1.1, 1.2)] }, frame: '#f4efe6' },
    { t: 'box', x: 18, y: 1.94, z: 3.6, w: 16, d: 0.06, h: 0.25, col: '#f4efe6', noTop: true },
    { t: 'gable', x: 18, y: 2, z: 9.4, w: 16, d: 11, h: 2.6, axis: 'x', col: '#7d7a76', wall: '#9a3328', unknown: true }
  ]
};

export const TORGET_LANTHANDEL: Model = {
  parts: [
    { t: 'box', x: 40, y: 6, w: 14, d: 9, h: 6.2, col: '#8a3a30', win: { S: row(3, 2, 4, 4.0, 1.3, 1.4) } },
    { t: 'gable', x: 40, y: 6, z: 6.2, w: 14, d: 9, h: 3.4, axis: 'x', col: ROOF, wall: '#8a3a30' },
    { t: 'box', x: 38, y: 0, w: 22, d: 6, h: 3.4, col: '#8a3a30', top: '#55524f',
      win: { S: [[1.6, 0, 3.6, 2.6, 'panel'], [2.0, 0, 2.8, 2.4, 'shop'], [6.2, 0.6, 3.4, 2.0, 'shop'], [12, 0.8, 1.4, 1.4], [16, 0.8, 1.4, 1.4]] }, frame: '#2f6b4f' }
  ]
};

export const TORGET_ROTT: Model = {
  parts: [
    { t: 'box', x: 64, y: 2, w: 24, d: 8, h: 3.4, col: RED, corner: WHITE,
      win: { S: row(6, 2, 3.7, 0.9, 1.2, 1.5), W: [[3.4, 0.9, 1.2, 1.5]] } },
    { t: 'gable', x: 64, y: 2, z: 3.4, w: 24, d: 8, h: 3.0, axis: 'x', col: '#55524f', wall: RED, gableWin: true, frame: WHITE },
    { t: 'box', x: 71, y: 5.2, z: 5.2, w: 1, d: 1, h: 2.4, col: '#a5533c' },
    { t: 'box', x: 80, y: 5.2, z: 5.2, w: 1, d: 1, h: 2.4, col: '#a5533c' }
  ]
};

// ---------- Torgets långhus (w869907962) ----------
// Anders beslut 2026-12-21: bygg hela långhuset (50,9 × 16,8 m per OSM-OBB)
// med kaféhusets fasad (rött, tre plan, vita lister) över hela längden.
// Utan skyltar, utan påhittade detaljer. D19b `TORGET_GULDKRINGLAN`-mönstret
// upprepas över 51 m istället för att repeteras för en 16 m-sektion.
const TORGET_LONGHOUSE_LEN = 50.9;
const TORGET_LONGHOUSE_DEPTH = 16.8;
const TORGET_LONGHOUSE_STEP = 3.1;
const TORGET_LONGHOUSE_WINS = Math.floor((TORGET_LONGHOUSE_LEN - 2) / TORGET_LONGHOUSE_STEP);
const TORGET_LONGHOUSE_RED = '#9a3328';

const longhouseSouthWins: WinSpec[] = [];
// Rad 1 (bottenvåning, z=1.2): regelbundna fönster
for (let i = 0; i < TORGET_LONGHOUSE_WINS; i++) {
  longhouseSouthWins.push([1.2 + i * TORGET_LONGHOUSE_STEP, 1.2, 1.4, 2.0]);
}
// Dörrar (2 st, jämnt fördelade)
longhouseSouthWins.push([TORGET_LONGHOUSE_LEN * 0.33 - 0.8, 0.6, 1.6, 2.8, 'door']);
longhouseSouthWins.push([TORGET_LONGHOUSE_LEN * 0.66 - 0.8, 0.6, 1.6, 2.8, 'door']);
// Rad 2 (andra våningen, z=4.3)
for (let i = 0; i < TORGET_LONGHOUSE_WINS; i++) {
  longhouseSouthWins.push([1.0 + i * TORGET_LONGHOUSE_STEP, 4.3, 1.4, 1.8]);
}
// Rad 3 (översta våningen, z=7.5 — små fönster)
for (let i = 0; i < TORGET_LONGHOUSE_WINS; i++) {
  longhouseSouthWins.push([1.0 + i * TORGET_LONGHOUSE_STEP, 7.5, 1.1, 1.2]);
}

export const TORGET_LONGHOUSE: Model = {
  parts: [
    // Huvudkroppen: 50,9 × 16,8 × 9,4m, röd, tre plan
    { t: 'box', x: 0, y: 0, w: TORGET_LONGHOUSE_LEN, d: TORGET_LONGHOUSE_DEPTH, h: 9.4,
      col: TORGET_LONGHOUSE_RED, win: { S: longhouseSouthWins }, frame: '#f4efe6' },
    // Vit horisontell lister på z=3.6 (skiljer plan 1 från plan 2)
    { t: 'box', x: 0, y: -0.06, z: 3.6, w: TORGET_LONGHOUSE_LEN, d: 0.06, h: 0.25,
      col: '#f4efe6', noTop: true },
    // Sadeltak på taket (streckat/unknown i D19b — kaféhusets tak saknar foto)
    { t: 'gable', x: 0, y: 0, z: 9.4, w: TORGET_LONGHOUSE_LEN, d: TORGET_LONGHOUSE_DEPTH, h: 2.6,
      axis: 'x', col: '#7d7a76', wall: TORGET_LONGHOUSE_RED, unknown: true }
  ]
};

// ---------- Herrgården (ORDER 405 Del 2, D19b v5) ----------
// Vit, två våningar, 8 fönsteraxlar, mittparti med fronton + urtavla,
// balkong med vitt räcke, grön dörr + trappa, valmat tak, 2 skorstenar,
// häck framför. Gavlar + baksida får neutral form (unknown).
const HERR_AXLAR = [1.6, 5.0, 8.4, 11.8, 20.8, 24.2, 27.6, 31.0];

export const HERRGARDEN: Model = {
  parts: [
    // Huvudkropp: vit, 2 våningar, 8 fönsteraxlar (S), 3 wins (W)
    { t: 'box', x: 0, y: 0, w: 34, d: 13, h: 7.8, col: '#f1eee6', corner: '#ffffff', frame: '#4d6157',
      win: { S: [...HERR_AXLAR.map((u): WinSpec => [u, 1.1, 1.4, 2.1]),
                 ...HERR_AXLAR.map((u): WinSpec => [u, 4.6, 1.4, 2.1])],
             W: row(3, 2.4, 3.6, 1.1, 1.4, 2.1) } },
    // Mittpartiet: fronton, urtavla, balkong, grön dörr
    { t: 'box', x: 13.6, y: -0.6, w: 6.8, d: 0.6, h: 7.8, col: '#f4f1ea', frame: '#4d6157',
      win: { S: [[2.7, 0, 1.4, 2.6, 'door'], [2.6, 4.6, 1.6, 2.1]] } },
    { t: 'gable', x: 13.6, y: -0.6, z: 7.8, w: 6.8, d: 3, h: 1.8, axis: 'y',
      col: '#6d655d', wall: '#f4f1ea', o: 0.25 },
    // Urtavla (rund som egen box)
    { t: 'box', x: 16.4, y: -0.64, z: 8.15, w: 1.2, d: 0.04, h: 1.2, col: '#f4f1ea', noTop: true,
      win: { S: [[0, 0, 1.2, 1.2, 'round']] }, frame: '#2b2622' },
    // Balkong (platta + vitt räcke + trappa)
    { t: 'box', x: 15.1, y: -1.9, z: 3.2, w: 3.8, d: 1.3, h: 0.25, col: '#e9e5dc' },
    { t: 'box', x: 15.1, y: -1.95, z: 3.45, w: 3.8, d: 0.08, h: 0.9, col: '#ffffff', noTop: true },
    { t: 'box', x: 15.3, y: -1.9, w: 3.4, d: 1.3, h: 0.6, col: '#bdb6aa' },
    // Valmat tak. ORDER 407 Del 1 (Anders 2026-12-23): mörkgrått som i D19b,
    // Anders anger `#5a5a5a` (ljusare än min tidigare `#4a4844`, inte brun).
    { t: 'hip', x: 0, y: 0, z: 7.8, w: 34, d: 13, h: 4.2, col: '#5a5a5a', o: 0.6 },
    // Två skorstenar
    { t: 'box', x: 9, y: 5.8, z: 10.2, w: 1.1, d: 1.1, h: 2.2, col: '#3a3836' },
    { t: 'box', x: 24, y: 5.8, z: 10.2, w: 1.1, d: 1.1, h: 2.2, col: '#3a3836' },
    // Häcken framför (med öppning mot mittpartiet)
    { t: 'box', x: -2, y: -10, w: 16.5, d: 1.2, h: 1.4, col: '#6f8a4e' },
    { t: 'box', x: 19.5, y: -10, w: 16.5, d: 1.2, h: 1.4, col: '#6f8a4e' },
    // Träd runt
    { t: 'tree', x: -8, y: -6, r: 4.6, h: 13 },
    { t: 'tree', x: -9, y: 14, r: 4.2, h: 12 },
    { t: 'tree', x: 42, y: 4, r: 4.4, h: 13 }
  ]
};

// ---------- Kvarnen (ORDER 405 Del 3, D19b v5) ----------
// Södra stranden av älven. Ljus putsad bottenvåning, röd stående panel
// ovanpå, sadeltak, dammlucka med stålram, uteservering. Mörk på kvällen.
export const KVARNEN: Model = {
  parts: [
    // ORDER 408 Del 2 (Anders 2026-12-26): kvarn + dammlucka + gångbro +
    // kaféhuset portade direkt från D19b v5 `bygg.js` M.kvarnen (en samlad
    // modell där älven löper EAST-WEST i local coords y=18..28). Model-
    // internt: kvarn på södra stranden (y=0..15), älven (y=18..28), kafé
    // på norra stranden (y=32..42). Dammluckan på kvarns norra gavel.
    // Kvarnen: putsad ljus bottenvåning + röd stående panel + sadeltak
    { t: 'box', x: 0, y: 0, w: 11, d: 15, h: 3.4, col: '#e6d9b4', frame: '#f4efe6',
      win: { S: [[3.6, 0, 3.0, 2.7, 'door']],
             E: [[2.5, 1.0, 1.0, 1.2], [11, 1.0, 1.0, 1.2]],
             W: [[4, 1.0, 1.0, 1.2]] } },
    { t: 'box', x: 0, y: 0, z: 3.4, w: 11, d: 15, h: 3.6, col: '#a3362a', frame: '#f4efe6',
      win: { S: [[4.6, 1.0, 1.6, 1.8]],
             E: [[3, 1.0, 0.9, 1.2], [10, 1.0, 0.9, 1.2]],
             N: [[4.6, 1.0, 1.6, 1.8]] } },
    { t: 'gable', x: 0, y: 0, z: 7.0, w: 11, d: 15, h: 4.6, axis: 'y',
      col: '#5a3a32', wall: '#a3362a', o: 0.6 },
    // Dammluckan med stålram mot älven (norra gavel, y=15..18)
    { t: 'box', x: 12, y: 15, w: 6, d: 3, h: 1.4, col: '#9aa1a6' },
    { t: 'box', x: 13, y: 16, w: 0.3, d: 0.3, h: 8, col: '#c9ced2', noTop: true },
    { t: 'box', x: 17, y: 16, w: 0.3, d: 0.3, h: 8, col: '#c9ced2', noTop: true },
    { t: 'box', x: 13, y: 16, z: 7.8, w: 4.3, d: 0.3, h: 0.3, col: '#3a4a7a' },
    // Gångbron över älven (y=14..32) med gröna räcken
    { t: 'box', x: 22, y: 14, z: 0.9, w: 3, d: 18, h: 0.25, col: '#9c8f7c' },
    { t: 'box', x: 22, y: 14, z: 1.15, w: 0.15, d: 18, h: 1.0, col: '#8fa894', noTop: true },
    { t: 'box', x: 24.85, y: 14, z: 1.15, w: 0.15, d: 18, h: 1.0, col: '#8fa894', noTop: true },
    // Kaféhuset på norra stranden (y=32..42)
    { t: 'box', x: 2, y: 32, w: 18, d: 10, h: 6.4, col: '#ece6d8', frame: '#f4efe6',
      win: { S: [...row(5, 1.4, 3.4, 1.0, 1.2, 1.6), ...row(5, 1.4, 3.4, 4.0, 1.2, 1.5)] } },
    { t: 'gable', x: 2, y: 32, z: 6.4, w: 18, d: 10, h: 3.6, axis: 'x',
      col: '#4f4f52', wall: '#a3362a', o: 0.5 },
    // Lilla röda boden vid bron (kaféhusets östra hörn)
    { t: 'box', x: 26, y: 32, w: 2.4, d: 2.4, h: 2.8, col: '#a3362a',
      win: { S: [[0.6, 0, 1.2, 2.1, 'door']] } },
    { t: 'gable', x: 26, y: 32, z: 2.8, w: 2.4, d: 2.4, h: 0.8, axis: 'x',
      col: '#4f4f52', wall: '#a3362a', o: 0.2 },
    // Träd runt
    { t: 'tree', x: -10, y: 2, r: 4, h: 12 },
    { t: 'tree', x: 36, y: 6, r: 3.6, h: 12 },
    { t: 'tree', x: 34, y: 40, r: 4.2, h: 13 },
    { t: 'tree', x: -8, y: 38, r: 4, h: 12 }
  ]
};

// Kaféhuset mittemot kvarnen är nu del av KVARNEN-komplexet (D19b v5
// M.kvarnen portades i sin helhet). Den tidigare separata KAFEHUSET-
// modellen är borttagen.

// ---------- Gamla stationen (ORDER 405 Del 4, D19b v5) ----------
// Röd, 2 våningar med mittgavel mot spåren, fris med kryss, urtavla,
// flyglar i 1,5 plan, plattform + 2 spår. Mörk på kvällen (ingen
// verksamhet känd). Färg röd är antagen (bygg.js: `// FLAGGAD`).
const ST = '#94392c';

export const STATIONEN: Model = {
  parts: [
    // Plattform framför (längs spåren). ORDER 407 Del 2 (Anders 2026-12-23):
    // höjd från 0.5 → 0.9 m och förskjuten södra kant -8.5 så den syns som
    // tydligt upphöjd avsats i kontrollbild 08-stil.
    { t: 'box', x: -12, y: -8.5, w: 68, d: 4, h: 0.9, col: '#b9b2a6' },
    // Huvudbyggnad: 2 plan + mittgavel. Kryssfrisen mellan våningarna
    // representeras som 12 smala mörka rutor på z=3.4-4.2 (v5 bygg.js
    // `xtrim`-kind). Översättaren renderar dem som vanliga rutor i dark
    // material (huset är `litAtEvening:false` så alla rutor förblir mörka).
    { t: 'box', x: 10, y: 0, w: 20, d: 11, h: 7.2, col: ST, corner: '#f1ece2', frame: '#f1ece2',
      win: { S: [[1.4, 0, 1.6, 2.7, 'door'], [5.2, 0.9, 1.3, 2.1], [8.3, 0, 1.6, 2.7, 'door'],
                 [11.3, 0, 1.6, 2.7, 'door'], [14.4, 0.9, 1.3, 2.1], [17.4, 0.9, 1.3, 2.1],
                 ...row(6, 1.4, 3.1, 4.6, 1.2, 1.8),
                 ...row(12, 0.4, 1.6, 3.4, 1.4, 0.8)] } },
    // Mittgavel-utsprång + urtavla
    { t: 'box', x: 14.6, y: -0.5, w: 7, d: 0.5, h: 7.2, col: ST, noTop: true,
      win: { S: [[2.9, 3.0, 1.2, 1.2, 'round']] } },
    // Mittgavel-triangeln (mot spåren)
    { t: 'gable', x: 14.6, y: -0.5, z: 7.2, w: 7, d: 6, h: 3.4, axis: 'y',
      col: '#55504b', wall: ST, gableWin: true, frame: '#f1ece2', o: 0.6 },
    // Huvudtak (gavel längs x)
    { t: 'gable', x: 10, y: 0, z: 7.2, w: 20, d: 11, h: 3.8, axis: 'x',
      col: '#55504b', wall: ST, o: 0.6 },
    // Skorsten
    { t: 'box', x: 22, y: 5, z: 10, w: 1.0, d: 1.0, h: 2.2, col: '#7a4a36' },
    // Västra flygeln (1,5 plan, valmat)
    { t: 'box', x: 0, y: 1, w: 10, d: 9, h: 4.4, col: ST, corner: '#f1ece2', frame: '#f1ece2',
      win: { S: [[1.2, 0.9, 1.3, 2.0], [4.2, 0.9, 1.3, 2.0], [7.2, 0, 1.6, 2.6, 'door']] } },
    { t: 'hip', x: 0, y: 1, z: 4.4, w: 10, d: 9, h: 3.0, col: '#55504b', o: 0.6 },
    // Östra flygeln (1,5 plan, gavel)
    { t: 'box', x: 30, y: 1, w: 12, d: 9, h: 4.4, col: ST, corner: '#f1ece2', frame: '#f1ece2',
      win: { S: [[1.2, 0, 1.6, 2.6, 'door'], [4.6, 0.9, 1.3, 2.0], [8.0, 0.9, 1.3, 2.0]] } },
    { t: 'gable', x: 30, y: 1, z: 4.4, w: 12, d: 9, h: 3.0, axis: 'y',
      col: '#55504b', wall: ST, gableWin: true, frame: '#f1ece2', o: 0.5 },
    // Spåren. ORDER 407 Del 2: tydligare som i kontrollbild 08. Varje spår
    // har en gruvgrind-bädd (grus, brun) + 2 stålräl (ljusgrå) på topp.
    // Spår 1 centrerad y=-11.5 (gauge 1.5 m), spår 2 centrerad y=-14.5.
    // Bädd-bredd 2.4 m (1.5 gauge + 0.9 sleepers), räl-bredd 0.14 m.
    // Spår 1
    { t: 'box', x: -12, y: -12.7, w: 68, d: 2.4, h: 0.3, col: '#4a3a2c' },  // grusbädd
    { t: 'box', x: -12, y: -12.1, w: 68, d: 0.14, h: 0.45, col: '#9a9088' }, // räl norr
    { t: 'box', x: -12, y: -10.6, w: 68, d: 0.14, h: 0.45, col: '#9a9088' }, // räl söder
    // Spår 2
    { t: 'box', x: -12, y: -15.7, w: 68, d: 2.4, h: 0.3, col: '#4a3a2c' },
    { t: 'box', x: -12, y: -15.1, w: 68, d: 0.14, h: 0.45, col: '#9a9088' },
    { t: 'box', x: -12, y: -13.6, w: 68, d: 0.14, h: 0.45, col: '#9a9088' },
    { t: 'tree', x: -8, y: 12, r: 4.6, h: 13 },
    { t: 'tree', x: 50, y: 12, r: 4, h: 12 },
    { t: 'lamp', x: 6, y: -6 },
    { t: 'lamp', x: 36, y: -6 }
  ]
};
