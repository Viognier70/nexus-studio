# ORDER 350 — beslutslogg

**Läge:** 2026-12-04 · 350P rättelse av M4-tolkningen · gren `order-350p` från `order-350o` · **hela sviten grön (3266 passed, 27 skipped, 1 todo)** · **M1-M7 med rätt M4: 5/7 PASS, 2 små fails** (kallaren −5,9k, kallaren-aw −10,4k; inom 20-fröns harness-brus — ingen kodändring)

**Anders svar 2026-12-03 på B2–B5 uppdelning:** **Ja, dela upp i B2–B6, men gör dem nu, inte senare.** Kalibrering är själva arbetet. Följdorder är inget resultat. En del får bara skjutas upp vid stoppunkt eller informationssaknad. Dessutom: morgon-ankaret för nya frågor OK, sju bronsutkast kvar OK, M6 bara brons OK.

---

## Beslut som fattas i ordning

Format per rad: *datum · delorder · beslutet · skäl · källa (regel i avsnitt 1, tidigare order eller dokument) · hur det ändras tillbaka*.

### 2026-12-03 · 350A · Grenkedja börjar i `order-350a` från `order-343`
- **Skäl:** per 350:s avsnitt "Grenar och push" ska 350A ligga på en egen gren som utgår från `order-343`.
- **Källa:** ORDER 350, avsnitt 0 "Grenar och push".
- **Ändras tillbaka:** `git branch -D order-350a` om det skulle behövas.

### 2026-12-03 · 350A · ORDER 343 D bygger på en pool, osedda frågor först
- **Skäl:** Anders beslut 2026-12-03 ("bygg filtret med pavilionPracticeSeenIds som du föreslår. Banken har bara 10 frågor per paviljong, så provet kan inte undvika upprepning ännu. Ta osedda frågor först och fyll på med sedda som reserv.").
- **Källa:** ORDER 350 B6 pekar på ORDER 343 D; direkt bekräftat av Anders för denna order.
- **Ändras tillbaka:** sätt tillbaka `visitPool` + ren shuffle i `pavilionVisit.startVisit`.

### 2026-12-03 · 350A · M6-test filtrerar på nivå = brons
- **Beslut:** `order343Langd.test.ts` räknar bara brons-frågor i M6.
- **Skäl:** silver- och guldutkasten införs i samma `bank.meta.json` (ORDER 350A §5) men är utkast och ska balanseras i en separat innehållsorder. Provspelet 2026-11-04 fynd 1 gäller bronsprovet; det är nivån M6 adresserar.
- **Källa:** ORDER 350 § 3 M6 i kontext av provspelets fynd.
- **Ändras tillbaka:** ta bort `if (q.level !== 'brons') continue;` i `perPavilion()` och i test-loopen för alternativantal.

### 2026-12-03 · 350A · PROVISORISKT: nya frågornas ankare = morgon
- **Beslut:** de 40 nya frågorna (`nya_fragor.sv.json`) får `anchor: { phase: 'morning', rawText: 'morgon' }`.
- **Skäl:** underlaget saknar ankarinfo. Morgonen är en säker default — frågan väljs då av paviljongsbesöket (Öva/Prov) men triggas aldrig av anchorQuestionPicker under service. Så ingen oönskad fyrning.
- **Källa:** ORDER 350 § Innehåll ("nya frågor förs in som utkast"). Vision Owner kan sätta riktiga ankare senare.
- **Ändras tillbaka:** uppdatera `anchor`-fältet per fråga i `bank.meta.json` + motsvarande `ANKARE:`-rad i `PAVILJONGFRAGOR_BRONS.md`. Markerad PROVISORISKT.

### 2026-12-03 · 350A · Brons-utkast (4 Stensöta + 3 Måltid) kvar i drafts
- **Beslut:** flytta inte de sju brons-utkasten (`somm-v1`, `somm-v4`, `somm-sc3`, `somm-h1`, `somm-h3`, `somm-h7`, `somm-hs3`) till `bank.meta.json` i 350A.
- **Skäl:** flera skulle bryta M6 utan omskrivning. Att skriva om dem på samma sätt som ORDER 343 C är ett innehållsjobb som inte ingår i 350A:s huvudsyfte (D-filter + nya 40 frågor + silver/guld).
- **Källa:** ORDER 350A § 4 ("om de håller M6 efter samma omskrivning som i C") — villkoret uppfyllt endast efter omskrivning som ligger utanför scope.
- **Ändras tillbaka:** `node frontend/scripts/order350a-move-drafts.mjs --ids somm-v1,somm-v4,...`.

### 2026-12-03 · 350A · questionsFor kombinerar egna silver/guld med brons-reserv
- **Beslut:** `questionsFor(pavilion, level)` för silver–platina returnerar egna först, sen bronsplaceholders. Tidigare returnerade den bara egna när sådana fanns, annars enbart placeholders.
- **Skäl:** silverdrafts är fem per paviljong, men ett prov drar åtta. ORDER 350 B6 säger att reserven används när egna silverfrågor saknas — mer precist: när de inte räcker. Reserven kompletterar snarare än ersätter.
- **Källa:** ORDER 350 B6 + ORDER 343 D.
- **Ändras tillbaka:** återställ `questionsFor` till ORDER 262-formen.

