# Leverans 2026-12-16 · D16 – kylen, torrförrådet och korta datum

ORDER D16 (`BRIEF_DESIGN_D16_KYLEN_OCH_KORT_DATUM.md`), på D14b, D14c och ORDER 389 punkt 1b. Code bygger funktionerna i ORDER 390. Samma palett, typografi och format som D14c: Young Serif och Figtree, papper `#f5ead5`, mörkt `#2c1e15`, guld `#efc75e`/`#d7a24c`, rött `#9e3b2c` och grönt `#2f7a3f`/`#4f6b45`.

**Beslut 2026-12-16 (Anders):** spelet varnar inte. Att lära sig när man behöver titta i kylen, och när ett parti med kort datum lönar sig, är samma hårda läxa som de andra ekonomiska besluten om aktiviteter och satsningar. Lagret visas som fakta i samma ton för alla varor. Uppmaningen *Titta i kylen*, det röda märket *I kväll* och raden *Ditt lager i kväll* på erbjudandet är borttagna. Konsekvensen kommer efteråt, i bokslutet och historiken.

**Stilreferens:** D14c rev 2 (`nexus-leverans-2026-12-14-d14c-kvallen-och-efterat`). D14b-zippen finns inte bland filerna, så förberedelsens övriga delar (meny och pris, satsningar och plats) är ritade som platshållare märkta *Som i D14b*.

## Innehåll
- **Prototypen:** `prototyp/D16 - Kylen och korta datum.dc.html`, med `d16Strings.js`, `support.js` och bakgrunden `prototyp/d14a/bg-vagnen.jpg`. Den öppnas via en lokal webbserver, som D14c och D15. Panelen till höger väljer:
  - skärm;
  - lagret i dag (något går ut i kväll eller inte);
  - veckan (första veckan eller vecka 2);
  - partiet med kort datum (sålt eller slängt);
  - område i historiken;
  - storlek och språk.
- **Strängarna:** `d16Strings.js`, med alla nya strängar som `{ sv, en }`. Platshållarna i `{klamrar}` kommer ur `balance.ts` eller ur tillståndet.
- **Kontrollbilderna:** `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`, 8 bilder per storlek.

| Nr | Bild |
|---|---|
| 01 | Förberedelsen med lagret som sammanfattning, med något som går ut i kväll |
| 02 | Förberedelsen utan något som går ut i kväll |
| 03 | Kylen och förrådet, vecka 2: partier i alla tre lägen och ett parti med kort datum |
| 04 | Kylen och förrådet, första veckan: *Fyll på som i går* är låst |
| 05 | Erbjudandet med kort datum |
| 06 | Bokslutet med kort datum sålt |
| 07 | Bokslutet med kort datum slängt |
| 08 | Historiken med köksprocent per kväll och markering för kort datum |

## 1. Lagret som sammanfattning i förberedelsen
Ersätter lagerraden i D14b.
- **Tre rader:** korv, bröd och tillbehör, med antal och hållbarhet, till exempel *Bröd 46 st · 18 går ut i kväll*. Tillbehör räknas i portioner.
- **Raden om vad som räcker** står i rubriken: *Räcker till 46 portioner · Bröd tar slut först*.
- **Hållbarheten står som fakta**, i samma ton för alla varor (*8 går ut i kväll*, *håller veckan ut*). Ingenting markeras som en varning (beslut 2026-12-16).
- **Varje rad har *+ Fyll på*** (se flagga 4).
- **Knappen *Öppna kylen och förrådet*** krävs aldrig. Raden bredvid säger *Behövs inte för att öppna. Spelet tar alltid det som går ut först.*
- **Ingen uppmaning:** knappen ser likadan ut varje morgon. Briefens *Titta i kylen* är borttagen efter beslutet 2026-12-16. Spelaren lär sig själv när hon behöver titta.
- **Dagens val** ligger på en egen rad nederst: *Till morgonen* och *Öppna luckan i kväll*.

