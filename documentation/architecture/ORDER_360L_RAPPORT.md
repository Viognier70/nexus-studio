# ORDER 360L — Från medalj till foodtruck

**Datum:** 2026-12-08
**Gren:** `order-360l`
**Status:** Klart. §1 medaljsidans "Till foodtrucken"-knapp, §2 lån efter 6/7/8 rätt och medaljantal, §3 lyckohjulet (alla tre).

---

## Vad som gjordes

### §1 Medaljsidans nästa steg (klart)

`MaltidensHusDialog` renderar O2-skärmen (provresultatet) med en ny `visit-to-truck`-knapp när `introductionStep(sim) === 'bank' && r.passed` — alltså när spelaren just har klarat inträdesprovet och foodtrucken står ledig. Knappen stänger huset (`CLOSE_VISIT + onClose()`) så att Åsas erbjudande (`LadderOfferCard`) blir synligt på morgonen. Övriga visningar (Ej godkänd, redan medalj) visar fortfarande `visit-to-medals`. Testid: `visit-to-truck`.

### §2 Lån efter resultat och medaljer (klart)

Nya `FOODTRUCK_LOAN` i `balance.ts`:
- `baseSek = 0` — grundvillkor (6/8, 1 medalj) → inget lån.
- Varje extra rätt över 6 (max 2): +`perExtraRightSek = 5 000 kr`.
- Varje extra medalj över 1 (max 2): +`perExtraMedalSek = 10 000 kr`.

`openFoodtruck` räknar `foodtruckLoanSek(state)` och sätter `economy.loan = {originalSek, principalSek, weeksLeft: LOAN.amortisationWeeks}` när lånet är > 0; kassan ökar med lånet samtidigt. `countMedals(state)` är en helper som räknar sanna medaljer (tilldelas `data-level`/`number`).

`CLOSE_VISIT`-reducern sparar det bästa examensresultatet i introduktionen (`introduction.bestExamCorrect`) så att `foodtruckLoanSek` kan läsa det.

### §3 Lyckohjulet (klart)

- `WheelOfCuisine.tsx` + `wheel.css` — SVG-hjul med 23 sektorer (TRUCK_CUISINES.list), pekare upptill, snurr-animation (ease-out cubic, 3,5 s, 3 varv), landar deterministiskt på svensk-grill (enda `playable: true` i v1).
- `WheelGate.tsx` — renderas när `businessClass === 'foodtruck'` och `foodtruckCuisine` saknas. Räknar antal val efter ORDER 360E §3-reglerna (1 val, 2 val, fritt val).
- `SET_TRUCK_CUISINE` — nytt action; reducern sätter `economy.foodtruckCuisine`.
- Hjulet renderas över NameEntryOverlay (z-index 200), så namnet skrivs efter att köket är valt.

### Tester och säkerställande

- `introduction.test.ts`: uppdaterad — efter LADDER_TAKE i intro med 8/8 har foodtrucken ett lån > 0 (tidigare förväntade `loan: null`).
- `order360eCuisine.test.ts`: uppdaterad — `foodtruckCuisine` är `undefined` tills `SET_TRUCK_CUISINE` dispatchas.
- Hela sviten grön (262 passed).

---

## Filer

- `src/strategic/business/WheelOfCuisine.tsx` + `wheel.css` — snurrande hjulet
- `src/strategic/business/WheelGate.tsx` — mount-grind
- `src/strategic/StrategicApp.tsx` — mount WheelGate
- `src/strategic/knowledge/ui/MaltidensHusDialog.tsx` — `visit-to-truck`-knappen
- `src/strategic/types.ts` — `SET_TRUCK_CUISINE` + `bestExamCorrect`-fält
- `src/strategic/simulation/reducer.ts` — `SET_TRUCK_CUISINE`-case, bestExamCorrect-sparande i CLOSE_VISIT
- `src/sim/balance.ts` — `FOODTRUCK_LOAN`
- `src/sim/ladder.ts` — `openFoodtruck` tar loan, `foodtruckLoanSek`, `countMedals`
- `src/sim/__tests__/introduction.test.ts` — uppdaterad
- `src/sim/__tests__/order360eCuisine.test.ts` — uppdaterad
- `src/content/nexusStrings.ts` — `wheel.*`, `toTruck`
- `scripts/order360l-wheel.mjs` + `scripts/order360l-snap.mjs`

## Bilder

- `reports/order360l/01-medaljsidan-till-foodtrucken.png` — "Godkänt. Brons i Stensöta." + "Till foodtrucken"-knapp
- `reports/order360l/02-lyckohjulet-snurrar.png` — hjulet mitt i snurret (prov-läge)
- `reports/order360l/03-lyckohjulet-stannat.png` — "Hjulet landade på: svensk grill" + "Ta det köket"
- `reports/order360l/04-efter-hjulet.png` — morgonen efter att köket är taget

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (262 passed).
