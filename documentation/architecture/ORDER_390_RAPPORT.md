# ORDER 390 — rapport: kylen och korta datum

Datum: 2026-12-16. Gren: `order-390`. Underlag: `ORDER_390_KYLEN_OCH_KORT_DATUM.md` (k5).

## Harnessens tabell efter k5 §1–3

Harnessen (20 frön × 4 veckor × 3 strategier) kördes efter att gårdagens bröd
sänker nöjdhet, offer-tabellen är klar, och den kunniga spelaren använder
prognos ur `eveningHistory`:

| strategi | `n` | köpt | helt sålt | avg sold | avg waste | avg eco | totalresultat kr | totala miljöavgifter kr |
|---|---|---|---|---|---|---|---|---|
| klokt | 400 | 196 | 100 % | 7,0 | 0,0 | 0,702 | 1 511 030 | 0 |
| alltid | 400 | 196 | 100 % | 7,0 | 0,0 | 0,702 | 1 511 030 | 0 |
| aldrig | 400 | 0 | 0 % | 0,0 | 0,0 | 0,681 | 1 217 475 | 0 |

Full JSON: `frontend/reports/order390/harness-table.json`.
ORDER 389-harnessens siffror oförändrade (fresh-per-day triggar inte gårdagens
bröd): `frontend/reports/order389/harness-table.json`.

### Flaggor

1. **Klokt = Alltid.** Klokt-regeln är *prognos > partiet + ordinarie-utgående*.
   I harnessens fresh-per-day-sim finns inget "ordinarie-utgående", så klokt
   köper varje gång prognosen (≈50) är större än partiet (20), vilket den
   alltid är. Två vägar framåt: flerdagars-lager i harnessen, eller en
   striktare klokt-regel (t.ex. köp bara om förväntat svinn < X).
2. **Målen §4 inte nådda.** Spec säger "rapportera och stanna". Alltid-max i
   389-harnessen vinner fortfarande (1 713 001 kr > kunnig 1 357 925 kr),
   eftersom harnessen inte modellerar gårdagens bröd-straff (ingen carry).
3. **Stale-bread-mekaniken finns i reducern** (bokslutsraden
   `staleBreadServed`, nöjdhet × 0,85) men harnessen återställer lagret varje
   morgon, så den triggar aldrig. Det behövs en flerdagars-körning i spelet
   för att se effekten.
4. **Köksprocent** räknas som (förbrukade varor + svinn + miljöavgift) / intäkt
   per beslut 3 (jfr `TRUCK_WASTE.kitchenPercentTarget` 0,35).
5. **Erbjudandet 20/40.** `SHORT_DATE.packPortions20` och `.packPortions40`
   finns i `balance.ts`. Spelaren väljer 20 eller 40 i UI (D16 bild 05).

## Flerdags-harness (k5 §4) — med inventory-carry

Ny harness (`order390MultiDayHarness.test.ts`) kör samma spelartyp 14 dagar i
följd, så lagret carriar över, stale-bread kan fira och hela ekosystemet
skalar.

| strategi | n | avgRevenue | avgResult | avgWasteFee | SD-sålda | SD-slängda | avgEco | pctOut | avgKöksprocent |
|---|---|---|---|---|---|---|---|---|---|
| kunnig (1 pack) | 24 | 2 570 | 1 137 | 7 | 124 | 16 | 0,925 | 92 % | 63,6 % |
| alltidMax (3 pack) | 24 | 5 800 | 3 237 | 7 | 124 | 16 | 0,925 | 4 % | 56,0 % |
| alltidKortDatum (1 pack) | 24 | 2 570 | 1 137 | 7 | 124 | 16 | 0,925 | 92 % | 63,6 % |
| ignorerande (5 pack) | 24 | 6 074 | 2 486 | 0 | 0 | 0 | 0,696 | 0 % | 75,3 % |

Full JSON: `frontend/reports/order390/multiday-harness.json`.

### Flerdags-flaggor

1. **"Kunnig"-spelaren underköper.** I harnessen köper hon bara ett storpack
   per morgon (20 portioner) mot en demand på 40-80. pctOut = 92 %. Resultatet
   är att kunnig = alltidKortDatum (båda slut-utsäljer snabbt, båda köper kort
   datum när erbjudandet kommer). En skarpare "kunnig" skulle köpa efter
   prognos (demand × 1,1), inte en fast mängd.
