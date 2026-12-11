// ORDER 297 — byns fönster i kvällsljuset (Designs leverans Byn i kvällsljus,
// byKvall.js och villageEvening.ts LIGHTS/COLOURS). "Varje ljus som tänds
// eller släcks har en anledning i byn."
//   - Bostadshusen tänds i skymningen, var och en på sitt eget e
//     (LIGHTS.homes.on). Ett hus vars sällskap är ute (på väg, på krogen,
//     på väg hem; VillageLife, villageLive.outHomes) är släckt och tänds när
//     sällskapet är hemma igen. Sänggåendet släcker husen mot slutet
//     (LIGHTS.homes.bed). Teve i en del hus (tvShare).
//   - Måltidens hus och campus släcks medan studenterna går ut
//     (LIGHTS.school.off), en del kök sent (lateKitchen).
//   - Hotellets rum tänds när gästerna går upp (LIGHTS.hotelRooms).
//   - Krogarnas fönster: matsalen när krogen har öppet, köket också före
//     öppning och under städningen (venueLight.ts).
// Fönstren är husens egna, som OsmBuildings ritar dem (ORDER 323 §4,
// facadeWindowsOf): en rad per våning. Vår krog har rummets skal
// och egna fönster. Bara under servicen och kvällen.

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { VENUE_BUILDINGS } from '../../content/villagePlaces';
import { useSimState } from '../../simulation/SimulationProvider';
import { useCamera } from '../../camera/CameraContext';
import { CUT_BELOW, roofAt } from '../../village/roofBlend';
import { useWallCutIds } from './wallCut';
import { eveningProgress } from '../../../sim/clock';
import { useOpeningEvening } from '../../opening/openingStage';
import { venuesTonight, PLAYER_VENUE } from '../../../sim/village';
import { COLOURS, LIGHTS } from '../../village/villageEvening';
import { drawnOsmBuildings, FACADE_WINDOW, facadeWindowsOf, osmBuildingVolume } from '../OsmBuildings';
import { villageLive } from './villageLive';
import { venueLightTargets } from './venueLight';

type Vec2 = [number, number];
type Kind = 'home' | 'school' | 'rooms' | 'venue';
interface Win { x: number; y: number; z: number; ry: number; w: number; h: number; kind: Kind; owner: string; role: 'dining' | 'kitchen' | null; j: number; bid: string }

const HOME_KINDS = new Set(['house', 'residential', 'apartments', 'detached', 'terrace']);
// Byggnader av sorten 'yes' räknas som bostadshus på 40–320 m² (Designs byKvallPlats.js).
const YES_HOME_M2: [number, number] = [40, 320];
const RAMP_PER_S = 2.2;
const LIT_GAIN = { home: 2.2, venue: 2.8 };

