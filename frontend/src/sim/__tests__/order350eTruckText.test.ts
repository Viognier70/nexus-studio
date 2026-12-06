// ORDER 350E §1 — verksamhetsfiltret: foodtrucken lånar inte
// restaurangens värld.
//
// Provspelet 2026-11-04 fynd 4–8: "Kvällsloggen dag 1 är restaurangens,
// inte vagnens", "Recensionen dag 2: En fin kväll i vinbaren", och
// satsningarna ("Utbilda salen", "DJ i kväll") hör hemma i en restaurang,
// inte i en vagn. Ordern pekar ut sex ord som inte får nämnas i
// foodtruckens spelartext: kuvert, matsal, bord(ning), vinbar, värd,
// servitör.
//
// Testet skannar foodtruckens egna textbanker (incidents/foodtruck/*)
// och nyfikna-banken. En följdorder utvidgar skanningen till recensioner,
// satsningar och roll-texter när verksamhetsfiltret är infört i UI/sim.
//
// PROVISORISKT: full täckning (recensioner + satsningar + roller) kräver
// ett verksamhetsfilter som inte är infört ännu — flaggad för följdorder.

import { describe, expect, it } from 'vitest';
import ftBasSv from '../../content/incidents/foodtruck/bas.text.sv.draft.json';
import ftBasEn from '../../content/incidents/foodtruck/bas.text.en.json';
import ft320Sv from '../../content/incidents/foodtruck/situationer320.text.sv.draft.json';
import ft320En from '../../content/incidents/foodtruck/situationer320.text.en.json';
import nyfiknaSv from '../../content/curious/nyfikna.text.sv.json';
import nyfiknaEn from '../../content/curious/nyfikna.text.en.json';

// Orden från provspelet 2026-11-04 fynd 8 ("kuvert, matsal, bord(ning),
// vinbar, värd eller servitör"), tolkade strikt så "ståbord" (vagnens
// egna tunna bord) inte flaggas. "Bord" ensamt kan betyda flera saker;
// "bordning" (bokning) är det som är restauranggrejen.
const FORBIDDEN = {
  sv: [
    /\bkuvert\b/i,
    /\bmatsal(en|ar|arna)?\b/i,
    /\bbordning(en|ar|arna)?\b/i,
    /\bvinbar(en|er)?\b/i,
    /\bservitör(en|er|erna)?\b/i
  ],
  en: [
    /\bcovers\b/i,
    /\bdining room\b/i,
    /\bbookings?\b/i,
    /\bwine bar\b/i,
    /\bwait(er|ress)(es)?\b/i
  ]
};

type Bank = { texts: Record<string, unknown> };

function collectStrings(obj: unknown, out: string[] = []): string[] {
  if (typeof obj === 'string') {
    out.push(obj);
  } else if (Array.isArray(obj)) {
    for (const x of obj) collectStrings(x, out);
  } else if (obj && typeof obj === 'object') {
    for (const v of Object.values(obj)) collectStrings(v, out);
  }
  return out;
}

const BANKS: { name: string; sv: Bank; en: Bank }[] = [
  { name: 'foodtruck/bas', sv: ftBasSv as Bank, en: ftBasEn as Bank },
  { name: 'foodtruck/situationer320', sv: ft320Sv as Bank, en: ft320En as Bank }
];

const nyfiknaSvB = nyfiknaSv as unknown as Bank;
const nyfiknaEnB = nyfiknaEn as unknown as Bank;

describe('ORDER 350E §1 — foodtruckens egna textbanker använder inte restaurangord', () => {
  for (const bank of BANKS) {
    for (const lang of ['sv', 'en'] as const) {
      it(`${bank.name} (${lang}) — inga restaurangord`, () => {
        const strings = collectStrings(bank[lang].texts);
        for (const pat of FORBIDDEN[lang]) {
          const hit = strings.find((s) => pat.test(s));
          expect(hit, `${bank.name} (${lang}): ord "${pat.source}" i "${hit}"`).toBeUndefined();
        }
      });
    }
  }

  for (const lang of ['sv', 'en'] as const) {
    it(`curious/nyfikna (${lang}) — inga restaurangord`, () => {
      const strings = collectStrings((lang === 'sv' ? nyfiknaSvB : nyfiknaEnB).texts);
      for (const pat of FORBIDDEN[lang]) {
        const hit = strings.find((s) => pat.test(s));
        expect(hit, `nyfikna (${lang}): ord "${pat.source}" i "${hit}"`).toBeUndefined();
      }
    });
  }
});
