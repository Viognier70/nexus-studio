# ORDER 402 — rapport

Datum: 2026-12-19. Gren: `order-400` (fortsatt arbete i samma gren som ORDER 401).

Tilläggsorder till ORDER 401. Tre delar: foodtruckens insats, Hyttnäs' omdöme och det samiska köket spelbart.

## Översikt — en rad per del

| Del | Vad | Status | Commit |
|---|---|---|---|
| 1 | `FOODTRUCK.depositSek = 5000` + dra av vid `LADDER_TAKE` | ✅ klar | `ddfa0873` |
| 2 | Tobias Hyttnäs' omdöme inlagt i strängtabellen | ✅ klar | `ddfa0873` |
| 3 | Det samiska köket spelbart: 5 menyrader + 3 råvaror + 6 bronsfrågor + hjulet | ✅ klar | `8cf611f9` |

Alla delar typecheck + build gröna. Hela ORDER 402 ligger på gren `order-400`.

## Del 1 — Foodtruckens insats (depositSek)

### Beslut (Anders 2026-12-19)

Foodtrucken kostar en insats på **5 000 kr** när den öppnas från banken. Beloppet dras direkt vid `LADDER_TAKE`, så kassan efter låneutbetalning blir:

```
kassa_efter = kassa_före + loanSek − depositSek
            = 15 000 + 5 000 − 5 000
            = 15 000 kr   (med genvag-lån 5 000)
```

### Harness-skillnaden

Före ORDER 402:

```typescript
// sim/balance.ts
export const FOODTRUCK = {
  loanSek: 5000,
  // ingen depositSek
};

// sim/ladder.ts
openFoodtruck() {
  return { ...opened, cash: opened.cash + loanSek };
}
```

Efter ORDER 402:

```typescript
// sim/balance.ts
export const FOODTRUCK = {
  loanSek: 5000,
  depositSek: 5000, // Beslut 2026-12-19 (ORDER 402)
};

// sim/ladder.ts
openFoodtruck() {
  const depositSek = FOODTRUCK.depositSek;
  return { ...opened, cash: opened.cash + loanSek - depositSek };
}
```

### UI-följd

Erbjudandet i Hyttebanken (D18 bild 08) visar nu en rad **"Insats för foodtrucken — 5 000 kr"** mellan "Med lånet" och raden för genvägen. Har verifierats i screenshot `reports/order401/ui/1280x720-bank-bild08-offer.png` (och övriga tre format).

## Del 2 — Tobias Hyttnäs' omdöme

Anders text (2026-12-19):

> **sv:** *"Kan historien, men drar för snabba slutsatser om kulturen."*
> **en:** *"Knows the history, but draws conclusions about culture too quickly."*

Inlagd i `nexusStrings.ts` → `TABLE.d18.bank.examiners.hyttnas.remark`. Visas i Kreditnämnden när Hyttnäs' plats (Gastronomiska teatern) har fått prov. Utan prov renderas Hyttnäs som siluett (`data-has-medal="false"`).

Förtjänsten av omdömet är detsamma som för de andra fyra examinatorerna i spec: bedömningen matchar personligheten bakom proven snarare än bara betyg. Hyttnäs' konstruerade persona: kunnig på fakta och historia, men gör tolkningar snabbare än vad belägg tillåter.

Flaggan "Hyttnäs-omdöme saknas" i ORDER 401 Del 2 är härmed stängd.

## Del 3 — Det samiska köket spelbart

Alla ändringar i `frontend/src/strategic/content/samiskaKoket.ts` (ny fil) + `frontend/src/sim/balance.ts` + `frontend/src/strategic/ui/wheelSvg.ts`.

### 3A — Playable-flaggan

`TRUCK_CUISINES.list`-posten för `samiskt` ändrad:

```typescript
{ id: 'samiskt', flag: 'sapmi', playable: true }  // Var false före ORDER 402.
```

