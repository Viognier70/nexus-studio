// ORDER 341 D — som ORDER 340 E med kassan och det egna kapitalet (order296Karnan.test.ts meanCashEnd, meanEquity,
// meanEquityParts). Läser:
//   reports/order341/lokaler       alla spelartyper per lokal, alla tar över vinbaren vecka 2 (scripts/order340-lokaler.sh)
//   reports/order341/vagnen        alla spelartyper i spelets egen ordning (ingen tvingad övertagning): de som stannar i vagnen
//   reports/order341/flytt         spelartyper i källaren som flyttar till Torget efter tre kvällar där lokalen inte passade
//   reports/order341/passar       C: hur ofta raden om lokalen kom (4 frön, efter ändringen till det tomma rummet)
//   reports/order341/notan125, notan135   B: mentorn med bistron (notan 1,25 och 1,35) mot mentorn som stannar i vinbaren
// Inget räknas om här utom medianen, ordningen och målen. Skriver reports/order341/lokaler.json.
//
//   node scripts/order341-jamforelse.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const R = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'reports');
const LOKALER = ['torget', 'kallaren', 'kallaren-aw', 'salongen', 'glashornet'];
const median = (xs) => { if (!xs?.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const load = (dir, f) => { const p0 = resolve(R, dir, f); return existsSync(p0) ? Object.values(JSON.parse(readFileSync(p0, 'utf8')).players)[0] : null; };
const pick = (p) => p && ({
  seeds: p.runs?.length ?? null, closed: p.closed, meanCashEnd: p.meanCashEnd, meanEquity: p.meanEquity, parts: p.meanEquityParts,
  renegotiated: p.renegotiated, reachedVinbar: p.ladder?.reachedVinbar ?? null, reachedBistro: p.ladder?.reachedBistro ?? null,
  meanMisfits: p.meanMisfits, firstMisfitWeekMedian: median(p.firstMisfitWeeks), moved: p.moved, moveWeekMedian: median(p.moveWeeks)
});
const playersIn = (dir) => existsSync(resolve(R, dir)) ? [...new Set(readdirSync(resolve(R, dir)).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '').split('-').at(-1)))] : [];

const rows = {}, ranking = {}, best = {};
for (const player of playersIn('order341/lokaler')) {
  rows[player] = Object.fromEntries(LOKALER.map((l) => [l, pick(load('order341/lokaler', `${l}-${player}.json`))]));
  for (const key of ['meanCashEnd', 'meanEquity']) {
    ranking[player] ??= {}; best[player] ??= {};
    ranking[player][key] = LOKALER.filter((l) => rows[player][l]).map((l) => ({ lokal: l, v: rows[player][l][key] })).sort((a, b) => b.v - a.v);
    best[player][key] = ranking[player][key][0]?.lokal ?? null;
  }
}
const vagnen = Object.fromEntries(playersIn('order341/vagnen').map((p) => [p, pick(load('order341/vagnen', `natur-${p}.json`))]));
const flytt = Object.fromEntries(playersIn('order341/flytt').map((p) => [p, { flyttar: pick(load('order341/flytt', `kallaren-${p}.json`)), stannar: rows[p]?.kallaren ?? null }]));
const bistroStep = (dir) => Object.fromEntries(LOKALER.map((l) => {
  const m = pick(load(dir, `${l}-mentorn.json`)), v = pick(load('order341/notan125', `${l}-mentornVinbar.json`));
  return [l, m && v ? { mentorn: { cash: m.meanCashEnd, equity: m.meanEquity, debt: m.parts?.debt }, mentornVinbar: { cash: v.meanCashEnd, equity: v.meanEquity, debt: v.parts?.debt }, cashNotLower: m.meanCashEnd >= v.meanCashEnd, equityNotLower: m.meanEquity >= v.meanEquity } : null];
}));
const passar = Object.fromEntries(playersIn('order341/passar').map((p) => [p, Object.fromEntries(LOKALER.map((l) => { const x = pick(load('order341/passar', `${l}-${p}.json`)); return [l, x ? { meanMisfits: x.meanMisfits, firstMisfitWeekMedian: x.firstMisfitWeekMedian, seeds: x.seeds } : null]; }))]));
const notan = { '1.25': bistroStep('order341/notan125'), '1.35': bistroStep('order341/notan135') };
const goal = {
  bestPerPlayer: best,
  slarvigBestTorget: best.slarvig ? { cash: best.slarvig.meanCashEnd === 'torget', equity: best.slarvig.meanEquity === 'torget' } : null,
  lasareBestNotTorget: best.lasare ? { cash: best.lasare.meanCashEnd !== 'torget', equity: best.lasare.meanEquity !== 'torget' } : null,
  noPremisesBestForAll: { cash: new Set(Object.values(best).map((b) => b.meanCashEnd)).size > 1, equity: new Set(Object.values(best).map((b) => b.meanEquity)).size > 1 },
  bistroNeverLowerEquity: Object.fromEntries(Object.entries(notan).map(([k, v]) => [k, Object.values(v).every((x) => x?.equityNotLower)])),
  bistroNeverLowerCash: Object.fromEntries(Object.entries(notan).map(([k, v]) => [k, Object.values(v).every((x) => x?.cashNotLower)]))
};
writeFileSync(resolve(R, 'order341/lokaler.json'), JSON.stringify({
  definition: 'ORDER 341 D. 20 frön per rad. meanCashEnd = medelkassan vid säsongens slut (kr). meanEquity = medlet av eget kapital vid säsongens slut = kassan + verksamhetens värde enligt valuation.ts computeValuation (förvalt T2), där värdet redan är tangible + goodwill − debt; parts = delarnas medel (kr): cash, tangible, goodwill, debt (lånet), value. closed = stängda säsonger, renegotiated = omförhandlade lån, reachedVinbar/reachedBistro = säsonger som nådde stegen, meanMisfits = kvällar där kvällens resultat sa att lokalen inte passar (sim/village.ts premisesMisfit; i rows och vagnen före ändringen till det tomma rummet, i passar och flytt efter), firstMisfitWeekMedian = medianveckan för den första, moved/moveWeekMedian = säsonger med flytt och medianveckan. rows = lokaler (alla tar över vinbaren vecka 2); vagnen = spelets egen ordning vid Torget (de som aldrig når vinbaren stannar i vagnen); flytt = källaren med flytt till Torget efter tre sådana kvällar i rad, mot samma spelartyp som stannar; notan = B, mentorn med bistron mot mentornVinbar (notan125-katalogen) vid notan 1,25 och 1,35.',
  rows, vagnen, flytt, passar, notan, ranking, goal
}, null, 2) + '\n');
const sh = (v) => v ? `${String(v.meanCashEnd).padStart(8)} / ${String(v.meanEquity).padStart(8)}${v.closed ? ` (${v.closed})` : ''}` : '—';
console.log('kassa / eget kapital');
for (const p of Object.keys(rows)) console.log(p.padEnd(18), LOKALER.map((l) => sh(rows[p][l])).join(' | '));
for (const [p, v] of Object.entries(vagnen)) console.log('vagnen', p.padEnd(18), sh(v), 'vinbar', v?.reachedVinbar);
for (const [p, v] of Object.entries(flytt)) console.log('flytt', p.padEnd(18), 'flyttar', sh(v.flyttar), 'stannar', sh(v.stannar), 'flyttade', v.flyttar?.moved);
console.log(JSON.stringify(goal));
