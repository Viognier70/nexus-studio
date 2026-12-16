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

## Vad som har flaggats (att bygga eller besluta)

1. **389A ring vid fötterna i 3D-scenen** — specen begär *"en tunn orange ring vid fötterna"* för väntande gäster som inte får mat. Implementeras i `PlayerTruckCrew.tsx` (1 180 rader) genom att läsa walker.pose === 'queue' + index, och rita en `THREE.RingGeometry` under figurens fötter. Ej byggt — egen uppföljning (3D-scen).
2. **389B ljud vid såld portion / vid luckstängning** — specen säger *"Finns inget ljudsystem, flagga det och bygg inget nytt."* Spelet har `SoundDirector` men ingen kanal för servicenedräkning. Ej kopplat in.
3. **389C "Skicka efter mer" ankomst med delay** — `rushBuyArrivesAt` beräknas och sparas, men småpacket läggs till inventariet omedelbart. Spec: *"kommer efter 2 halvtimmesrutor. Kön kan hinna ta slut innan dess."* Kräver en tick-handler som väntar tills `simTime >= arrivesAt` innan `addTruckLot` kallas. Ej byggt.
4. **389C "Dela de sista" nöjdhet-reduktion** — `halfPortionAt` registreras, men `TENSION.halfPortionSatisfactionK = 0.7` appliceras inte på satisfaction. Hör ihop med `service.ts`-settle-logiken. Ej byggt.
5. **389C "Säg till kön" rykt-halvering** — `tellQueueAt` registreras, men `TENSION.toldQueueRepK = 0.5` appliceras inte på ryktesförlusten för gäster som blir utan. Ej byggt.
6. **389C springpojkens leverantör** — spec: *"Hitta inte på en riktig butik. Använd en påhittad leverantör om ingen finns i spelet."* Jag har inte namngett någon leverantör — småpacket beskrivs bara som *"Småpack (5 portioner), 249 kr · kommer efter 2 rutor"*. OK per spec.
7. **389C evidens i portfolion** — specen säger valen ger evidens när utfallet är gott. Portfolio-systemet (evidence-poster) är separat och integration av dessa tre moves kräver evidence-skapande i service.ts. Ej byggt.
8. **389E harness, M1–M9, spelartyper** — 20 frön × spelartyper, mätning per kväll. Kräver utbyggnad av `weekHarness.ts`. Ej byggt — hela 389E-sektionen är *flaggad*.
9. **389D live-skärm för EveningAccount** — `CLOSE_SERVICE`/`CLOSE_DAY`-dispatch under service stängde inte den (inga tydliga guards observerade på raden, kan vara reducer-gating som behöver analyseras). Strängens innehåll är verifierat i testet; live-skärmen saknas.

## Commit-verifiering

```
$ git log --oneline -4
429094c9 feat: ORDER 389A+B — TensionRow (lagret + kön) + nedräkning
5726c677 docs: ORDER 389 spec — spänningen vid vagnen (lagret och kön)
12f1e6af feat: ORDER 387 — koppla in D14b i spelarens vanliga flöde
972d56fb feat: ORDER 387 — koppla in D14b (medaljsida, namnsida, Förbered kvällen)
```

Nästa commit stämplas när 389C+D+E är klara.