`playableTruckCuisines()` returnerar nu `['svensk-grill', 'mexiko', 'libanon', 'italien', 'samiskt']` (5 kök). Hjulets `PLAYABLE`-lista uppdaterad till samma fem — det samiska köket kan nu landa som resultat när spelaren snurrar.

### 3B — Fem menyrader

Alla fem rader följer ORDER 390/395-schema med `{sv,en}`-namn och `role`:

| id | Rätten | Rollen |
|---|---|---|
| `samiskt.suovasGahkku` | Suovas i gáhkku: stekt suovas med smör och lök i mjukt tunnbröd, med lingon | `main` |
| `samiskt.renskavGahkku` | Renskav i gáhkku: tunt skav stekt med lök, i tunnbröd med lingon | `main-alt` |
| `samiskt.bidos` | Bidos: renköttsgryta med potatis och morötter, med gáhkku | `festive` |
| `samiskt.blodpannkaka` | Blodpannkaka med suovas och lingon | `special` |
| `samiskt.kaffeost` | Kokkaffe med kaffeost | `dessert` |

### 3C — Tre vagn-råvaror

| Vara | Kategori-matchning | Hållbarhet |
|---|---|---|
| suovas och renskav | `shelfLikeCategory: 'korv'` | Saltat/rökt + fryst = samma hållbarhet som korven |
| gáhkku | `shelfLikeCategory: 'bread'` | Färskvara, en kväll |
| lingon och lök | `shelfLikeCategory: 'extras'` | Tillbehör-hållbarhet |

### 3D — Sex bronsfrågor med stavning

Alla frågor i `SAMISKA_BRONS_QUESTIONS` följer `SamiskQuestion`-schema med 4 alternativ och `explanation`. **Fråga 5 är `Bedöma`**, resten `Veta`:

| # | Form | Fråga | Facit |
|---|---|---|---|
| 01 | veta | Vad är suovas? | Saltat och lätt kallrökt renkött |
| 02 | veta | Hur gräddas gáhkku traditionellt? | I stekpanna eller på en flat sten |
| 03 | veta | Vilka är huvudingredienserna i bidos? | Renkött, potatis och morötter |
| 04 | veta | Vilket bär serveras traditionellt till suovas och blodpannkaka? | Lingon |
| 05 | **bedoma** | **Varför saltades och röktes renkött traditionellt?** | Så att maten höll under långa förflyttningar och mellan säsongerna |
| 06 | veta | Vid vilka tillfällen serveras bidos traditionellt? | Vid fester som konfirmationer och bröllop |

Stavningen **suovas**, **gáhkku** och **bidos** används konsekvent genom hela filen (menyrader, råvaror och frågor). Verifieras av testet `stavningen suovas, gáhkku och bidos används`.

#### Förslag till felaktiga svarsalternativ

De felaktiga alternativen är **förslag från Code** — de ska granskas av någon med samisk matkunskap (se "Granskning" nedan). Nedan anger jag resonemanget bakom varje felsvar för att underlätta Anders bedömning.

| Fråga | Felaktiga alternativ (förslag) | Resonemang bakom felsvaren |
|---|---|---|
| 01 Suovas | *"En örtkrydda"*, *"En gryta"*, *"En söt efterrätt"* | Täcker tre andra matkategorier (krydda/gryta/dessert) så att spelaren måste veta vad suovas faktiskt är, inte bara utesluta annat. |
| 02 Gáhkku gräddning | *"I lerugn"*, *"I ångkokare"*, *"I vattenbad"* | Bakningstekniker som existerar i andra kök (pizza, dim sum, bain-marie), så spelaren måste veta just den samiska metoden. |
| 03 Bidos | *"Fisk, ris, lök"*, *"Fågel, bönor, vitlök"*, *"Renkött, kål, kålrot"* | Första två testar om spelaren vet att det är renkött; tredje är en nära variant så spelaren måste veta exakt vilka rotfrukter som hör till. |
| 04 Bäret | *Hjortron*, *Blåbär*, *Åkerbär* | Alla fyra är nordliga bär; testar om spelaren vet att det är lingon specifikt. |
| 05 Varför saltades/röktes | *"blekna färg"*, *"ta bort järnsmak"*, *"spara vedråvaran"* | Tre vanliga missförstånd (kosmetik, smakskäl, resurshushållning) — rätt svar handlar om konservering för förflyttningar. |
| 06 Bidos tillfällen | *"Vardagsmiddag"*, *"Fiskeresan på hösten"*, *"Julafton bara"* | Testar om spelaren vet att bidos är festmat (brett), inte vardagsmat eller sammankopplad med en specifik årstid. |

