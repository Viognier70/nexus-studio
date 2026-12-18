# ORDER 395 — rapport

Datum: 2026-12-18. Grenar: `order-391` (Del 1-4), `order-388` (Del 5).

## Del 1 — Den kunniga och brödet

### Ändringar

1. `TRUCK_ITEM_PACKS.bread.small` 10 → **5** med kommentaren
   `// Beslut 2026-12-17 (ORDER 393): mindre brödförpackning`.
2. Kunnig test-spelare: `breadTarget = forecast * 0.9` (var × 1,0).
   Både i `order390MultiDayHarness` och `order394Rerun`.

### Svinn per vara (reports/order395/waste-per-item.json, 10 frön × 14 dagar)

| Vara | Snitt kr/frö | Snitt kr/kväll (~) |
|---|---:|---:|
| **Bröd** | 1 157 | 82 |
| Korv | 47 | 3 |
| Tillbehör | 16 | 1 |
| **Totalt** | 1 220 | 86 |

Det mesta slängs av spelaren själv (DISCARD_TRUCK_LOT) för att inte servera
stale bread. Före ORDER 395 Del 1 var kunnigs avgWasteShare ~0,60 (ORDER 394
Del 4-tabellen). Efter Del 1 är den **0,39** (390-harnessen Del 4 nedan).

**Flagga**: svinnet är fortfarande högt eftersom kunnig slänger allt
gårdagens bröd vid nytt inköp. Att sänka bread × 0,9 hjälper bara om det finns
kvar från gårdagen i lagret.

## Del 2 — Satsningarna och den kunniga

### Kanalmätning (reports/order395/channel-lift.json, 10 frön × 7 dagar)

| Kanal | Overall gäster per 100 kr | Not |
|---|---:|---|
| posters | −0,6 | Brus dominerar — ingen tydlig lift i mätningen |
| shortVideo | −0,4 | Samma |
| imageFeed | −0,6 | Samma |
| dagbladet | −0,7 | Samma |

Alla fyra kanaler ger nettovärde kring **±1 gäst per 100 kr** — lift drunknar
i variansen i 10-frön-stickprovet. Per-väder/veckodag-tabellen har enstaka
positiva toppar (posters @ wed cool = +0,8; shortVideo @ mon cool = +1,3)
men inga generella signaler.

### Den kunniga satsar med omdöme

Nytt i `order391FHarness.test.ts`:
- Satsar BARA om prognosen < 0,9 × `FOODTRUCK.capPerEvening` (69).
- Kanal efter väder/veckodag:
  - regn → posters (bred träff)
  - helg → imageFeed (medel)
  - vardag (mon-thu) → shortVideo (studenter)
- Bokar gästspel endast när senaste 3 dagars kampanjroll ≥ 600 kr.

### 391F — kör 1 (före maxLyft-höjning)

`reports/order395/391f-before-maxlyft.json`:

| Strategi | Result | Chef lönsamt |
|---|---:|---:|
| kunnigSatsningar | 2 437 | 9/20 (45 %) |
| satsarAlltidMax | 85 | 4/27 |
| gastspelUtanForberedelse | 1 206 | 3/20 |
| satsarAldrig | **2 570** | — |

**Mål 1 (kunnigSatsningar > satsarAldrig) MISSAT**: 2 437 < 2 570.

### Höjde `maxLyft` per spec

- `CAMPAIGNS.channels.posters.maxLyft` 0,15 → **0,25**
- `CAMPAIGNS.channels.shortVideo.maxLyft` 0,45 → **0,55**

Kommentar: `// Beslut 2026-12-18 (ORDER 395), baslinje, kalibreras.`

### 391F — kör 2 (efter maxLyft-höjning)

`reports/order395/391f-after-maxlyft.json`:

| Strategi | Result | Chef lönsamt |
|---|---:|---:|
| kunnigSatsningar | 2 430 | 10/20 (50 %) |
| satsarAlltidMax | 94 | 5/25 |
| gastspelUtanForberedelse | 1 206 | 3/20 |
| satsarAldrig | 2 570 | — |

**Mål 1 fortfarande MISSAT**: 2 430 < 2 570 (140 kr/kväll). Marginal mindre
än mätningens varians. Inga fler värden ändrade per spec.

## Del 3 — Studenterna i tre varianter

`reports/order395/students.json` (20 frön × 7 dagar):

| Variant | Vagnen vinner studenter / total |
|---|---:|
| Idag | 0 / 120 (0 %) |
| Studentkvällen varje kväll | 0 / 120 (0 %) |
| Vagnens billigaste meny (vagnen-rotfrukt, billFactor 0,95) | 0 / 120 (0 %) |

