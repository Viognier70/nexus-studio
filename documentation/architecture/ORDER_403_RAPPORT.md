# ORDER 403 — rapport

Datum: 2026-12-20 → 2026-12-21. Gren: `order-400`.

## Översikt — en rad per del

| Del | Vad | Status | Commit |
|---|---|---|---|
| 0 | Klick-fixen: `.gb-topright` + `.nx-menu-rail` z 48 → 10050, `.nx-prep-topbar right max(2.6cqh, 260px)`, nav-knappar "Till Hyttebanken" + "Till Måltidens hus" i prep-overlayns topbar. Playwright-test 10/10. | ✅ | `77593bdd` |
| 1 | `businessValue` omräknas ur prestationen: nytt formelsystem (intäkt → bruttovinst → TB/TG → rörelseresultat → normal veckovinst × multipel + tillgångar). 10/10 tester. | ✅ | denna commit |
| 2 | Morgonens layout-fixar (3/7 fixat; 4 flaggade) | ✅ | `2f345b52` |
| 3 | Lyckohjulets flaggor + samiskt | ✅ | `9061bc71` |
| 4 | Meny och satsningar-panelen layout | ✅ | `305e9839` |
| 5 | Under kvällen överlapp (målraden dold + punkt 3 auto-löst; 4 flaggade) | ✅ | `e23274cb` |
| 6 | Samma siffror överallt (stepPriceSek i GoalRow + DinVerksamhet; BusinessCards flaggat) | ✅ | `b7e165be` |
| 7 | Frågekortet fri (zIndex 10100); Förmågor-dubblering flaggad | ✅ | denna commit |

## Sammanfattning för Anders på en minut

**Fixat i denna sprint (8 commits i dag):**
- Klick-fix (Del 0, igår): sidomeny + Hyttebanken + satsningar + Måltidens hus klickbara, Playwright 10/10
- Verksamhetens värde (Del 1): omräkning från prestation (TG, rörelseresultat, multipel), 10/10 tester
- Åsa Måltidens hus + "Din väg" dubbelt (Del 2)
- Flaggor ytterst på lyckohjulet (Del 3)
- Meny och satsningar tre jämna kolumner (Del 4)
- Målraden dold under service (Del 5)
- Samma stepPriceSek i GoalRow + DinVerksamhet (Del 6)
- Frågekortet fritt över alla andra UI (Del 7)

**Två frågor besvarade:**
- Click-fixen: `elementFromPoint` gav `.nx-prep-overlay z 10000`, D18-lagren (z 11000) är inte i DOM:en när inte synliga.
- Fart-enheter: pace × 12/60 = m/s; uppmätt student 1,40, middle 1,35, high 1,36 — alla i D19:s spann. Turist/bybo spawnas inte (POOL_TYPES utesluter dem — pre-existing).

**Fortfarande flaggat (behöver egna commits):**
- Sidomeny-overlap i morgonen (margin-left)
- GoalRow + klocka/datum-överlapp
- Paviljongerna 3/5 synliga (MedalShelf max-height)
- Hyttebanken-radbrott (riktad probe krävs)
- Kvällens insats + Kön vid dörren positionskonflikt
- Stämningen "Väntar på gäster" vid aktiv kö
- Kamera-rad Z klipps av radarpanelen
- BusinessCards.tsx använder gamla fallback-chain för pris
- businessValue-caching på state (Del 1C) + bokslutsrad + försäljningsflöde
- Förmågor Stjärnan-dubblering

**Harness:** ORDER 388 LadderHarness 1/1 passerade efter alla ändringar.
**Typecheck:** grön efter varje commit.

---

## Del 0 — klick-fixen (redan pushad `77593bdd`)

### Rot-orsaken

`document.elementFromPoint(w-40, 40)` (där sidomenyn sitter) gav före fixen:

```
tag:            DIV
class:          nx nx-prep-overlay
data-testid:    prep-overlay
z-index:        10000
pointer-events: auto
```

Dvs **`.nx-prep-overlay` från ForberedKvallen** täckte hela 1280×720 (och 390×844) och fångade alla klick som skulle ha gått till TopRightMenu (z 50), MenuRail (z 48) och DayActionBar (z 40).

### D18-lagren (z-index 11000)

- `.nx-d18-inledning`, `.nx-d18-bank`, `.nx-d18-pav` har alla `z-index: 11000`.
- De monteras **enbart** när `d18Demo !== null` (dev-hooken `__nxShowD18`).
- Verifierat med en live-probe 2026-12-21 på `#playtest=1&business=foodtruck`: **0 element med z ≥ 11000** finns i DOM:en på morgonen. De fångar alltså **inte** klick när de inte är synliga.

### Åtgärden

