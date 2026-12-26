// ORDER 409 Del 4 (Anders 2026-12-26 iter 6) — valideringar för uppgifter.
//
// Två regler:
//
// 1. **F10 Dilemmat får inte ha ett rätt svar.** Varje val har sina egna
//    följder. Fält som `correctOptionId`, `correctSolution` eller
//    `correctAnswer` är ett fel — Anders beslut 2026-12-26. Validatorn
//    underkänner uppgiften.
//
// 2. **Inga varumärken.** Verkliga producenter får förekomma som fakta i
//    text (ORDER 409 §5), men inga logotyper, etiketter eller
//    varumärkesnamn. Validatorn söker efter kända märkesnamn i prompt,
//    labels, följder och förklaringar. Hittade varumärken rapporteras
//    som fel med offset till textpositionen.
//
// Listan `KNOWN_BRANDS` är en start. Nya varumärken läggs till när Anders
// stöter på dem — bättre att vara över-tydlig i början.

import type { AnyTask, DilemmaOption } from '../../ui/practice/forms/types';

/** Kända varumärken som inte får förekomma i uppgifter. Produkter,
 * etiketter, kedjor, kommersiella vinskolor, CDN-loggor, etc. Håll listan
 * ordnad så den är enkel att kolla igenom.
 *
 * NB — detta är VARUMÄRKEN, inte fakta. Platser och druvor är inte
 * varumärken (Bordeaux, Chablis, Rioja är GEOGRAFISKA beteckningar som
 * får förekomma). WSET är en vinskola, vilket vi undviker eftersom
 * ingen text från deras material ska kopieras (ORDER 409 §5).
 */
export const KNOWN_BRANDS: string[] = [
  // Vinskolor (vi vill inte kopiera deras formuleringar — ORDER 409 §5)
  'WSET',
  'Wine & Spirit Education Trust',
  'Court of Master Sommeliers',
  'Master of Wine',
  'MW',
  'Institute of Masters of Wine',
  'Wine Spectator',
  'Decanter',
  'Robert Parker',
  'Wine Enthusiast',
  'James Suckling',
  'Jancis Robinson',
  // Kommersiella etiketter (champagne/skumvin) — exempel ur verkligheten
  'Moët',
  'Moët & Chandon',
  'Dom Pérignon',
  "Veuve Clicquot",
  'Krug',
  'Bollinger',
  'Perrier-Jouët',
  'Pol Roger',
  'Taittinger',
  'Louis Roederer',
  'Ruinard',
  'Ruinart',
  'Nicolas Feuillatte',
  'Mumm',
  'Laurent-Perrier',
  // Kommersiella bordeaux-chateau
  'Château Lafite',
  'Château Latour',
  'Château Margaux',
  'Château Mouton Rothschild',
  'Château Haut-Brion',
  'Petrus',
  // Kommersiella bourgogne-domäner
  'Domaine de la Romanée-Conti',
  'DRC',
  'Leflaive',
  // Italienska etiketter
  'Sassicaia',
  'Ornellaia',
  'Tignanello',
  'Gaja',
  'Antinori',
  'Frescobaldi',
  // Spanska / portugisiska / nyvärlds-etiketter
  'Vega Sicilia',
  'Pingus',
  'Álvaro Palacios',
  "Taylor's",
  "Fonseca",
  'Graham',
  'Opus One',
  'Screaming Eagle',
  'Harlan Estate',
  'Penfolds',
  'Grange',
  'Henschke',
  'Hill of Grace',
  // Öl / sprit (vanliga kommersiella märken)
  'Guinness',
  'Carlsberg',
  'Heineken',
  'Pripps',
  'Falcon',
  'Norrlands Guld',
  'Mariestads',
  'Spendrups',
  'Åbro',
  'Jameson',
  'Absolut',
  "Absolut Vodka",
  'Smirnoff',
  'Beefeater',
  'Hendrick',
  "Hendrick's",
  'Bombay Sapphire',
  'Johnnie Walker',
  'Jack Daniels',
  "Jack Daniel's",
  'Captain Morgan',
  'Bacardi',
  'Martini',
  'Campari',
  'Aperol',
  // Alkoholfritt
  'Coca-Cola',
  'Pepsi',
  'Ramlösa',
  'Loka',
  'San Pellegrino',
  'Perrier',
  'Evian',
  'Vichy Nouveau',
  // Måltidsrelaterade varumärken
  'McDonald',
  "McDonald's",
  'Burger King',
  'Max',
  'Scandic',
  'Radisson',
  // Hoten-kedjor / plattformar (vi nämner INTE dem i uppgifterna)
  'TripAdvisor',
  'Michelin',
  'Guide Michelin',
  'White Guide'
];

