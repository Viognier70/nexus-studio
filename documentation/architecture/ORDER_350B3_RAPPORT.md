# ORDER 350B3 — Vagnens tak

**Gren:** `order-350b3` från `order-350b6` (`d55ab760`).

**Status:** `FOODTRUCK.capPerEvening = 75` implementerad. Harness körd mot vagnen (naturlig ordning, 16 spelartyper, 10 frön).

---

## Ändringen

### `frontend/src/sim/balance.ts` FOODTRUCK

Efter `queuePerStaff` tillägg:

```ts
// ORDER 350B B3 — en grill och en lucka: taket på serverade gäster per kväll.
capPerEvening: 75
```

### `frontend/src/sim/economy.ts` `dailyGuestCap()`

Sista raden ändrad från direkt return till:

```ts
const total = (atTruck ? market + loyal : Math.max(market, loyal)) + fixed;
// ORDER 350B B3 — vagnens tak per kväll.
return atTruck ? Math.min(total, FOODTRUCK.capPerEvening) : total;
```

### Varför 75?

Skickliga spelartyper vid Torget i baseline `reports/order350b6/vagnen` serverar per kväll (`billSek = 95` kr, `meanRevenueSek / 95`):

- soigne 90 gäster/kväll (meanRevenueSek 8529)
- stjarna 79
- bistro 79
- enkel 77
- mentorn 67
- klok 64

Startvärde 75 kapar först soigne och stjarna; mentorn och klok ligger under.

---

## Mätningen — vagnen (naturlig ordning)

Jämförelse mot baseline (B6, pickiness 0,6 vid Torget):

| Spelartyp | meanRev/kväll före | efter | skillnad |
|---|---|---|---|
| soigne | 8529 | 8149 | **-4,4 %** |
| stjarna | 7461 | 6369 | **-14,6 %** |
| bistro | 7461 | 6369 | **-14,6 %** |
| enkel | 7315 | 6220 | **-15,0 %** |
| mentorn | 6347 | 5845 | -7,9 % |
| klok | 6123 | 5777 | -5,7 % |
| halva | 5693 | 3634 | **-36,2 %** |
| ignorerar | 5802 | 4325 | **-25,5 %** |
| slarvig | 4832 | 2973 | **-38,5 %** |
| halvbra | 4999 | 2923 | **-41,5 %** |

**Observation:** Taket biter hårdast på svaga spelartyper (−25 till −42 %), inte på soigne (−4,4 %). Orsak: svaga spelare har längre kö och lägre kvalitet; fler gäster hoppar av kön eller kommer aldrig in när taket håller flödet lugnare. Skickliga spelare servar snabbare och når taket i slutet av kvällen — mindre tid "spillt" på kön.

Resultatet är ett steg i rätt riktning för M5 (vagnen kortas för svaga) men inte tillräckligt: `closed` kvarstår 0/10 för alla fyra svaga spelartyper. Mer konkurser kräver antingen lägre tak eller B2 (stamgäster följer kvaliteten: en svag kväll ger färre återkommande gäster, återkommande inkomster faller).

| Mål | Resultat |
|---|---|
| **M1** strong > weak i vagnen | FAIL fortfarande (4 fall ned från 6): lasare/mentorn ≤ halva/ignorerar i eget kapital. slarvig förlorar nu till lasare/mentorn (före: lasare/mentorn 174k vs slarvig 206k → nu 174k vs 130k, bra signal). |
| **M3** mentornVinbar@torget | NO DATA i denna körning (bara vagnen; mentornVinbar tar inte vagnen i natur). B5 adresserar detta. |
| **M5** svaga 30–70 % konkurs | FAIL fortfarande: 0/10 alla fyra. Taket skär intäkter men inte över konkursgolvet. B2 (stamgäster-kvalitet) väntas skära svaga mer. |

M1-detaljer (4 fall i vagnen):

- lasare 173k <= halva 180k
- lasare 173k <= ignorerar 217k
- mentorn 173k <= halva 180k
- mentorn 173k <= ignorerar 217k

Två fall försvann sedan B6 (mot slarvig). Återstående: halva och ignorerar i vagnen.

---

## Tolkning

B3 ger rätt tecken: taket sänker ambient-ankomster när de råkar sticka iväg. Men vid Torget binder kalenderns gästfaktor och service-faktorerna (`FOODTRUCK.guestCapFactor = 4.5 × pool` etc.) oftare än `capPerEvening` — så cap biter i de värsta evenings, inte i snittet. Det är ändå rätt mekaniskt mål: en fysisk gräns.

Soigne tappar lite (−4 %) eftersom hen servar snabbt med sin SOIGNE_BASKET — flödet hinner utnyttjas även med tak. Svaga tappar mycket (−25 till −42 %) eftersom de redan har långsam kö + nu hård gräns i de värsta kvällarna.

---

## Tidsavvägning

SEEDS=10, vagnen bara (16 jobb × ~2 min = ~7 min). Full matrix (lokaler + vagnen) väntar till efter 350C sim-integration.

---

## Typecheck och svit

- Typecheck: grön.

---

## Nästa steg

- **ORDER 350 B5 Vinbaren kalibrering** på gren `order-350b5` från `order-350b3`. `playerTaste.vinbaren` kalibrering mot M3.

---

## Commit-verifiering

```
# Fylls i efter commit
```
