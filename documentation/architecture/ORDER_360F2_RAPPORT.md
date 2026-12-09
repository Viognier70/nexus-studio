# ORDER 360F2 — Pris som löfte

**Datum:** 2026-12-07
**Gren:** `order-360f2`
**Status:** Datamodellen klar (`menuPrices`, `PRICE_BAND`, `pricing.ts`), UI-sättare och sim-integration (guest decisions mot pris×kvalitet) skjuts till följdordrar/360F3.

---

## Vad som gjordes

### §6 Datamodellen för spelarens pris (klar)

- `PRICE_BAND` i `balance.ts`: `minMultiplier 0.6`, `maxMultiplier 1.4`, `stepSek 10` — ±40 % enligt ordern, kvantiserat till 10 kr.
- `EconomyState.menuPrices?: Record<string, number>` — valfritt fält, tomt = grundpriset.
- `sim/pricing.ts`:
  - `priceBandSek(dishId)` → `{min, max, suggested}` eller `null` om rätten saknas.
  - `clampPrice(dishId, priceSek)` → tvingar in i bandet och kvantiserar.
  - `dishPrice(economy, dishId)` → spelarens pris (clampat) eller grundpriset.
- Fem tester i `order360f2Pricing.test.ts` (bandet, clampning, grundpris, playerpris, okänd id).

### §7 Priset är ett löfte (skjutet till 360F3)

Själva sim-effekten — "gästerna jämför pris och upplevd kvalitet med konkurrenterna, högt pris kräver att produkten/service/svar håller, annars tappar man gäster och rykte, rimligt pris + god kvalitet bygger stamgäster" — är sim-logik som hör ihop med kvällen vid vagnen (360F3). Datamodellen är redo: `dishPrice(economy, dishId)` kan användas direkt i gästernas val- och ryktemodell.

### UI för att sätta priset (skjutet)

En stepper eller slider i "Förbered kvällen"-skärmen för varje rätt mellan `band.min` och `band.max`. Enkel att bygga på den befintliga `Stepper`-komponenten, men inte gjord i F2 för att hålla scope. Flaggat.

---

## Filer

- `src/sim/balance.ts` — `PRICE_BAND`
- `src/sim/economy.ts` — `EconomyState.menuPrices?`
- `src/sim/pricing.ts` — `priceBandSek`, `clampPrice`, `dishPrice`
- `src/sim/__tests__/order360f2Pricing.test.ts` — fem tester

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (261 passed, 18 skipped, inkl. 5 nya pricing-tester).
