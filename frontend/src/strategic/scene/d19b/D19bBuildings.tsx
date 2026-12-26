// ORDER 404 Del 3 (Anders 2026-12-21, D19b v3) — ritade hus från D19b
// renderade i Three.js via translate.ts. Varje hus placeras på sitt
// OSM-fotavtryck. Orientering: modellens fasad (y=0 i D19b = +z i Three.js)
// vänds mot närmaste gata i kartdatan — regel, inte per-hus-justering.

import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { WORLD } from '../../content/world';
import type { Vec2Tuple } from '../../content/world';
import { useSimState } from '../../simulation/SimulationProvider';
import { eveningProgress, clockMinutes } from '../../../sim/clock';
import { translateModel, modelXYBounds, buildLodProxy, D19B_LIT_WINDOW_MAT, D19B_DARK_WINDOW_MAT } from './translate';
import { MALTID, KYRKAN, GAST, TORGET_LONGHOUSE, HERRGARDEN, KVARNEN, STATIONEN, type Model } from './models';

interface Placement {
  id: string;
  model: Model;
  // Om huset ska lysa på kvällen (öppet/bebott). Mörka hus (kyrkan,
  // kaféhuset-stängt) står kvar med släckta fönster.
  litAtEvening: boolean;
  // LOD-proxy-färger (vägg + tak). Används när kameran är långt bort — se
  // ORDER 406 Del 1. LOD-byggnaden ritas som en enkel box + pyramidtak.
  lodWall: string;
  lodRoof: string;
  // ORDER 408 Del 2 (Anders 2026-12-26): manuell placering istället för
  // OSM-centroid + nearest-road-rotation. Används när huset ska följa ett
  // geografiskt läge som inte är en OSM-byggnadspolygon (t.ex. kvarnens
  // dammlucka vid älven). `yaw` ersätter outer.rotation.y helt.
  override?: { x: number; z: number; yaw: number };
}

// Mappning OSM-id → D19b-modell. Håller ihop med OsmBuildings.D19B_HANDCRAFTED_IDS.
const PLACEMENTS: Placement[] = [
  { id: 'w193810975', model: MALTID,          litAtEvening: true,  lodWall: '#ebe7df', lodRoof: '#cf9b3d' }, // Måltidens hus
  { id: 'w869907961', model: KYRKAN,          litAtEvening: false, lodWall: '#d9d2c4', lodRoof: '#8a7a5a' }, // Kyrkan
  { id: 'w869907964', model: GAST,            litAtEvening: true,  lodWall: '#94392c', lodRoof: '#8d8a85' }, // Gästgivaregården
  { id: 'w869907962', model: TORGET_LONGHOUSE, litAtEvening: false, lodWall: '#8a3a2c', lodRoof: '#7d7a76' }, // Torgets långhus
  { id: 'w611766160', model: HERRGARDEN,      litAtEvening: true,  lodWall: '#f1eee6', lodRoof: '#6d655d' }, // Herrgården
  // Kvarn-komplexet (kvarn + dammlucka + gångbro + kafé) placeras manuellt
  // vid älvens mittlinje. Rotation sätter model lokala x-axeln längs älvens
  // flödesriktning (ca SW), så dammluckan (model y=15) hamnar i vattnet.
  // ORDER 408 Del 2: flyttad 36 m från OSM-centroid (547.7, 38.9) till
  // (591, 23.5) + roterad -2.34 rad (-134°).
  { id: 'vw-qvarn',   model: KVARNEN,         litAtEvening: false, lodWall: '#8a3a2c', lodRoof: '#4a3a2c',
    override: { x: 591, z: 23.5, yaw: -2.34 } },
  { id: 'w870510841', model: STATIONEN,       litAtEvening: false, lodWall: '#94392c', lodRoof: '#55504b' }  // Gamla stationen
];

// ORDER 406 Del 1 (Anders 2026-12-22): LOD-tröskel. När kameran är längre
// bort än LOD_SWAP_DISTANCE visas en enkel box+pyramid istället för hela
// D19b-modellen. På byn 900m-vyn är D19b-fönstren sub-pixel — ingen förlust.
const LOD_SWAP_DISTANCE = 280;

function polygonCentre(poly: readonly (readonly [number, number])[]): [number, number] {
  let cx = 0, cz = 0, n = 0;
  for (let i = 0; i < poly.length - 1; i++) {
    cx += poly[i][0];
    cz += poly[i][1];
    n++;
  }
  return n === 0 ? [0, 0] : [cx / n, cz / n];
}

// Riktning från (cx, cz) till närmaste punkt på närmaste väg (radianer, atan2).
function directionToNearestRoad(cx: number, cz: number): number | null {
  let best = { dist: Infinity, dir: 0 };
  for (const r of WORLD.roads) {
    for (let i = 1; i < r.poly.length; i++) {
      const [x1, z1] = r.poly[i - 1] as Vec2Tuple;
      const [x2, z2] = r.poly[i] as Vec2Tuple;
      const dx = x2 - x1, dz = z2 - z1;
      const len2 = dx * dx + dz * dz;
      if (len2 < 0.001) continue;
      const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cz - z1) * dz) / len2));
      const px = x1 + t * dx, pz = z1 + t * dz;
      const d = Math.hypot(px - cx, pz - cz);
      if (d < best.dist) {
        best = { dist: d, dir: Math.atan2(pz - cz, px - cx) };
      }
    }
  }
  return best.dist > 300 ? null : best.dir;
}