## 2. Kylen och torrförrådet
En vy i 2D, ingen 3D-modell.
- **Två skåp:** kylen (kall grå metall) med korv och de låsta hyllorna *Mejeri* och *Kött*, och torrförrådet (trä) med bröd och tillbehör.
- **Varje parti är en låda på hyllan** med antal, inköpsdag (*köpt mån*), hur länge varan håller (*håller 3 kvällar*) och läget. Lådan längst till vänster står längst fram, och under hyllan står *Längst fram · säljs först*.
- **Tre lägen:** *Färskt* (grön kant), *Går ut i morgon* (orange kant) och *Går ut i kväll* (röd kant och röd etikett). Etiketten står alltid i text.
- **Kort datum** är en mörk etikett med en klocka ovanpå lådan.
- **Fyll på:** *+ Storpack* och *+ Småpack* vid varje vara, alltså inköpet från D14b flyttat till rätt hylla.
- **Fyll på som i går:** en gul knapp uppe till höger, med vad den köper (*korv 20 · bröd 28*). Första veckan är den grå och låst, med *Visas efter första veckan* (bild 04).
- **Teckenförklaringen** står nederst, med regeln *Spelet tar alltid det som går ut först.*

## 3. Erbjudandet med kort datum
- **Kortet** ser ut som ett följesedelsblad från leverantören: en blå kant överst, en lastbil och *Erbjudande från leverantören · Torsdag morgon · gäller till 12.00*. Det har inga röda prislappar och inga utropstecken.
- **Tre fält:**
  - *Mängd*, med valet 20 st eller 40 st för större partier;
  - *Pris*, 9 kr/st, med *ordinarie 15 kr/st* och *40 % rabatt* i en neutral etikett;
  - *Håller*, 1 kväll, med *går ut i kväll*.
- **Två kolumner:**
  - *Om partiet säljs*: högre marginal (6 kr mer per korv), räddad mat och ekologiskt +;
  - *Om det blir över*: svinn, miljöavgift per korv och ekologiskt −.
- **Ingen ledtråd om det egna lagret** på kortet (beslut 2026-12-16). Att mer korv inte hjälper när brödet räcker till 46 portioner måste spelaren själv se i förberedelsen eller i kylen.
- ***Avstå* och *Köp partiet · 180 kr*** har samma vikt, så att kortet inte puttar mot ett köp. Summan följer mängden.
- **Kortet står kvar** tills spelaren har valt.

## 4. Efter kvällen
- **Bokslutet** behåller formen från D14c och får tre nya rader, markerade med ljusgul bakgrund i bilderna:
  - en egen rad över hela bredden om kort datum:
    - såld: *Kort datum · 20 av 20 sålda · räddad mat · ekologiskt +0,1*, med *Köpt i morse för 9 kr/st. Gick åt före 21.00.*;
    - svinn: *Kort datum · 8 slängda · miljöavgift 140 kr · ekologiskt −0,2*, med *12 såldes, 8 gick ut vid stängning.*;
  - *Köksprocent* längst ned i Ekonomin, med stapel och förklaringen *varor delat med intäkt*;
  - *Miljöavgift · svinn* i Ekonomin när något har slängts.

  Ekologisk i Hållbarheten visar förändringen (+0,1 eller −0,2).
- **Historiken** får fliken *Köksprocent* (en stapel per kväll) och under varje kväll med kort datum en mörk etikett med klocka: *20 sålda* eller *8 slängda*. Jämförelsetabellen får raderna *Köksprocent* och *Kort datum*.

