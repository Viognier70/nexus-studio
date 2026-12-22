// ORDER 404 Del 3 (Anders 2026-12-21, D19b v3) — översättare som gör en
// Three.js-grupp av en D19b-modell. Varje primitiv i bygg.js har en
// motsvarighet här: box, gable, hip, pyr, slab, cyl, cone, mansard, tiles,
// beam, tree, lamp, parasol, stone, ball.
//
// Koordinatsystem: bygg.js använder x öster, y norr, z upp (meter). Three.js
// i det här projektet har y upp och xz som markplan där z pekar söderut.
// Mappning: (dx, dy, dz) → (dx, dz, -dy).

import * as THREE from 'three';
import type {
  Model, Part, BoxPart, GablePart, HipPart, PyrPart, SlabPart, CylPart,
  ConePart, MansardPart, TilesPart, BeamPart, TreePart, LampPart,
  ParasolPart, StonePart, BallPart, WinSpec
} from './models';

const UNKNOWN_COL = '#cdbfae';

function wallMat(color: string, unknown?: boolean): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: unknown ? UNKNOWN_COL : color,
    roughness: 0.82,
    metalness: 0,
    transparent: !!unknown,
    opacity: unknown ? 0.9 : 1
  });
}

function roofMat(color: string, unknown?: boolean): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: unknown ? UNKNOWN_COL : color,
    roughness: 0.74,
    metalness: 0,
    transparent: !!unknown,
    opacity: unknown ? 0.9 : 1
  });
}

const WIN_FRAME_COL = '#f4efe6';
function panelMat(frame?: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: frame || '#8e3b2a', roughness: 0.82, metalness: 0 });
}
function doorMat(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: '#4a3426', roughness: 0.85, metalness: 0 });
}
// shopMat ersattes av winGlassMat för kind='shop' (iter 5) så butiks-
// fönster också glöder på kvällen — behåller bara silver för
// metallsilverpaneler.
function silverMat(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: '#c9ccd1', roughness: 0.3, metalness: 0.6 });
}
// ORDER 406 Del 1 (Anders 2026-12-22): två delade material för D19b-fönster
// — ett "lit"-singleton som D19bBuildings uppdaterar en gång per speltimme
// (inte 175 gånger per bildruta), och ett "dark"-singleton för hus som
// aldrig lyser (kyrkan, kvarnen, kaféhuset, stationen, torgets kafé).
export const D19B_LIT_WINDOW_MAT = new THREE.MeshBasicMaterial({ color: '#2a3a4f' });
export const D19B_DARK_WINDOW_MAT = new THREE.MeshBasicMaterial({ color: '#2a3a4f' });
// Module-level tillstånd: `_currentLitMode` avgör vilket material
// winGlassMat() returnerar. Sätts av translateModel() innan rekursion.
let _currentLitMode = true;
function winGlassMat(): THREE.MeshBasicMaterial {
  return _currentLitMode ? D19B_LIT_WINDOW_MAT : D19B_DARK_WINDOW_MAT;
}

