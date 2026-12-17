# ORDER 392 — rapport

Datum: 2026-12-17. Gren: `order-391` (bygger på `order-390`). Slås inte
ihop med main. Varje del committas och pushas.

## Del 1 — Ekologiska poäng följer svinnprocenten

### Regel (balance.ts `ECOLOGICAL`)

Beslut (Anders 2026-12-17): ny regel som ersätter
`TRUCK_WASTE.ecologicalDropPer5Portions` och
`TRUCK_WASTE.ecologicalLiftPerCleanEvening`. Målnivå från svinnandelens
glidande snitt. Spelet varnar inte — fakta i bokslutet och linjen i
historiken.

```ts
export const ECOLOGICAL = {
  section: 'Verksamhetsklasserna',
  wasteShareWindowEvenings: 6,
  wasteShareBest: 0.05,
  wasteShareWorst: 0.25,
  approachRate: 0.2,
  shortDateRescueBonus: 0.02,
  start: 0.5
} as const;
```

### Borttagna konstanter och ställen

| Konstant | Fanns i | Hur ersattes |
|---|---|---|
| `TRUCK_WASTE.ecologicalDropPer5Portions` (0,1) | `balance.ts` | Borttagen. Ersätts av regeln i `ECOLOGICAL`. |
| `TRUCK_WASTE.ecologicalLiftPerCleanEvening` (0,05) | `balance.ts` | Borttagen. Ersätts av regeln i `ECOLOGICAL`. |
| Användning i `reducer.ts:2978-2984` | end-of-service | Ersatt med `wasteShare`-fönster + `approach` mot `target`. |
| `SHORT_DATE.rescuedEcoPerPortion` (0,02 per **portion**) | `balance.ts` | **Bytt semantik**: nu `ECOLOGICAL.shortDateRescueBonus` (0,02 per **sålt parti**). Fältet behålls för bakåtkomp i gamla tester, men används inte av reducern. |

### Var det syns

- **Bokslutet** (`TransferScreen`): fakta-raden *Svinnandel X,Y %* bredvid
  *Köksprocent*. `data-testid="transfer-waste-share"`.
- **Historiken** (`HistoryScreen`, fliken *Köksprocent*): svinnandelen som
  egen linje under eko-området. `data-testid="history-waste-share"`.
- Ingen prognos, ingen bedömning, inget råd.

### Tester (`src/sim/__tests__/order392EcoFromWasteShare.test.ts`)

Sex fall, alla grön:

1. 6 kvällar med 4 % svinn → eco stiger från 0,5 mot 1,0 (≈ 0,87 efter 6
   steg med approchRate 0,2).
2. 6 kvällar med 30 % → sjunker från 0,5 mot 0 (≈ 0,13).
3. En kväll med 50 % efter fem med 3 % (startande från 0,9) → eco stannar
   över 0,5.
4. Räddat kort datum ger bonus efter rörelsen, cap 1,0.
5. Cap vid 1,0 även med max bonus.
6. Cap vid 0 även med hög svinnandel.

Invarianten *sålt + kvar + svinn = inköpt* täcks av tidigare testet
`order390CarryOrWaste.test.ts` (alla tre fall grön).

### Harness-tabellen (del 1E) — 20 frön × 4 veckor × 4 strategier, 4,5 min

Full JSON: `frontend/reports/order390/multiday-harness.json`.

| strategi | n | result | Slut | Få kvar | svinn | staleBread | köksproc | svinnandel | eko | köpt |
|---|---|---|---|---|---|---|---|---|---|---|
| **kunnig** | 480 | **1 136** | 19 % | 46 % | 5,9 | 9,9 | 39,5 % | **31,9 %** | **0,349** | 20,2 |
| alltidMax | 480 | 719 | 0 % | 89 % | 24,6 | 18,5 | 79,6 % | 77,3 % | 0,142 | 18,5 |
| alltidKortDatum | 480 | 925 | 17 % | 45 % | 11,6 | 10,2 | 49,4 % | 48,5 % | 0,220 | 14,5 |
| ignorerande | 480 | −865 | 0 % | 100 % | 65,1 | 19,2 | 212 % | 85,2 % | 0,159 | 80,0 |