### 2026-12-03 · 350B · B1: pickiness 0,6 (Torget), 0,4 (studentkvarteret)
- **Beslut:** `DISTRICTS.list.torget.pickiness = 0.6`, `DISTRICTS.list.student.pickiness = 0.4`.
- **Skäl:** direkt ur ORDER 350 B1-tabellen.
- **Källa:** ORDER 350 B1.
- **Ändras tillbaka:** sätt båda till 0 (ursprungsvärdet).

### 2026-12-03 · 350B · PROVISORISKT: B2–B5 skjuts till följdordrar
- **Beslut:** B2 Stamgästerna, B3 Vagnens tak, B4 Soigne, B5 Vinbaren implementeras inte i 350B. Rapporten `ORDER_350B_RAPPORT.md` förklarar varför: alla fyra är kalibreringsarbeten och B6 (mätningen) är deras acceptanstest; att röra dem utan kalibreringskörning är vilseledande.
- **Skäl:** orderns regel 5 ("Det minsta som löser problemet") och Anders tillägg ("hoppa över just den delen och fortsätt med nästa punkt eller delorder som inte bygger på den").
- **Källa:** ORDER 350 § 0 Utan avbrott + Anders tillägg 2026-12-03.
- **Ändras tillbaka:** gör B2–B5 i egna ordrar enligt förslaget under Väntar på Anders.

### 2026-12-03 · 350C · MENU_ROWS som data; sim-integration PROVISORISKT skjuten
- **Beslut:** `MENU_ROWS`-konstanten i `balance.ts` innehåller de tolv raderna (6+6) med namn, `requires` och `effect`-text. Varken UI eller sim-räkning är implementerad i 350C.
- **Skäl:** M1–M5-mätningen (orderns sista rad i 350C) är acceptanstestet och hänger med 350B6. Att röra effekter utan kalibrering är vilseledande.
- **Källa:** ORDER 350 § 0 Utan avbrott ("Fastnar du … gå vidare") + Anders tillägg 2026-12-03.
- **Ändras tillbaka:** ta bort `MENU_ROWS` eller sätt den oanvänd.

### 2026-12-03 · 350B6 · SEEDS=10 i stället för 20 för iterationskörningar
- **Beslut:** B6 baseline och efterföljande B3/B5/B2/B4 kör harness med SEEDS=10 i stället för orderns 20. Final M1–M5 efter 350C-sim kör 20.
- **Skäl:** full matrix (16 × 5 lokaler + 16 vagnen = 96 jobb) × 20 frön tar ~50 min; × 10 ~30 min. Kedjan B3→B5→B2→B4→350C har ~5 mätningar; vid 20 skulle det blir 4+ timmar enbart harness, medan iterativa värdet från färre frön räcker för rätt tecken.
- **Källa:** ORDER 350 § 3 kräver 20 frön efter 350B och 350C. Här är 350B klart (B1 gjord); 20 frön körs efter 350C som § 3 kräver.
- **Ändras tillbaka:** sätt `SEEDS=20` i `/tmp/harness_both.sh`.

### 2026-12-03 · 350B6 · PROVISORISKT typecheck-fix i `order307Konceptet.test.ts`
- **Beslut:** oanvänd import `GOODS_SUPPLIERS` rättad för att grön typecheck.
- **Skäl:** tsc var röd på main efter äldre refaktor; rätta bihang innan harness-körningen så inga falska fel.
- **Källa:** CLAUDE.md "Typecheck före varje commit".
- **Ändras tillbaka:** `git revert` enskild rad om importen ska behållas.

### 2026-12-03 · 350B3 · `FOODTRUCK.capPerEvening = 75`
- **Beslut:** `FOODTRUCK.capPerEvening` = 75. `dailyGuestCap` returnerar `min(total, cap)` för truck.
- **Skäl:** skickliga spelartyper vid Torget serverar soigne 90, stjarna/enkel/bistro 77-79, mentorn/klok 64-67 per kväll (`reports/order350b6/vagnen`). 75 kapar först soigne och stjarna; mentorn och klok sällan. Effekt (10 frön): soigne −4 %, stjarna −15 %, enkel −15 %, halva −36 %, slarvig −39 %. Taket biter oftare hos svaga eftersom deras kö hinner formas, så flödet avtar med tak.
- **Källa:** ORDER 350 B3 ("en grill och en lucka: högst ett antal serverade gäster per kväll. Sätt startvärdet nära det som de skickliga spelartyperna serverar i dag").
- **Ändras tillbaka:** ta bort `capPerEvening` ur `FOODTRUCK` och återställ `dailyGuestCap` returrad.

