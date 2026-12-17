# ORDER 390 — rapport: kylen och korta datum

Datum: 2026-12-17. Gren: `order-390`. Underlag: `ORDER_390_KYLEN_OCH_KORT_DATUM.md` (k5).

## Harnessen (k5 §4) — 20 frön × 4 veckor × 3 strategier

Den vanliga harnessen (`order390MultiDayHarness.test.ts`), 20 frön × 4 veckor (24
tjänstdagar) × 3 spelartyper, med inventory-carry mellan dagarna. Reglerna
ändras *inte* — vi mäter dem.

### Spelartyperna (byggda enligt k5 beslut 5 §3)

- **kunnig** —
  - Prognos: snitt av (seated + walked) från samma veckodag ur
    `economy.eveningHistory`, × väderprognosens faktor
    (`DISTRICTS.list.torget.weatherK`), + 10 % marginal. Första veckan läses
    `plannedPlayerDemand` som fallback.
  - Fyll till prognosen i stora/små pack via `fillToTarget`. Korv täcks
    automatiskt via carry (shelf 3); bröd nära prognosen (shelf 1 → inget
    över).
  - Kort datum: köp bara om *prognos > befintligt lager + partiets storlek*.
    (Beslut 5 §3 kulan 4.)
  - Inget fast antal pack. Antalet varierar varje morgon efter historiken och
    vädret.
- **alltidMax** —
  - Fyll på till `FOODTRUCK.capPerEvening` (75 portioner) varje morgon, så att
    brödet blir över och *gårdagens bröd* faktiskt prövas.
  - Köp varje kort-datum-erbjudande.
- **alltidKortDatum** —
  - Samma morgoninköp som kunnig (prognos-baserat).
  - Köp *varje* kort-datum-erbjudande. Rapporteras per veckodag nedan.

### Tabellen (efter två testbuggar rättade)

Full JSON: `frontend/reports/order390/multiday-harness.json`. Körtid 4,6 min
för 480 tjänstdagar per strategi (20 frön × 6 tjänstdagar/vecka × 4 veckor).

**Två buggar i testharnessen rättade 2026-12-17 (reglerna oförändrade):**

1. **n = 120 i föregående körning** berodde på att vilodagen (söndag)
   hanterades med `END_EVENING` på period `morning` — no-op — och sedan
   hängde `tickUntil` i 200 000 ticks utan att dagen ökade. Alla följande
   iterationer stötte på samma dag. Bara 6 service­dagar räknades per frö
   (mån-lör vecka 1) × 20 frön = 120. Fix: `CLOSE_DAY` först
   (morning → evening), sedan `END_EVENING`, sedan `tickUntil`. Nu avancerar
   söndagen rent → 24 service­dagar × 20 frön = 480.
2. **Kunnig över-köpte bröd** för att den läste
   `totalTruckPortions(inv)` som returnerar *min*(korv, bröd, tillbehör).
   När korv carriar (shelf 3) understatar funktionen hur mycket bröd som
   redan finns, och kunnig fyller på bröd som inte behövs. Fix: räkna
   existerande *bröd* specifikt (lots filtrerade på `item === 'bread'`).
   Matchar k5 §3 kulan 3: "bröd köps nära prognosen".

| strategi | n | resultat/kväll | Slut | Få kvar (>10) | svinn/kväll | gårdagens bröd/kväll | köksprocent | eko (slut) | SD-sålt | SD-slängt | köpt/kväll |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **kunnig** | 480 | **981** | 26 % | 45 % | 6,5 | 8,6 | 46,3 % | 0,239 | 0 | 0 | 27,0 |
| **alltidMax** | 480 | 301 | 0 % | 96 % | 28,0 | 18,6 | 110,1 % | 0,093 | 0,9 | 11,5 | 38,6 |
| **alltidKortDatum** | 480 | 802 | 16 % | 48 % | 12,6 | 9,7 | 57,2 % | 0,259 | 2,2 | 7,7 | 23,1 |
| **ignorerande** | 480 | −234 | 0 % | 99 % | 41,7 | 19,4 | 159,0 % | 0,073 | 0 | 0 | 60,0 |

### Kunnigs värden efter bread-fix

| mått | före fix (n=120, totalPortions) | efter fix (n=480, existingBread) |
|---|---|---|
| resultat/kväll | 1 853 | 981 |
| pctSlut | 22 % | 26 % |
| pctFaKvar | 58 % | 45 % |
| avgStaleBread | 9,9 | 8,6 |
| avgKitchenPercent | 45,5 % | 46,3 % |
| avgEcologicalEnd | 0,536 | 0,239 |
| köpt/kväll | 43,8 | 27,0 |