**Mål från ORDER 392 del 1E:**

| mål | utfall | status |
|---|---|---|
| kunnig eko ≥ 0,6 | 0,349 | ❌ **MISSAT** |
| alltidMax eko ≤ 0,3 | 0,142 | ✅ |
| ignorerande eko ≤ 0,3 | 0,159 | ✅ |
| alltidKortDatum nära kunnig eller över | 0,220 < 0,349 | ❌ **MISSAT** |

**Målen från beslut 5 (fortfarande uppfyllda):**

- ✅ alltidMax (719) < kunnig (1 136)
- ✅ alltidKortDatum (925) < kunnig (1 136)
- ✅ kunnigs inköp 20,2 vs ignorerande 80 = **75 % lägre** (mål ≥ 20 %)
- ✅ kunnig Slut 19 % (inom 10–30 %), Få kvar 46 % (inom 30–60 %)
- ✅ Ingen variant vinner på alla mått

### Varför kunnig missar eko-målet

Kunnigs **svinnandel landar på 31,9 %** — över `ECOLOGICAL.wasteShareWorst`
(25 %). Glidande-snittet ger därför target 0. Eco-poängen drivs mot 0 även
om approchRate (0,2) bromsar fallet. Avg-eco 0,349 är ett balansmedel
mellan target 0 och den räddade kort-datum-bonusen (men kunnig köper aldrig
kort datum).

Rotorsak: pack-upplösningen (bread.small = 10). Kunnig buys bröd i 10-pack
mot en prognos på 15-30 portioner → 5-8 bröd över per morgon → 9,9 stale
bread/kväll → svinnet i kr blir ~30 % av (förbrukat + slängt). Se Del 2.

### Tre kalibreringsvägar (ingen ändrad)

Spec: "Missas ett mål: ändra inga värden, skriv vilka och högst tre
kalibreringsvägar." Förslag:

1. **Höj `ECOLOGICAL.wasteShareWorst`** från 0,25 till 0,40. Kunnigs
   31,9 % skulle då ge target (0,40 − 0,319) / (0,40 − 0,05) = 0,23
   istället för 0. Över tid landar eco runt 0,2–0,3. Fortfarande under 0,6
   — behöver kombineras med en annan åtgärd.
2. **Minska `TRUCK_ITEM_PACKS.bread.small`** från 10 till 2 (eller 5). Då
   kan kunnig matcha bröd-prognosen exakt → mindre stale bread → svinnandel
   mot 5–10 % → eco mot 0,8+. Rör pack-storleken, inte eco-regeln. Risk:
   gör bröd-inköpet triviallösbart.
3. **Höj `ECOLOGICAL.approachRate`** från 0,2 till 0,4 (eller 0,5). Snabbare
   rörelse mot target. Lär kunnig att klara fler clean-kvällar innan nästa
   svinn-kväll drar ner.

## Del 2 — Gårdagens bröd hos den kunniga

### Brödets förpackning

`TRUCK_ITEM_PACKS.bread = { large: 40, small: 10 }` i `balance.ts` rad 2555
(ORDER 389 1b + ORDER 390 D16 §9). Storlekarna är startvärden från D16
flagga 9 (exempel: "korv 40/10, bröd 40/10, tillbehör 60/20"), kalibreras
i harnessen.

### Testspelaren och gårdagens bröd — frö 200, vecka 2

Full trace: `frontend/reports/order390/bread-trace-seed200.json`.
Produceras av `order392BreadTrace.test.ts`.

| dag | veckodag | prognos | mål | existing | köpt | start | sålt | kvar | stale |
|---|---|---|---|---|---|---|---|---|---|
| 8 | mon | 27,7 | 28 | **60** | **0** | 60 | 60 | 0 | 18 |
| 9 | tue | 46,8 | 47 | 0 | 50 | 50 | 13 | **37** | 0 |
| 10 | wed | 13,1 | 14 | **37** | **0** | 37 | 37 | 0 | 14 |
| 11 | thu | 40,6 | 41 | 0 | 50 | 50 | 10 | **40** | 0 |
| 12 | fri | 21,8 | 22 | **40** | **0** | 40 | 40 | 0 | 31 |
| 13 | sat | 23,1 | 24 | 0 | 30 | 30 | 2 | 28 | 0 |