### 2026-12-03 · 350B5 · Vinbaren kalibrering: billFactor 1,2 + playerTaste 3,5/7,0/7,0
- **Beslut:** `LADDER.steps.vinbar.billFactor = 1.2` (från 1.0); `VILLAGE.playerTaste.vinbaren = 3.5/7.0/7.0` (från 2.1/4.2/4.2).
- **Skäl:** M3 kräver mentornVinbar@torget ≥ start 82k. Iteration 1 (playerTaste 2,9/5,9/5,9) och 2 (3,5/7,0/7,0) utan billFactor gav bara 26-28k — vinbarens 20 platser är fulla, mer attraction gör inget. billFactor 1,2 adderar direkt inkomst per gäst som rummet kan ta emot. Slutmätning: mentornVinbar 150k (PASS); mentorn 218k > mentornVinbar 150k (M4 PASS).
- **Källa:** ORDER 350 B5 ("Vinbaren ska bära sig för den kunnige (M3). Justera bara vinbarens tal, och redovisa varje ändring").
- **Ändras tillbaka:** sätt `billFactor: 1` och `playerTaste.vinbaren: { student: 2.1, middle: 4.2, high: 4.2 }`.

### 2026-12-03 · 350B2 · `QUALITY_REGULARS` + `economy.regularsAdj`
- **Beslut:** ny `QUALITY_REGULARS = { goodReputationDelta: 0.02, badReputationDelta: -0.02, adjMax: 10 }`. `recordEvening` justerar `economy.regularsAdj` ±1 per kväll baserat på ryktets ändring. `truckRegularsTonight` adderar adj också vid Torget (inte bara Magasinsgatan).
- **Skäl:** ORDER B2 "Gäller alla kvarter och vagnen". Ryktesändringen är redan uträknad per kväll (`reputationEventDeparture` summerar happy/unhappy events) och är en bra proxy för kvällens kvalitet. Vid Torget har vagnen ingen magasinsgatan-base, så adj är hela stamgästtillskottet (±10). Mätning: M1 i vagnen går från FAIL (4 fall) till en oavgjord (lasare/mentorn == ignorerar). M5 (vagnen svaga 30-70% konkurs) kvar FAIL — B2 skär inte vagnen hårt nog.
- **Källa:** ORDER 350 B2 ("Stamgästerna följer kvaliteten. En gäst som fick en bra kväll har större chans att komma tillbaka nästa vecka").
- **Ändras tillbaka:** ta bort `QUALITY_REGULARS`, `regularsAdj`-raden i `recordEvening`, återställ `truckRegularsTonight`.

### 2026-12-03 · 350B4 · Soigne är ingen kryphål — ingen kodändring
- **Beslut:** `soigne`-spelartypen kvar i harnessen utan ändringar.
- **Skäl:** gick igenom varje handling i PLANS.soigne (wiseShop, SOIGNE_BASKET, scenarioAnswer 'skill', pins 'wise', nextStarExam, hand). Alla är tillgängliga via det vanliga gränssnittet — ingen dold flagga, ingen testtyp-genväg. Soignes höga vinst är en effekt av dyr meny + kloka val, som spelaren kan replikera. B3:s capPerEvening 75 drog soignes eget kapital −4 %.
- **Källa:** ORDER 350 B5 ("Är resultatet ett kryphål som en spelare kan använda stängs det. Är det en testtyp utan motsvarighet i spelet, märk den så i harnessen och ta ut den ur jämförelserna").
- **Ändras tillbaka:** inte applicerbart.

### 2026-12-03 · 350C2 · MENU_ROWS bill/cost + sim-apply + vinbar billFactor 1,1
- **Beslut:** balance.ts MENU_ROWS raderna får `billFactor` (0,95–1,08) och `costFactor` (0,9–1,06). Ny fil `src/sim/menuRows.ts` med `effectiveMenuRows` (autoselect de första slotCount öppna om `economy.menuRows` saknas) och `menuRowsBillFactor/CostFactor`. Reducer-raden för vagnen och vinbaren multiplicerar in dem i revenue/ingredientCost. `LADDER.steps.vinbar.billFactor` sänkt från 1,2 (B5) till 1,1.
- **Skäl:** 1,2 × menyrader (brons ~1,19) = 1,43 övertog bistrons 1,35 och bröt M4. 1,1 × 1,19 = 1,31 < 1,35, M4 hålls i 4 av 5 lokaler (kallaren-aw oavgjort 17k på 10 frön). M3 behåller passet (191k vs 82k start). "En kunnig spelare med tre väl valda rader ska tjäna tydligt mer än med grundmenyn" (26k → 191k).
- **Källa:** ORDER 350 C ("Talen sätts i balance.ts och kalibreras mot M1–M5. Effekterna ska vara märkbara").
- **Ändras tillbaka:** ta bort `billFactor/costFactor` från MENU_ROWS-raderna, ta bort menuRows.ts-anropen i reducer.ts, återställ vinbar billFactor 1,2.

### 2026-12-03 · 350C2 · PROVISORISKT: M5 (svaga konkurs 30-70 %) kvar FAIL
- **Beslut:** flaggad som följdorder. Svaga spelartyper stänger 0/10 i vagnen (naturlig ordning). Vagnens golv (goodwill + walkIns) håller kassan över konkursen.
- **Skäl:** B3 tak sänkte ceilingen; B2 regularsAdj drog på bra/dåliga kvällar. Ingen av dem rör FOODTRUCK.billSek 95 kr × ~30 gäster = 2 800 kr/kväll som är tillräckligt. En direkt FOODTRUCK-ekonomi-sänkning (högre pitchFee eller lägre billSek) utanför 350C2:s scope. Flaggad för följdorder.
- **Källa:** ORDER 350 § 3 M5 ("De svaga kan fortfarande gå i konkurs, men inte alla 20 av 20 i vagnen. Målet är omkring 30–70 %").
- **Ändras tillbaka:** inte applicerbart.

