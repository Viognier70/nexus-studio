# ORDER 341 — rätt mått och en väg ut (rapport)

*Anders 2026-10-23. Gren `order-341` från main `58ea3419`.*

**Att avgöra:** frågorna under *Öppet* sist. Den viktigaste är fråga 1: måttet eget kapital kan inte avgöra B, eftersom värderingen inte räknar det spelaren bygger.

## Rättelse till ORDER 340
I ORDER 340:s rapport står det att ombyggnaden "amorteras inom säsongen". Det stämmer inte.
- Lånen amorteras inte under säsongen (`balance.ts RISK.amortiseDuringSeason: false`). Bara räntan betalas.
- Ombyggnaden och inredningen kostade alltså i kassan bara räntan, och skulden stod kvar vid säsongens slut.
- Det är just det som eget kapital nu visar.

## A. Eget kapital
- **Måttet:** harnessen (`order296Karnan.test.ts`) räknar vid säsongens slut kassan och verksamhetens värde enligt `valuation.ts computeValuation`.
  - Värdet räknas i kSEK och räknas om till kronor.
  - Varje del sparas för sig: `meanEquityParts` med kassan, det materiella, goodwill, skulden och värdet.
- **Konflikt med ordertexten, flaggad:** ordern säger "kassa + verksamhetens värde enligt valuation.ts − lån". Men `computeValuation` drar redan av lånet: `value = tangible + goodwill − debt`.
  - Jag räknar därför eget kapital som kassan plus värdet, så att lånet dras en gång.
  - Delarna står var för sig i utdatan, så det andra sättet går att räkna fram ur samma filer.
- **Vad värderingen innehåller i dag:**
  - **Det materiella är en konstant**, 2 196 000 kr för alla spelartyper i alla lokaler. Värderingen är från ORDER 049 och använder alltid nivån T2, med lokal, inredning och lager för en restaurang. Den känner inte till foodtrucken, vinbaren, bistron eller lokalerna.
  - **Goodwill är 0** i körningarna. Löptakten (`monthlyNetRunRate`) jämför intäkten med `state.cost` per dag, och den blir inte positiv.
  - **Skillnaden i eget kapital mellan två rader är därför kassan minus skulden.** Det som byggs, alltså ombyggnaden till bistro och inredningen i en lokal, räknas bara som skuld, aldrig som värde.
  - Värderingen visas inte heller i spelet: `PlayerPanel.tsx` monteras inte längre.
- Inget annat är ändrat i A.

## B. Bistrons ombyggnad över längre tid
- **Ombyggnaden är lånets långa del** (`economy.ts LoanState.longOriginalSek`, `longPrincipalSek`, `longWeeksLeft`; `ladder.ts takeOffer`).
  - Den betalas av över 24 veckor (`LADDER.refitPaybackWeeks`), längre än säsongens 8.
  - Räntan sprids över samma tid (`dailyInterestSek`), och amorteringen gör det också när den slås på (`settleWeek`).
  - Eftersom lånen inte amorteras under säsongen ändrar det bara räntan, så att en tredjedel av ombyggnadens ränta betalas under säsongen.
  - Test: `src/sim/__tests__/order341Vagen.test.ts` B.
- **Notan 1,25 prövades** (20 frön, alla tar över vinbaren vecka 2; `reports/order341/notan125/`, `notan135/`, och `lokaler.json` notan).
  - Mentorn med bistron jämförs med mentorn som stannar i vinbaren, och varje cell visar kassa / eget kapital i kronor:

| Lokal | Bistro, nota 1,25 | Bistro, nota 1,35 | Stannar i vinbaren | Skulden: bistro / vinbar |
|---|---|---|---|---|
| Torget | 48 892 / 2 075 684 | 60 524 / 2 087 316 | 37 288 / 2 148 284 | 168 360 / 84 180 |
| Källaren | 102 052 / 2 082 779 | 120 116 / 2 100 843 | 100 465 / 2 186 445 | 214 405 / 109 180 |
| Källaren med AW | 93 025 / 2 073 751 | 112 733 / 2 093 459 | 84 829 / 2 170 814 | 214 405 / 109 180 |
| Salongen | 76 678 / 2 037 386 | 99 772 / 2 060 481 | 60 694 / 2 126 658 | 234 405 / 129 180 |
| Flygeln | 97 203 / 2 062 924 | 125 348 / 2 091 069 | 58 828 / 2 129 804 | 229 405 / 124 180 |

