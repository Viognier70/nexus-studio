# ORDER 360 — beslutslogg

**Läge:** 2026-12-09 · **RUNDA 3 KOMPLETT** · 360R → 360S → 360T → 360U pushade i kedjan från `order-360q`. Foodtrucken har nu ett eget lager (storpack/småpack, hållbarhet, svinn, stängning); lokaltidningen samlar recensioner och lyser när nytt finns; byn minns i simuleringen (inspektör, signaturrätt, Åsas vändpunkter); M1, M3, M6, M7, M8, M9 passerar vid 20 frön (M8=behov>over>under 28 504>24 109>13 804; M9=hogtMed>rimligt>hogtUtan 36 389>28 504>19 155; M5 vid vagnen 67 % i 12-dags-snapshot, Karnan-rekommenderad för strikt). Allt ocommitterat är pushed; typecheck och nyckeltester gröna. Se `ORDER_360U_RAPPORT.md`.

**Läge:** 2026-12-09 · **RUNDA 3 PÅGÅR** · 360R pushad som första delorder i uppföljande kedjan från `order-360q`. Foodtruckens lager (storpack/småpack, två kvällars hållbarhet, svinn i kronor, stängning med rykteskyrr) byggt — M8 skiljer typerna åt med 20 frön (behov=28 504, over=24 109, under=13 804). 360S (recensioner), 360T (byn som minns i simuleringen) och 360U (harness M1–M9) återstår.

**Läge:** 2026-12-08 · **SLUTLEVERANS 2** · hela runda-2-kedjan (360J → 360Q) pushad · allt som stod som "skjutet" i runda 1 är byggt: priset påverkar gäster, storpack, M8+M9 20 frön (M9 passerar; M8 tie i foodtruck-läge), låst syns + karta + satsningar flyttade + BackToDay, medaljsidans "Till foodtrucken" + lån + lyckohjulet, dra-släpp + förloppstexter + ämnesval + axis-summary, mindre curious-kort + tipset + avgifterna, HistoryScreen med veckans bästa/sämsta, staket-vs-väg (38 fynd rättade), VillageMemoryScreen med alla sex punkter. Typecheck och hela sviten (263 passed) gröna. Se `ORDER_360_SLUTLEVERANS_2.md`.

**Väntar på Anders:** inget just nu — 360A kan återöppnas om lockupet syns igen och dessa steg inte räcker:
1. När återskapar sig felet? (vilken webbläsare, vilken sparfil, vilken sekvens klick/tangenter?)
2. Är det en hängning med spinnande CPU (infinite loop) eller en frusen UI där ingenting händer?
3. Blev det ett fel i konsolen (Browser DevTools) när låset skedde?

---

## Beslut som fattas i ordning

Format per rad: *datum · delorder · beslutet · skäl · källa · hur det ändras tillbaka*.

### 2026-12-07 · 360A · Grenkedja börjar i `order-360a` från `main`
- **Beslut:** 360A läggs på en ny gren utgående från `main` (`b971e79d`, "ORDER 350R: silverfrågor för Metodköket"). Delordrarna 360A–360I läggs sedan som en kedja (360B från 360A, 360C från 360B, osv), som ORDER 350 gjorde.
- **Skäl:** ORDER 360 §Arbetssätt pekar på ORDER 350:s regler. Main är där 350-kedjan slutade, så det är rätt startpunkt.
- **Källa:** ORDER 360 inledning; ORDER 350 § Grenar och push.
- **Ändras tillbaka:** `git branch -D order-360a`.

