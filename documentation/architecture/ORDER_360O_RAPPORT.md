# ORDER 360O — Efter kvällen

**Datum:** 2026-12-08
**Gren:** `order-360o`
**Status:** §1 recensioner-inkorg (befintligt + dokumenterat), §2 kvällsbokslutet stannar (befintligt), §3 historikvyn (ny), §4 kvällens största orsak (byggd i 360J), §5 veckans bästa och sämsta (byggd i HistoryScreen).

---

## Vad som gjordes

### §1 Recensionerna i en inkorg (befintligt)

`MorningReviewCard` dyker upp på morgonen med gårdagens recensioner; när spelaren klickar "Vidare" stängs kortet och en liten rad (`MorningReviewLine`) ligger kvar i högerspalten som öppnar kortet igen. Den fungerar som en inkorg för aktuella dagens recensioner. Flera-dagars historik byggdes inte om — den finns i ny HistoryScreen via `eveningResults`.

### §2 Kvällsbokslutet stannar (befintligt)

`EveningAccountPanel` (ORDER 350Q) står kvar tills spelaren klickar "Vidare". Ingen ändring behövdes.

### §3 Historikvy (klart)

Ny `HistoryScreen.tsx` (öppen från menyn → "Historik"):
- Veckans bästa och sämsta kväll (ORDER 360O §5) räknade ur `economy.eveningResults` för aktuell vecka.
- Lista över varje kväll med dagens resultat i SEK, grönt för positiva, rött för negativa.
- Dag-raden är "Måndag · vecka 1 · säsong 2" (säsongen bara om > 1).

### §4 Kvällens största orsak (byggd i 360J)

`biggestCause` i `eveningAccount.ts` lägger raden sist i kvällens paragraf. Fem orsaker: varorna tog slut + N gäster blev utan, varorna tog slut mitt i, servicen kollapsade, N situationer gick inte i mål, ryktet föll.

### §5 Veckans bästa och sämsta (klart, i HistoryScreen)

I HistoryScreen visas två rutor överst under rubriken "Vecka X just nu": "Veckans bästa kväll" och "Veckans sämsta kväll" med beloppet och vilken dag. Räknas ur `eveningResults.filter(c.week === today.week)`.

---

## Filer

- `src/strategic/ui/HistoryScreen.tsx` — ny vy
- `src/strategic/StrategicApp.tsx` — mount + state
- `src/strategic/ui/TopRightMenu.tsx` — menu-history-knapp
- `src/content/nexusStrings.ts` — `screens.history.*`
- `scripts/order360o-snap.mjs`

## Bilder

- `reports/order360o/01-historik-tom.png` — historikvyn första dagen (tom)

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (262 passed).