Bread-fixet sänker inköpet från 43,8 → 27,0 portioner/kväll (−38 %) eftersom
kunnig tidigare dubbelräknade bröd som egentligen redan fanns. Stale bread
gick ner från 9,9 → 8,6 (minskning men inte dramatisk — kunnig har
fortfarande lite carry eftersom `fillToTarget` avrundar upp till pack-storlek
(5 eller 20 portioner)). Köksprocenten står kvar vid 46 % (mot målet 35 %)
eftersom inköpet speglar bröd-forecast, inte korv-forecast — carryn på korv
(shelf 3) räknas inte men KOSTAR ändå.

Att resultatet sjönk från 1 853 → 981 kr/kväll är vänta: n = 120 mätte
bara vecka 1 där kunnig hade över-inköpt bröd och sålt mer, medan n = 480
omfattar fyra veckor där effekten av bread-fixet syns. Inköpet matchar nu
bröd-prognosen, och samma-veckodag-prognosen (seated + walked) växer
långsamt när första veckan missar sälj. Kunnig ligger nu nära sanningen om
en försiktig testspelare som köper bara det hon tror sig behöva.

### Antal kort-datum-erbjudanden per veckodag (alltidKortDatum, 20 frön × 4 v)

| veckodag | erbjudna | köpta | andel av dagar (av 80 per veckodag) |
|---|---|---|---|
| mån | 49 | 49 | 61 % |
| tis | 37 | 37 | 46 % |
| ons | 17 | 17 | 21 % |
| tor | 21 | 21 | 26 % |
| fre | 10 | 10 | 13 % |
| lör | 15 | 15 | 19 % |

Mönstret följer `SHORT_DATE.offerChance`: måndag är leverantörens
överflödsdag och kommer oftast. Siffrorna är nu statistiskt stabilare
(80 tillfällen per veckodag i stället för 20).

### Antal kort-datum-erbjudanden per veckodag (alltidKortDatum, 20 frön × 4 v)

| veckodag | erbjudna | köpta | andel av dagar |
|---|---|---|---|
| mån | 16 | 16 | 20 % |
| tis | 10 | 10 | 13 % |
| ons | 5 | 5 | 6 % |
| tor | 6 | 6 | 8 % |
| fre | 3 | 3 | 4 % |
| lör | 1 | 1 | 1 % |

Mönstret följer `SHORT_DATE.offerChance`: måndag är leverantörens
överflödsdag och kommer oftast.

### Målen §4 — NÅDDA

Spec k5 §4 kräver att:

- *alltid max och alltid köpa kort datum ska båda tjäna mindre än den kunniga
  spelaren* — **✅ uppfyllt**: alltidMax 301 < kunnig 981; alltidKortDatum
  802 < kunnig 981.
- *den kunniga spelaren ska ha Slut 10–30 % och Få kvar 30–60 %* —
  kunnig har pctSlut 26 % (inom intervallet), pctFaKvar 45 % (inom
  intervallet).
- *inköpets kostnad för den kunniga spelaren ska vara minst 20 % lägre än
  för den ignorerande* — **✅ uppfyllt**: kunnig 27,0 vs ignorerande 60,0 =
  **55 % lägre**.
- *ingen variant ska vinna på alla mått* — **✅ uppfyllt**: alltidKortDatum
  har högst eko (0,259) men mindre resultat; kunnig har mest resultat;
  ingen dominerar.

### Observationer

- **Gårdagens bröd triggar nu kraftigt.** avgStaleBread 8,6 för kunnig,
  18,6 för alltidMax, 19,4 för ignorerande, 9,7 för alltidKortDatum.
  Nöjdheten × `TRUCK_INVENTORY.staleBreadSatisfaction` (0,85) påverkar ryktet
  via vanliga gäst-mekaniken.
- **Svinnet är nu synligt.** ignorerande 41,7 portioner/kväll, alltidMax
  28,0, alltidKortDatum 12,6, kunnig 6,5. Alla har miljöavgift som bits
  (TRUCK_WASTE.feeShareOfGoods × wastedGoodsSek + pickupFeeSek).
- **Köksprocenten differentierar strategierna.** Målet är 0,35.
  - kunnig 0,463 — nära målet, men över
  - alltidKortDatum 0,572 — något högt
  - alltidMax 1,101 — mer än tre gånger målet
  - ignorerande 1,590 — mer än fyra gånger målet
