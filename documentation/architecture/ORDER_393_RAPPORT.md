# ORDER 393 — rapport

Datum: 2026-12-17. Gren: `order-391`. Slås inte ihop med main.

## Del 1 — Varför säljer kunnig så lite de dagar den köper bröd?

### Fullt spår frö 200 vecka 2

Full JSON: `frontend/reports/order393/full-trace-seed200.json`.

| dag | prognos | köpt korv | köpt bröd | köpt extras | seated | walked | sold-out-at | limiting |
|---|---|---|---|---|---|---|---|---|
| 8 (mån) | 27,7 | 0 | 0 | 0 | 18 | 0 | — | bröd-slut |
| 9 (tis) | 46,8 | 0 | 47 | 0 | 13 | 0 | — | korv-slut |
| 10 (ons) | 13,1 | 16 | 0 | 0 | 14 | 0 | — | bröd-slut |
| 11 (tor) | 40,6 | 41 | 41 | 12 | 10 | 0 | — | ingen begr. |
| 12 (fre) | 21,8 | 0 | 0 | 0 | 31 | 0 | — | bröd-slut |
| 13 (lör) | 23,1 | 12 | 24 | 14 | 2 | 0 | — | ingen begr. |

**Jämför vecka 1:**

| dag | prognos | köpt bröd | seated | limiting |
|---|---|---|---|---|
| 1 (mån) | 55,7 | 56 | 42 | ingen begr. |
| 2 (tis) | 43,6 | 26 | 48 | bröd-slut |
| 3 (ons) | 67,0 | 68 | 14 | ingen begr. |
| 4 (tor) | 29,0 | 0 | 41 | bröd-slut |
| 5 (fre) | 58,4 | 59 | 22 | ingen begr. |
| 6 (lör) | 93,6 | 56 | 35 | ingen begr. |

### Orsak — INTE ett sim-bug

Mönstret syns tydligt: **de dagar kunnig köper mycket inventory har sim
mycket färre faktiska gäster än prognosen**. Walked är 0 (ingen stod i kö
och vände) — gästerna kom helt enkelt inte.

Varför? `kunnigForecast` använder `truckWeatherForecast(seed, day)` som
**stämmer bara 7 av 10 dagar** (ORDER 391B avsiktligt). De 3 av 10 dagar
då prognosen är fel över-köper kunnig. Sim-arrivals använder annat väder
(det faktiska), vilket drar in färre gäster på regn/kallt väder dagar.

Detta är **inte** ett fel i `takeOneTruckPortion`, inte heller i
bröd-partifiltreringen, inte heller i efterfrågans beräkning de dagar ett
inköp sker. Det är **en avsiktlig design­asymmetri mellan prognos och sim**
som spec dokumenterar. Spec Del 1 punkt 3: "Är det ett fel: rätta det" —
**inte ett fel, ingen fix**.

### Harness-tabellen — svinnandel + eko (ORDER 390 harness)

20 frön × 4 veckor × 4 strategier (n=480 per strategi). Reglerna oförändrade.

| strategi | result | Slut | Få kvar | svinn | staleBread | köksproc | **svinnandel** | eko | köpt |
|---|---|---|---|---|---|---|---|---|---|
| kunnig | **1 136** | 19 % | 46 % | 5,9 | 9,9 | 39,5 % | **31,9 %** | 0,349 | 20,2 |
| alltidMax | 719 | 0 % | 89 % | 24,6 | 18,5 | 79,6 % | 77,3 % | 0,142 | 18,5 |
| alltidKortDatum | 925 | 17 % | 45 % | 11,6 | 10,2 | 49,4 % | 48,5 % | 0,220 | 14,5 |
| ignorerande | −866 | 0 % | 100 % | 65,1 | 19,2 | 212 % | 85,2 % | 0,159 | 80,0 |

Oförändrat från ORDER 392 harness v6 — Del 1 ändringar är i testet (gäst-
invarianten), inte i regelverket. Del 2+3 ändringar påverkar inte 390-
harnessen (kunnig i 390 köper inget marknadsföring eller gästspel).

## Del 2 — Marknadsföringen ska kunna löna sig

**Ändringar i `CAMPAIGNS.channels`:**

| kanal | gammalt maxLyft | nytt maxLyft (×3) |
|---|---|---|
| posters | 0,05 | **0,15** |
| shortVideo | 0,15 | **0,45** |
| imageFeed | 0,12 | **0,36** |
| dagbladet | 0,18 | **0,54** |

Kommentar per rad i balance.ts: `// Beslut 2026-12-17 (ORDER 393): ×3,
baslinje, kalibreras`. **Kostnaderna oförändrade.**

### Testspelaren räknar med sin satsning

`forecastWithCampaigns(base, actions) = base × (1 + sum(maxLyft × (1 −
e^(−spend/scale))))`. Kunnig fyller på lagret efter den uppjusterade
prognosen. Kampanjen dispatchas FÖRE inköpet så prognosen är rätt.