- **Resultatet:**
  - Med notan 1,25 sänker bistrosteget mentorns egna kapital i alla fem lokalerna, så enligt ordern står notan kvar på 1,35.
  - Med 1,35 ökar bistron kassan överallt men sänker också det egna kapitalet i alla fem.
  - Skälet är att ombyggnaden lägger 84 000–105 000 kr på skulden, medan värderingen inte räknar bistron som något värt mer än vinbaren.
  - Med 1,35 ligger bistron 39 000–86 000 kr under vinbaren i eget kapital. Flygeln ligger närmast, och källaren längst ifrån. Se *Öppet* 1.

## C. Flytta igen
- **Flytten:** på morgonen kan krogen flyttas till en annan lokal (`MOVE_PREMISES`, `ladder.ts movePremises`).
  - Det går med vinbaren och bistron, inte foodtrucken, och inte under ombyggnaden.
  - Lokalvalet är detsamma som vid övertagandet (`PremisesPicker`), med hyran, inredningen och folket på torget.
  - Inredningen betalas som vid övertagandet och läggs på lånet. Tillbaka till Torget kostar ingenting, eftersom Torget redan är inrett.
  - Stamgästerna följer med, och `economy.moves` räknar flyttarna.
  - Kortet "Lokalen" står på morgonen (`business/PremisesMove.tsx`): "Krogen står i …", knappen Flytta krogen och lokalvalet med Flytta hit.
  - Krogen syns i den nya lokalens hus, eftersom scenen monteras om när lokalen byts (`StrategicApp.tsx`).
- **Varför lokalen inte passar:** överst i kvällens resultat, under rubriken, står en rad när två saker gäller (`village.ts premisesMisfit`, `PREMISES_MOVE.misfitShareBelow`, `ResultScreen.tsx PremisesMisfitLine`):
  - kvällen gick med förlust, enligt kvällens pengar i resultatet (`day.transfer.resultSek`);
  - kvarterets största gästgrupp valde en annan krog, och spelaren i mindre än 25 % av fallen.
  - Villkoret med förlusten kom till efter mätningen. Utan det kom raden nästan varje kväll i källaren och Flygeln för nästan alla spelartyper (`reports/order341/lokaler`, `meanMisfits` i rows).
  - Det gällde också dem som tjänade mest just i källaren: studenterna valde pizzerian för priset, men krogen fyllde rummet med de andra gästerna.
  - Med "rummet kändes tomt" som villkor i stället kom raden 15–32 kvällar i källaren (`passar-tomt/`). Med det villkoret flyttade mentorn och den rimliga och förlorade på det (`flytt-tomt/`).
  - Skälet är detsamma som i raderna om vart gästerna gick: "Studenterna tyckte notan var för hög: 12 % valde dig", eller att de gick dit ryktet var bättre, ville ha annan mat, frågade efter fler medaljer eller inte tyckte att helheten höll.
  - Under raden står "Lokalen passar inte kvarterets gäster. Du kan flytta krogen på morgonen."
  - Raderna står på svenska och engelska.
  - Test: `order341Vagen.test.ts` C. En kväll med förlust och en nota långt över studenternas plånbok i källaren ger studenterna och priset. En kväll med vinst ger ingen rad.
- **Hur ofta raden kommer,** i genomsnitt antal kvällar per säsong av omkring 42 (`reports/order341/passar/`, 4 frön, `lokaler.json` passar):
  - Den slarviga, den halva, den halvbra och de som ignorerar: 13–22 kvällar i lokalerna, och redan vecka 2.
  - Soigné i källaren: 18 kvällar.
  - Mentorn, den kloka, den som läser kvarteret, den rimliga och per: högst 4,5 kvällar i någon lokal.
  - Vid Torget kommer raden nästan aldrig, utom för den slarviga (12 kvällar).
- **En väg ut, mätt** (`reports/order341/flytt/`, 20 frön, `lokaler.json` flytt). Spelaren börjar i källaren och flyttar till Torget morgonen efter tre sådana kvällar i rad (`KARNAN_MOVE_AFTER=3`):