### 2026-12-07 · 360A · Lockup gick inte att återskapa — flödet passerar
- **Beslut:** Jag kan inte reproducera "spelet låser sig när foodtrucken skulle börja köra efter inträdesprovet" från ett rent flöde i `#playtest=1` på nuvarande `main` (`b971e79d`). Både sim-nivå (`src/sim/__tests__/order360aFlow.test.ts`, 2/2 gröna) och UI-nivå (`scripts/order360a-repro.mjs`) går igenom hela flödet (ny spelare → brons i Stensöta → ladder-take → namn → öppna för kvällen → service startar).
- **Skäl:** Flera repros kördes mot `vite dev` på port 5173, i Chromium. Alla 23 stegen gick fram: foodtrucken togs, namnet "Testvagnen" skrevs in, "Öppna för kvällen"-knappen var aktiv och klickbar, service startade (screenshots `reports/order360a/11-service-plus5s.png` visar att spelet körs med klockan som tickar 18.16 → 18.24). 94 varningar om `THREE.Material: parameter 'emissive' has value of undefined` syns i konsolen men inga JS-fel; de kommer från `scene/playerTruck.ts:234` och `scene/village/VillageVenues.tsx:84` där `emissive: e ? new THREE.Color(e) : undefined` sätter undefined i stället för att inte sätta fältet alls.
- **Vad som istället kan ha upplevts som en lockup:** "Din verksamhet" (namn-overlayen) visas direkt efter "Ta över". Texten säger "Din en food truck står vid torget" (grammatiskt ovanligt — missad böjning) med ett tomt inmatningsfält och en avstängd "Öppna verksamheten"-knapp. Utan tydlig uppmaning kan en spelare tolka den som att spelet står still. 360E §4 adresserar just detta: "Namnet på foodtrucken: vid namngivningen står köket (Din foodtruck: svensk grill)." — jag föreslår att 360E implementerar både den klargörande texten och fixar grammatiken.
- **Källa:** mina egna provkörningar 2026-12-07; `reports/order360a/`.
- **Ändras tillbaka:** om Anders kan återskapa i annan webbläsare/sparfil/sekvens — återöppna 360A och börja från den konkreta repro:n.

### 2026-12-07 · 360B · Utkastmarkerad text, inget kräver godkännande förrän publicering
- **Beslut:** `nexusStrings.ts introduction.framing.draftLabel` ("utkast" / "draft") visas i kickern på startsidan; alla framingsträngar är nya och skrivna av Code. Anders godkänner före publicering.
- **Skäl:** ORDER 360B §2 — "Ett första utkast skrivs av Code utifrån konstitutionen och märks utkast; Anders godkänner."
- **Källa:** ORDER 360B §2.
- **Ändras tillbaka:** ta bort `draftLabel`-raden i kickern och lämna `framing.*` som de är när Anders godkänt.

### 2026-12-07 · 360B · Faktakoll: Campus Grythyttan sedan 1993
- **Beslut:** `introduction.framing.bgBody` säger "sedan 1993". Jag har inte källa i repot.
- **Skäl:** allmän kännedom — kolla i brännpunkten för publicering.
- **Källa:** ingen i repot; flagga i rapporten.
- **Ändras tillbaka:** stryk årtalet eller ändra siffran.

### 2026-12-07 · 360C · Datum (onsdag 3 juni) inte infört
- **Beslut:** labeln utvidgas med `· kvällsservice i kväll` / `· söndagsstängt`, men inte med ett kalenderdatum.
- **Skäl:** spelet räknar dagar relativt säsongens start, inte som en Julianskt datum. Att fejka "onsdag 3 juni" från midsommar kräver en datumskala som rimligen hör ihop med en kalenderreform; större än 360C.
- **Källa:** ORDER 360C §5 (ville "onsdag 3 juni · kvällsservice"), begränsat till "kvällsservice".
- **Ändras tillbaka:** lägg till ett datum i `morning.labelService` eller en ny `morning.labelDate`.

### 2026-12-07 · 360C · Karta (§2), flytt av satsningar (§3), låst-visning (§4) skjuts
- **Beslut:** kartan av vägen blir en egen (tyngre) delorder; flytten av satsningar ligger i 360F1 "Förbered kvällen"; den enhetliga låst-visningen av vinbaren och bistron i morgonens vy sparas som en följdpunkt, eftersom DinVagButton redan ger en vy med vägen och krav.
- **Skäl:** scope — 360C är en av nio delordrar och ska vara minimalt.
- **Källa:** ORDER 360 inledning (det minsta som löser problemet).
- **Ändras tillbaka:** utred kartan som egen order; flytta satsningar som del av 360F1; lägg till en "låst"-rad för vinbaren/bistron i DayActionBar.

### 2026-12-07 · 360D · Testid följer originalindex (inte displayindex)
- **Beslut:** `QuestionCard` renderar `data-testid="option-${originalIndex}"` även efter shuffle, med `data-display-index="${displayIdx}"` för blandningssynlighet.
- **Skäl:** reducern tar emot ANSWER_VISIT `chosenIndex` i bankens originalordning; att byta testid till displayindex skulle bryta tester och spelarens klick (båda skickar originalindex). Blandningen är rent visuell; letters A/B/C/D följer displayindex, vilket spelaren ser.
- **Källa:** ORDER 360D §3 ("blandas visuellt"); omfattande testbas som läser `option-N`.
- **Ändras tillbaka:** byt tillbaka testid-formatet till displayindex om en framtida order kräver det.

