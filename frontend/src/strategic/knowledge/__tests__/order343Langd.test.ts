// ORDER 343 (C) + ORDER 350 (M6) — alternativens längd i paviljongsbanken.
//
// Provspelet 2026-11-04 fynd 1: det längsta svaret var rätt i 5 av 5
// frågor på Kalastorget och i 7 av 8 i Metodköket. Konstitutionen
// (ORDER 100) förbjuder att provet mäter memorisering ensamt, och
// längdmönstret gör precis det — spelaren kan läsa av svaret utan att
// förstå frågan.
//
// Testet läser samma text spelet läser (bank.text.<lang>.json direkt,
// samma filer som `questionBank.ts:36-38` importerar) och kräver per
// paviljong och språk:
//   - Det längsta alternativet är rätt i högst 30 % av frågorna (M6 del 1).
//   - Det kortaste alternativet är rätt i högst 30 % av frågorna (M6 del 1).
//   - Det rätta alternativet är minst 1,5 gånger så långt som snittet
//     av felsvaren i högst 20 % av frågorna (M6 del 2, ORDER 350).
//   - Varje fråga har samma antal alternativ som innan (4, från
//     OPTIONS_PER_QUESTION i balance.ts).
//
// Vid delning (två eller fler alternativ lika långa) delas poängen
// jämnt mellan dem — samma räkning som `frontend/scripts/order343-
// langd.mjs` använder i `fore.json` och `efter.json`. Håller mätning
// och test synliga mot samma räkneregel (CLAUDE.md "Mätningar mot det
// de beskriver").

import { describe, expect, it } from 'vitest';
import bankMeta from '../../content/questions/bank.meta.json';
import bankTextEn from '../../content/questions/bank.text.en.json';
import bankTextSv from '../../content/questions/bank.text.sv.draft.json';
import { OPTIONS_PER_QUESTION } from '../../../sim/balance';

type Meta = { questions: { id: string; pavilion: string; level: string; correctIndex: number }[] };
type TextFile = { texts: Record<string, { options: string[] }> };

const MAX_LONGEST_CORRECT_RATE = 0.3;
const MAX_SHORTEST_CORRECT_RATE = 0.3;
const MAX_HIGH_RATIO_RATE = 0.2;
const RATIO_THRESHOLD = 1.5;

const bank = bankMeta as Meta;
const texts: Record<'sv' | 'en', TextFile> = {
  sv: bankTextSv as TextFile,
  en: bankTextEn as TextFile
};

function size(s: string): number {
  return s.trim().length;
}

function perPavilion(level: 'brons' | 'silver' = 'brons'): Record<string, { id: string; correctIndex: number }[]> {
  // ORDER 350A: filtrera på nivå = 'brons' som förut (M6 i ORDER 350 pekar explicit på
  // bronsprovet / provspelet 2026-11-04). ORDER 350R (Anders 2026-12-06): när `level = 'silver'`
  // gäller M6 också silverfrågorna som införts för Metodköket.
  const out: Record<string, { id: string; correctIndex: number }[]> = {};
  for (const q of bank.questions) {
    if (q.level !== level) continue;
    (out[q.pavilion] ??= []).push({ id: q.id, correctIndex: q.correctIndex });
  }
  return out;
}

function rateLongestCorrect(questions: { id: string; correctIndex: number }[], lang: 'sv' | 'en'): number {
  let sum = 0;
  for (const { id, correctIndex } of questions) {
    const opts = texts[lang].texts[id].options.map(size);
    const max = Math.max(...opts);
    if (opts[correctIndex] !== max) continue;
    const tied = opts.filter((l) => l === max).length;
    sum += 1 / tied;
  }
  return sum / Math.max(1, questions.length);
}

function rateHighRatio(questions: { id: string; correctIndex: number }[], lang: 'sv' | 'en'): number {
  let sum = 0;
  for (const { id, correctIndex } of questions) {
    const opts = texts[lang].texts[id].options.map(size);
    const correctLen = opts[correctIndex];
    const wrongLens = opts.filter((_, i) => i !== correctIndex);
    const wrongAvg = wrongLens.reduce((a, b) => a + b, 0) / Math.max(1, wrongLens.length);
    if (correctLen >= RATIO_THRESHOLD * wrongAvg) sum += 1;
  }
  return sum / Math.max(1, questions.length);
}

function rateShortestCorrect(questions: { id: string; correctIndex: number }[], lang: 'sv' | 'en'): number {
  let sum = 0;
  for (const { id, correctIndex } of questions) {
    const opts = texts[lang].texts[id].options.map(size);
    const min = Math.min(...opts);
    if (opts[correctIndex] !== min) continue;
    const tied = opts.filter((l) => l === min).length;
    sum += 1 / tied;
  }
  return sum / Math.max(1, questions.length);
}

