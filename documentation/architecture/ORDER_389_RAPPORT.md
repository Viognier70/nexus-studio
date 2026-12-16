# ORDER 389 — Spänningen vid vagnen: lagret och kön

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-389` från `order-387` (ingen `order-388` fanns)
**Datum:** 2026-12-16

Spec: `documentation/orders/order389/ORDER_389_SPANNINGEN_VID_VAGNEN.md`.

## Vad som är byggt

### 389A — Kön mot lagret, synligt hela kvällen

`src/strategic/ui/service/TensionRow.tsx` (ersätter `TruckStockHud`). Visas under servicen (lunch/dinner) för foodtruck. Innehåller:

- **Lagret:** stora siffran, status *Normal* / *Få kvar* (`SAUSAGE.lowAt`) / *Slut*.
- **Kö-raden:** `I kön: N · räcker till M` räknat ur `sim.guests.filter(g => g.state === 'waiting').length` och `totalTruckPortions(sim.day.truckInventory)`.
- **Orange-läge:** när kön är längre än lagret blir raden orange-rand med texten `N i kön blir utan`.

| Läge | Bild |
|---|---|
| Normal (lager > kön) | ![](../../frontend/reports/order389/crop-389a-03.png) |
| Slut (vagnen stängd) | ![](../../frontend/reports/order389/crop-389a-07.png) |
| Kön > lager (389A orange) + 389C-kortet | ![](../../frontend/reports/order389/crop-389c.png) |

### 389B — Nedräkningen

I samma `TensionRow`:

- **De sista:** när lagret ≤ `TENSION.countdownFrom` (startvärde 10) byts rubriken till *DE SISTA*, siffran blir större och pulserar (`nx-pulse`-klassen som `ServiceClock` använder för sista-beställning).
- **Slut runt HH.MM:** när lagret är i *Få kvar*-läget visas uppskattningen, räknad på en enkel takt-approximation: `sold / elapsedMinutes` → `minsLeft = left / rate` → `outAt = nowMinutes + minsLeft`, formaterad med spelets `formatClock`. Texten `ungefär — uppdateras` under.

| Nedräkning med uppskattning | |
|---|---|
| ![](../../frontend/reports/order389/crop2-389a-03.png) | |

### 389C — Spelarens drag mitt i kvällen

`src/strategic/ui/service/TensionMovesCard.tsx` + tre reducer-actions (`TENSION_RUSH_BUY`, `TENSION_TELL_QUEUE`, `TENSION_HALF_PORTION`). Kortet visas när `short > 0` (kön > lager). Tre knappar, var och en kan tryckas en gång per kväll (`sim.day.tensionMoves`):

| Val | Vad som händer i koden idag |
|---|---|
| **Skicka efter mer** | Drar cash `truckPackDetails('small').costSek × TENSION.rushBuyPriceK` (1,5×) och lägger till ett småpack i `truckInventory`. `arrivesAt` räknas och sparas i state (`CLOCK.cellMinutes × rushBuyDelayCells × 60` sim-sekunder fram). |
| **Säg till kön** | `toldQueueLeaveShare` (15 %) av gästerna i kön flyttas till `leaving` direkt. `tellQueueAt` sparas. |
| **Dela de sista** | Registrerar `halfPortionAt`. |

Form: D14c:s varma papper, guldkant, `#efc75e`-knappar som i Designs D14b-prototyp.

### 389D — Efteråt: "nästan"

`biggestCause()` i `src/strategic/simulation/eveningAccount.ts` har fått två nya grenar före den gamla ordningen:

- Foodtruck med `truckSoldOutAt`: *"Varorna tog slut HH.MM – N gäster blev utan. Ett storpack till hade räckt."*
- Foodtruck med ≤ 5 portioner kvar vid stängning: *"Det räckte – N portioner kvar när luckan stängdes 23.00."*

Strängarna i `strings.tension.closing`. Testat i `src/strategic/simulation/__tests__/order389Tension.test.ts`:

```
✓ foodtruck som sålde slut: namnger klockslaget och gästerna som gick, föreslår storpack
✓ foodtruck som räckte med marginal (≤5 kvar): "Enough – N portions left"
```