// ---------- Box ----------
// bygg.js box: [x..x+w] i x, [y..y+d] i y (norr), [z..z+h] i z (upp). Fasad = söder (y).
// Vi slår ihop fyra väggar + valfritt platt tak till en enda BufferGeometry
// per box (ORDER 404 Del 3 Anders 2026-12-21 FPS-iterering): färre draw calls.
// Fönster är separata plan (annan färg, PANE_PROUD-offset från väggen).
function makeBox(p: BoxPart): THREE.Group {
  const g = new THREE.Group();
  const z = p.z ?? 0;
  const mat = wallMat(p.col || '#bcb6a8', p.unknown);

  // Hörn i världskoord (D19b x,y → Three.js x,-z; D19b z → Three.js y).
  const x0 = p.x, x1 = p.x + p.w;
  const z0 = -p.y, z1 = -(p.y + p.d); // z0 > z1 (z1 norr, längre bort)
  const y0 = z, y1 = z + p.h;
  // Fyra väggar. CCW vertex-order från utsidan.
  const verts: number[] = [];
  const pushQuad = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) => {
    verts.push(...a, ...b, ...c, ...a, ...c, ...d);
  };
  // Söder: y=p.y (z=z0, nära kameran vid overhead view)
  pushQuad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]);
  // Norr: y=p.y+p.d (z=z1, bortre)
  pushQuad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]);
  // Öster: x=p.x+p.w
  pushQuad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]);
  // Väster: x=p.x
  pushQuad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]);
  // Tak (om inte noTop)
  if (!p.noTop) {
    pushQuad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  g.add(mesh);

  // Om toppen har annan färg än väggen, lägg en separat tak-skiva (annan
  // materialfärg). Boxens inbyggda topp är i väggfärg; lägg skivan precis
  // ovanpå så takfärgen syns.
  if (!p.noTop && p.top && p.top !== p.col) {
    const topMat = roofMat(p.top, p.unknown || p.topUnknown);
    const topGeo = new THREE.PlaneGeometry(p.w, p.d);
    const top = new THREE.Mesh(topGeo, topMat);
    top.rotation.x = -Math.PI / 2;
    top.position.set(p.x + p.w / 2, z + p.h + 0.005, -(p.y + p.d / 2));
    g.add(top);
  }

  // Hörnbräder (knutar): smala vita band i varje hörn — approximeras med
  // tunna boxar.
  if (p.corner) {
    const cm = new THREE.MeshStandardMaterial({ color: p.corner, roughness: 0.78, metalness: 0 });
    const t = 0.28, inset = 0.02;
    const corners: Array<[number, number]> = [
      [p.x, p.y], [p.x + p.w - t, p.y],
      [p.x, p.y + p.d - t], [p.x + p.w - t, p.y + p.d - t]
    ];
    for (const [cx, cy] of corners) {
      const cg = new THREE.BoxGeometry(t, p.h, t);
      const cmesh = new THREE.Mesh(cg, cm);
      cmesh.position.set(cx + t / 2 - inset, z + p.h / 2, -(cy + t / 2 - inset));
      g.add(cmesh);
    }
  }

  // Fönster per vägg
  const PANE_PROUD = 0.03;
  const addWall = (wins: WinSpec[] | undefined, wall: 'S' | 'N' | 'E' | 'W') => {
    if (!wins || wins.length === 0) return;
    for (const w of wins) {
      const [u, v, b, h, kind] = w;
      let pane: THREE.Mesh;
      const pg = new THREE.PlaneGeometry(b, h);
      let mat: THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
      let lit = false;
      if (kind === 'door') mat = doorMat();
      else if (kind === 'shop') { mat = winGlassMat(); lit = true; }
      else if (kind === 'panel') mat = panelMat(p.frame);
      else if (kind === 'silver') mat = silverMat();
      else if (kind === 'round' || kind === 'arch' || !kind) { mat = winGlassMat(); lit = true; }
      else { mat = winGlassMat(); lit = true; }
      // ORDER 404 Del 3 iter 6 (Anders 2026-12-21 efter-rättelse): lit-fönster
      // får en 2.6× större pane (var 1.3×). Större area kompenserar för att
      // vi sänker emissive-multiplikatorn (nu 2.3, var 6), så färgen inte
      // bränns ut till vitt. Större gula fält syns från byns vinkel.
      // Lit-fönster skalas upp 1.8× för synlighet på håll utan att
      // grannfönster överlappar (Herrgårdens S-rad: w=1.4 @ step=3.4 →
      // 1.8×=2.52 < 3.4 OK; Måltid plåtvägg: w=1.4 @ step=4.0 → OK).
      // ORDER 406 Del 2 (Anders 2026-12-22): höjt från 1.4 till 1.8 för
      // bättre glöd mot vita Herrgårdens fasad.
      const paneGeo = lit ? new THREE.PlaneGeometry(b * 1.8, h * 1.8) : pg;
      pane = new THREE.Mesh(paneGeo, mat);
      if (lit) pane.userData.d19bLitWindow = true;
      const yCentre = z + v + h / 2;
      if (wall === 'S') {
        // söder: fasad vid y=0, pekar mot -y (söder = -z i Three.js, +z av oss)
        // u från vänster (väster) sett utifrån = från +x sida? Byggnad står i D19b med fasad mot gatan söder. Från utsidan sett: vänster = väster (-x riktning... nej vänster = +x när du står söder om huset och tittar norrut) ... faktiskt bygg.js kommenterar "söder: vänster = väster" (dvs u=0 är västra kanten). Så u pekar i +x.
        pane.position.set(p.x + u + b / 2, yCentre, -(p.y - PANE_PROUD));
        // Normal pekar i -z (söder)
      } else if (wall === 'N') {
        pane.position.set(p.x + p.w - (u + b / 2), yCentre, -(p.y + p.d + PANE_PROUD));
        pane.rotation.y = Math.PI;
      } else if (wall === 'E') {
        pane.position.set(p.x + p.w + PANE_PROUD, yCentre, -(p.y + u + b / 2));
        pane.rotation.y = -Math.PI / 2;
      } else { // W
        pane.position.set(p.x - PANE_PROUD, yCentre, -(p.y + p.d - (u + b / 2)));
        pane.rotation.y = Math.PI / 2;
      }
      g.add(pane);
    }
  };
  addWall(p.win?.S, 'S');
  addWall(p.win?.N, 'N');
  addWall(p.win?.E, 'E');
  addWall(p.win?.W, 'W');

  return g;
}

