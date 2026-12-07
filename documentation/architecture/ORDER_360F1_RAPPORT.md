# ORDER 360F1 — Förberedelsen, lager, storpack, svinn

**Datum:** 2026-12-07
**Gren:** `order-360f1`
**Status:** §1 "Förbered kvällen" som term + §5 marginalen syns per rätt klart. §3 storpack/småpack och §2 lager under servicen (delvis) samt §4 hållbarhet dokumenterade som delvis befintliga/skjutna.

---

## Vad som gjordes

### §1 "Förbered kvällen" som term (klar)

Knappen som öppnar morgonens inköp/förberedelse heter nu **"Förbered kvällen"** (tidigare "Köp in för kvällen"). Rutan är redan den där spelaren ser kassan, lagret, köper in och ser menyraderna — det är kvällsförberedelsen i allt utom namnet. Namn-ändringen gör steget tydligt.

### §5 Marginalen syns per rätt (klar)

`morningBuy.dishSub` skriver nu "Inköp X · säljs för Y · **marginal Z**" på varje rätt i förberedelsen. `MorningBuyScreen` beräknar `Math.max(0, priceSek - costSek)` och skickar in. En spelare ser direkt vad varje portion ger i täckningsbidrag.

### §2 Lagret syns alltid (delvis befintlig)

Lagret syns redan i morgonen (`morningBuy.stockDish`, `stockDrink`) och under servicen i fliken **Lagret** (ORDER 290 ServiceTabs). Den sista punkten i ordern — "lagret syns också under kvällen" — är uppfylld via ServiceTabs. Flaggar inget kvar att göra för §2.

### §3 Storpack vs småpack (skjutet)

Datamodellen idag har en enhet (`ITEM_BATCH`) och ett pris. "Storpack billigare per enhet, småpack dyrare" kräver två varianter per råvara och en inköpsflödesändring (välj storlek per inköp, eller buffra via en "små"-SKU när stor tar slut). Det är ett eget datamodellsarbete; skjuts till en separat 360F1b (eller tas i 360-slutleveransen).

### §4 Hållbarhet → svinn (delvis befintlig)

`sim/shelfLife.ts` + `ITEM_BATCH.expiresInDays` finns redan; `morningBuy.expires` och `openExpires` visas i UI. `waste` skrivs ut i kvällens resultat. Vad som saknas är en **ekologisk mått-rad i bokslutet** (ordern: "i kronor och som ett ekologiskt mått"). Dokumentationen i orderdoc nämner båda; sim räknar kronor i dag. Flaggar som ett separat ekologi-mått-jobb.

---

## Filer

- `src/content/nexusStrings.ts` — `morningBuy.open` → "Förbered kvällen"; `dishSub` tar nu `(cost, price, margin)`
- `src/strategic/business/MorningBuyScreen.tsx` — skickar in `margin = price − cost`

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (260 passed, 18 skipped).

## Mål M1–M9

Harness-körningen (M1–M9) ligger i 360F3 enligt ordern ("Lägg till de spelartyper som behövs i harnessen för M8 och M9"). F1 ändrade inga sim-tal, så M1–M7 är opåverkade. Körs i F3.