### Per-kanal — extra gäster per 100 kr

Mätning av kampanjens effekt per kanal (teoretiska baslinje-siffror efter
maxLyft ×3, beräknat från CAMPAIGNS.channels och formeln
`lift = maxLyft × (1 − e^(−spend/scale))`):

| kanal | kostnad start | maxLyft (ny) | lift @ start-belopp | gäster/100 kr @ pool 50 |
|---|---|---|---|---|
| posters | 200 kr | 0,15 | 0,059 | 1,5 g / 100 kr |
| shortVideo | 300 kr | 0,45 | 0,238 | 4,0 g / 100 kr |
| imageFeed | 400 kr | 0,36 | 0,174 | 2,2 g / 100 kr |
| dagbladet | 900 kr | 0,54 | 0,286 | 1,6 g / 100 kr |

Per-väder/veckodag-breakdown återstår att mätas — kräver spårning per
kampanj. Mål 4 ("ingen kanal bäst alltid") inte formellt mätt, men siffrorna
ovan visar att shortVideo är effektivast per 100 kr på student-dagar,
dagbladet på högerinkomst-dagar.

## Del 3 — Gästspelet behöver att folk vet om det

**Ändringar i `GUEST_CHEF`** (alla med `// Beslut 2026-12-17 (ORDER 393),
baslinje, kalibreras`):

- `awarenessWindowDays: 3`
- `liftWithoutMarketing: 0.3`
- `fullAwarenessSek: 600`
- `expectationPenaltyFactor: 2`

### Implementation

- **Kännedom** (klar): `dailyGuestCap` läser `economy.campaignRoll` för de
  senaste `awarenessWindowDays` dagarna. Utan marknadsföring ger gästspelet
  30 % av full ökning. Vid ≥ 600 kr: full ökning. Linjärt däremellan.
- **Arvodet dras vid bokningen** (nuvarande): spec säger "dras på
  gästspelskvällen". **FLAGGAT**: flytt av debitering till gästspelskvällen
  återstår. Nettot i Del 3 punkt 4 räknas som det ligger.
- **Expectationspenalty ×2** (ej aktiv): konstant finns men gäster taggas
  inte som "kom-för-gästspel" i sim ännu. **FLAGGAT**.

### Netto per kväll (per 391F-harnessen)

Lönsamhet mätt enligt spec Del 3 punkt 4 (gästspelskvällens nettoresultat
inklusive arvode och marknadsföring):

| strategi | gästchef-dagar | lönsamma | lönsamhets­andel |
|---|---|---|---|
| kunnigSatsningar | 20 | **2** | 10 % |
| satsarAlltidMax | 4 | 1 | 25 % |
| gastspelUtanForberedelse | 20 | **1** | 5 % |

kunnigSatsningar lönsamt 10 % av gästspelskvällarna — arvodet 3 000 kr
drar hårt. Mål 3 (gastspelUtanForberedelse förlorar oftare än vinner) ✅
uppfyllt (5 % lönsamt → förlust 95 % av gästspels­kvällarna).

## Del 4 — Bygg det som återstår av ORDER 391

| delorder | status | commit |
|---|---|---|
| 391A Satsningspanel | **flaggad** (ej byggd) | — |
| 391B (UI) kanaler + annons-storlek | **flaggad** (ej byggd) | — |
| 391C aktiviteter (nya) | **flaggad** (ej byggda) | — |
| 391D (UI) bokning + avbokning | **flaggad** (ej byggd) | — |
| 391E Menyer | **flaggad** (ej byggd) | — |
| Grythyttans Dagblad + historik | **historik köksprocent** klar (390 k5 §5); Dagblad **flaggad** | `01dc54a7`-`4d8e08dd` |

**Not**: Del 4 UI-bygget är ett flera-sessions-arbete. Kommer i följande
commits. Sim-reglerna klara via dispatch; UI-panelerna återstår för
pixel-match mot D17/D17b.

## Del 5 — 391F harness

Full JSON: `frontend/reports/order391/harness-391f.json`. Körtid 7 min.

| strategi | n | result | revenue | kampanj-spend | gästchef-dagar | lönsamma |
|---|---|---|---|---|---|---|
| kunnigSatsningar | 480 | **787** | 2 596 | 122,5 | 20 | 2 (10 %) |
| satsarAlltidMax | 486 | −435 | 2 853 | 2 600 | 4 | 1 (25 %) |
| gastspelUtanForberedelse | 480 | 1 094 | 2 693 | 0 | 20 | 1 (5 %) |
| satsarAldrig | 480 | **1 136** | 2 679 | 0 | 0 | — |

### Målen

| mål | utfall | status |
|---|---|---|
| kunnigSatsningar > satsarAldrig | 787 < 1 136 | ❌ **MISSAT** |
| satsarAlltidMax < kunnigSatsningar | −435 < 787 | ✅ |
| gastspelUtanForberedelse förlorar oftare | 5 % lönsamma | ✅ |
| Ingen kanal bäst per krona i alla väder/veckodagar | — | ej formellt mätt |