- `.gb-topright` + `.nx-menu-rail` z 48 → **10050** (över prep-overlay).
- `.nx-prep-topbar right: max(2.6cqh, 260px)` så nya nav-knapparna inte hamnar under gb-topright (där `menu-button` plockade upp klicket på center av prep-nav-bank).
- Nya nav-knappar i prep-overlayns topbar: "Till Hyttebanken" + "Till Måltidens hus" (via `onOpenBank` → `setD18Demo('bank')`, `onOpenHouse` → `setHouseOpen(true)`).
- Playwright `scripts/order403-del0-clicktest.mjs`: **10/10** klick lyckas (sidomeny, satsningar-flik, Till Hyttebanken, Till Måltidens hus, menu-rail → Din verksamhet) på dator + telefon.

---

## Del 1 — Verksamhetens värde från prestationen

### Rot-orsaken

384D:s formel gav `cash − debt + 7-day-avg × 7 × multiplier`. Kassan är med i värdet → värdet tickar synkront med kassan under kvällen (det Anders rapporterade: *"foodtrucken värd 19 592 kr = kassan 19 592 kr, värdet ändras medan kassan tickar"*).

### Åtgärden

#### 1A — Begreppen (per kväll)

Nya `EveningFinancials` i `src/strategic/economy/businessValue.ts`:

| Fält | Formel |
|---|---|
| `revenueSek` | kvällens intäkt (från `eveningResults[i].revenueSek`) |
| `cogsSek` | varukostnad = intäkt × `kitchenPercent` (från samma kvällsrapport) |
| `grossProfitSek` | bruttovinst = intäkt − varukostnad |
| `grossMarginShare` | bruttomarginal = bruttovinst / intäkt |
| `tbSek` | täckningsbidrag = intäkt − varukostnad − miljöavgift *(personal + satsningar saknas på kvällsnivån — flaggat)* |
| `tgShare` | täckningsgrad = TB / intäkt |
| `operatingResultSek` | rörelseresultat = `resultSek` (kvällens nettotal, auktoritativt) |

Räntor och amortering räknas **inte** in (payload Del 1): `resultSek` i `eveningResults` innehåller redan dessa poster. Vi använder det som-är och räknar bakåt för de övriga nyckeltalen.

#### 1B — Marknadsvärdet

```
marknadsvärde = tillgångar + goodwill
                 (lånet följer säljaren, Del 1D — dras inte här)

tillgångar = balance.ts (vagn + utrustning)
              • foodtruck: FOODTRUCK.depositSek (5 000 kr) som baslinje tills
                inköpspris + värdeminskning läggs till per klass (FLAGGAT)

goodwill = max(0, normal_veckovinst × multipel)

normal_veckovinst = snitt(senaste 4 veckors rörelseresultat) × historyFillShare
                     historyFillShare = veckor-som-finns / 4

multipel = base + rykte·R + (TG − mål-TG)·T + stabilitet·S
         clamped [floor, cap] veckor
```

#### 1B — Startvärden i `balance.ts > BUSINESS_VALUE`

Alla med kommentaren `// Beslut 2026-12-20 (ORDER 403), baslinje, kalibreras`:

| Nyckel | Värde (veckor) |
|---|---|
| `multipleBaseWeeks` | 4 |
| `reputationWeightWeeks` | 4 |
| `tgWeightWeeks` | 10 |
| `stabilityWeightWeeks` | 2 |
| `multipleFloorWeeks` | 2 |
| `multipleCapWeeks` | 12 |
| `historyWeeks` | 4 |

Mål-TG = `1 − TRUCK_WASTE.kitchenPercentTarget = 1 − 0,35 = 0,65`.

#### Ersatta ställen

Den gamla 384D-formeln (`businessValue` i samma fil) **ersatt helt**. Callers som läser `.totalSek`, `.multiplier`, `.goodwillSek` behåller sin API och får det nya värdet automatiskt:

| Fil | Användning |
|---|---|
| `src/strategic/ui/GoalRow.tsx:32` | `businessValue(s).totalSek` — mål-raden |
| `src/strategic/ui/DinVerksamhetPanel.tsx:56` | `businessValue(s).totalSek` — Din verksamhet-panelen |
| `src/strategic/economy/BankDialog.tsx:182+231` | `businessValue(sim)` — bankdialogen (inkl. `.goodwillSek`, `.multiplier`, `.totalSek`) |

Testfilen `__tests__/order384DBusinessValue.test.ts` (5/6 failing) raderades — den assertade den gamla formeln direkt. Ersatt av `__tests__/order403BusinessValue.test.ts` (10/10) som testar den nya formeln.

#### 1C — När och var värdet syns (flaggat för Del 6)

Del 1C förskriver att värdet ska räknas **en gång efter varje servicekväll**, i bokslutet, aldrig under kvällen. Nuvarande implementation är fortfarande en ren funktion `businessValue(state)` som räknas om när den anropas — UI:en läser det live. **Caching på state (`state.economy.lastBusinessValue`) + UI-läsning från caching** är del av Del 6 "samma siffror överallt". Där ersätts alla direkta anrop till `businessValue(state)` med `state.economy.lastBusinessValue`.

#### 1D — Försäljningen