| Spelartyp i källaren | Flyttade (säsonger, medianvecka) | Kassa / eget kapital, flyttar | Kassa / eget kapital, stannar |
|---|---|---|---|
| soigne | 20, vecka 2 | 421 915 / 2 399 814, 0 stängda | −218 914 / 1 867 906, 20 stängda |
| slarvig | 20, vecka 2 | −72 379 / 2 014 441, 20 stängda | −97 391 / 1 989 429, 20 stängda |
| mentorn | 0 | 120 116 / 2 100 843 | samma |
| rimlig | 0 | 68 436 / 2 155 095 | samma |

  - Flytten räddar soigné.
  - Den slarviga förlorar mindre men går ändå omkull.
  - Mentorn och den rimliga, som har det bra i källaren, får ingen rad som säger åt dem att flytta.
- **Spelarens flöde i produktionsbygget** (`scripts/order341-bilder.mjs`, `reports/order341/bilder.json`, inga fel på sidan):
  - Sparfilen är måndag i vinbaren vid Torget. Lokalen öppnas, Flygeln väljs och Flytta hit trycks (`TILL=glashornet`).
  - Lokalen gick från Torget till Flygeln, inredningen var 40 000 kr, och kortet sa "Krogen står i Flygeln. Krogen flyttade hit i dag."
  - Rummet stod i Flygeln vid Z. Bilder: `bilder/flytt-val.png` (lokalvalet), `flytt-morgon.png` och `flytt-krogen.png`.
  - Kvällen gick genom sopbilen, överföringen och resultatet.
  - **Raden om lokalen kom inte i spelarens flöde.** Höginkomsttagarna, kvarterets största grupp, valde krogen till 12 %, men kvällen gick med vinst (`evening.where`).
  - Samma sak i källaren: studenterna valde krogen till 29 %, och kvällen gick med vinst.
  - Raden är alltså prövad i testet och i harnessen, men inte sedd i en kväll i webbläsaren. En sparfil med en förlustkväll i fel kvarter behövs för det.

## D. Mätningen
Som i ORDER 340: alla 16 spelartyper i fem rader, 20 frön. Alla tar över vinbaren vecka 2 (`scripts/order340-lokaler.sh`, `order341-jamforelse.mjs`, `reports/order341/lokaler.json` rows).

Kassa / eget kapital vid säsongens slut, i tusental kronor. Antalet stängda säsonger av 20 står inom parentes, och det bästa per spelartyp och mått är fett.

| Spelartyp | Torget | Källaren | Källaren med AW | Salongen | Flygeln |
|---|---|---|---|---|---|
| bistro | 102 / **2 155** | 116 / 2 139 | 91 / 2 146 | **121** / 2 103 | 115 / 2 102 |
| enkel | 92 / 2 097 | 145 / 2 125 | 135 / 2 115 | 122 / 2 081 | **169** / **2 134** |
| forsiktig | 100 / **2 158** | **109** / 2 132 | 95 / 2 155 | 109 / 2 096 | 107 / 2 084 |
| halva | −50 / **2 062** (20) | −44 / 2 043 (20) | **−44** / 2 043 (20) | −49 / 2 018 (20) | −54 / 2 018 (20) |
| halvbra | **−25** / **2 086** (20) | −32 / 2 055 (20) | −34 / 2 053 (20) | −29 / 2 038 (20) | −40 / 2 032 (20) |
| ignorerar | −59 / **2 053** (20) | **−47** / 2 040 (20) | −48 / 2 039 (20) | −63 / 2 004 (20) | −61 / 2 011 (20) |
| ignorerarUtbildad | −10 / **2 102** (12) | **−8** / 2 078 (14) | −15 / 2 071 (18) | −22 / 2 045 (18) | −45 / 2 027 (20) |
| klok | 93 / **2 104** | 105 / 2 091 | 85 / 2 102 | **117** / 2 078 | 113 / 2 079 |
| lasare | 61 / 2 087 | 113 / 2 093 | 113 / 2 093 | 151 / 2 112 | **197** / **2 162** |
| mentorn | 61 / 2 087 | 120 / **2 101** | 113 / 2 093 | 100 / 2 060 | **125** / 2 091 |
| mentornVinbar | 37 / 2 148 | **100** / **2 186** | 85 / 2 171 | 61 / 2 127 | 59 / 2 130 |
| per | 34 / 2 145 | **74** / **2 160** | 56 / 2 142 | 46 / 2 112 | 52 / 2 123 |
| rimlig | 22 / 2 134 | **68** / **2 155** | 51 / 2 138 | 50 / 2 116 | 47 / 2 118 |
| slarvig | **−65** / **2 047** (20) | −97 / 1 989 (20) | −99 / 1 988 (20) | −89 / 1 978 (20) | −88 / 1 983 (20) |
| soigne | 450 / 2 453 | −219 / 1 868 (20) | 12 / 2 041 (8) | **490** / **2 506** | 477 / 2 456 |
| stjarna | 102 / **2 155** | 116 / 2 139 | 91 / 2 146 | **121** / 2 103 | 115 / 2 102 |