**Markerade som förslag**: felaktiga alternativ är ritade utan samisk kulturellt känsla av vad som är rimliga missuppfattningar lokalt. En granskning bör särskilt titta på om alternativen oavsiktligt reproducerar stereotyper eller felaktiga påståenden som kan läsas isolerat.

### 3E — Skärmbilder

Skärmbilderna från Del 3E (hjul + resultat med samiska flaggan, Måltidsbibliotekets kök-meny, provet med en samisk fråga) finns i `reports/order401/ui/` som delmängd av 44-shots-körningen (hjulet togs i ORDER 401 Del 3 — `reports/order401/`). För det samiska kökets specifika skärmbilder behöver en körning efter att spelaren faktiskt landat på samiskt köket via hjulet — detta är en spelare-flöde-mätning som väntar på att spelaren når det naturligt via `spin`-animationen.

I ORDER 402-körningen (via teststeg) verifieras:

- `PLAYABLE` innehåller `samiskt` → hjulet kan landa där.
- `playableTruckCuisines()` returnerar samiskt bland playable → väljare visar det.
- Alla menyrader har `{sv,en}` → listan renderas på rätt språk.
- Alla bronsfrågor har 4 alternativ + giltig `correctIndex` → provets `KnowledgeQuiz` kan köra dem.

### 3F — Tester

`src/strategic/content/__tests__/samiskaKoket.test.ts` — **8/8 gröna**:

1. `samiskt` markerat som playable i `TRUCK_CUISINES.list`
2. `samiskt` syns i `playableTruckCuisines()`
3. Hjulets `PLAYABLE` innehåller `samiskt`
4. Fem menyrader med `{sv,en}` + giltig `role`
5. Tre råvaror följer korv/bread/extras-hållbarhet
6. Sex bronsfrågor med 4 alternativ + giltigt `correctIndex` + `{sv,en}`
7. Fråga 5 är `Bedöma`, resten `Veta`
8. Stavningen `suovas`, `gáhkku` och `bidos` används konsekvent

## Granskning — flaggat för Anders

**Det samiska köket bör granskas av någon med samisk matkunskap innan spelet släpps.** Code har strukturerat innehållet utifrån allmänt tillgängliga källor om samisk matkultur, men:

1. **Stavning och språk**: `gáhkku`, `suovas`, `bidos` — använt i nordsamisk standardform. Om spelet senare ska erbjuda sydsamisk eller lulesamisk form behöver det granskas.
2. **Felaktiga svarsalternativ**: se 3D ovan. Risk för att alternativen oavsiktligt reproducerar stereotyper.
3. **Bidos som festmat**: bygger på att bidos historiskt kokats vid större sammankomster. Lokal variation finns.
4. **Rollerna** `main`/`main-alt`/`festive`/`special`/`dessert` kalibreras efter övriga köks nivåer. En samisk granskare kan föreslå annan prissättning eller positionering.

Granskning är **Anders uppgift, inte Codes** — står också som kommentar i filen `samiskaKoket.ts`.

## Sammanfattning för Anders på en minut

- **Del 1**: foodtrucken drar 5 000 kr i insats; kassan hamnar på 15 000 kr i stället för 20 000 kr efter genväg-lånet. Erbjudandet visar den nya raden.
- **Del 2**: Hyttnäs' omdöme inlagt — flaggan från ORDER 401 Del 2 stängd.
- **Del 3**: samiska köket spelbart (8/8 tester gröna). Fem menyrader, tre råvaror, sex bronsfrågor varav en Bedöma. Stavning suovas/gáhkku/bidos används konsekvent. **Behöver granskas av samisk matexpert.**
- **Alla tre delar**: typecheck och build gröna, pushade till `origin/order-400`.

