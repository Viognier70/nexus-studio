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
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimState } from '../../simulation/SimulationProvider';
import { AI_COMPETITORS } from '../../simulation/competitors';
import { WORLD_RAW_BUILDINGS } from '../../content/world';
import { calendarFor } from '../../../sim/calendar';
import { VILLAGE } from '../../../sim/balance';
import { useCamera } from '../../camera/CameraContext';
import { subscribeVillageLive, villageLive } from './villageLive';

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
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2c1e15';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#f0cd82';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, c.width - 6, c.height - 6);
  ctx.fillStyle = '#f0cd82';
  ctx.font = 'bold 48px Figtree, sans-serif';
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
    const signGeom = new THREE.PlaneGeometry(6, 1.5);
    return { bodyGeom, headGeom, bodyMat, headMat, signGeom };
  }, []);

  interface RivalEntry {
    id: string;
    name: string;
    centre: [number, number];
    reputation: number;
    figuresGroup: THREE.Group;
    figures: THREE.Group[]; // pool, max MAX_QUEUE
    sign: THREE.Mesh;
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

      const texture = makeSignTexture(label);
      const sign = new THREE.Mesh(resources.signGeom, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, side: THREE.DoubleSide, transparent: true }));
      sign.position.set(centre[0], 7, centre[1]);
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
      e.sign.geometry.dispose?.();
      (e.sign.material as THREE.Material)?.dispose?.();
    }
    resources.bodyGeom.dispose();
    resources.headGeom.dispose();
    resources.signGeom.dispose();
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
    // Uppdatera köns storlek direkt mot THREE.Group (ingen React re-render).
    for (const e of entries) {
      const liveN = live.inside[e.id] ?? live.arrived[e.id];
      const queueSize = liveN !== undefined
        ? Math.min(MAX_QUEUE, Math.max(0, Math.round(liveN)))
        : Math.min(MAX_QUEUE, Math.max(0, Math.round(e.reputation * MAX_QUEUE)));
      for (let i = 0; i < MAX_QUEUE; i++) {
        e.figures[i].visible = shouldShow && i < queueSize;
      }
      e.sign.visible = shouldShow;
    }
  });

  return <primitive object={root} />;
}
