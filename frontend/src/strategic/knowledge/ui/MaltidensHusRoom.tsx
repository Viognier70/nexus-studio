// ORDER 370A (Anders 2026-12-09) — scenen bakom dialogen i Måltidens hus.
//
// Monterar D13a:s imperativa three.js-scen (scene/d13Rum.ts) som bakgrund till
// `MaltidensHusDialog`. Får `pavilion` (för rum), `mode` (för ljus — Öva/Prov)
// och `medal` (för mässingsskylten i Prov) som props. En egen canvas tar hela
// skärmen; dialogen renderas ovanpå och tar hand om händelser.
//
// Reducerad rörelse: scenen monteras men renderas bara en gång. Figurerna står
// i sin ursprungspose och inget pulserar. En spelare som inte vill ha rörelse
// ser rummet som en stillbild.

import { useEffect, useRef } from 'react';
import { createRooms, type MedalTintId, type RoomId, type RoomsHandle } from '../../scene/d13Rum';
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion';
import type { MedalLevelId, PavilionKey } from '../../types';

const PAVILION_TO_ROOM: Record<PavilionKey, RoomId> = {
  maltidbiblioteket: 'bibliotek',
  metodkoket: 'metodkok',
  stensota: 'stensota',
  kalastorget: 'kalastorg',
  gastronomiskateatern: 'teater'
};

const MEDAL_TO_TINT: Record<MedalLevelId, MedalTintId> = {
  brons: 'brons',
  silver: 'silver',
  guld: 'guld',
  platina: 'platina'
};

interface Props {
  pavilion: PavilionKey;
  mode: 'practice' | 'exam';
  medal?: MedalLevelId | null;
}

export function MaltidensHusRoom({ pavilion, mode, medal }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<RoomsHandle | null>(null);
  const reduced = usePrefersReducedMotion();

  // Bygg scenen en gång. Återanvänd handle vid propsändringar.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    try {
      const h = createRooms(canvas, {
        initialRoom: PAVILION_TO_ROOM[pavilion] ?? 'bibliotek',
        initialMode: mode === 'exam' ? 'prov' : 'ova',
        initialMedal: medal ? MEDAL_TO_TINT[medal] : 'brons'
      });
      handleRef.current = h;
      // Rita en gång direkt (så att stillbilden står där även utan rörelse).
      const draw = () => {
        if (disposed) return;
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(16, Math.floor(rect.width));
        const hi = Math.max(16, Math.floor(rect.height));
        h.render(w, hi, performance.now() / 1000);
      };
      draw();
      let frame = 0;
      if (!reduced) {
        const loop = () => {
          if (disposed) return;
          draw();
          frame = requestAnimationFrame(loop);
        };
        frame = requestAnimationFrame(loop);
      }
      // Omrita när fönstret ändrar storlek, också under reduced motion.
      const onResize = () => draw();
      window.addEventListener('resize', onResize);
      return () => {
        disposed = true;
        if (frame) cancelAnimationFrame(frame);
        window.removeEventListener('resize', onResize);
        try { h.renderer.dispose(); } catch { /* idempotent */ }
      };
    } catch (err) {
      // WebGL-fallback: utan context går scenen inte att bygga. Lämna canvasen tom
      // (CSS-bakgrunden tar över) — dialogen måste ändå fungera.
      // eslint-disable-next-line no-console
      console.warn('[MaltidensHusRoom] scene build failed:', err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rum, läge och medalj uppdateras via handle utan att bygga om scenen.
  useEffect(() => {
    const h = handleRef.current;
    if (!h) return;
    h.set({
      room: PAVILION_TO_ROOM[pavilion] ?? 'bibliotek',
      mode: mode === 'exam' ? 'prov' : 'ova',
      medal: medal ? MEDAL_TO_TINT[medal] : 'brons'
    });
  }, [pavilion, mode, medal]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="maltidens-hus-room"
      data-pavilion={pavilion}
      data-mode={mode}
      data-medal={medal ?? ''}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none'
      }}
    />
  );
}