export type ValidationError =
  | { kind: 'f10-has-correct-answer'; taskId: string; field: string }
  | { kind: 'f10-missing-consequence'; taskId: string; optionId: string }
  | { kind: 'f10-missing-options'; taskId: string }
  | { kind: 'trademark'; taskId: string; brand: string; where: string };

/** Kontrollera en lista av uppgifter. Returnerar en lista av fel. Tom
 * lista = godkänt. */
export function validateTasks(tasks: AnyTask[]): ValidationError[] {
  const errors: ValidationError[] = [];
  for (const task of tasks) {
    // F10-regler: inget rätt svar
    if (task.form === 'F10') {
      const raw = task as unknown as Record<string, unknown>;
      for (const banned of ['correctOptionId', 'correctSolution', 'correctAnswer']) {
        if (raw[banned] !== undefined) {
          errors.push({ kind: 'f10-has-correct-answer', taskId: task.id, field: banned });
        }
      }
      if (!task.options || task.options.length === 0) {
        errors.push({ kind: 'f10-missing-options', taskId: task.id });
      } else {
        for (const opt of task.options as DilemmaOption[]) {
          if (!opt.consequence || !opt.consequence.sv || !opt.consequence.en) {
            errors.push({ kind: 'f10-missing-consequence', taskId: task.id, optionId: opt.id });
          }
        }
      }
    }
    // Varumärken — leta i allt språkligt innehåll
    const blobs = collectText(task);
    for (const blob of blobs) {
      for (const brand of KNOWN_BRANDS) {
        if (textMentionsBrand(blob.text, brand)) {
          errors.push({ kind: 'trademark', taskId: task.id, brand, where: blob.where });
        }
      }
    }
  }
  return errors;
}

/** Kort beskrivning av ett fel (för testutskrifter). */
export function formatError(e: ValidationError): string {
  switch (e.kind) {
    case 'f10-has-correct-answer':
      return `F10 "${e.taskId}": får inte ha fältet "${e.field}" — dilemman har inget rätt svar.`;
    case 'f10-missing-consequence':
      return `F10 "${e.taskId}": alternativet "${e.optionId}" saknar consequence (sv/en).`;
    case 'f10-missing-options':
      return `F10 "${e.taskId}": saknar options.`;
    case 'trademark':
      return `Varumärke "${e.brand}" i uppgiften "${e.taskId}" (${e.where}). Varumärken får inte förekomma.`;
  }
}

interface TextBlob {
  where: string;
  text: string;
}

function collectText(task: AnyTask): TextBlob[] {
  const blobs: TextBlob[] = [];
  const push = (where: string, s?: string | null) => {
    if (!s) return;
    blobs.push({ where, text: s });
  };
  push('prompt.sv', task.prompt?.sv);
  push('prompt.en', task.prompt?.en);
  // Form-specifika språkfält
  const any = task as unknown as Record<string, unknown>;
  const walk = (prefix: string, v: unknown) => {
    if (v == null) return;
    if (typeof v === 'string') {
      push(prefix, v);
      return;
    }
    if (Array.isArray(v)) {
      v.forEach((x, i) => walk(`${prefix}[${i}]`, x));
      return;
    }
    if (typeof v === 'object') {
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
        // hoppa över id-fält och tekniska nycklar som inte är UI-text
        if (k === 'id' || k === 'imageId' || k === 'sceneImageId' || k === 'correctZoneId' || k === 'correctOptionId') continue;
        walk(prefix ? `${prefix}.${k}` : k, val);
      }
    }
  };
  for (const key of ['options', 'pairs', 'items', 'clues', 'steps', 'zones', 'errors', 'explanation', 'correctOrder']) {
    if (any[key] !== undefined) walk(key, any[key]);
  }
  return blobs;
}

function textMentionsBrand(text: string, brand: string): boolean {
  if (!text || !brand) return false;
  // Case-insensitive, ord-gränsinriktad sökning. Behandlar både "Moët"
  // och "Moet" som samma genom att normera diakritiska tecken.
  const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const nt = norm(text);
  const nb = norm(brand);
  if (nb.length < 3) return false;
  // Enkel word-boundary: tecknet före/efter ska inte vara [a-z0-9].
  let idx = nt.indexOf(nb);
  while (idx !== -1) {
    const before = idx === 0 ? ' ' : nt[idx - 1];
    const after = idx + nb.length >= nt.length ? ' ' : nt[idx + nb.length];
    const isWord = (c: string) => /[a-z0-9]/i.test(c);
    if (!isWord(before) && !isWord(after)) return true;
    idx = nt.indexOf(nb, idx + 1);
  }
  return false;
}
