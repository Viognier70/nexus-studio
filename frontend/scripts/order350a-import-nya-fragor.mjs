// ORDER 350A — importera de 40 nya bronsfrågorna (id 11–20 per
// paviljong) från underlaget i documentation/orders/order350/.
//
// Läser:
//   documentation/orders/order350/nya_fragor.sv.json
//   documentation/orders/order350/nya_fragor.en.json  (utkast; valfri)
//
// Skriver:
//   frontend/src/strategic/content/questions/bank.meta.json          (append)
//   frontend/src/strategic/content/questions/bank.text.sv.draft.json (append)
//   frontend/src/strategic/content/questions/bank.text.en.json       (append)
//   documentation/foundation/vision/content/PAVILJONGFRAGOR_BRONS.md  (append block per fråga)
//
// Mappning SV → BankQuestionMeta:
//   level       = 'brons'
//   placeholder = false
//   anchor      = { phase: 'morning', rawText: 'morgon' }  (ORDER 350 B6 §5: nya
//                 frågor får standardankare och Vision Owner tilldelar riktiga
//                 ankare i en senare innehållsorder)
//   reference   = { title: <sträng>, url: null }  (källan står i underlaget
//                 som fri text; konverteras till objekt enligt bankens form)
//   status      = 'utkast'  (ORDER 350 § Innehåll: "nya frågor förs in som
//                 utkast och kan provspelas direkt")
//
// Skriptet är idempotent: körs det igen med samma underlag läggs inget
// till som redan finns (dubblett-id:n hoppas över).

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');

const paths = {
  sv: resolve(REPO, 'documentation/orders/order350/nya_fragor.sv.json'),
  en: resolve(REPO, 'documentation/orders/order350/nya_fragor.en.json'),
  meta: resolve(REPO, 'frontend/src/strategic/content/questions/bank.meta.json'),
  textSv: resolve(REPO, 'frontend/src/strategic/content/questions/bank.text.sv.draft.json'),
  textEn: resolve(REPO, 'frontend/src/strategic/content/questions/bank.text.en.json'),
  md: resolve(REPO, 'documentation/foundation/vision/content/PAVILJONGFRAGOR_BRONS.md')
};

const svSource = JSON.parse(readFileSync(paths.sv, 'utf8'));
let enSource = null;
try {
  enSource = JSON.parse(readFileSync(paths.en, 'utf8'));
} catch {
  console.warn('[info] nya_fragor.en.json saknas — utkast genereras senare');
}

const metaJson = JSON.parse(readFileSync(paths.meta, 'utf8'));
const textSvJson = JSON.parse(readFileSync(paths.textSv, 'utf8'));
const textEnJson = JSON.parse(readFileSync(paths.textEn, 'utf8'));

const existingIds = new Set(metaJson.questions.map((q) => q.id));

const addedMeta = [];
const addedSvTexts = {};
const addedEnTexts = {};
const addedMdBlocks = { metodkoket: [], stensota: [], maltidbiblioteket: [], kalastorget: [] };

const pavilionHeading = {
  metodkoket: 'Metodköket',
  stensota: 'Stensöta',
  maltidbiblioteket: 'Måltidsbiblioteket',
  kalastorget: 'Kalastorget'
};

const askerMd = {
  gäst: 'Gästen',
  lärling: 'Lärlingen',
  kock: 'Kocken',
  sommelier: 'Sommelieren',
  värd: 'Värden',
  servitör: 'Servitören'
};

function makeMeta(q) {
  return {
    id: q.id,
    pavilion: q.pavilion,
    level: 'brons',
    asker: q.asker,
    axis: q.axis,
    track: q.track,
    correctIndex: q.correctIndex,
    anchor: { phase: 'morning', rawText: 'morgon' },
    placeholder: false,
    reference: q.reference ? { title: q.reference, url: null } : null,
    status: 'utkast',
    source: 'nya_fragor.sv.json (Claude Code 2026-12-03)'
  };
}

function makeMdBlock(q, en) {
  // Engelskan ligger i en-utkast om tillgänglig; annars används svenska.
  const prompt = en?.prompt ?? q.prompt;
  const options = en?.options ?? q.options;
  const explanation = en?.explanation ?? q.explanation;
  const letter = ['A', 'B', 'C', 'D'][q.correctIndex];
  return [
    '```',
    `PAVILJONG: ${pavilionHeading[q.pavilion]}`,
    `FRÅGESTÄLLARE: ${askerMd[q.asker]}`,
    `FRÅGA: ${prompt}`,
    `A: ${options[0]}`,
    `B: ${options[1]}`,
    `C: ${options[2]}`,
    `D: ${options[3]}`,
    `RÄTT: ${letter}`,
    `FÖRKLARING: ${explanation}`,
    `ANKARE: morgon`,
    '```'
  ].join('\n');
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
    // Placeholder tills riktigt EN-utkast finns. Markeras inte i text-
    // filen eftersom status ligger på metadatanivå (BANK_META.status='utkast').
    addedEnTexts[q.id] = {
      prompt: `[EN-utkast saknas] ${q.prompt}`,
      options: q.options.map((o) => `[EN-utkast saknas] ${o}`),
      explanation: `[EN-utkast saknas] ${q.explanation}`
    };
  }

  addedMdBlocks[q.pavilion].push(makeMdBlock(q, enEntry));
}

if (addedMeta.length === 0) {
  console.log('Inget att lägga till — alla id:n finns redan.');
  process.exit(0);
}

console.log(`Lägger till ${addedMeta.length} frågor:`);
for (const p of Object.keys(addedMdBlocks)) {
  const count = addedMeta.filter((m) => m.pavilion === p).length;
  if (count > 0) console.log(`  ${pavilionHeading[p]}: ${count}`);
}

// --- Skriv ---
metaJson.questions.push(...addedMeta);
writeFileSync(paths.meta, JSON.stringify(metaJson, null, 2) + '\n');

for (const [id, t] of Object.entries(addedSvTexts)) textSvJson.texts[id] = t;
writeFileSync(paths.textSv, JSON.stringify(textSvJson, null, 2) + '\n');

for (const [id, t] of Object.entries(addedEnTexts)) textEnJson.texts[id] = t;
writeFileSync(paths.textEn, JSON.stringify(textEnJson, null, 2) + '\n');

// MD: lägg till blocken under respektive paviljongsrubrik. Hittar ett
// existerande block per paviljong och appenderar efter den sista.
let md = readFileSync(paths.md, 'utf8');
for (const pavilion of ['metodkoket', 'stensota', 'maltidbiblioteket', 'kalastorget']) {
  const blocks = addedMdBlocks[pavilion];
  if (blocks.length === 0) continue;
  const heading = pavilionHeading[pavilion];
  // Hitta rubriken "## <heading> — ..." och appendera innan nästa "## " eller slut.
  const re = new RegExp(`(## ${heading.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}[\\s\\S]*?)(?=\\n## |$)`);
  md = md.replace(re, (match) => `${match.trimEnd()}\n\n${blocks.join('\n\n')}\n`);
}
writeFileSync(paths.md, md);

console.log('OK — bank.meta.json, bank.text.sv.draft.json, bank.text.en.json och PAVILJONGFRAGOR_BRONS.md uppdaterade.');
