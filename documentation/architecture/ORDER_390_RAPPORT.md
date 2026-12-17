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

### Tabellen

Full JSON: `frontend/reports/order390/multiday-harness.json`. Körtid 51 min
för 120 tjänstedagar per strategi (20 frön × 6 tjänstdagar/vecka × 4 veckor).

| strategi | n | resultat/kväll | Slut | Få kvar (>10) | svinn/kväll | gårdagens bröd/kväll | eko (slut) | SD-sålt/kväll | köpt/kväll |
|---|---|---|---|---|---|---|---|---|---|
| **kunnig** | 120 | **2 941** | **28 %** | 58 % | 0,0 | 0,0 | **0,698** | 0,0 | 64,5 |
| **alltidMax** | 120 | **3 032** | 0 % | **99 %** | 0,1 | 0,0 | **0,947** | 6,8 | 75,0 |
| **alltidKortDatum** | 120 | **3 026** | 16 % | 74 % | 0,1 | 0,0 | **0,947** | 6,8 | 64,5 |

### Antal kort-datum-erbjudanden per veckodag (alltidKortDatum, 20 frön × 4 v)

| veckodag | erbjudna | köpta | andel av dagar |
|---|---|---|---|
| mån | 16 | 16 | 20 % |
| tis | 10 | 10 | 13 % |
| ons | 6 | 6 | 7,5 % |
| tor | 4 | 4 | 5 % |
| fre | 5 | 5 | 6 % |
| lör | 0 | 0 | 0 % |

Mönstret följer `SHORT_DATE.offerChance`: måndag är leverantörens
överflödsdag och kommer oftast.

### Observationer

- **Målen §4 inte nådda.** Spec: "alltid max och alltid köpa kort datum ska
  båda tjäna mindre än den kunniga spelaren". I denna körning:
  - alltidMax tjänar **mer** än kunnig (+91 kr/kväll, +3,1 %).
  - alltidKortDatum tjänar **mer** än kunnig (+85 kr/kväll, +2,9 %).
  - Rapporteras och stannar enligt §4 "rapportera och stanna".
- **Kunnig har LÄGST ekologiskt kapital (0,698 vs 0,947).** Oväntat: när
  kunnig springer ut (pctSlut = 28 %) sjunker ekologiskt via gäster som blir
  utan, inte via svinn. alltidMax och alltidKortDatum har inga pctSlut-dagar
  (eller färre) och når maxläge 0,947. Så **över-inköp straffas inte** — det
  belönas ekologiskt eftersom alla gäster serveras.
- **pctFaKvar är inverterat:** alltidMax har 99 % dagar med > 10 portioner
  över vid stängning, kunnig 58 %. Inventory-carry fångar upp detta.
- **Gårdagens bröd: 0 överallt** — mekaniken (`staleBreadServed`,
  nöjdhet × `TRUCK_INVENTORY.staleBreadSatisfaction` 0,85) triggar aldrig.
  Trolig orsak: shelf 1 bröd går ut redan kväll + 1, dvs *samma kväll* som
  det måste säljas, och FIFO säljer det först. Det *blir* aldrig bröd
  "köpt igår" som säljs — det blir svinn (settleTruckWaste) om något. För
  att testa stale-bread-regeln krävs inköp på två dagar följda av
  under-sälja så bröd faktiskt bärs över.
- **Svinn nästan noll överallt.** alltidMax köper 75/kväll, serverar 50-70,
  och avgWastedPortions = 0,1. Resten bärs som carry — mest korv (shelf 3)
  och tillbehör (shelf 7).
- **alltidKortDatum = alltidMax ekonomiskt och ekologiskt**, men
  alltidKortDatum köper 64,5 portioner i grundinköp och får ytterligare
  10-20 från kort-datum-erbjudanden. Netto-inköp liknande 75. Effekten av
  "köp alltid kort datum" är att man alltid når alltidMax-läget utan att
  betala ordinarie pris.

### Fyra kalibreringsvägar (ingen ändrad)

Harnessen visar att alltidMax och alltidKortDatum tjänar lika mycket som
kunnig (faktiskt litet mer), och att kunnig har LÄGST ekologiskt kapital
eftersom den springer slut (pctSlut 28 %). Fyra startpunkter finns:

1. **Sänka hållbarheten för korv.** Korv shelf 3 → 1 (eller 2). Då räddas
   inte alltidMax av carry — korv som köps idag men inte säljs blir svinn
   dagen efter. Just nu överlever korven för länge. Risken är att träffa
   också kunnig på kvällar med låg efterfrågan.
2. **Höja miljöavgiften.** `TRUCK_WASTE.feeShareOfGoods` 0,5 → 1,0. Hårdare
   straff för faktiskt svinn. Men harnessen visar svinn = 0,1 port/kväll —
   avgiften biter inte eftersom inget slängs i praktiken (carry räddar).
3. **Ekologiskt straff för rörligt inköp i stället för pctSlut.** Just nu
   dräneras eko när gäster blir utan (kunnig: 0,698). Byta regel: höj eko
   när man köper nära prognosen (lågt rörligt inköp per gäst = mindre
   ekologisk fotavtryck). Då skulle alltidMax (75/kväll) dräneras i stället
   för belönas. Ändrar spelets filosofi: "ekologiskt mäter inköpsvolym,
   inte om kön serverats".
4. **Begränsa carry.** Ingen carry för bröd (shelf 0 i stället för 1), eller
   ingen carry alls över en dag. Då blir över-inköp direkt svinn, och
   alltidMax tappar sin fördel. Kraftig regelverk-ändring: ändrar spelet i
   grunden, inte bara balansen.

### Varför gårdagens bröd aldrig triggas

Beslut 5 §1 säger att bröd som säljs kvällen efter inköpet ger lägre
nöjdhet (`TRUCK_INVENTORY.staleBreadSatisfaction` 0,85). Harnessen visar
`avgStaleBread = 0` för alla strategier. Två möjliga orsaker:

- Bröd shelf = 1 betyder lastEvening = day + 1. Efter END_SERVICE på
  inköpskvällen går detektionen `l.boughtOn < day`. Nästa morgon är day+1,
  så inköpskvällens bröd är "gårdagens". MEN: kvällen efter köps ett nytt
  parti som också har boughtOn = day+1 — FIFO väljer brödet med lägst
  `lastEvening`, dvs gårdagens parti (lastEvening = day+1 = today) först.
  Så gårdagens bröd *bör* säljas först. Men harnessen ser 0.
- Möjligt att gårdagens bröd går till svinn (settleTruckWaste) innan det
  hinner säljas. Om servicen stänger och brödet inte sålts, körs
  settleTruckWaste som rensar lots med lastEvening ≤ day. Allt gårdagens
  bröd utsorteras — ingen chans att säljas följande kväll.

Testet mäter reglerna rätt — regeln triggar aldrig i spelets nuvarande
flöde. För att mäta stale-bread måste vi skapa en strategi som
bokstavligen *köper bröd dag D och säljer det dag D+1*, inte tidigare.
Med shelf 1 innebär det att köpa för två dagar framåt och under-sälja
dag 1 — vilket kunnig inte gör (fillToTarget matchar prognosen).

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