// ---------- Gable (sadeltak) ----------
// nock längs x eller y. Två takfall + två gavlar.
function makeGable(p: GablePart): THREE.Group {
  const g = new THREE.Group();
  const ax = p.axis || 'x';
  const o = p.o ?? 0.5;
  const roof = roofMat(p.col || '#4b4744', p.unknown);
  const wall = wallMat(p.wall || p.col || '#bcb6a8', p.unknown);

  if (ax === 'x') {
    // Nock längs x: taket lutar i y-led. Nock vid y = y + d/2.
    const ridgeY = p.y + p.d / 2;
    const X0 = p.x - o, X1 = p.x + p.w + o, Y0 = p.y - o, Y1 = p.y + p.d + o;
    const z = p.z, zTop = p.z + p.h;
    // Södra takfallet: fyrhörning (X0,Y0,z)-(X1,Y0,z)-(X1,ridgeY,zTop)-(X0,ridgeY,zTop)
    const southRoof = makeQuadMesh(
      [X0, z, -Y0], [X1, z, -Y0], [X1, zTop, -ridgeY], [X0, zTop, -ridgeY], roof
    );
    const northRoof = makeQuadMesh(
      [X1, z, -Y1], [X0, z, -Y1], [X0, zTop, -ridgeY], [X1, zTop, -ridgeY], roof
    );
    g.add(southRoof, northRoof);
    // Gavlarna (triangeln i varje ände)
    const westGable = makeTriMesh(
      [p.x, z, -(p.y + p.d)], [p.x, z, -p.y], [p.x, zTop, -ridgeY], wall
    );
    const eastGable = makeTriMesh(
      [p.x + p.w, z, -p.y], [p.x + p.w, z, -(p.y + p.d)], [p.x + p.w, zTop, -ridgeY], wall
    );
    g.add(westGable, eastGable);
  } else {
    // Nock längs y: taket lutar i x-led.
    const ridgeX = p.x + p.w / 2;
    const X0 = p.x - o, X1 = p.x + p.w + o, Y0 = p.y - o, Y1 = p.y + p.d + o;
    const z = p.z, zTop = p.z + p.h;
    const westRoof = makeQuadMesh(
      [X0, z, -Y1], [X0, z, -Y0], [ridgeX, zTop, -Y0], [ridgeX, zTop, -Y1], roof
    );
    const eastRoof = makeQuadMesh(
      [X1, z, -Y0], [X1, z, -Y1], [ridgeX, zTop, -Y1], [ridgeX, zTop, -Y0], roof
    );
    g.add(westRoof, eastRoof);
    const southGable = makeTriMesh(
      [p.x, z, -p.y], [p.x + p.w, z, -p.y], [ridgeX, zTop, -p.y], wall
    );
    const northGable = makeTriMesh(
      [p.x + p.w, z, -(p.y + p.d)], [p.x, z, -(p.y + p.d)], [ridgeX, zTop, -(p.y + p.d)], wall
    );
    g.add(southGable, northGable);
  }
  return g;
}

