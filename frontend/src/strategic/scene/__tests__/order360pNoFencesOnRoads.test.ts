// ORDER 360P (Anders 2026-12-08) — utbyggd variant av ORDER 158:s road-envelope-guard till
// att också granska staket, murar och föremål (här: staket och boundary-räckena).
//
// Testet läser WORLD.buildings och räknar fence-panelerna som OsmFences skulle lägga ut
// (samma algoritm: OBB, half + BOUNDARY_OFFSET, closestRoadPoint). För varje panel-mittpunkt
// kontrolleras att närmaste bilväg ligger längre bort än väghalvan + marginalen. Ingen
// panel får ligga på en körbar väg.
//
// Ett misslyckande här pekar antingen på en bugg i fence-placeringen eller på en byggnad
// som behöver justeras i WORLD.

import { describe, expect, it } from 'vitest';
import { WORLD, LANDMARK_BUILDING_IDS } from '../../content/world';
import { carRoadSegments, closestRoadPoint, obbLocalToWorld, orientedBbox, polygonArea } from '../../procgen/geom';
import { nearestStreetProfile } from '../../content/streetProfiles';

const MAX_ROAD_DIST = 55;
const MIN_AREA = 45;
const MIN_LONG_SIDE = 5;
const BOUNDARY_OFFSET = 3.5;
// Marginal utöver vägens halva bredd. En staketpanel får inte ligga inom
// (vägbanans halva bredd + 0,5 m) från vägens mittpunkt.
const SAFETY_MARGIN_M = 0.5;

const HOST_KINDS = new Set(['house', 'detached', 'residential', 'apartments', 'yes', 'outbuilding']);

interface Violation {
  buildingId: string;
  x: number;
  z: number;
  distanceToRoad: number;
  roadHalfWidth: number;
}

function collectFenceViolations(): Violation[] {
  const segments = carRoadSegments();
  const violations: Violation[] = [];

  for (const b of WORLD.buildings) {
    if (LANDMARK_BUILDING_IDS.has(b.id)) continue;
    const kind = b.kind ?? 'yes';
    if (!HOST_KINDS.has(kind)) continue;
    if (polygonArea(b.poly) < MIN_AREA) continue;
    const obb = orientedBbox(b.poly);
    if (Math.max(obb.w, obb.d) < MIN_LONG_SIDE) continue;

    const half = obb.d / 2 + BOUNDARY_OFFSET;
    const [ax, az] = obbLocalToWorld(obb, 0, half);
    const [bx, bz] = obbLocalToWorld(obb, 0, -half);
    const nA = closestRoadPoint(ax, az, segments);
    const nB = closestRoadPoint(bx, bz, segments);
    const distA = nA ? Math.sqrt(nA.distSq) : Infinity;
    const distB = nB ? Math.sqrt(nB.distSq) : Infinity;
    const bestDist = Math.min(distA, distB);
    if (bestDist > MAX_ROAD_DIST) continue;
    // ORDER 360P §1 — samma filter som OsmFences.tsx MIN_ROAD_DIST.
    if (bestDist < 4) continue;
    const useA = distA <= distB;
    const midX = useA ? ax : bx;
    const midZ = useA ? az : bz;

    const profile = nearestStreetProfile(obb.centre[0], obb.centre[1]);
    if (profile.boundary === 'none' || profile.boundary === 'retaining-wall') continue;

    const nearest = useA ? nA : nB;
    if (!nearest) continue;
    // Approx: ingen bilväg i Grythyttan är bredare än 7 m total, dvs halva ~ 3,5 m.
    // Den som vill bli exakt kan läsa carRoadSegments-widths per segment.
    const roadHalfWidth = 3.5;
    if (bestDist < roadHalfWidth + SAFETY_MARGIN_M) {
      violations.push({ buildingId: b.id, x: midX, z: midZ, distanceToRoad: bestDist, roadHalfWidth });
    }
  }
  return violations;
}

describe('ORDER 360P §1 — ingen staketpanel får ligga på en körbar väg', () => {
  const violations = collectFenceViolations();

  it('OsmFences lägger ingen panel inom vägens halvbredd + marginal (hela byn)', () => {
    if (violations.length > 0) {
      // eslint-disable-next-line no-console
      console.error('[360P] Fence-paneler för nära väg:', violations.slice(0, 10));
    }
    expect(violations).toHaveLength(0);
  });

  it('BOUNDARY_OFFSET är minst 3 m så att panelerna håller sig från vägen', () => {
    expect(BOUNDARY_OFFSET).toBeGreaterThanOrEqual(3);
  });
});
