// ORDER 333 C — byn i sommarskrud (avsnitt 8 punkt 3: "Säsongen är sommar, och byn ska se ut som sommar: grönska,
// ljus och folk på gatan. Hösten blir säsong två, senare."). Simuleringens säsong är redan sommaren (balance.ts
// DISTRICTS: vecka 1 midsommar, vecka 8 kräftskivan); här är det som syns. Hösten är kvar som DEV-växeln J
// (lib/devToggles.ts) och som Designs kvällshimmel (villageEvening.ts SKY).
// Talen är Codes val tills Design levererar en sommarkväll; D15:s sommar (kvarterRita.js SEASON.summer: marken
// #4e5a33, kronorna gröna, färre tända fönster) är förebilden.
import { useEffect, useState } from 'react';
import { devToggles, type SeasonKey } from '../../lib/devToggles';
import type { SkyKey } from './villageEvening';

/**
 * Sommarkvällens himmel efter kvällens gång e (samma form som villageEvening.ts SKY). Servicen går 18–23, och i
 * Grythyttan går solen ned omkring 22 i början av sommaren: kvällen börjar i eftermiddagsljus (e 0), har
 * solnedgången mot slutet (e 0,6) och slutar i en ljus sommarnatt (e 1), ljusare än höstens skymning (SKY e 0).
 * "moon" är solen och sedan nattens ljus, som i SKY.
 */
// ORDER 404 Del 3 iter 4 (Anders 2026-12-21): Mörkare sommarkväll så scenen
// tydligt går mot blått och mörkt kl 20-21 i stället för att se ut som dag
// hela kvällen. Solen går ned omkring 21.30 i Grythyttan på midsommaren;
// mellanläget kl 20-21 är fortfarande ljus men inte DAG. e=0.6 ska redan
// visa en gyllene skymning som tippar över i blått, inte en ljus dag med
// lite varmare toner.
// ORDER 407 Del 1 (Anders 2026-12-23): SUMMER_SKY hemiGround flyttad från
// mättad olivgrön till neutral varmgrå (`#5f6c44` → `#7c7466` vid e=0,
// `#3a4530` → `#50483d` vid e=0.6, `#1f2632` → `#28272a` vid e=1) så vita
// material inte får grönt tint från hemisphere-ljuset. Scenen är fortfarande
// sommar men marken reflekterar neutralt, inte som ett klart gräsfält.
export const SUMMER_SKY: SkyKey[] = [
  { e: 0,   bg: '#a7c0dc', hemiSky: '#f6efe0', hemiGround: '#7c7466', hemi: 4.4, moon: '#ffe6b8', moonI: 2.4, lake: '#4f7fae', exposure: 1.20 },
  { e: 0.6, bg: '#5a6d8c', hemiSky: '#889ab8', hemiGround: '#50483d', hemi: 1.8, moon: '#ffa070', moonI: 1.2, lake: '#3a5078', exposure: 1.00 },
  { e: 1,   bg: '#1b2740', hemiSky: '#4458a0', hemiGround: '#28272a', hemi: 0.8, moon: '#8ea5d8', moonI: 0.8, lake: '#1c2940', exposure: 0.90 }
];

/** Markens färger på sommaren (OsmTerrain.tsx): grönare bete, torrt hö i stället för bar jord. Höstens står där. */
export const SUMMER_GROUND = { base: '#5f7f48', dry: '#7f8450', moss: '#527046', peat: '#455234', gravel: '#a89f88' } as const;

/** Folk på gatan: fler gående i byn och fler sällskap i kvarteren en sommarkväll (OsmPedestrians, districtStreet). */
export const SUMMER_STREET = { walkersK: 1.6 } as const;

/** Säsongen som syns: sommaren, eller hösten när DEV-växeln J är slagen (devToggles). */
export function useVisibleSeason(): SeasonKey {
  const [season, setSeason] = useState<SeasonKey>(() => devToggles.season);
  useEffect(() => devToggles.subscribe((s) => setSeason(s.season)), []);
  return season;
}
