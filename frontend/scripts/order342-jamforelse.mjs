// ORDER 342 D — tabellen från ORDER 341 med den nya värderingen (strategic/simulation/valuation.ts, ORDER 342 A), 20 frön.
// Läser order296Karnan.test.ts utdata (meanCashEnd, meanEquity, meanEquityStart, meanEquityChange, meanEquityParts,
// meanGoodwillShare, meanMisfits, meanMisfitCauses, ladder):
//   reports/order342/lokaler   alla spelartyper per lokal, alla tar över vinbaren vecka 2 (scripts/order340-lokaler.sh)
//   reports/order342/vagnen    alla spelartyper i spelets egen ordning (NATUR=1): klättrarna och de som stannar i vagnen
// Inget räknas om här utom medianen, ordningen och jämförelserna. Skriver reports/order342/lokaler.json.
//
//   node scripts/order342-jamforelse.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const R = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'reports');
const LOKALER = ['torget', 'kallaren', 'kallaren-aw', 'salongen', 'glashornet'];
const median = (xs) => { if (!xs?.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const load = (dir, f) => { const p0 = resolve(R, dir, f); return existsSync(p0) ? Object.values(JSON.parse(readFileSync(p0, 'utf8')).players)[0] : null; };
const pick = (p) => p && ({
  seeds: p.runs?.length ?? null, closed: p.closed, meanCashEnd: p.meanCashEnd, meanEquity: p.meanEquity,
  meanEquityStart: p.meanEquityStart, meanEquityChange: p.meanEquityChange, parts: p.meanEquityParts, goodwillShare: p.meanGoodwillShare,
  reachedVinbar: p.ladder?.reachedVinbar ?? null, reachedBistro: p.ladder?.reachedBistro ?? null,
  meanMisfits: p.meanMisfits, misfitCauses: p.meanMisfitCauses, firstMisfitWeekMedian: median(p.firstMisfitWeeks)
});
const playersIn = (dir) => existsSync(resolve(R, dir)) ? [...new Set(readdirSync(resolve(R, dir)).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '').split('-').at(-1)))] : [];