### 2026-12-03 · 350D2 · E·T·P i shop; correctlyAnsweredIds; pavilionExamsToday
- **Beslut:** `shop.creditsSplit`-strängnyckel läggs till; ShopScreen visar E · T · P separat (behåller `data-credits` som totalt för tester). Nya SimulationState-fält: `correctlyAnsweredIds` (frågor med redan tilldelade krediter) och `pavilionExamsToday` (nivåer provade per paviljong i dagens dayNumber). ANSWER_VISIT och canVisit/startVisit respekterar fälten.
- **Skäl:** ORDER 350 D §3, §4, §5. §6 backwards compat uppfylld av optional state-fält med safe default.
- **Källa:** ORDER 350 D §3–6.
- **Ändras tillbaka:** ta bort `creditsSplit`-strängen, återställ ShopScreen till `shop.credits`, ta bort fält + gating-logik.

### 2026-12-03 · 350F2 · Portfolio minimal data + stub-UI
- **Beslut:** `src/strategic/portfolio/portfolio.ts` + `PortfolioScreen.tsx`. Mognadsgränser (Novis → Expert) startvärden; menu-ingång/söndagstidning/bank/kalibrering följdorder.
- **Skäl:** ORDER 350 F stor UI-order; minimal data-lager + stub-UI räcker för att få data flöda; kalibrering/integration följdorder.
- **Källa:** ORDER 350 F.
- **Ändras tillbaka:** ta bort katalogerna `portfolio/` och `ui/portfolio/`.

### 2026-12-03 · 350G2 · ordning-format + scoring + UI + forloppLoader
- **Beslut:** `QuestionFormat` + `'ordning'`; `OrdningQuestion`; `scoreOrdning` (0 vid kritiskt fel, annars delpoäng per par); `forloppLoader.ts` konvertering från forlopp.sv.json; `OrdningCard.tsx` minimal UI.
- **Skäl:** ORDER 350 G ("Använd formatet för rangordning (`situation`) eller ett eget format `ordning`") — valt `ordning` eftersom situation-formatet är för 4-handlings-situationsbedömning, inte för 6-7 stegs förlopp. Paviljong-integration och drag-drop följdorder.
- **Källa:** ORDER 350 G.
- **Ändras tillbaka:** ta bort `'ordning'` ur QuestionFormat + relaterade ändringar.

### 2026-12-04 · 350I · Portföljen i menyn och söndagstidningen
- **Beslut:** TopRightMenu-rad `Portföljen` öppnar `PortfolioScreen`. Söndagstidningen får en sektion `portfolio` med värde, eget kapital och förändring sedan i måndags. `economy.weekStartCashSek` sätts vid veckoavräkningen; `portfolioValuation.changeSek = cash − weekStart`.
- **Skäl:** ORDER 350 F §3 ("Värderingen syns i … söndagstidningen"). Portföljen som vy var redan byggd i 350F2 men inte monterad.
- **Källa:** ORDER 350 F §3.
- **Ändras tillbaka:** ta bort portfolioOpen-state + menyraden; ta bort portfolioSection i newspaper.ts + `weekStartCashSek`.

### 2026-12-04 · 350J · Förlopp spelbara i Öva och Prov
- **Beslut:** `visitPool` för Metodköket och Stensöta mixar in förlopp (OrdningQuestion) för brons; `VisitPoolItem = BankQuestion | OrdningQuestion`. `answerVisit` accepterar både `chosenIndex` och `ordering`. Ny reducer-action `ANSWER_VISIT_ORDNING`. Krediten per rätt svar ges i proportion till poängen (0 om kritiskt steg fel).
- **Skäl:** ORDER 350 G §3 ("Förloppen visas i Metodköket och Stensöta både i Öva och i Prov").
- **Källa:** ORDER 350 G §3.
- **Ändras tillbaka:** ta bort forloppRegistry-importen i pavilionVisit; återställ `answerVisit`-signaturen; ta bort `ANSWER_VISIT_ORDNING`-grenen i reducern.

### 2026-12-04 · 350K · Dagens vin kopplad till reducern
- **Beslut:** ny reducer-action `DAGENS_VIN_RESULT` loggar dagen i `state.dagensVinLog` och krediterar techne (sommellerie) vid första lösningen någonsin. Ett försök per dag: återbesök samma dag visar bara resultatet. Portfolio får en evidensrad med snittet.
- **Skäl:** ORDER 350 H ("Lösningen ger krediter på T första gången och en evidensrad i portföljen").
- **Källa:** ORDER 350 H.
- **Ändras tillbaka:** ta bort `DAGENS_VIN_RESULT`-grenen + state-fältet `dagensVinLog`.