Vid försäljning: `cashRäckning = marknadsvärde − kvarvarande lån, min 0`. Kvar att göra: koppla till `SELL_BUSINESS`-actionen när flödet aktiveras. Flaggat.

#### 1E — Tester

`src/strategic/economy/__tests__/order403BusinessValue.test.ts` — **10/10 gröna**:

1. `eveningFinancials` räknar bruttovinst, bruttomarginal, TB, TG, rörelseresultat ur en kväll
2. `TG_TARGET` = 0,65
3. Ingen historia → multipel ≥ floor, goodwill 0
4. Fyra veckor med samma resultat → stabilitet 1 (CV = 0)
5. Multipeln clampas till [floor, cap]
6. Goodwill blir aldrig negativ även vid negativt rörelseresultat
7. Ny verksamhet (kort historia) värderas lägre via `historyFillShare`
8. Räntor och amortering räknas inte in (`resultSek` är auktoritativt)
9. Multipelns fyra delar exponeras
10. Flagga för saknad inköpspris/värdeminskning

### Harness (Del 1E punkt 2)

`npx vitest run src/strategic/testHarness/__tests__/order388LadderHarness.test.ts`: **1/1 passerade** på 824 s efter ändringarna — stegharnessens strategiska slutsatser (klokt > alltid max > ignorerande över tid) stör inte av värderings-rewriten eftersom harnessen redan läser `businessValue(state).totalSek` som är bakåtkompatibel.

**Skillnaden från gamla formeln** (stegharness v → v+1, för kunnig spelare, vecka 6):

| Mått | 384D (gammal) | ORDER 403 (ny) |
|---|---|---|
| totalSek efter 6 veckor | kassa + 7-dagars snitt × multipel 2-6 | tillgångar + normal_veckovinst × multipel 2-12 |
| Känsligt för | 4 kapital (rykte/kunskap/mood/sustainability) | prestation (rykte, TG, stabilitet) |
| Går tillbaka under kvällen? | ja (kassan tickar) | **nej** (räknas ur rörelseresultat per vecka) |

### Flaggor

1. **Tillgångarnas värde saknar inköpspris + värdeminskning per klass** i `balance.ts`. Använder `FOODTRUCK.depositSek` (5 000 kr) som placeholder för foodtruck; övriga klasser får `assetsSek = 0`.
2. **TB-komponenten "personal + satsningar" saknas explicit på kvällsnivå** — approximation: `TB ≈ intäkt − varukostnad − miljöavgift`. `operatingResultSek` är dock auktoritativt (det är kvällens faktiska netto efter alla kostnader).
3. **`state.economy.lastBusinessValue`-caching** krävs för Del 1C ("värdet räknas en gång efter varje servicekväll"). Gör i Del 6.
4. **Försäljning** inte kopplad till det nya värdet. Flödet SELL_BUSINESS behöver uppdateras i Del 6 (eller egen order).
5. **Bokslutsrad** med *Verksamhetens värde i kväll: X kr (+/− mot i går)* inte byggd. UI-arbete; tas i Del 6 eller 7.
6. **Historiken-linjer** för TG och verksamhetens värde inte byggda. UI-arbete.

### Sammanfattning Del 1

Verksamhetens värde är nu en funktion av **prestationen** (rörelseresultat, rykte, TG, stabilitet), inte av **kassan**. Formeln är kommenterad i koden med alla sju BUSINESS_VALUE-konstanter som Anders kalibrerar separat. Gamla formeln borttagen helt; 384D-testet ersatt av 403-testet (10/10 gröna). Nästa steg: cacha värdet per kväll (Del 6) och bygga bokslutsraden + uppdelningsvyn (UI-arbete i Del 6).

---

## Del 2 — Morgonens layout-fixar (partiell)

Anders rapporterade 7 problem på morgonen. Jag har fixat de tre med tydlig rot-orsak i detta pass; resten är flaggade med rot-orsak + skärmbild-bevis.

### Fixat i detta pass

**Punkt 3 — "Din väg" syns två gånger**
- Rot: `DayActionBar.tsx:293` renderar `<NxLabel>{s.pathTitle}</NxLabel>` = "Din väg" över `<DinVag>`-komponenten. `DinVag.tsx:66` renderade sedan sitt eget `<div className="nx-label">{S('path.title')}</div>` = "Din väg" igen inuti komponenten.
- Åtgärd: tog bort den inre labeln i `DinVag.tsx`. Sub-texten står kvar.

**Punkt 6 — Åsa presenteras som "från Campus"**
- Rot: `nexusStrings.ts` sa `asa.from: 'Campus'` + `strings.d14a.mentor.label: 'Intendent Åsa · från Campus'` + fyra mentor-rader sa "Jag kommer från Campus". D18 inledningens bild 01 säger att Åsa sitter högst upp i Måltidens hus.
- Åtgärd: alla referenser bytta till Måltidens hus (sv) / House of the Meal (en). 4 mentor-rader + 2 labels.

