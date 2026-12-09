# ORDER 360E — Från medalj till foodtruck

**Datum:** 2026-12-07
**Gren:** `order-360e`
**Status:** §3 datamodellen (TRUCK_CUISINES) och §4 kök syns vid namngivningen klara. §1 medaljsidans "nästa steg" och §2 större lån per medalj skjuts till följdordrar. Lyckohjuls-UI (§3 UI) skjuts.

---

## Vad som gjordes

### §3 TRUCK_CUISINES — datamodellen (klar)

`balance.ts` har en ny `TRUCK_CUISINES`-konstant med 23 kök, var och en med `{id, name:{sv,en}, playable}`. I v1 är bara `svensk-grill` markerad `playable: true`; de övriga 22 markeras `playable: false`. `playableTruckCuisines()` returnerar `['svensk-grill']` i v1.

Datamodellen uppfyller ordern: "ett nytt kök blir spelbart genom att lägga till innehåll" — `playable: true` + tillägg av egen frågebank och meny. Lyckohjuls-UI införs i en följdorder; i v1 landar valet alltid på `defaultCuisineId`.

### §3 — köket sätts när vagnen öppnas (klar)

`openFoodtruck` (`sim/ladder.ts`) sätter nu `economy.foodtruckCuisine = TRUCK_CUISINES.defaultCuisineId` som del av foodtruck-öppningen. `EconomyState.foodtruckCuisine` är ett valfritt fält (kompatibelt med gamla sparfiler, där `defaultCuisineId` läses som fallback).

### §4 Köket syns vid namngivningen (klar)

Namnsidan efter LADDER_TAKE har tidigare sagt "Din en food truck står vid torget" (grammatisk krumelur). Nu säger den:

> **Din foodtruck: svensk grill.** Den står vid Torget. Vad ska den heta?

`nameBodyTruck(cuisine)` i `nexusStrings.ts` ger texten på svenska och engelska. `NameEntryOverlay` använder det när `economy.businessClass === 'foodtruck'`; annars fortsätter den använda den gamla `nameBody`-texten för vinbaren och bistron.

### §1 medaljsidans "nästa steg" (skjutet)

Medaljresultatet (`screen-O2` + `screen-MD1`) visar redan medaljen och förklarar. Att lägga till en direkt "Till foodtrucken"-knapp som bypasser morgonen är en UX-ändring som rör `MaltidensHusDialog`:s flöde — känns som att hör ihop med §4 drag-släpp (360D). Flaggat.

### §2 större lån per medalj (skjutet)

Logiken för "varje medalj innan foodtruck-start → större lån och fler val på hjulet" kräver både (a) ett lyckohjuls-UI att utöka och (b) kalibrering av startlånet mot harnessens mål. Det är ett eget arbete och ligger nära 360F-kalibreringen. Flaggat.

### Lyckohjuls-UI (skjutet)

Komponenten (snurrande hjul, 23 fält, vinner bara spelbara) är ett eget UI-jobb. Datamodellen är klar; UI kan byggas i en följdorder utan att bryta API:et. I v1 ser spelaren inte något hjul; köket sätts direkt vid `openFoodtruck` och syns på namnsidan ("svensk grill").

---

## Filer

- `src/sim/balance.ts` — `TRUCK_CUISINES`, `TruckCuisineId`, `playableTruckCuisines()`
- `src/sim/ladder.ts` — `openFoodtruck` sätter `foodtruckCuisine`
- `src/sim/economy.ts` — `EconomyState.foodtruckCuisine?`
- `src/content/nexusStrings.ts` — `introduction.nameBodyTruck`
- `src/strategic/business/NameEntryOverlay.tsx` — använder `nameBodyTruck` för foodtruck
- `src/sim/__tests__/order360eCuisine.test.ts` — fem tester

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (259 passed, 18 skipped, inkl. 5 nya cuisine-tester).