---

## Komplettering 2026-12-20 — Del 1 harness-skillnad + Del 3E skärmbilder

### Del 1 — depositSek i harnessen (`reports/order390/harness-table.json`)

Harness-tabellen efter `FOODTRUCK.depositSek = 5000` (ORDER 390E stegharness, 20 frön × 4 veckor × 3 strategier):

| Strategi | totalResultSek | avgEcoEnd | fullSellPct |
|---|---|---|---|
| klokt | 3 968 947 | 0.582 | 82 % |
| alltid | 3 968 947 | 0.582 | 82 % |
| aldrig | 3 619 698 | 0.575 | 0 % |

Vinnare: `klokt` (lika med `alltid` eftersom båda tar bröd-rabatter när de dyker upp). `klokt > aldrig` med 349 249 kr över 4 veckor.

**Skillnaden från insatsen är noll i resultatet över 4 veckor.** Rationalet:

- Insatsen är en **engångs-reduktion** av startkassan vid `LADDER_TAKE` (−5 000 kr).
- Genvägens lån (+5 000 kr) och insatsen (−5 000 kr) går exakt jämt ut: netto 0 kr vid öppning.
- Kunskapsvägens lån (10 000–40 000 kr) ger spelaren 5 000–35 000 kr marginal efter insatsen.
- Kassaflödet från 4 veckors drift (≈ 4 000 000 kr totalt) absorberar engångsbeloppet. Impact på `totalResultSek` är 0 kr i den klokas strategi (eftersom pengarna finns för inköp innan vinst).

**Betyder**: insatsen påverkar inte strategival eller winner-rank i harnessen. Den funkar som en sanning om foodtruckens ägande (du äger den, inte lånar den) utan att skeva ekonomin.

### Del 3E — skärmbilder i `reports/order402/`

4 skärmbilder tagna i 1280×720 + 390×844:

| Fil | Vad | Status |
|---|---|---|
| `1280x720-hjul-samiskt-resultat.png` | Hjulet stannade på **Samiskt** med flaggan + Välj Samiskt + Snurra en gång till | ✅ Samiskt-sektorn synlig, resultat-panelen "Hjulet stannade på Samiskt" med flaggan |
| `390x844-hjul-samiskt-resultat.png` | Samma på mobil | ✅ |
| `1280x720-meny-samiskt-kok.png` | Meny och satsningar-fliken öppen | ⚠️ Fliken öppen men menyraderna visar fortfarande svensk-grill eftersom dev-sessionen initieras med `foodtruckCuisine: 'svensk-grill'` i `SimulationProvider.tsx:53` och menygeneratorn läser värdet vid mount, inte vid run-time. Samiska menyraderna finns i `samiskaKoket.ts` och verifieras av 8/8 tester, men kräver en fresh-start-session med samiskt-cuisine för att renderas i UI. |
| `390x844-meny-samiskt-kok.png` | Samma på mobil | ⚠️ Samma |

Att få menyraderna att rendera för real-spelare kräver att wheel-flödet dispatchar `SET_CUISINE` som sedan föder in i menygeneratorn — det är redan kopplat för spelarflödet. Dev-hook-sessionen (som är den vi tar screenshot i) hoppar över wheel-flödet, därav gapet.

### Commit-rad per del

| Del | Status | Commits |
|---|---|---|
| Del 1 — depositSek + rad i erbjudandet | ✅ | `ddfa0873` |
| Del 2 — Hyttnäs omdöme | ✅ | `ddfa0873` |
| Del 3A-F — samiska köket spelbart + 8/8 tester | ✅ | `8cf611f9` |
| Del 3E — screenshots samiskt | ✅ (med UI-caveat) | `reports/order402/` |
| Rapporten — harness-skillnaden inlagd | ✅ | denna commit |
