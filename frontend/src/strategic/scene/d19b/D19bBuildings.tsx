// ORDER 404 Del 3 (Anders 2026-12-21, D19b v3) — ritade hus från D19b
// renderade i Three.js via translate.ts. Varje hus placeras på sitt
// OSM-fotavtryck. Orientering: modellens fasad (y=0 i D19b = +z i Three.js)
// vänds mot närmaste gata i kartdatan — regel, inte per-hus-justering.

import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { WORLD } from '../../content/world';
import type { Vec2Tuple } from '../../content/world';
import { useSimState } from '../../simulation/SimulationProvider';
import { eveningProgress } from '../../../sim/clock';
import { translateModel, modelXYBounds } from './translate';
import { MALTID, KYRKAN, GAST, TORGET_LONGHOUSE, HERRGARDEN, KVARNEN, KAFEHUSET, STATIONEN, type Model } from './models';

interface Placement {
  id: string;
  model: Model;
  // Om huset ska lysa på kvällen (öppet/bebott). Mörka hus (kyrkan,
  // kaféhuset-stängt) står kvar med släckta fönster.
  litAtEvening: boolean;
}

// Mappning OSM-id → D19b-modell. Håller ihop med OsmBuildings.D19B_HANDCRAFTED_IDS.
const PLACEMENTS: Placement[] = [
  { id: 'w193810975', model: MALTID,          litAtEvening: true  }, // Måltidens hus — öppet på kvällen
  { id: 'w869907961', model: KYRKAN,          litAtEvening: false }, // Kyrkan — mörk
  { id: 'w869907964', model: GAST,            litAtEvening: true  }, // Gästgivaregården — restaurang + hotell
  { id: 'w869907962', model: TORGET_LONGHOUSE, litAtEvening: false }, // Torgets långhus (kafé stängt)
  { id: 'w611766160', model: HERRGARDEN,      litAtEvening: true  }, // Herrgården Grythyttan — rum + möteslokaler
  { id: 'vw-qvarn',   model: KVARNEN,         litAtEvening: false }, // Grythytte Qvarn — stängt
  { id: 'w611766156', model: KAFEHUSET,       litAtEvening: false }, // Kaféhuset mittemot kvarnen (identitet obekräftad) — stängt
  { id: 'w870510841', model: STATIONEN,       litAtEvening: false }  // Gamla stationen — mörk
];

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

// ORDER 404 Del 3 iter 6 (Anders 2026-12-21 efter-rättelse): D19b-fönstren är
// MeshBasicMaterial som ignorerar scenens ljus. Vi interpolerar deras `.color`
// mellan `WINDOW_DARK` och `WINDOW_GLOW`. Multiplikatorn (2.3) håller färgen
// inom gamut efter ACES tone-mapping, så fönstren ser VARMGULA (#ffd68a) ut
// och inte brända-vita. Fönster-arean förstoras istället (2.6× panestorlek i
// translate.ts) så glödsyns på håll trots att färgen inte är överexponerad.
const WINDOW_DARK = new THREE.Color('#2a3a4f');
const WINDOW_GLOW = new THREE.Color('#ffd68a').multiplyScalar(2.3);

interface LitBuilding {
  placement: Placement;
  materials: THREE.MeshBasicMaterial[]; // alla fönster-material med userData.d19bLitWindow
}

export function D19bBuildings() {
  const { buildings, litList } = useMemo(() => {
    const byId = new Map(WORLD.buildings.map((b) => [b.id, b]));
    const root = new THREE.Group();
    root.name = 'd19b-buildings';
    const litList: LitBuilding[] = [];
    for (const place of PLACEMENTS) {
      const osm = byId.get(place.id);
      if (!osm) continue;
      const modelGroup = translateModel(place.model);
      const bounds = modelXYBounds(place.model);
      const mCx = (bounds.minX + bounds.maxX) / 2;
      const mCy = (bounds.minY + bounds.maxY) / 2;
      modelGroup.position.set(-mCx, 0, mCy);
      const outer = new THREE.Group();
      outer.name = `d19b-${place.id}`;
      const [ccx, ccz] = polygonCentre(osm.poly as [number, number][]);
      outer.position.set(ccx, 0, ccz);
      const dir = directionToNearestRoad(ccx, ccz);
      outer.rotation.y = dir !== null ? Math.PI / 2 - dir : 0;
      outer.add(modelGroup);
      root.add(outer);
      // Samla alla fönster-material för kvällsljuset.
      if (place.litAtEvening) {
        const mats: THREE.MeshBasicMaterial[] = [];
        outer.traverse((o) => {
          if (o.userData?.d19bLitWindow && (o as THREE.Mesh).material instanceof THREE.MeshBasicMaterial) {
            mats.push((o as THREE.Mesh).material as THREE.MeshBasicMaterial);
          }
        });
        litList.push({ placement: place, materials: mats });
      }
    }
    return { buildings: root, litList };
  }, []);

  // Kvällsljuset: tänd fönstren när eveningProgress är inom hemmens tändintervall.
  const sim = useSimState();
  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame(() => {
    const e = eveningProgress(sim);
    // Faktor 0 (dag) → 1 (full kväll). Ramp upp från e=0.05 till e=0.25
    // (nästan omedelbart när skymningen börjar), platå till e=0.8, ramp
    // ned till 0 vid e=0.95 (hemmen släcks för natten).
    let k = 0;
    if (e !== null) {
      if (e < 0.05) k = 0;
      else if (e < 0.25) k = (e - 0.05) / 0.2;
      else if (e < 0.8) k = 1;
      else if (e < 0.95) k = (0.95 - e) / 0.15;
      else k = 0;
    }
    for (const lb of litList) {
      for (const m of lb.materials) {
        tmp.copy(WINDOW_DARK).lerp(WINDOW_GLOW, k);
        m.color.copy(tmp);
      }
    }
    if (typeof document !== 'undefined' && litList.length > 0 && litList[0].materials.length > 0) {
      const m = litList[0].materials[0];
      document.body.dataset.d19bSampleColor = `${m.color.r.toFixed(2)},${m.color.g.toFixed(2)},${m.color.b.toFixed(2)}`;
    }
  });

  const ref = useRef<THREE.Group>(null);
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.dataset.d19bBuildings = String(PLACEMENTS.length);
      document.body.dataset.d19bLitMaterials = String(litList.reduce((s, b) => s + b.materials.length, 0));
    }
  }, [litList]);

  return <primitive ref={ref} object={buildings} />;
}