const rows = {}, best = {};
for (const player of playersIn('order342/lokaler')) {
  rows[player] = Object.fromEntries(LOKALER.map((l) => [l, pick(load('order342/lokaler', `${l}-${player}.json`))]));
  best[player] = {};
  for (const key of ['meanCashEnd', 'meanEquity', 'meanEquityChange']) {
    const order = LOKALER.filter((l) => rows[player][l]).map((l) => ({ lokal: l, v: rows[player][l][key] })).sort((a, b) => b.v - a.v);
    best[player][key] = order[0] ? { lokal: order[0].lokal, v: order[0].v } : null;
  }
}
const vagnen = Object.fromEntries(playersIn('order342/vagnen').map((p) => [p, pick(load('order342/vagnen', `natur-${p}.json`))]));
// Klättrarna = spelartyperna som i spelets egen ordning når vinbaren i minst hälften av fröna; de som stannar = övriga.
const climbs = (v) => v && v.reachedVinbar !== null && v.seeds && v.reachedVinbar >= v.seeds / 2;
const climbers = Object.entries(vagnen).filter(([, v]) => climbs(v)).map(([p]) => p);
const stayers = Object.entries(vagnen).filter(([, v]) => v && !climbs(v)).map(([p]) => p);
const minOf = (ps, key) => ps.length ? Math.min(...ps.map((p) => vagnen[p][key])) : null;
const maxOf = (ps, key) => ps.length ? Math.max(...ps.map((p) => vagnen[p][key])) : null;
// För varje spelartyp: den bästa lokalen (tvingad övertagning, eget kapital) mot samma spelartyp i spelets egen ordning.
const vsOwn = Object.fromEntries(Object.keys(rows).map((p) => [p, best[p].meanEquity && vagnen[p] ? { bestPremises: best[p].meanEquity.lokal, premisesEquity: best[p].meanEquity.v, natural: vagnen[p].meanEquity, naturalInTruck: !climbs(vagnen[p]), premisesWins: best[p].meanEquity.v > vagnen[p].meanEquity } : null]));
const goal = {
  climbers, stayers,
  equity: { climbersMin: minOf(climbers, 'meanEquity'), climbersMax: maxOf(climbers, 'meanEquity'), stayersMin: minOf(stayers, 'meanEquity'), stayersMax: maxOf(stayers, 'meanEquity') },
  change: { climbersMin: minOf(climbers, 'meanEquityChange'), climbersMax: maxOf(climbers, 'meanEquityChange'), stayersMin: minOf(stayers, 'meanEquityChange'), stayersMax: maxOf(stayers, 'meanEquityChange') },
  // Vinner vagnen över de skickliga? Klättrare under den bästa som stannar i vagnen (eget kapital).
  climbersBelowBestStayer: climbers.filter((p) => vagnen[p].meanEquity < (maxOf(stayers, 'meanEquity') ?? -Infinity)),
  truckBeatsSkilled: climbers.some((p) => vagnen[p].meanEquity < (maxOf(stayers, 'meanEquity') ?? -Infinity)),
  slarvigBestTorget: best.slarvig ? { cash: best.slarvig.meanCashEnd?.lokal === 'torget', equity: best.slarvig.meanEquity?.lokal === 'torget' } : null,
  lasareBestNotTorget: best.lasare ? { cash: best.lasare.meanCashEnd?.lokal !== 'torget', equity: best.lasare.meanEquity?.lokal !== 'torget' } : null,
  noPremisesBestForAll: { cash: new Set(Object.values(best).map((b) => b.meanCashEnd?.lokal)).size > 1, equity: new Set(Object.values(best).map((b) => b.meanEquity?.lokal)).size > 1 },
  bistroNotLowerEquity: Object.fromEntries(LOKALER.map((l) => [l, rows.mentorn?.[l] && rows.mentornVinbar?.[l] ? rows.mentorn[l].meanEquity >= rows.mentornVinbar[l].meanEquity : null]))
};
writeFileSync(resolve(R, 'order342/lokaler.json'), JSON.stringify({
  definition: 'ORDER 342 D. 20 frön per rad. meanCashEnd = medelkassan vid säsongens slut (kr). meanEquity = eget kapital vid säsongens slut = kassan + verksamhetens värde (valuation.ts computeValuation efter ORDER 342 A: materiellt + nivån + goodwill − skulden). meanEquityStart = eget kapital när säsongen började (vagnen dag 1), meanEquityChange = förändringen under säsongen (medel av slut − start per frö). parts = delarnas medel (kr): cash, tangible, level, goodwill, debt, value, inventory, equipment, fitOut, refit, weeklyEarningsSek. goodwillShare = andelen som följer med (ryktet + stamgästerna + bokningarna, högst 1). meanMisfits = kvällar med raden om lokalen (ORDER 342 C), misfitCauses = per skäl (rent, streak). rows = lokaler (alla tar över vinbaren vecka 2); vagnen = spelets egen ordning vid Torget; climbers = spelartyperna som når vinbaren i minst hälften av fröna i spelets egen ordning, stayers = övriga (stannar i vagnen); vsOwn = den bästa lokalen (eget kapital) mot samma spelartyp i spelets egen ordning.',
  rows, vagnen, best, vsOwn, goal
}, null, 2) + '\n');
const k = (v) => (v === null || v === undefined ? '—' : String(Math.round(v / 1000)));
console.log('kassa / eget kapital / förändring (tkr)');
for (const p of Object.keys(rows)) console.log(p.padEnd(18), LOKALER.map((l) => { const v = rows[p][l]; return v ? `${k(v.meanCashEnd)}/${k(v.meanEquity)}/${k(v.meanEquityChange)}${v.closed ? `(${v.closed})` : ''}` : '—'; }).join(' | '));
for (const [p, v] of Object.entries(vagnen)) console.log('vagnen', p.padEnd(18), v ? `${k(v.meanCashEnd)}/${k(v.meanEquity)}/${k(v.meanEquityChange)} vinbar ${v.reachedVinbar} bistro ${v.reachedBistro}` : '—');
console.log(JSON.stringify(goal));