Vagnen vinner aldrig studenter. Pizzeria-grytan (69 kr) slår alla vagnens
billSek-värden. **Anders avgör** om vagnen ska kunna vinna studenter.

## Del 4 — Kör om 390 och 391F (20 frön × 4v)

### 390-tabellen (reports/order395/390-after.json)

| strategi | result | slut | få kvar | eko | rep | pur | V1 | V2 | V3 | V4 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **kunnig** | 2 607 | 46 % | 22 % | 0,25 | 0,60 | 33 | 0,61 | 0,58 | 0,56 | 0,56 |
| alltidMax | **2 791** | 0 % | 97 % | 0,19 | 0,36 | 27 | 0,36 | 0,36 | 0,28 | 0,25 |
| alltidKortDatum | 2 741 | 28 % | 42 % | 0,50 | 0,44 | 24 | 0,45 | 0,39 | 0,39 | 0,35 |
| ignorerande | 1 396 | 0 % | 100 % | 0,18 | 0,36 | 80 | 0,34 | 0,34 | 0,28 | 0,26 |

**Mål-utfall**:

- ❌ **Kunnig tjänar mest**: 2 607 < alltidMax 2 791 (Del 1 bread × 0,9 ledde till 46 % slut)
- ❌ **Slut 10-30 %**: kunnig 46 % (för hög, Del 1-effekt)
- ❌ **Få kvar 30-60 %**: kunnig 22 % (för låg, Del 1-effekt)
- ✅ Inköp ≥ 20 % lägre än ignorerande: 33 vs 80 → 59 % lägre
- ❌ **Kunnig eko ≥ 0,6**: 0,25 (fortfarande miss)
- ✅ alltidMax eko ≤ 0,3: 0,19
- ✅ ignorerande eko ≤ 0,3: 0,18
- Rykte (kunnig): stabilt 0,56–0,61 hela 4 veckor. Andra sjunker mot 0,24–0,36.

### 391F-tabellen (reports/order395/391f-del4.json)

Se Del 2: kunnigSatsningar 2 430 < satsarAldrig 2 570, mål 1 missat.

### Fyra missade mål — tre kalibreringsvägar

**Miss A — Kunnig tjänar mindre än alltidMax (2 607 < 2 791)**:

1. Tweak bread-faktorn: 0,9 → 0,95 (lite mer buffert). Risken: ökar eko-problem.
2. Dynamisk bread-faktor baserat på senaste veckans sold-out-andel.
3. Kunnig slänger INTE gårdagens bröd om mer än X kvar i lagret.

**Miss B — Slut 46 %, Få kvar 22 % (för aggressiv kunnig)**:

1. Sänk bread × 0,9 → 1,0 igen (restaurera gamla taktiken men hantera stale via slängning).
2. Höj kunnigs totala forecast-faktor (× 1,15).
3. Köp 1 småpack extra bröd som buffert.

**Miss C — Kunnig eko = 0,25 (mål ≥ 0,6)**:

1. Ta bort "kunnig slänger gårdagens bröd" helt — låt den servera stale, lita på rykte-cap.
2. Höj `ECOLOGICAL.approachRate` från 0,2 → 0,4.
3. Sänk `TRUCK_WASTE.feeShareOfGoods` eller `pickupFeeSek`.

**Miss D — kunnigSatsningar < satsarAldrig (2 430 < 2 570)**:

1. Höj posters maxLyft ytterligare (0,25 → 0,40).
2. Sänk `GUEST_CHEF.campusFeeSek` (3 000 → 1 500).
3. Sänk campaigns-kostnader (-50 %).

Inga värden ändrade utöver `maxLyft` i Del 2.

## Del 5 — ORDER 388 i sin helhet (gren `order-388`)

Ny gren `order-388` från `order-391` (commit c5ec671b).

### 388A — Lånen (commit 26d4e486)

| Scenario | Lån |
|---|---:|
| Genvägen (0 medaljer) | 5 000 kr (`shortcutSek`) |
| 6/8 + 1 medalj | 10 000 kr (`baseSek`) |
| 7/8 + 1 medalj | 15 000 kr |
| 8/8 + 1 medalj | 20 000 kr |
| 8/8 + 3 medaljer | 40 000 kr (tak) |

- `FOODTRUCK_LOAN.baseSek` 0 → 10 000, `shortcutSek` 5 000, `topUpAfterShortcut` true.
- `foodtruckLoanTopUpSek()` räknar mellanskillnaden mot kunskapsvägen.
- `ACCEPT_SHORTCUT_TOP_UP`-action, `economy.tookShortcut/shortcutTopUpTaken` spårar.

