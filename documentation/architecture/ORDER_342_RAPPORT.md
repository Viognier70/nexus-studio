# ORDER 342 — värderingen räknar det spelaren bygger (rapport)

*Anders 2026-11-02. Gren `order-342` från main `22c5ca02`.*

**Att avgöra:** frågorna under *Öppet* sist.
- **Svaret på D:** vagnen vinner fortfarande över de skickliga. Mentorn och läsaren slutar i spelets egen ordning på 171 tkr i eget kapital, och den bästa som stannar i vagnen slutar på 213 tkr.
- Enligt ordern tar vi alltså vagnens tak i nästa order.

Alla tal står i `frontend/reports/order342/lokaler.json` och är skrivna av `scripts/order342-jamforelse.mjs` ur harnessens filer (`order296Karnan.test.ts`, 20 frön per rad).
- **Kontroll:** kassan vid säsongens slut är densamma som i ORDER 341 i alla 96 celler (16 spelartyper × 5 lokaler och vagnen). Ordern ändrade måttet och raden om lokalen, inget i spelets tal.

## A. Verksamhetens värde
`strategic/simulation/valuation.ts computeValuation`, i kSEK:

**värde = materiellt + nivån + goodwill − skulden**

Det konstanta golvet från ORDER 049 är borta. Där fick alla 2 196 tkr i nivån T2.

### Nivån
`valuationTier`: T0 för vagnen och T1 för vinbaren och bistron. Utan verksamhet finns ingen nivå.

**Nivåns värde** är den del av klassens startlån som inte är inventarier: `startLoanSek(klass) × (1 − DOWNGRADE.inventoryShareOfStartLoan)`.
- Det är samma uppdelning som nedgraderingen redan använder.
- Startlånet är vad det kostar att komma in i klassen. Halva är inventarier, den andra halvan är platsen, tillstånden och namnet.
- Nivån skrivs inte av.

### Det materiella
Allt skrivs av rakt över `VALUATION.depreciationWeeks` = 24 veckor (`LADDER.refitPaybackWeeks`, samma tid som ombyggnaden betalas av på).
- **Inventarierna:** startlånet × `inventoryShareOfStartLoan`, räknat från dagen klassen nåddes (`ladder.reachedOnDay`).
- **Utrustningen:** köppriset (`EQUIPMENT.priceSek`) från köpdagen.
  - Köpdagen sparas nu i `state.equipmentBoughtOnDay`, satt i `reducer.ts` vid köpet.
  - Vagnens utrustning räknas bara i vagnen.
- **Inredningen i lokalen:** `PREMISES_MOVE.fitOutSek[lokalen]` från inflyttningen. Torget har ingen inredning.
- **Bistrons ombyggnad:** lånets långa del (`loan.longOriginalSek`) från dagen bistron nåddes.
  - Ombyggnaden står alltså både som tillgång och som skuld.
  - Steget till bistron ändrar inte värdet den dagen (test `order342Varderingen.test.ts`).
- **Lagets kontrakt:** som förut.

### Goodwill
**goodwill = veckans resultat efter hyran per månad × `VALUATION.goodwillMonths` (3) × andelen**
- **Veckans resultat:** medel av de senaste kvällarnas resultat (`eveningResults`) × serveringsdagarna, minus hela veckohyran.
  - Det är hela hyran även under de hyresfria introveckorna, eftersom en köpare betalar den.
  - Är veckan en förlust blir goodwill 0.
- **Multipeln 3 månader** är densamma som i ORDER 049 grind 1.
- **Andelen som följer med en köpare** är summan av tre delar, högst 1 (`VALUATION.transferShareMax`):
  - ryktet (`state.reputation`);
  - stamgästerna per kvällens gäster;
  - bokningarna framåt per kvällens gäster.

Förut blev goodwill alltid 0, eftersom löptakten jämförde intäkten med `state.cost`.

### Konstanterna
`VALUATION` och `PREMISES_MOVE.misfitStreakEvenings` står i `balance.ts`. Gruppen pekar på rubriken *Ekonomin*, eftersom speldesignen (`documentation/foundation/`) inte har någon rubrik för värderingen.

### Synlighet
`PlayerPanel.tsx` visar värderingen och nivån, men panelen monteras inte i spelet (samma sak som i ORDER 341).
- **Värderingen syns alltså fortfarande inte för spelaren.** Enligt grundregeln är det ofullständigt, se fråga 3.

### Tester
- `src/sim/__tests__/order342Varderingen.test.ts` A testar nivåerna, avskrivningen, ombyggnaden och utrustningen samt goodwill.
- `src/strategic/simulation/__tests__/m1.test.ts` testar formeln.