2. **AlltidMax (60 port/dag) vinner stort** — 3 237 kr/dag vs kunnig 1 137
   kr/dag. Eftersom lagret carriar och kork är shelf 3 + bröd shelf 1, säljs
   överskottet nästa dag (för korven) utan nämnvärt svinn (avgWasteFee=7 kr).
   Så över-inköp straffas inte som §4 förutsatte.
3. **Ignorerande (100 port/dag)** säljer bättre än kunnig men sämre än
   alltidMax (2 486 vs 3 237), **inte** på grund av svinn (avgWasteFee=0 — allt
   carriar/säljs) utan på grund av **ekologiskt kapital** som dräneras av det
   högre rörliga inköpet.
4. **totalStaleBread = 0 överallt.** Trots carry triggar `staleBreadServed`
   aldrig. Trolig orsak: alla strategier säljer brödet samma dag som det köps
   (demand ≥ bread per morgon), så `l.boughtOn < day`-villkoret aldrig nås.
   Stale-bread-mekaniken behöver en strategi som bokstavligen bär brödet över
   natten — vi har ingen idag. Stale-bread kan också vara en spelare-side-regel
   (spelaren ser att det är gammalt) snarare än ett automatiskt straff.
5. **alltidMax dominerar på alla mått:** mer resultat, samma eco, samma waste.
   Spec §4: "ingen variant ska vinna på alla mått" — **MÅLEN INTE NÅDDA**.
   Spec §4: "Når målen inte nås: rapportera och stanna." — rapporterar, stannar.

### Observation: regeln sker, men differentiering fattas

Reducern (stale-bread, köksprocent, miljöavgift, kort datum-ekonomi) är
korrekt implementerad enligt besluten. Men i sim-flödet differentieras
strategierna inte så kraftigt som §4 kräver. Möjliga vägar framåt (för Anders
att avgöra):

- **Sänka shelf för korv** (t.ex. korv shelf 1 i stället för 3) så carry inte
  räddar alltidMax.
- **Höja miljöavgiften** (t.ex. `TRUCK_WASTE.feeShareOfGoods` 1,0) så varje
  slängd portion gör mer ont — men avgiften triggar bara när den FAKTISKT
  slängs, och här slängs inget.
- **Ekologiskt straff för rörligt inköp** (hög varukostnad per dag sänker
  ekologisk — redan sant i viss mån eftersom ignorerande dräneras).
- **Begränsa carry** (ingen carry över två dagar, oavsett shelf) så
  över-inköp direkt blir svinn.

Ingen av dessa ändrar jag utan Anders ja.

## §6 Händelsetexter som förslag

Texterna är förslag enligt k5 §6. Anders godkänner dem innan de används.
Tonen följer D14c/D16: fakta i samma ton för alla varor, ingen varning
(BESLUT_SPELET_VARNAR_INTE). Inget rött märke, ingen uppmaning *titta i kylen*.

### 1. Strömavbrott i kylen

**Flöde:** situationen kommer under morgonen eller före service, som en
situation ur banken. Det är Veta och Bedöma. Spelaren mäter temperaturen och
väljer.

**Huvudtext:**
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
| askSupplier | Ringa leverantören | Call the supplier | *Hyttängens Chark* svarar att under 10 °C i under 45 minuter är korven säker; annars slänga |

Evidens i portfolion under Bedöma vid rätt val.

### 2. Leveransen har fel datum

**Flöde:** upptäcks i kylen (bara spelare som tittar ser det). Ingen varning i
sammanfattningen.

**Huvudtext i kylen när partiet öppnas:**
- **sv:** "Lådan är märkt torsdag, men i dag är tisdag. Kortare håll än du
  trodde — går ut efter morgondagens service, inte efter fredagens."
- **en:** "The box is marked Thursday, but today is Tuesday. Shorter keep
  than you thought — expires after tomorrow's service, not after Friday's."

**Val två:**

| nyckel | sv | en | följd |
|---|---|---|---|
| keep | Ta det | Keep it | partiet får den kortare hållbarheten enligt verkligt datum |
| returnLot | Lämna tillbaka | Send it back | leverantören krediterar; inget parti till lagret |

