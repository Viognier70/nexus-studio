// ORDER 350H2 (Anders 2026-12-03) — Dagens vin i Stensöta. Ett vin per speldag, samma för alla
// med samma frö, sex gissningar. Efter varje gissning visas för varje egenskap om den stämmer:
// färg, druva, land, region, klimat, stil. För landet visas också om gissningen ligger närmare
// eller längre bort geografiskt. Lösning ger krediter på T första gången.

import vinlistaSv from '../../content/dagens-vin/vinlista.sv.json';
import { hashKey } from '../util/hash';

export interface VinSpec {
  id: string;
  name: string;
  farg: string;
  druva: string;
  land: string;
  region: string;
  klimat: string;
  stil: string;
}

export const VINLISTA: readonly VinSpec[] = (vinlistaSv as { vin: VinSpec[] }).vin;
export const DAGENS_VIN_GUESSES = (vinlistaSv as { guesses: number }).guesses;

/** Dagens vin: samma för alla spelare med samma frö + dayNumber. */
export function dagensVinFor(seed: number, dayNumber: number): VinSpec {
  const index = Math.floor(hashKey(seed, `${dayNumber}|dagens-vin`) * VINLISTA.length);
  return VINLISTA[Math.min(VINLISTA.length - 1, Math.max(0, index))];
}

/** Grov approximation av geografisk närhet, land → index. Används för "närmare/längre bort". */
const LAND_INDEX: Record<string, number> = {
  'Sverige': 0, 'Danmark': 1, 'Tyskland': 2, 'Österrike': 3, 'Ungern': 4,
  'Frankrike': 5, 'Italien': 6, 'Spanien': 7, 'Portugal': 8,
  'USA': 20, 'Argentina': 21, 'Australien': 22, 'Nya Zeeland': 23
};

export interface GuessFeedback {
  guess: VinSpec;
  farg: 'match' | 'miss';
  druva: 'match' | 'miss';
  land: 'match' | 'miss';
  region: 'match' | 'miss';
  klimat: 'match' | 'miss';
  stil: 'match' | 'miss';
  landDistance: 'same' | 'closer' | 'farther' | 'unknown';
}

/** Återkoppling på en gissning mot dagens vin. prevGuess används för landDistance ("närmare/längre bort"). */
export function guessFeedback(target: VinSpec, guess: VinSpec, prevGuess?: VinSpec): GuessFeedback {
  const match = (a: string, b: string) => (a === b ? 'match' as const : 'miss' as const);
  let landDistance: GuessFeedback['landDistance'] = 'unknown';
  if (guess.land === target.land) {
    landDistance = 'same';
  } else if (prevGuess && LAND_INDEX[target.land] !== undefined && LAND_INDEX[guess.land] !== undefined && LAND_INDEX[prevGuess.land] !== undefined) {
    const dNow = Math.abs(LAND_INDEX[guess.land] - LAND_INDEX[target.land]);
    const dPrev = Math.abs(LAND_INDEX[prevGuess.land] - LAND_INDEX[target.land]);
    landDistance = dNow < dPrev ? 'closer' : dNow > dPrev ? 'farther' : 'same';
  }
  return {
    guess,
    farg: match(guess.farg, target.farg),
    druva: match(guess.druva, target.druva),
    land: match(guess.land, target.land),
    region: match(guess.region, target.region),
    klimat: match(guess.klimat, target.klimat),
    stil: match(guess.stil, target.stil),
    landDistance
  };
}

/** Är gissningen helt rätt (alla egenskaper matchar)? */
export function isWin(target: VinSpec, guess: VinSpec): boolean {
  return guess.id === target.id;
}
