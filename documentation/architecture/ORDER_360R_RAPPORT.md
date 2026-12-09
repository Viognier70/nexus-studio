# ORDER 360R — Foodtruckens lager (storpack/småpack, svinn, stängning)

**Datum:** 2026-12-09
**Gren:** `order-360r` (från `order-360q`)
**Status:** Klart. Lagret syns i förberedelsen och under kvällen; storpack och småpack köps på morgonen; färsk mat håller två kvällar och det som går ut blir svinn i kronor; vagnen stänger när lagret tar slut och ryktet sjunker. M8 skiljer typerna åt med 20 frön.

---

## Vad som byggdes

### 1. Datamodell — `src/sim/truckInventory.ts`

En ny modul för foodtruckens lager. Rena funktioner:

- `truckPackDetails('small' | 'large')` — portioner och kostnad per paket:
  - **småpack:** `ITEM_BATCH.dish = 5` portioner till fullt pris per portion (`FOODTRUCK.billSek × FOODTRUCK.goodsShare ≈ 33,25 kr`).
  - **storpack:** `ITEM_BATCH.dish × ITEM_BATCH.dishLargeMultiplier = 20` portioner, 15 % rabatt (`× ITEM_BATCH.dishLargeDiscount = 0,85`).
- `addTruckLot(inv, pack, day)` — lägger till ett parti med inköpsdag och `lastEvening = day + TRUCK_SHELF_EVENINGS − 1` (= två kvällar, inköpskvällen medräknad).
- `takeOneTruckPortion(inv)` — tar en portion ur det äldsta partiet; signalerar `taken=false` när lagret är tomt.
- `settleTruckWaste(inv, day)` — partier vars sista kväll har passerat kastas; värdet i kronor skrivs ut, resten står kvar till nästa dag.

### 2. Reducer-åtgärder — `src/strategic/simulation/reducer.ts`

- Nytt action `BUY_TRUCK_PACK { pack: 'small' | 'large' }` (ny i `SimAction`). Fungerar bara i morgonen med `businessClass === 'foodtruck'`. Lägger ett parti i `day.truckInventory` och drar kostnaden ur kassan direkt (kassabokens rad **Vagnens lager: storpack/småpack, N portioner**).
- `openService` sätter `day.truckInventory.startPortions`, nollställer `servedTonight` och rensar `day.truckSoldOutAt` från föregående kväll.
- `payGuest` för foodtrucken: när `day.truckInventory` finns räknas en portion ned per betalande gäst. När lagret är tomt:
  1. Klockslaget för stängning skrivs (`day.truckSoldOutAt`, också till `day.foodOutClock` för kvällens största orsak).
  2. **Ryktet sjunker** — `spreadWord(draft, CONSEQUENCES.street.perWrong × 2)` (−0,16).
  3. Eventet "Varorna tog slut HH.MM — vagnen stänger" läggs i strömmen.
  4. Gästen räknas som walked och går utan att betala. Alla följande gäster vänder också.
- `END_EVENING` (service-stängning): `settleTruckWaste` kastar partier vars sista kväll har passerat; kostnaden dras från kassan (kategorin **waste**), kvällens resultat minskas och raden **Svinn efter kvällen: N portioner (X kr)** läggs i strömmen.

### 3. Testharnessen — `src/strategic/testHarness/weekHarness.ts`

Ny `MorningPlan.truckStock: 'under' | 'behov' | 'over' | 'none'`:

- **under:** 2 småpack = 10 portioner (vagnen stänger tidigt varje kväll).
- **behov:** 3 storpack = 60 portioner (nära `FOODTRUCK.capPerEvening = 75`).
- **over:** 5 storpack = 100 portioner (30+ portioner svinn per kväll).
- **none:** inget inköp.

### 4. Gränssnittet