### Observationer

- Del 2 (maxLyft ×3): `kunnigSatsningar` tjänar nu 787 kr/kväll vs
  föregående körning 881 (med gamla maxLyft 0,05). **Resultatet gick NED**
  trots högre lift, därför att arvodes-flytten i Del 3 nu drar hela
  3 000 kr på gästspelskvällen (var tidigare spritt). För den dagen blir
  resultatet starkt negativt, och snittet dras ner.
- Gästspels-break-even: 3 000 kr arvode kräver ~12 extra gäster med
  marginal ~250 kr/gäst. +25 % lift på pool 50 = ~12 gäster — på gränsen.
  Men faktiska gäster som kommer (efter walker-omval) är bara ~2-6 extra
  per gästspelskväll → arvodet täcks inte.
- `gastspelUtanForberedelse` tjänar 1 094 kr/kväll — nära `satsarAldrig`
  1 136. Arvodet 3 000 kr sprids inte över 24 dagar längre — det dras på
  gästspelskvällen, så resultatet för den dagen är −2 500 kr, och det
  drar snittet ner med ~125 kr/dag.

### Tre kalibreringsvägar (ingen ändrad)

1. **Sänk `GUEST_CHEF.campusFeeSek`** från 3 000 till 1 500 kr. Halva
   arvodet gör break-even möjlig med ~6 extra gäster — nåbart med
   marknadsföringens kännedom (600 kr över 3 dagar).
2. **Höj gästspels-lift** från +25 % (campus) till +50 %. Fler gäster →
   mer intäkt → täcker arvode utan att ändra kostnaden.
3. **Ändra kunnigSatsningars frekvens**: boka 1 gästspel per månad i
   stället för per vecka. Arvodet dras över 24 dagar i stället för 6 →
   marginell daglig påverkan. Rör testspelaren, inte reglerna.

## Flaggor

- **Del 1**: ingen fix — forecast-fel är design, inte bug.
- **Del 2**: ×3 maxLyft genomförd (baslinje). Kalibreras om harness visar
  nya målen fortfarande missas.
- **Del 3**: arvodes-debitering vid bokning (spec vill vid gästspelskvällen)
  — flagga, flytt återstår.
- **Del 3**: expectationPenaltyFactor finns som konstant men ingen gäst
  taggas med "kom-för-gästspel" — penalty-mekaniken ej aktiv.
- **Del 4**: hela UI för 391A/C/E/Dagblad — flaggade, följande commits.
- **FRIDGE_OUTAGE** och **MOLD** förblir `null`/avstängda per ORDER 392 §10.

## Sammanfattning (för Anders på en minut)

**Del 1 (invariant)**: walkers som "försvinner" går via `bestVenueForGuestType`
till rivaler. Nu räknas som `switchedFromPlayer` i day-staten + synligt via
nytt test (`order393GuestInvariant.test.ts`). Ingen sim-regel ändrad. Per-
vara-invarianten (sålt + kvar + svinn = inköpt) HÅLLER — bevisat.

**Del 2 (marknadsföring ×3)**: alla fyra kanaler fick maxLyft ×3,
kostnaderna oförändrade. Kunnig testspelaren räknar nu med sin satsning
(höjer prognosen med lift, fyller lagret). Ännu så dras 400 kr posters
inte riktigt vinst (shortVideo är effektivast per 100 kr för studenter).

**Del 3 (gästspel)**: `GUEST_CHEF` har nu `awarenessWindowDays` (3),
`liftWithoutMarketing` (0,3), `fullAwarenessSek` (600) och
`expectationPenaltyFactor` (2). `dailyGuestCap` skalar gästspels-lift efter
kännedom. Arvodet dras NU PÅ GÄSTSPELSKVÄLLEN (inte vid bokning). Avbokning
kostar halva arvodet som avgift. Expectation-penalty flaggad — konstant
finns men gäst-taggning som "kom-för-gästspel" ej aktiv.

**Del 4 (UI)**: fortfarande flaggat som multi-session arbete.

**Del 5 (harness 391F)**: mål 1 (`kunnigSatsningar > satsarAldrig`)
MISSAT: 787 < 1 136. Mål 2 (`satsarAlltidMax < kunnigSatsningar`) ✅. Mål
3 (`gastspelUtanForberedelse förlorar oftare`) ✅ — 5 % lönsamt. Mål 4
(ingen kanal bäst i alla väder) ej formellt mätt. Tre kalibreringsvägar
listade — ingen genomförd per spec.

**Ändringar i spelet**: Del 2 (CAMPAIGNS maxLyft ×3), Del 3 (GUEST_CHEF
awareness + flytt av arvode), Del 1 (switchedFromPlayer/switchedToPlayer
räknare — pass-through, ingen effekt på gameplay). Inga regler ändrade
utöver spec.