// ---------- Hip (valmat tak) ----------
function makeHip(p: HipPart): THREE.Group {
  const g = new THREE.Group();
  const roof = roofMat(p.col || '#4b4744', p.unknown);
  const o = p.o ?? 0.5;
  const X0 = p.x - o, X1 = p.x + p.w + o, Y0 = p.y - o, Y1 = p.y + p.d + o;
  const z = p.z, zTop = p.z + p.h;
  const along = p.w >= p.d;
  if (along) {
    // Nock längs x. Två trianglar i ändarna + två trapetser i mitten.
    const r = (p.d + 2 * o) / 2;
    const aX = X0 + r, bX = X1 - r;
    const yMid = p.y + p.d / 2;
    const southRoof = makeQuadMesh(
      [X0, z, -Y0], [X1, z, -Y0], [bX, zTop, -yMid], [aX, zTop, -yMid], roof
    );
    const northRoof = makeQuadMesh(
      [X1, z, -Y1], [X0, z, -Y1], [aX, zTop, -yMid], [bX, zTop, -yMid], roof
    );
    const westRoof = makeTriMesh(
      [X0, z, -Y1], [X0, z, -Y0], [aX, zTop, -yMid], roof
    );
    const eastRoof = makeTriMesh(
      [X1, z, -Y0], [X1, z, -Y1], [bX, zTop, -yMid], roof
    );
    g.add(southRoof, northRoof, westRoof, eastRoof);
  } else {
    const r = (p.w + 2 * o) / 2;
    const aY = Y0 + r, bY = Y1 - r;
    const xMid = p.x + p.w / 2;
    const westRoof = makeQuadMesh(
      [X0, z, -Y1], [X0, z, -Y0], [xMid, zTop, -aY], [xMid, zTop, -bY], roof
    );
    const eastRoof = makeQuadMesh(
      [X1, z, -Y0], [X1, z, -Y1], [xMid, zTop, -bY], [xMid, zTop, -aY], roof
    );
    const southRoof = makeTriMesh(
      [X0, z, -Y0], [X1, z, -Y0], [xMid, zTop, -aY], roof
    );
    const northRoof = makeTriMesh(
      [X1, z, -Y1], [X0, z, -Y1], [xMid, zTop, -bY], roof
    );
    g.add(southRoof, northRoof, westRoof, eastRoof);
  }
  return g;
}

// ---------- Pyramid ----------
function makePyr(p: PyrPart): THREE.Group {
  const g = new THREE.Group();
  const mat = roofMat(p.col || '#4b4744', p.unknown);
  const apex: [number, number, number] = [p.x + p.w / 2, p.z + p.h, -(p.y + p.d / 2)];
  const SW: [number, number, number] = [p.x, p.z, -p.y];
  const SE: [number, number, number] = [p.x + p.w, p.z, -p.y];
  const NW: [number, number, number] = [p.x, p.z, -(p.y + p.d)];
  const NE: [number, number, number] = [p.x + p.w, p.z, -(p.y + p.d)];
  g.add(makeTriMesh(SW, SE, apex, mat));
  g.add(makeTriMesh(SE, NE, apex, mat));
  g.add(makeTriMesh(NE, NW, apex, mat));
  g.add(makeTriMesh(NW, SW, apex, mat));
  return g;
}