## Flaggat (kräver regler eller data som inte finns)
1. **Hållbarheten räknas på två sätt.** ORDER 389 säger *bröd 1 kväll*, och briefen säger att partiet med kort datum *håller 1 kväll* och kastas samma kväll. Briefens exempel *Bröd: 52 · 18 går ut i kväll* fungerar däremot bara om bröd som köps i dag håller till i morgon. Prototypen räknar så här:
   - utgångskvällen är inköpsdagen + N kvällar (bröd 1, korv 3, tillbehör 7);
   - kort datum går ut samma kväll som det köps.

   Anders behöver avgöra om *1 kväll* betyder *bara i kväll* eller *i kväll och i morgon*. Gäller det första går allt bröd ut varje kväll, och då behöver flagga 5 lösas.
2. **Lagret räknas i dag i portioner.** `truckInventory.ts` har 60 portioner (`SAUSAGE.perEvening`), som D14c redan flaggade. D16 behöver tre varor med egna partier: antal, inköpsdag och hållbarhet per parti. *Räcker till* blir den minsta av korv, bröd och tillbehör.
3. **Först in, först ut eller det som går ut först.** Briefen säger *äldst först*. Ett parti med kort datum köps i dag men går ut i kväll, så med strikt *äldst först* säljs det sist och blir svinn. Prototypen ställer det som går ut först längst fram och säljer det först. Bland partier som går ut samma kväll säljs det äldsta först.
4. **Knappen krävs aldrig, men inköpet flyttas till hyllorna.** Om man bara kan fylla på i kylen måste spelaren öppna den. Därför har varje rad i sammanfattningen kvar *+ Fyll på*. Mitt förslag är att storpack och småpack öppnas direkt på raden, och att kylen visar samma knappar vid hyllan.
5. **Uppmaningen är struken** (beslut 2026-12-16), och därmed också frågan om när den ska komma. Kvar står frågan om spelet ska ha händelser för varorna (*något har hänt med varorna*), till exempel strömavbrott i kylen eller en felaktig leverans. De syns i så fall först i kylen och i bokslutet, utan varning.
6. **Erbjudandet har inga regler.** Hur ofta det kommer, vilken vara, mängd, rabatt och sista tid (*gäller till 12.00*) är exempel. Prototypen visar bara korv. Rabatten 40 % och priserna 9 och 15 kr/st är briefens procentsats med påhittade belopp.
7. **Miljöavgiften och de ekologiska poängen.** 17,50 kr per korv kommer ur briefens exempel (140 kr för 8). Ekologiskt +0,1 och −0,2 är också briefens exempel. Det behöver bestämmas om de gäller per parti eller per vara och om de skalas med mängden.
8. **Köksprocenten** definieras här som varor delat med intäkt. Varor är kvällens inköp, och därför är de 1 400 kr i båda bokslut. Om ORDER 389 menar förbrukade varor, eller har ett mål (till exempel 30–35 %), bör historiken få en mållinje och färg efter målet. I dag har staplarna en enda färg.
9. **Storpack och småpack** (korv 40/10, bröd 40/10, tillbehör 60/20) är exempel. D14b har de riktiga, men D14b-zippen finns inte här.
10. **Mejeri och kött** är låsta med *Öppnas när menyn får en rätt som behöver det*. Ingen regel säger vad som öppnar dem.
11. ***Fyll på som i går*** köper samma mängder som gårdagens inköp. *Efter första veckan* är tolkat som från dag 8.
12. **Kvällens största orsak** har två nya texter: *Inköpet stämde – inget svinn* och *Regnet – 20 gäster och korv över*. `biggestCause` saknar nycklar för dem.
13. **Exempelvärden:** alla belopp, gäster, antal och datum (torsdag 11 juni, vecka 2) är exempel. Bokslutets två utfall gäller samma torsdag för jämförelsens skull. I historiken är svinnkvällen lördagen.
14. **Leverantören** har inget namn, eftersom spelet inte har några leverantörer. Om korven kommer från Bergslagen (D14c) kan leverantören heta något därifrån.
15. **Var erbjudandet kommer i flödet:** förslaget är före förberedelsen, så att lagret och *Räcker till* redan räknar med partiet.