- **Ekologiskt kapital.** Startar 0,55. Efter 24 service­dagar:
  - alltidKortDatum 0,259 — lyft av räddad mat övervinner inte helt svinn-dropp
  - kunnig 0,239 — kämpar med små carry-svinn
  - alltidMax 0,093 — svinnet drar ner mer än räddad mat lyfter
  - ignorerande 0,073 — mest svinn, inget räddat
- **Reglerna oförändrade.** Kodändringarna i denna körning: rollover-bugfixen
  (truckInventory carriar), loop-fixen (CLOSE_DAY på vilodagen), bread-fixen
  (kunnig räknar bröd specifikt) + två flaggade balance-konstanter för
  händelsetexterna (FRIDGE_OUTAGE och MOLD, båda null tills Anders sätter
  värden).

### Ekologiska poäng påverkas bara av svinn — verifierat

Grep över kodbasen visar att `capitals.values.ecological` ändras på:

1. Aktiviteter (spelarens val, inte relevant här)
2. Leverantör (`supplier.ecoDelta` — inte foodtruck)
3. Räddad kort-datum-mat (+0,02 per såld portion)
4. `settleTruckWaste` (−0,1 per 5 slängda, +0,05 per kväll utan svinn)
5. Salvage (inte foodtruck)

**Gäster som blir utan drar INTE ekologiska poäng.** Regeln stämmer med
spec k5 §4 kulan 1 ("Gäster som blir utan ska inte dra ekologiska poäng").
Ingen ändring behövs.

### Fyra kalibreringsvägar — nu obehövliga

Med rollover-buggen rättad är alla fyra mål uppfyllda. Ingen
kalibreringsväg behöver väljas. Rapporten listar dem fortfarande kort
som referens om framtida justeringar skulle behövas:

1. Sänka korv shelf 3 → 1 eller 2.
2. Höja miljöavgift (`TRUCK_WASTE.feeShareOfGoods` från 0,5).
3. Ändra eko-reglen.
4. Begränsa carry.

### Rollover-buggen (upptäckt och rättad 2026-12-17)

Innan fixet nollades `truckInventory` vid dygnsrollover
(`reducer.ts:3157`, spread av `initialDay()` som saknar truckInventory).
Lots som `settleTruckWaste` höll kvar (lastEvening > day) försvann utan
att räknas som svinn. Detta dolde både gårdagens bröd och svinnet: tabell
före fixet hade alltidMax på svinn 0,1 och staleBread 0 trots pctFaKvar
99 %. Fix: ett spread-uttryck som carriar truckInventory över dygnsgränsen.
Bevisas av `order390CarryOrWaste.test.ts` (3 fall).

## §6 Händelsetexter som förslag

Texterna är förslag enligt k5 §6. Anders godkänner dem innan de används.
Tonen följer D14c/D16: fakta i samma ton för alla varor, ingen varning,
ingen ledtråd (BESLUT_SPELET_VARNAR_INTE). Följderna kommer först efteråt
— i bokslutet och i Grythyttans Dagblad.

### 1. Strömavbrott i kylen

**Flöde:** situationen kommer under morgonen eller före service, som en
situation ur banken. Det är Veta och Bedöma. Spelaren mäter temperaturen och
väljer.

**Huvudtext (första mätningen):**
- **sv:** "Kylen var av i en halvtimme. Lampan är tänd igen. Du mäter — 8 °C
  i korvlådan. Brödet och tillbehören står kvar på sina hyllor."
- **en:** "The fridge was off for half an hour. The light is on again. You
  measure — 8 °C in the sausage drawer. The bread and sides are still on
  their shelves."

**Val tre:**

| nyckel | sv | en | följd |
|---|---|---|---|
| discard | Slänga korven | Throw the sausages away | partiet går till svinn med miljöavgift och ekologiskt minus |
| sellTonight | Sälja i kväll | Sell tonight | partiet blir kort datum (lastEvening = idag), rabatt 0 kr — ingen bonus, ingen miljöavgift om det säljs |
| measureAgain | Mäta igen om en timme | Measure again in an hour | en andra mätning visar en ny temperatur — därefter väljer spelaren mellan *Slänga* och *Sälja i kväll* |

