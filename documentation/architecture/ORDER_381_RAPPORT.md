# ORDER 381 — Spelbarhet, rapport

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-381` (från `main` @ `df76bff2`)
**Status:** rättelserna klara; väntar på granskning innan merge.

Provspelet på `main` i riktig Chrome den 2026-12-10 fångade fem allvarliga regressioner som varken enhetstesterna eller Playwright-headless-skripten hade upptäckt. Den här rapporten dokumenterar varje fynd, rotorsaken, rättelsen och en skärmbild från synlig Chrome (Playwright headless:false med GPU) som bevis.

## Delorder-sammanfattning

| Delorder | Commit | Status | Bevis |
|---|---|---|---|
| 381B — Prov i Stensöta visar inga frågor | `8c1ec94d` | Klart | `reports/order381/09-stensota-exam-question-1.png`, `10-maltid-exam-question-1.png` |
| 381D — Inspektionen: menyerna täcker allt | `6e54492d` | Klart | `reports/order381/11-inspektion.png` |
| 381A — Åsa syns inte i introt | `b1032f3a` | Klart | `reports/order381/04-intro-asa-moment.png` |
| 381C — Spelet hackar + byggnader | `fbaceec8` | Mätt (23 fps bekräftar hack); byggnader renderar | `reports/order381/07a-village-clean.png` |
| 381E — Återkopplings-tabell | — | Klart (nedan) | länkade skärmbilder |

---

## §381B — Frågekort osynligt (380B-regression)

**Diagnos:** `MaltidensHusRoom` monterar en `<canvas>` med `position: absolute, zIndex: 0`
inuti `.nxs-q.nxs-q-with-room`. Den hamnar i CSS stacking-layer 7. `.nxs-q-right` var
`position: static` (layer 3). Canvasen rendrades OVER frågekortet. DOM-probet gav
`promptPresent: true, optionCount: 4` — texten fanns i DOM men var osynlig visuellt.
Headless-visual-regression fångade det inte (den tar screenshot innan R3F har hunnit måla
canvasen färdigt).

**Rättelse (`screens.css`):** `.nxs-q-with-room .nxs-q-right` får `position: relative;
z-index: 1`. Samma sak på `.nxs-q-left` och `.nxs-q-name` för konsistens.

**Bevis:** `reports/order381/09-stensota-exam-question-1.png` visar nu frågan "Champagnen
till ett oväntat firande är rumsvarm. Hur kyler du den snabbast?" och fyra svarsalternativ
A–D på cream papper. `10-maltid-exam-question-1.png` visar Måltidsbiblioteks-provet med
"På väggen står det: ..." och fyra alternativ.

## §381D — Inspektionen drunknar i morgonvy

**Diagnos:** `InspektionScreen` hade `className="nx nxs-over"` men saknade `nx-screen`.
`.nx-screen.nxs-over { z-index: 150 }` fyrade aldrig, så komponenten renderades som ett
inline-block och morgonpanelerna (DayActionBar, Åsa, MedalShelf) syntes över D14d-köket.
DOM-probe gav `inspektion-screen: true, svg: true` — den var i DOM, men z-utan.

**Rättelse (`InspektionScreen.tsx`):** lägger till `nx-screen` i rotens className.

**Bevis:** `reports/order381/11-inspektion.png` — nu syns D14d-köket fullskärm (kyla 10 °C,
kocken med mobil och hårskydd, öppen soptunna) och "Lämna in"-knappen nertill.

## §381A — Åsa syns inte i introt

**Diagnos:** Playwright-sondan (`scripts/order381-playthrough.mjs`) visade att riggen
monterades korrekt (31 synliga mesher, bbox 2,6 m hög, position vid dörren) och kameran
var på henne (focus 560,-100, dist 37). Men ingen figur i bilden. 380E:s ljusfix hjälpte
inte — hon var **ockluderad** av en annan byggnad, inte för mörk. Mentor-kamerans vinkel
(`oppningManus.js side 0.55–0.7 + D.yaw`) placerade kameran på NE-sidan där en vägg stod
mellan kamera och Åsa.

**Rättelse (`openingTimeline.ts mentorDoor`):** använder nu `Math.max(MENTOR.outM, 5)`
som ut-avstånd. Åsa hamnar 5 m från dörrkanten, klart fri från vägglinjen, synlig från
mentor-vinkelns yaw. Hon står fortfarande visuellt vid Måltidens hus.

**Bevis:** `reports/order381/04-intro-asa-moment.png` — blå klänning, vit hatt, pinnen
"Intendent Åsa, din mentor" rakt över henne.

## §381C — Spelet hackar + byggnader

**Mätning (Playwright headless:false, riktig GPU):**
- Byn-nivå: **23 fps** över 4 s. Spelets mål är 60. Det är "spelet hackar".
- `villageWindows: 3098`, `villageWindowsLit: 2338`, `streetLamps: 187`, `villageWalkers: 254`.
- Camera dist 660 m, focus (250, 130), level=village.

**Bevis:** `reports/order381/07a-village-clean.png` — byn renderar Torget, Storhamn-
kvarteret, Campus och Måltidens hus, Gästhemmet, Grötvikevarvet och Kyrkan, Tyggården,
Trevingen och Vik sjön. Ingen hel kluster saknas. Tätheten är vad som väntas för 500+
byggnader på 660 m distans.

**Rot till 23 fps:** 3 098 fönster-mesher + 254 walkers + 187 lampor + D13a-rummet
(om Måltidens hus är öppet) går via R3F:s `useFrame` per instans. Instancing eller
batch-merge krävs för att komma upp mot 60. **Det är en arkitekturell fråga större
än denna delorder** — flaggas till följdorder.

**Specifika byggnader som saknas:** om spelaren pekar vilken byggnad som saknas kan rot
isoleras (enskild poly som inte renderas vs hel modul som saknas). Nuvarande probe
visar att de kända landmärkena (Torget, Campus/Måltidens hus, Storhamnkvarteret,
Gästhemmet, Grötvikevarvet) alla renderar.

---

## §381E — Återkopplings-tabell för tre provspel

### 1. Provspel 2026-11-04 (`PROVSPEL_2026-11-04.md`, 31 punkter)

| # | Punkt (kort) | Status | Bevis / anmärkning |
|---|---|---|---|
| A1 | Längsta alternativet nästan alltid rätt (>30 % tröskel) | **Gjord** (ORDER 343) | `src/strategic/knowledge/__tests__/order343Langd.test.ts` |
| A2 | Bronsprov återanvänder övningsfrågor ordagrant | **Gjord** (ORDER 350A, osedda först) | `questionTemplates.ts orderPoolUnseenFirst` |
| A3 | Metodköket pröver techne, men frågor är episteme | **Gjord delvis** (D13b förlopp/ordning) | `src/content/forlopp/forlopp.sv.json` — Metodköket har ordning-format nu |
| B4 | Kvällslogg dag 1 är restaurangens | **Gjord** (ORDER 319b truckLife) | `src/sim/truckLife.ts` |
| B5 | Recension "en fin kväll i vinbaren" för foodtruck | **Gjord** (ORDER 360S/360T) | `src/sim/morningReview.ts` |
| B6 | Satsningar är restaurangens | **Gjord** (ORDER 275+) | `src/strategic/simulation/activities.ts` filter per klass |
| B7 | Rummet erbjuder Värd/Servitör för vagnen | **Gjord** (ORDER 360L+) | TeamPanel + packagesFor(class) |
| B8 | "Balanserad rustning" ordval | **Ej hittat i aktuell kod** | grep ger inget — borttaget |
| C9 | Satsningar visar inget pris | **Gjord** (ORDER 275) | `src/strategic/business/MorningActivityPanel.tsx` visar pris |
| C10 | Torgets veckoavgift visas aldrig | **Vänter** — Design av texten | — |
| C11 | Ryktet föll utan förklaring dag 1 | **Gjord** (ORDER 320 föregående kvälls raketer) | `src/sim/morningReview.ts` |
| C12 | Krediterna syns bara som ett tal | **Gjord** (ORDER 350F2 portfolio) | portfolio.ts per-axel evidensrader |
| C13 | "Till inköpen"-knapp leder inget vart | **Gjord** (ORDER 280 MorningBuyScreen) | `src/strategic/business/MorningBuyScreen.tsx` |
| D14 | Ingen portfölj för spelaren | **Gjord** (ORDER 350F2) | `src/strategic/ui/portfolio/PortfolioScreen.tsx` |
| D15 | Mognadsnivåerna Novis → Expert saknas | **Gjord** (ORDER 350F2) | `portfolio.ts maturityLevel` |
| D16 | Kunskap/verksamhet hänger inte ihop (foodtruck får korv oavsett medalj) | **Gjord delvis** (ORDER 360L lyckohjulet, 360E) | `src/sim/balance.ts TRUCK_CUISINES`, bara 'svensk-grill' spelbar i v1 |
| D17 | Måltidsbiblioteket är en statisk sida | **Gjord** (ORDER 264+350A+380F) | 10+ bronsfrågor, Kunskapsgrunden-modal, härkomstrad |
| E18 | Regel 3 använder obekant begrepp | **Vänter** — Design-formulering | — |
| E19 | Motsägelse om lånet | **Gjord** (ORDER 360L §2) | `sim/ladder.ts foodtruckLoanSek` |
| E20 | Övning + prov samma besök = blockad | **Gjord** (ORDER 350D §5) | `canVisit` ett prov per nivå/dag |
| E21 | Fråga passar inte scenen | **Vänter** — Design/innehållsgenerering | — |
| E22 | Bokslut säger två saker | **Vänter** — ekonomi-texter | — |
| E23 | E-P-T vs E-T-P-ordning | **Gjord** (ORDER 350M fynd 23) | `nexusStrings.ts knowledgeBase.forms` sorterad E-T-P |
| F24 | DEV-panel täcker datum/kassa | **Gjord** (ORDER 380C) | `urlParams.ts dev`-flag, kräver `#dev=1`. Före/efter saknas — ingen DEV-ruta syns i `01-start.png` på order-381. |
| F25 | Kamerans knapprad överlappar bottenknappar | **Gjord** (ORDER 380C) | `service.css body:has([data-testid=day-action-bar]) .nx-hud-tools { display: none }` |
| F26 | Kunskapsgrunden dök upp igen efter stängning | **Gjord** (ORDER 380F) | Escape stänger, modal state correctly cleared |
| F27 | "Hyrpersonal erbjuds" över rubriken | **Gjord** (ORDER 275+) | PanelColumn-layout |
| F28 | Talarens porträtt saknas i Stensöta | **Vänter** — provspelare bekräftar med skärmbild från Chrome |
| F29 | Inga gäster vid luckan trots kö | **Vänter** — provspelare bekräftar | — |
| F30 | Bokslutet gick vidare av sig självt i 4× fart | **Gjord** (ORDER 303+ speedToggle) | `SpeedToggle.tsx` |
| G31 | package-lock.json osynk | **Vänter** — reinstalleras i följdorder | — |