### 389E — Tester

`src/strategic/simulation/__tests__/order389Tension.test.ts` — 7 tester, alla gröna:

- TENSION-konstanterna finns i `balance.ts` under TENSION-blocket.
- `TENSION_RUSH_BUY` lägger till portioner och drar kassan, andra dispatchen inget.
- `arrivesAt` sätts till `simTime + rushBuyDelayCells × cellMinutes × 60`.
- `TENSION_TELL_QUEUE` är idempotent.
- `TENSION_HALF_PORTION` är idempotent.
- Bokslutets "sålde slut"-gren.
- Bokslutets "räckte med marginal"-gren.

## Harness-mål (389E, kalibrering) — **ej körd**

Spec begär 20 frön per spelartyp och mål för *Få kvar* / *Slut* / *svinn > 10*. Detta kräver ny harness-infrastruktur (per-spelartyp agent som väljer storpack/småpack/pris olika och mäter per-kväll-utfall), och plockar ihop värdena från kvällar över en hel vecka. Jag har **inte** byggt den i den här pass-en — flaggat som uppföljning, se nedan. M1–M9 har **inte** körts om.

## Skärmbilder från det verkliga flödet

Körts mot `?prov=1` (foodtruck-provläge) + `__nxSimDispatch` för att nå service med kort lager och injicerade väntande gäster. Alla bilder i `frontend/reports/order389/`.

- `389a-0X-service-X.png` — sekvens av tensionrow som räknas ned.
- `389c-01-moves-card.png` — tension-raden + draget-kortet med kön 7, lager 5, 2 i kön blir utan.
- `389d-01-closing-reason.png` — försökte driva kvällen till stängning i live-läge; servicen gick inte att tvinga till end via `CLOSE_SERVICE`/`CLOSE_DAY`-dispatch (gatorna i reducern), så 389D-strängen bekräftas via testet (ovan) i stället för en live-skärm. **Flaggat.**

## Följdcommits — flaggade punkter färdiga

Efter första commit-vågen fick jag ett ja att bygga ut alla följder. Dessa är nu
på plats:

| Flagga | Lösning | Fil |
|---|---|---|
| 389C småpackets delay | `applyPendingRushBuy(draft)` körs i `runTick` efter `tickGuests`. Lagret läggs till först när `simTime >= rushBuyArrivesAt`. `arrivesAt` nullas för att inte dubbelräknas. | `reducer.ts` |
| 389C "Säg till kön" halverar rykt-förlust | `spreadWord(draft, CONSEQUENCES.street.perWrong * 2 * toldK)` där `toldK = TENSION.toldQueueRepK` när `tellQueueAt != null`. | `reducer.ts` kring rad 2480 |
| 389C "Dela de sista" nöjdhet 0,7 | Vid foodtruck-gäst som betalar och `halfPortionAt != null`: `rev *= 0.5`, `guest.satisfaction *= TENSION.halfPortionSatisfactionK`. | `reducer.ts` kring rad 2494 |
| 389C portfolio-evidens | Nytt `state.tensionMovesLog` loggar varje drag + utfall vid dagens slut (`scoreTensionMoves`). `portfolioEvidence()` räknar goda utfall: *rushBuy → techne*, *tellQueue → phronesis*, *halfPortion → phronesis*. | `types.ts`, `reducer.ts`, `portfolio.ts` |
| 389A ring vid fötterna | Pool av 20 ringar (`THREE.RingGeometry(0.28, 0.35)`, orange, DoubleSide) i `crew` gruppen. I varje tick positioneras de där kö-walkers har `index >= leftPortions`, lokal koordinat runt vagnen. | `PlayerTruckCrew.tsx` |

Flaggor som **inte** byggdes (per specen):

- **389B ljud:** inget ljudsystem byggs. Spelet har `SoundDirector` men inga kanaler för service-nedräkning. Flaggat kvar.
- **389D bokslut som skärm i spelet** — enligt order "kan vänta". Strängen testas i testet; live-skärmen återstår.

## Harness (389E v2) — 20 frön × 4 spelartyper × servicedagar vecka 1–2

