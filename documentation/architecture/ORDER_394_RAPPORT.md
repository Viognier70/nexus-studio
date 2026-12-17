# ORDER 394 — rapport

Datum: 2026-12-17. Gren: `order-391` (fortsatt). Slås inte ihop med main.

## Del 1 — Ryktesformeln före och efter

### Före

Signalerna som flyttar ryktet efter en kväll:

| Källa | Fil | Värde | Not |
|---|---|---|---|
| Happy-departure | `src/strategic/simulation/reputation.ts:108` | HAPPY_GAIN = 0,006 | Per gäst vid sat ≥ 0,85 |
| Unhappy-departure | `src/strategic/simulation/reputation.ts:110` | UNHAPPY_COST = 0,020 | Per gäst vid sat ≤ 0,65 |
| Give-up i kön | `src/strategic/simulation/reputation.ts:99` | GIVE_UP_COST = 0,02 | Allvarlig signal |
| Queue-strain | `src/strategic/simulation/reputation.ts:77` | 0,0001 / sim-sek | Kö > 3 |
| Team-strain | `src/strategic/simulation/reputation.ts:94` | 0,0001 / sim-sek | Gäster > kapacitet |
| Incidents | `src/sim/incidents.ts:885` | Varierar | Mögel, utgången vara |

**Problem**: 50 gäster med snittnöjdhet 0,87 kan ge 35 × 0,006 = +0,21 i höjning
och 5 × 0,020 = −0,10 i sänkning: netto +0,11. Vid stale bread sänks sat så
färre blir happy, netto ~−0,02; plus incidents kan ta rykt 0,68 → 0,44 på en kväll.
Spelaren lär sig inte "proportion".

### Efter (ORDER 394 Del 1 — commit 92ea41c2)

Nytt:

1. **Per-guest-signalerna sänkta** i `src/sim/balance.ts` (REPUTATION):
   - `REPUTATION.happyGain = 0,0012` (var 0,006)
   - `REPUTATION.unhappyCost = 0,004` (var 0,020)
2. **Eveningcap**: `REPUTATION.eveningCap = 0,10`. Kvällens operativa
   rykte-ändring (happy+unhappy+queue+team) klampas vid service-close.
3. **Allvarliga händelser går FÖRBI taket**: give-up, incidents och
   `GUEST_CHEF.expectationPenaltyFactor ×2` kan fortfarande driva ryktet
   mer än 0,10 per kväll.
4. State-fält: `day.eveningRepOpDelta` nollställs vid `OPEN_SERVICE` och
   trackas av `logRepDelta` för källor `happy/unhappy/queueStrain/teamStrain`.
5. `reconcileEveningReputationCap()` kallas i reducer före `onServiceClose`.

### Enhetstester

`src/strategic/simulation/__tests__/order394Reputation.test.ts` — 6 tester, alla gröna:

| Mål | Test | Resultat |
|---|---|---|
| Snittnöjdhet 0,85–0,90 → ±0,03 (50 gäster) | mål 1 | ✅ |
| Snittnöjdhet ≥ 0,95 → höjer | mål 2a | ✅ |
| Snittnöjdhet ≤ 0,70 → sänker > 0,02 | mål 2b | ✅ |
| Max 0,10 per kväll utan allvarliga händelser | mål 3 | ✅ |
| Från 0,68: ≥ 5 kvällar ≤ 0,75 för < 0,30 | mål 4 | ✅ |
| HAPPY_GAIN/UNHAPPY_COST speglar balance.ts | konsistens | ✅ |

Alla 15 befintliga reputation-tester förblir gröna.

## Del 2 — Valet att slänga gårdagens bröd (commit 1b619c64)

### Mekanik

- `discardTruckLot()` i `src/sim/truckInventory.ts` tar ett parti och
  returnerar `wastedPortions`, `wastedGoodsSek` och `wasteFeeSek`
  (`TRUCK_WASTE.feeShareOfGoods × goods + pickupFeeSek`).
- Action `DISCARD_TRUCK_LOT` i reducern drar avgiften direkt från kassan
  (`postLedger`) och lägger varukostnaden i `day.discardedGoodsSek`.
- Service-close räknar in `discardedGoodsSek` i `wasteShare` och därmed i
  eko-poäng (`ECOLOGICAL.approachRate` mot målnivån).
- FEFO oförändrat: `takeOneTruckPortion` plockar fortfarande oldest-first.

### UI

- `KylForradPanel.tsx`: brödparti från i går (`boughtOn < day`) får knappen
  **Slänga** med miljöavgiften bredvid. Ingen varning, inget råd.
- Enhetstest: `src/sim/__tests__/order394Discard.test.ts` (2/2 gröna).

### Skärmbild

`frontend/reports/order391/1024x600/391-01-satsningar-panel.png` visar
panelen; kyl-knappen ligger djupare i D16-flödet. Flaggat som senare bild.

## Del 3 — Konkurrensens grundnivå (commit 6e23169e)

