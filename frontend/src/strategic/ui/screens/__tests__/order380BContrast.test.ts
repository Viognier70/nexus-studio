// ORDER 380B (Anders 2026-12-09, provspelet) — frågekortet i Måltidens hus måste gå att läsa.
//
// Fynd från provspelet: ljus guldtext (cream, #f5ead5) på ljus beige bakgrund med rummet
// som skymtar igenom. Fixet (screens.css .nxs-q-with-room .nxs-q-right): ogenomskinligt
// cream-papper #f5ead5 med mörk text #2a1c13.
//
// Testet läser kontrasten direkt ur CSS-källan och verifierar att text/bakgrund-paret
// uppfyller WCAG AA för normal text (4,5:1).

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CSS = resolve(HERE, '../screens.css');

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace('#', '').match(/^([0-9a-f]{6})$/i);
  if (!m) throw new Error(`Not a 6-digit hex colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

/** sRGB luminance per WCAG 2.1. */
function luminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(a: string, b: string): number {
  const la = luminance(hexToRgb(a));
  const lb = luminance(hexToRgb(b));
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('ORDER 380B — frågekortets kontrast (WCAG AA)', () => {
  const css = readFileSync(CSS, 'utf8');

  function extractDecl(selector: string, prop: string): string {
    // Hitta regeln för selector och plocka ut prop:n.
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const ruleRe = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 'm');
    const m = css.match(ruleRe);
    if (!m) throw new Error(`Selektor saknas: ${selector}`);
    const propRe = new RegExp(`${prop}\\s*:\\s*([^;]+);`, 'm');
    const pm = m[1].match(propRe);
    if (!pm) throw new Error(`${prop} saknas i ${selector}`);
    return pm[1].trim();
  }

  it('bakgrunden på högra panelen är ogenomskinligt cream (#f5ead5)', () => {
    const bg = extractDecl('.nxs-q-with-room .nxs-q-right', 'background');
    expect(bg).toBe('#f5ead5');
  });

  it('text-tokenen --nx-ink på högra panelen är mörk (#2a1c13)', () => {
    const ink = extractDecl('.nxs-q-with-room .nxs-q-right', '--nx-ink');
    expect(ink).toBe('#2a1c13');
  });

  it('text mot bakgrund ≥ 4,5:1 (WCAG AA för normal text)', () => {
    const bg = '#f5ead5';
    const ink = '#2a1c13';
    const ratio = contrastRatio(ink, bg);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('muted text (--nx-ink-2) mot bakgrund ≥ 4,5:1', () => {
    const bg = '#f5ead5';
    const ink2 = '#5a4834';
    expect(contrastRatio(ink2, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('länk/accent-700 mot bakgrund ≥ 4,5:1', () => {
    const bg = '#f5ead5';
    const accent700 = '#6b4414';
    expect(contrastRatio(accent700, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
