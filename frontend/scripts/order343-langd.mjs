// ORDER 343 B — mäter alternativens längd per paviljong, per språk.
//
// Ingång:  frontend/src/strategic/content/questions/bank.meta.json
//          frontend/src/strategic/content/questions/bank.text.en.json
//          frontend/src/strategic/content/questions/bank.text.sv.draft.json
// Utgång:  frontend/reports/order343/<name>.json  (default: fore.json)
//
// Tre mått per paviljong och språk:
//   longestCorrectRate — andel frågor där det längsta alternativet
//                        (i tecken, med lika delade poäng vid delning)
//                        är rätt.
//   shortestCorrectRate — motsvarande för det kortaste alternativet.
//   correctAtLeast15xWrongAvg — andel frågor där det rätta alternativet
//                        är minst 1,5 gånger så långt som snittet av
//                        felsvaren (längdratio 1,5).
//
// Jämför "längden" i tecken, trimmat. Ord räknas inte — tecken följer
// `longestAnswer.ts:size()` 'chars'-grenen. Mätningen mäter samma text
// spelaren ser; den läser `bank.text.<lang>.json` direkt, samma filer
// `questionBank.ts:36-38` laddar.
//
// Körning:
//   node frontend/scripts/order343-langd.mjs           → fore.json
//   node frontend/scripts/order343-langd.mjs efter     → efter.json
//
// Mätning-mot-rendering (CLAUDE.md "Mätningar mot det de beskriver"):
// Skriptet läser samma JSON som runtime, så alternativen är exakt vad
// spelaren ser. Konverteringen till `FlervalQuestion.options` i
// `questionBank.ts:243` (`[...t.options]`) ändrar inte texten.

import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONTEND = resolve(HERE, '..');
const CONTENT = resolve(FRONTEND, 'src/strategic/content/questions');
const OUT_DIR = resolve(FRONTEND, 'reports/order343');
mkdirSync(OUT_DIR, { recursive: true });

const name = process.argv[2] === 'efter' ? 'efter' : 'fore';
const OUT = resolve(OUT_DIR, `${name}.json`);

const RATIO = 1.5;

const meta = JSON.parse(readFileSync(resolve(CONTENT, 'bank.meta.json'), 'utf8'));
const textSv = JSON.parse(readFileSync(resolve(CONTENT, 'bank.text.sv.draft.json'), 'utf8'));
const textEn = JSON.parse(readFileSync(resolve(CONTENT, 'bank.text.en.json'), 'utf8'));

const languages = [
  { code: 'sv', file: textSv },
  { code: 'en', file: textEn }
];

const size = (s) => s.trim().length;

function perPavilion(questions, textByLang) {
  const perLang = {};
  for (const { code, file } of languages) {
    let longest = 0;
    let shortest = 0;
    let bigRatio = 0;
    const perQuestion = [];
    for (const q of questions) {
      const t = file.texts[q.id];
      if (!t) continue;
      const lens = t.options.map(size);
      const max = Math.max(...lens);
      const min = Math.min(...lens);
      const tiedLongest = lens.filter((l) => l === max).length;
      const tiedShortest = lens.filter((l) => l === min).length;
      const correctLen = lens[q.correctIndex];
      const wrongLens = lens.filter((_, i) => i !== q.correctIndex);
      const wrongAvg = wrongLens.reduce((s, l) => s + l, 0) / wrongLens.length;

      // Delad poäng vid delning: en fråga där två av fyra är längst
      // räknas 0,5 om rätt är ett av dem; så måttet håller sig jämnt
      // när flera alternativ råkar bli lika långa.
      const longestShare = correctLen === max ? 1 / tiedLongest : 0;
      const shortestShare = correctLen === min ? 1 / tiedShortest : 0;
      const bigShare = correctLen >= RATIO * wrongAvg ? 1 : 0;

      longest += longestShare;
      shortest += shortestShare;
      bigRatio += bigShare;
      perQuestion.push({
        id: q.id,
        chars: lens,
        correctIndex: q.correctIndex,
        correctLen,
        wrongAvg: +wrongAvg.toFixed(2),
        longest: longestShare > 0,
        shortest: shortestShare > 0,
        bigRatio: bigShare > 0
      });
    }
    const n = Math.max(1, questions.length);
    perLang[code] = {
      n: questions.length,
      longestCorrectRate: +(longest / n).toFixed(3),
      shortestCorrectRate: +(shortest / n).toFixed(3),
      correctAtLeast15xWrongAvg: +(bigRatio / n).toFixed(3),
      flagged: perQuestion.filter((q) => q.longest || q.bigRatio).map((q) => q.id)
    };
  }
  return perLang;
}

// ORDER 350A — M6 mäts på brons (silver/guld är utkast under
// omskrivning). Kör med `--all` för att se alla nivåer.
const includeAllLevels = process.argv.includes('--all');
const pavilions = {};
for (const q of meta.questions) {
  if (!includeAllLevels && q.level !== 'brons') continue;
  (pavilions[q.pavilion] ??= []).push(q);
}

const report = {
  order: 343,
  stage: name,
  measuredAt: new Date().toISOString(),
  ratio: RATIO,
  unit: 'chars (trimmed)',
  byPavilion: {},
  totals: { sv: null, en: null }
};

for (const [pavilion, qs] of Object.entries(pavilions)) {
  report.byPavilion[pavilion] = perPavilion(qs, { textSv, textEn });
}

for (const code of ['sv', 'en']) {
  let sumLong = 0;
  let sumShort = 0;
  let sumBig = 0;
  let total = 0;
  for (const p of Object.values(report.byPavilion)) {
    sumLong += p[code].longestCorrectRate * p[code].n;
    sumShort += p[code].shortestCorrectRate * p[code].n;
    sumBig += p[code].correctAtLeast15xWrongAvg * p[code].n;
    total += p[code].n;
  }
  report.totals[code] = {
    n: total,
    longestCorrectRate: +(sumLong / total).toFixed(3),
    shortestCorrectRate: +(sumShort / total).toFixed(3),
    correctAtLeast15xWrongAvg: +(sumBig / total).toFixed(3)
  };
}

writeFileSync(OUT, JSON.stringify(report, null, 2));

const pct = (x) => `${Math.round(x * 100)}%`.padStart(4);
const pad = (s, n) => String(s).padEnd(n);
console.log(`\nORDER 343 — ${name}.json`);
console.log(pad('Paviljong', 20), pad('Språk', 6), pad('n', 4), pad('längst=rätt', 12), pad('kortast=rätt', 13), pad('≥1,5×fel', 10), 'flaggade');
for (const [p, byLang] of Object.entries(report.byPavilion)) {
  for (const code of ['sv', 'en']) {
    const r = byLang[code];
    console.log(pad(p, 20), pad(code, 6), pad(r.n, 4), pct(r.longestCorrectRate).padEnd(12), pct(r.shortestCorrectRate).padEnd(13), pct(r.correctAtLeast15xWrongAvg).padEnd(10), r.flagged.length);
  }
}
console.log('\nTotalt:');
for (const code of ['sv', 'en']) {
  const r = report.totals[code];
  console.log(pad('totalt', 20), pad(code, 6), pad(r.n, 4), pct(r.longestCorrectRate).padEnd(12), pct(r.shortestCorrectRate).padEnd(13), pct(r.correctAtLeast15xWrongAvg));
}
console.log(`\n→ ${OUT.replace(FRONTEND + '/', '')}`);