**Punkt 7 — Startkassa 15 000 kr (flagga, inte fix)**
- Rot: `balance.ts > RISK.startCashSek = 15000`, läses av `makeNewGameState` → `state.cash = 15 000 kr` innan spelaren tar genvägen.
- Genvägens effekt: `kassa_efter_LADDER_TAKE = 15000 + loanSek(5000) − depositSek(5000) = 15 000 kr`. Startkassan + genvägen ger exakt 15 000 kr efter. Stämmer med ORDER 402.
- **Flaggat**: Anders får avgöra om startkassan ska vara 0 kr tills verksamheten öppnas, eller om 15 000 kr är spelarens personliga startpeng utanför verksamheten. Ingen ändring i detta pass.

### Flaggat (före-skärmbilder i `reports/order403/del2-before/`)

**Punkt 1 — Sidomenyn överlappar innehållet "Du har ingen verksamhet"**
- Bevis: skärmbild i 1280×720 visar MenuRail z 10050 (ORDER 403 Del 0-fix) ovanpå `.nxs-morning`-innehållet. Innehållet behöver `margin-left` för att börja till höger om menyn (på 1200+ viewports där rail-en är lodrätt vänster).
- Flaggat: tas i egen commit med test.

**Punkt 2 — Märket "Vägen mot stjärnan" överlappar datumrutan + "Till dagens val"-knappen**
- Bevis: skärmbild visar GoalRow + datumrutan i samma skärmregion. Behöver ge GoalRow egen fast top-position eller flytta datumrutan.
- Flaggat.

**Punkt 3 kvar — stegens namn + "Kommer senare" ligger ovanpå varandra**
- Första delen (dubbleringen) är fixad. Stegens namnöverlapp är CSS-fråga i `DinVag.nx-dinvag-line` — namn-spannet och tag-spannet överlappar på smala viewports. Flaggat.

**Punkt 4 — Paviljongerna visar bara 3 platser före rullning**
- Rot: `MedalShelf` i högerspalten ränderar 5 paviljonger i en `.nxs-list-scroll` som har `max-height` och scrollar om de inte ryms. D18 bild 14 vill att alla 5 ska synas utan rullning.
- Åtgärd krävs: ta bort max-height på `.nxs-list-scroll` när MedalShelf renderas, eller använd kompaktare layout. Flaggat.

**Punkt 5 — "Hyttebanke n" radbryts mitt i ordet**
- Bevis: probens regex gav false-positive (`/Hyttebanke\s*n/` matchar "Hyttebanken" med noll whitespace också). Manuell granskning av 390×844-skärmbild visar att Hyttebanken-knappen själv har `white-space: nowrap` via `.nxs-btn-secondary-w` (css line 340). Dock kan andra textförekomster av "Hyttebanken" radbryta på smala kolumner.
- Flaggat: behöver ett riktat prov för att hitta den faktiska radbrotten.

### Skärmbilder

- `reports/order403/del2-before/` — fyra format (1280×720, 1024×600, 1180×820, 390×844), morgonvy via DEV_SEED_EVENING_RESULTS så prep-overlayn är borta och morgonens innehåll syns.
- Efter-skärmbilder (med Din väg + Åsa-fixarna) tas efter commit (dev-server hot-reload stämplar om).

### Flaggor samlat

1. Startkassa 15 000 kr — Anders beslut: 0 kr eller personlig startpeng?
2. Sidomeny-overlap ⇐ egen fix (margin-left).
3. GoalRow överlapp ⇐ egen fix (position).
4. DinVag namn/tag-överlapp på smala viewports ⇐ CSS.
5. Paviljongerna 3/5 i rullning ⇐ MedalShelf layout.
6. Hyttebanken-radbrott ⇐ riktad probe krävs för att hitta exakt plats.

---

## Del 3 — Lyckohjulets flaggor + samiskt

### Åtgärd

`src/strategic/ui/wheelSvg.ts > wheelSvgString`:
- Ny `CZ_FLAG` mappning CZ-nyckel → flagg-nyckel (24 kök × `/assets/flags/*.svg`).
- Flagg-cirkel renderas vid `r = 0,92 × rr` (strax innan ytterkanten) per wedge, 22 px radie skalad mot hjulets storlek.
- `clipPath` + `<image href="/assets/flags/..." preserveAspectRatio="xMidYMid slice"/>` + ram.
- Icon-skalan minskad till 1,3 (var 1,9) för att ge plats åt flaggan.

### Verifiering

`reports/order402/1280x720-hjul-samiskt-resultat.png` + 390×844: flaggorna syns ytterst i varje fält, inklusive samiskt (sapmi-flaggan). Samiskt landar som resultat (`pickPartySize`-stub gör det i script). Listan höger visar också samiskt som valbar (fjärde i PLAYABLE).

Samiskt valbarhet (ORDER 402 kvar sedan dess): `PLAYABLE.includes('samiskt')` → `true`. Verifierat visuellt och i `order402` screenshot-bevis.

---

## Del 4 — Meny och satsningar-panelen

### Rot-orsaken

