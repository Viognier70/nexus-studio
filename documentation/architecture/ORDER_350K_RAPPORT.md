# ORDER 350K — Dagens vin ger T-krediter och evidens

**Status:** Byggt och mergat till `order-350k` (commit `0f0a3833`).

**Beslutslogg:** se `ORDER_350_BESLUTSLOGG.md`, rad 2026-12-04 · 350K.

## Vad som gjordes

Dagens vin är spelbart från menyn. Ett försök per dag. Första lösningen någonsin ger krediter på **techne/sommellerie**; fortsättningslösningar loggas och förbättrar snittraden i portföljen.

- `SimulationState.dagensVinLog: { dayNumber, guesses, solved }[]` ackumulerar per dag.
- Reducer-action `DAGENS_VIN_RESULT`: loggar dagen; om det är första lösningen någonsin kreditas 1 på techne/sommellerie via `creditQuestion(next, 'techne', 'sommellerie', 1)`.
- Återbesök samma dag efter ett försök låser skärmen till resultatläget med "Dagens försök är redan gjort"-raden.
- `DagensVinScreen` dispatchar `DAGENS_VIN_RESULT` i en `useEffect` när `over || won` första gången (`resultSent`-vakt mot dubbletter).
- Portfolio-evidensrad på techne: `Löste Dagens vin N gånger (snitt X gissningar).`
- Alla texter i `strings.dagensVin` (sv/en).

## Filer

| Fil | Ändring |
|---|---|
| `frontend/src/strategic/types.ts` | `SimulationState.dagensVinLog`; action `DAGENS_VIN_RESULT` |
| `frontend/src/strategic/simulation/reducer.ts` | `DAGENS_VIN_RESULT`-gren; kredit på första lösningen |
| `frontend/src/strategic/ui/stensota/DagensVinScreen.tsx` | Läser `strings.dagensVin`; dispatchar resultatet; låser återbesök |
| `frontend/src/content/nexusStrings.ts` | `dagensVin.*` med 20 nycklar på sv/en |
| `frontend/src/strategic/portfolio/portfolio.ts` | Evidensrad: `e.dagensVin(count, avg)` |
| `frontend/src/strategic/ui/TopRightMenu.tsx` | Menyrad `menu-dagens-vin` |
| `frontend/src/strategic/StrategicApp.tsx` | `dagensVinOpen`-state; monterar `DagensVinScreen` |

## Verifiering

- `npm run typecheck` grön.
- Inga tester för reducern gjorda i 350K (minimal-koppling); täcks av systemtester via portfolio-evidensen.

## Bild

![Dagens vin](img/order350k-dagens-vin.png)

Dagens vin-skärmen öppnad från menyn. Spelaren väljer ett vin ur listan ("Chablis" förvalt) och klickar Gissa (1/6). Efter varje gissning visas badges för färg/druva/land/region/klimat/stil, och för landet "närmare"/"längre bort".

## Återstår

- Dagens vin som del av Stensöta paviljongens UI också (inte bara meny) — kan följa 350Q.
- Innehållsorder: dubbeltolkade viner (Chablis / Champagne); använd angivna som data i spelet enligt ORDER 350 H.