### 388B — Platser utan medalj (commit 26d4e486)

- `DISTRICTS.truckSpotRequires`: torget/campus/sjön = brons, gastgivaregarden = silver, prastgatan/magasinsgatan = null.
- `progressionRules.truckSpotUnlocked(state, spot)`.
- `setTruckSpot` vägrar låsta platser.
- `openFoodtruck`: 0 medaljer → Magasinsgatan + `tookShortcut: true`; med medalj → Torget.
- `applyTruckSpotAtDoors`: stängd/låst plats → Torget med medalj, annars Magasinsgatan.
- Platsvalets siluetter + kravet: strings `districtsCapital.locked/lockedSilver`.
- Tillståndet för Torget (`pitchFeeWeeklySek`) dras bara när Torget är upplåst — redan så:
  `applyTruckSpotAtDoors` tar `truckSpotFeeSek` per kväll vilket är 0 för Torget när tillståndet gäller.

### 388C — Kvarterens kapital (commit 26d4e486)

Nytt block `DISTRICTS.capital`:

| Plats | Kapital | Effekt |
|---|---|---|
| Torget | ekonomiskt | Referensen |
| Magasinsgatan | socialt, trofasthet | regularsPerEvening (oförändrat) |
| Prästgatan | socialt, spridning | `reputationSpreadK = 1,5` på rykteändring åt båda hållen, FÖRE eveningCap |
| Campus | vetenskapligt | `evidencePerWeek = 1` portfoliopost när seated ≥ 70 % nöjda |
| Gästgivaregården | kulturellt | `reviewWeightK = 1,5` på recensioner |
| Sjön | ekologiskt | `ecoGuestK ∈ [0,9; 1,2]` baserat på kvällen innans wasteShare |

**Flagga**: Gästgivaregården kräver silver (`truckSpotRequires`), så tidiga spelare
kommer inte dit. Prästgatans ×1,5 ligger under `REPUTATION.eveningCap = 0,10` —
vid stora svängningar blir faktorn verkningslös. Flaggat per spec Del 5 inledning.

Implementerat:
- `applyReputationDelta` multiplicerar med `districtRepFactor()` (Prästgatan).
- `serviceEvents.raiseReputation/lowerReputation` multiplicerar med `reviewFactor()` (Gästgivaregården).
- `truckSpotPoolK` räknar Sjöns ecoGuestK.
- Reducer lägger till i `campusEvidenceLog` vid Campus-kväll ≥ 70 % nöjda (en per vecka).
- Portfolio visar rad `"Visade kunskap inför kunniga gäster på Campus (N kvällar)"`.

### 388D — Genvägens sida (commit a4d8475a)

`src/strategic/business/GenvagsSida.tsx` — två kort (Genvägen dämpad, Kunskapsvägen
lyft med "BÄTTRE START"), raderna Lånet, Köket, Platserna, Byn ser. Åsa till vänster.
"Gå till Måltidens hus" → `onGoToExam`. "Ta genvägen ändå" → `onTakeShortcut`.

**Flagga**: Designs leverans
`documentation/leveranser/nexus-leverans-2026-12-14-d14c-kvallen-och-efterat`
**finns inte i repot** (2026-12-18). Layout bygger på D14c:s stil tills prototypen
levereras. Komponenten är inte wirad in i WheelGate-flödet ännu — flaggat som
senare arbete (kräver UI-state för "spelaren valde starta utan medalj").

### 388E — Tester + harness (commits a4d8475a)

- `order388ProgressionRules.test.ts`: 13 tester gröna (truckSpotUnlocked, lån-stegen,
  topUp, startplats, ACCEPT_SHORTCUT_TOP_UP).
- `order388Capital.test.ts`: 6 tester gröna (Prästgatan ×1,5 båda hållen, Sjöns
  ecoGuestK inom bandet, capital-blocket finns).
- `order388StepPrice.test.ts`: 3 tester gröna.

**Ej byggt**: harness med spelartyperna *genvägen utan prov* och *genvägen med
provet senare* (brons dag 4), 20 frön. Flaggat — kräver ny `startInFoodtruck`-
variant som börjar utan medalj + topUp efter N dagar.

### 388F — Priset för nästa steg (commit a4d8475a)

- `stepPriceSek(step, medals) = depositSek + purchaseLoanSek`.
- `maxBankLoanSek(step, medals) = stepPriceSek × LADDER.maxLoanShareOfPrice`.
- `LADDER.maxLoanShareOfPrice = 0,5` (startvärde).

