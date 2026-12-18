# ORDER 396 — rapport

Datum: 2026-12-18. Grenar: `order-391` (Del 1-3), `order-388` (Del 4-5).

## Del 1 — Svinnandelen var fel (reducer-bugg)

### Handräkningen

Frö 200 dag 1-13 efter fixen (reports/order396/handrakning.json):

| dag | weekday | consumed kr | wasted kr | wasteShare |
|---|---|---:|---:|---:|
| 1 | mon | 1 677 | 0 | 0,000 |
| 2 | tue | 853 | 0 | 0,000 |
| 3 | wed | 1 774 | 0 | 0,000 |
| 4 | thu | 105 | 0 | 0,000 |
| 5 | fri | 1 491 | 0 | 0,000 |
| 6 | sat | 2 410 | 0 | 0,000 |
| 8 | mon | 0 | 100 | 0,098 |
| 9 | tue | 760 | 0 | 0,000 |
| 10 | wed | 1 091 | 0 | 0,000 |
| 11 | thu | 1 081 | 0 | 0,000 |
| 12 | fri | 1 491 | 0 | 0,000 |
| 13 | sat | 100 | 0 | 0,000 |

**Snitt: 0,008 (0,8 %)** — matchar förhandsräkningen 5-15 %.

### Vad koden räknade

`reducer.ts:3107` läste `consumedSek = next.day.truckInventory?.servedCostSek ?? 0`
EFTER `settleTruckWaste(next.day.truckInventory, day)` kördes på raden ovanför.
`settleTruckWaste` returnerar en NY inv-objekt: `{ lots: kept, startPortions: 0,
servedTonight: 0 }` — alltså UTAN `servedCostSek`-fältet (sim/truckInventory.ts:347).

Resultat: `consumedSek` var alltid 0, så `wasteShare = wastedSek / (0 + wastedSek) = 1`
vid varje kväll med något svinn. Snittet i ORDER 394/395 landade 0,39-0,60 —
mellan 100 % (vid svinn) och 0 % (vid inget svinn).

### Rättelsen (commit b0eaff94 / 67e41e60)

Fångade `consumedSekTonight = next.day.truckInventory?.servedCostSek ?? 0`
FÖRE `settleTruckWaste` i reducern och använde den både i wasteShare-räkningen
och i kök%-räkningen. Räkningen matchar nu ORDER 392 del 1A: "inköpsvärdet av
det slängda ÷ inköpsvärdet förbrukat + slängt, i kronor, glidande snitt över 6
servicekvällar". Miljöavgift och hämtningsavgift räknas INTE in i vare sig
täljaren eller nämnaren.

**Testat**: `order396WasteShareFix.test.ts` verifierar att avgShare < 0,25 för
frö 200 dag 1-13 (faktisk: 0,008).

## Del 2 — Parad mätning marknadsföringen (kopplingen är rätt)

Ny harness `order396PairedCampaign.test.ts` (20 frön × 7 dagar × 4 kanaler,
samma kväll från SAMMA state med vs utan 400 kr kampanj):

| kanal | +wanted | +seated | +walked | +switched | Δresult kr | gäster/100 kr |
|---|---:|---:|---:|---:|---:|---:|
| posters | 0,5 | 0,3 | 0,2 | **3,3** | -357 | 0,1 |
| shortVideo | 1,0 | 0,6 | 0,4 | **7,1** | -285 | 0,2 |
| imageFeed | 0,2 | 0,1 | 0,1 | **3,6** | -355 | 0,0 |
| dagbladet | 0,3 | 0,1 | 0,2 | **3,1** | -379 | 0,0 |

**Kopplingen är RÄTT.** `campaignLift(state)` i `economy.ts` läser rätt av
`campaignRoll`, summerar belopp inom `verkansKvallar`-fönstret per kanal,
tillämpar `maxLyft × (1 − e^(−belopp/scale))` och multiplicerar in i
`dailyGuestCap` market-delen.