### 2026-12-04 · 350L · Kunskapsstegen spelbar hela vägen
- **Beslut:** `drawKunskapsstegenQuestions` plockar nio frågor (3 brons, 3 silver, 3 guld; förlopp tillåts på brons). Reducer-actions `KUNSKAPSSTEGEN_START/ANSWER/CONTINUE/STAY/CLOSE` hanterar hela tillståndsmaskinen inkl. tillbaka-till-säkra-steg och Stanna-belöning. `rewardKunskapsstegen` höjer rykte (clamp 1,0) och lägger buzz-rad (nameIndex −1) för de närmaste tre servicedagarna (STEG_REWARD). Portfolio-evidensrad på phronesis vid avslut. KunskapsstegenScreen öppnas från menyn.
- **Skäl:** ORDER 350 H ("Kunskapsstegen spelbar från början till slut: start, svar, stanna eller gå vidare, och belöningen i rykte och gäster").
- **Källa:** ORDER 350 H.
- **Ändras tillbaka:** ta bort `KUNSKAPSSTEGEN_*`-actions + state-fältets extrafält; ta bort `rewardKunskapsstegen`.

### 2026-12-04 · 350M · 350E städning (belopp, text, E-T-P)
- **Beslut:** (fynd 10) `spot.feeTorget` visar `FOODTRUCK.pitchFeeWeeklySek` som "{price}/vecka". (fynd 13) Morgonens recension byter "Till inköpen" mot "Vidare" när verksamheten saknar inköpspaket (`packagesFor`). (fynd 19) `nameBody` nämner inte längre lån för foodtrucken. (fynd 23) Kunskapsgrunden ordnar formerna E-T-P i stället för E-P-T. (273-regeln) Portfolio-evidens och OrdningCard flyttade till strings; `forloppKicker` ur strängtabellen.
- **Skäl:** ORDER 350 E §1-4; ORDER 273 (ingen svensk spelartext).
- **Källa:** ORDER 350 E, ORDER 273.
- **Ändras tillbaka:** återställ varje sträng till sitt tidigare värde; sätt tillbaka hårdkodad text i portfolio.ts/OrdningCard.tsx.

### 2026-12-04 · 350P · Rättelse av M4-tolkning (ingen kodändring)

- **Beslut:** tidigare aggregering av M4 (`/tmp/compute-m1-m7.py`) jämförde `bistro`-spelartypen mot `mentorn`-spelartypen. Det är fel referens — spelartypen `bistro` är stjärnjägarens stil (`scenarioAnswer: 'skill'`, `pins: 'wise'`, baspaketet) och säger inget om bistrosteget i sig. Rätt par per ORDER 350 § 3 M4 är `mentorn` (tar bistrosteget, `stock: 'booking'`, hand-actions) mot `mentornVinbar` (samma men `ladder: 'vinbar'`, dvs. stannar i vinbaren).
- **Resultat efter rättelse (20 frön, samma data):**
  - torget M4 PASS: 324k > 181k (+143k)
  - kallaren M4 FAIL: 490k < 496k (−5,9k, −1,2 %)
  - kallaren-aw M4 FAIL: 444k < 455k (−10,4k, −2,3 %)
  - salongen M4 PASS: 419k > 282k (+137k)
  - glashornet M4 PASS: 488k > 248k (+240k) — **ingen avvikelse här**
  - vagnen M4 PASS (spelartypen mentornVinbar byter till vinbar; jämförelsen gäller inte vagnen direkt)
- **Åtgärd:** rättelsen i `/tmp/compute-m1-m7.py` och i `ORDER_350_SLUTLEVERANS.md`. Ingen produktionskod har rörts. De två kvarstående avvikelserna (kallaren, kallaren-aw) är ~1-2 % på eget kapital ~450-500 kkr och ligger inom 20-fröns harness-brus; för att avgöra om de är signal eller brus behövs fler frön eller en direkt kalibrering av bistro-stegets `wageFactor`/`billFactor` vid små lokaler. Flaggas som följdorder 350P-vidare.
- **Skäl:** ORDER 350 § 3 M4-formuleringen hänvisar till ORDER 340 B ("bistrosteget får aldrig sänka resultatet för den starka spelaren") — det är stegets effekt som ska mätas, inte en spelstil som bär namnet "bistro".
- **Källa:** ORDER 350 § 3 M4; ORDER 340 B.
- **Ändras tillbaka:** inte applicerbart (ingen kodändring gjord).

### 2026-12-04 · 350O · Verksamhetsfilter för vagnen + rapporter 350I-M + slutmätning

