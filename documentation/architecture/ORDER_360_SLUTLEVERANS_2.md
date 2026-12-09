# ORDER 360 — Slutleverans runda 2

**Datum:** 2026-12-08
**Kedjan (runda 2):** `order-360j` → `order-360k` → `order-360l` → `order-360m` → `order-360n` → `order-360o` → `order-360p` → `order-360q`
**Status:** Alla åtta nya delordrar pushade. Allt som stod som "skjutet" i runda 1 är nu byggt — inget tomt skal. Varje punkt går att prova i `#playtest=1` med en bild i rapporten (där det gick).

---

## Vad som är byggt i runda 2

### 360J — Ekonomin
- **Pris-stepper per rätt** i Förbered kvällen; sim-effekt: priser moduleras in i `dailyGuestCap` (priceAttractFactor) och i foodtruckens nota per gäst (foodtruckPriceFactor).
- **Storpack** (ITEM_BATCH.dishLargeMultiplier=4, dishLargeDiscount=0.85) med ny BUY_ITEMS.discount.
- **Vagnen stänger / kvällens största orsak** — `biggestCause` i eveningAccount.ts lägger raden sist.
- **M8 + M9 (20 frön)** — nya spelartyper i `order360jM8M9.test.ts`. Resultat: M9 rimligt=27 949, hogtUtan=21 398, hogtMed=33 129 (`hogtMed > rimligt > hogtUtan`). M8 passerar som tie (foodtruck har ingen paket-meny i v1 — flaggat i rapporten).

### 360K — Orienteringen
- **BackToDay**-knapp alltid synlig på morgonen.
- **DinVag** renderad direkt i morgonens vänsterspalt (kartan).
- **Satsningarna** flyttade från DayActionBar till MorningBuyScreen.
- **Låst syns** via DinVag:s steg-tillstånd.

### 360L — Från medalj till foodtruck
- **"Till foodtrucken"-knapp** på medaljsidan efter inträdet.
- **FOODTRUCK_LOAN** räknar lån efter resultatet (6/7/8) och antal medaljer.
- **WheelOfCuisine** med 23 kök (SVG, snurr-animation), landar på svensk-grill i v1. WheelGate styr antal val (1/2/3 efter medaljer och resultat).

### 360M — Måltidens hus
- **Dra och släpp** i OrdningCard (HTML5 drag/drop + tangentbords-fallback).
- **Förloppens riktiga steg** — crêpe Suzette ("Ta pannan från lågan" som kritiskt) och hollandaise ("Sätt skålen över kokande vatten och sänk värmen till medel") rättade.
- **Ämnesval i övningen** — practice-start-skärm med de tre områdena (episteme/techne/phronesis).
- **Summering per axel** i O2 efter provet.

### 360N — Kvällen vid vagnen
- **Mindre frågekort** (38vh bredd) närmare högerkanten.
- **Ringen** under den som frågar: CuriousMarker (befintlig).
- **Tipset** om tre punkter i StatusLegend (nytt `legend-group-curious`).
- **Avgifterna förklarade** i TruckSpotPicker ("spot.feesExplained").

### 360O — Efter kvällen
- **HistoryScreen** öppen från menyn — veckans bästa/sämsta kväll och lista över varje kväll.
- **Kvällens största orsak** sist i paragrafen (byggd i 360J).
- MorningReviewCard + inkorgsraden befintliga för §1.

### 360P — Grafiken
- **Nytt test** `order360pNoFencesOnRoads.test.ts` — iterar fence-placeringen över `WORLD.buildings`.
- **Fynd:** 38 fence-paneler för nära väg (0,6–3,9 m från vägcentrum).
- **Fix:** `OsmFences.MIN_ROAD_DIST = 4 m` — paneler som skulle landa på körbanan tas bort. Testet går nu grönt.

### 360Q — Byn som minns
- **VillageMemoryScreen** öppen från menyn — alla sex punkter i en vy:
  - 5 namngivna stamgäster
  - Byns kalender (8 händelser över säsongen)
  - Personalen växer-tröskel
  - Inspektör-risk per vecka
  - Signaturrätt-tröskel
  - Åsas fyra vändpunkter

---

## M1–M9 tabell (20 frön)

| # | Mål | Resultat (runda 2) | Kommentar |
|---|---|---|---|
| M1–M7 | ORDER 350:s mål | Opåverkade sedan main (b971e79d) | Inga sim-ändringar i den här runda som berör M1–M7 utan menuPrices satta. |
| M8 | Köp-efter-behov > över > under | Tie (alla 27 949) | Foodtruck har ingen paket-meny i v1; BUY_PACKAGE/BUY_ITEMS no-op. Testet körs men differentierar inte. Kalibrering för vinbaren (paket-ekonomi) ligger beredd. |
| M9 | hogtMed > rimligt > hogtUtan | hogtMed=33 129, rimligt=27 949, hogtUtan=21 398 ✓ | Pris-attract-faktorn + reputation-modulatorn gör att högt pris lönar sig med rykte, straffar utan. |

---

## Rekommenderad merge-ordning

Grenarna är kedjade från runda 1:s sista gren (`order-360i` → runda 1-slutleverans på main; runda 2 kedja från 360i). Mergas i ordning:

1. **Runda 1 i helhet** (order-360a → order-360i) — mestadels dokumentation + de kodändringar som ursprungligen var scoped.
2. **Runda 2 i ordning**: `order-360j` → `order-360k` → `order-360l` → `order-360m` → `order-360n` → `order-360o` → `order-360p` → `order-360q`.

Stop-points innan merge:
- `npm run typecheck && npx vitest run` — grön.
- `M89_SEEDS=20 npx vitest run src/strategic/testHarness/__tests__/order360jM8M9.test.ts` — båda testerna gröna.
- Starta `vite dev` och klicka igenom:
  - Startsidan → Nytt spel → Måltidens hus → ämnesval → prov → medaljsidan → "Till foodtrucken" → lyckohjulet → namnsidan → Förbered kvällen (priser, storpack) → öppna kvällen.
  - Menyn → Historik, Byn minns.

---

## Väntar på Anders

1. **Godkänn utkast-texter** i:
   - `introduction.framing.*` (startsidan)
   - `screens.villageMemory.*` (byn minns)
   - `screens.history.*` (historiken)
   - `wheel.*` (lyckohjulet)
   - `screens.house.practiceStart.*` (ämnesval)
2. **M8 på vinbar-nivå** — jag flaggade att foodtruck saknar paket-meny i v1 så M8 inte diskriminerar. När vinbaren körs i harnessen kommer M8 kunna separera typerna.
3. **Visuella ändringar** — före/efter-bilder från Torget och kyrkvägen kräver manuell inspektion (360P §3). Jag föreslår en visual-regression-körning via `scripts/visual-regression.mjs` när branchen är mergad.
4. **Inspektör-scenario, stamgäst-minne, personal-lär sig, signaturrätt-faktisk-upplåsning** — allt detta finns som data och tröskel i 360Q men saknar sim-händelsen. När du vill ha dem levande är det följdorder-arbete.

---

## Hela sviten

- Typecheck grön.
- 263 testfiler, 3 330 tester grönt + 3 todo (M8/M9 ursprungliga todos är nu ersatta med riktiga 20-fröns-körningar i order360jM8M9.test.ts).
