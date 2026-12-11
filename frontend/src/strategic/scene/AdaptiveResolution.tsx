// ORDER 383 (Anders 2026-12-11) — adaptiv upplösning: sänk pixeltätheten när fps faller.
//
// Mätning i byn (reports/order383/toggles.json): baseline 20 fps, dpr=1 gav 21,4 (+1,4).
// Pixeltäthet var inte huvudbotten — scenen är CPU/geometri-bunden — men när fps dyker
// (nära krogen, under servicen eller vid tunga situationer) hjälper det ändå att sänka
// dpr från Retina (2) till 1 och spara 4× pixel-arbete. Hysteresis: dra ner när fps
// håller sig under LOW_FPS tre sekunder i rad, dra upp när fps håller sig över HIGH_FPS
// tre sekunder.
//
// Ritar inget; läser egen fps via useFrame och anropar gl.setPixelRatio.

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';

const LOW_FPS = 45;
const HIGH_FPS = 55;
const HOLD_S = 3;
const MIN_DPR = 1;
const MAX_DPR = 2;

export function AdaptiveResolution() {
  const { gl } = useThree();
  // Starta på browser-dpr (upp till MAX_DPR). I den sista läsningen spara dpr som state.
  const state = useRef({ dpr: Math.min(MAX_DPR, typeof window !== 'undefined' ? window.devicePixelRatio : 1), lowSince: 0, highSince: 0, lastT: 0, frames: 0, elapsed: 0 });

  useEffect(() => {
    // Startläge: använd browserns dpr (clamp mot MAX_DPR).
    const target = Math.min(MAX_DPR, typeof window !== 'undefined' ? window.devicePixelRatio : 1);
    gl.setPixelRatio(target);
    state.current.dpr = target;
  }, [gl]);

  useFrame((_, delta) => {
    const s = state.current;
    s.frames += 1;
    s.elapsed += delta;
    // Avläs fps i 500 ms-fönster, så siffran är stabil.
    if (s.elapsed < 0.5) return;
    const fps = s.frames / s.elapsed;
    s.frames = 0;
    s.elapsed = 0;
    const now = performance.now() / 1000;
    if (fps < LOW_FPS) {
      s.lowSince += 0.5;
      s.highSince = 0;
      if (s.lowSince >= HOLD_S && s.dpr > MIN_DPR) {
        const next = Math.max(MIN_DPR, s.dpr - 0.5);
        gl.setPixelRatio(next);
        s.dpr = next;
        s.lowSince = 0;
        if (typeof document !== 'undefined') document.body.dataset.adaptiveDpr = String(next);
        // eslint-disable-next-line no-console
        if (import.meta.env.DEV) console.log(`[AdaptiveResolution] ${fps.toFixed(1)} fps < ${LOW_FPS} → dpr ${next}`);
      }
    } else if (fps > HIGH_FPS) {
      s.highSince += 0.5;
      s.lowSince = 0;
      if (s.highSince >= HOLD_S && s.dpr < MAX_DPR) {
        const next = Math.min(MAX_DPR, s.dpr + 0.5);
        gl.setPixelRatio(next);
        s.dpr = next;
        s.highSince = 0;
        if (typeof document !== 'undefined') document.body.dataset.adaptiveDpr = String(next);
        // eslint-disable-next-line no-console
        if (import.meta.env.DEV) console.log(`[AdaptiveResolution] ${fps.toFixed(1)} fps > ${HIGH_FPS} → dpr ${next}`);
      }
    } else {
      s.lowSince = 0;
      s.highSince = 0;
    }
    s.lastT = now;
  });

  return null;
}