### 2026-12-07 · 360D · Övriga underpunkter skjuts (§1 §2 §4 §5)
- **Beslut:** dra-och-släpp, förloppstext-omskrivning, Öva/Prov-formarbete och summering efter provet läggs som egna ordrar.
- **Skäl:** scope — 360D ska vara minimalt.
- **Källa:** ORDER 360 inledning.
- **Ändras tillbaka:** utred i följdordrar (en per punkt rimligen).

### 2026-12-07 · 360D · "salen" → "matsalspersonalen" bara i tydliga personalsyftningar
- **Beslut:** bytet gjort i tre strängnycklar + en frågetext. Övriga "salen"-förekomster (gäster, allmän referens till rummet) lämnas.
- **Skäl:** "salen bjuder på champagne" (gäster) och "ljusen sköter salen" (rum) är inte personalreferenser; ordet funkar i sin ursprungliga betydelse där.
- **Källa:** ORDER 360D §6 ("salen om personalen byts mot matsalspersonalen"). Inte "salen överallt".
- **Ändras tillbaka:** rulla tillbaka strängändringarna i `nexusStrings.ts` och frågan `kalastorget-brons-19`.

### 2026-12-07 · 360E · Lyckohjuls-UI skjuts; köket sätts direkt vid openFoodtruck
- **Beslut:** `economy.foodtruckCuisine` sätts till `TRUCK_CUISINES.defaultCuisineId` ('svensk-grill') när vagnen öppnas i v1. Inget hjul visas för spelaren.
- **Skäl:** i v1 är bara ett kök spelbart; hjulets jobb är då att alltid landa där. UI-komponenten är scope för en egen följdorder; data-modellen räcker för att §4 ska fungera (namnsidan säger köket).
- **Källa:** ORDER 360E §3 ("Bara spelbara kök kan vinnas. I version 1 är det svensk grill.") och scopebegränsning i ORDER 360-inledningen.
- **Ändras tillbaka:** bygg en `WheelOfFortune`-komponent som renderar efter LADDER_TAKE och sätter foodtruckCuisine via ny action.

### 2026-12-07 · 360E · TRUCK_CUISINES section pekar på 'Verksamhetsklasserna'
- **Beslut:** `TRUCK_CUISINES.section = 'Verksamhetsklasserna'` (samma som FOODTRUCK).
- **Skäl:** `order262 balance.test.ts` kräver att varje section finns i speldesignens rubriker. 'Foodtruckens kök' finns inte där; 'Verksamhetsklasserna' är den naturliga ägaren för foodtruckens kök.
- **Källa:** `src/sim/__tests__/balance.test.ts`, konvention från FOODTRUCK, GASTGIVERI, OLKROG etc.
- **Ändras tillbaka:** lägg till rubriken 'Foodtruckens kök' i speldesignen och byt section.

### 2026-12-07 · 360F1 · Storpack/småpack och ekologiskt svinnmått skjuts
- **Beslut:** datamodellen och UI för två paket-storlekar per råvara samt ett ekologiskt mått i bokslutet läggs som separata jobb.
- **Skäl:** båda är datamodellsändringar som inte ryms i F1:s scope; F1 fokuserar på termen "Förbered kvällen" och marginalen per rätt, som båda kan göras i ren UI/sträng.
- **Källa:** ORDER 360F1 §3 och §4.
- **Ändras tillbaka:** utred storpack/småpack i egen order; lägg ekologiskt svinnmått i bokslutet under 360G eller egen order.

### 2026-12-07 · 360A · Test som går igenom hela flödet läggs som regressionstest
- **Beslut:** `src/sim/__tests__/order360aFlow.test.ts` innehåller två tester: (1) ny spelare klarar brons i Stensöta och kan ta foodtrucken, (2) OPEN_SERVICE efter LADDER_TAKE kraschar inte. Playwright-scriptet `scripts/order360a-repro.mjs` körs manuellt mot `vite dev` och skriver `reports/order360a/`.
- **Skäl:** ORDER 360A kräver "skriv ett test som går igenom hela flödet". Sim-testet körs av CI; Playwright-scriptet är dokumentation för hur jag försökte reproducera.
- **Källa:** ORDER 360A sista meningen.
- **Ändras tillbaka:** ta bort `order360aFlow.test.ts` och `scripts/order360a-repro.mjs` + `scripts/order360a-prov.mjs`.