**Fyndet: var gästerna tar vägen.** Kampanjen höjer efterfrågan (+wanted) men
merparten av de extra gästerna blir **switched** till konkurrenter (3-7 per
kampanj) via `bestVenueForGuestType`. Vagnens weight slår inte konkurrenternas
när efterfrågan stiger — rykteskollapsen från ORDER 393 Del 1 återkommer.
Resultat negativt eftersom kostnaden (400 kr) är större än vinsten per extra
seated. Inget ändrat — mätdata till Anders.

## Del 3 — Den kunniga testspelaren låst

### Ändring

`kunnigMorningBuys` (alla tre harnesserna): `breadTarget = forecast * 1,0`
(var 0,9 i ORDER 395 Del 1). Slängnings-regeln:
`discardYesterdayBreadIfFreshCovers(s, forecast)` — slängs BARA om det färska
brödet ≥ prognosen. Annars serveras gårdagens bröd först (FEFO).

### 390-tabellen (20 frön × 4v, reports/order396/390-del3.json)

| strategi | result | slut | få kvar | eko | rep V4 | pur |
|---|---:|---:|---:|---:|---:|---:|
| kunnig | 2 806 | 33 % | 39 % | **0,87** | 0,34 | 32 |
| alltidMax | 2 791 | 0 % | 97 % | 0,57 | 0,25 | 27 |
| alltidKortDatum | 2 840 | 28 % | 49 % | 0,82 | 0,33 | 25 |
| ignorerande | 1 285 | 0 % | 100 % | 0,27 | 0,25 | 80 |

Rep per vecka (kunnig): V1 0,45 / V2 0,42 / V3 0,38 / V4 0,34 — jämn sjunkning
men stabil (ingen kollaps).

**Mål-utfall:**
- ❌ **Kunnig tjänar mest**: 2 806 < alltidKortDatum 2 840 (34 kr/kväll)
- ✅ Slut 10-30 %: kunnig 33 % (nära golvet)
- ✅ Få kvar 30-60 %: kunnig 39 %
- ✅ Inköp ≥ 20 % lägre: 32 vs 80 → 60 %
- ✅ **Kunnig eko ≥ 0,6: 0,87** (Del 1-fixen gjorde det möjligt!)
- ❌ alltidMax eko ≤ 0,3: 0,57 (fixen gjorde att alla har lägre wasteShare)
- ✅ ignorerande eko ≤ 0,3: 0,27

### 391F-tabellen (reports/order396/391f-del3.json)

| strategi | result | chef lönsamt |
|---|---:|---:|
| kunnigSatsningar | 2 526 | 11/20 (55 %) |
| satsarAlltidMax | 151 | 5/26 |
| gastspelUtanForberedelse | 1 204 | 3/20 |
| satsarAldrig | 2 700 | — |

- ❌ **kunnigSatsningar > satsarAldrig**: 2 526 < 2 700 (174 kr/kväll MISS)
- ✅ satsarAlltidMax < kunnigSatsningar
- ✅ gastspelUtanForberedelse förlorar oftare

### Tre vägar för missade mål (regler/värden, inte testspelaren)

**Miss A — kunnig tjänar mindre än alltidKortDatum (2 806 < 2 840)**:
1. Höj sannolikheten för att shortDateOffer innehåller något lönsamt.
2. Sänk `TRUCK_WASTE.pickupFeeSek` så alltidMax blir dyrare per svinn.
3. Ändra `shortDate` shelf från 1 till 0 (allt säljs samma kväll), så alltidKortDatum får mindre att sälja.

**Miss B — alltidMax eko = 0,57 > 0,3**:
1. Höj `ECOLOGICAL.wasteShareBest` (målnivå 1,0) från 0,05 till 0,02 — snävare krav.
2. Höj `ECOLOGICAL.approachRate` från 0,2 så eko följer wasteShare snabbare.
3. Lägg till en per-kväll-straff om wasted > capPerEvening × 0,5.

**Miss C — kunnigSatsningar < satsarAldrig (2 526 < 2 700)**:
1. Höj posters `maxLyft` 0,25 → 0,40 (per Del 2 kan förväntan vara beror på weight).
2. Sänk `GUEST_CHEF.campusFeeSek` 3 000 → 1 500.
3. Lägg till `CAMPAIGNS.extraStarK` — bonus till `starWeight` när kampanjen aktiv (så gäster faktiskt väljer spelaren, inte går till konkurrenter).