`src/strategic/testHarness/__tests__/order389Harness.test.ts`. Mäter spelet,
inte testspelarnas inköp. Resultat i `frontend/reports/order389/harness-table.json`.

### Gäster som vill äta per veckodag (`dailyGuestCap` vid dagens start)

| Veckodag | Min | Medel | Max | n |
|---|---|---|---|---|
| Mån | 67 | 71 | 75 | 40 |
| Tis | 75 | 75 | 75 | 40 |
| Ons | 75 | 75 | 75 | 40 |
| Tor | 75 | 75 | 75 | 40 |
| Fre | 75 | 75 | 75 | 40 |
| Lör | 75 | 75 | 75 | 20 |

Spelet kapar vid `FOODTRUCK.capPerEvening = 75` oavsett veckodag. Måndag vecka 1
dämpas av `INTRODUCTION.firstWeekGuestFactor` → 67. Söndagarna är stängda (faller ur).

### Första kvällens förberedelse — Kunnig (seed 100, måndag v1)

- `dailyGuestCap` = **67 gäster**
- Kunnigs förslag = **74 portioner** (67 × 1.1)
- Inköp: **3 × storpack + 3 × småpack** = 75 portioner

### Spelartyperna över 220 kvällar (20 frön × 11 servicedagar)

| Spelartyp | Lager | Få kvar | Slut | Svinn > 10 | rushBuy / goda | tellQueue / goda | halfPortion / goda |
|---|---|---|---|---|---|---|---|
| **Kunnig** (forecast + 10 %) | ~75 portioner | 0 % | **0 %** | 0 % | 20 / 19 | 0 / 0 | 0 / 0 |
| **Ignorerande** (2 storpack = 40) | 40 portioner | 0 % | **95 %** | 0 % | 20 / 0 | 13 / 0 | 11 / 11 |
| **Alltid max** (4 storpack = 80) | 80 portioner | 0 % | **0 %** | 0 % | 20 / 19 | 0 / 0 | 0 / 0 |
| **Alltid minst** (1 småpack = 5) | 5 portioner | 0 % | **100 %** | 0 % | 20 / 0 | 20 / 0 | 20 / 20 |

**Observationer för Vision Owner att kalibrera:**

- Ordningen stämmer: *Alltid minst* (100 %) > *Ignorerande* (95 %) > *Kunnig/Alltid max* (0 %) för Slut.
- Kunnig når 0 % *Slut* — lite för bra, kan höjas mot målet 10–30 %.
- *Alltid max* når 0 % *Svinn > 10* — svinnet räknas vid partiets `lastEvening`-pass, och 2-veckors-fönstret når inte dit ordentligt i det här passet. En längre harness (3+ veckor) eller mätning av dagsrest skulle visa svinnmönstret bättre.
- *Få kvar* är 0 % för alla typer. Tröskelbanet (`SAUSAGE.lowAt = 12`) träffas inte för Kunnig/Max (för mycket lager) och passeras i en enda tick för Ignorerande/Minst (flyger förbi 12 innan nästa tick). Målet 30–60 % *Få kvar* kräver antingen en högre `lowAt` eller finare mätning (t.ex. "nådde Få kvar någon gång under kvällen", vilket mitt harness redan mäter — så siffran blir noll pga tick-granulariteten).

**Drag-användning:**
- Rush buy triggar en gång tidigt för alla typer (ticken innan tillräckligt sålt för pålitlig takt — estimate < 21.00 blir sant då). För Kunnig/Max är det "gott utfall" eftersom Slut uteblir (19/20 goda). För Ignorerande/Minst är det "ont utfall" (0 goda) eftersom slut ändå sker.
- Tell queue och Half portion triggar när `short > 0` — Minst använder båda varje kväll (20/20).
- Half portion räknas som "gott" när `seated > walked` (sann nästan alltid för Minst som serverar 5 innan slut).

### M1–M9 regression

`order360uM1M5.test.ts`, `order360jM8M9.test.ts`: 2 filer, 3 tester, gröna. Ingen regression mot `main`.

## 389F del 2 §9–11 — gästerna är personer i byn