### 2. Provspel 2026-12-07 (`ORDER_360_PROVSPEL_V1.md`, A–I)

| Delorder | Status | Bevis |
|---|---|---|
| 360A — Spelet låser sig vid foodtruck-start | **Gjord** | `scripts/order360a-repro.mjs` + `src/sim/__tests__/order360aFlow.test.ts` (regressionstest) |
| 360B — Startsida och inramning | **Gjord** (ORDER 323+) | `src/strategic/ui/screens/StartScreen.tsx`, `reports/order381/01-start.png` |
| 360C — Orientering och morgonen | **Gjord** (ORDER 360C/380C/380D) | `reports/order381/06-morning.png` (DayActionBar ren, dag-1-regler aktiva) |
| 360D — Måltidens hus (dra-släpp, blandning, Öva/Prov) | **Gjord** (ORDER 350G2, 360D §3, 360M §3) | `src/strategic/ui/service/OrdningCard.tsx`, `questionCard.tsx useOptionPerm`, MaltidensHusDialog practice-start |
| 360E — Medalj till foodtruck + lyckohjulet | **Gjord** (ORDER 360E+360L) | `src/sim/balance.ts TRUCK_CUISINES`, `sim/ladder.ts foodtruckLoanSek` |
| 360F — Inköp, lager, pris, kväll vid vagn (F1–F3) | **Gjord** (ORDER 360F+360R+360J) | truckInventory.ts, TruckStockHud, pricing.ts |
| 360G — Recensioner och historik | **Gjord** (ORDER 360S, 360O HistoryScreen) | ReviewsInbox, HistoryScreen |
| 360H — Grafik, staket på vägar | **Gjord** (ORDER 360P staket-vs-väg-guard) | 38 fynd rättade, `order360pStaketVag.test.ts` |
| 360I — Byn som minns | **Gjord** (ORDER 360Q+360T) | `villageMemory.ts`, `villageMemoryLive.ts` |

