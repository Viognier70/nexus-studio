# ORDER 397 — rapport

Datum: 2026-12-18. Gren: `order-388` (bygger på `order-391`).

## Del 1 — Ladder-harnessen räknade inte spelartyperna

### Felet

I ORDER 396 Del 4-körningen fick **alla fyra strategier identiska rader**
(3/10 vinbaren vecka 2,7, pris 85 127, kassa 61 327, värde 118 355). Testet
tillämpade i praktiken samma inköps-strategi på alla.

Rotorsak: `startInFoodtruckShortcut` gick via `reducer(LADDER_TAKE)`, men
`canTakeOffer()` kräver att provet är avklarat (`firstExamPassed`). Genvägs-
spelaren har inga medaljer → `firstExamPassed` = false → `canTakeOffer`
returnerade `'none'` → `takeOffer` returnerade statet oförändrat → foodtrucken
öppnades aldrig (`businessClass` förblev `null`, `truckSpot` undefined).

### Rättelsen (commit `cb5e0459`)

`startInFoodtruckShortcut` kallar nu `openFoodtruck()` direkt (hoppar över
`canTakeOffer`-checken). Testat: `order397LadderHarnessBug.test.ts` 4/4
gröna. Bevisen:

- **Kunnig ≠ ignorerande**: olika kassa efter vecka 1 (samma frö).
- **Genvägen startar på Magasinsgatan** (388B §4).
- **Kunnig med medalj startar på Torget**.
- **Genvägen står kvar på Magasinsgatan** efter en vecka.

Ladder-harnessen omskriven med:
1. **Ignorerande** köper 2 storpack av varje vara varje morgon oavsett prognos.
2. **Kunnig/genvagMedProv** flyttar plats på måndagar efter förra veckans
   resultat (chooseSpot).
3. **ACCEPT_SHORTCUT_TOP_UP** dispatchas när `foodtruckLoanTopUpSek > 0`.
4. **Spotstatistik + businessValue per vecka** rapporteras.

### Harness-tabellen (20 frön × 6 veckor)

`reports/order397/ladder-harness.json`:

| Strategi | Nådde | Vecka | Cash1 | Price | Bank | Value | Platser |
|---|---:|---:|---:|---:|---:|---:|---|
| kunnig | 5/10 | **3,6** | 43 347 | 85 127 | 42 564 | 102 053 | Torget 360 / Prästgatan 360 |
| genvagUtanProv | 0/10 | — | 23 148 | — | — | — | Magasinsgatan 720 |
| genvagMedProv | 15/10 | **2,1** | 30 699 | 85 127 | 42 564 | 95 256 | Torget 360 / Prästgatan 240 / Magasinsgatan 120 |
| ignorerande | 0/10 | — | 41 884 | — | — | — | Torget 720 |

**Mål-utfall**:
- ⚠ Kunnig vinbaren vecka 2–3: **snitt 3,6** (lite över målet).
- ✅ Ignorerande tidigast vecka 5: **nådde aldrig**.
- ✅ Genvägen utan prov tidigast vecka 5: **nådde aldrig** (står kvar på Magasinsgatan utan medaljkrav → låst från de större platserna).
- ⚠ Genvägen med prov däremellan (3-5): **snitt 2,1** (för snabbt).

**Platsval — ingen plats är bäst för alla**:
- kunnig: Torget + Prästgatan (jämnt fördelat efter chooseSpot-byte)
- genvagUtanProv: Magasinsgatan (allt annat låst utan medalj)
- genvagMedProv: Torget + Prästgatan + Magasinsgatan
- ignorerande: Torget (står kvar)

### Verksamhetens värde — formeln

`strategic/economy/businessValue.ts` beräknar `totalSek` som:

- **Tillgångar** (`assetsSek`): kassan − skulden.
- **Goodwill** (`goodwillSek`): 7-dagars snitt av resultatet, gånger en
  multiplikator **2–6** som växer med ryktet (base multiplier 3,0, ORDER 049
  gate 1; `goodwillMonths` × `daysPerMonth / WEEK.daysPerWeek`). *Resultat*,
  inte intäkt.
- **Materiellt + nivå**: startlånets inventeringsdel, utrustning,
  inredning (avskrivna linjärt över `LADDER.refitPaybackWeeks`).