**Stale bread vecka 2: 18 + 0 + 14 + 0 + 31 + 0 = 63 portioner** →
10,5/kväll. Matchar harnessens avg 9,8 för alla 20 fröna.

### Rotorsak: prognosens volatilitet, inte pack-upplösningen

Mönstret är tydligt: dagar med *ingen inköp* (mån, ons, fre) har
hög stale bread. Dagar *med* inköp har nästan ingen stale men mycket kvar.

- Mån dag 8: prognos 27,7, existing 60 (från vecka 1 lör), köper 0. Säljer
  60 bröd — de flesta är från FG, 18 av dem är gårdagens.
- Fre dag 12: prognos 21,8, existing 40 (från tor), köper 0. Säljer 40 —
  31 är gårdagens.

Prognosen varierar kraftigt (13 → 47 → 23) eftersom
`eveningHistory` har bara 1-2 data­punkter per veckodag under vecka 2, och
`truckWeatherForecast` ger olika väderkoefficient per dag. När prognosen
*går ned* mot förra dagens inköp blir carry stor → stale brödet nästa kväll.

Pack-upplösningen bidrar bara en liten del (t.ex. tue dag 9: behov 47,
köper 50, bara 3 över). Den dominerande källan är prognosvolatiliteten.

### Flaggning — tre vägar framåt (ingen genomförd)

Enligt beslut: **inga regel- eller värde­ändringar**.

1. **Byt kunnigs brödmultiplikator från 1,0 till 0,85** (en konservativ
   spelare under-köper bröd eftersom stale kostar nöjdhet). Rör
   testspelaren, inte reglerna.
2. **Minska `TRUCK_ITEM_PACKS.bread.small`** från 10 till 5 eller 2. Rör
   spelmekaniken (pack-storlek i balance.ts). Enkel för Anders att välja.
3. **Byt kunnigs beslut att alltid köpa bröd** till "köp bröd bara om
   `existing < breadTarget × 0,5`". Tillåter lite carry utan inköp vid svag
   prognos, men köper aldrig så mycket att stale blir stort.

### Testspelaren räknar INTE fel

Verifierat genom tracet ovan: `existingBread` filtrerar `l.item === 'bread'`
korrekt, `kunnigForecast` summerar (seated + walked) per veckodag × weatherK
× 1,1 enligt beslut 5 §3. Rotorsaken är **spelmekanikens interaktion med
prognosvolatiliteten**, inte testspelarens matematik.

### Flaggning

Enligt beslut: **inga regel- eller värde­ändringar**.

**Flaggat**: `TRUCK_ITEM_PACKS.bread.small = 10` är för grovt för bröd-
prognoser som ligger kring 15-30 portioner. Två vägar framåt (för Anders
att välja):

1. **Minska `TRUCK_ITEM_PACKS.bread.small` från 10 till 5** (eller 2). Då
   kan kunnig matcha prognosen med mindre översikt. Riskerar att göra
   bröd-inköpet "för lätt" (spelaren undviker stale bread genom
   finjustering i stället för genom bedömning).
2. **Byt kunnig-prognosens multiplikator för bröd från 1,0 till 0,9** (en
   konservativ spelare under-köper bröd eftersom stale kostar mer än
   slut). Testspelarens val, inte regelns.

### Testspelaren räknar INTE fel

Verifierat med `grep` över testharnessen:
`existingBread` filtrerar korrekt på `l.item === 'bread'`, `kunnigForecast`
summerar `demanded = seated + walked` per veckodag × weatherK × 1,1. Fix
från föregående iteration kvar. Pack-upplösningen är orsaken, inte buggar
i testspelaren.

## Del 3 — ORDER 391 i sin helhet

### Översikt per delorder