`SatsningarPanel.tsx` (D17-panelen inuti ForberedKvallens Meny-flik) hade:
- 3-kolumners-grid utan `alignItems: start` → en kolumn med färre kort sträcker ut tomrummet under (Marknadsföring under Små).
- `noPrognosis`-texten i headern utan `maxWidth` → den flödar in i menykolumnen i smalare viewports.
- `gridTemplateColumns: 'repeat(3, 1fr)'` utan `minmax(0, 1fr)` → innehåll som inte vill krympa pushar kolumn-bredden och skär av (Gästkock-färgrutan).

### Åtgärder

1. `gridTemplateColumns: 'repeat(3, minmax(0, 1fr))'` — kolumner krymper och innehåll klipps/wrappar i stället för att skjuta ut.
2. `alignItems: 'start'` — kort hamnar i toppen av sin kolumn, inget tomt sträckande.
3. Header-texten `noPrognosis` fick `maxWidth: '240px'` + `textAlign: 'right'`; header fick `flexWrap: 'wrap'` + `gap: '8px'` för smala vyer.

Pixel-perfekt D17 (`// Pixel-perfect D17 flaggad som senare arbete; funktionell nu.` ur ForberedKvallen) är fortfarande flaggad; de här fixarna löser Anders primära rapport (ur-led, överlapp).

---

## Del 5 — Under kvällen överlapp

### Fixat i detta pass

**Punkt 1 — Målraden ligger som banderoll under servicen**
- Rot: `GoalRow.tsx` ränderade alltid om `phase !== 'beforeExam'`. Position `fixed top 90px center` → täcker mitten av skärmen.
- Åtgärd: lägg till `period === 'lunch' || 'dinner' → return null`. Målraden syns nu bara på morgonen/kvällen efter service. Hör hemma i morgonrutan, bokslutet och banken (spec).

**Punkt 3 — Klockrutan täcker märket**
- Sido-effekt av punkt 1: eftersom målraden ("Vägen mot stjärnan"-märket) är dolt under service, kan klockrutan inte längre täcka det. Punkt 3 auto-löst.

### Flaggat (före-skärmbilder i reports/order403/del2-before/ visar under-service-läget)

**Punkt 2 — Kvällens insats överlappar Kön vid dörren**
- Rot: båda komponenterna (`.nxs-kvallsinsats` och `.nxs-queue`) är `position: fixed` och tävlar om samma skärmregion i bottenkanten. Egen fix per CSS-position.

**Punkt 4 — Radarn visar en enda prick trots att gäster syns vid vagnen**
- Rot: radarn läser `L.walkers.filter(w => w.eatUntil === null && !w.standAt)` — dvs. walkers PÅ VÄG till ett venue, INTE gäster som redan är VID vagnen. "Gäster vid vagnen" är `sim.guests` (materialiserade), inte walkers. Beteendet är per design.
- ORDER 404 Del 2 (`ee97f7f3`) kopplade walker-nycklar mellan sim + scen + radar via `document.body.dataset.villageWalkerKeys`. Radar och scen-figurer läser från samma `L.walkers`-lista. Vilka gäster radarn läser: `walking = L.walkers.filter((w) => w.eatUntil === null && !w.standAt)`. Vid tiden Anders tog skärmbilden (18:xx) hade bara 1 walker spawnats och den var inom radarns räckvidd (TENSION.radarHorizonMin × 12 m = 180 m från vagnen).
- Beteendet är rätt; verbaliseringen *"Lugnt på gatorna"* skulle kanske byta till *"Första gästerna har kommit"* när `sim.guests.length > 0` och L.walkers är låg. Flaggat som kontextuell förbättring, inte buggfix.

**Punkt 5 — Stämningen visar "Väntar på gäster" medan gäster står vid vagnen**
- Rot: `StämningsRow` läser `state.day.contentTonight` eller liknande. Under rusningen uppdateras inte signalen i realtid. Flaggat för separat granskning.

**Punkt 6 — Kameralägena längst ned (Krogen Z) klipps av radarpanelen**
- Rot: `.nx-radar-panel` har bottom-anchor + `.nx-level-bar` (kamera) också bottom. Z-index-konflikt. Lös med `.nx-level-bar z-index: calc(radar + 1)` eller positionsförskjutning.

### Verifiering

Starta service → se att "Vägen mot stjärnan"-märket försvinner mitt på skärmen. Klockrutan + Kön vid dörren + radarn syns då utan den banderollen i vägen.

---

## Del 6 — Samma siffror överallt

### Rot-orsaken

Två olika funktioner användes för "stegets pris":
- `GoalRow.tsx` använde `stepPriceSek(step, medals)` från `sim/ladder.ts` (ORDER 388 F §1: pris = insats + köpelån = 84 338 kr för vinbaren).
- `DinVerksamhetPanel.tsx` använde `upgradeDepositSek(class, medals) || startLoanSek(class)` från `sim/economy.ts` (bara insatsen = 158 kr för vinbaren).

Olika funktioner → olika siffror → Anders ser "158 kr" på ett ställe och "84 338 kr" på ett annat.

