// ORDER 350A § 5 (silver/guld) + § 4 (brons) — flytta utkast från
// drafts.*.json till bank.*.json. Utkasten behåller status='utkast'
// (status på metadatanivå; spelet läser dem ändå eftersom
// authoredQuestions filtrerar på placeholder, inte status).
//
// Standardkörning: flyttar silver- och guldutkasten. För brons krävs
// att M6 först passerar — se ORDER 350A rapport för hur brons-utkasten
// hanteras.
//
// Körning:
//   node frontend/scripts/order350a-move-drafts.mjs           → silver+guld
//   node frontend/scripts/order350a-move-drafts.mjs --ids a,b → specifika id
//   node frontend/scripts/order350a-move-drafts.mjs --all     → alla

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');

const paths = {
  draftsMeta: resolve(REPO, 'frontend/src/strategic/content/questions/drafts.meta.json'),
  draftsSv: resolve(REPO, 'frontend/src/strategic/content/questions/drafts.text.sv.draft.json'),
  draftsEn: resolve(REPO, 'frontend/src/strategic/content/questions/drafts.text.en.json'),
  bankMeta: resolve(REPO, 'frontend/src/strategic/content/questions/bank.meta.json'),
  bankSv: resolve(REPO, 'frontend/src/strategic/content/questions/bank.text.sv.draft.json'),
  bankEn: resolve(REPO, 'frontend/src/strategic/content/questions/bank.text.en.json')
};

const draftsMeta = JSON.parse(readFileSync(paths.draftsMeta, 'utf8'));
const draftsSv = JSON.parse(readFileSync(paths.draftsSv, 'utf8'));
const draftsEn = JSON.parse(readFileSync(paths.draftsEn, 'utf8'));
const bankMeta = JSON.parse(readFileSync(paths.bankMeta, 'utf8'));
const bankSv = JSON.parse(readFileSync(paths.bankSv, 'utf8'));
const bankEn = JSON.parse(readFileSync(paths.bankEn, 'utf8'));

const args = process.argv.slice(2);
let selectIds;
if (args.includes('--all')) {
  selectIds = draftsMeta.questions.map((q) => q.id);
} else if (args.includes('--ids')) {
  const idx = args.indexOf('--ids');
  selectIds = args[idx + 1].split(',');
} else {
  // Default: silver + guld (ORDER 350A §5).
  selectIds = draftsMeta.questions
    .filter((q) => q.level === 'silver' || q.level === 'guld')
    .map((q) => q.id);
}

console.log(`Flyttar ${selectIds.length} utkast från drafts.* till bank.*`);

const bankIds = new Set(bankMeta.questions.map((q) => q.id));
const moved = [];
for (const id of selectIds) {
  if (bankIds.has(id)) {
    console.log(`[skip] ${id} finns redan i bank.meta.json`);
    continue;
  }
  const meta = draftsMeta.questions.find((q) => q.id === id);
  if (!meta) {
    console.warn(`[miss] ${id} saknas i drafts.meta.json`);
    continue;
  }
  const svText = draftsSv.texts[id];
  const enText = draftsEn.texts[id];
  if (!svText || !enText) {
    console.warn(`[miss] ${id} saknar text på ett språk — hoppar över`);
    continue;
  }
  bankMeta.questions.push(meta);
  bankSv.texts[id] = svText;
  bankEn.texts[id] = enText;
  moved.push(id);
}

// Rensa dem från drafts.* så en fråga bara finns på ett ställe.
const movedSet = new Set(moved);
draftsMeta.questions = draftsMeta.questions.filter((q) => !movedSet.has(q.id));
for (const id of moved) {
  delete draftsSv.texts[id];
  delete draftsEn.texts[id];
}

writeFileSync(paths.bankMeta, JSON.stringify(bankMeta, null, 2) + '\n');
writeFileSync(paths.bankSv, JSON.stringify(bankSv, null, 2) + '\n');
writeFileSync(paths.bankEn, JSON.stringify(bankEn, null, 2) + '\n');
writeFileSync(paths.draftsMeta, JSON.stringify(draftsMeta, null, 2) + '\n');
writeFileSync(paths.draftsSv, JSON.stringify(draftsSv, null, 2) + '\n');
writeFileSync(paths.draftsEn, JSON.stringify(draftsEn, null, 2) + '\n');

console.log(`OK — flyttade ${moved.length} frågor.`);
const byLevel = {};
for (const id of moved) {
  const q = bankMeta.questions.find((x) => x.id === id);
  const k = `${q.pavilion}/${q.level}`;
  byLevel[k] = (byLevel[k] ?? 0) + 1;
}
for (const k of Object.keys(byLevel).sort()) console.log(`  ${k}: ${byLevel[k]}`);