**Ej byggt**: `GoalRow`-raden visar fortfarande gamla *depositSek*-baserade texten.
Att byta målradens text till "Vinbaren: X kr · banken lånar Y kr · du har Z kr …"
är flaggat — kräver uppdatering av strings och GoalRow-logiken. Testerna för priset
säkerställer att beräkningen är rätt.

**Kalibrering**: Harness med 20 frön per spelartyp för `maxLoanShareOfPrice` är
ej körd — flaggat tillsammans med 388E-harnessen.

### Skärmbilder

**Ej tagna**: 388A-F per storlek. Flaggat — skärmbilder kräver UI-wiring som
inte är klar i Del 5 (Genvägens sida kräver trigger från introt, 388F kräver
uppdaterad GoalRow, kapital-raderna kräver platsvalspanelen). Testerna
täcker beräkningarna; UI kräver en separat UI-order.

## Flaggor (alla)

| # | Flagga |
|---|---|
| 1 | Del 1: svinn är fortfarande bröd-dominerat (82 kr/kväll) även efter × 0,9 |
| 2 | Del 2: kanalmätningen har stor varians — lift drunknar i 10-frön-stickprovet. Större N krävs för stabil per-väder-tabell |
| 3 | Del 2: maxLyft-höjning gav inget mätbart (−7 kr), mål 1 missades fortfarande |
| 4 | Del 3: ingen variant låter vagnen vinna studenter |
| 5 | Del 4: fyra mål missade (kunnig tjänar mindre än alltidMax, slut-% för hög, få-kvar-% för låg, kunnig eko < 0,6, 391F mål 1) |
| 6 | Del 5 (388C): Prästgatans ×1,5 kan bli verkningslös vid stora operativa signaler (clampas av eveningCap) |
| 7 | Del 5 (388D): Designs D14c-leverans finns inte i repot — layout utifrån D14c-stilen |
| 8 | Del 5 (388D): GenvagsSida ej wirad in i WheelGate/intro-flödet |
| 9 | Del 5 (388E): harness med nya spelartyper (genvägen utan/med prov) ej byggd |
| 10 | Del 5 (388F): GoalRow/målradens text visar fortfarande deposit-baserad formatering, inte priset + banken + kassa + värde |
| 11 | Del 5: skärmbilder per delorder 388A–F ej tagna (UI inte wirad in) |

## Sammanfattning (för Anders på en minut)

**Del 1-4 på gren `order-391`**:
- Brödförpackningen är nu 5 (var 10), kunnig siktar bröd × 0,9. **Svinnandelen
  sjönk 0,60 → 0,39**, men eko-målet ≥ 0,6 nås inte (0,25).
- Kunnig satsar nu med omdöme, men kampanjerna syns inte i mätningen och
  kunnigSatsningar tjänar fortfarande mindre än satsar aldrig (2 430 < 2 570).
  maxLyft höjdes per spec (0,15→0,25 posters; 0,45→0,55 shortVideo) utan att
  ändra utfallet märkbart.
- Studenterna går alltid till pizzerian — ingen variant låter vagnen vinna.
- **Fyra mål missade i 390 + ett i 391F**. Tre kalibreringsvägar per miss, inget
  ändrat utöver spec.

**Del 5 på gren `order-388`** (ny gren från `order-391`):
- 388A Lånen: 5 000/10 000/15 000/20 000/40 000 kr. Genvägen + topUp mellanskillnaden.
- 388B Platser: torget/campus/sjön kräver brons, gastgivaregarden silver, prastgatan/
  magasinsgatan alltid öppna. Genvägen startar på Magasinsgatan.
- 388C Kapital: Prästgatan ×1,5 rykte, Gästgivaregården ×1,5 recensioner, Sjön
  ecoGuestK (0,9-1,2 ur wasteShare), Campus portfolio-evidens.
- 388D Genvägens sida: byggd komponent (D14c-stil), inte wirad in — D14c-leverans
  finns inte i repot.
- 388E Tester: **22 tester gröna** (progressionRules + capital + step price).
  Harness med nya spelartyper ej byggd.
- 388F Stegets pris: `stepPriceSek` + `maxBankLoanSek` med 0,5-tak. GoalRow-raden
  ej uppdaterad.

**11 flaggor** samlade, 0 regler ändrade utöver vad spec säger (bröd-pack 10→5,
posters maxLyft 0,15→0,25, shortVideo 0,45→0,55).
