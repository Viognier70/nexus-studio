// ORDER 350 M7 — "En spelare som alltid väljer det längsta svaret
// klarar inget bronsprov i 20 försök per paviljong."
//
// Provspelet 2026-11-04 fynd 1: i Metodköket räckte det att svara med
// det längsta alternativet utan att läsa frågan för att få brons (7 av
// 8). ORDER 343 C jämnade felsvarens längd mot rätt, ORDER 350A höjde
// de kortaste felsvaren så ratiomåttet håller. Det här är gränstestet:
// bevisar att en spelare med "välj längst"-strategin aldrig klarar
// bronsprovet (minst 6 rätt av 8) på någon paviljong, oavsett frö.
//
// Mekanik: provet väljs via `selectExamQuestions` i ett eget rent
// urval per paviljong och frö. Testet räknar bara rätta svar, inte
// hela pavilionVisit-flödet — så inga extra tillstånd (seen-IDs,
// reserv) påverkar M7-utfallet. Det är ett innehållstest.

import { describe, expect, it } from 'vitest';
import { questionsFor } from '../questionBank';
import { EXAM } from '../../../sim/balance';
import type { PavilionKey } from '../../types';

const PAVILIONS: PavilionKey[] = ['stensota', 'metodkoket', 'maltidbiblioteket', 'kalastorget'];
const ATTEMPTS = 20;

// Samma Fisher–Yates med seed som examMechanic.ts använder. Fristående
// här så testet inte binds till ett import-beroende; räkningen är
// identisk (ORDER 350 M7 bygger på examMechanic.hashSeed + LCG).
function hashSeed(input: string, salt: number): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function shuffleDeterministic<T>(arr: readonly T[], seed: number): T[] {
  const out = [...arr];
  let state = seed >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    const j = state % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function runLongestAlwaysExam(pavilion: PavilionKey, seed: number, lang: 'sv' | 'en'): { correct: number; total: number } {
  const pool = questionsFor(pavilion, 'brons', lang);
  const shuffled = shuffleDeterministic(pool, hashSeed(pavilion, seed));
  const drawn = shuffled.slice(0, Math.min(EXAM.questionsDrawn, shuffled.length));
  let correct = 0;
  for (const q of drawn) {
    const lens = q.options.map((o) => o.trim().length);
    const max = Math.max(...lens);
    const longestIdx = lens.indexOf(max);
    if (longestIdx === q.correctIndex) correct++;
  }
  return { correct, total: drawn.length };
}

describe('ORDER 350 M7 — "välj längst"-spelaren klarar inget bronsprov', () => {
  for (const pavilion of PAVILIONS) {
    for (const lang of ['sv', 'en'] as const) {
      it(`${pavilion} (${lang}): 0 av ${ATTEMPTS} prov godkänns med välj-längst-strategin`, () => {
        const passed: number[] = [];
        for (let seed = 1; seed <= ATTEMPTS; seed++) {
          const r = runLongestAlwaysExam(pavilion, seed, lang);
          if (r.correct >= EXAM.correctToPass) passed.push(seed);
        }
        expect(passed, `godkända frön: ${passed.join(', ')}`).toEqual([]);
      });
    }
  }
});