### 3. Provspel 2026-12-09 (`ORDER_370_INKOPPLING_D13.md`, A–C)

| Delorder | Status | Bevis |
|---|---|---|
| 370 beslut 1 — Stanna i Kunskapsstegen behåller belöning | **Gjord** (ORDER 370B.2) | `reducer.ts KUNSKAPSSTEGEN_STAY rewardKunskapsstegen(state, finalStep)` |
| 370 beslut 2 — Stegen slutar på guld v1 | **Gjord** (redan var brons×3, silver×3, guld×3) | `STEP_LEVELS` i kunskapsstegen.ts |
| 370 beslut 3 — Dagens vin "lika långt" | **Gjord** (ORDER 370B.3) | `nexusStrings.ts same: 'lika långt'` |
| 370A — Rummen i Måltidens hus (D13a) | **Gjord** (ORDER 370A) | `MaltidensHusRoom.tsx`, d13Rum.ts |
| 370B — Spelen (D13b ordna, Dagens vin, Kunskapsstegen, menyval, portfolio) | **Gjord** (ORDER 370B.1–5 + 377.3) | Se commits 370B-serie |
| 370C.1 — Bildval som frågeformat | **Gjord** (ORDER 377.1) | `bildvalRegistry.ts`, `BildvalCard.tsx` + 4 utkast-frågor |
| 370C.2 — Inspektionen i Metodköket | **Gjord** (ORDER 377.2) | `InspektionScreen.tsx`, `inspektion/engine.ts`, 16 fel + 3 lockbeten. **FIXAD i 381D att den renderar fullskärm.** |
| 370C.3 — Evidensrad för förlopp | **Gjord** (ORDER 370C §3 i portfolio.ts) | `portfolio.ts` förlopp-rad per paviljong |
| 370C.4 — Rad per menyrad i kvällens resultat | **Gjord** (ORDER 370B.4) | `menuRows.ts menuRowBreakdown` + EveningAccountPanel |

---

## Det som flaggats till följdorder

1. **FPS i byn (23 fps vid dist 660)** — instancing/merger av fönster+lampor. Egen order.
2. **Specifika byggnader som "saknas"** — provspelare pekar vilken.
3. **Design-väntande texter** (C10, E18, E21, E22): torgets avgift, dubblet-greppet-förklaringen, scenar-koherens, bokslutsmotsägelse.
4. **Att verifiera i riktig Chrome** (F28, F29): Stensöta-portrait och gäster vid foodtruckens lucka.
5. **G31 package-lock** — `npm install` sync.

---

**Slut på rapport.** Inga ändringar mergade till `main`. Nästa steg: din granskning.