## B. Eget kapital och förändringen under säsongen
**Eget kapital = kassan + värdet**, där värdet redan är efter skulden.
- Harnessen sparar eget kapital när säsongen börjar (`meanEquityStart`), när den slutar (`meanEquity`) och förändringen per frö (`meanEquityChange`).
- Den sparar också varje del: `meanEquityParts` med kassa, materiellt, nivå, goodwill, skuld, inventarier, utrustning, inredning, ombyggnad och veckans resultat, samt `meanGoodwillShare`.
- Alla börjar i vagnen med 81 700 kr (`meanEquityStart`), så förändringen och slutvärdet rangordnar lika.

**Spelets egen ordning vid Torget, 20 frön** (`lokaler.json vagnen`, tkr, kassa / eget kapital / förändring):

| Spelartyp | Kassa | Eget kapital | Förändring | Når vinbaren / bistron (av 20) |
|---|---|---|---|---|
| soigne | 353 | 1 357 | +1 275 | 20 / 18 |
| bistro, stjarna | 110 | 272 | +191 | 20 / 16 |
| klok | 93 | 254 | +172 | 20 / 20 |
| enkel | 105 | 221 | +139 | 20 / 18 |
| ignorerarUtbildad | 118 | 213 | +132 | 0 / 0 |
| halva | 112 | 213 | +131 | 0 / 0 |
| ignorerar | 117 | 212 | +130 | 0 / 0 |
| slarvig | 118 | 212 | +130 | 0 / 0 |
| forsiktig | 112 | 203 | +122 | 20 / 8 |
| halvbra | 93 | 179 | +97 | 0 / 0 |
| lasare, mentorn | 79 | 171 | +89 | 20 / 20 |
| mentornVinbar | 46 | 34 | −48 | 20 / 0 |
| per | 38 | 28 | −54 | 20 / 0 |
| rimlig | 30 | 19 | −63 | 20 / 0 |

Läsaren och mentorn ger samma tal i spelets egen ordning och vid Torget. De skiljer sig först i andra lokaler.

**Delarna** (`lokaler.json vagnen.<typ>.parts`, kr):

| | Mentorn (bistro vid Torget) | Slarvig (vagnen) |
|---|---|---|
| Kassa | 77 768 | 118 193 |
| Materiellt | 118 478 (ombyggnaden 87 374) | 26 667 |
| Nivån | 42 090 | 40 000 |
| Goodwill | 121 947 (andel 1) | 26 788 (andel 0,16) |
| Skuld | −189 405 | 0 |

- Ombyggnaden och goodwill räknas nu, men bistrons skuld och den låga kassan väger tyngre vid Torget.
- De som stannar i vinbaren (per, rimlig, mentornVinbar) har vinbarens skuld kvar och lite goodwill, och slutar under starten.

**Alla spelartyper per lokal** (alla tar över vinbaren vecka 2) står i `lokaler.json rows`. Utdrag ur `best` (eget kapital):
- **Bästa lokal:**
  - glashörnet för läsaren (427 tkr), mentorn (303 tkr) och enkel (439 tkr);
  - källaren för klok (328 tkr), stjarna och bistro (309 tkr);
  - Torget för soigne (1 503 tkr).
- **Ingen lokal är bäst för alla** (`goal.noPremisesBestForAll`).
- **Bistrosteget sänker inte längre det egna kapitalet** i någon lokal: mentorn har minst lika mycket som mentornVinbar i alla fem (`goal.bistroNotLowerEquity`). I ORDER 341 sänkte bistron det egna kapitalet överallt.
- **De svaga går i konkurs i alla lokaler** (halva, halvbra, ignorerar, slarvig, 20 av 20), som förut.

## C. Raden om lokalen
**Regeln:** raden kommer överst i kvällens resultat i en lokal, aldrig i vagnen (`village.ts premisesMisfit`). Det finns två skäl:
- **Hyran (`cause: 'rent'`):** veckans första kväll, efter en vecka då kvällarnas resultat inte täckte hyran i samma lokal.
  - `settleWeek` sparar `economy.rentUncovered` med veckan, kvällarnas summa, hyran och lokalen.
  - **Tolkning:** "intäkterna" är kvällarnas resultat före hyran (summan av `eveningResults` under veckan).
  - Under de hyresfria veckorna kommer raden inte.
- **Tre kvällar i rad (`cause: 'streak'`):** kvarterets största gästgrupp valde en annan krog (andelen under `misfitShareBelow`) `PREMISES_MOVE.misfitStreakEvenings` = 3 kvällar i rad, i samma lokal.
  - Räknas i `misfitStreakAfterEvening` efter kvällen (`reducer.ts`, `collapse.ts`), sparas i `economy.misfitStreak`.

Förlustvillkoret från ORDER 341 är borttaget.

**Texten** (`nexusStrings.ts`, sv och en) står i fetstil först, sedan skälet och raden om flytten (`ResultScreen.tsx PremisesMisfitLine`):
- `misfit.rent`: "Förra veckan gav kvällarna {evenings}, och hyran var {rent}."
- `misfit.streak`: "{group} valde en annan krog {n} kvällar i rad."

**Hur ofta raden kommer** (`lokaler.json rows.<typ>.<lokal>.meanMisfits` och `misfitCauses`, kvällar per säsong):