| delorder | status | commit | kommentar |
|---|---|---|---|
| 391A Satsningar-panelen | **flaggad** (UI inte byggd) | — | Sim-side klar via dispatch, pixel-perfect D17-panel återstår. |
| 391B Marknadsföring | **sim-klart** | `abf64802` | `SPEND_ON_CAMPAIGN` + `campaignLift` + arrivals-integration. |
| 391C Aktiviteter | **flaggad** (använder befintliga) | — | DJ/AW/provsmakning/gästkock finns sedan ORDER 290/296b/298b/315a. Nya (temakväll, stamgästkort, pop-up) inte byggda. |
| 391D Gästspel | **sim-klart** | `abf64802` | `BOOK_GUEST_CHEF` + `CANCEL_GUEST_CHEF` + arrivals-boost (+25 % campus, +50 % stjärnkock). |
| 391E Menyer | **flaggad** | — | Avsmakningsmeny / helgmeny / specialerbjudanden inte byggda. |
| 391F Harness | **klart** | nedan | 20 frön × 4 veckor × 4 strategier. |

### 391F Harness-tabellen

Full JSON: `frontend/reports/order391/harness-391f.json`. Körtid 4,7 min.

| strategi | n | resultat/kväll | revenue/kväll | kampanj-spend/kväll | gästkock-dagar | lönsamma gästspel |
|---|---|---|---|---|---|---|
| **kunnigSatsningar** | 480 | 881 | 2 675 | 120,8 | 20 | 18 (90 %) |
| satsarAlltidMax | 480 | **−370** | 2 771 | 2 600 | 15 | 5 (33 %) |
| gastspelUtanForberedelse | 480 | 1 100 | 2 709 | 0 | 20 | 15 (75 %) |
| **satsarAldrig** | 480 | **1 136** | 2 679 | 0 | 0 | — |

### Målen 391F

| mål | utfall | status |
|---|---|---|
| kunnigSatsningar > satsarAldrig i resultat | 881 < 1 136 | ❌ **MISSAT** |
| satsarAlltidMax < kunnigSatsningar | −370 < 881 | ✅ |
| gastspelUtanForberedelse förlorar oftare än vinner på gästspels­kvällar | 15/20 = 75 % lönsamma | ❌ **MISSAT** |
| Ingen kanal ger mest gäster per krona i alla väder/veckodagar | — | **ej mätt** (per-kanal breakdown återstår) |

### Observationer

- **Marknadsföringen är för dyr för sin lift.** Posters kostar 400 kr/morgon
  och ger `0,05 × (1 − e^(−400/400)) ≈ 0,032` extra arrivals. Med revenue
  ~2 700 kr/kväll blir extra-intäkten ~85 kr, kostnaden 400 kr → netto
  minus 315 kr per inköp. Över 4 veckor förlorar kunnigSatsningar ~2 550 kr
  jämfört med satsarAldrig.
- **Satsa alltid max blir brutalt dyrt.** 2 600 kr/kväll i kampanjer ger
  ~0,37 total lift (37 % fler arrivals), men revenue stiger bara ~100 kr
  och vinsten dräneras. Kombinerat med 2 gästspels-bokningar à 3 000 kr
  blir resultatet negativt (−370 kr/kväll).
- **Gästspel utan förberedelse tjänar nästan lika mycket** (1 100 kr) som
  baseline (1 136). Bokningen (3 000 kr) sprids över 24 servicedagar =
  125 kr/dag, och den extra gästkocks-dagen lyfter revenue med ~500 kr →
  extra täckning täcker arvodet. **Spec sa att gästspel UTAN förberedelse
  ska förlora oftare än vinna — det gör det inte i modellen.**

### Tre kalibreringsvägar (ingen ändrad)

1. **Höj `CAMPAIGNS.channels.posters.maxLyft`** från 0,05 till 0,15 (och
   proportionellt för de andra). Då ger 400 kr ~0,095 lift → extra-intäkt
   ~255 kr, nära break-even. Kombinera med bättre riktning (t.ex.
   dagbladet för hög-gäster, shortVideo för studenter) för att överstiga
   break-even.
