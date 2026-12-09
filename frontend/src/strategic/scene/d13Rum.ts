// d13Rum.ts — ORDER 370A (Anders 2026-12-09): D13a (Designs leverans 2026-12-04):
// de fem rummen i Måltidens hus (Sevillapaviljongen) och talarna. Scenen bakom
// dialogen när spelaren är där. Mått i meter, +x åt höger, +z mot kameran, golvet y = 0.
// Huset: ljus furu i lodräta ribbor, limträpelare och balkar, höga fönster och ett golv
// av ek. Källaren (Kalastorget) och vinkällaren (Stensöta) har sten och kalk i stället.
// Inga texter i bilderna. Två lägen per rum: Öva (lugnt, jämnt ljus, andra som övar) och
// Prov (ljuset riktat mot provplatsen och talaren, resten i halvmörker). Spelarens val
// syns i rummet: i Prov står provplatsen dukad med mässingsskylten i medaljens färg.
//
// Porten till TypeScript bevarar Designs imperativa three.js-kod (D13a_rummen.html i
// documentation/leveranser/) oförändrad i strukturen; förbyggnaden görs en gång i
// `createRooms`, scenen muteras per bildruta i `render`. API:t är `set({room, mode,
// view, medal})` och `render(w, h, t)` samt `portrait(id, size)`.

// @ts-nocheck
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, prefer-const */
// ts-nocheck motivering: hela filen är Designs imperativa three.js-kod, en port från
// D13a_rummen.html i documentation/leveranser/. TypeScript-annotationerna behålls bara
// i exportsignaturer och publika typer; resten lämnas som i originalet, så att en
// uppdatering av leveransen kan göras med liten manuell justering.
import * as THREE from 'three';
import * as R from './figureRig';
import * as C from './figureClips';
import * as F from './figureFace';

export const ROOMS = ['bibliotek', 'metodkok', 'stensota', 'kalastorg', 'teater'] as const;
export type RoomId = typeof ROOMS[number];
export const ROOM_META: Record<RoomId, { pavilion: string; axis: string; track?: string; speaker: SpeakerId; size: [number, number, number] }> = {
  bibliotek: { pavilion: 'maltidbiblioteket', axis: 'episteme', speaker: 'librarian', size: [12, 9, 4.2] },
  metodkok: { pavilion: 'metodkoket', axis: 'techne', track: 'kok', speaker: 'chef', size: [12, 9, 3.8] },
  stensota: { pavilion: 'stensota', axis: 'techne', track: 'sommellerie', speaker: 'sommelier', size: [11, 8.5, 3.2] },
  kalastorg: { pavilion: 'kalastorget', axis: 'phronesis', speaker: 'host', size: [13, 9, 3.1] },
  teater: { pavilion: 'gastronomiskateatern', axis: 'all', speaker: 'compere', size: [14, 11, 6.5] }
};
/** Medaljernas mässing, samma ordning som i spelet. Platina är ljus, inte vit. */
export const MEDAL_TINT: Record<'brons' | 'silver' | 'guld' | 'platina', string> = { brons: '#a8683a', silver: '#b9b6ae', guld: '#d7a24c', platina: '#d9d4c4' };
export type MedalTintId = keyof typeof MEDAL_TINT;
/** Talarna: utseende i spelets rigg. Namnen saknas i spelet (LEVERANSNOT §5) och visas som roll. */
export type SpeakerId = 'librarian' | 'chef' | 'sommelier' | 'host' | 'compere';
export const SPEAKERS: Record<SpeakerId, any> = {
  librarian: { body: '#5f6b4a', limb: '#3a3a32', skin: '#e9c7a6', hair: '#b9b2a6', bun: true, specs: true, cardigan: '#7a8660' },
  chef: { body: '#efe9dd', limb: '#2e2b29', skin: '#c9966f', hair: '#2a1a12', toque: true, scarf: '#2f4b6e' },
  sommelier: { body: '#5b2226', limb: '#1f1a17', skin: '#e2b793', hair: '#4a2e1c', tastevin: true, longApron: '#1f1a17' },
  host: { body: '#2f3a46', limb: '#22262c', skin: '#a8724f', hair: '#1a1414', scarf: '#c58a2e', pin: true },
  compere: { body: '#1b1a20', limb: '#141318', skin: '#f0d2b4', hair: '#7a5230', bow: '#d7a24c', tails: true }
};

export type RoomMode = 'ova' | 'prov';
export type RoomView = 'near' | 'z' | 'top';

export interface RoomSetState {
  room?: RoomId;
  mode?: RoomMode;
  view?: RoomView;
  medal?: MedalTintId;
}