// ---------- Slab (lutande skiva) ----------
function makeSlab(p: SlabPart): THREE.Group {
  const g = new THREE.Group();
  const mat = roofMat(p.col || '#b8b4aa', p.unknown);
  const underMat = roofMat(p.under || p.col || '#8a857a', p.unknown);
  const th = p.th ?? 0.6;
  // Topp
  const top: [number, number, number][] = [
    [p.x, p.z0, -p.y],
    [p.x + p.w, p.z0, -p.y],
    [p.x + p.w, p.z1, -(p.y + p.d)],
    [p.x, p.z1, -(p.y + p.d)]
  ];
  if (!p.hideTop) {
    g.add(makeQuadMesh(top[0], top[1], top[2], top[3], mat));
  }
  // Undersida (vänd normal)
  const bot = top.map(([x, y, z]): [number, number, number] => [x, y - th, z]).slice().reverse() as [number, number, number][];
  g.add(makeQuadMesh(bot[0], bot[1], bot[2], bot[3], underMat));
  return g;
}

// ---------- Cylinder ----------
function makeCyl(p: CylPart): THREE.Group {
  const g = new THREE.Group();
  const z = p.z ?? 0;
  const mat = wallMat(p.col || '#bcb6a8', p.unknown);
  const geo = new THREE.CylinderGeometry(p.r, p.r, p.h, p.n || 18, 1, !!p.noTop);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(p.x, z + p.h / 2, -p.y);
  g.add(mesh);
  if (!p.noTop) {
    const topMat = roofMat(p.top || p.col || '#bcb6a8', p.unknown);
    const topGeo = new THREE.CircleGeometry(p.r, p.n || 18);
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.rotation.x = -Math.PI / 2;
    topMesh.position.set(p.x, z + p.h + 0.01, -p.y);
    g.add(topMesh);
  }
  // Fönsterrader (en krans av fönster per rad)
  if (p.rows) {
    const nSeg = p.n || 18;
    for (const [v, hh, frac, kind] of p.rows) {
      const segArc = (2 * Math.PI) / nSeg;
      const frameCol = p.frame || WIN_FRAME_COL;
      for (let k = 0; k < nSeg; k++) {
        if (p.skip?.includes(k)) continue;
        const a = (k + 0.5) * segArc;
        const seg = p.r * segArc;
        const b = seg * frac;
        let mat: THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
        let litCyl = false;
        if (kind === 'silver') mat = silverMat();
        else { mat = winGlassMat(); litCyl = true; }
        // Cyl-fönster (drum-rader) hålls på original-storlek. 2.6× som
        // för box skulle få grannar att överlappa — segArc=20°, seg-bredd
        // ≈2.8m → 2.6× pane 5m kolliderar in i båda granssegment; vertikala
        // rader står 0.4-0.9 m isär. Panes står orörda; glödfärgen räcker.
        const pg = new THREE.PlaneGeometry(b, hh);
        const pane = new THREE.Mesh(pg, mat);
        if (litCyl) pane.userData.d19bLitWindow = true;
        pane.position.set(
          p.x + (p.r + 0.04) * Math.cos(a),
          z + v + hh / 2,
          -p.y - (p.r + 0.04) * Math.sin(a) // y norr → -z söderut; Math.sin ger norra riktningar
        );
        // Rotera så normalen pekar UT från cylindern. OSM-pane normal
        // (cos(a), sin(a)) blir i Three.js (cos(a), 0, -sin(a)). För att
        // PlaneGeometry default normal (0,0,1) ska nå dit: rotateY(π/2+a).
        // Tidigare -a+π/2 var felaktig (normalen inåt — fönsterna renderade
        // back-face culled från utsidan, synliga bara från cylinderns insida).
        pane.rotation.y = Math.PI / 2 + a;
        g.add(pane);
        if (frameCol) { /* frame is drawn as material color — skip stroke */ }
      }
    }
  }
  return g;
}

// ---------- Cone ----------
function makeCone(p: ConePart): THREE.Group {
  const g = new THREE.Group();
  const mat = roofMat(p.col || '#d0a743', p.unknown);
  const geo = new THREE.ConeGeometry(p.r, p.h, p.n || 16);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(p.x, p.z + p.h / 2, -p.y);
  g.add(mesh);
  return g;
}

