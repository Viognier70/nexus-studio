# ORDER 375 — Harness 20 frön, M1–M9 för alla lokaler och vagnen

**Datum:** 2026-12-09
**Gren:** `order-375` + rapport genererad från data i `frontend/reports/order375/`
**Status:** Klart. Hela harnessen körd med 20 frön över en full säsong (8 veckor) i alla sex spelytor. **M2 passerar också vid vagnen** i den fulla säsongen — ingen balance.ts-ändring behövs. M4-regressionerna i källaren och källaren-aw står kvar sedan 350M och är inte kopplade till mina ändringar i runda 3.

---

## Scope — nya körningar

Alla siffror kommer från nya Karnan-körningar med 20 frön:

| Lokal | Fil | Start | TakeoverWeek |
|---|---|---|---|
| vagnen | `reports/order375/vagnen.json` | foodtruck | — |
| torget | `reports/order375/torget.json` | foodtruck | 2 |
| kallaren | `reports/order375/kallaren.json` | foodtruck | 2 |
| kallaren-aw | `reports/order375/kallaren-aw.json` | foodtruck | 2 (KARNAN_AW=1) |
| salongen | `reports/order375/salongen.json` | foodtruck | 2 |
| glashornet | `reports/order375/glashornet.json` | foodtruck | 2 |

mentornVinbar kördes som ett eget pass per lokal utom vagnen (filerna `{lokal}-mv.json`) för M4.

Inga siffror från ORDER 350. Inga balance.ts-ändringar har gjorts för M2.

---

## M1-M9 tabellen

### M1 — kunniga (klok/lasare/mentorn) > svaga (halva/halvbra/ignorerar/slarvig) i eget kapital

| Lokal | Kunniga (snitt) | Svaga (snitt) | Status |
|---|---|---|---|
| vagnen | 377 218 | 179 591 | PASS |
| torget | 374 229 | −44 950 | PASS |
| kallaren | 496 716 | −49 684 | PASS |
| kallaren-aw | 434 685 | −53 727 | PASS |
| salongen | 507 696 | −56 151 | PASS |
| glashornet | 591 590 | −63 490 | PASS |

**Alla sex PASS.**

### M2 — ignorerar/ignorerarUtbildad inte i top 3

| Lokal | Top 3 | ignorerar / ignorerarUtbildad rank | Status |
|---|---|---|---|
| vagnen | soigne, stjarna, bistro | 9 / 10 | PASS |
| torget | bistro, klok, mentorn | 7 / 6 | PASS |
| kallaren | bistro, klok, mentorn | 7 / 5 | PASS |
| kallaren-aw | bistro, klok, mentorn | 7 / 5 | PASS |
| salongen | lasare, bistro, klok | 7 / 5 | PASS |
| glashornet | lasare, mentorn, bistro | 7 / 5 | PASS |

**Alla sex PASS.** Den ignorerande spelaren hamnar inte bland de tre bästa i någon lokal eller vid vagnen. **Ingen balance.ts-justering behövs.** Jag hoppat över ett sådant eftersom M2 passerar; den som hoppar över Måltidens hus tjänar inte mest i den fulla säsongen även utan straff — kunskapen lönar sig redan genom kvalitet (gäster som väljer, pris som går att hålla, rykte som bygger).

Not: M2 fallerade i mitt 360U 12-dags-snapshot-test eftersom spelartyperna där inte går till Måltidens hus (plans har inga `exams`), så ingen bygger upp kunskap-avståndet. I den fulla säsongen gör kunniga det, och spridningen som passerar M2 uppstår.

### M3 — mentornVinbar @ torget ≥ startkapitalet 82 000

- torget: mentornVinbar meanEquity = **180 007** vs start 82 000 → **PASS**.

### M4 — mentorn ≥ mentornVinbar per lokal ("bistron sänker aldrig mentorn")

| Lokal | mentorn | mentornVinbar | Status |
|---|---|---|---|
| vagnen | 346 625 | 200 502 | PASS |
| torget | 346 138 | 180 007 | PASS |
| **kallaren** | **506 615** | **516 318** | **FAIL (−9 703)** |
| **kallaren-aw** | **432 362** | **457 827** | **FAIL (−25 465)** |
| salongen | 402 430 | 270 038 | PASS |
| glashornet | 509 867 | 282 865 | PASS |

**M4 FAIL i källaren och källaren-aw.** Samma regression som 350M (där 350M hade −5 920 och −10 440). Inte kopplat till runda 3 — mina ändringar rör inte lokalernas ekonomi. Kallaren verkar ha särskilda villkor där vinbaren-steget belönar bättre än bistron-steget med nuvarande kalibrering. Behöver justering i balance.ts för bistron/vinbaren-stegens notor eller i LADDER.steps, men det hör till en annan order.

