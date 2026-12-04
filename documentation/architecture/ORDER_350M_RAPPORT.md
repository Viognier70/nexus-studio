# ORDER 350M — 350E städning: belopp, text, E-T-P

**Status:** Byggt och mergat till `order-350m` (commit `58df387a`).

**Beslutslogg:** se `ORDER_350_BESLUTSLOGG.md`, rad 2026-12-04 · 350M.

## Vad som gjordes

Städning efter provspelet 2026-11-04, de fynd som rimligt kan åtgärdas i en text/belopp-sweep (inte sim-tyngda som verksamhetsfiltret — se 350O).

### Belopp som nu syns

| Fynd | Åtgärd | Visningsexempel |
|---|---|---|
| 9. Satsningar utan pris | Priset står redan i `MorningActivityPanel`-raden; ingen ändring behövs. | "Provsmakning på torget · 1 600 kr" |
| 10. Torgets veckoavgift osynlig | `spot.feeTorget` byter till "Ingår i veckans tillstånd ({price}/vecka)" med `FOODTRUCK.pitchFeeWeeklySek = 1 500 kr`. | "Ingår i veckans tillstånd (1 500 kr/vecka)" |
| 13. "Till inköpen"-knappen leder inget vart | Morgonens recension byter "Till inköpen" mot **"Vidare"** när verksamheten saknar inköpspaket (foodtruck via `packagesFor`). | "Vidare →" |

### Text som nu stämmer

| Fynd | Åtgärd |
|---|---|
| 19. Lån-motsägelsen | `nameBody`-raden "Banken lånar ut till en food truck …" bytt till "Din food truck står vid torget." — foodtrucken får inget lån per `truckPrice`. |
| 23. E–T–P ordning överallt | Kunskapsgrundens `forms`-lista i `knowledgeBase.forms` sorterad E-T-P i stället för E-P-T. `houseIntro.forms` var redan E-T-P. |

### Strängtabellen

| Fynd | Åtgärd |
|---|---|
| 273 ingen svensk spelartext | Portfolio-evidenstexterna flyttade från `portfolio.ts` till `strings.portfolio.evidence.*`. `OrdningCard` använder `strings.knowledge.ordning.*` (Lämna in / Poäng / Flytta upp / Flytta ner / Kritiskt steg fel-raden). `forloppKicker`-raden hämtas från `strings.knowledge.forloppKicker`. |

## Filer

| Fil | Ändring |
|---|---|
| `frontend/src/content/nexusStrings.ts` | `spot.feeTorget` tar `{price}`-parameter; `foljder.review.nextClose`; `nameBody` neutraliserad; `knowledgeBase.forms` i E-T-P; `portfolio.evidence.*`; `knowledge.ordning.*` + `forloppKicker` |
| `frontend/src/strategic/business/TruckSpotPicker.tsx` | Skickar `FOODTRUCK.pitchFeeWeeklySek` som `{price}` |
| `frontend/src/strategic/ui/MorningReviewLine.tsx` | Villkorlig text: `canBuy ? next : nextClose` |
| `frontend/src/strategic/portfolio/portfolio.ts` | Använder `strings.portfolio.evidence.*` |
| `frontend/src/strategic/ui/service/OrdningCard.tsx` | Använder `strings.knowledge.ordning.*` |
| `frontend/src/strategic/knowledge/ui/MaltidensHusDialog.tsx` | Tar bort `?? 'Förlopp'`-fallbacken |
| `frontend/src/__tests__/order273NoSwedishPlayerText.test.ts` | `Österrike` i ALLOWED (land-nyckel i Dagens vin-data) |

## Verifiering

- `npm run typecheck` grön.
- `src/__tests__/order273NoSwedishPlayerText.test.ts` — 7/7 pass (inga svenska spelartexter utanför tabellen).
- Övriga 350-tester oförändrade.

## Bild

![Städningen — Torgets veckoavgift och "Vidare"-knappen](img/order350m-stadning.png)

Morgonen i foodtruck-läge. **PLATSEN I KVÄLL**-kolumnen visar "Torget · Ingår i veckans tillstånd (1 500 kr/vecka)" (fynd 10), medan Prästgatan / Gästgivaregården / Campus / Sjön / Magasinsgatan visar sitt pris per kväll. Recensionskortet nere till vänster har "Vidare"-knappen (fynd 13 — texten byter när inköpspaket saknas).

## Återstår

- Kvar från 350E punkt 1 (verksamhetsfiltret): fynd 4-8 (kuvert/matsal/bord/vinbar/värd/servitör i händelser, recensioner, roller och kön) — se 350O-rapporten.
- Fynd 11 (ryktets fall dag 1 utan förklaring), fynd 18 ("dubbla greppet"-nämnande), fynd 21 (scen vs fråga), fynd 22 (motsägelse i bokslutet) — innehållsorder.
- Fynd 25-27, 29 (UI-lager-överlapp i Rummet-panelen, gäst-synlighet vid luckan) — behöver layouttest och scenen-genomgång.
- Fynd 30 (kvällsbokslutet väntar i 4×) — `EveningAccountPanel` behöver `speed = 0`-vakt.