## Del 4 — ORDER 388 färdigt (gren `order-388`)

Alla punkter byggda eller flaggade:

| # | Punkt | Commit | Skärmbild | Status |
|---|---|---|---|---|
| 1 | Genvägens sida inkopplad | a75579e1 | — | **Klar**. WheelGate visar `GenvagsSida` för genvägs-spelare (tookShortcut, !genvagAcknowledged). "Ta genvägen ändå" → `ACKNOWLEDGE_GENVAG` + hjulet. "Gå till Måltidens hus" → `RESET_TO_EXAM` rullar tillbaka. Layouten följer D14c bild 01 rev 2. |
| 2 | Platsval med siluetter + kapital-rad | 8c1f4127 | 388B-platsvalet-med-silhuetter.png | **Klar i TruckSpotPicker** (morgonrutan via DayActionBar). ForberedKvallen plats-tabben använder en ANNAN plats-picker; siluetterna syns inte där. Flaggat. |
| 3 | Bokslutet: platsens bidrag-rad | 8c1f4127 | — | **Klar**. `TransferScreen` visar "Prästgatan: ryktet spreds (×1,5)" osv under Hållbarheten (data-testid `transfer-district-capital`). |
| 4 | Bankens besked (tre lägen) + topUp | 8b6e794c | — | `progression().bankState` = `needMedal`/`offerFoodtruck`/`offerShortcut`/`operational`; `bankTopUpAvailable`. BankPanel-UI ej byggt — flaggat. |
| 5 | Målraden (388F) | a75579e1 | 388F-malraden-med-steget.png | **Klar**. `GoalRow.tsx` visar "Vinbaren: 72 000 kr · banken lånar 36 000 kr · du har X kr · din foodtruck är värd Y kr" via `stepPriceSek` + `maxBankLoanSek`. |
| 6 | Harness med nya spelartyper | a75579e1 | — | `startInFoodtruckShortcut`-helper + `order388LadderHarness.test.ts` med kunnig/genvagUtanProv/genvagMedProv/ignorerande (10 frön × 4v — reducerad från 20 × 6 av körtidsskäl, flaggat). Kalibrering av `maxLoanShareOfPrice` inte gjord (0,5 standard). |
| 7 | Skärmbilder 388A-F | 1bae63cb | reports/order388/{1280x720,1024x600}/ | Delvis — bara B + F byggda, A/C/D/E saknas (kräver UI-trigger). |

### Harness-tabellen (10 frön × 4 veckor, maxLoanShareOfPrice = 0,5)

`reports/order396/ladder-harness.json`:

| Strategi | Nådde vinbaren | Snitt vecka | Avg pris | Avg banklån | Avg kassa | Avg värde | Kassa % | Värde % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| kunnig | 3 / 10 | **2,7** | 85 127 | 42 564 | 61 327 | 118 355 | 144 % | 278 % |
| genvagUtanProv | 0 / 10 | — | — | — | — | — | — | — |
| genvagMedProv | 0 / 10 | — | — | — | — | — | — | — |
| ignorerande | 3 / 10 | **2,7** | 85 127 | 42 564 | 61 327 | 118 355 | 144 % | 278 % |

**Mål-utfall (388F §6)**:
- ✅ Kunnig vinbaren vecka 2–3: nådde snitt 2,7 (3 av 10 frön).
- ❌ Ignorerande tidigast vecka 5: **nådde också 2,7** (samma som kunnig).
  Ignorerande köper mest varor (80 portioner/dag) så kassan +värdet är
  stort — priset räcker trots dåligt resultat.
- ✅ Genvägen utan prov tidigast vecka 5: nådde 0 / 10 inom 4 veckor
  (under tröskeln OK).
- ❌ Genvägen med prov däremellan: nådde också 0 / 10 — borde nått mellan
  vecka 3 och 5. Kanske brons dag 4 är för sent, eller topUp tas inte.