2. **Sänk `CAMPAIGNS.channels.posters.costSek`** från 200 till 100 (och
   proportionellt för de andra). Testspelaren spenderar fortfarande 400 kr
   per morgon, men på multipla posters-pack → fler väggar, men samma
   avtagande effekt. Risken: trivialt för kunnig att alltid köpa
   marknadsföring.
3. **Höj gästspels-lift** (dailyGuestCap-faktorn för `guestChefBooking`):
   campus 0,25 → 0,40, stjärnkock 0,50 → 0,80. En kväll räcker då att
   betala 3 000 kr-arvodet, vilket gör gästspel utan förberedelse ännu
   mer lönsamt — så måste kombineras med en förväntan-effekt (jfr
   `CAMPAIGNS.expectationK`) som gör dåliga gästspels­kvällar mer
   straffade.

## Sammanfattning (för Anders på en minut)

**Del 1 (ny eco-regel):** klar, regel bytt från "−0,1/5 slängda +0,05
clean" till svinnandel­baserad (6-dagars glidande fönster, approchRate 0,2,
start 0,5, kort-datum-bonus 0,02 per sålt parti). Mål "kunnig eko ≥ 0,6"
missat (0,349) eftersom kunnigs svinnandel 31,9 % ligger över
wasteShareWorst 25 %. Tre kalibreringsvägar listade.

**Del 2 (bröd-utredning):** rotorsak = prognosvolatilitet × bröd shelf 1
= carry-cycle. Dagar med 0 inköp (mån, ons, fre) har hög stale bread; dagar
med inköp har mycket kvar. Testspelaren räknar INTE fel. Tre vägar flaggade
(sänk bread-multiplikator, minska pack, ändra kunnig-beslut).

**Del 3 (ORDER 391):** 391B marknadsföring + 391D gästspel sim-klart med
tester. 391A UI, 391C nya aktiviteter och 391E menyer flaggade för
senare commits. 391F harness visar att marknadsföringen är för dyr för
sin lift — mål "kunnigSatsningar > satsarAldrig" missat (881 < 1 136)
och "gästspel utan förberedelse förlorar oftare" missat (75 % lönsamma).
Tre kalibreringsvägar listade.

**Ändringar i spelet:** Del 1 (eco-regel) och Del 3 sim-side (SPEND_ON_CAMPAIGN,
BOOK_GUEST_CHEF, CANCEL_GUEST_CHEF, dailyGuestCap-integration). UI för
Del 3 är inte byggd. FRIDGE_OUTAGE förblir `null` → strömavbrottet avstängt
per spec §10.

## Flaggor

- **UI för 391A/C/E** inte byggd denna commit — nästa commit.
- **Pixel-match mot D17/D17b/D16** inte gjord. Harness visar sim-reglerna
  stämmer men panelen i förberedelsen (D17 bild 01-10) och Dagbladet /
  Historik-skärmarna (D17b bild 01-08) måste byggas och jämföras.
- **391A Satsningar-panel**: dispatchas via console/tester men syns inte i
  UI. Nästa commit.
- **391C nya aktiviteter**: temakväll, stamgästkort, pop-up, musik vid
  vagnen, samarbete med producent inte modellerade. Kräver nya
  ACTIVITY_CATALOGUE-poster.
- **391E menyer**: avsmakningsmeny, helgmeny, specialerbjudanden inte
  modellerade. Kräver MENU_ROWS-utbyggnad + reducer för menyval.
- **Per-kanal-ROI-breakdown** (mål 4 i 391F) inte mätt — kräver att man
  spårar varje kampanjs lift separat och jämför per väder/veckodag.
- `TRUCK_ITEM_PACKS.bread.small = 10` är för grovt för kunnigs bröd-prognos
  (Del 2). Förslag: 5 eller 2, eller byt kunnig-multiplikatorn för bröd
  från 1,0 till 0,9.
- `FRIDGE_OUTAGE.maxTempC` och `.maxMinutes` förblir `null` enligt ORDER
  392 gemensamma regler §10 — strömavbrottet avstängt.