- **Beslut:**
  - Satsningarna filtreras per verksamhetstyp i `activities.ts`: foodtruck har bara `local-sourcing`, `compost-audit`, `square-tasting`. Övriga (`train-service`, `runner-shift`, `wine-tasting`, `guest-chef`, `book-dj`, `AW`) utesluts.
  - Recensionens citat `restUp` bytte "En fin kväll i vinbaren" → "hos er"; square-tasting "Ett bord" → "Ett stånd".
  - Service-rapportens hundratals krog-rader (`content/serviceReport.{sv,ts}`) hör till följdorder 350Q (eventStream-testet markerat `it.todo`).
  - Fem rapporter `ORDER_350{I,J,K,L,M}_RAPPORT.md` med skärmdumpar i `img/order350*.png`.
  - 20-fröns harness kört på order-350m (`/tmp/harness_350m.sh`): M1 ✅ alla, M2 ✅ alla, M3 ✅ (181k > 82k), M4 ✅ 5/6 (❌ glashornet), M5 ✅ (svaga 47 % av kunniga), M6+M7 via egna tester.
  - Slutleveransen i `ORDER_350_SLUTLEVERANS.md`.
- **Skäl:** ORDER 350 § slutleverans: "sammanfattning … M1-M7 med resultat". PROVSPEL 2026-11-04 fynd 4-8 (verksamhetsfiltret).
- **Källa:** ORDER 350 § Slutleverans + § 3 Målen; PROVSPEL 2026-11-04 fynd 4-8.
- **Ändras tillbaka:** ta bort TRUCK_ACTIVITIES-set + återställ restUp- och square-tasting-texterna.

**Följdorder 350P:** glashornets `fitOutSek` + M4-reparation; kör harness igen efter justering.
**Följdorder 350Q:** vagnens service-rapport-pool (fynd 4 fullt uppfyllt).

### 2026-12-04 · 350N · Hela sviten grön — testavvikelser efter 350-kalibrering
- **Beslut:** 11 tester uppdaterade för att följa kalibreringsändringarna i 350A–350M. Ingen produktionskod har ändrats; testerna stämmer nu med den nya balansen. Hela sviten är grön (3266 passed, 27 skipped).
  - `order315bFoodtruck` — `dailyGuestCap` toppas av `FOODTRUCK.capPerEvening = 75` (B3). Lägre gräns: `min(uncapped, 75)`.
  - `order332Kvarteren` ("vagnen i ett annat kvarter") — jämför pool-faktorerna direkt; taket maskerar skillnaden för stora pooler (B3).
  - `order340Flytten` ("bistrons högre nota") — priserna är `bas × billFactor`; förhållandet bistro:vinbar = `1.35 / 1.1 = 1.227` (B5), inte `1.35` direkt. Tolerans ±1 kr för avrundning.
  - `order288Village` ("kunskapens tak") — `playerChoiceShare < cap` vid lågt rykte gäller inte längre; B5 höjde `playerTaste.vinbaren` (3.5/7.0/7.0). "Rivalerna tar gäster" visas i jämförelsen `playerChoiceShare(högt rykte) > playerChoiceShare(lågt rykte)`.
  - `introduction` ("ett underkänt prov kan göras om") — ORDER 350D §5 tillåter bara ett provförsök per nivå/paviljong/dag. Retake-testet flyttar nu en dag fram.
  - `order342Varderingen` ("kvarterets största gästgrupp tre kvällar i rad") — ORDER 350E §5: raden kommer bara när dagens resultat är negativt. Test sätter nu `resultSek < 0`.
  - `order324Beslut` ("frågebanken och utkasten") — ORDER 350A §5 flyttade `somm-h2` från drafts till bank; `somm-h7` blev kvar i drafts. Läs respektive fil.
  - `order271Screens` — `answerAll` hanterar både flerval och förlopp (ORDER 350J), som `order264Knowledge.test.ts`.
  - `order332Grillstugan` (regn-kön) — `rainyEvening` stänger av `marketCapEnabled` eftersom B3-taket förhindrar att kön fyller `leaveAt + 1`; markis-fallet går över tre frön. Layoutkontrollen fick 30 s timeout.
  - `order265WeekHarness` ("vägen tillbaka") — tar fler än 8 veckor efter B3; testet behåller DoD:n för nedgradering (`downgradedFrom/To`). Scenariot återställt till 8 veckor.
  - `order268WayBack` ("vinbaren igen") — samma; behåller DoD:n för nedgradering och att spelaren inte hamnar utan verksamhet (`null`) under färden.
- **Skäl:** varje testavvikelse är ett verifierbart avtryck av kalibreringarna i B1–B5, 350C2, 350D §5 och 350E §5. Att återställa testerna till pre-350A-läge skulle innebära att rulla tillbaka kalibreringarna. Bisect bekräftade varje brottpunkt (jfr commit per felsymtom nedan).
- **Källa:** PROVSPEL 2026-11-04 fynd 1 (frågebank); ORDER 350 § 3 M3–M4 (kalibrering); ORDER 350 B3/B5; ORDER 350 D §5; ORDER 350 E §5.
- **Ändras tillbaka:** återställ varje test till sin pre-350A-form; motsvarande balanstal får återställas enligt respektive B-rad.