export interface RoomsHandle {
  ROOM: Record<RoomId, any>;
  FIGS: any[];
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  set(o: RoomSetState): void;
  state: { room: RoomId; mode: RoomMode; view: RoomView; medal: MedalTintId };
  render(w: number, h: number, t: number): void;
  portrait(id: SpeakerId, size?: number): string;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const hash = (i: number, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

export function createRooms(canvas: HTMLCanvasElement, options: { initialRoom?: RoomId; initialMode?: RoomMode; initialView?: RoomView; initialMedal?: MedalTintId } = {}): RoomsHandle {
  const M = { R, C, F } as any;
  const o: any = options;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#140d09');
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 400);
  const hemi = new THREE.HemisphereLight('#fff1dc', '#4a3424', 1); scene.add(hemi);

  const MC = new Map();
  const mat = (c, r = 0.85, m = 0, e) => { const k = c + '|' + r + '|' + m + '|' + (e || ''); let x = MC.get(k); if (!x) { x = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }); if (e) { x.emissive = new THREE.Color(e); x.emissiveIntensity = 1; } MC.set(k, x); } return x; };
  const add = (p, g, m, x = 0, y = 0, z = 0, ry = 0) => { const s = new THREE.Mesh(g, m); s.position.set(x, y, z); s.rotation.y = ry; s.castShadow = true; s.receiveShadow = true; p.add(s); return s; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 16) => new THREE.CylinderGeometry(a, b, h, s), sph = (r, s = 12) => new THREE.SphereGeometry(r, s, Math.max(6, s - 4));
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const glowTex = tex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const glow = (p, s, col, op, x, y, z) => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); g.scale.set(s, s, 1); g.position.set(x, y, z); p.add(g); return g; };

  // ---- ytorna ----
  const pine = tex(512, 512, (x, w, h) => { for (let i = 0; i < 16; i++) { const k = 0.92 + rnd() * 0.12; x.fillStyle = `rgb(${222 * k | 0},${190 * k | 0},${142 * k | 0})`; x.fillRect(i * 32, 0, 32, h); for (let g = 0; g < 7; g++) { x.strokeStyle = `rgba(150,105,60,${0.08 + rnd() * 0.1})`; x.lineWidth = 1 + rnd(); x.beginPath(); const gx = i * 32 + 4 + rnd() * 24; x.moveTo(gx, 0); x.bezierCurveTo(gx + rnd() * 6 - 3, h / 3, gx + rnd() * 6 - 3, h * 2 / 3, gx, h); x.stroke(); } x.fillStyle = 'rgba(90,60,30,.35)'; x.fillRect(i * 32 + 30, 0, 2, h); } }, [3, 1]);
  const oak = tex(512, 512, (x, w, h) => { for (let y = 0; y < h; y += 32) { let px = -rnd() * 200; while (px < w) { const L = 160 + rnd() * 220, k = 0.88 + rnd() * 0.16; x.fillStyle = `rgb(${196 * k | 0},${156 * k | 0},${108 * k | 0})`; x.fillRect(px, y, L, 31); x.fillStyle = 'rgba(70,45,25,.28)'; x.fillRect(px + L - 1, y, 1.5, 31); px += L; } x.fillStyle = 'rgba(70,45,25,.32)'; x.fillRect(0, y + 31, w, 1); } }, [4, 3]);
  const tiles = (base, line, n, rep) => tex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = line; x.lineWidth = 3; for (let i = 0; i <= w; i += w / n) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, rep);
  const stone = tex(512, 512, (x, w, h) => { x.fillStyle = '#7b7368'; x.fillRect(0, 0, w, h); let y = 0; while (y < h) { const rh = 36 + rnd() * 30; let px = -rnd() * 60; while (px < w) { const L = 50 + rnd() * 90, k = 0.8 + rnd() * 0.35; x.fillStyle = `rgb(${128 * k | 0},${118 * k | 0},${104 * k | 0})`; x.beginPath(); x.roundRect(px + 3, y + 3, L - 6, rh - 6, 8); x.fill(); px += L; } y += rh; } }, [3, 1.2]);
  const lime = tex(256, 256, (x, w, h) => { x.fillStyle = '#e8dcc6'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2400; i++) { x.fillStyle = `rgba(${150 + rnd() * 60},${130 + rnd() * 50},${100 + rnd() * 40},${0.04 + rnd() * 0.06})`; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 6); } }, [4, 1.5]);
  const brick = tex(512, 256, (x, w, h) => { x.fillStyle = '#d6c7ae'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) { const k = 0.8 + rnd() * 0.3; x.fillStyle = `rgb(${150 * k | 0},${86 * k | 0},${62 * k | 0})`; x.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } }, [3, 2]);
  const M_ = {
    pine: new THREE.MeshStandardMaterial({ map: pine, roughness: 0.75 }), oak: new THREE.MeshStandardMaterial({ map: oak, roughness: 0.65 }),
    glulam: mat('#c99a62', 0.7), steel: mat('#b8b2a8', 0.32, 0.7), black: mat('#1f1a17', 0.7), brass: mat('#d7a24c', 0.3, 0.85), paper: mat('#f3ead6', 0.9),
    cloth: mat('#efe6d4', 0.95), walnut: mat('#5a3822', 0.6), chair: mat('#8a5a36', 0.65), birch: mat('#d9c39a', 0.7), copper: mat('#b5673a', 0.35, 0.8),
    stone: new THREE.MeshStandardMaterial({ map: stone, roughness: 0.95 }), lime: new THREE.MeshStandardMaterial({ map: lime, roughness: 0.95 }), brick: new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 }),
    tileW: new THREE.MeshStandardMaterial({ map: tiles('#e9e4da', 'rgba(120,110,95,.35)', 8, [6, 2]), roughness: 0.4 }), tileF: new THREE.MeshStandardMaterial({ map: tiles('#9a948a', 'rgba(40,35,30,.3)', 4, [8, 6]), roughness: 0.7 }),
    flag: new THREE.MeshStandardMaterial({ map: tiles('#8a7f70', 'rgba(40,30,20,.35)', 3, [6, 5]), roughness: 0.9 }),
    glass: new THREE.MeshStandardMaterial({ color: '#e9f1f2', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.32 }), win: new THREE.MeshBasicMaterial({ color: '#e6eef0' })
  };
  const glassGeo = (() => { const pts = [[0.0, 0], [0.035, 0.002], [0.036, 0.006], [0.004, 0.012], [0.004, 0.09], [0.03, 0.11], [0.042, 0.15], [0.038, 0.2], [0.034, 0.22]].map(([a, b]) => new THREE.Vector2(a, b)); return new THREE.LatheGeometry(pts, 18); })();
  const bottleGeo = (() => { const pts = [[0, 0], [0.037, 0], [0.037, 0.2], [0.03, 0.23], [0.014, 0.25], [0.013, 0.31], [0, 0.31]].map(([a, b]) => new THREE.Vector2(a, b)); return new THREE.LatheGeometry(pts, 14); })();
  const glassAt = (p, x, y, z, wine) => { add(p, glassGeo, M_.glass, x, y, z).castShadow = false; if (wine) { const w = add(p, cyl(0.03, 0.022, 0.03, 14), mat(wine, 0.2), x, y + 0.13, z); w.castShadow = false; } };
  const candle = (p, x, y, z, list) => { add(p, cyl(0.022, 0.022, 0.16, 10), mat('#f6ecd8', 0.8), x, y + 0.08, z); add(p, sph(0.014, 6), mat('#ffd27a', 1, 0, '#ffb040'), x, y + 0.18, z); const g = glow(p, 0.5, '#ffb060', 0.7, x, y + 0.19, z); if (list) list.push(g); return g; };
  const chairAt = (p, x, z, ry, m = M_.chair) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); add(g, box(0.44, 0.05, 0.44), m, 0, 0.45, 0); add(g, box(0.44, 0.46, 0.05), m, 0, 0.72, -0.2); [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(([a, b]) => add(g, box(0.035, 0.45, 0.035), M_.walnut, a, 0.225, b)); return g; };
  const lamp = (col, I, d, x, y, z, p, decay = 1.5) => { const L = new THREE.PointLight(col, I, d, decay); L.position.set(x, y, z); p.add(L); return L; };
  const spot = (col, I, x, y, z, tx, ty, tz, angle, p, shadow) => { const L = new THREE.SpotLight(col, I, 0, angle, 0.55, 1.2); L.position.set(x, y, z); L.target.position.set(tx, ty, tz); p.add(L); p.add(L.target); if (shadow) { L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.0005; } return L; };

  // ---- figurerna ----
  const FIGS = [];
  function figure(look, staff) {
    const rig = R.createFigureRig({ variant: staff ? 'staff' : 'guest', garmentColour: look.body, limbColour: look.limb, skinColour: look.skin || '#e2b793', heightMult: look.hm || 1 });
    const head = rig.joints.head, chest = rig.joints.chest, depth = rig.shoulderWidth * 0.44;
    const hairM = new THREE.MeshStandardMaterial({ color: look.hair || '#2a1a12', roughness: 0.9 }); if (head.children[1]) head.children[1].material = hairM;
    if (look.bun) add(head, sph(0.06, 10), hairM, 0, 0.11, -0.09);
    if (look.long) { const l = add(head, sph(0.125, 12), hairM, 0, 0.06, -0.05); l.scale.set(1.02, 1.35, 0.8); }
    if (look.specs) { [-0.045, 0.045].forEach((dx) => { const r = add(head, new THREE.TorusGeometry(0.024, 0.0045, 6, 16), M_.black, dx, 0.122, 0.112); r.castShadow = false; }); add(head, box(0.02, 0.004, 0.004), M_.black, 0, 0.124, 0.124).castShadow = false; }
    if (look.toque) { add(head, cyl(0.11, 0.1, 0.16), mat('#ffffff', 0.9), 0, 0.3, 0); const t = add(head, sph(0.125), mat('#ffffff', 0.9), 0, 0.4, 0); t.scale.y = 0.55; }
    if (look.cap) { const c = add(head, cyl(0.118, 0.122, 0.09, 16), mat('#f6f1e6', 0.9), 0, 0.15, 0); add(head, cyl(0.124, 0.124, 0.025, 16), mat(look.cap, 0.9), 0, 0.115, 0); }
    if (look.cardigan) [-1, 1].forEach((s) => add(chest, box(0.05, 0.5, 0.012), mat(look.cardigan, 0.9), s * 0.06, 0.25, depth / 2 + 0.008));
    if (look.scarf) { const s = add(chest, new THREE.TorusGeometry(0.1, 0.035, 8, 16), mat(look.scarf, 0.9), 0, 0.57, 0); s.rotation.x = Math.PI / 2; }
    if (look.tastevin) { const d = add(chest, cyl(0.035, 0.035, 0.01, 16), M_.brass, 0, 0.42, depth / 2 + 0.012); d.rotation.x = Math.PI / 2; add(chest, box(0.006, 0.16, 0.006), M_.brass, 0, 0.52, depth / 2 + 0.01); }
    if (look.longApron) add(chest, box(0.34, 0.78, 0.014), mat(look.longApron, 0.9), 0, -0.2, depth / 2 + 0.014);
    if (look.apron) add(chest, box(0.3, 0.6, 0.014), mat(look.apron, 0.9), 0, -0.12, depth / 2 + 0.012);
    if (look.pin) add(chest, sph(0.016, 8), M_.brass, 0.09, 0.47, depth / 2 + 0.006);
    if (look.bow) { const b = add(chest, box(0.09, 0.035, 0.02), mat(look.bow, 0.3, 0.8), 0, 0.56, depth / 2 + 0.02); b.castShadow = false; }
    if (look.tails) add(chest, box(rig.shoulderWidth * 0.9, 0.45, 0.02), mat(look.body, 0.7), 0, -0.1, -depth / 2 - 0.012);
    rig.root.traverse((x) => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = false; } });
    return rig;
  }
  /** En figur i ett rum. clip: klippet i Öva, prov: klippet i Prov (null = samma). when: 'both' | 'ova' | 'prov'. */
  function place(room, look, staff, x, z, ry, clip, provClip, when = 'both', face) {
    const rig = figure(look, staff); rig.root.position.set(x, 0, z); rig.root.rotation.y = ry; room.g.add(rig.root);
    const f = { rig, room: room.id, clip, provClip: provClip || clip, when, ph: hash(FIGS.length, 3) * 5, face: face ? F.attachFace(rig, face) : null };
    FIGS.push(f); return f;
  }
  const guestLook = (i) => { const B = [['#8a7457', '#4a4034'], ['#6f5a74', '#3c3342'], ['#5f7a6a', '#34443a'], ['#3f7390', '#2f3a48'], ['#b5485f', '#6a2a38'], ['#7a5a3c', '#3e2e22'], ['#4c5249', '#2e322d'], ['#9a6a4a', '#4a3424']][i % 8]; return { body: B[0], limb: B[1], skin: ['#f0d2b4', '#e2b793', '#c9966f', '#a8724f', '#7d4f34'][(i * 3) % 5], hair: ['#2a1a12', '#4a2e1c', '#7a5230', '#c9a36a', '#1a1414', '#9a9088'][(i * 5) % 6], long: hash(i, 9) > 0.55, hm: 0.94 + hash(i, 4) * 0.12 }; };

  // ---- rummen ----
  const ROOM = {};
  const makeRoom = (id) => { const g = new THREE.Group(); g.name = id; g.visible = false; scene.add(g); const r = { id, g, L: { ova: [], prov: [], both: [] }, P: { ova: [], prov: [] }, cut: [], top: [], flames: [], exam: null, speaker: null, focus: [0, 1, 0], hemi: { ova: 0.9, prov: 0.28 } }; ROOM[id] = r; return r; };
  const shell = (r, W, D, H, wallM, floorM, opt = {}) => {
    const fl = add(r.g, new THREE.PlaneGeometry(W, D), floorM, 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
    const back = add(r.g, box(W, H, 0.2), wallM, 0, H / 2, -D / 2 - 0.1); const left = add(r.g, box(0.2, H, D), wallM, -W / 2 - 0.1, H / 2, 0); const right = add(r.g, box(0.2, H, D), wallM, W / 2 + 0.1, H / 2, 0);
    r.cut.push(left, right); [left, right].forEach((w) => { w.userData.h = H; });
    add(r.g, box(W, 0.12, 0.04), opt.skirt || M_.walnut, 0, 0.06, -D / 2 + 0.02); add(r.g, box(0.04, 0.12, D), opt.skirt || M_.walnut, -W / 2 + 0.02, 0.06, 0);
    const sun = new THREE.DirectionalLight(opt.sun || '#fff0dc', 1); sun.position.set(-W * 0.6, H * 2.6, D * 0.5); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -W * 0.75, right: W * 0.75, top: D * 0.9, bottom: -D * 0.9, near: 1, far: 60 }); sun.shadow.bias = -0.0005; r.g.add(sun); r.g.add(sun.target); r.sun = sun;
    return { back, left, right };
  };
  const medalPlaque = (r, x, y, z, ry = 0) => { const m = new THREE.MeshStandardMaterial({ color: MEDAL_TINT.brons, roughness: 0.3, metalness: 0.85 }); const p = add(r.g, box(0.24, 0.1, 0.02), m, x, y, z, ry); r.plaque = m; r.P.prov.push(p); return p; };

  // == Måltidsbiblioteket (episteme): hyllor, läsbord, vinkartor, lugnt dagsljus ==
  { const r = makeRoom('bibliotek'), [W, D, H] = ROOM_META.bibliotek.size, S = shell(r, W, D, H, M_.pine, M_.oak, { sun: '#fff4e2' });
    // Fönsterbandet i vänster vägg: tre höga fönster med spröjs, dagsljuset faller in över borden.
    S.left.visible = false; const lw = new THREE.Group(); r.g.add(lw); r.cut.push(lw); lw.userData.h = H;
    for (let i = 0; i < 4; i++) add(lw, box(0.22, H, 0.9), M_.pine, -W / 2 - 0.1, H / 2, -D / 2 + 0.45 + i * 2.7);
    [-2.25, 0.45, 3.15].forEach((zc) => { add(lw, box(0.22, 0.55, 1.8), M_.pine, -W / 2 - 0.1, 0.275, zc); add(lw, box(0.22, 0.4, 1.8), M_.pine, -W / 2 - 0.1, H - 0.2, zc); const wp = add(lw, new THREE.PlaneGeometry(1.8, H - 0.95), M_.win, -W / 2 - 0.05, 0.55 + (H - 0.95) / 2, zc, Math.PI / 2); wp.castShadow = false; [0.6, 1.2].forEach((k) => add(lw, box(0.06, H - 0.95, 0.05), M_.glulam, -W / 2 - 0.02, 0.55 + (H - 0.95) / 2, zc - 0.9 + k * 1.5 * 0.67)); add(lw, box(0.06, 0.05, 1.8), M_.glulam, -W / 2 - 0.02, 2.2, zc); });
    r.sun.position.set(-W * 1.4, H * 1.5, 1.2); r.sun.color.set('#f4f0e6');
    // Hyllorna längs bakväggen, med böcker i dämpade färger, och stegen.
    const bookCols = ['#7a2e22', '#2f4b6e', '#4f6b45', '#c58a2e', '#6b4a32', '#efe1bf', '#5b2a4a', '#3a3a32', '#9e3b2c', '#2a2421'];
    const shelfX = [[-5.6, -2.4], [2.4, 5.6]], books = []; shelfX.forEach(([x0, x1]) => { add(r.g, box(x1 - x0, H - 0.3, 0.04), M_.walnut, (x0 + x1) / 2, (H - 0.3) / 2, -D / 2 + 0.02); [x0, x1].forEach((xe) => add(r.g, box(0.05, H - 0.3, 0.4), M_.walnut, xe, (H - 0.3) / 2, -D / 2 + 0.2)); add(r.g, box(x1 - x0 + 0.05, 0.08, 0.42), M_.walnut, (x0 + x1) / 2, H - 0.3, -D / 2 + 0.21); for (let s = 0; s < 6; s++) { const y = 0.15 + s * 0.62; add(r.g, box(x1 - x0 - 0.06, 0.035, 0.36), M_.birch, (x0 + x1) / 2, y, -D / 2 + 0.2); let x = x0 + 0.06; while (x < x1 - 0.1) { const bw = 0.03 + rnd() * 0.05, bh = 0.3 + rnd() * 0.2; if (rnd() > 0.06) books.push([x + bw / 2, y + 0.02 + bh / 2, -D / 2 + 0.2, bw, bh, bookCols[(rnd() * bookCols.length) | 0], rnd() > 0.93 ? 0.25 : 0]); x += bw + 0.004; } } });
    { const im = new THREE.InstancedMesh(box(1, 1, 0.24), new THREE.MeshStandardMaterial({ roughness: 0.85 }), books.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); books.forEach(([x, y, z, w, h, c, tilt], i) => { e.set(0, 0, tilt); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(w, h, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color(c)); }); im.castShadow = true; im.receiveShadow = true; r.g.add(im); }
    { const lad = new THREE.Group(); lad.position.set(4.3, 0, -D / 2 + 0.7); lad.rotation.x = -0.18; r.g.add(lad); [-0.22, 0.22].forEach((dx) => add(lad, box(0.05, 3.4, 0.05), M_.glulam, dx, 1.7, 0)); for (let i = 0; i < 9; i++) add(lad, box(0.44, 0.03, 0.04), M_.glulam, 0, 0.3 + i * 0.36, 0); }
    // Vinkartorna mellan hyllorna: ritade kartor utan text, kustlinjer, floder och områden i dämpade färger.
    const mapTex = (k) => tex(512, 380, (x, w, h) => { x.fillStyle = '#efe1bf'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9d6d2'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w * (0.25 + k * 0.1), 0); x.bezierCurveTo(w * 0.2, h * 0.3, w * 0.32, h * 0.55, w * 0.12, h); x.lineTo(0, h); x.fill(); const cols = ['#b07a6a', '#c9a36a', '#8a9a6a', '#9e6a7a', '#c58a5e'];
      for (let i = 0; i < 9; i++) { x.fillStyle = cols[(i + k) % 5]; x.globalAlpha = 0.55; x.beginPath(); const cx = w * (0.35 + hash(i, k) * 0.55), cy = h * (0.15 + hash(i, k + 2) * 0.7); for (let a = 0; a <= 12; a++) { const an = a / 12 * Math.PI * 2, rr = 26 + 22 * hash(i * 13 + a, k); x.lineTo(cx + Math.cos(an) * rr * 1.4, cy + Math.sin(an) * rr); } x.fill(); x.globalAlpha = 1; }
      x.strokeStyle = '#6f8f9a'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.95, h * 0.05); x.bezierCurveTo(w * 0.7, h * 0.3, w * 0.6, h * 0.5, w * 0.3, h * 0.75); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.moveTo(w * 0.62, h * 0.48); x.bezierCurveTo(w * 0.72, h * 0.7, w * 0.8, h * 0.82, w * 0.92, h * 0.98); x.stroke();
      x.strokeStyle = '#5a3822'; x.lineWidth = 2; x.strokeRect(12, 12, w - 24, h - 24); });
    [-1.15, 1.15].forEach((x, i) => { add(r.g, box(1.9, 1.45, 0.05), M_.walnut, x, 2.35, -D / 2 + 0.03); add(r.g, new THREE.PlaneGeometry(1.78, 1.33), new THREE.MeshStandardMaterial({ map: mapTex(i), roughness: 0.9 }), x, 2.35, -D / 2 + 0.06).castShadow = false; });
    add(r.g, box(1.4, 1.0, 0.05), M_.walnut, 0, 0.95, -D / 2 + 0.03); add(r.g, new THREE.PlaneGeometry(1.3, 0.9), new THREE.MeshStandardMaterial({ map: mapTex(2), roughness: 0.9 }), 0, 0.95, -D / 2 + 0.06).castShadow = false;
    // Läsborden med lampor, böcker och stolar.
    const table = (cx, cz, n) => { add(r.g, box(3.2, 0.06, 1.0), M_.glulam, cx, 0.76, cz); [[-1.5, -0.42], [1.5, -0.42], [-1.5, 0.42], [1.5, 0.42]].forEach(([a, b]) => add(r.g, box(0.07, 0.73, 0.07), M_.walnut, cx + a, 0.365, cz + b));
      [-0.8, 0.8].forEach((dx) => { add(r.g, cyl(0.07, 0.09, 0.03), M_.brass, cx + dx, 0.805, cz); add(r.g, cyl(0.008, 0.008, 0.34), M_.brass, cx + dx, 0.97, cz); const sh = add(r.g, cyl(0.06, 0.16, 0.12, 18), mat('#3f5a3a', 0.6), cx + dx, 1.17, cz); r.L.both.push(lamp('#ffd9a0', 2.2, 3.2, cx + dx, 1.08, cz, r.g)); glow(r.g, 0.45, '#ffcf8a', 0.5, cx + dx, 1.1, cz); });
      for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, x = cx - 1.1 + Math.floor(i / 2) * 1.1; chairAt(r.g, x, cz + s * 0.85, s > 0 ? Math.PI : 0); const bk = add(r.g, box(0.34, 0.03, 0.24), mat(bookCols[i % 10], 0.8), x, 0.795, cz + s * 0.25, 0.1 * s); r.P.ova.push(bk); } };
    table(-2.6, -1.0, 6); table(2.6, -1.0, 6);
    [-3.2, 3.2].forEach((x, i) => { const lp = add(r.g, cyl(0.25, 0.25, 0.02, 18), M_.paper, x + 0.5, 0.79, -0.6); r.P.ova.push(lp); });
    // Provplatsen: ett eget skrivbord framför bibliotekarien, papper, penna och mässingsskylten.
    const ex = [0.6, 0, 2.1]; add(r.g, box(1.3, 0.05, 0.7), M_.glulam, ex[0], 0.76, ex[2]); [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].forEach(([a, b]) => add(r.g, box(0.05, 0.74, 0.05), M_.walnut, ex[0] + a, 0.37, ex[2] + b)); chairAt(r.g, ex[0], ex[2] + 0.62, Math.PI);
    add(r.g, box(0.3, 0.005, 0.42), M_.paper, ex[0], 0.79, ex[2] + 0.05, 0.06); add(r.g, cyl(0.006, 0.006, 0.15, 6), M_.black, ex[0] + 0.24, 0.795, ex[2] + 0.1).rotation.z = Math.PI / 2;
    medalPlaque(r, ex[0], 0.84, ex[2] - 0.3); r.exam = ex;
    // Limträbalkarna under taket (syns i 10 m, tas bort vid Z).
    for (let i = 0; i < 3; i++) { const b = add(r.g, box(W, 0.36, 0.16), M_.glulam, 0, H - 0.18, -D / 2 + 1.0 + i * 1.9); r.top.push(b); }
    // Folket: två som läser i Öva, bibliotekarien vid provplatsen.
    [[-3.7, -0.15, Math.PI, 'guest.readMenu'], [-1.5, -1.85, 0, 'guest.readMenu'], [3.7, -1.85, 0, 'guest.listen'], [1.5, -0.15, Math.PI, 'guest.readMenu']].forEach(([x, z, ry, c], i) => place(r, { ...guestLook(i + 2), cap: null }, false, x, z, ry, c, c, 'ova'));
    r.speaker = place(r, SPEAKERS.librarian, true, ex[0] - 1.25, ex[2] - 0.25, 0.55, 'host.introduce', 'staff.listen', 'both', 'content');
    r.focus = [0.2, 1.0, 0.8];
    r.L.ova.push(lamp('#fff2dc', 6, 14, 0, H - 0.4, 0, r.g, 1.2));
    r.L.prov.push(spot('#ffe2b8', 90, ex[0] + 0.4, H - 0.2, ex[2] + 0.4, ex[0], 0.78, ex[2], 0.34, r.g, true), spot('#ffe2b8', 45, ex[0] - 1.2, H - 0.2, ex[2] + 0.9, ex[0] - 1.25, 1.2, ex[2] - 0.25, 0.26, r.g));
    r.sunI = { ova: 2.0, prov: 0.35 }; r.hemi = { ova: 1.0, prov: 0.22 }; }

  // == Metodköket (techne, kök): undervisningskök, stationer, rostfritt och trä ==
  { const r = makeRoom('metodkok'), [W, D, H] = ROOM_META.metodkok.size, S = shell(r, W, D, H, M_.pine, M_.tileF, { sun: '#fff4e2' });
    add(r.g, box(W, 1.6, 0.04), M_.tileW, 0, 0.8 + 0.12, -D / 2 + 0.02).castShadow = false;
    // Demokök längs bakväggen: spis, kåpa, kopparkastruller på list, öppna hyllor av trä.
    add(r.g, box(5.4, 0.9, 0.75), M_.steel, -1.2, 0.45, -D / 2 + 0.4); add(r.g, box(5.5, 0.04, 0.8), M_.steel, -1.2, 0.92, -D / 2 + 0.4);
    for (let i = 0; i < 6; i++) add(r.g, cyl(0.12, 0.12, 0.01, 18), mat('#2a2421', 0.5), -3.2 + i * 0.75, 0.945, -D / 2 + 0.38);
    add(r.g, box(5.6, 0.36, 0.8), M_.steel, -1.2, 2.45, -D / 2 + 0.4); add(r.g, box(5.6, 0.9, 0.25), M_.steel, -1.2, 3.05, -D / 2 + 0.13);
    add(r.g, box(5, 0.03, 0.03), M_.brass, -1.2, 2.1, -D / 2 + 0.04); for (let i = 0; i < 8; i++) { const x = -3.4 + i * 0.6, s = 0.08 + (i % 3) * 0.03; add(r.g, cyl(s, s, s * 1.3, 18), M_.copper, x, 1.95 - s * 0.6, -D / 2 + 0.12); }
    [[3.4, 1.2], [3.4, 1.8]].forEach(([x, y]) => add(r.g, box(2.4, 0.04, 0.36), M_.birch, x, y, -D / 2 + 0.2));
    for (let i = 0; i < 10; i++) add(r.g, cyl(0.06, 0.06, 0.18, 12), mat(['#efe9dd', '#c9a14a', '#6b4a32', '#4f6b45'][i % 4], 0.6), 2.4 + i * 0.22, 1.31, -D / 2 + 0.2);
    for (let i = 0; i < 8; i++) add(r.g, cyl(0.1, 0.1, 0.12, 14), M_.steel, 2.5 + i * 0.27, 1.88, -D / 2 + 0.2);
    // Fyra elevstationer: rostfri bänk, skärbräda av trä, panna, kniv. Provstationen står längst fram.
    const station = (cx, cz, exam) => { add(r.g, box(1.9, 0.88, 0.8), M_.steel, cx, 0.44, cz); add(r.g, box(1.96, 0.04, 0.86), M_.steel, cx, 0.9, cz); add(r.g, box(0.55, 0.035, 0.38), M_.birch, cx - 0.35, 0.94, cz + 0.12);
      add(r.g, cyl(0.2, 0.2, 0.012, 20), mat('#2a2421', 0.5), cx + 0.5, 0.925, cz - 0.1); add(r.g, cyl(0.15, 0.13, 0.05, 20), mat('#2f2d2b', 0.4, 0.6), cx + 0.5, 0.96, cz - 0.1); add(r.g, box(0.28, 0.02, 0.03), M_.black, cx + 0.79, 0.97, cz - 0.1);
      add(r.g, box(0.24, 0.008, 0.03), M_.steel, cx - 0.35, 0.962, cz + 0.12, 0.5);
      const veg = []; for (let k = 0; k < 5; k++) veg.push(add(r.g, sph(0.035, 8), mat(['#d9822b', '#5d7d3a', '#a8322a', '#e3c64a', '#efe6d4'][k], 0.7), cx - 0.5 + k * 0.07, 0.975, cz + 0.05 + (k % 2) * 0.08));
      if (exam) { veg.forEach((v) => r.P.ova.push(v)); const pl = add(r.g, cyl(0.14, 0.11, 0.02, 24), mat('#f6f1e6', 0.3), cx - 0.35, 0.97, cz + 0.12); const cl = add(r.g, new THREE.SphereGeometry(0.13, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M_.steel, cx - 0.35, 0.98, cz + 0.12); r.P.prov.push(pl, cl); } };
    [[-3.2, -1.2], [0, -1.2], [3.2, -1.2], [-1.6, 1.0]].forEach(([x, z]) => station(x, z, false)); const ex = [1.8, 0, 1.6]; station(ex[0], ex[2], true); medalPlaque(r, ex[0] + 0.1, 0.65, ex[2] + 0.41); r.exam = [ex[0] - 0.35, 0, ex[2]];
    // Pendellampor över stationerna och limträbalkarna.
    [[-3.2, -1.2], [0, -1.2], [3.2, -1.2], [-1.6, 1.0], [1.8, 1.6]].forEach(([x, z]) => { const c = add(r.g, cyl(0.004, 0.004, H - 2.3, 4), M_.black, x, (H + 2.3) / 2, z); r.top.push(c); const s = add(r.g, cyl(0.05, 0.22, 0.18, 18), M_.steel, x, 2.2, z); r.top.push(s); glow(r.g, 0.6, '#fff0d2', 0.35, x, 2.08, z); r.L.ova.push(lamp('#fff0d8', 3.0, 4.5, x, 2.0, z, r.g)); });
    for (let i = 0; i < 3; i++) { const b = add(r.g, box(W, 0.34, 0.16), M_.glulam, 0, H - 0.17, -D / 2 + 1.0 + i * 1.9); r.top.push(b); }
    [[-3.2, -0.62, Math.PI], [0, -0.62, Math.PI], [3.2, -0.62, Math.PI], [-1.6, 1.58, Math.PI]].forEach(([x, z, ry], i) => place(r, { ...guestLook(i), body: '#efe9dd', limb: '#3a3632', cap: ['#2f4b6e', '#9e3b2c', '#4f6b45', '#c58a2e'][i], apron: '#d8cbb2' }, true, x, z, ry, 'cook.station', 'cook.station', 'ova'));
    r.speaker = place(r, SPEAKERS.chef, true, ex[0] + 1.25, ex[2] - 0.3, -0.55, 'host.introduce', 'staff.listen', 'both', 'content');
    r.focus = [0.6, 1.0, 0.6];
    r.L.ova.push(lamp('#fff4e4', 7, 14, 0, H - 0.4, 0, r.g, 1.2));
    r.L.prov.push(spot('#fff0d8', 110, ex[0] - 0.2, H - 0.2, ex[2] + 0.7, ex[0] - 0.2, 0.9, ex[2], 0.3, r.g, true), spot('#ffe2b8', 45, ex[0] + 1.6, H - 0.2, ex[2] + 0.6, ex[0] + 1.25, 1.2, ex[2] - 0.3, 0.24, r.g));
    r.sunI = { ova: 1.6, prov: 0.3 }; r.hemi = { ova: 1.0, prov: 0.2 }; }

  // == Stensöta (techne, sommelleri): vinkällare, provningsbord, glas i rader, levande ljus ==
  { const r = makeRoom('stensota'), [W, D, H] = ROOM_META.stensota.size, S = shell(r, W, D, H, M_.stone, M_.flag, { sun: '#ffd9a8', skirt: mat('#4a4038', 0.9) });
    // Vinställ i ek mot bakväggen och vänster vägg, flaskhalsarna utåt.
    const bottles = []; const rack = (x0, x1, z, along) => { const n = Math.floor((x1 - x0) / 0.12); add(r.g, along ? box(x1 - x0, 2.4, 0.4) : box(0.4, 2.4, x1 - x0), M_.walnut, along ? (x0 + x1) / 2 : x0, 1.2, along ? z : (x0 + x1) / 2); for (let i = 0; i < n; i++) for (let j = 0; j < 14; j++) { if (hash(i * 31 + j, 5) < 0.12) continue; const u = x0 + 0.06 + i * 0.12, y = 0.18 + j * 0.155; bottles.push(along ? [u, y, z + 0.21, 0] : [z + 0.21, y, u, 1]); } };
    rack(-5.2, -1.2, -D / 2 + 0.25, true); rack(1.2, 5.2, -D / 2 + 0.25, true);
    { const geo = cyl(0.036, 0.036, 0.05, 10); geo.rotateX(Math.PI / 2); const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.2 }), bottles.length), m4 = new THREE.Matrix4(); const BC = ['#1f2a1e', '#2a1a14', '#3a2a16', '#1a1a1a', '#4a3a22']; bottles.forEach(([x, y, z, side], i) => { m4.makeTranslation(x, y, z); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color(BC[(i * 7) % 5])); }); r.g.add(im); }
    // Valvbåge i bakväggen med fat.
    { const arch = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.14, 8, 24, Math.PI), M_.brick); arch.position.set(0, 1.6, -D / 2 + 0.02); r.g.add(arch); add(r.g, box(2.0, 1.6, 0.06), mat('#2a201a', 0.95), 0, 0.8, -D / 2 + 0.02).castShadow = false; [[-0.5, 0.42], [0.5, 0.42], [0, 1.15]].forEach(([x, y]) => { const b = add(r.g, cyl(0.38, 0.38, 0.9, 20), mat('#7a5034', 0.8), x, y, -D / 2 + 0.55); b.rotation.x = Math.PI / 2; [-0.3, 0.3].forEach((dz) => { const h = add(r.g, new THREE.TorusGeometry(0.385, 0.018, 6, 24), mat('#3a3632', 0.5, 0.6), x, y, -D / 2 + 0.55 + dz); }); }); }
    // Provningsbordet: långt, vit duk, glas i rader, spottkärl och ljus.
    const T = [0, 0, 0.6]; add(r.g, box(5.2, 0.06, 1.2), M_.walnut, T[0], 0.76, T[2]); add(r.g, box(5.25, 0.02, 1.25), M_.cloth, T[0], 0.8, T[2]); [[-2.5, -0.5], [2.5, -0.5], [-2.5, 0.5], [2.5, 0.5]].forEach(([a, b]) => add(r.g, box(0.08, 0.74, 0.08), M_.walnut, T[0] + a, 0.37, T[2] + b));
    const wines = ['#e9d98a', '#d9c06a', '#e8a090', '#7a1e2a', '#5a1420', '#4a1018'];
    for (let p = 0; p < 6; p++) { const px = -2.0 + p * 0.8; for (let g = 0; g < 3; g++) glassAt(r.g, px - 0.15 + g * 0.15, 0.81, T[2] - 0.32, p === 4 ? null : wines[(p + g) % 6]); const sh = add(r.g, box(0.22, 0.003, 0.3), M_.paper, px, 0.812, T[2] - 0.05); r.P.ova.push(sh); chairAt(r.g, px, T[2] - 0.95, 0, M_.walnut); }
    for (let i = 0; i < 5; i++) candle(r.g, -2.2 + i * 1.1, 0.81, T[2] + 0.2, r.flames);
    add(r.g, cyl(0.1, 0.08, 0.22, 16), mat('#6a6a72', 0.4, 0.6), 2.4, 0.92, T[2] + 0.25);
    // Provplatsen: en ensam plats längst fram vid bordets kortände, tre glas i en rad, ett blindat vin.
    const ex = [2.15, 0, 1.75]; add(r.g, box(1.1, 0.05, 0.7), M_.walnut, ex[0], 0.76, ex[2]); add(r.g, box(1.12, 0.02, 0.72), M_.cloth, ex[0], 0.79, ex[2]); [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]].forEach(([a, b]) => add(r.g, box(0.05, 0.74, 0.05), M_.walnut, ex[0] + a, 0.37, ex[2] + b)); chairAt(r.g, ex[0], ex[2] + 0.62, Math.PI, M_.walnut);
    const exG = new THREE.Group(); r.g.add(exG); r.P.prov.push(exG); [-0.22, 0, 0.22].forEach((dx, i) => glassAt(exG, ex[0] + dx, 0.8, ex[2] - 0.08, ['#e9d98a', '#7a1e2a', '#5a1420'][i]));
    { const bl = add(exG, bottleGeo, mat('#1f2a1e', 0.3, 0.2), ex[0] - 0.42, 0.8, ex[2] - 0.2); const sock = add(exG, cyl(0.042, 0.042, 0.22, 14), mat('#2a2421', 0.95), ex[0] - 0.42, 0.91, ex[2] - 0.2); candle(exG, ex[0] + 0.42, 0.8, ex[2] - 0.2, r.flames); }
    medalPlaque(r, ex[0], 0.66, ex[2] + 0.37); r.exam = ex;
    // Ljuskronor av järn med ljus.
    [-1.6, 1.6].forEach((x) => { const ring = add(r.g, new THREE.TorusGeometry(0.42, 0.02, 6, 24), mat('#2a2421', 0.5, 0.6), x, 2.55, T[2]); ring.rotation.x = Math.PI / 2; r.top.push(ring); const c = add(r.g, cyl(0.006, 0.006, H - 2.55, 4), M_.black, x, (H + 2.55) / 2, T[2]); r.top.push(c); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const g = candle(r.g, x + Math.cos(a) * 0.42, 2.56, T[2] + Math.sin(a) * 0.42, r.flames); } r.L.both.push(lamp('#ffb468', 5, 6, x, 2.6, T[2], r.g)); });
    [[-2.0, -0.35, 0], [-0.4, -0.35, 0], [1.2, -0.35, 0]].forEach(([x, z, ry], i) => place(r, guestLook(i + 4), false, x, z, ry, i === 1 ? 'guest.smellWine' : 'guest.leanTalk', null, 'ova'));
    r.speaker = place(r, SPEAKERS.sommelier, true, ex[0] - 1.2, ex[2] - 0.35, 0.5, 'somm.present', 'staff.listen', 'both', 'content');
    r.focus = [0.6, 1.0, 0.9];
    r.L.ova.push(lamp('#ffcf9a', 5, 12, 0, H - 0.3, 0.5, r.g, 1.3));
    r.L.prov.push(spot('#ffd9a8', 80, ex[0] + 0.3, H - 0.15, ex[2] + 0.6, ex[0], 0.8, ex[2], 0.32, r.g, true), spot('#ffd9a8', 35, ex[0] - 1.5, H - 0.15, ex[2] + 0.7, ex[0] - 1.2, 1.2, ex[2] - 0.35, 0.25, r.g));
    r.sunI = { ova: 0.55, prov: 0.1 }; r.hemi = { ova: 0.6, prov: 0.14 }; }

  // == Kalastorget (källaren, phronesis): socialt rum, långbord, festligt men varmt ==
  { const r = makeRoom('kalastorg'), [W, D, H] = ROOM_META.kalastorg.size, S = shell(r, W, D, H, M_.lime, M_.brick, { sun: '#ffd9a8' });
    // Tegelvalv: bågar tvärs över rummet, synliga i 10 m.
    // Källarvalven: två murade bågar i bakväggen och tegelpelare längs väggarna.
    [-3.4, 0.9].forEach((x) => { const a = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.2, 8, 28, Math.PI), M_.brick); a.position.set(x, 1.3, -D / 2 + 0.04); r.g.add(a); add(r.g, box(0.4, 1.3, 0.3), M_.brick, x - 1.5, 0.65, -D / 2 + 0.12); add(r.g, box(0.4, 1.3, 0.3), M_.brick, x + 1.5, 0.65, -D / 2 + 0.12); add(r.g, box(2.6, 2.6, 0.04), mat('#c9b898', 0.95), x, 1.3, -D / 2 + 0.02).castShadow = false; });
    [-W / 2 + 0.2, W / 2 - 0.2].forEach((x) => [-2.2, 1.6].forEach((z) => { const p = add(r.g, box(0.4, H, 0.5), M_.brick, x, H / 2, z); r.cut.push(p); p.userData.h = H; }));
    // Långbordet: duk, ljus, blommor, glas och tallrikar; en ljusslinga i bågen.
    const T = [-0.4, 0, -0.6], L = 6.6; add(r.g, box(L, 0.06, 1.1), M_.walnut, T[0], 0.76, T[2]); add(r.g, box(L + 0.1, 0.24, 1.18), M_.cloth, T[0], 0.68, T[2]);
    for (let i = 0; i < 10; i++) { const x = T[0] - L / 2 + 0.45 + i * 0.64; [-1, 1].forEach((s) => { chairAt(r.g, x, T[2] + s * 0.82, s > 0 ? Math.PI : 0); const pl = add(r.g, cyl(0.13, 0.1, 0.02, 20), mat('#f6f1e6', 0.3), x, 0.81, T[2] + s * 0.32); glassAt(r.g, x + 0.16, 0.8, T[2] + s * 0.18, i % 3 ? '#7a1e2a' : '#e9d98a'); }); }
    for (let i = 0; i < 6; i++) { const x = T[0] - L / 2 + 0.75 + i * 1.02; candle(r.g, x, 0.8, T[2], r.flames); if (i % 2) for (let k = 0; k < 7; k++) add(r.g, sph(0.05, 8), mat(['#d06a7a', '#e3c64a', '#e9e2d2', '#9fb07e'][k % 4], 0.8), x + Math.cos(k * 2.3) * 0.08, 0.88 + (k % 3) * 0.03, T[2] + Math.sin(k * 2.3) * 0.08); }
    { const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24, x = -W / 2 + 0.4 + k * (W - 0.8), y = H - 0.45 - Math.sin(k * Math.PI * 3) ** 2 * 0.45; pts.push(new THREE.Vector3(x, y, T[2] - 0.3)); } const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2a2421' })); r.g.add(ln); r.top.push(ln); pts.forEach((p, i) => { if (i % 2) return; const b = add(r.g, sph(0.035, 6), mat('#ffd28a', 1, 0, '#ffb040'), p.x, p.y - 0.06, p.z); r.top.push(b); const g = glow(r.g, 0.45, '#ffc070', 0.6, p.x, p.y - 0.06, p.z); r.top.push(g); }); }
    // Skänken med karaffer och den lilla scenen för musiken i hörnet.
    add(r.g, box(2.6, 0.9, 0.55), M_.walnut, 3.6, 0.45, -D / 2 + 0.35); for (let i = 0; i < 5; i++) add(r.g, bottleGeo, mat(['#1f2a1e', '#5a1420', '#e9d98a', '#2a1a14', '#7a1e2a'][i], 0.3), 2.7 + i * 0.42, 0.9, -D / 2 + 0.35);
    add(r.g, box(2.2, 0.2, 1.6), M_.walnut, -5.2, 0.1, -D / 2 + 1.0); add(r.g, cyl(0.02, 0.02, 1.5, 6), M_.black, -5.6, 0.95, -D / 2 + 0.8); add(r.g, box(0.4, 1.1, 0.12), mat('#7a4e2a', 0.6), -4.9, 0.75, -D / 2 + 0.8, 0.3);
    // Provsituationen: bordets kortände dukad för värden och ett sällskap, med mässingsskylten på skänken.
    const ex = [2.95, 0, 1.4]; add(r.g, cyl(0.6, 0.6, 0.05, 28), M_.walnut, ex[0], 0.76, ex[2]); add(r.g, cyl(0.62, 0.66, 0.24, 28), M_.cloth, ex[0], 0.66, ex[2]); add(r.g, cyl(0.06, 0.25, 0.68, 12), M_.walnut, ex[0], 0.34, ex[2]);
    candle(r.g, ex[0], 0.8, ex[2], r.flames); [0, 1.6, 3.2, 4.7].forEach((a, i) => { chairAt(r.g, ex[0] + Math.sin(a) * 0.9, ex[2] + Math.cos(a) * 0.9, a + Math.PI); });
    const cake = add(r.g, cyl(0.16, 0.16, 0.12, 22), mat('#f3e3c6', 0.8), ex[0] + 0.15, 0.85, ex[2] - 0.2); r.P.prov.push(cake);
    medalPlaque(r, 3.6, 0.97, -D / 2 + 0.6); r.exam = ex;
    // Folket: ett glatt sällskap vid långbordet i Öva; i Prov sitter de kvar men dämpade, och tre vid provbordet.
    const seats = [[-3.2, 1], [-2.56, -1], [-1.92, 1], [-1.28, -1], [-0.64, 1], [0, -1], [0.64, 1], [1.28, -1]];
    seats.forEach(([x, s], i) => place(r, guestLook(i), false, T[0] + x + 0.2, T[2] + s * 0.82, s > 0 ? Math.PI : 0, ['guest.leanTalk', 'guest.laugh', 'guest.toast', 'guest.listen'][i % 4], 'guest.seatedIdle', 'both'));
    [[0, 0.9], [1.6, 0.9], [4.7, 0.9]].forEach(([a, rr], i) => place(r, guestLook(i + 3), false, ex[0] + Math.sin(a) * rr, ex[2] + Math.cos(a) * rr, a + Math.PI, 'guest.seatedIdle', ['guest.armsCrossed', 'guest.leanTalk', 'guest.shrug'][i], 'prov'));
    r.speaker = place(r, SPEAKERS.host, true, ex[0] - 1.35, ex[2] + 0.2, 0.9, 'host.welcome', 'staff.listenTilt', 'both', 'content');
    r.focus = [1.2, 1.0, 0.6];
    r.L.ova.push(lamp('#ffc890', 6, 12, -0.5, H - 0.6, 0, r.g, 1.3), lamp('#ffc890', 3, 6, 3.6, 1.6, -D / 2 + 1, r.g));
    r.L.prov.push(spot('#ffd9a8', 70, ex[0] + 0.2, H - 0.1, ex[2] + 0.8, ex[0], 0.8, ex[2], 0.42, r.g, true), spot('#ffd9a8', 30, ex[0] - 1.6, H - 0.1, ex[2] + 0.9, ex[0] - 1.35, 1.2, ex[2] + 0.2, 0.28, r.g));
    r.sunI = { ova: 0.6, prov: 0.12 }; r.hemi = { ova: 0.75, prov: 0.18 }; }

  // == Gastronomiska teatern (alla tre): scen, strålkastare, publik i halvmörker ==
  { const r = makeRoom('teater'), [W, D, H] = ROOM_META.teater.size, S = shell(r, W, D, H, M_.pine, M_.oak, { sun: '#ffe8c8' });
    S.back.material = mat('#2a201a', 0.9);
    // Scenen: podiet, demoköket, ridåerna och trassen med strålkastare.
    const stageZ = -D / 2 + 2.2; add(r.g, box(9, 0.6, 4.2), M_.walnut, 0, 0.3, stageZ); add(r.g, box(9, 0.04, 4.2), M_.oak, 0, 0.62, stageZ);
    for (let i = 0; i < 3; i++) add(r.g, box(1.2, 0.2, 0.35), M_.walnut, -1.2 + i * 1.2, 0.1 + i * 0, stageZ + 2.25);
    add(r.g, box(3.4, 0.9, 0.8), M_.steel, -0.4, 1.07, stageZ - 0.9); add(r.g, box(3.46, 0.04, 0.86), M_.birch, -0.4, 1.53, stageZ - 0.9);
    for (let i = 0; i < 3; i++) add(r.g, cyl(0.12, 0.12, 0.01, 18), mat('#2a2421', 0.5), -1.5 + i * 0.7, 1.56, stageZ - 0.9);
    const curtain = mat('#6e2a24', 0.95); [-1, 1].forEach((s) => { for (let k = 0; k < 6; k++) add(r.g, cyl(0.16, 0.16, H - 0.8, 10), curtain, s * (4.6 - k * 0.24), (H - 0.8) / 2 + 0.6, stageZ - 1.9 + k * 0.06); }); add(r.g, box(9.6, 0.8, 0.3), curtain, 0, H - 0.6, stageZ - 1.7);
    const truss = add(r.g, box(10, 0.25, 0.25), M_.black, 0, H - 1.1, stageZ + 2.4); r.top.push(truss);
    const cans = []; [-3.6, -1.8, 0, 1.8, 3.6].forEach((x) => { const c = add(r.g, cyl(0.12, 0.16, 0.38, 12), M_.black, x, H - 1.4, stageZ + 2.4); c.rotation.x = 0.75; r.top.push(c); cans.push(glow(r.g, 0.6, '#fff0d0', 0.0, x, H - 1.55, stageZ + 2.25)); });
    r.cans = cans;
    // Lektern i mässing och trä, provplatsen i mitten av scenen med skylten.
    const ex = [1.4, 0.62, stageZ + 0.6]; add(r.g, box(0.6, 1.05, 0.45), M_.walnut, ex[0], 0.62 + 0.52, ex[2]); add(r.g, box(0.66, 0.04, 0.5), M_.brass, ex[0], 1.67, ex[2]); medalPlaque(r, ex[0], 1.2, ex[2] + 0.235); r.exam = ex;
    const spotDisc = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffe8c0', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending })); spotDisc.rotation.x = -Math.PI / 2; spotDisc.position.set(ex[0] - 0.2, 0.645, ex[2] + 0.1); r.g.add(spotDisc); r.disc = spotDisc;
    // Publiken: fem rader på läktare mot scenen, ryggen mot kameran.
    const rows = 5, perRow = 10, seatsAt = []; for (let j = 0; j < rows; j++) { const z = stageZ + 3.4 + j * 1.0, y = j * 0.28; if (j) add(r.g, box(W - 1, 0.28 * j, 1.0), M_.walnut, 0, 0.14 * j, z); for (let i = 0; i < perRow; i++) { const x = -4.5 + i * 1.0 + (j % 2) * 0.2; const ch = chairAt(r.g, x, z, Math.PI, mat('#6e2a24', 0.9)); ch.position.y = y; seatsAt.push([x, y, z, j, i]); } }
    seatsAt.forEach(([x, y, z, j, i], k) => { const w = hash(k, 11); if (w < 0.25) return; const f = place(r, guestLook(k), false, x, z, Math.PI, 'guest.seatedIdle', w > 0.85 ? 'guest.lean' : 'guest.seatedIdle', w > 0.82 ? 'both' : 'prov'); f.rig.root.position.y = y; f.y = y; });
    r.speaker = place(r, SPEAKERS.compere, true, ex[0] - 1.6, stageZ + 1.0, 0.25, 'host.introduce', 'host.point', 'both', 'content'); r.speaker.rig.root.position.y = 0.62; r.speaker.y = 0.62;
    r.focus = [0, 1.6, stageZ + 1.6];
    for (let i = 0; i < 2; i++) { const b = add(r.g, box(W, 0.4, 0.18), M_.glulam, 0, H - 0.2, -D / 2 + 1.0 + i * 2.2); r.top.push(b); }
    r.L.ova.push(lamp('#fff2dc', 9, 18, 0, H - 0.5, 0, r.g, 1.1), lamp('#fff2dc', 4, 10, 0, H - 1.5, stageZ, r.g, 1.2));
    r.L.prov.push(spot('#fff0d0', 160, ex[0] - 0.2, H - 1.4, stageZ + 2.4, ex[0] - 0.2, 0.62, ex[2] + 0.1, 0.22, r.g, true), spot('#ffd9a8', 70, -1.8, H - 1.4, stageZ + 2.4, ex[0] - 1.6, 1.6, stageZ + 1.0, 0.16, r.g), spot('#b8c4e0', 22, -3.6, H - 1.4, stageZ + 2.4, -0.4, 1.5, stageZ - 0.9, 0.35, r.g), lamp('#ff9a50', 4, 9, 0, 1.2, stageZ + 2.6, r.g, 1.3), lamp('#6a7aa0', 3, 12, 0, 4.5, stageZ + 7.5, r.g, 1.2));
    r.sunI = { ova: 1.2, prov: 0.0 }; r.hemi = { ova: 0.9, prov: 0.08 }; }

  // ---- lägen, vyer, porträtt ----
  let cur = 'bibliotek', mode = 'ova', view = 'near', medal = 'brons';
  const ctxs = {};
  function apply() {
    ROOMS.forEach((id) => { ROOM[id].g.visible = id === cur; });
    const r = ROOM[cur];
    r.L.ova.forEach((L) => { L.visible = mode === 'ova'; }); r.L.prov.forEach((L) => { L.visible = mode === 'prov'; });
    r.P.ova.forEach((p) => { p.visible = mode === 'ova'; }); r.P.prov.forEach((p) => { p.visible = mode === 'prov'; });
    if (r.plaque) r.plaque.color.set(MEDAL_TINT[medal] || MEDAL_TINT.brons);
    hemi.intensity = r.hemi[mode]; if (r.sun) r.sun.intensity = r.sunI ? r.sunI[mode] : 1;
    scene.background.set(mode === 'prov' ? '#0d0806' : '#140d09');
    r.top.forEach((o) => { o.visible = view === 'near'; });
    r.cut.forEach((w) => { const H = w.userData.h; if (w.isMesh) { w.scale.y = view === 'z' ? 1.1 / H : 1; w.position.y = (view === 'z' ? 1.1 : H) / 2; } else { w.scale.y = view === 'z' ? 1.1 / H : 1; } });
    if (r.disc) r.disc.material.opacity = mode === 'prov' ? 0.55 : 0; if (r.cans) r.cans.forEach((g) => { g.material.opacity = mode === 'prov' ? 0.9 : 0.25; });
    FIGS.forEach((f) => { if (f.room !== cur) return; f.rig.root.visible = f.when === 'both' || f.when === mode; });
  }
  function camPose(w, h) {
    const r = ROOM[cur], [fx, fy, fz] = r.focus, near = view === 'near';
    const dist = near ? 10 : 24, pitch = near ? 0.44 : 1.02, yaw = near ? 0.16 : 0.1, fov = 34;
    camera.fov = fov; camera.aspect = w / h; camera.updateProjectionMatrix();
    const cp = Math.cos(pitch); camera.position.set(fx + Math.sin(yaw) * cp * dist, fy + Math.sin(pitch) * dist, fz + Math.cos(yaw) * cp * dist); camera.lookAt(fx, fy, fz);
    // Dialogen ligger i nedre vänstra hörnet: bilden förskjuts så att provplatsen hamnar till höger om den.
    camera.setViewOffset(w, h, -w * 0.08, -h * 0.04, w, h);
  }
  function pose(t) {
    FIGS.forEach((f) => { if (f.room !== cur || !f.rig.root.visible) return; const id = mode === 'prov' ? f.provClip : f.clip; let sec = 2; try { sec = C.clipSeconds(id, 'calm') || 2; } catch (e) {} const smp = C.sampleClip(id, (t + f.ph) % sec, 'calm', {}); R.applyPose(f.rig, smp.pose); if (f.y) f.rig.root.position.y = f.y; });
    const r = ROOM[cur]; r.flames.forEach((g, i) => { const k = 1 + Math.sin(t * 9 + i * 2.1) * 0.08 + Math.sin(t * 23 + i) * 0.04; g.scale.set(0.5 * k, 0.5 * k, 1); });
  }
  function render(w, h, t) {
    if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w, h, false);
    camPose(w, h); pose(t); scene.updateMatrixWorld(true);
    FIGS.forEach((f) => { if (f.face && f.room === cur) f.face.update(camera); });
    renderer.render(scene, camera);
  }
  /** Porträttet för en talare, ur modellen, 256 × 256 med genomskinlig bakgrund. */
  function portrait(id, size = 256) {
    const pr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); pr.setSize(size, size); pr.outputColorSpace = THREE.SRGBColorSpace;
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#fff0dc', '#6a4a30', 0.9)); const k = new THREE.DirectionalLight('#ffe0b8', 1.7); k.position.set(2, 3, 3); sc.add(k); const rim = new THREE.DirectionalLight('#c8d4f0', 0.6); rim.position.set(-2, 2, -2); sc.add(rim);
    const rig = figure(SPEAKERS[id], true); sc.add(rig.root); const smp = C.sampleClip('staff.idle', 0.6, 'calm', {}); R.applyPose(rig, smp.pose); rig.root.rotation.y = -0.38;
    const face = F.attachFace(rig, 'content'); const hy = SPEAKERS[id].toque ? 1.72 : 1.62;
    const cam = new THREE.PerspectiveCamera(24, 1, 0.05, 20); cam.position.set(0.12, hy + 0.06, 1.45); cam.lookAt(0, hy, 0);
    rig.root.updateMatrixWorld(true); face.update(cam); pr.render(sc, cam); const url = pr.domElement.toDataURL('image/png'); pr.dispose(); return url;
  }
  apply();
  return {
    ROOM, FIGS, renderer, scene, camera,
    set(o2) { if (o2.room) cur = o2.room; if (o2.mode) mode = o2.mode; if (o2.view) view = o2.view; if (o2.medal) medal = o2.medal; apply(); },
    get state() { return { room: cur, mode, view, medal }; },
    render, portrait
  };
}