**Målen från ORDER 340, med båda måtten** (`lokaler.json goal`):
- **Torget är bäst för den slarviga** i kassan och i eget kapital.
- **Den som läser kvarteret gör bäst i Flygeln** i båda måtten.
- **Ingen lokal är bäst för alla** i något av måtten.
- **Måtten väljer olika lokaler** för åtta av spelartyperna: bistro, forsiktig, halva, ignorerar, ignorerarUtbildad, klok, mentorn och stjarna.
  - Mätt i eget kapital är Torget bäst för sju av dem, eftersom Torget saknar inredningen och därmed skulden för den.
  - För mentorn är källaren bäst.

**De som stannar i vagnen.** I spelets egen ordning vid Torget, utan tvingad övertagning (`reports/order341/vagnen/`, `lokaler.json` vagnen), i tusental kronor:

| Spelartyp | Säsongens slut i | Kassa | Eget kapital | Skuld |
|---|---|---|---|---|
| halva, halvbra, ignorerar, ignorerarUtbildad, slarvig | vagnen | 93–118 | 2 289–2 314 | 0 |
| soigne | vinbaren | 353 | 2 361 | 179 |
| forsiktig | vinbaren | 112 | 2 180 | 126 |
| bistro, stjarna | vinbaren | 110 | 2 137 | 168 |
| enkel | vinbaren | 105 | 2 121 | 179 |
| klok | vinbaren | 93 | 2 099 | 189 |
| mentorn, lasare | vinbaren | 79 | 2 084 | 189 |
| mentornVinbar, per, rimlig | vinbaren | 30–46 | 2 141–2 157 | 84 |

- **Mätt i eget kapital är vagnen bäst för alla utom soigné.** De som stannar i vagnen har ingen skuld, och värderingen ger vagnen och krogen samma materiella värde.
- Kassan säger samma sak som i ORDER 340: de svaga tjänar mer i vagnen än de flesta som klättrar.

## Sviten
Hela sviten kördes ensam: 249 filer, 2 955 tester gröna och 26 överhoppade. Typkontrollen och bygget är gröna. Nya tester: `src/sim/__tests__/order341Vagen.test.ts`. Inga befintliga tester behövde ändras.

## Öppet
1. **Värderingen räknar inte det spelaren bygger.** `valuation.ts` kommer från ORDER 049 och har nivån T2, ett konstant materiellt värde och en goodwill som blir 0.
   - Därför sänker varje lån det egna kapitalet: bistrons ombyggnad, inredningen i en lokal och vinbarens startlån.
   - Med det måttet är vagnen bäst för alla utom soigné, och bistrosteget sänker alltid det egna kapitalet, vid notan 1,25 lika väl som 1,35.
   - Ska värderingen räkna bistron, lokalens inredning och klassen (vagnen T0, vinbaren och bistron T1) innan eget kapital används för att avgöra talen? Notan står kvar på 1,35 enligt ordern.
2. **Formeln i ordern:** "kassa + värde − lån" drar lånet två gånger, eftersom värdet redan är efter skulden. Jag räknade kassa + värde. Stämmer det?
3. **Raden om lokalen kräver en förlustkväll.** Utan det villkoret kom den för dem som hade det bra. Är det rätt avgränsning, eller ska raden komma tidigare, till exempel efter en vecka under hyran?
4. **Raden sågs inte i webbläsaren.** Vill du ha en sparfil med en förlustkväll i fel kvarter så att den kan visas i spelarens flöde?
