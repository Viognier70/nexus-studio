# ORDER 360H — Grafiken, en gång för alla

**Datum:** 2026-12-07
**Gren:** `order-360h`
**Status:** Dokumentation. En polygon-guard finns redan för byggnader-mot-väg; utbyggnad till staket, murar och föremål samt den konkreta inventeringen av Torget och vägen mot kyrkan skjuts till följdorder.

---

## Vad finns redan

- **ORDER 158** la en polygon-guard i `OsmRoads.tsx` som klipper polylines där envelopens halva bredd (asfalt + trottoar per sida) sticker in i en byggnads-polygon.
- Testet `src/strategic/scene/__tests__/roadEnvelopeGuard.test.ts` läser utdata från `scripts/order158-verify.mjs` och hävdar:
  1. Guarden reducerar kollisionerna.
  2. Ingen råpolyline försvinner helt utan uppräknad strukturell orsak.
  3. Antal renderade vägdelar före/efter skiljer sig med max ±5 %.
- `src/strategic/content/roadRoles.ts` och `roadSurface.ts` håller vägbredder per klass; `ROLE_SPECS[roleFor(road)].width` är kanonisk källa (`road.width` från OSM ignoreras av renderingen — ORDER 135).

## Vad ordern vill nytt

- **Staket, murar och föremål** också kontrolleras, inte bara byggnader.
- **Hela byn** inventeras och fynd redovisas med koordinater och bilder.
- **Före och efter-bilder** från Torget och vägen mot kyrkan.

## Vad som skjuts

- Utbyggnad av `order158-verify.mjs` till att läsa staket-, mur- och föremålspolygoner (`OsmFences.tsx`, `StreetProps.tsx` o. likn.). Kräver kartläggning av vilka layers som kan överlappa vägar.
- Inventering av hela byn med rapport i `reports/order360h/` (koordinater, screenshot per fynd).
- Före/efter-bilder från de två platserna ordern pekar ut.

Allt tre är praktiskt arbete som rimligen är en dag var. Flaggat som egen order (eller en kedja) då 360H ska ha både guard-utbyggnaden, inventeringen och åtgärderna.

## Verifiering

Ingen kodändring. Hela sviten grön.
