// ORDER 350R — importera 15 silverfrågor för Metodköket (nivån tillämpa, Claude 2026-12-04).
//
// Läser:
//   documentation/orders/order350/metodkoket_silver.sv.json
//
// Skriver:
//   frontend/src/strategic/content/questions/bank.meta.json          (append)
//   frontend/src/strategic/content/questions/bank.text.sv.draft.json (append)
//   frontend/src/strategic/content/questions/bank.text.en.json       (append, EN-utkast)
//
// Mappning SV → BankQuestionMeta:
//   level       = 'silver'
//   placeholder = false
//   anchor      = { phase: 'morning', rawText: 'morgon' }  (ORDER 350 § Innehåll: nya frågor får standardankare,
//                 Vision Owner tilldelar riktiga ankare i en senare innehållsorder)
//   reference   = { title: <sträng>, url: null }
//   status      = 'utkast'
//
// EN-utkast: Claude Code skriver engelska översättningar i samma ton som den befintliga banken (ORDER 350
// § Innehåll: "Engelsk text: skriv ett utkast själv i samma ton som den befintliga engelska texten").
//
// Skriptet är idempotent: körs det igen hoppas dubblett-id:n över.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');

const paths = {
  sv: resolve(REPO, 'documentation/orders/order350/metodkoket_silver.sv.json'),
  en: resolve(REPO, 'documentation/orders/order350/metodkoket_silver.en.json'),
  meta: resolve(REPO, 'frontend/src/strategic/content/questions/bank.meta.json'),
  textSv: resolve(REPO, 'frontend/src/strategic/content/questions/bank.text.sv.draft.json'),
  textEn: resolve(REPO, 'frontend/src/strategic/content/questions/bank.text.en.json')
};

const svSource = JSON.parse(readFileSync(paths.sv, 'utf8'));
let enSource = null;
try { enSource = JSON.parse(readFileSync(paths.en, 'utf8')); } catch {}

const metaJson = JSON.parse(readFileSync(paths.meta, 'utf8'));
const textSvJson = JSON.parse(readFileSync(paths.textSv, 'utf8'));
const textEnJson = JSON.parse(readFileSync(paths.textEn, 'utf8'));

const existingIds = new Set(metaJson.questions.map((q) => q.id));

const addedMeta = [];
const addedSvTexts = {};
const addedEnTexts = {};

function makeMeta(q) {
  return {
    id: q.id,
    pavilion: q.pavilion,
    level: q.level,
    asker: q.asker,
    axis: q.axis,
    track: q.track,
    correctIndex: q.correctIndex,
    anchor: { phase: 'morning', rawText: 'morgon' },
    placeholder: false,
    reference: q.reference ? { title: q.reference, url: null } : null,
    status: 'utkast',
    source: 'metodkoket_silver.sv.json (Claude Code 2026-12-04)'
  };
}

for (const q of svSource.questions) {
  if (existingIds.has(q.id)) {
    console.log(`[skip] ${q.id} finns redan i bank.meta.json`);
    continue;
  }
  addedMeta.push(makeMeta(q));
  addedSvTexts[q.id] = { prompt: q.prompt, options: [...q.options], explanation: q.explanation };

  const enEntry = enSource?.questions.find((x) => x.id === q.id);
  if (enEntry) {
    addedEnTexts[q.id] = { prompt: enEntry.prompt, options: [...enEntry.options], explanation: enEntry.explanation };
  } else {
    // Placeholder tills riktigt EN-utkast finns. Markeras inte i text-filen (status ligger på metadatanivå).
    addedEnTexts[q.id] = {
      prompt: `[EN-utkast saknas] ${q.prompt}`,
      options: q.options.map((o) => `[EN-utkast saknas] ${o}`),
      explanation: `[EN-utkast saknas] ${q.explanation}`
    };
  }
}

if (addedMeta.length === 0) { console.log('Inget att lägga till.'); process.exit(0); }

console.log(`Lägger till ${addedMeta.length} silverfrågor för Metodköket.`);

metaJson.questions.push(...addedMeta);
writeFileSync(paths.meta, JSON.stringify(metaJson, null, 2) + '\n');

for (const [id, t] of Object.entries(addedSvTexts)) textSvJson.texts[id] = t;
writeFileSync(paths.textSv, JSON.stringify(textSvJson, null, 2) + '\n');

for (const [id, t] of Object.entries(addedEnTexts)) textEnJson.texts[id] = t;
writeFileSync(paths.textEn, JSON.stringify(textEnJson, null, 2) + '\n');

console.log('OK — bank.meta.json, bank.text.sv.draft.json, bank.text.en.json uppdaterade.');