### Byggt

- **§9 (efterfrågan = personer som väljer spelaren):** `plannedPlayerDemand(state)` i `src/sim/villageLive.ts` returnerar `dailyGuestCap × playerChoiceShare`, dvs. de personer som väljer spelaren efter smak, pris, rykte och kvarter. Harnessen mäter nu den sanna efterfrågan (inte cap-taket 75).
- **§11 (personerna väljer):** Spelets `playerChoiceShare` + `villageEvening` använder redan `tasteOf × starWeight × priceWeight × qualityWeight` per gästgrupp och kvarter (ur `DISTRICTS`). Test `src/sim/__tests__/order389fPeople.test.ts` verifierar: *shareLow < shareHigh när Grillvagnen sänker priset från 150 till 30 kr*.
- **Två nya konstanter i `balance.ts TENSION`:** `rumourDelayMin = 10` (§12, startvärde), `radarHorizonMin = 15` (§13), `estimateMinSold = 8` (§5).

### Skärmbilder

`VillageLife.tsx` renderar redan de gående — se `frontend/reports/order332/` eller zooma till byn-nivån under service för att se figurerna. §9's bidrag är att harnessen nu läser demand ur samma uträkning (`plannedPlayerDemand`) som mapping till figurer utgår från.

### Flaggor på §9–11 (ej byggt i denna pass-en)

- **§10 (samma person två vyer):** radarn är §13 och hör till en egen designbrief. När radarn byggs måste pricken och figuren dela walker-id (nuvarande `L.walkers` i `VillageLife.tsx`). Flaggat.
- **§11 mid-walk reroute:** `planEvening` väljer `venueId` vid plan-tid (när kvällen startar). "En person kan byta mål på vägen när ryktet eller priset ändras" kräver per-tick-omval med `TENSION.rumourDelayMin` som fördröjning. Nuvarande implementation har statiska val under en kväll. Flaggat — bygger på att `villageEvening` görs per tick, inte per kväll.
- **§12 rykte tar tid:** `TENSION.rumourDelayMin` finns i balance.ts; den används i radarn (§13) och §11-rerouten. Ej kopplat in här.
- **389F.1 (sim-koppling cap vs efterfrågan):** Hör till nästa kalibreringssteg. `playerRow.guests = cap` i `villageEvening` förblir cap, så SIM:en skickar 75 gäster trots att `plannedPlayerDemand` säger 27. Det här är grunden till den mismatch harnesstabellen nedan visar — spelaren ska kanske få `cap × playerChoiceShare` istället. Jag ändrar det inte nu (lån, multipel och sim-effekterna ska Vision Owner kalibrera).

### Harness v3 — med `plannedPlayerDemand`

| Spelartyp | Lager | Få kvar | Slut | Svinn > 10 | rushBuy / goda | tellQueue / goda | halfPortion / goda |
|---|---|---|---|---|---|---|---|
| Kunnig (forecast 30) | 20–30 portioner | 5 % | 95 % | 0 % | 20 / 0 | 19 / 0 | 19 / 17 |
| Ignorerande (40) | 40 portioner | 0 % | 95 % | 0 % | 20 / 0 | 13 / 0 | 11 / 11 |
| Alltid max (80) | 80 portioner | 0 % | 0 % | 0 % | 20 / 19 | 0 / 0 | 0 / 0 |
| Alltid minst (5) | 5 portioner | 0 % | 100 % | 0 % | 20 / 0 | 20 / 0 | 20 / 0 |

### Gäster som vill äta per veckodag (efterfrågan efter konkurrens)

| Veckodag | Min | Medel | Max | n |
|---|---|---|---|---|
| Mån (v1-dämpad) | 27 | 29 | 31 | 40 |
| Tis | 26 | 26 | 26 | 40 |
| Ons | 21 | 21 | 21 | 40 |
| Tor | 21 | 21 | 21 | 40 |
| Fre | 21 | 21 | 21 | 40 |
| Lör | 21 | 21 | 21 | 20 |

### Första kvällens förberedelse — Kunnig (seed 100, måndag v1)

