// ORDER 404 Del 3 (Anders 2026-12-21, D19b v3) — ritade hus från D19b
// renderade i Three.js via translate.ts. Varje hus placeras på sitt
// OSM-fotavtryck. Orientering: modellens fasad (y=0 i D19b = +z i Three.js)
// vänds mot närmaste gata i kartdatan — regel, inte per-hus-justering.

import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { WORLD } from '../../content/world';
import type { Vec2Tuple } from '../../content/world';
import { translateModel, modelXYBounds } from './translate';
import { MALTID, KYRKAN, GAST, TORGET_LONGHOUSE, type Model } from './models';

interface Placement {
  id: string;
  model: Model;
}

// Mappning OSM-id → D19b-modell. Håller ihop med OsmBuildings.D19B_HANDCRAFTED_IDS.
const PLACEMENTS: Placement[] = [
  { id: 'w193810975', model: MALTID },         // Måltidens hus / Sevillapaviljongen
  { id: 'w869907961', model: KYRKAN },         // Grythyttans Kyrka
  { id: 'w869907964', model: GAST },           // Grythyttans Gästgivaregård
  { id: 'w869907962', model: TORGET_LONGHOUSE } // Torgets långhus (Guldkringlan-husen)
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
// Returnerar null om inga vägar finns inom 300 m.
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

export function D19bBuildings() {
  const buildings = useMemo(() => {
    const byId = new Map(WORLD.buildings.map((b) => [b.id, b]));
    const root = new THREE.Group();
    root.name = 'd19b-buildings';
    for (const place of PLACEMENTS) {
      const osm = byId.get(place.id);
      if (!osm) continue;
      const modelGroup = translateModel(place.model);
      // Centrera modellens xy-bbox på OSM-polygonens centroid.
      const bounds = modelXYBounds(place.model);
      const mCx = (bounds.minX + bounds.maxX) / 2;
      const mCy = (bounds.minY + bounds.maxY) / 2;
      modelGroup.position.set(-mCx, 0, mCy);
      const outer = new THREE.Group();
      outer.name = `d19b-${place.id}`;
      const [ccx, ccz] = polygonCentre(osm.poly as [number, number][]);
      outer.position.set(ccx, 0, ccz);
      // Orienteringsregel (Anders 2026-12-21): modellens fasad (y=0 i D19b,
      // +z i Three.js efter konvertering) vänds mot närmaste gata. Vi räknar
      // riktningen från centroid till närmaste road-segment och roterar
      // gruppen så modellens +z-lokal (fasadens normal) pekar åt det hållet.
      //
      // Three.js rotateY(θ) applicerat på (0, 0, 1) → (sin(θ), 0, cos(θ)).
      // Vi vill att det ska matcha (cos(dir), 0, sin(dir)). Alltså θ = π/2 − dir.
      const dir = directionToNearestRoad(ccx, ccz);
      outer.rotation.y = dir !== null ? Math.PI / 2 - dir : 0;
      outer.add(modelGroup);
      root.add(outer);
    }
    return root;
  }, []);

  const ref = useRef<THREE.Group>(null);
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.dataset.d19bBuildings = String(PLACEMENTS.length);
    }
  }, []);

  return <primitive ref={ref} object={buildings} />;
}
