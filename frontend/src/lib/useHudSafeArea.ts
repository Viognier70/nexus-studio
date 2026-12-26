// ORDER 408 städ (Anders 2026-12-26) — mät faktisk höjd + bredd av de två
// HUD-elementen (`.gb-topright` + `.gb-topleft`) och den lodräta menyraden
// (`.nx-menu-rail` vid ≥1200 px) och publicera som CSS-variabler på :root.
// Löser problemet med hårdkodat `--hud-top: 250px` som underskattade mobil-
// klockans höjd (237 px) och överskattade desktop-dator.
//
// Variablerna skrivs av denna hook; `.nx-safe-area`-klassen i system.css
// konsumerar dem direkt. Hooken registrerar en ResizeObserver för att
// uppdatera värdena när HUD-innehållet ändras (t.ex. vid period-byte då
// servicekällans klocka växer eller när dagsmärket byter text).

import { useEffect } from 'react';

const MIN_HUD_TOP_PX = 80;
const HUD_PADDING_PX = 12;
const RAIL_PADDING_PX = 12;

function measureAndApply(): void {
  if (typeof document === 'undefined') return;
  const topRight = document.querySelector('.gb-topright') as HTMLElement | null;
  const topLeft = document.querySelector('.gb-topleft') as HTMLElement | null;
  const menuRail = document.querySelector('.nx-menu-rail') as HTMLElement | null;
  let maxBottom = MIN_HUD_TOP_PX;
  for (const el of [topRight, topLeft]) {
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 4) continue;
    if (r.bottom > maxBottom) maxBottom = r.bottom;
  }
  const hudTop = Math.ceil(maxBottom + HUD_PADDING_PX);
  let railLeft = 0;
  let railBottom = 0;
  if (menuRail) {
    const r = menuRail.getBoundingClientRect();
    if (r.width > 4) {
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const leftDist = r.right; // menyraden sitter till vänster: vi behöver reservera dess högerkant
      const bottomDist = vh - r.top; // vågrät meny nederst: reservera från viewport bottom till raderns överkant
      // Om menyraden sitter till vänster (vänstra halvan av viewporten):
      if (r.left < vw / 2 && r.width < vw / 2) {
        railLeft = Math.ceil(leftDist + RAIL_PADDING_PX);
      }
      // Om menyraden sitter nedanför (vågrät, längs nederkanten):
      if (r.top > vh / 2) {
        railBottom = Math.ceil(bottomDist + RAIL_PADDING_PX);
      }
    }
  }
  const root = document.documentElement;
  root.style.setProperty('--hud-top', `${hudTop}px`);
  root.style.setProperty('--rail-left', `${railLeft}px`);
  root.style.setProperty('--rail-bottom', `${railBottom}px`);
  // Spara senast mätt för testerna
  document.body.dataset.hudTopMeasured = String(hudTop);
  document.body.dataset.railLeftMeasured = String(railLeft);
  document.body.dataset.railBottomMeasured = String(railBottom);
}

export function useHudSafeArea(): void {
  useEffect(() => {
    measureAndApply();
    const obs = new ResizeObserver(() => measureAndApply());
    const topRight = document.querySelector('.gb-topright');
    const topLeft = document.querySelector('.gb-topleft');
    const menuRail = document.querySelector('.nx-menu-rail');
    for (const el of [topRight, topLeft, menuRail]) if (el) obs.observe(el);
    window.addEventListener('resize', measureAndApply);
    const mut = new MutationObserver(() => measureAndApply());
    mut.observe(document.body, { childList: true, subtree: true });
    return () => {
      obs.disconnect();
      mut.disconnect();
      window.removeEventListener('resize', measureAndApply);
    };
  }, []);
}