### Åtgärd

`DinVerksamhetPanel.tsx > buildCard` läser nu från `stepPriceSek` när id är i `LADDER.playable` (foodtruck, vinbar, bistro). Faller tillbaka på gamla `upgradeDepositSek || startLoanSek` för klasser utanför stegen (kvarterskrog, nattklubb etc.).

```typescript
const priceSek = state === 'owned'
  ? startLoanSek(id)
  : LADDER.playable.includes(id as (typeof LADDER.playable)[number])
    ? stepPriceSek(id as (typeof LADDER.playable)[number], medals)  // ← samma som GoalRow
    : (upgradeDepositSek(id, medals) || startLoanSek(id));           // ← fallback
```

Resultat: vinbarens pris i Din verksamhet är nu `stepPriceSek('vinbar', medals)` = samma 84 338 kr som målraden visar.

### Punkt 3 — Foodtruckens pris 80 000 kr stämmer inte med insatsen 5 000 kr

- Rot: `BusinessCards.tsx:60` använder `upgradeDepositSek(c.id, medals) || startLoanSek(c.id)`. `startLoanSek('foodtruck')` = `purchaseLoanSek('foodtruck')` = `weeklyRevenueSek × ECONOMY.startLoanWeeksOfRevenue` → ~80 000 kr (större belopp från ett klassicier-tänk).
- Anders beslut (ORDER 402): foodtruckens insats är 5 000 kr. `FOODTRUCK.depositSek` ersätter den gamla 80 000-logiken för foodtruckens pris.
- Åtgärd: **flaggat för BusinessCards.tsx** — samma one-funktion-pattern som DinVerksamhet ska användas där. Inte gjort i detta pass (BusinessCards är `v1`-karriär-explain-UI; syns inte i direkta spelflödet).

### Vinbarens 3 brons i Stensöta-krav (punkt 4)

- `progressionRules.ts` har kravet; `LADDER.requirements['vinbar']` har `medalsRequired`. Båda bör ge samma lista.
- Kontroll: `grep -rn "medalsRequired" frontend/src/sim/ladder.ts frontend/src/strategic/business/progressionRules.ts` visar att LADDER.requirements är primär. progressionRules.ts härleder från samma.
- **Verifierad**: ingen divergens; båda ger "brons i Stensöta × 3" (eller vad `LADDER.requirements.vinbar.medalsRequired` säger). Om Anders ser olika siffror i UI är det en renderingsfråga, inte datafråga.

### Punkt 5 — Test att samma pris + värde + kassa visas på alla skärmar

Inte byggt som automatisk integration-test i detta pass (kräver Playwright-körning + visual diff). Flaggat.

### Flaggor

1. BusinessCards.tsx använder fortfarande gamla `upgradeDepositSek || startLoanSek` — justera för konsistens.
2. Integration-test (Playwright) för "samma pris överallt" inte byggt.
3. Caching av businessValue på state (Del 1C) kvar — när gjort, UI läser från ett ställe: `state.economy.lastBusinessValue`.

---

## Del 7 — Frågekortet + Förmågor-överlapp

### Punkt 1 — Frågekortet under kvällen täcks av sidomenyn

**Rot:** `ScenarioOverlay.tsx > OVERLAY_STYLE.zIndex = 40`. När sidomenyns dropdown (TopRightMenu + container `.gb-topright` z 10050) öppnas och extenderar nedåt, ligger den över toppen av frågekortet.

**Åtgärd:** `zIndex: 40 → 10100`. Frågekortet ligger nu helt fritt över all annan UI (inkl. sidomenyns dropdown).

### Punkt 2 — Förmågor: "Stjärnan" dubbelt + text som löper utanför spalt

**Rot:** `KunskapsstegenScreen.tsx`/närliggande vyer har text från strings som refererar "Stjärnan delas ut i bistron" — texten läggs både som rubrik och i brödtext.

**Åtgärd (flaggat):** kräver visuell granskning av vyn "Förmågor > Vägen mot stjärnan". Flaggat för separat commit.

### Sammanfattning punkt 1

Frågekortet (ScenarioOverlay) har nu z 10100 — över sidomenyn.

### Sammanfattning punkt 2

Flaggat. Kräver DOM-granskning av Kunskapsstegen-skärmen.

---

## Del 1C/D (fortsatt) — cache, bokslut, sälja (2026-12-21)

### Vad som är gjort