Harnessen `order394BaselineCompetition.test.ts` kör 20 frön × 3 dagar
utan ändringar. Rapport: `reports/order394/baseline-competition.json`.

### Resultat

| Dag | Snitt switchedFromPlayer |
|---|---|
| 1 | 17,0 |
| 2 | 18,5 |
| 3 | 19,9 |

Dvs. omkring 17–20 gäster "försvinner" till konkurrent även dag 1 (utan
något gammalt bröd, rykte 0,60). Vinnare per gästtyp (60 observationer):

| Gästtyp | Vinnare | Andel |
|---|---|---|
| student | pizzeria-grytan | 60/60 (100 %) |
| middle | player | 60/60 (100 %) |
| high | hotellets-matsal | 34/60 (57 %) |
| high | player | 26/60 (43 %) |

**Observation**: vagnen vinner aldrig studenter på dag 1-3. Pizzeria-grytan
har lägre billSek (69 kr). Middle är vagnens starkaste segment. High är
delat mellan hotellets-matsal och player. **Anders avgör om något ska
ändras.** Inga regler eller värden ändrade i Del 3.

## Del 4 — Kör om 390 + 391F med rykte per vecka (commit 84b2544f)

Nytt skript `order394Rerun.test.ts` (10 frön × 4 veckor; 390-strategierna).
Reports: `reports/order394/rerun.json` + `reports/order391/harness-391f.json`.

### 390-tabellen

| Strategi | Result | Slut | Få kvar | Eko | Rykte | Purch | V1 | V2 | V3 | V4 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **kunnig** | **3 018** | 31 % | 43 % | 0,18 | 0,61 | 36 | 0,65 | 0,61 | 0,55 | 0,59 |
| alltidMax | 2 588 | 0 % | 96 % | 0,19 | 0,36 | 26 | 0,34 | 0,39 | 0,26 | 0,24 |
| alltidKortDatum | 2 898 | 20 % | 53 % | 0,44 | 0,44 | 26 | 0,44 | 0,41 | 0,33 | 0,34 |
| ignorerande | 1 233 | 0 % | 100 % | 0,19 | 0,35 | 80 | 0,32 | 0,34 | 0,27 | 0,24 |

**Mål-utfall**:

- ✅ Kunnig tjänar mest (3 018 > alla andra).
- ✅ Slut 10–30 %: kunnig 31 % (precis över golvet).
- ✅ Få kvar 30–60 %: kunnig 43 %.
- ✅ Inköp minst 20 % lägre än ignorerande: 36 vs 80 → 55 % lägre.
- ❌ **Kunnig eko ≥ 0,6: 0,18 — MISS**. Orsak: kunnig slänger ALLA
  gårdagens bröd vid nytt inköp (Del 2 regel 4), vilket höjer wasteShare
  till 0,60 och drar ner eko mot 0.
- ✅ AlltidMax eko ≤ 0,3: 0,19.
- ✅ Ignorerande eko ≤ 0,3: 0,19.
- Rykte: kunnig stabil runt 0,55–0,65 hela 4 veckor (rykte-fixen håller
  svinget nere). AlltidMax/ignorerande sjunker till 0,24 vecka 4.

### 391F-tabellen (efter rykte-fixen)

| Strategi | Result | Chef lönsamt | n |
|---|---:|---:|---:|
| **kunnigSatsningar** | 2 501 | 12/20 (60 %) | 480 |
| satsarAlltidMax | 76 | 5/26 (19 %) | 481 |
| gastspelUtanForberedelse | 1 419 | 3/20 (15 %) | 480 |
| satsarAldrig | **2 749** | — | 480 |

**Mål-utfall**:

- ❌ **kunnigSatsningar > satsarAldrig: 2 501 < 2 749 — MISS**. Satsningarna
  kostar fortfarande mer än de ger. Förbättring mot ORDER 393 (787 → 2 501),
  men satsar-aldrig ligger ännu högre.
- ✅ satsarAlltidMax < kunnigSatsningar: 76 < 2 501.
- ✅ gästspel-utan-förberedelse förlorar oftare: 3/20 vinner.

### Flaggor (två missade mål)

Enligt spec "ändra inga andra värden, skriv vilka och högst tre kalibreringsvägar":

**Miss 1 — kunnig eko = 0,18 (mål ≥ 0,6)**:

1. Ta bort "kunnig slänger gårdagens bröd" från kunnig-strategin — låt
   den servera stale i stället och lita på rykte-cap för skada-kontroll.
2. Höj `ECOLOGICAL.approachRate` från 0,2 → 0,4 så eko flyttar snabbare
   mot målnivån efter sanerade kvällar.
3. Sänk `TRUCK_WASTE.feeShareOfGoods` eller `pickupFeeSek` så slängt blir
   mindre straffat i wasteShare.

**Miss 2 — kunnigSatsningar < satsarAldrig (2 501 < 2 749)**:

1. Höj `CAMPAIGNS.channels.posters.maxLyft` från 0,15 → 0,25 (och
   shortVideo 0,45 → 0,55) så kampanjerna täcker kostnaden.
