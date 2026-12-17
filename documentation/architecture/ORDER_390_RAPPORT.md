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

### Tabellen (efter rollover-buggen rättad)

Full JSON: `frontend/reports/order390/multiday-harness.json`. Körtid 57 min
för 120 tjänstedagar per strategi (20 frön × 6 tjänstdagar/vecka × 4 veckor).
Buggen som dolde svinnet och stale-bread är rättad (truckInventory carriar
över dygnsgränsen; bevis i `order390CarryOrWaste.test.ts`).

| strategi | n | resultat/kväll | Slut | Få kvar (>10) | svinn/kväll | gårdagens bröd/kväll | köksprocent | eko (slut) | SD-sålt | SD-slängt | köpt/kväll |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **kunnig** | 120 | **1 853** | 22 % | 58 % | 6,3 | 9,9 | 45,5 % | 0,536 | 0 | 0 | 43,8 |
| **alltidMax** | 120 | 880 | 0 % | 98 % | 17,4 | 18,6 | 74,2 % | 0,336 | 2,9 | 6,3 | 42,1 |
| **alltidKortDatum** | 120 | 1 430 | 5 % | 70 % | 10,9 | 12,8 | 52,9 % | 0,598 | 4,5 | 3,1 | 37,1 |
| **ignorerande** | 120 | 853 | 0 % | 98 % | 20,6 | 16,0 | 87,4 % | 0,291 | 0 | 0 | 60,0 |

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
  spelaren* — **✅ uppfyllt**: alltidMax 880 < kunnig 1 853; alltidKortDatum
  1 430 < kunnig 1 853.
- *den kunniga spelaren ska ha Slut 10–30 % och Få kvar 30–60 %* —
  kunnig har pctSlut 22 % (inom intervallet), pctFaKvar 58 % (inom
  intervallet, i övre änden).
- *inköpets kostnad för den kunniga spelaren ska vara minst 20 % lägre än
  för den ignorerande* — **✅ uppfyllt**: kunnig 43,8 vs ignorerande 60,0 =
  **27 % lägre**.
- *ingen variant ska vinna på alla mått* — **✅ uppfyllt**: alltidKortDatum
  har högst eko (0,598) men mindre resultat; kunnig har mest resultat;
  ingen dominerar.

### Observationer

- **Gårdagens bröd triggar nu kraftigt.** avgStaleBread 9,9 för kunnig,
  18,6 för alltidMax, 16,0 för ignorerande. Nöjdheten på de portionerna
  × `TRUCK_INVENTORY.staleBreadSatisfaction` (0,85) påverkar ryktet via
  vanliga gäst-mekaniken.
- **Svinnet är nu synligt.** alltidMax 17,4 portioner/kväll, ignorerande
  20,6, alltidKortDatum 10,9, kunnig 6,3. Alla har miljöavgift som bits
  (TRUCK_WASTE.feeShareOfGoods × wastedGoodsSek + pickupFeeSek).
- **Köksprocenten differentierar strategierna.** Målet är 0,35.
  - kunnig 0,455 — nära målet
  - alltidKortDatum 0,529 — något högt
  - alltidMax 0,742 — långt över
  - ignorerande 0,874 — långt över
- **Ekologiskt kapital.** Startar 0,55. Efter 24 dagar:
  - alltidKortDatum 0,598 — lyft av räddad mat övervinner svinn-dropp
  - kunnig 0,536 — kämpar med små carry-svinn
  - alltidMax 0,336 — svinnet drar ner
  - ignorerande 0,291 — mest svinn, inget räddat
- **Reglerna oförändrade.** Enda koddändringen är den tidigare
  rollover-bugfixen (truckInventory carriar över dygnsgränsen) + två nya
  flaggade balance-konstanter för händelsetexterna (FRIDGE_OUTAGE och
  MOLD, båda null tills Anders sätter värden).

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