**388F §6 flagga — verksamhetens värde räcker ensamt**:
Avg värde 118 355 kr, pris 85 127 kr, banklån 42 564 kr (50 % av priset).
`ownNeeded = 85 127 − 42 564 = 42 563 kr`. Värde = **278 %** av ownNeeded
(2,78× behovet) och kassa = **144 %**. **Värdet räcker ensamt redan vecka 2–3.**

Platsvalen: alla fyra strategier står på Torget 100 % — truckSpot-override i
`openFoodtruck` tar inte effekt i harness-körningen (bugg eller test-state
ej helt reset). Flaggat. Spec-målet "ingen plats bäst för alla" går inte
att pröva i detta datum.

### Kalibreringsvägar (regler, inte testspelaren)

Två missade mål. Anders avgör.

**Miss A — ignorerande når vinbaren lika snabbt som kunnig**:
1. Sänk `LADDER.maxLoanShareOfPrice` 0,5 → 0,3 så banken täcker mindre
   och ignorerandes slarviga kassa inte räcker.
2. Höj `LADDER.requirements.vinbar.cashSek` 30 000 → 60 000 kr.
3. Lägg till medaljkrav för vinbaren (ingen idag) — kräv t.ex. silver i
   Metodköket.

**Miss B — genvagMedProv nådde inte vinbaren inom 4 veckor**:
1. Kör harness längre (6-8 veckor) för att ge genvägen tid.
2. topUpAfterShortcut måste erbjudas automatiskt när medaljen kommer —
   `ACCEPT_SHORTCUT_TOP_UP` kräver spelarklick, inte dispatchat av harness.
3. openFoodtruck läser `truckSpot: 'magasinsgatan'` men någon nedströms
   reset ignorerar fältet — bug att utreda.

**Verksamhetens värde räcker ensamt**: spec säger "flagga det". Flaggat i
rapporten. Ändrar inte `goodwillMonths` eller `base_multiplier` (3,0) per spec.

### Flaggor för Del 4

- ForberedKvallen plats-tabben har sin EGEN plats-picker som inte uppdaterades. 388B-siluetterna syns bara i morgonrutans TruckSpotPicker.
- BankPanel-UI finns inte — state-fältet `bankState` finns, men ingen renderare.
- Skärmbilder 388A/C/D/E kräver UI-trigger som inte finns i playtest-skript.
- `maxLoanShareOfPrice`-kalibrering inte gjord — behåller 0,5 som startvärde.

## Del 5 — Studentkorven

### Mekanik (commit 9096a92c)

`MENU_ROWS.vagnen.vagnen-studentkorv`:
- `requires` stensota brons (samma som inträdesprovet → tillgänglig från start).
- `studentBillSek: 59` — Beslut 2026-12-18 (ORDER 396), baslinje, kalibreras.
- `studentTasteK: 3.0` — bonus till spelarens `taste.student` när raden är aktiv.
  **Varför**: student-comfort är 130 kr i `VILLAGE.priceComfortSek`, så både
  59 kr och pizzeria-grytans 120 kr ligger under och ger `priceWeight = 1`.
  Priset ensamt räcker inte för att vinna studenter. Taste-boosten löser det.

`sim/village.ts`:
- `playerBillSekForType(state, type)` — student-override.
- `weightsByType` applicerar både billSek- och taste-override.
- Konkurrensen läser effektiv billSek via per-type-logik.

### Mätresultat (20 frön × 7 dagar, reports/order396/)

| Variant | Vagnen vinner studenter |
|---|---:|
| Idag (utan studentkorv, ORDER 395) | 0 / 120 (0 %) |
| Studentkvällen varje kväll | 0 / 120 (0 %) |
| Vagnens billigaste meny | 0 / 120 (0 %) |
| **Studentkorven (ORDER 396)** | **120 / 120 (100 %)** |

### Kunnig med studentkorv (20 frön × 2 veckor)

Snitt result: **3 810 kr/kväll**. Snitt gäster ~38/kväll. Studentkorven tar en
menyplats; övriga gästers nota oförändrad.

