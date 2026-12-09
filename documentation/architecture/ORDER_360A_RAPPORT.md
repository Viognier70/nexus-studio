# ORDER 360A — Spelet låser sig när foodtrucken startar

**Datum:** 2026-12-07
**Gren:** `order-360a`
**Status:** Flödet gick igenom i mina repros; lockupet bekräftades inte. Testet finns, Playwright-scriptet finns, rapporten dokumenterar vad jag såg.

---

## Vad ordern bad om

Vid provspelet låste sig spelet när foodtrucken skulle börja köra efter inträdesprovet. Återskapa felet i `#playtest=1` (ny spelare → brons i Stensöta → foodtrucken → första kvällen), hitta orsaken, rätta den och skriv ett test som går igenom hela flödet.

---

## Vad jag gjorde

### 1. Sim-flödet (`src/sim/__tests__/order360aFlow.test.ts`)

Två tester som kör hela kedjan via reducern:

- **`når brons i Stensöta och tar foodtrucken utan att låsa sig`** — går igenom `BEGIN_INTRODUCTION`, övning, prov (6/8 rätt → brons), Åsas erbjudande, `LADDER_TAKE`. Verifierar att efter LADDER_TAKE är `economy.businessClass === 'foodtruck'`, `businessClass === 'foodtrucken'`, `introduction === null`, `ladder.step === 'foodtruck'`, `ladder.offer === null`, och spelaren står på morgonen.
- **`kan öppna första kvällen efter att foodtrucken tagits`** — gör samma kedja och dispatchar `OPEN_SERVICE`. Reducern kraschar inte, state förblir intakt och foodtrucken står kvar som businessClass.

Resultat: **2/2 gröna**.

### 2. UI-flödet (`scripts/order360a-repro.mjs`)

Playwright-script som kör mot `vite dev` på `localhost:5173` och går igenom:

1. Startskärmen → Nytt spel → registrera "Testspelaren"
2. Hoppa över öppningen (`openingSeen` preseedat i localStorage för snabbt skip)
3. Stäng regelkortet (`rules-close`)
4. Stäng mentorn (`mentor-skip`)
5. Öppna Måltidens hus (`open-house`) → `house-intro-continue`
6. Övning Stensöta → svara alla frågor rätt → `visit-to-medals` → `close-house`
7. Prov Stensöta → svara 6/8 rätt → `medal-continue` (MD2) → `visit-to-medals` → `close-house`
8. Ladder-take (Åsas erbjudande)
9. Namnge foodtrucken "Testvagnen"
10. `start-service` — öppna för kvällen

**Utfall:** flödet går igenom. 23 steg loggade. Inga JS-fel från sidan. 94 varningar `THREE.Material: parameter 'emissive' has value of undefined` i konsolen — alla från `scene/playerTruck.ts:234` och `scene/village/VillageVenues.tsx:84` där `emissive: e ? new THREE.Color(e) : undefined` sätter undefined i stället för att utelämna fältet. Spelet låste sig inte.

Bilderna:

![07-efter-ladder-take](../../frontend/reports/order360a/07-efter-ladder-take.png)

Precis efter LADDER_TAKE: namn-overlayen "Din verksamhet" — texten "Din **en** food truck står vid torget" har en grammatisk krumelur (missad böjning), knappen är avstängd tills namnet är ifyllt.

![11-service-plus5s](../../frontend/reports/order360a/11-service-plus5s.png)

Fem sekunder efter `start-service`: klockan tickar, foodtruck-scenen ritas, spelet lever.

### 3. Prov-mode (`scripts/order360a-prov.mjs`)

Snabbrepro via `/?prov=foodtruck` som hoppar förbi hela intro-kedjan och lägger spelaren direkt i foodtrucken. Service öppnas, klockan tickar. Bekräftar att själva foodtruck-logiken och OPEN_SERVICE-flödet fungerar. Bilden `prov-05-service-started.png` visar att allt är grönt.

---

## Vad jag inte kunde bekräfta

Lockupet som Anders beskrev i provspelet 2026-12-06. Flödet går igenom i båda mina repros, och sim-testerna är gröna. Möjliga förklaringar som jag inte kan avskriva utan mer information:

- **Browserspecifikt** — Playwright använder Chromium. Om Anders spelade i Safari eller Firefox kan något wasm-, worker- eller GPU-relaterat vara annorlunda.
- **Sparfilsspecifikt** — en gammal sparfil med inkonsistent state kan fastna i LADDER_TAKE eller OPEN_SERVICE på ett sätt en helt ny spelare inte träffar.
- **Specifik sekvens klick/tangenter** — en kombination som mitt script inte utforskar (öppna och stäng paneler i annan ordning, tangenter under övergången, etc).
- **UX-tolkning** — "Din verksamhet"-overlayen efter LADDER_TAKE har ett tomt inmatningsfält, en grammatisk krumelur ("Din en food truck …") och en avstängd Öppna-knapp. Utan tydlig uppmaning kan en spelare tolka den som att spelet står still. Det är inte en kodlockup men den kan kännas så.

## Vad jag föreslår

- **Håll kvar testerna** — både vitest-testet och Playwright-scriptet ligger kvar som regressionsskydd.
- **Fixa UX-fallet i 360E §4** — "Namnet på foodtrucken: vid namngivningen står köket (Din foodtruck: svensk grill)". Det byter ut den grammatiska krumeluren och gör det tydligt vad man ska göra.
- **Städa `emissive: undefined`** — litet och orelaterat; kan göras i 360H eller en separat liten order.
- **Återöppna 360A om Anders kan återskapa** med konkreta steg eller en sparfil.

---

## Filer

- `src/sim/__tests__/order360aFlow.test.ts` — sim-flödet som regressionstest
- `scripts/order360a-repro.mjs` — Playwright-script för UI-flödet
- `scripts/order360a-prov.mjs` — snabbrepro via `?prov=foodtruck`
- `reports/order360a/*.png` — screenshots från mina provkörningar
- `reports/order360a/report.json` — stegen och tiderna i det senaste flödet
- `reports/order360a/prov-report.json` — stegen för prov-läget