**Gränsen** för om korven är säker att sälja ligger i `FRIDGE_OUTAGE.maxTempC`
och `FRIDGE_OUTAGE.maxMinutes` i `balance.ts` — båda `null` tills Anders har
satt värden. **Händelsen slår inte på förrän värdena finns**.

**Följd om spelaren säljer i kväll och korven låg ÖVER gränsen:** inget syns
under kvällen. Efteråt kommer en gästklagan i bokslutet och en notis i
Grythyttans Dagblad. Ryktet sjunker med `FRIDGE_OUTAGE.reputationDrop`
(också flaggat i `balance.ts`).

**Evidens i portfolion under Bedöma** när beslutet stämmer med gränsen:
slänga när korven låg över, sälja när den låg under.

### 2. Leveransen har fel datum

**Flöde:** upptäcks i kylen (bara spelare som tittar ser det). Ingen varning i
sammanfattningen.

**Huvudtext i kylen när partiet öppnas:**
- **sv:** "Lådan är märkt onsdag, men du beställde med datum fredag. Den går
  ut efter morgondagens service."
- **en:** "The box is marked Wednesday, but you ordered it dated Friday. It
  expires after tomorrow's service."

**Val två:**

| nyckel | sv | en | följd |
|---|---|---|---|
| keep | Ta det | Keep it | partiet får den kortare hållbarheten enligt verkligt datum |
| returnLot | Lämna tillbaka | Send it back | leverantören krediterar; inget parti till lagret |

**Följd om spelaren inte hittar partiet och korven säljs efter sitt verkliga
datum:** utgången vara. Inget syns under kvällen. Efteråt: gästklagan i
bokslutet och en notis i Grythyttans Dagblad, som i §1. Ryktet sjunker med
samma `FRIDGE_OUTAGE.reputationDrop`.

### 3. Mögel på ett brödparti

**Flöde:** brödet hittas i **torrförrådet** (inte i kylen). Hela partiet
slängs. Hittas det inte upptäcks det först av en gäst.

**Huvudtext i torrförrådet:**
- **sv:** "Ett av brödpartierna i torrförrådet har grön fläck på ovansidan.
  Allt i den lådan måste gå."
- **en:** "One of the bread batches in the dry store has a green patch on
  top. Everything in that crate has to go."

**Val ett (bekräftelse):**

| nyckel | sv | en | följd |
|---|---|---|---|
| discardAll | Slänga partiet | Throw the batch | hela partiet till svinn, miljöavgift räknas, ekologiskt minus |

**Följd om spelaren inte hittar det i tid:** en gästklagan under kvällen.

- **sv:** "En gäst hittar mögel på brödet."
- **en:** "A guest finds mould on the bread."

Gästen får nöjdheten `MOLD.guestSatisfaction` (0,3 i `balance.ts`). Partiet
blir svinn vid stängning på vanligt sätt.

### 4. Gemensamt

Ingen av händelserna varnar och ingen ger råd. Spelaren ser fakta, och
följderna kommer först efteråt.

## Leverantören

Namnet är *Hyttängens Chark* (k5 §7). Sökning via web (före orderstart)
hittade inget företag med det namnet. Det syns i erbjudande-kortet och i
bokförings-ledgern när spelaren köper kort datum.

## §5 UI — skärmbilder

| D16-bild | 1280×720 | 1024×600 |
|---|---|---|
| 01 Förberedelsen (Lagret + erbjudande) | `390-01-prep-1280x720.png` | `390-01-prep-1024x600.png` |
| 03 Kylen och förrådet (vecka 2) | `390-03-kyl-1280x720.png` | `390-03-kyl-1024x600.png` |
| 04 Kylen första veckan (*Fyll på som i går* låst) | `390-04-kyl-first-week-1280x720.png` | `390-04-kyl-first-week-1024x600.png` |
| 05 Erbjudandet med kort datum | `390-05-offer-1280x720.png` | `390-05-offer-1024x600.png` |
| 06 Bokslutet med kort datum sålt | `390-06-bokslut-sold-1280x720.png` | `390-06-bokslut-sold-1024x600.png` |
| 07 Bokslutet med kort datum slängt | `390-07-bokslut-waste-1280x720.png` | `390-07-bokslut-waste-1024x600.png` |
| 08 Historiken köksprocent | `390-08-historik-kitchen-1280x720.png` | `390-08-historik-kitchen-1024x600.png` |

Bild 02 (ingen utgående) är inte autofångad; motsvarar läget när offer-rollen
blir null och brödet räcker — trivialt att verifiera manuellt i dev-läge.
