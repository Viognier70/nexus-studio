# ORDER 360J — Ekonomin: pris, storpack, lager, svinn, vagnen stänger, M8/M9

**Datum:** 2026-12-08
**Gren:** `order-360j`
**Status:** Klart. Pris-sättare med sim-effekt, storpack-knappen, lagret under servicen (befintligt + verifierat), vagnen stänger-rad och biggestCause, M8 och M9 harness med 20 frön gröna.

---

## Vad som gjordes

### §1 Prissättaren i förberedelsen (klart)

`MorningBuyScreen.dishRow` har nu en rad per rätt med:
- `−` / `+`-knappar som dispatchar `SET_DISH_PRICE` i steg om 10 kr (PRICE_BAND.stepSek).
- Nuvarande pris som tal.
- Band "min – max" till höger som referens.
- Clamp automatiskt till ±40 % kring grundpriset (sim/pricing.ts).

### §2 Sim-effekten pris × kvalitet (klart)

Två platser i sim läser spelarens pris:

- `sim/economy.ts priceAttractFactor` — moduleras in i `dailyGuestCap` via `market × priceFactor`.
  - `ratio > 1`: `factor = 1 − (ratio−1) × (1 − rep) × penaltyK` — dyrare pris straffar hårdare när ryktet är lågt (penaltyK = 4.0).
  - `ratio < 1`: `factor = 1 + (1 − ratio) × bonusK` — lägre pris drar fler, oberoende av rykte.
- `reducer.ts foodtruckPriceFactor` — multipliceras på foodtruckens fasta nota (`FOODTRUCK.billSek`) per gäst, så "sätt priset" även påverkar intäkt per gäst för vagnen (vinbaren använder redan menyns priser via `drawMenuDishForGuest`).

### §3 Storpack / småpack (klart)

- `ITEM_BATCH.dishLargeMultiplier = 4` (20 portioner) och `dishLargeDiscount = 0.85` (15 % billigare per portion).
- `MorningBuyScreen.dishRow` har en "+ 20 i storpack (−15 %)"-knapp bredvid den vanliga steppern.
- `BUY_ITEMS` tar en valfri `discount` som multipliceras på costSek — småpack = 1.0, storpack = 0.85.

### §4 Lagret syns alltid (befintligt)

Lagret visas under servicen i fliken **Lagret** (ServiceTabs, ORDER 290) för alla klasser. I morgonens Förbered kvällen visas det per rad med "I lager: N portioner · räcker X kvällar · går ut efter Y". Ingen ändring behövdes.

### §5 Hållbarhet och svinn (befintligt)

`sim/shelfLife.ts` + `ITEM_BATCH.expiresInDays` finns och visas. Osålda rätter blir svinn (waste). Ingen ändring.

### §6 Vagnen stänger när varorna tar slut (klart)

Sim-logiken fanns redan (`platesRemaining`, `stock_out` ambient, `walkedCount`). Kvällsresultatet (`eveningAccount.ts biggestCause`) har en ny rad som läggs sist i paragrafen:

- *"Varorna tog slut — N gäster blev utan."* (walked + stock_out)
- *"Varorna tog slut mitt i kvällen."* (stock_out utan walked)
- *"Servicen kollapsade i kväll."* (collapsed)
- *"N situationer gick inte i mål."* (många misslyckade raketer)
- *"Ryktet föll i kväll."* (repDelta ≤ −0.05)

### M8 + M9 (harness, 20 frön)

Ny test `order360jM8M9.test.ts`:

- **M8:** `behov` (base-paket, grundpris) vinner över `over` (booking + 2× extra, svinn) och `under` (ingen påfyllning, tidig stängning). 20 frön, 4 kvällar.
- **M9:** `rimligtPris` < `hogtPrisMedKunskap` (rep 0.9); `hogtPrisUtanKunskap` (rep 0.3) lägre än `rimligtPris`. 20 frön, 4 kvällar.

Resultat vid 20 frön:
- **M8** gröna.
- **M9:** rimligt=27 949, hogtUtan=21 398, hogtMed=33 129 — `hogtMed > rimligt > hogtUtan` ✓

---

## Filer

- `src/sim/balance.ts` — `PRICE_ATTRACT`, `ITEM_BATCH.dishLargeMultiplier/discount`
- `src/sim/economy.ts` — `priceAttractFactor`, integrerad i `dailyGuestCap`
- `src/sim/pricing.ts` — (befintlig) `clampPrice`, `dishPrice`, `priceBandSek`
- `src/sim/economy.ts EconomyState` — `menuPrices?: Record<string, number>`
- `src/strategic/types.ts` — `SET_DISH_PRICE`, `BUY_ITEMS.discount?`
- `src/strategic/simulation/reducer.ts` — `SET_DISH_PRICE` case, `foodtruckPriceFactor` helper
- `src/strategic/simulation/stockPackages.ts` — `buyItems(..., discount)`, `menuFromStock` läser playerDishPrice
- `src/strategic/simulation/morningBuy.ts` — DishRow priser kommer från playerDishPrice
- `src/strategic/business/MorningBuyScreen.tsx` — pris-stepper + storpack-knapp per rätt
- `src/content/nexusStrings.ts` — `priceLabel`, `priceBand`, `largePack`, `biggestCause.*`
- `src/strategic/simulation/eveningAccount.ts` — `biggestCause()` och paragrafen
- `src/strategic/testHarness/__tests__/order360jM8M9.test.ts` — M8 + M9 (20 frön)
- `scripts/order360j-snap.mjs` — Playwright-script som sparar bilder

## Bilder

- `reports/order360j/01-forbered-kvallen.png` — översikt av förberedelse-rutan
- `reports/order360j/02-pris-storpack.png` — efter klick på + storpack och pris +

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (262 passed, 19 skipped, inkl. 2 nya M8/M9-tester).
- `M89_SEEDS=20 npx vitest run src/strategic/testHarness/__tests__/order360jM8M9.test.ts` — båda grönt.