// ---------- Mansard (brutet tak) ----------
// Två ytor per sida: en brant nedre del (h1) + en flack övre del (h2).
function makeMansard(p: MansardPart): THREE.Group {
  const g = new THREE.Group();
  const roof = roofMat(p.col || '#4b4a4a', p.unknown);
  const wall = wallMat(p.wall || p.col || '#8e3b2a', p.unknown);
  const o = p.o ?? 0.4;
  const i = p.i ?? 1.2;
  const X0 = p.x - o, X1 = p.x + p.w + o;
  const Y0 = p.y - o, Y1 = p.y + p.d + o;
  const yMid = p.y + p.d / 2;
  const zb = p.z + p.h1, zt = zb + p.h2;
  // Södra nedre
  g.add(makeQuadMesh(
    [X0, p.z, -Y0], [X1, p.z, -Y0], [X1, zb, -(Y0 + i)], [X0, zb, -(Y0 + i)], roof
  ));
  // Södra övre (flackt)
  g.add(makeQuadMesh(
    [X0, zb, -(Y0 + i)], [X1, zb, -(Y0 + i)], [X1, zt, -yMid], [X0, zt, -yMid], roof
  ));
  // Norra nedre
  g.add(makeQuadMesh(
    [X1, p.z, -Y1], [X0, p.z, -Y1], [X0, zb, -(Y1 - i)], [X1, zb, -(Y1 - i)], roof
  ));
  // Norra övre
  g.add(makeQuadMesh(
    [X1, zb, -(Y1 - i)], [X0, zb, -(Y1 - i)], [X0, zt, -yMid], [X1, zt, -yMid], roof
  ));
  // Västra gavel (polygon)
  g.add(makePolyMesh(
    [
      [p.x, p.z, -(p.y + p.d)],
      [p.x, p.z, -p.y],
      [p.x, zb, -(p.y + i)],
      [p.x, zt, -yMid],
      [p.x, zb, -(p.y + p.d - i)]
    ],
    wall
  ));
  // Östra gavel
  g.add(makePolyMesh(
    [
      [p.x + p.w, p.z, -p.y],
      [p.x + p.w, p.z, -(p.y + p.d)],
      [p.x + p.w, zb, -(p.y + p.d - i)],
      [p.x + p.w, zt, -yMid],
      [p.x + p.w, zb, -(p.y + i)]
    ],
    wall
  ));
  return g;
}

// ---------- Tiles (glastakets färgade rutor) ----------
function makeTiles(p: TilesPart): THREE.Group {
  const g = new THREE.Group();
  const nx = p.nx ?? 12, ny = p.ny ?? 10;
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const c = p.cols[Math.floor(rnd() * p.cols.length)];
      const x0 = p.x + (p.w * i) / nx, x1 = p.x + (p.w * (i + 1)) / nx;
      const y0 = p.y + (p.d * j) / ny, y1 = p.y + (p.d * (j + 1)) / ny;
      const z0 = p.z0 + ((p.z1 - p.z0) * j) / ny;
      const z1 = p.z0 + ((p.z1 - p.z0) * (j + 1)) / ny;
      // ORDER 404 Del 3 iter 3 (Anders 2026-12-21): glastaket ogenomskinligt
      // igen med fotonas färger. Tornet syns genom att det är placerat så
      // det syns under takkanten (modellsändring i models.ts MALTID).
      const mat = new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.1, side: THREE.DoubleSide });
      g.add(makeQuadMesh(
        [x0, z0, -y0], [x1, z0, -y0], [x1, z1, -y1], [x0, z1, -y1], mat
      ));
    }
  }
  return g;
}

// ---------- Beam (lutande stolpe) ----------
function makeBeam(p: BeamPart): THREE.Group {
  const g = new THREE.Group();
  const mat = wallMat(p.col || '#a9472a', p.unknown);
  const from = new THREE.Vector3(p.x0, p.z0, -p.y0);
  const to = new THREE.Vector3(p.x1, p.z1, -p.y1);
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(p.wd / 2, p.wd / 2, len, 6);
  const mesh = new THREE.Mesh(geo, mat);
  // CylinderGeometry står upp i y. Rotera så den pekar längs `dir`.
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );
  mesh.quaternion.copy(quat);
  g.add(mesh);
  return g;
}