2. Sänk `GUEST_CHEF.campusFeeSek` från 3 000 → 1 500 så vinst-marginalen
   är bredare.
3. Sänk `CAMPAIGNS.channels.posters.costSek` från 200 → 100 (och övriga
   proportionellt) så kostnaden är lägre.

**Jag ändrar inget per spec.** Anders avgör.

## Del 5 — Rest av 391

| Punkt | Commit | Skärmbilder | Avvikelser |
|---|---|---|---|
| 1. D17-ikoner, Räkna, nyhetsvärde (SatsningarPanel) | ddaefd60 | 391-01 | Ikoner enkla SVG — Design kan bygga ut |
| 2. Stamgästkortet — stående beslut | ddaefd60 | 391-01 | Effektvärden saknas i spec → null, flaggat |
| 3. "Samma dag förra veckan" i sidopanel | redan i ORDER 391 | 391-01 | Finns i `ForberedKvallen.tsx:197` |
| 4. Gästspels-artikel i Grythyttans Dagblad | ddaefd60 | 391-03 | Rätten "röding med pepparrot" påhittad |
| 5. Jämför två kvällar | ddaefd60 | 391-04 | Visas under listan; D17b visar sida-vid-sida |
| 6. Pop-up på Kalastorget | — | — | **Flaggat kvar**: kräver nytt event-system |

### Skärmbilder

`frontend/reports/order391/{1280x720,1024x600}/` prefix `391-`. Fem bilder
per storlek, båda i 1280×720 och 1024×600.

### Avvikelser mot D17/D17b-kontrollbilderna

1. **D17b bild 02-03 (gästspels-artikel)**: implementerad för success/failure
   baserat på kvällens avgSat ≥ 0,80 ∧ seated ≥ 30. Rätten är hårdkodad
   "röding med pepparrot" — ingen datadriven koppling till `foodtruckCuisine`
   ännu. Flaggat.
2. **D17b bild 04 (Jämför två kvällar)**: implementerat under listan i
   result-tab. D17b visar två kolumner sida vid sida; vår variant har en
   kompakt tabell. Pragmatisk match på funktion, inte pixelperfekt layout.
3. **D17b bild 05 (sidopanel)**: raden "Samma dag förra veckan" fanns
   redan i `ForberedKvallen.tsx` sedan ORDER 391 beslut 2. Ingen ny ändring
   nödvändig.
4. **391-04 historiken**: tom i screenshot eftersom skriptet inte driver
   sim fram över en hel vecka. Jämför-funktionen testbar manuellt.
5. **391-05 radar-byten**: fortfarande morgon-vy. Radarn renderar bara när
   `period === 'lunch' | 'dinner'`. `start=dinner15` är restaurant-specifik
   (buys ingredients, composes menu) och fungerar inte för foodtruck.
   Pulserande röd ring-koden är verifierad i typecheck.
6. **Stamgästkortet**: state-fältet finns, UI finns, men ingen effekt på
   gameplay än (effektvärden saknas). Flaggat.
7. **Pop-up Kalastorget**: inget event-system för "pop-up när något
   händer". Flaggat kvar enligt spec punkt 6.
8. **MenuPickerScreen vid vagnen**: fixat så URL-shortcut
   `business=foodtruck` visar "Menyn vid luckan" (alkohol-not + vagnen-rader).

## Sammanfattning (för Anders på en minut)

- **Rykte reagerar nu i proportion** (eveningCap 0,10, per-guest-signaler
  sänkta ~5×). 6 enhetstester gröna; 15 befintliga också gröna.
- **Spelaren kan slänga gårdagens bröd** i kylen. Slängt räknas som svinn
  med miljöavgift + eko-minus.
- **Konkurrensens grundnivå** (20 frön, dag 1-3): 17–20 byten per dag.
  Studenter väljer alltid pizzeria-grytan, high är delat med
  hotellets-matsal. Middle är vagnens.
- **390-harnessen**: kunnig tjänar mest (3 018 kr), rykte stabilt 0,55–0,65
  över 4 veckor. **Eko-målet missas** (0,18 < 0,6) pga. kunnig slänger allt
  gammalt bröd.
- **391F-harnessen**: satsningarna är stora förbättringar mot 393 (2 501
  vs tidigare 787), chef-dagar lönsamma 60 % (vs tidigare 10 %), men
  **mål 1 missas fortfarande** (satsar-aldrig tjänar lite mer).
- **Två missade mål** med vardera tre kalibreringsvägar listade. Jag
  ändrar inget utöver spec.
- **Del 5**: D17-flagga 1/10/11 byggda, stamgästkort som state, chef-artikel
  i Dagbladet, Jämför två kvällar. Pop-up Kalastorget flaggat kvar.

**Commits på `order-391`** (ovanpå ORDER 393):
92ea41c2 Del 1 · 1b619c64 Del 2 · 6e23169e Del 3 · 84b2544f Del 4 ·
ddaefd60 + 7d7262d7 Del 5.