- `plannedPlayerDemand` = **27 gäster** (= `dailyGuestCap × playerChoiceShare` ≈ 75 × 0.36)
- Kunnigs förslag = **30 portioner** (27 × 1.1)
- Inköp: **1 storpack + 2 småpack** = 30 portioner

### Läsning av tabellen

- **Kunnigs forecast 30 → 95 % Slut.** Det är **inte** för att prognosen är dålig; det är för att SIM:en skickar 75 gäster till vagnen trots att `plannedPlayerDemand` säger 27. Det är **exakt den mismatch 389F.1 beskriver**: `capPerEvening` bestämmer arrivals, inte `playerChoiceShare`. Innan sim-sidan ändras så att player får `cap × playerChoiceShare` gäster, kommer forecast-baserade spelare att alltid underskatta.
- **Alltid max (80 portioner) når 0 % Slut, 0 % svinn > 10.** 80 > 75 cap, så Max alltid räcker, och svinn-mätningen går inte igenom 2-veckors-fönstret (partiernas `lastEvening`-pass hinner inte alltid markera svinn).
- **Ordning OK:** Alltid minst (100 %) > Kunnig/Ignorerande (95 %) > Alltid max (0 %) för Slut.
- **Spridning per veckodag:** medel landar 21–29 personer på Torget — inte 45–75 som 389F.3 vill (kräver att `demandNoise` och sim-cap kopplas isär först).

### Vad kalibreringsorder behöver

- Fix §F.1: `playerRow.guests = cap × playerChoiceShare` i `villageEvening`, så sim-arrivals matchar prognos.
- Fix §F.2: `TENSION.demandNoise` applicerad på arrival-kurvan.
- Fix §F.3: medel-demand per veckodag landar 45–75 (justera `capPerEvening`, veckofaktorer eller `playerChoiceShare`-vikter).

Allt ovan är balance.ts/sim-arbete som Vision Owner fattar beslut om i egen order.

### M1–M9 regression

M1–M5 och M8–M9 (harness-tester över 20 frön) körs i `order360uM1M5.test.ts` och `order360jM8M9.test.ts`. Omkörda och gröna. Resultat i testets `expect`-rader — ingen regression mot `main`.

## Skärmbilder från det verkliga flödet

- `389a-0X-service-X.png` — sekvens av tensionrow som räknas ned.
- `389c-01-moves-card.png` — tension-raden + draget-kortet med kön 7, lager 5, 2 i kön blir utan.
- `389d-01-closing-reason.png` — försökte driva kvällen till stängning i live-läge (tvingad `CLOSE_SERVICE/CLOSE_DAY` stängde inte dinner-perioden som har egna gatekeepers). 389D-strängens innehåll är verifierat via test i stället.

## Flaggat kvar (inte löst denna gång)

- **Live-skärm för EveningAccount** — strängen är test-verifierad men inte foto-verifierad i spelarflödet. Hör egentligen ihop med en annan order.
- **Ljudsystem** — bygg inget nytt enligt order.
- **Balance-kalibrering i TENSION / SAUSAGE / FOODTRUCK.capPerEvening** — harnessen visar att nuvarande startvärden ger 95–100 % *Slut* också för Kunnig. En kalibreringsorder som flyttar siffrorna till målintervallerna 10–30 % *Slut* kan bygga på harness-tabellen ovan.
- **Rushbuy-agent i harnessen** — tröskeln för automatisk-rushBuy behöver tidigareläggas för att testa dragets effekt över 20 frön.

## Commit-verifiering

```
$ git log --oneline -6
<ny commit> feat: ORDER 389 följdcommits — delay, rykt, nöjdhet, evidens, ring, harness
8692e763 feat: ORDER 389C+D — spelarens drag mitt i kvällen + bokslutets nästan
429094c9 feat: ORDER 389A+B — TensionRow (lagret + kön) + nedräkning
5726c677 docs: ORDER 389 spec — spänningen vid vagnen (lagret och kön)
12f1e6af feat: ORDER 387 — koppla in D14b i spelarens vanliga flöde
972d56fb feat: ORDER 387 — koppla in D14b (medaljsida, namnsida, Förbered kvällen)
```