// ---------- Props ----------
function makeTree(p: TreePart): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(p.r * 0.1, p.r * 0.12, p.h * 0.6, 6),
    new THREE.MeshStandardMaterial({ color: '#6b4a32', roughness: 0.9 })
  );
  trunk.position.set(p.x, p.h * 0.3, -p.y);
  g.add(trunk);
  const foliage = new THREE.Mesh(
    new THREE.SphereGeometry(p.r, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#5c7d48', roughness: 0.78 })
  );
  foliage.position.set(p.x, p.h * 0.75, -p.y);
  g.add(foliage);
  return g;
}

function makeLamp(p: LampPart): THREE.Group {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 4.2, 6),
    new THREE.MeshStandardMaterial({ color: '#2b2622', roughness: 0.6 })
  );
  post.position.set(p.x, 2.1, -p.y);
  g.add(post);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 6),
    new THREE.MeshStandardMaterial({ color: '#3a2c20', roughness: 0.6, emissive: '#000' })
  );
  head.position.set(p.x, 4.2, -p.y);
  g.add(head);
  return g;
}

function makeParasol(p: ParasolPart): THREE.Group {
  const g = new THREE.Group();
  const r = p.r ?? 1.4;
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6),
    new THREE.MeshStandardMaterial({ color: '#6b5a48', roughness: 0.75 })
  );
  post.position.set(p.x, 1.2, -p.y);
  g.add(post);
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(r, 0.5, 10, 1, true),
    new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.7, side: THREE.DoubleSide })
  );
  canopy.position.set(p.x, 2.4 + 0.1, -p.y);
  g.add(canopy);
  if (p.table) {
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.04, 12),
      new THREE.MeshStandardMaterial({ color: '#a8713f', roughness: 0.8 })
    );
    table.position.set(p.x, 0.75, -p.y);
    g.add(table);
  }
  return g;
}

function makeStone(p: StonePart): THREE.Group {
  const g = new THREE.Group();
  const w = p.w ?? 0.6;
  const stone = new THREE.Mesh(
    new THREE.SphereGeometry(w, 6, 5),
    new THREE.MeshStandardMaterial({ color: '#8c8780', roughness: 0.95 })
  );
  stone.position.set(p.x, p.h / 2, -p.y);
  stone.scale.set(1, p.h / w, 0.8);
  g.add(stone);
  return g;
}

function makeBall(p: BallPart): THREE.Group {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(p.r, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#d7a24c', roughness: 0.4, metalness: 0.6 })
  );
  ball.position.set(p.x, p.z, -p.y);
  g.add(ball);
  if (p.spike) {
    const spike = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.4, 4),
      new THREE.MeshStandardMaterial({ color: '#d7a24c', roughness: 0.4, metalness: 0.6 })
    );
    spike.position.set(p.x, p.z + 0.7, -p.y);
    g.add(spike);
  }
  return g;
}