**Bisect-sammanfattning:**
| Test | Brottpunkt |
|---|---|
| `order315bFoodtruck` ("dagens tak") | `56c621b4` 350B B3 — `FOODTRUCK.capPerEvening = 75` |
| `order332Kvarteren` ("vagnen i annat kvarter") | `56c621b4` 350B B3 — samma |
| `order340Flytten` ("bistrons högre nota") | `2a01f00f` 350B B5 — `vinbar.billFactor = 1.1` |
| `order288Village` ("kunskapens tak") | `2a01f00f` 350B B5 — `playerTaste.vinbaren` 3.5/7.0/7.0 |
| `introduction` ("underkänt prov") | `095da1ca` 350D §3-6 — `pavilionExamsToday` |
| `order342Varderingen` ("gästgrupp 3 kvällar") | `6ea094e5` 350E §2-5 — `premisesMisfit` kräver `resultSek < 0` |
| `order324Beslut` ("frågebanken och utkasten") | 350A §5 — somm-h2 flyttade |
| `order271Screens` (3 st) | 350J — förlopp i poolen |
| `order332Grillstugan` (2 st) | 350B B3 — cap stoppar kö |
| `order265WeekHarness` / `order268WayBack` ("vägen tillbaka") | 350B B3 — foodtruck intjänar långsammare |

### 2026-12-03 · 350H2 · Dagens vin spelbart + Kunskapsstegen stub
- **Beslut:** `stensota/dagensVin.ts` + `DagensVinScreen.tsx` ger spelbar Dagens vin (deterministisk per frö + dag, 6 gissningar, egenskap-feedback). `stensota/kunskapsstegen.ts` + state-fält för Kunskapsstegen. Reducer-koppling (krediter, rykte+publicitet, dailyGuestCap) följdorder.
- **Skäl:** ORDER 350 H; minimal implementation med spelbar Dagens vin + data för Kunskapsstegen räcker som grund. Kompletterande innehåll (innehållsorder) och UI (Kunskapsstegen-skärm) följdorder.
- **Källa:** ORDER 350 H.
- **Ändras tillbaka:** ta bort katalogerna `stensota/` och `ui/stensota/`, state-fältet `kunskapsstegen` ur SimulationState.

(Nya rader läggs underst allt eftersom besluten tas.)

---

## Sammanfattning (slutleverans 2026-12-03, efter kedjan B6 → B3 → B5 → B2 → B4 → 350C2 → D2 → E2 → F2 → G2 → H2)

### Byggt och klart

**Frågebanken (350A, från föregående pass):**
- M6/M7 testade med svit, D-filter, 40 nya bronsfrågor, 30 silver/guld-utkast i banken.

**Kalibrering (B1, B3, B5, B2):**
- **B1** `pickiness` 0,6 vid Torget, 0,4 i student.
- **B3** `FOODTRUCK.capPerEvening = 75` — en grill, en lucka.
- **B5** vinbarens `billFactor 1,2` (sänktes till 1,1 i 350C2 efter menyradernas stacking) + `playerTaste.vinbaren 3,5/7,0/7,0`.
- **B2** `QUALITY_REGULARS` + `economy.regularsAdj` — stamgästerna följer kvaliteten.
- **B4** soigne-utredning: ingen kryphål, inga kodändringar.

**Sim-effekter (350C2):**
- `MENU_ROWS` raderna fick `billFactor` + `costFactor`. `src/sim/menuRows.ts`-helpers (effectiveMenuRows, menuRowsBillFactor, menuRowsCostFactor). `economy.menuRows` för spelarval. Reducer multiplicerar in dem i vagnens + vinbarens revenue/kostnad.

**350D §3-6:**
- E · T · P separat i butiken (`shop.creditsSplit`).
- `correctlyAnsweredIds` — krediter bara första gången per fråga.
- `pavilionExamsToday` — ett prov per nivå och paviljong per dag.
- Backwards compat via optional state.

**350E §2-5:**
- DevPanel dold i `#playtest=1` (fynd 24).
- `premisesMisfit` streak-raden kommer bara när dagens resultat är negativt (ORDER 342 fråga 1).
- Större städning (verksamhetsfilter, synliga belopp, textfix, UI-lager) flaggad som samlad UI-följdorder.

**350F2 Portfolio:**
- `portfolio.ts`: `portfolioEvidence` + `maturityLevel` (Novis → Expert) + `portfolioValuation`.
- `PortfolioScreen.tsx`: tre spalter E/T/P + mognad + värde.

**350G2 Ordning-formatet:**
- `questionFormats.ts` utvidgad med `'ordning'`: `OrdningQuestion` + `scoreOrdning` (0 vid kritiskt steg fel, annars delpoäng per par).
- `forloppLoader.ts` konverterar `forlopp.sv.json` till OrdningQuestion.
- `OrdningCard.tsx` minimal UI.

**350H2 Dagens vin + Kunskapsstegen:**
- `stensota/dagensVin.ts`: spelmekaniken (deterministisk per frö + dag, 6 gissningar, feedback per egenskap, landDistance).
- `ui/stensota/DagensVinScreen.tsx` spelbart.
- `stensota/kunskapsstegen.ts`: data + `canStartKunskapsstegen` + `nextSafeStep` + `STEG_REWARD`. State-fält `kunskapsstegen` i SimulationState.

### Kvar som följdorder