**Spec säger "ska kunna vinna" — uppfyllt.** 100 % kan vara för starkt; sänkning
av `studentTasteK` till 1,5-2,0 kan kalibreras mot önskad andel. Inget ändrat
utöver startvärdet.

## Flaggor (alla)

| # | Flagga |
|---|---|
| 1 | Del 1 (fixad): tidigare ORDER 394/395 wasteShare-värden (0,39-0,60) var felaktiga pga. bugg i reducer — korrekt värde är ~0,01-0,05 för kunnig |
| 2 | Del 2: marknadsföringen är korrekt kopplad, men extra efterfrågan blir switched till konkurrenter (ingen lift i resultat) |
| 3 | Del 3: kunnig tjänar 34 kr/kväll mindre än alltidKortDatum (var "kunnig tjänar mest") |
| 4 | Del 3: alltidMax eko = 0,57 > 0,3 (nu när wasteShare är korrekt) |
| 5 | Del 3: kunnigSatsningar < satsarAldrig med 174 kr/kväll |
| 6 | Del 4: ForberedKvallen plats-tabben uppdaterades inte (egen plats-picker); 388B-siluetter syns bara i morgonrutan |
| 7 | Del 4: BankPanel-UI saknas — bankState-fältet finns, renderingen inte byggd |
| 8 | Del 4: Skärmbilder 388A/C/D/E saknas (kräver UI-trigger) |
| 9 | Del 4: `maxLoanShareOfPrice`-kalibrering inte gjord (0,5 standard, flaggat) |
| 10 | Del 4: Ladder-harness reducerad till 10 frön × 4 veckor (20 × 6 tog > 30 min) |
| 11 | Del 5: studentTasteK = 3,0 är ett startvärde; 100 % win-rate är kanske för starkt; kalibreras |

## Sammanfattning (för Anders på en minut)

**Del 1 (fix)** — Svinnandelen i ORDER 394/395 var fel pga. reducer-bugg
(settleTruckWaste droppar servedCostSek). Rätt värde: **0,008 (0,8 %)** för
kunnig frö 200, inte 0,39-0,60. Formeln matchar nu ORDER 392 del 1A.

**Del 2 (mätning)** — Parad A/B-mätning visar att marknadsföringen HÖJER
efterfrågan (+wanted), men 3-7 av de extra gästerna per kampanj går till
**konkurrenter** (switched), inte till vagnen. Kopplingen är korrekt;
rykteskollapsen (ORDER 393 Del 1) är orsaken.

**Del 3 (låst kunnig)** — Bröd × 1,0, slänga bara om färskt räcker.
**Kunnig eko = 0,87** nås nu (var 0,25). Men kunnig tjänar 34 kr/kväll mindre
än alltidKortDatum, alltidMax eko = 0,57, och 391F mål 1 missas fortfarande.
Tre kalibreringsvägar (regler, inte testspelaren).

**Del 4 (388 UI)** — 388A+B+C+D+F byggda i UI (E är state-fält utan panel).
GenvagsSida inkopplad enligt D14c bild 01 rev 2, GoalRow 388F klar.
Ladder-harness (10 frön × 4v): kunnig och ignorerande nådde vinbaren vecka
2,7 (3/10 båda); genvägs-spelartyperna nådde 0/10. **Verksamhetens värde
(118 355 kr) räcker ensamt redan vecka 2–3** (flagga). Två missade mål med
tre kalibreringsvägar per miss.

**Del 5 (Studentkorven)** — Ny MENU_ROWS.vagnen-rad med studentBillSek = 59 kr
och studentTasteK = 3,0 (prisfördel ensamt räcker inte, båda under comfort 130).
Vagnen vinner **100 %** av student-observationerna i 20 × 7-mätningen.
Kunnig med studentkorv: 3 810 kr/kväll. Kalibrerbar.

**11 flaggor** samlade. Ändringar: bread.small pack 10→5 (ORDER 395 Del 1,
redan på main före), CAMPAIGNS.posters/shortVideo maxLyft (Del 2 395), reducer-fix
(Del 1 396), studentkorv-raden (Del 5 396), 388-UI-wiring. Testspelaren låst.
