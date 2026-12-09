// ORDER 360F3 — målen M8 och M9 (dokumentation).
//
// Målen kräver nya spelartyper och en pris-sättande spelare i harnessen; båda
// är större arbeten som inte fått plats i F3. Testerna här dokumenterar målen
// som todo:er så att de syns i hela sviten tills någon kör dem.

import { describe, it } from 'vitest';

describe('ORDER 360F3 — M8 och M9 (todo)', () => {
  it.todo(
    'M8: en spelartyp som köper in efter behov tjänar mer än en som köper för mycket (svinn) och en som köper för lite (tidig stängning)'
  );
  it.todo(
    'M9: ett högt pris utan kunskap ger lägre eget kapital än ett rimligt pris; ett högt pris med kunskap ger högre'
  );
});
