// ORDER 404 Del 3 (Anders 2026-12-21, D19b v3) — ritade hus från D19b
// renderade i Three.js via translate.ts. Varje hus placeras på sitt
// OSM-fotavtryck (centroid + OBB-vinkel), så modellens fasad vänd mot
// gatan ligger rätt mot vägen. Hus som inte har ett specifikt OSM-id
// (campus-paviljongen, torgets gamla hus) skippas tills identiteten är
// bekräftad — D19b ritar dem ändå i leveransens kontrollbilder.

import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { WORLD } from '../../content/world';
import { translateModel, modelXYBounds } from './translate';
import { MALTID, KYRKAN, GAST, type Model } from './models';

interface Placement {
  id: string;
  model: Model;
  // Finjustering av modellens egen rotation (radianer) utöver OBB-vinkeln.
  // 0 = modellens +x följer OSM-polygonens längsta kant. Används när
  // modellens "fasad mot gatan" behöver vändas åt rätt håll.
  extraRotY?: number;
}

// Mappning OSM-id → D19b-modell. Håller ihop med OsmBuildings.D19B_HANDCRAFTED_IDS.
const PLACEMENTS: Placement[] = [
  { id: 'w193810975', model: MALTID },   // Måltidens hus / Sevillapaviljongen
  { id: 'w869907961', model: KYRKAN },   // Grythyttans Kyrka
  { id: 'w869907964', model: GAST }      // Grythyttans Gästgivaregård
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

// OBB (orientated bbox) från polygonens längsta kant. Samma logik som
// OsmBuildings.orientedBbox — kopierad här så vi slipper cirkulärt beroende.
function orientedBbox(poly: readonly (readonly [number, number])[]): {
  w: number; d: number; angle: number; centre: [number, number];
} {
  let bestLen = 0, angle = 0;
  for (let i = 1; i < poly.length; i++) {
    const dx = poly[i][0] - poly[i - 1][0];
    const dz = poly[i][1] - poly[i - 1][1];
    const l = Math.hypot(dx, dz);
    if (l > bestLen) { bestLen = l; angle = Math.atan2(dz, dx); }
  }
  const [cx, cz] = polygonCentre(poly);
  const cos = Math.cos(-angle), sin = Math.sin(-angle);
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
  for (const [x, z] of poly) {
    const u = (x - cx) * cos - (z - cz) * sin;
    const v = (x - cx) * sin + (z - cz) * cos;
    if (u < minU) minU = u; if (u > maxU) maxU = u;
    if (v < minV) minV = v; if (v > maxV) maxV = v;
  }
  return { w: maxU - minU, d: maxV - minV, angle, centre: [cx, cz] };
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
      // Flytta så D19b (mCx, mCy, 0) hamnar på origo (grupp-lokalt).
      modelGroup.position.set(-mCx, 0, mCy);
      // Yttergrupp: positionera på OSM-centroid och rotera efter OBB.
      const outer = new THREE.Group();
      outer.name = `d19b-${place.id}`;
      const obb = orientedBbox(osm.poly as [number, number][]);
      outer.position.set(obb.centre[0], 0, obb.centre[1]);
      // Three.js rotateY(θ) följer höger-hands-regeln kring +y. En OBB-vinkel
      // `atan2(dz, dx)` i xz-plan motsvarar rotation `-angle` kring +y så att
      // modellens +x följer OBB:s längsta kant.
      outer.rotation.y = -obb.angle;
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