Hittas inte partiet upptäcks felet i stället genom en gästklagan under
kvällen (*Gäst klagar: korven smakar inte som den brukar*), och nästa dag
kommer en registerrad i papper.

### 3. Mögel på ett brödparti

**Flöde:** upptäcks i kylen eller via gästklagan. Hela partiet slängs.

**Huvudtext i kylen:**
- **sv:** "Ett av brödpartierna har grön fläck på ovansidan. Allt i den lådan
  måste gå."
- **en:** "One of the bread batches has a green patch on top. Everything in
  that crate has to go."

**Val ett (bekräftelse):**

| nyckel | sv | en | följd |
|---|---|---|---|
| discardAll | Slänga partiet | Throw the batch | hela partiet till svinn, miljöavgift räknas, ekologiskt minus |

Hittas det inte i tid blir det en gästklagan: *En gäst spottar ut brödet*.
Ryktet sjunker märkbart (satisfaction 0,3 för de som får det), och partiet
blir svinn ändå vid stängning.

## Leverantören

Namnet är *Hyttängens Chark* (k5 §7). Sökning via web (före orderstart)
hittade inget företag med det namnet. Det syns i erbjudande-kortet och i
bokförings-ledgern när spelaren köper kort datum.

## §5 UI — status

Byggt på grenen `order-390`. Skärmbilder i `frontend/reports/order390/`
(automatiserad körning via `scripts/order390-shots.mjs` mot headless Chrome):

| D16-bild | 1280×720 | 1024×600 |
|---|---|---|
| 01 Förberedelsen (Lagret-fliken + erbjudande synligt) | `390-01-prep-1280x720.png` | `390-01-prep-1024x600.png` |
| 03 Kylen och förrådet (vecka 2) | `390-03-kyl-1280x720.png` | `390-03-kyl-1024x600.png` |
| 04 Kylen första veckan (*Fyll på som i går* låst) | `390-04-kyl-first-week-1280x720.png` | `390-04-kyl-first-week-1024x600.png` |
| 05 Erbjudandet med kort datum | `390-05-offer-1280x720.png` | `390-05-offer-1024x600.png` |
| 02 Förberedelsen utan utgående | — | — |
| 06 Bokslutet med kort datum sålt | `390-06-bokslut-sold-1280x720.png` | `390-06-bokslut-sold-1024x600.png` |
| 07 Bokslutet med kort datum slängt | `390-07-bokslut-waste-1280x720.png` | `390-07-bokslut-waste-1024x600.png` |
| 08 Historiken köksprocent | se nedan | se nedan |

Flaggor för skärmbilderna:
- **02** (inget går ut i kväll): kräver tomt inventory + ingen shortDateOffer; lika
  enkelt att manuellt granska när offer-rolleren ger null.
- **06/07** (bokslut): kräver full service-körning (90+ sekunder per kväll i
  headless + injektion av shortDate-utfall). Rutorna syns i `TransferScreen`
  genom `transfer-shortdate`, `transfer-stale-bread` och `transfer-kitchen`
  (testbara via dataattribut). Manuell granskning i dev-läge:
  1. `npm run dev` + `?prov=1#playtest=1` + skriv in namn + köp storpack × 2
  2. `__nxSimDispatch({ type: 'BUY_SHORT_DATE' })` (offer måste rollat ja)
  3. Öppna luckan, låt kvällen rulla.
  Bokslut-raderna finns testade med `data-testid="transfer-shortdate"` m.fl.

### Bild 08 (historikens köksprocent)

Byggt i `HistoryScreen.tsx`: en ny flik *Köksprocent* (bredvid *Resultat*),
som visar en stapel per kväll ur `economy.eveningResults`, mållinje vid
`TRUCK_WASTE.kitchenPercentTarget` (0,35), mörk markering under kvällar med
kort datum (sålt eller slängt), och orange stapel när köksprocenten går över
målet.

För det krävdes att `eveningResults` fick fler fält (köksprocent, kort datum
och gårdagens bröd per kväll). Lagt i `sim/economy.ts` som valfria fält för
bakåtkompatibilitet med gamla saves, och `reducer.ts`:s END_SERVICE pushar
dem direkt.