// ORDER 404 Del 3 iter 6: D19b-fönstren är MeshBasicMaterial som ignorerar
// scenens ljus. Vi interpolerar deras `.color` mellan `WINDOW_DARK` och
// `WINDOW_GLOW`. Multiplikatorn (2.3) håller färgen inom gamut efter ACES
// tone-mapping — varmgula (#ffd68a), inte brända-vita.
// ORDER 406 Del 1 (Anders 2026-12-22): alla lysande hus delar D19B_LIT_WINDOW_MAT
// (singleton i translate.ts). D19bBuildings uppdaterar materialets color en
// gång per speltimme istället för per bildruta — 175 → 1 ops/frame när timmen
// inte ändras, 175 → 0 ops/frame alltid (vi sätter EN materialfärg).
const WINDOW_DARK = new THREE.Color('#2a3a4f');
const WINDOW_GLOW = new THREE.Color('#ffd68a').multiplyScalar(2.3);
const WINDOW_TMP = new THREE.Color();

function litFactor(e: number | null): number {
  if (e === null) return 0;
  if (e < 0.05) return 0;
  if (e < 0.25) return (e - 0.05) / 0.2;
  if (e < 0.8) return 1;
  if (e < 0.95) return (0.95 - e) / 0.15;
  return 0;
}

export function D19bBuildings() {
  // Säkerställ dark-material alltid är mörkt (behövs om Hot Reload ersätter färgen).
  D19B_DARK_WINDOW_MAT.color.copy(WINDOW_DARK);

  const { buildings, lods } = useMemo(() => {
    const byId = new Map(WORLD.buildings.map((b) => [b.id, b]));
    const root = new THREE.Group();
    root.name = 'd19b-buildings';
    const lods: THREE.LOD[] = [];
    let litCount = 0;
    for (const place of PLACEMENTS) {
      const osm = byId.get(place.id);
      if (!osm) continue;
      const modelGroup = translateModel(place.model, place.litAtEvening);
      const bounds = modelXYBounds(place.model);
      const mCx = (bounds.minX + bounds.maxX) / 2;
      const mCy = (bounds.minY + bounds.maxY) / 2;
      modelGroup.position.set(-mCx, 0, mCy);

      // LOD: full modell nära, enkel box+pyramid på håll.
      const lodProxy = buildLodProxy(place.model, place.lodWall, place.lodRoof);
      lodProxy.position.set(-mCx, 0, mCy);
      const lod = new THREE.LOD();
      lod.autoUpdate = true;
      lod.addLevel(modelGroup, 0);
      lod.addLevel(lodProxy, LOD_SWAP_DISTANCE);
      lod.userData.d19bLodId = place.id;

      const outer = new THREE.Group();
      outer.name = `d19b-${place.id}`;
      // ORDER 408 Del 2 (Anders 2026-12-26): override tar över OSM-centroid +
      // nearest-road-rotation för hus vars rätta geografiska läge inte är en
      // OSM-polygon (t.ex. kvarnen vid älven).
      if (place.override) {
        outer.position.set(place.override.x, 0, place.override.z);
        outer.rotation.y = place.override.yaw;
      } else {
        const [ccx, ccz] = polygonCentre(osm.poly as [number, number][]);
        outer.position.set(ccx, 0, ccz);
        const dir = directionToNearestRoad(ccx, ccz);
        outer.rotation.y = dir !== null ? Math.PI / 2 - dir : 0;
      }
      outer.add(lod);
      root.add(outer);
      lods.push(lod);
      if (place.litAtEvening) {
        modelGroup.traverse((o) => { if (o.userData?.d19bLitWindow) litCount++; });
      }
    }
    if (typeof document !== 'undefined') {
      document.body.dataset.d19bBuildings = String(PLACEMENTS.length);
      document.body.dataset.d19bLitMaterials = String(litCount);
    }
    return { buildings: root, lods };
  }, []);

  // LOD behöver manuell update(camera) per frame. ~8 LODs, trivial kostnad.
  const camera = useThree((s) => s.camera);
  const lodProbePos = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    for (const lod of lods) lod.update(camera);
    if (typeof document !== 'undefined' && lods.length > 0) {
      const l0 = lods[0];
      document.body.dataset.d19bLodLevel = String(l0.getCurrentLevel());
      document.body.dataset.d19bLodDist = camera.position.distanceTo(l0.getWorldPosition(lodProbePos)).toFixed(0);
    }
  });

  // Kvällsljuset: EN shared material, uppdaterad bara när spelklockans
  // timme har förändrats (eller när evening-ramp ändras tillräckligt).
  const sim = useSimState();
  const lastHourRef = useRef<number>(-1);
  useFrame(() => {
    const hour = Math.floor(clockMinutes(sim) / 60);
    if (hour === lastHourRef.current) return; // snabb exit — 0 ops/frame när timmen står still
    lastHourRef.current = hour;
    const k = litFactor(eveningProgress(sim));
    WINDOW_TMP.copy(WINDOW_DARK).lerp(WINDOW_GLOW, k);
    D19B_LIT_WINDOW_MAT.color.copy(WINDOW_TMP);
    if (typeof document !== 'undefined') {
      const c = D19B_LIT_WINDOW_MAT.color;
      document.body.dataset.d19bSampleColor = `${c.r.toFixed(2)},${c.g.toFixed(2)},${c.b.toFixed(2)}`;
    }
  });

  const ref = useRef<THREE.Group>(null);
  // Hot Reload-skydd: när komponenten (av-)monteras, släpp inte gemensamma material.
  useEffect(() => () => undefined, []);

  return <primitive ref={ref} object={buildings} />;
}