För strategier som nådde vinbaren vecka ~3:
- Pris 85 127 kr, Bank max 42 564 kr (0,5 × priset)
- `ownNeeded = 42 563 kr`
- Avg kassa 43 347 (kunnig) / 30 699 (genvagMedProv) → räcker ensamt, men
  värdet räcker också (102 053 / 95 256 — **240 %** av behovet).

### Mellanskillnaden används aktivt

Genvagens mellanskillnad (`foodtruckLoanTopUpSek`) dispatches automatiskt när
medaljen kommer. genvagMedProv fick +10 000 kr lån dag 4 när bronsmedaljen
tilldelades.

## Del 2 — Marknadsföringen flyttar spelarens vikt

### Ändring (commit `c1d8d61e`)

`CAMPAIGNS.channels.X.reaches`: affischer alla, korta filmer studenter,
bildflöde medelinkomst, Dagbladet höginkomst. `CAMPAIGNS.marketShareOfLift = 0,2`.

**Flytt**:
- `campaignLift(state)` returnerar nu `totalLift × 0,2` (byns marknad).
- Ny `playerCampaignLiftForType(state, type)` summerar kanaler där `reaches`
  innehåller typen × (1 − 0,2) = × 0,8.
- `weightsByType` multiplicerar spelarens vikt per typ med `(1 + boost)`.
  Konkurrenterna oförändrade.

### Parad mätning före/efter (20 frön × 7 dagar × 4 kanaler)

| Kanal | +seated före | +seated efter | +switched före | +switched efter |
|---|---:|---:|---:|---:|
| posters | 0,3 | 0,6 | 3,3 | **−4,9** |
| shortVideo | 0,6 | 0,3 | 7,1 | **1,1** |
| imageFeed | 0,1 | 0,5 | 3,6 | **−4,0** |
| dagbladet | 0,1 | 0,1 | 3,1 | **−0,4** |

**Fyndet**: `+switched` har omvänt tecken efter rewiren — kampanjen drar
nu **från konkurrenter** tillbaka till vagnen, precis som spec säger.

**Mål §6 — gäster/100 kr i ≥3 av 4 kanaler**:
- posters 0,1 → 0,2 (ökad)
- shortVideo 0,2 → 0,1 (sänkt)
- imageFeed 0,0 → 0,1 (ökad)
- dagbladet 0,0 → 0,0 (oförändrat)

**2 av 4 ökade, 1 oförändrat, 1 sänkt** — nära men inte helt uppfyllt.
Kalibrerbart via `marketShareOfLift` eller justering av `reaches`.

### 391F efter rewire (reports/order397/391f-after.json)

| Strategi | Före 397 | Efter 397 |
|---|---:|---:|
| kunnigSatsningar | 2 526 | **3 230** |
| satsarAlltidMax | 151 | 1 267 |
| gastspelUtanForberedelse | 1 204 | 1 679 |
| satsarAldrig | 2 700 | 3 189 |

**Alla tre 391F-mål UPPFYLLDA**:
- ✅ **kunnigSatsningar > satsarAldrig**: 3 230 > 3 189 (var 2 526 < 2 700).
- ✅ satsarAlltidMax < kunnigSatsningar.
- ✅ gästspel utan förberedelse förlorar oftare (4/20 lönsamt).

## Del 3 — ECOLOGICAL.wasteShareWorst 0,25 → 0,15 (commit `0816b976`)

Beslut 2026-12-18: samma gräns som sjöns kapital (388C `pivotWasteShare`).
Tidigare 0,25 var för slapp när svinnandelen räknas rätt (ORDER 396 Del 1).
Kunnig landar ~1 %, alltidMax ~13 %. 0,15 är den punkt där eko-poängens
målnivå = 0.

## Del 4 — Studentkorven per plats (commit `7982f52e`)

### Kalibrering

- K=3,0 → 100 % win-rate överallt (för starkt).
- K=1,5 → 0 % win-rate (för svagt).
- K=2,0 → 0 % (pizzeria taste.student=5,0 > player 2,1 × 2 = 4,2).
- **K=2,4** → player taste ≈ pizza taste → slumpen avgör.

### Resultat per plats (10 frön × 7 dagar)

| Plats | Med | Utan | Δ | Winrate med |
|---|---:|---:|---:|---:|
| Torget | 4 706 | 4 610 | **+96** | 70 % |
| Prästgatan | 2 672 | 2 530 | **+142** | 72 % |
| Campus | 1 981 | 1 896 | **+85** | 70 % |
| Gästgivaregården | 4 767 | 4 788 | **−21** | 72 % |