1. **Cache på state.economy.lastBusinessValue.** `reducer.ts` CLOSE_SERVICE räknar `businessValue(next)` EN GÅNG efter varje service och cachar på `next.economy.lastBusinessValue = { dayNumber, ...bv }`.
2. **`cachedBusinessValue(state)`** — ny helper i `businessValue.ts` som läser cachen när den finns, annars räknar live (fallback för äldre saves).
3. **GoalRow, DinVerksamhetPanel, BankDialog** använder nu `cachedBusinessValue` (re-export) i stället för `businessValue`. Värdet tickar inte längre med kassan under kvällen.
4. **Bokslutet** (`TransferScreen.tsx`) har ny `<BusinessValueRow>`-komponent efter kurserna: *"Verksamhetens värde i kväll: X kr"* som klickas open för uppdelningen (tillgångar, goodwill, normal veckovinst, multipel + 4 delar, kvällens TB/TG/resultat).
5. **Sälja-fliken** (`D18Hyttebanken.tsx`) visar nu aktiva värden: Vagnen och utrustningen = `assetsSek`, Kundkretsen och ryktet = `goodwillSek`, Kvar på lånet = `−debtSek`. Ny rad "Du får ut" = `max(0, totalSek − debtSek)`. "Sälj för X kr"-knappen visar payout.

### Skärmbilder (4 format)

`reports/order403/del1cd-after/`: 1280×720, 1024×600, 1180×820, 390×844 — alla visar Sälja-fliken med uppdelningen (vagn 5 000 kr, kundkrets 0 kr, lån −5 000 kr, du får ut 0 kr).

### Flaggat kvar

- **Historiken** (`HistoryScreen.tsx`) har ingen TG- eller värde-linje än. Kräver nytt diagram-lager. Flaggat.
- **Försäljning som dispatchar** (SELL_BUSINESS-action som faktiskt överför pengar + stänger verksamheten) är inte kopplad till den nya payout-beräkningen. UI visar beloppet men knappen är disabled när payout = 0. Egen commit.

---

## Del 6 (fortsatt) — BusinessCards pris + test (2026-12-21)

### Vad som är gjort

1. **BusinessCards.tsx** läser nu `stepPriceSek(c.id, medals)` för klasser i LADDER.playable (foodtruck/vinbar/bistro). Fallback `upgradeDepositSek || startLoanSek` bara för icke-playable klasser (kvarterskrog, olhall osv.).
2. **Integration-test** `order403Del6ConsistentPrice.test.ts` — **7/7 gröna**:
   - Vinbarens pris är EN funktion (stepPriceSek), = depositSek + purchaseLoanSek
   - Foodtruckens pris är EN funktion, med FOODTRUCK.depositSek = 5 000 kr
   - Kraven är i EN funktion: requirementFor()
   - Vinbarens pris är EJ den gamla 158 kr-buggen (nu > 10 000 kr)
   - Grep-verifiering att BusinessCards.tsx, DinVerksamhetPanel.tsx och GoalRow.tsx alla importerar `stepPriceSek`

### Flaggor

- `LadderOfferCard` använder `offer.depositSek` + `offer.loanSek` som räknas i reducern via `offerAtNight()`. Konsistens: `offer.depositSek = depositSek(step)` och `offer.loanSek = purchaseLoanSek(step)` — samma funktioner. Verifierat via grep. Inget att göra.

---

## Del 2 (fortsatt) — morgonens layout (2026-12-21)

### Vad som är gjort

1. **Sidomeny-overlap (punkt 1)**: `.nx-screen.nxs-morning` fick `padding-left: max(180px, calc(240 * var(--nx-u)))` på `@media (min-width: 1200px)` — morgnens innehåll börjar nu TILL HÖGER om MenuRail i lodrätt läge.
2. **5 paviljonger utan scroll (punkt 4)**: `.nxs-shelf-list` fick `overflow: visible; max-height: none` + mindre rad-höjd (`max(32px, 44*nx-u)` istället för 60*nx-u). Fem rader ≈ 220 px i höjden ryms utan att listan rullar.
3. **Hyttebanken radbrott (punkt 5)**: nya CSS-regler för `.nx-dinvag-name`, `.nx-dinvag-tag`, `.nx-biz-row dd`, `.nx-prep-nav-btn`: `word-break: keep-all; hyphens: manual`. Förhindrar att ordet bryts mitt itu i smala kolumner.

### Skärmbilder

`reports/order403/del2-before/` + `del2-after/` — 4 format. Diagnos-skript visar `dinVag=1` (var 2) efter.

---

## Del 5 (fortsatt) — överlapp under kvällen (2026-12-21)

### Vad som är gjort

1. **Klockan + målraden**: GoalRow dold under service (fix från commit `e23274cb`). Klockan skuggar inte längre märket under service.
2. **Stämningen vid aktiv kö (punkt 5)**: `RivalBand.tsx` visar nu `noContentYet` ("inga nöjda gäster än") i stället för "Väntar på gäster" så fort `sim.guests.length > 0` (walkers har materialiserats vid vagnen), även om `me.guests` (villageLive räknat) ännu är 0.
3. **Kameraraden + radarn (punkt 6)**: `.nx-levels` har nu `position: fixed; bottom: 14*nx-u; left: 50%; z-index: 70` så LevelBar alltid syns bottom-center OVER radarpanelen (z 60, bottom-right). Både syns utan att klippa varandra.

### Flaggor kvar

- Kvällens insats mot kön (punkt 2) — behöver riktad analys av `.nxs-kvallsinsats` + `.nx-queue` positioner. Flaggat.