// ---------- Geometri-hjälpare ----------
function makeQuadMesh(
  a: [number, number, number], b: [number, number, number],
  c: [number, number, number], d: [number, number, number],
  mat: THREE.Material
): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  const verts = new Float32Array([
    ...a, ...b, ...c, ...a, ...c, ...d
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function makeTriMesh(
  a: [number, number, number], b: [number, number, number], c: [number, number, number],
  mat: THREE.Material
): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  const verts = new Float32Array([...a, ...b, ...c]);
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function makePolyMesh(pts: [number, number, number][], mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  const verts: number[] = [];
  // Fan triangulation från punkt 0
  for (let i = 1; i < pts.length - 1; i++) {
    verts.push(...pts[0], ...pts[i], ...pts[i + 1]);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

// ---------- Hela modellen ----------
export function translateModel(model: Model, lit: boolean = true): THREE.Group {
  _currentLitMode = lit;
  const g = new THREE.Group();
  for (const p of model.parts) {
    const obj = translatePart(p);
    if (obj) g.add(obj);
  }
  return g;
}

// ORDER 406 Del 1 (Anders 2026-12-22): LOD-byggnad. Returnerar en enkel
// extruderad box för modellen att visa på avstånd. Håller ned trianglarna
// drastiskt på byns 900 m-vy (där D19b-fönstren är sub-pixel ändå).
export function modelHeightBounds(model: Model): { minZ: number; maxZ: number } {
  let minZ = 0, maxZ = 0;
  for (const p of model.parts) {
    const z0 = ('z' in p && (p as { z?: number }).z != null) ? (p as { z: number }).z : 0;
    if (p.t === 'box') { const bh = (p as BoxPart).h; const zt = z0 + bh; if (zt > maxZ) maxZ = zt; }
    else if (p.t === 'gable' || p.t === 'hip' || p.t === 'pyr') { const ph = (p as { h: number }).h; const zt = z0 + ph; if (zt > maxZ) maxZ = zt; }
    else if (p.t === 'cyl') { const ch = (p as CylPart).h; const zt = z0 + ch; if (zt > maxZ) maxZ = zt; }
    else if (p.t === 'cone') { const ch = (p as ConePart).h; const zt = z0 + ch; if (zt > maxZ) maxZ = zt; }
    else if (p.t === 'slab') { const zt = Math.max((p as SlabPart).z0, (p as SlabPart).z1); if (zt > maxZ) maxZ = zt; }
  }
  return { minZ, maxZ };
}

export function buildLodProxy(model: Model, mainCol: string, roofCol: string): THREE.Group {
  const bounds = modelXYBounds(model);
  const hbounds = modelHeightBounds(model);
  const w = bounds.maxX - bounds.minX;
  const d = bounds.maxY - bounds.minY;
  const h = Math.max(0.5, hbounds.maxZ - hbounds.minZ);
  const g = new THREE.Group();
  g.name = 'd19b-lod-proxy';
  const wallHeight = Math.min(h * 0.75, h - 1.5);
  const wallGeo = new THREE.BoxGeometry(w, Math.max(0.5, wallHeight), d);
  const wallMesh = new THREE.Mesh(wallGeo, wallMat(mainCol));
  wallMesh.position.y = wallHeight / 2;
  g.add(wallMesh);
  // Enkel pyramidtak så silhuetten syns på håll
  const roofH = Math.max(0.5, h - wallHeight);
  const roofGeo = new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 0.7, roofH, 4);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat(roofCol));
  roofMesh.position.y = wallHeight + roofH / 2;
  roofMesh.rotation.y = Math.PI / 4;
  g.add(roofMesh);
  return g;
}

function translatePart(p: Part): THREE.Object3D | null {
  switch (p.t) {
    case 'box':     return makeBox(p);
    case 'gable':   return makeGable(p);
    case 'hip':     return makeHip(p);
    case 'pyr':     return makePyr(p);
    case 'slab':    return makeSlab(p);
    case 'cyl':     return makeCyl(p);
    case 'cone':    return makeCone(p);
    case 'mansard': return makeMansard(p);
    case 'tiles':   return makeTiles(p);
    case 'beam':    return makeBeam(p);
    case 'tree':    return makeTree(p);
    case 'lamp':    return makeLamp(p);
    case 'parasol': return makeParasol(p);
    case 'stone':   return makeStone(p);
    case 'ball':    return makeBall(p);
    default:        return null;
  }
}

// ---------- Modellens bbox ----------
export function modelXYBounds(model: Model): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const expand = (x: number, y: number) => {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  };
  for (const p of model.parts) {
    if ('x' in p && 'y' in p && 'w' in p && 'd' in p) {
      const bp = p as { x: number; y: number; w: number; d: number };
      expand(bp.x, bp.y);
      expand(bp.x + bp.w, bp.y + bp.d);
    } else if (p.t === 'cyl' || p.t === 'cone') {
      expand(p.x - p.r, p.y - p.r);
      expand(p.x + p.r, p.y + p.r);
    } else if (p.t === 'beam') {
      expand(p.x0, p.y0); expand(p.x1, p.y1);
    } else if ('x' in p && 'y' in p) {
      expand((p as { x: number }).x, (p as { y: number }).y);
    }
  }
  return { minX, maxX, minY, maxY };
}