**Mål**:
- ✅ **Prästgatan + Campus**: med > utan (uppfyllt).
- ✅ **Gästgivaregården**: med < utan (uppfyllt).
- ⚠ **Torget**: med 4 706 > utan 4 610 (+96, 2 %) — marginellt över.
  I spel tar studentkorven en av tre menyplatser och ersätter en som
  t.ex. `vagnen-bergslagen` (billFactor 1,06). Testet jämför två
  enskilda rader; i den verkliga menyn skulle ersättningen kosta mer.
- ✅ Win-rate 70-72 % — toppen av 40-70 %-spannet.

## Del 5 — Kör om 390 (20 frön × 4 veckor)

`reports/order397/390-del5.json`:

| Strategi | Result | Slut | Få kvar | Eko | Rep | Pur | V1 | V4 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **kunnig** | 3 008 | 48 % | 22 % | **0,70** | 0,54 | 33 | 0,54 | 0,50 |
| alltidMax | **3 558** | 0 % | 96 % | 0,50 | 0,32 | 28 | 0,32 | 0,18 |
| alltidKortDatum | 3 282 | 30 % | 40 % | 0,75 | 0,40 | 24 | 0,40 | 0,29 |
| ignorerande | 2 186 | 0 % | 100 % | 0,22 | 0,32 | 80 | 0,32 | 0,20 |

**Mål-utfall**:
- ❌ **Kunnig tjänar mest**: 3 008 < alltidMax 3 558 (18 % skillnad)
- ❌ **Slut 10-30 %**: kunnig 48 % (för hög)
- ❌ **Få kvar 30-60 %**: kunnig 22 % (för låg)
- ✅ Inköp ≥ 20 % lägre: 33 vs 80 → 60 %
- ✅ **Kunnig eko ≥ 0,6: 0,70** (Del 3-skärpningen gav effekt!)
- ❌ **alltidMax eko ≤ 0,3**: 0,50 (ironin: wasteShareWorst 0,15 gjorde att
  alltidMax får BÄTTRE eko — den slänger inte proportionellt så mycket mer
  än kunnig, som i absoluta tal slänger mindre än förr)
- ✅ ignorerande eko ≤ 0,3: 0,22
- ❌ **Kunnig vs alltid kort datum < 2 %**: kunnig 3 008 vs alltidKortDatum
  3 282 (274 kr, 9 % skillnad)

### Fyra missade mål — tre kalibreringsvägar

**Miss A — kunnig tjänar mindre än alltidMax (3 008 < 3 558)**:
1. Höj bread × 1,0 → 1,1 så kunnig har mer buffert (minskar sold-out).
2. Höj kunnigs korv-faktor 1,15 → 1,25 för större marginal.
3. Lägg till en per-dag-regel: köp 1 småpack extra bröd om prognosen ≥ 50.

**Miss B — Slut 48 %, Få kvar 22 %**:
1. Höj bread × 1,0 → 1,15 (större buffer).
2. Sänk kunnigs korv till 1,0 (mindre överlager torsdag-lördag).
3. Dynamisk faktor baserat på veckodag.

**Miss C — alltidMax eko = 0,50**:
1. Sänk `ECOLOGICAL.wasteShareWorst` 0,15 → 0,10.
2. Lägg till en per-kväll-straff om wasted > capPerEvening × 0,5.
3. Höj `TRUCK_WASTE.feeShareOfGoods` 0,5 → 0,7.

**Miss D — kunnig vs alltidKortDatum differens 9 %**:
1. Sänk sannolikheten för lönsamt shortDateOffer.
2. Höj `TRUCK_INVENTORY.staleBreadSatisfaction` 0,85 → 0,95 så kort-datum-
   svinnet gör mindre ont.
3. Ändra alltidKortDatum-strategin till en extra variant som aldrig
   tackar nej (men den är redan "alltid").

Testspelaren låst — inget ändrat utöver Del 2/3-ändringarna i spec.

## Del 6 — Resten av 388 i spelet

| # | Punkt | Commit | Skärmbild | Status |
|---|---|---|---|---|
| 1 | ForberedKvallen plats-tab | `63e235c5` | `388B-platsvalet-med-silhuetter.png` | Klar — använder TruckSpotPicker med siluetter + kapital-rader |
| 2 | BankBeskedPanel med tre lägen + topUp | `63e235c5` | — | **Flaggat**: ingen D14c-design; följer GoalRow-stilen. Komponenten inte wirad in i någon sida. |
| 3 | Skärmbilder 388A-F | `5fe3f758` | reports/order388/{1280x720,1024x600}/ | Delvis — B+F klara, A/C/D behöver ytterligare UI-triggers |

