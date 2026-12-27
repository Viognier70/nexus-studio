// ORDER 411 Del B (Anders 2026-12-27) — AI-konkurrenterna syns vid sina
// hus: en kö av gästfigurer + en tavla med kvällens pris.
//
// Rendering med imperative THREE.Group (samma pattern som VillageVenues
// för lampor/trucks) för att undvika de-mount/re-mount av React-children
// som orsakar "element detached"-flimmer i startskärmens klicktest.
//
// Beslut 2026-12-27: AI_COMPETITORS är krogar i hus (Kvarnkrogen,
// Prästgatans krog, Bergsmansöl, Torgets vinkällare) — inte vagnar.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimState } from '../../simulation/SimulationProvider';
import { AI_COMPETITORS } from '../../simulation/competitors';
import { WORLD_RAW_BUILDINGS } from '../../content/world';
import { calendarFor } from '../../../sim/calendar';
import { VILLAGE } from '../../../sim/balance';
import { useCamera } from '../../camera/CameraContext';
import { subscribeVillageLive, villageLive } from './villageLive';
import { readabilityScale } from '../../util/readability';

const SHOW_FROM_M = 20;
const SHOW_UNTIL_M = 1200;
const MAX_QUEUE = 12;

function centroid(poly: readonly (readonly [number, number])[]): [number, number] {
  let x = 0;
  let z = 0;
  for (const [px, pz] of poly) { x += px; z += pz; }
  return [x / poly.length, z / poly.length];
}

function priceForClass(businessClass: string): number {
  const map: Record<string, string> = {
    kvarterskrogen: 'torgkrogen',
    gästgiveriet: 'hotellets-matsal',
    ölkrogen: 'pizzeria-grytan',
    vinbaren: 'sjoboden',
    foodtrucken: 'grillvagnen'
  };
  const defaultId = map[businessClass] ?? 'torgkrogen';
  const rival = VILLAGE.rivals.find((r) => r.id === defaultId);
  return rival?.billSek ?? 180;
}

function makeSignTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Ljust gyllene bakgrund så skylten syns mot både ljusa fält och mörka tak.
  ctx.fillStyle = '#f0cd82';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#2c1e15';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
  ctx.fillStyle = '#2c1e15';
  ctx.font = 'bold 96px Figtree, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function RivalDisplays() {
  const sim = useSimState();
  const { actualRef } = useCamera();
  const { camera, size } = useThree();
  const live = useSyncExternalStore(subscribeVillageLive, villageLive, villageLive);
  const root = useMemo(() => new THREE.Group(), []);
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  // Figur-geometri och material delas mellan alla rivaler.
  const resources = useMemo(() => {
    const bodyGeom = new THREE.CylinderGeometry(0.24, 0.28, 1.4, 8);
    const headGeom = new THREE.SphereGeometry(0.2, 10, 8);
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#c89977', roughness: 0.9 });
    const headMat = new THREE.MeshStandardMaterial({ color: '#e8c8a2', roughness: 0.8 });
    return { bodyGeom, headGeom, bodyMat, headMat };
  }, []);

  interface RivalEntry {
    id: string;
    name: string;
    centre: [number, number];
    reputation: number;
    figuresGroup: THREE.Group;
    figures: THREE.Group[]; // pool, max MAX_QUEUE
    sign: THREE.Sprite;     // ORDER 411d: Sprite i stället för Plane — alltid mot kameran
  }

  const entries = useMemo<RivalEntry[]>(() => {
    const out: RivalEntry[] = [];
    for (const c of AI_COMPETITORS) {
      const b = WORLD_RAW_BUILDINGS.find((x) => x.id === c.buildingId);
      if (!b) continue;
      const centre = centroid(b.poly);
      const priceSek = priceForClass(c.businessClass);
      const label = `${c.name} · ${priceSek} kr`;

      // Figurer: pool av MAX_QUEUE figurer, visas/döljs beroende på kö-storlek.
      const figuresGroup = new THREE.Group();
      figuresGroup.name = `rival-figures-${c.id}`;
      const figures: THREE.Group[] = [];
      for (let i = 0; i < MAX_QUEUE; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(resources.bodyGeom, resources.bodyMat);
        body.position.y = 0.9;
        const head = new THREE.Mesh(resources.headGeom, resources.headMat);
        head.position.y = 1.85;
        g.add(body, head);
        g.position.set(centre[0] - 2 + (i % 4) * 0.95, 0, centre[1] + 6 + Math.floor(i / 4) * 0.9);
        g.visible = false;
        figuresGroup.add(g);
        figures.push(g);
      }
      root.add(figuresGroup);

      // ORDER 411d (Anders 2026-12-27) — Sprite i stället för Plane. Sprites
      // är alltid vända mot kameran och scale.setScalar styr världsstorleken.
      // På byn-nivån (660 m) skalar vi upp med readabilityScale i useFrame.
      const texture = makeSignTexture(label);
      const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, toneMapped: false, transparent: true, sizeAttenuation: true, depthTest: false, depthWrite: false }));
      sign.position.set(centre[0], 10, centre[1]);
      // ORDER 411d (Anders 2026-12-27) — grundstorlek 60 × 15 m så skylten
      // syns på byn-vyn (660 m) utan att gömmas bakom byggnader
      // (depthTest: false sätter sprite till alltid-framför).
      sign.scale.set(60, 15, 1);
      sign.renderOrder = 10;
      sign.name = `rival-sign-${c.id}`;
      root.add(sign);

      out.push({ id: c.id, name: c.name, centre, reputation: c.reputation, figuresGroup, figures, sign });
    }
    return out;
    // Resources + root byggs en gång; AI_COMPETITORS är konstant.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root, resources]);

  // Rensa upp när komponenten unmountar.
  useEffect(() => () => {
    for (const e of entries) {
      const mat = e.sign.material as THREE.SpriteMaterial;
      mat.map?.dispose();
      mat.dispose();
    }
    resources.bodyGeom.dispose();
    resources.headGeom.dispose();
    resources.bodyMat.dispose();
    resources.headMat.dispose();
  }, [entries, resources]);

  // Varje bildruta: uppdatera synligheten (via actualRef.distance) och
  // kö-storleken per konkurrent.
  const cal = calendarFor(sim.day.dayNumber);
  // Visa köer under service-dag och efter att spelet är igång. På
  // startskärmen är businessClass null — vi kräver att intro är igång
  // ELLER att businessClass är satt.
  const gameStarted = !!(sim.introduction || (sim.economy && sim.economy.businessClass));
  const shouldShow = visible && cal.isServiceDay && gameStarted;

  useFrame(() => {
    const d = actualRef.current.distance;
    const want = d >= SHOW_FROM_M && d <= SHOW_UNTIL_M;
    if (want !== visibleRef.current) {
      visibleRef.current = want;
      setVisible(want);
    }
    // ORDER 411d (Anders 2026-12-27) — tavlorna och figurerna skalas upp på
    // byn-nivån (660m) så de syns i skärmbilderna. Samma mönster som
    // VillageVenues glow-sprites och VillageLabels.
    // Måttlig uppskalning — grundstorleken (60 × 15 m) är redan stor nog på
    // byn-vyn; vi höjer bara lite på långa avstånd så den inte krymper ur bild.
    const scale = readabilityScale(d, { rampStart: 150, rampEnd: 1200, maxScale: 2 });
    // Uppdatera köns storlek + skala direkt mot THREE.Group.
    for (const e of entries) {
      const liveN = live.inside[e.id] ?? live.arrived[e.id];
      const queueSize = liveN !== undefined
        ? Math.min(MAX_QUEUE, Math.max(0, Math.round(liveN)))
        : Math.min(MAX_QUEUE, Math.max(0, Math.round(e.reputation * MAX_QUEUE)));
      for (let i = 0; i < MAX_QUEUE; i++) {
        e.figures[i].visible = shouldShow && i < queueSize;
        e.figures[i].scale.setScalar(scale);
      }
      e.sign.visible = shouldShow;
      // Behåll Sprite-aspektförhållandet 60:15 (texturens 1024:256 = 4:1).
      e.sign.scale.set(60 * scale, 15 * scale, 1);
      // Lyft tavlan högre på långt avstånd så den inte faller under
      // byggnaden/figurerna när den skalats upp.
      e.sign.position.y = 12 + scale * 5;
    }
    // ORDER 411d DEV — spegla state till body.dataset så playwright kan verifiera.
    if (typeof document !== 'undefined') {
      document.body.dataset.rivalN = String(entries.length);
      document.body.dataset.rivalShow = shouldShow ? '1' : '0';
      document.body.dataset.rivalD = String(Math.round(d));
      document.body.dataset.rivalScale = scale.toFixed(1);
      document.body.dataset.rivalVisible = String(entries.filter((x) => x.sign.visible).length);
      document.body.dataset.rivalCal = cal.isServiceDay ? '1' : '0';
      document.body.dataset.rivalGame = gameStarted ? '1' : '0';
      // Projicera varje skylt till skärmkoordinater för att verifiera synlighet.
      const vec = new THREE.Vector3();
      const proj = entries.map((e) => {
        vec.copy(e.sign.position).project(camera);
        const sx = Math.round((vec.x + 1) * size.width / 2);
        const sy = Math.round((-vec.y + 1) * size.height / 2);
        const inFront = vec.z < 1;
        return `${e.id.slice(4, 10)}:${sx},${sy}${inFront ? '' : 'B'}`;
      });
      document.body.dataset.rivalProj = proj.join('|');
    }
  });

  return <primitive object={root} />;
}