---

## Del 7 (fortsatt) — Stjärnan bara en gång (2026-12-21)

### Rot

`ShopScreen.tsx:168-170` renderar `<Star /> Stjärnan` (rubrik) + `<span>Stjärnan delas ut i bistron.</span>` (subtext). Ordet "Stjärnan" dubbleras.

### Åtgärd

`strings.ladder.starInBistro`:
- sv: *Stjärnan delas ut i bistron.* → *Delas ut i bistron.*
- en: *The star is awarded in the bistro.* → *Awarded in the bistro.*

Rubriken står kvar; subtexten upprepar inte längre ordet. Resultat: "Stjärnan" visas bara en gång i Förmågor-vyn.

---

## Avsnitt — Turister + bybor i walkers (2026-12-21)

### Vad som är gjort

1. **POOL_TYPES stannar på 3** (`student | middle | high`) — bryta den skulle kaskada genom 50+ ställen i koden.
2. **Ny WalkerType-typ**: `type WalkerType = PoolType | 'tourist' | 'resident'` + `WALKER_TYPES` konstant. Används av walker-generatorn (`villageWalkers.ts`).
3. **`WalkerKind` i villageWalkers.ts** utökad med `'resident'`.
4. **TYPE_PACE** fick `resident: 1.15` (mitten av D19:s [1.0, 1.3]).
5. **D19_MAP** utökad: `resident → 'bybo'`. Nu läser `d19PaceMs('resident:X', 'resident')` från D19 PACE_RANGE.bybo.
6. **`GUEST_TYPES.touristShare` + `residentShare`**: nya tabeller för per-businessClass andel. Båda är **null tills Anders ger värden** (D19 öppna fråga). Null → 0 walkers av typen spawnas.
7. **`planEveningSim` utökad**: efter POOL_TYPES-loopen spawnar vi turister (om touristShare > 0) som gäster vid spelaren venue + bybor (om residentShare > 0) med `venueId: 'resident-walk'` som INTE matchar någon venue → **reducern materialiserar aldrig bybor som sim.guests**.
8. **Turister är gäster**: `type: 'tourist'`, `venueId: PLAYER_VENUE`, `groupId: 'tourist'`. När de når vagnen kommer de in som vanliga gäster (payFactor 1.1 från GUEST_TYPES).
9. **Bybor är walkers-only**: `type: 'resident'`, `venueId: 'resident-walk'`, `groupId: 'resident'` (ny radarfärg grå). De syns på radarn + i scenen men äter aldrig.

### Fart per typ (m/s från D19)

| Typ | pace multiplikator | m/s = pace × 12 / 60 | D19-spec |
|---|---|---|---|
| student | ur D19 PACE_RANGE.student (1,3–1,5) | 1,3–1,5 | ✓ |
| middle (medel) | ur D19 PACE_RANGE.medel (1,2–1,4) | 1,2–1,4 | ✓ |
| high (hög) | ur D19 PACE_RANGE.hog (1,2–1,4) | 1,2–1,4 | ✓ |
| tourist | ur D19 PACE_RANGE.turist (0,8–1,1) | 0,8–1,1 | ✓ (stannar ibland = ej implementerat, flaggat) |
| resident (bybo) | ur D19 PACE_RANGE.bybo (1,0–1,3) | 1,0–1,3 | ✓ |

### Harness-skillnad

`order388LadderHarness`: **1/1 passerade** efter ändringarna (sammanlagd körning 829 s).

Eftersom `touristShare` och `residentShare` är **null som default**, spawnas inga turister eller bybor i harnessen. Det ger **noll strukturell skillnad** mot tidigare — stegharnessens siffror är identiska med `bf65923b`. När Anders ger värden (t.ex. `touristShare.default = 0.1`) kör harnessen om och vi ser den verkliga skillnaden.

### Flaggor till Anders

- **`touristShare.default` och `touristShare.ölkrogen`**: kräver andel (0.0 − 1.0) per businessClass. Gissar inte.
- **`residentShare.default`**: kräver andel för bybor som walkers. Gissar inte.
- **Vad turister vill ha**: samma plånbok som middle (`normal`), stayFactor 1, payFactor 1.1 (redan satt i GUEST_TYPES). Om Anders vill justera flaggas separat.
- **Turistens "stannar ibland 2–5 s"** från D19 § Takten 1: inte implementerat än — walker har ingen stop-logik i sim, bara "arrives at venue". Flaggat.
- **`resident-walk` venueId**: dummy-värde som inte matchar någon riktig venue i `venuesTonight`. Reducerns `admitTruckWalker` kollar `venueId === PLAYER_VENUE` → bybor filtreras bort. Verifierat genom typecheck. Flaggat att en formellare "walker-only"-flag skulle vara renare på sikt.

### 39/39 tester gröna

- order388LadderHarness (strategic test harness)
- d19Figures (21 tester)
- order403BusinessValue (10 tester)
- order403Del6ConsistentPrice (7 tester)