const hash = (i: number, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function area(poly: Vec2[]): number {
  let a = 0;
  for (let i = 0; i < poly.length - 1; i++) a += poly[i][0] * poly[i + 1][1] - poly[i + 1][0] * poly[i][1];
  return Math.abs(a) / 2;
}

// ORDER 323 §4 — fönstren är husens egna (OsmBuildings facadeWindowsOf): samma
// ritade hus (drawnOsmBuildings, också delarna av ett hus med flera flyglar),
// samma väggar och samma platser som fönstren som ritas på dagen. Rutan ligger
// precis framför fönstrets låda (PANE_PROUD_M från lådans mitt). Förut lade
// kvällen egna rutor på de odelade OSM-polygonernas kanter, på fasta höjder
// (1,6 och 4,4 m), bredvid dagens fönster.
const PANE_PROUD_M = FACADE_WINDOW.depth / 2 + 0.012;

export function buildWindows(): Win[] {
  const list: Win[] = [];
  const venueOf = new Map(Object.entries(VENUE_BUILDINGS).map(([id, bid]) => [bid, id]));
  for (const b of drawnOsmBuildings()) {
    if (b.poly.length < 4) continue;
    const baseId = b.id.split('#')[0];
    const venue = venueOf.get(baseId);
    if (venue === PLAYER_VENUE) continue; // vårt rum har sitt skal och sina fönster
    const kind = b.kind ?? '';
    const poly = b.poly as Vec2[];
    const home = HOME_KINDS.has(kind) || (kind === 'yes' && area(poly) >= YES_HOME_M2[0] && area(poly) <= YES_HOME_M2[1]);
    const school = kind === 'university' || kind === 'school';
    if (!venue && !home && !school) continue;
    const vol = osmBuildingVolume(b);
    if (!vol) continue;
    const wins = facadeWindowsOf(vol);
    vol.geo.dispose();
    for (const w of wins) {
      let k: Kind;
      let role: 'dining' | 'kitchen' | null = null;
      if (venue) {
        if (w.storey === 0) { k = 'venue'; role = w.i === w.n - 1 ? 'kitchen' : 'dining'; }
        else if (venue === 'hotellets-matsal') k = 'rooms';
        else continue;
      } else k = home ? 'home' : 'school';
      const nx = Math.sin(w.rotY), nz = Math.cos(w.rotY);
      list.push({ x: w.pos[0] + nx * PANE_PROUD_M, y: w.pos[1], z: w.pos[2] + nz * PANE_PROUD_M, ry: w.rotY, w: w.w, h: w.h, kind: k, owner: venue ?? baseId, role, j: list.length, bid: b.id });
    }
  }
  return list;
}

function paneTexture(cols: number, rows: number): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#d8d0c4');
  g.addColorStop(1, '#ffffff');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#3a2a1e';
  x.fillRect(0, 0, 64, 5); x.fillRect(0, 59, 64, 5); x.fillRect(0, 0, 5, 64); x.fillRect(59, 0, 5, 64);
  for (let i = 1; i < cols; i++) x.fillRect((i * 64) / cols - 1.5, 0, 3, 64);
  for (let i = 1; i < rows; i++) x.fillRect(0, (i * 64) / rows - 1.5, 64, 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function VillageWindows() {
  const sim = useSimState();
  // ORDER 308 — under öppningen tänds ljusen efter manusets kväll (oppningManus EVENING).
  const opening = useOpeningEvening();
  const e = opening ?? eveningProgress(sim);
  const built = useMemo(() => {
    const all = buildWindows();
    const groups = { home: all.filter((w) => w.kind !== 'venue'), venue: all.filter((w) => w.kind === 'venue') };
    const geo = new THREE.PlaneGeometry(1, 1);
    const mats = { home: new THREE.MeshBasicMaterial({ map: paneTexture(2, 2) }), venue: new THREE.MeshBasicMaterial({ map: paneTexture(3, 2) }) };
    const off = new THREE.Color(COLOURS.windowOff);
    const dummy = new THREE.Object3D();
    const owners = [...new Set(all.filter((w) => w.kind === 'home').map((w) => w.owner))];
    const ownerIndex = new Map(owners.map((o, i) => [o, i]));
    const inst = (Object.keys(groups) as Array<keyof typeof groups>).map((k) => {
      const list = groups[k];
      const im = new THREE.InstancedMesh(geo, mats[k], Math.max(1, list.length));
      list.forEach((w, i) => {
        dummy.position.set(w.x, w.y, w.z);
        dummy.rotation.set(0, w.ry, 0);
        dummy.scale.set(w.w, w.h, 1);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        im.setColorAt(i, off);
      });
      im.count = list.length;
      // Varje fönster: sitt tändningsvärde, ton och regel.
      const meta = list.map((w, i) => {
        const n = ownerIndex.get(w.owner) ?? i;
        if (w.kind === 'home') {
          const tone = new THREE.Color(hash(n, 8) < LIGHTS.homes.tvShare ? COLOURS.tv : COLOURS.home[Math.floor(hash(n, 6) * 3)]);
          return { lit: w.j % 3 === 0 || hash(n * 7 + w.j, 9) > 0.35, on: lerp(LIGHTS.homes.on[0], LIGHTS.homes.on[1], hash(n, 11)), bed: lerp(LIGHTS.homes.bed[0], LIGHTS.homes.bed[1], hash(n, 12)), tone, c: 0 };
        }
        if (w.kind === 'school') {
          const late = hash(i, 32) < 0.12;
          return { lit: true, on: 0, bed: late ? LIGHTS.school.lateKitchen : lerp(LIGHTS.school.off[0], LIGHTS.school.off[1], hash(i, 31)), tone: new THREE.Color(COLOURS.home[1]), c: 0 };
        }
        if (w.kind === 'rooms') return { lit: hash(i, 35) > 0.3, on: lerp(LIGHTS.hotelRooms.on[0], LIGHTS.hotelRooms.on[1], hash(i, 33)), bed: lerp(LIGHTS.hotelRooms.off[0], LIGHTS.hotelRooms.off[1], hash(i, 34)), tone: new THREE.Color(COLOURS.home[2]), c: 0 };
        return { lit: true, on: 0, bed: 1, tone: new THREE.Color(COLOURS.venue), c: 0 };
      });
      // Det tända fönstrets färg: tonen förstärkt (krogar 2,8, hus 2,2).
      meta.forEach((m, i) => m.tone.multiplyScalar(list[i].kind === 'venue' ? LIT_GAIN.venue : LIT_GAIN.home));
      return { im, list, meta };
    });
    const group = new THREE.Group();
    inst.forEach((x) => group.add(x.im));
    return { group, inst, off, geo, mats, count: all.length };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') document.body.dataset.villageWindows = String(built.count);
    return () => { built.geo.dispose(); built.mats.home.map?.dispose(); built.mats.venue.map?.dispose(); built.mats.home.dispose(); built.mats.venue.dispose(); };
  }, [built]);

  const venues = useMemo(() => venuesTonight(sim), [sim.day.dayNumber]); // eslint-disable-line react-hooks/exhaustive-deps
  // ORDER 333 E — fönstren på husen som kapas vid krogens nivå (wallCut.ts) döljs när väggarna är kapade.
  const cut = useWallCutIds();
  const { actualRef } = useCamera();
  const hiddenKey = useRef('');
  // ORDER 382A (Anders 2026-12-10, provspelet 23 fps) — periodisk per-fönster-uppdatering
  // är dyr (3098 instanser). CPU-kostnaden syns direkt i mätningen. Begränsa till en
  // strypt takt när inget rör sig; strypningen följer avståndet:
  //   • village-vy (dist > 450): max 6 Hz, för rampning + stable state.
  //   • district (150–450): max 15 Hz.
  //   • street/room (< 150): full fart.
  // Dessutom hoppas iteration helt över när inget behöver uppdateras (ingen fönster-
  // meta är mitt i en ramp och e har inte flyttats nog för att trigga nya targets).
  const lastUpdateAt = useRef(0);
  const lastE = useRef(-1);
  const prevInEvening = useRef(false);

  useFrame((state) => {
    built.group.visible = e !== null;
    if (e === null) return;
    const hide = roofAt(actualRef.current.distance) < CUT_BELOW && cut.size > 0;
    const key = hide ? [...cut].join(',') : '';
    if (key !== hiddenKey.current) {
      hiddenKey.current = key;
      const dummy = new THREE.Object3D();
      for (const { im, list } of built.inst) {
        list.forEach((w, i) => {
          const gone = hide && cut.has(w.bid);
          dummy.position.set(w.x, w.y, w.z);
          dummy.rotation.set(0, w.ry, 0);
          dummy.scale.set(gone ? 0 : w.w, gone ? 0 : w.h, gone ? 0 : 1);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
        });
        im.instanceMatrix.needsUpdate = true;
      }
    }
    // Strypning per avstånd.
    const dist = actualRef.current.distance;
    const interval = dist > 450 ? 1 / 6 : dist > 150 ? 1 / 15 : 0;
    const now = state.clock.elapsedTime;
    if (interval > 0 && now - lastUpdateAt.current < interval) return;
    const dt = Math.max(0.016, now - lastUpdateAt.current);
    lastUpdateAt.current = now;
    // Kort-circuit: om e knappt rört sig och inga fönster är mitt i ramp → hoppa över.
    const eChanged = Math.abs(e - lastE.current) > 0.0005;
    const inEveningNow = sim.day.period === 'dinner';
    const periodChanged = inEveningNow !== prevInEvening.current;
    if (!eChanged && !periodChanged) {
      // Snabb check: finns någon ramp som pågår?
      let anyRamping = false;
      for (const { meta } of built.inst) {
        for (const m of meta) {
          if (m.c > 0.001 && m.c < 0.999) { anyRamping = true; break; }
        }
        if (anyRamping) break;
      }
      if (!anyRamping) return;
    }
    lastE.current = e;
    prevInEvening.current = inEveningNow;
    const out = new Set(villageLive().outHomes);
    const light: Record<string, { open: number; busy: number }> = {};
    const c = new THREE.Color();
    let lit = 0;
    for (const { im, list, meta } of built.inst) {
      list.forEach((w, i) => {
        const m = meta[i];
        let target = 0;
        if (w.kind === 'home') target = m.lit && e >= m.on && e < m.bed && !out.has(w.owner) ? 1 : 0;
        else if (w.kind === 'school') target = e < m.bed ? 1 : 0;
        else if (w.kind === 'rooms') target = m.lit && e >= m.on && e < m.bed ? 1 : 0;
        else {
          const v = light[w.owner] ?? (light[w.owner] = venueLightTargets(sim, w.owner, !!venues.find((x) => x.id === w.owner)?.open));
          target = w.role === 'kitchen' ? v.busy : v.open;
        }
        m.c = m.c < target ? Math.min(target, m.c + RAMP_PER_S * dt) : Math.max(target, m.c - RAMP_PER_S * dt);
        if (m.c > 0.5) lit++;
        im.setColorAt(i, c.copy(built.off).lerp(m.tone, m.c));
      });
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    if (typeof document !== 'undefined') document.body.dataset.villageWindowsLit = String(lit);
  });

  return <primitive object={built.group} />;
}