- **Morgonen (`DayActionBar`, `TruckInventoryPrep`):** Två knappar — småpack och storpack — med antal portioner och kostnad. En rad visar "I lager: N portioner" och vid behov "Färsk: X · går ut i kväll: Y". Varning "Kassan räcker inte till paketet" när pengarna inte räcker. Intro-text: "Köp portioner i storpack (20 st, 15 % rabatt) eller småpack (5 st, fullt pris). Färsk mat håller två kvällar. Tar varorna slut stänger vagnen, och ryktet sjunker för gästerna som kommer senare."
- **Servicen (`TruckStockHud`):** En panel uppe i högra hörnet visar "Lagret: N" eller "Vagnen stängd" medan servicen pågår.
- **Strängtabellen:** Nytt block `truckStock.*` i `nexusStrings.ts` — svenska och engelska sida vid sida.

---

## M8 och M9 — 20 frön

Körning: `M89_SEEDS=20 npx vitest run src/strategic/testHarness/__tests__/order360jM8M9.test.ts`

| Spelartyp | Slutkassa (snitt) | Kommentar |
|---|---|---|
| M8 behov | **28 504** | Köper 3 storpack = 60 portioner, täcker ungefär dagens tak. |
| M8 over  | 24 109 | Köper 5 storpack = 100 portioner. Svinnet (ca 30/kväll) biter. |
| M8 under | 13 804 | Köper 2 småpack = 10 portioner. Vagnen stänger tidigt varje kväll, rykte faller. |
| M9 rimligt | 28 504 | Grundpris, rimligt rykte. |
| M9 hogtMed | **36 389** | Max pris × god reputation. |
| M9 hogtUtan | 19 155 | Max pris × lågt rykte — straffet som utlovat. |

Båda tester gröna, 20 frön. `expect(mb).toBeGreaterThan(mo)` och `expect(mb).toBeGreaterThan(mu)` håller.

Siffrorna kommer ur testets `console.log` (inte från rapporten) — se `src/strategic/testHarness/__tests__/order360jM8M9.test.ts:111, 137`.

---

## Filer

- `src/sim/truckInventory.ts` — datamodellen och svinnavräkningen.
- `src/strategic/types.ts` — `DayState.truckInventory`, `DayState.truckSoldOutAt`, `lastTruckWaste` och `BUY_TRUCK_PACK`.
- `src/strategic/simulation/reducer.ts` — `buyTruckPack`, lagerkontroll i `payGuest`, svinnavräkning vid stängning.
- `src/content/nexusStrings.ts` — `truckStock.*` texter (sv/en).
- `src/strategic/business/TruckInventoryPrep.tsx` — morgonens köpknappar och lagerraden.
- `src/strategic/ui/service/TruckStockHud.tsx` — lagret i serviceläget.
- `src/strategic/scenario/DayActionBar.tsx` — monterar `TruckInventoryPrep` i truck-menu-boxen.
- `src/strategic/StrategicApp.tsx` — monterar `TruckStockHud` i HUD-raden.
- `src/strategic/testHarness/weekHarness.ts` — `MorningPlan.truckStock` + inköpslogik.
- `src/strategic/testHarness/__tests__/order360jM8M9.test.ts` — uppdaterat M8 att skilja typerna med `truckStock`.
- `src/sim/__tests__/order360rTruckInventory.test.ts` — rena tester för modulen (8 testfall).

## Verifiering

- `npm run typecheck` — grön.
- `npx vitest run src/sim/__tests__/order360rTruckInventory.test.ts` — 8 tester gröna.
- `M89_SEEDS=20 npx vitest run src/strategic/testHarness/__tests__/order360jM8M9.test.ts` — båda testerna gröna.
- Hela sviten: se slutleveransen för 360.

## Att förbättra

- Lagret i service-HUD:en är en enkel panel; en fullständig placering vid luckan med animation av portioner som räknas ned sparas till följdorder.
- `TRUCK_SHELF_EVENINGS = 2` är en konstant; framtida ordrar kan diffa per kök (svensk grill vs. Balkan vs. tapas).
- `openQuestion` ingår ännu inte i `ITEM_BATCH.dishLargeDiscount` eller `TRUCK_SHELF_EVENINGS`; en öppen fråga om kalibreringen (F53 eller en ny) kan läggas.