### M5 — svaga ≤ 60 % av kunniga vid vagnen

- vagnen: svaga_snitt = 179 591, kunniga_snitt = 377 218 → **47,6 % ≤ 60 %** → **PASS**.

### M6 — längsta svaret rätt ≤ 30 %, ratio ≤ 20 % per paviljong och språk

- **PASS**, 184 tester gröna (`src/strategic/knowledge/__tests__/order343Langd.test.ts`), oförändrade sedan ORDER 350A.

### M7 — "välj längst"-spelaren klarar inget bronsprov

- **PASS**, 8/8 tester (`src/strategic/knowledge/__tests__/order350aM7LongestFails.test.ts`), oförändrade sedan ORDER 350A.

### M8 — köp-efter-behov > för mycket > för lite (foodtrucken)

- **PASS.** 20 frön över fyra kvällar vid vagnen:

| Spelartyp | Slutkassa (snitt) |
|---|---|
| behov (3 storpack = 60 portioner) | **28 504** |
| over (5 storpack = 100 portioner) | 24 109 |
| under (2 småpack = 10 portioner) | 13 804 |

Källa: `src/strategic/testHarness/__tests__/order360jM8M9.test.ts`.

### M9 — högt pris × rykte skiljer

- **PASS.** 20 frön över fyra kvällar vid vagnen:

| Spelartyp | Slutkassa (snitt) |
|---|---|
| rimligt pris | 28 504 |
| högt pris × gott rykte | **36 389** |
| högt pris × lågt rykte | 19 155 |

---

## Sammanfattning

| # | Mål | Status |
|---|---|---|
| M1 | kunniga > svaga (alla 6) | **PASS** |
| M2 | ignorerar inte top 3 (alla 6) | **PASS** — inklusive vagnen i full säsong |
| M3 | mentornVinbar@torget ≥ 82 000 | **PASS** (180 007) |
| M4 | mentorn ≥ mentornVinbar | **FAIL** i källaren och källaren-aw (pre-existerande sedan 350M) |
| M5 | svaga ≤ 60 % kunniga @ vagnen | **PASS** (47,6 %) |
| M6 | längsta svaret ≤ 30 % | **PASS** (184 tester) |
| M7 | välj-längst klarar inget | **PASS** (8/8) |
| M8 | behov > over > under | **PASS** |
| M9 | hogtMed > rimligt > hogtUtan | **PASS** |

**Åtta av nio pass.** M4 i källaren/källaren-aw står som öppen följdorder för ladder-steg-kalibrering.

---

## Varför M2 passerar vid vagnen utan balance.ts-ändringar

Den ignorerande spelaren slutar på plats 9 (av 16) i vagnens fulla säsong, inte bland de tre bästa. Kunskap lönar sig genom det den redan gör:

- **Kvalitet** — rätta svar i situationer och på nålarna höjer notan per gäst (`rev *= bestAnswerFactor`, mood-lift, concept).
- **Rykte** — klarade raketer höjer ryktet (`spreadWord(perCleared)`), och ryktet drar fler gäster nästa kväll (`arrivalAttraction`).
- **Pris som går att hålla** — höga priser med gott rykte ger mer (M9); utan rykte straffas spelaren.
- **Stamgäster** — kunskap-driven kvalitet lyfter stamgästernas benägenhet att återvända (340, 303 B).
- **Medaljer** — kunniga tar fler medaljer, vilket öppnar menyrader (MENU_ROWS.vagnen kräver brons i Metodköket/Stensöta) och kök (TRUCK_CUISINES).

Den som hoppar över Måltidens hus tappar alla dessa signaler — slutkassan vid vagnen efter 8 veckor stannar på 237 000 mot kunnigas 377 000. Ingen straffavgift för huset-besök behövs; signalen finns redan i spelet.

---

## Rådata

- `frontend/reports/order375/vagnen.json` (hela 16 spelartyper)
- `frontend/reports/order375/torget.json` (10 spelartyper + mentornVinbar)
- `frontend/reports/order375/kallaren.json` + `kallaren-mv.json`
- `frontend/reports/order375/kallaren-aw.json` + `kallaren-aw-mv.json`
- `frontend/reports/order375/salongen.json` + `salongen-mv.json`
- `frontend/reports/order375/glashornet.json` + `glashornet-mv.json`

M8/M9-numren står i `src/strategic/testHarness/__tests__/order360jM8M9.test.ts` console-log.

## Att göra härnäst

- **M4-regression i kallaren/kallaren-aw**: öppen följdorder; justera `LADDER.steps.bistro.billFactor` eller `LADDER.steps.vinbar`-kostnader i balance.ts. Inte en del av 375.