describe('ORDER 343 — längsta alternativet är inte rätt oftare än slumpen', () => {
  const byPavilion = perPavilion();

  for (const pavilion of Object.keys(byPavilion)) {
    for (const lang of ['sv', 'en'] as const) {
      it(`${pavilion} (${lang}): längsta=rätt ≤ ${Math.round(MAX_LONGEST_CORRECT_RATE * 100)} %`, () => {
        const rate = rateLongestCorrect(byPavilion[pavilion], lang);
        expect(rate, `${pavilion} (${lang}): ${(rate * 100).toFixed(1)} %`).toBeLessThanOrEqual(MAX_LONGEST_CORRECT_RATE);
      });

      it(`${pavilion} (${lang}): kortaste=rätt ≤ ${Math.round(MAX_SHORTEST_CORRECT_RATE * 100)} %`, () => {
        const rate = rateShortestCorrect(byPavilion[pavilion], lang);
        expect(rate, `${pavilion} (${lang}): ${(rate * 100).toFixed(1)} %`).toBeLessThanOrEqual(MAX_SHORTEST_CORRECT_RATE);
      });

      it(`${pavilion} (${lang}): rätt ≥ ${RATIO_THRESHOLD}× felsvarens snitt i ≤ ${Math.round(MAX_HIGH_RATIO_RATE * 100)} %`, () => {
        const rate = rateHighRatio(byPavilion[pavilion], lang);
        expect(rate, `${pavilion} (${lang}): ${(rate * 100).toFixed(1)} %`).toBeLessThanOrEqual(MAX_HIGH_RATIO_RATE);
      });
    }
  }
});

describe('ORDER 343 — antal alternativ per fråga oförändrat', () => {
  for (const q of bank.questions) {
    if (q.level !== 'brons') continue;
    for (const lang of ['sv', 'en'] as const) {
      it(`${q.id} (${lang}): ${OPTIONS_PER_QUESTION} alternativ`, () => {
        expect(texts[lang].texts[q.id].options).toHaveLength(OPTIONS_PER_QUESTION);
      });
    }
  }
});

// ORDER 350R (Anders 2026-12-06) — M6 gäller också Metodkökets silverfrågor
// (15 nya, importerade från documentation/orders/order350/metodkoket_silver.sv.json).
// Övriga paviljongers silverfrågor (somm-* från drafts.* ORDER 350A § 5) skrivs om i
// egen omgång och omfattas inte av testet än.
describe('ORDER 350R — M6 också för Metodkökets silverfrågor', () => {
  const silver = perPavilion('silver');
  const metodkoketSilver = silver.metodkoket ?? [];
  for (const lang of ['sv', 'en'] as const) {
    it(`metodkoket silver (${lang}): längsta=rätt ≤ ${Math.round(MAX_LONGEST_CORRECT_RATE * 100)} %`, () => {
      expect(metodkoketSilver.length, 'metodkoket silver ska finnas i banken').toBeGreaterThan(0);
      const rate = rateLongestCorrect(metodkoketSilver, lang);
      expect(rate, `metodkoket silver (${lang}): ${(rate * 100).toFixed(1)} %`).toBeLessThanOrEqual(MAX_LONGEST_CORRECT_RATE);
    });

    it(`metodkoket silver (${lang}): kortaste=rätt ≤ ${Math.round(MAX_SHORTEST_CORRECT_RATE * 100)} %`, () => {
      const rate = rateShortestCorrect(metodkoketSilver, lang);
      expect(rate, `metodkoket silver (${lang}): ${(rate * 100).toFixed(1)} %`).toBeLessThanOrEqual(MAX_SHORTEST_CORRECT_RATE);
    });

    it(`metodkoket silver (${lang}): rätt ≥ ${RATIO_THRESHOLD}× felsvarens snitt i ≤ ${Math.round(MAX_HIGH_RATIO_RATE * 100)} %`, () => {
      const rate = rateHighRatio(metodkoketSilver, lang);
      expect(rate, `metodkoket silver (${lang}): ${(rate * 100).toFixed(1)} %`).toBeLessThanOrEqual(MAX_HIGH_RATIO_RATE);
    });
  }

  for (const q of bank.questions) {
    if (q.pavilion !== 'metodkoket' || q.level !== 'silver') continue;
    for (const lang of ['sv', 'en'] as const) {
      it(`${q.id} (${lang}): ${OPTIONS_PER_QUESTION} alternativ`, () => {
        expect(texts[lang].texts[q.id].options).toHaveLength(OPTIONS_PER_QUESTION);
      });
    }
  }
});