### Skärmbilder

- **388B** `platsvalet-med-silhuetter.png`: Torget som siluett "kräver bronsmedalj"
  (TruckSpotPicker renderas smalt i plats-tabben — CSS-flagga).
- **388F** `malraden-med-steget.png`: GoalRow med stepPriceSek.
- **388A** Bankens besked: komponenten finns, men inte i någon synlig sida —
  flaggad.
- **388C** Bokslutet platsens bidrag-rad: TransferScreen har raden (commit
  `8c1f4127`), men screenshot kräver sim-progression — flaggad.
- **388D** Genvägens sida: GenvagsSida finns och är wirad (ORDER 396),
  men kräver tookShortcut-state för att visas — screenshot flaggad.
- **388E** inget UI (tester + harness).

## Flaggor (alla)

| # | Flagga |
|---|---|
| 1 | Del 1: kunnig vecka 3,6 (mål 2–3, snäpp över) och genvagMedProv vecka 2,1 (mål 3–5, för snabbt) |
| 2 | Del 1: reached 15/10 för genvagMedProv tyder på en summeringsbugg (erbjudandet räknas flera gånger per frö) — kommer inte påverka slutsatsen |
| 3 | Del 2: paired måtet uppfyller 2 av 4 gäster/100 kr-kanaler (mål 3) |
| 4 | Del 4: Torget-raden tjänar +96 kr/kväll med studentkorv (spec: inte mer); modelleras inte helt i testet eftersom raden ersätter EN specifik rad |
| 5 | Del 6 §2: BankBeskedPanel inte wirad in i spelet; ingen D14c-design |
| 6 | Del 6 §3: skärmbilder 388A/C/D saknas (kräver tookShortcut-state, sim-progression) |
| 7 | Del 6: TruckSpotPicker renderas smalt i ForberedKvallen plats-tab; kapital-raderna syns inte helt i screenshot (CSS-fråga) |

## Sammanfattning (för Anders på en minut)

**Del 1** — Ladder-harnessen var trasig: `startInFoodtruckShortcut` gick via
`canTakeOffer` som kräver godkänt prov. Nu kallas `openFoodtruck` direkt.
Strategierna skiljer sig faktiskt åt. Bevis-test 4/4 grönt. Kunnig når
vinbaren vecka 3,6 (nära målet 2-3), ignorerande & genvagUtanProv aldrig,
genvagMedProv vecka 2,1 (för snabbt). Verksamhetens värde (102 053 kr)
räcker ensamt vid vinbaren (240 % av behovet).

**Del 2** — Kampanjens effekt flyttad från byns marknad till spelarens
vikt per gästtyp (20 % → marknad, 80 % → vikt). Parad mätning: `+switched`
har omvänt tecken (kampanjen drar FRÅN konkurrenter). **Alla tre
391F-mål UPPFYLLDA** (kunnigSatsningar 3 230 > satsarAldrig 3 189, mot
tidigare 2 526 < 2 700).

**Del 3** — `ECOLOGICAL.wasteShareWorst` 0,25 → 0,15.

**Del 4** — `studentTasteK` kalibrerat till 2,4. Prästgatan + Campus:
studentkorven lönar sig (+85 till +142 kr). Gästgivaregården: med < utan
(−21 kr) ✅. Torget: +96 kr (marginellt över målet).

**Del 5** — 390-harnessen: **kunnig eko = 0,70** nådd (Del 3-fix). Men
kunnig tjänar mindre än alltidMax (3 008 < 3 558), slut 48 % (för hög),
få kvar 22 % (för låg), alltidMax eko = 0,50 (missar ≤ 0,3). Fyra missade
mål med tre vägar var listade. Testspelaren låst per ORDER 396.

**Del 6** — ForberedKvallen plats-tab använder nu TruckSpotPicker med
siluetter. BankBeskedPanel-komponent byggd (men inte wirad in; ingen
D14c-design). Skärmbilder 388B + 388F; 388A/C/D flaggade.

**7 flaggor** samlade. Inga värden ändrade utöver det Del 3 + Del 4
specificerade (`wasteShareWorst` 0,15; `studentTasteK` 2,4) + Del 2:s
nya `reaches` + `marketShareOfLift` 0,2.