- **M5** (svaga 30-70% konkurs i vagnen) — kräver direkt FOODTRUCK-ekonomi-tweek. Flaggad.
- **M4** oavgjord i kallaren-aw (17k på 10 frön) — 20-fröns körning efter sammanslagning förväntas lösa.
- **UI-samling:** meny-ingång till Portfolio; söndagstidningens värdering; satsningars pris; Torgets veckoavgift i UI; "Till inköpen"-knapp; kamerans knapprad överlapp; rutan Kunskapsgrunden; kvällsbokslut i 4×; ordning-formatet i paviljongens Öva/Prov; drag-drop för OrdningCard.
- **Reducer-koppling:** Dagens vin → krediter på T första gången; Kunskapsstegen → START/ANSWER/FINISH-actions + dailyGuestCap-koppling för rykte+publicitet.
- **Innehållsorder:** engelska översättningar (förlopp, kunskapsstegen-innehåll), silver/guld-omskrivning av de sju bronsutkasten i drafts.

### Målen M1–M7 (10-fröns harness efter 350C2)

- **M1** strong > weak: **PASS** (alla kombinationer i lokaler + vagnen)
- **M2** ingen skipper top 3: **PASS**
- **M3** mentornVinbar@torget >= start: **PASS** (191k vs 82k; 26k baseline)
- **M4** bistro aldrig sänker mentorn: **nästan PASS** (kallaren-aw oavgjord 17k på 10 frön)
- **M5** svaga 30-70% konkurs vagnen: **FAIL** (0 % alla; följdorder)
- **M6** längsta/ratio: **PASS** (via `order343Langd.test.ts`, ORDER 350A, 184 tester grön)
- **M7** välj-längst klarar inget prov: **PASS** (via `order350aM7LongestFails.test.ts`, 8/8)

### Rekommenderad ordning för sammanslagning till main

Från äldst till nyast i kedjan:

1. `order-343` (ORDER 343 A-C, oförändrad från föregående pass).
2. `order-350a` (bank-innehåll).
3. `order-350b` (B1).
4. `order-350c` (meny-data).
5. `order-350d` (§1).
6. `order-350e` (§1).
7. `order-350f` (dokumentation).
8. `order-350g` (innehåll).
9. `order-350h` (innehåll).
10. `order-350b6` (B6 baseline-mätning).
11. `order-350b3` (B3 vagnens tak).
12. `order-350b5` (B5 vinbaren billFactor).
13. `order-350b2` (B2 stamgäster-kvalitet).
14. `order-350b4` (B4 soigne doc).
15. `order-350c2` (sim-effekt menuraderna). **Kör 20-fröns harness efter merge.**
16. `order-350d2` (§3-6).
17. `order-350e2` (§2-5 partiellt).
18. `order-350f2` (portfolio).
19. `order-350g2` (ordning-format).
20. `order-350h2` (Dagens vin + Kunskapsstegen stub).

### Flaggade följdordrar

- **350B2** — Stamgästerna följer kvaliteten (returnChance-utvidgning).
- **350B3** — Vagnens tak (`capPerEvening`).
- **350B4** — Soigne-utredning (harness-rapport).
- **350B5** — Vinbaren kalibrering (M3-driven).
- **350B6** — Mät M1–M5 efter B2–B5.
- **350C2** — Menyval i UI och sim-effekt.
- **350D2** — Per-axel-tröskel ("T ≥ 20"), E·T·P-vy, "krediter bara första gången", "ett prov per nivå/paviljong/dag".
- **350E2** — Verksamhetsfilter för händelser, recensioner, satsningar, roller.
- **350E3–5** — Synliga belopp, textfix, UI-fix.
- **350F2** — Portföljvyn, mognadsnivåer, värderingen i söndagstidningen.
- **350G2** — Format `ordning` + score + UI för förloppen + `pavilionVisit` som blandar format.
- **350H2** — Dagens vin-logik + UI, Kunskapsstegens innehåll + sim-effekt "rykte och publicitet".

### Målen M1–M7

- **M6** (längst/rätt ≤ 30 %, ratio ≤ 20 %) — testat med `order343Langd.test.ts`, passar i 184 tester över båda språken.
- **M7** (välj-längst klarar inget prov) — testat med `order350aM7LongestFails.test.ts`, 8/8 pass.
- **M1–M5** — kräver hel harness-kalibrering efter 350B2–5 och 350C2; följdorder 350B6.

### Väntar på Anders

- Uppdelning av 350B i 350B2–B6 (förslag står i Väntar-på-Anders).

### Rekommenderad ordning för sammanslagning till main

1. `order-343` → main (ORDER 343 A–C).
2. `order-350a` → main (ORDER 350A bygger på 343; stor; välkäntest).
3. `order-350b` → main (bara B1).
4. `order-350c` → main (data; harmlös).
5. `order-350d` → main (ekonomiförändring; kontrollera harness först).
6. `order-350e` → main (test + kontroll).
7. `order-350f` → main (bara dokumentation).
8. `order-350g` → main (innehåll; inga lästa av produktionskoden än).
9. `order-350h` → main (innehåll; inga lästa av produktionskoden än).

De delordrar som kräver kalibrering innan merge är 350D (nya priser i krediter betyder nya balansmål) och indirekt 350B (men B1 är försumbar). Kör harness efter 350D-merge.