| Spelartyp | Torget | Källaren | Salongen | Glashörnet |
|---|---|---|---|---|
| mentorn | 1,2 (hyran) | 37,4 (i rad) | 0,1 | 37,1 (i rad) |
| läsaren | 1,2 (hyran) | 37,5 (i rad) | 4,1 | 4,5 |
| klok | 1,0 | 37,4 (i rad) | 1,4 | 37,3 (i rad) |
| slarvig | 6 (i rad) | 9 (i rad) | 16 (i rad) | 16 (i rad) |

- **Raden "tre kvällar i rad" kommer nästan varje kväll för de skickliga i källaren och glashörnet**, från vecka 2 (`firstMisfitWeekMedian`). Kvarterets största grupp (studenterna i källaren) väljer en annan krog, fast spelaren tjänar bra där.
  - Raden säger då något sant om kvarteret, men inte att lokalen går dåligt.
  - Se fråga 1.
- Raden om hyran är sällsynt: kvällarna täcker oftast hyran efter introveckorna.

### Sparfilerna
`src/sim/__tests__/order342Sparfil.test.ts`, med `WRITE_REPORTS=1`:
- **Inställning:** vinbaren i källaren från vecka 3, frö 11, spelaren svarar inte på raketerna. Utdata i `reports/order342/sparfiler.json`.
- **`save-lokalen-rad.json`:** dag 18, torsdag vecka 3, efter två kvällar då studenterna valde en annan krog.
- **`save-lokalen-hyran.json`:** dag 36, måndag vecka 6. Vecka 5 gav kvällarna 286 kr mot hyran 9 409 kr.

### I spelarens flöde
I produktionsbygget (`scripts/order342-bilder.mjs`, `reports/order342/bilder.json`) laddas sparfilerna från startskärmen, och kvällen spelas till resultatet. Inga fel på sidan.
- **rad** (`bilder/rad-resultat.png`): "Studenterna valde en annan krog 3 kvällar i rad. Studenterna ville ha annan mat än din: 8 % valde dig. Lokalen passar inte kvarterets gäster. Du kan flytta krogen på morgonen." (`cause: streak`).
- **hyran** (`bilder/hyran-resultat.png`): "Förra veckan gav kvällarna 286 kr, och hyran var 9 409 kr. …" (`cause: rent`).

### Tester
`order342Varderingen.test.ts` C.
- Testet för förlustvillkoret i `order341Vagen.test.ts` är borttaget och ersatt av dessa.

## D. Tabellen med den nya värderingen
`lokaler.json goal`, 20 frön:
- **Klättrarna** (når vinbaren i minst hälften av fröna i spelets egen ordning) slutar på 19–1 357 tkr. Exklusive soigne är det 19–272 tkr.
- **De som stannar i vagnen** slutar på 179–213 tkr.
- **Vagnen vinner över de skickliga** (`truckBeatsSkilled: true`). Under den bästa i vagnen (213 tkr) ligger:
  - forsiktig, läsaren och mentorn, som når bistron;
  - mentornVinbar, per och rimlig, som stannar i vinbaren.
- **I en annan lokal än Torget vinner alla klättrare över vagnen.** Med tvingad övertagning (`vsOwn`) slutar läsaren på 427 tkr i glashörnet och mentorn på 303 tkr, mot 171 tkr i spelets egen ordning.
- **Slutsatsen:** vagnen ger 210 tkr utan risk. Vinbaren och bistron vid Torget ger mindre för de flesta. Enligt ordern tar vi vagnens tak i nästa order.

## Testsviten
Hela sviten kördes ensam.
- **Första körningen:** ett fel. `balance.test.ts` krävde att gruppen `VALUATION` pekar på en rubrik i speldesignen. Rättat till *Ekonomin*.
- **Andra körningen:** grön, 250 testfiler och 2 960 tester, 18 filer och 27 tester överhoppade (rapporterna med `WRITE_REPORTS=1`).
- Typecheck och bygget är gröna.

## Öppet
1. **Raden "tre kvällar i rad" kommer nästan varje kväll** för de skickliga i källaren och glashörnet, fast de tjänar bra där.
   - Ska den bara komma när kvällen också gick sämre än hyran per kväll?
   - Eller en gång per vecka?
   - Eller räcker det att den säger vad som hände?
2. **Goodwill dominerar för soigné** (1 038 tkr, andelen 0,91). Multipeln 3 månader av veckans resultat är från ORDER 049. Är den rätt för en krog som tjänar så mycket, eller ska goodwill ha ett tak?
3. **Värderingen syns inte i spelet,** eftersom `PlayerPanel` inte monteras. Var ska spelaren se verksamhetens värde och eget kapital? Till exempel i veckans avräkning eller i säsongens slut.
4. **Vagnens tak:** vagnen vinner fortfarande över de skickliga vid Torget (D). Vilket tak, och var: kvällens gäster, priset, eller hur länge vagnen får stå vid Torget?
