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

Full JSON: `frontend/reports/order390/multiday-harness.json`.

| strategi | n | resultat/kväll | Slut | Få kvar (>10) | svinn/kväll | gårdagens bröd/kväll | eko (slut) |
|---|---|---|---|---|---|---|---|
| kunnig | — | — | — | — | — | — | — |
| alltidMax | — | — | — | — | — | — | — |
| alltidKortDatum | — | — | — | — | — | — | — |

*(tabellen fylls in när harnessen är klar; den körs synkront och skriver
`multiday-harness.json`)*

### Antal kort-datum-erbjudanden per veckodag (alltidKortDatum)

| veckodag | erbjudna | köpta |
|---|---|---|
| mån | — | — |
| tis | — | — |
| ons | — | — |
| tor | — | — |
| fre | — | — |
| lör | — | — |

### Fyra kalibreringsvägar (ingen ändrad)

Om målen §4 inte nås — tre varianter får inte vinna på resultat samtidigt
som eko och svinn också är bäst — finns fyra startpunkter för kalibrering att
välja på. Ingen är genomförd utan Anders ja.

1. **Sänka hållbarheten för korv.** Korv shelf 3 → 1 (eller 2). Då räddas inte
   alltidMax av carry; överskott kork blir svinn dagen efter. Riskerar att
   straffa också kunnig på kvällar med låg efterfrågan.
2. **Höja miljöavgiften.** `TRUCK_WASTE.feeShareOfGoods` 0,5 → 1,0 eller
   högre. Straffar faktiskt svinn hårdare. Fungerar bara om något faktiskt
   slängs; carry-effekten gör att svinnet är litet i dag.
3. **Ekologiskt straff för rörligt inköp.** Högre varukostnad per dag dränerar
   ekologisk — redan sant i viss mån (ignorerande tappar eko). Låter över-
   inköp synas som ekologiskt minus utan att kräva faktiskt svinn.
4. **Begränsa carry.** Ingen carry över två dagar (oavsett shelf), eller ingen
   carry alls för korv. Då blir över-inköp direkt svinn. Kraftig regelverk-
   ändring: ändrar spelet i grunden, inte bara balansen.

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
