# ORDER 389 till Code – spänningen vid vagnen: lagret och kön

Från: Anders (Vision Owner), 16 december 2026.
Uppdaterad 16 december med 389F (kalibreringen).
Bakgrund: Anders, 16 december: "det absolut viktigaste i det här läget är att det ska vara spännande."

Spelet har tre ögonblick som bär spänningen:
- kön som växer medan lagret sjunker;
- kvällens prov (A3);
- målraden, när nästa steg kommer nära (A2).

Den här ordern gäller det första, eftersom det kommer varje kväll. Målet är känslan av att *nästan* hinna, men inte riktigt, och att spelaren själv kan göra något åt det mitt i kvällen.

Underlag: D14c, *Kvällen vid vagnen*: tidsraden, lagret, *Slut för i kväll* och bokslutet med största orsak. Dessutom `truckInventory.ts`, `SAUSAGE` och `CLOCK` i `balance.ts`, D15 C5 (*När personal kommer*) och grundregeln om synliga val.

**Gren:** `order-389` från `order-388`. Finns den inte än, utgå från `order-387`.
- Varje delorder bekräftas med en skärmbild eller en kort skärminspelning från synlig Chrome. Tester räcker inte som bevis.
- Slå inte ihop med main utan mitt ja.
- Alla nya tal läggs i `balance.ts` under `TENSION` med en kommentar ("ORDER 389 … Anders 2026-12-16"). De är startvärden som kalibreras i harnessen.
- Om något kräver regler eller data som inte finns, flagga det i rapporten i stället för att hitta på.

---

## 389A. Kön mot lagret, synligt hela kvällen

1. **Lagret** visas i tidsraden enligt D14c, med portioner kvar, stapeln och lägena normal, *Få kvar* (`SAUSAGE.lowAt`) och *Slut*.
2. **Nytt bredvid lagret:** *I kön: 14 · räcker till 11*. Talen kommer ur kön som den är just nu och lagret som det är just nu.
   - När kön är längre än lagret blir raden orange och visar *3 i kön blir utan*.
   - När lagret räcker till hela kön är raden neutral.
3. **De gäster i kön som inte kommer att få mat** markeras svagt i scenen, med en tunn orange ring vid fötterna. Spelaren ser då *vilka* som blir utan, inte bara hur många.
4. **Ingenting döljs eller byts bort automatiskt** (grundregeln). Raden uppdateras i takt med klockan, inte snabbare.

## 389B. Nedräkningen

1. **De sista portionerna:** från `TENSION.countdownFrom` (startvärde 10) räknas lagret ned portion för portion. Siffran är större, och stapeln pulserar svagt för varje portion som säljs.
2. **Klockan:** när lagret når *Få kvar* visar tidsraden en uppskattning, *slut runt 21.40*, räknad på takten de senaste 30 minuterna. Uppskattningen märks *ungefär* och uppdateras.
3. **Ljud:** om spelet har ljud, ett kort och lågt ljud vid varje såld portion under nedräkningen och ett tydligare ljud när luckan stängs. Finns inget ljudsystem, flagga det och bygg inget nytt.

## 389C. Spelarens drag mitt i kvällen

Spänning kräver att spelaren kan göra något. När kön är längre än lagret visas en liten rad med tre val. Den visas bara när valen är möjliga, och varje val syns med sitt pris och sin följd.

| Val | Vad som händer | Kostnad och risk (startvärden) | Kunskapsform |
|---|---|---|---|
| **Skicka efter mer** | En springpojke hämtar ett småpack hos leverantören i byn | Småpacket kostar 1,5 × vanligt pris (`TENSION.rushBuyPriceK`) och kommer efter 2 halvtimmesrutor (`TENSION.rushBuyDelayCells`). Kön kan hinna ta slut innan dess | Göra |
| **Säg till kön** | Spelaren går ut och säger hur många som får mat | De som blir utan går lugnare. Ryktesförlusten för gäster som blir utan halveras (`TENSION.toldQueueRepK` 0,5). Några går direkt | Bedöma |
| **Dela de sista** | De sista portionerna blir halva portioner till halva priset | Fler gäster får något, men nöjdheten per gäst sjunker (`TENSION.halfPortionSatisfactionK` 0,7) | Bedöma |

- Varje val kan göras en gång per kväll.
- Valen ger evidens i portfolion när utfallet är gott, i samma format som situationerna.
- **Flagga:** om springpojken behöver en befintlig leverantör eller butik i byn. Hitta inte på en riktig butik. Använd en påhittad leverantör om ingen finns i spelet.

## 389D. Efteråt: "nästan"

1. **Bokslutets största orsak** (D14c) visar hur nära det var:
   - *Varorna tog slut 21.40 – 18 gäster blev utan. Ett storpack till hade räckt.*
   - När det räckte med liten marginal: *Det räckte – 2 portioner kvar när luckan stängdes 23.00.*
2. **Historiken** (D14c) får en rad per kväll med när lagret tog slut, eller hur mycket som blev kvar. Spelaren ser då sitt eget mönster över veckan.
3. **Svinnet** står kvar som motvikt: den som alltid köper för mycket ser det i *Svinn och ursprung*.

## 389E. Kalibrering, tester och harness

**Målen i harnessen**, med 20 frön per spelartyp:

| Spelartyp | Kvällar med *Få kvar* | Kvällar med *Slut* | Kvällar med svinn över 10 portioner |
|---|---|---|---|
| Kunnig | 30–60 % | 10–30 % | under 15 % |
| Ignorerande | 40–80 % | 30–60 % | 20–50 % |

- **Ingen strategi ska vara bäst:** "köp alltid max" ska ge mer svinn än den kunniga spelaren, och "köp alltid minst" fler kvällar med *Slut*.
- **Rapportera hur ofta de tre valen i 389C används** och vad de ger. Inget val ska vara rätt varje gång.
- **Tester:**
  - raden *räcker till* stämmer mot kön och lagret;
  - nedräkningen startar vid `countdownFrom`;
  - valen i 389C kan göras en gång och har sina kostnader;
  - uppskattningen *slut runt* stämmer inom en halvtimme i 8 av 10 fall i harnessen.
- **Kör M1–M9 igen** och bekräfta att inget mål bryts.

## 389F. Kalibrering: kvällarna ska vara olika (beslut 16 december)

Bakgrund: harness v2 (commit 96928c18) visade att efterfrågan är 75 gäster varje kväll tisdag–lördag, eftersom `FOODTRUCK.capPerEvening` = 75 kapar den. Prognosen blir då alltid rätt. Den kunniga spelaren får 0 % *Få kvar* och 0 % *Slut*, och spänningen saknas. Målet för en kunnig spelare är *Få kvar* 30–60 % och *Slut* 10–30 %.

1. **Skilj efterfrågan från kapaciteten.**
   - *Efterfrågan* är hur många som vill äta i kväll: platsens gäster × veckodag × väder × rykte × slump.
   - *Kapaciteten* är hur många vagnen hinner servera per halvtimmesruta. Använd den om den redan finns. Annars, nytt `TENSION.servePerCell`: startvärde 8 med spelaren och medhjälparen, plus 3 med extra personal.
   - `capPerEvening` slutar vara ett tak för efterfrågan.
   - Under rusningen 19.30–21.00 är efterfrågan högre än kapaciteten, så kön växer.
2. **Slumpen per kväll:** efterfrågan varierar med ±15 % (`TENSION.demandNoise`), dragen med fröet efter att spelaren har köpt in.
   - Vädret för kvällen syns på morgonen som en prognos.
   - Prognosen stämmer i 7 fall av 10 (`TENSION.weatherForecastHit`). Annars blir vädret ett steg bättre eller sämre.
3. **Spridningen mellan veckodagarna** ska märkas. Medel per veckodag ska ligga ungefär mellan 45 och 75 på Torget, med de veckodagsfaktorer som finns i `DISTRICTS`. Rapportera minsta, medel och största efterfrågan per veckodag igen.
4. **Försäljningen sker gäst för gäst.**
   - Lagret räknas ned per serverad gäst, inte i hopp per tick, så att nedräkningen (389B) syns i spelet.
   - *Få kvar* mäts som att lagret någon gång under kvällen låg på `SAUSAGE.lowAt` eller lägre medan kön inte var tom.
5. **Uppskattningen** *slut runt* gäller först när minst 8 portioner har sålts den kvällen (`TENSION.estimateMinSold`). Före det visas ingen uppskattning, och testspelaren skickar inte efter mer.
6. **Harnessen** körs över 4 veckor (vecka 1–4), så att svinnet hinner synas. Svinn mäts per kväll som det som blir över och går ut.
7. **Kalibrera** `demandNoise`, `servePerCell` och vid behov `SAUSAGE.lowAt` tills den kunniga spelaren hamnar i målen.
   - **Kunnig:** *Få kvar* 30–60 % och *Slut* 10–30 %.
   - **Alltid max:** mer svinn än den kunniga spelaren.
   - **Alltid minst:** flest kvällar med *Slut*.
   - **Valen:** inget av de tre ska vara gott i över 90 % av fallen.
   - **Bevaka:** M1–M9 ska vara gröna, och kvällarna får inte bli så snåla att ekonomin kraschar.
8. **Rapportera** tabellen per spelartyp, efterfrågan per veckodag och de valda startvärdena med motivering.

### 389F kalibreringsbeslut (16 december, efter commit cfe2de60)

Harnessen visade efterfrågan 33–84 med snitt 55–70 per veckodag, vilket är bra. Den kunniga spelaren fick *Få kvar* 60 % och *Slut* 0 %, eftersom *Skicka efter mer* räddade 19 kvällar av 20. Beslut:

- **Höj inte efterfrågan** (`truckDemandK`). Snitten ska stanna inom 45–75.
- **Skicka efter mer blir osäkert:**
  - leverantören stänger kl. 20.00 (`TENSION.rushBuyLastClock`);
  - leveransen tar 1–3 halvtimmesrutor, slumpad med fröet (`TENSION.rushBuyDelayCells: [1, 3]`);
  - spelaren ser *kommer om 30–90 min*, inte exakt tid.
- **Kapaciteten** `servePerCell` ska gälla i servicen och ankomsterna nu, enligt punkt 1. Den är ingen följdorder.
- **Väderprognosen** syns på morgonen i förberedelsen, enligt punkt 2.
- **Testspelarna:**
  - den kunniga behåller sin marginal på 10 %;
  - den ignorerande köper varje kväll samma mängd, lika med snittet av efterfrågan i vecka 1, och struntar i veckodag och väder.
- **Harnessen** körs i 4 veckor, och svinnet mäts som det som blir över och går ut (punkt 6).
- **Målen står kvar** (punkt 7). *Skicka efter mer* får vara gott i högst 90 % av fallen.

### 389F kalibreringsbeslut 2 (16 december, efter commit 7850383b)

Harnessen visade att den kunniga och den ignorerande spelaren får nästan samma resultat: *Få kvar* 90 % och 85 %, *Slut* 0 % och 0 %. Kunskapen gör alltså ingen skillnad. Det är huvudfelet och ska rättas före allt annat. Beslut:

1. **Nytt huvudmål:** den kunniga spelaren ska klara sig tydligt bättre än den ignorerande. Det betyder färre *Slut*, mindre svinn och ett resultat per vecka som är minst 15 % högre. Målen i punkt 7 står kvar.
2. **Vädret påverkar Torget.** `DISTRICTS.list.torget.weatherK` får startvärdena sol 1,15, regn 0,6, blåst 0,85 och svalt 0,9. Prognosen på morgonen (`weatherForecastHit` 0,7) blir då värd att läsa.
3. **Skicka efter mer ger ett småpack, 5 portioner,** en gång per kväll. Valet räknas som *gott* bara om ingen gäst blev utan efter leveransen.
4. **Mätningen i harnessen:**
   - val och utfall räknas per kväll, inte per frö;
   - svinnet ska mätas så att *alltid max* (80 portioner när snittet är 52–69) syns. 0 % svinn där är ett mätfel. Rätta det och förklara orsaken;
   - *Få kvar* mäts som tidigare.
5. **Den kunniga testspelaren** räknar på *efterfrågan*, alltså alla som ville äta inklusive de som blev utan, aldrig på sålda portioner. Prognosen är samma veckodag de tidigare veckorna gånger väderprognosen, plus 10 %. Spelaren ser samma tal i bokslutet (*blev utan*), så en verklig spelare kan göra samma sak.
6. **Den ignorerande testspelaren** köper som förut: snittet för vecka 1 varje kväll.
7. **Skärmbilden** *nästan räcker* ska visa lagret på 5 eller mindre och kön på 5 eller mer.
8. **Om målen fortfarande inte nås:** rapportera tabellen och stanna. Ändra inte `truckDemandK`, `servePerCell`, lånen eller multipeln utan beslut.

### 389F kalibreringsbeslut 3 (16 december, efter commit 012e149f)

Mätningen är nu pålitlig: svinnet syns, och valen räknas per kväll. Det kunniga och det ignorerande testet fick ändå nästan samma resultat (+0,3 %). Två orsaker: huvudmålet mätte fel sak, och testspelarna använde valen likadant. Beslut:

1. **Huvudmålet byts.** Ordern ändrar bara inköpet och valen under kvällen. De kostar ungefär 500 kr per kväll av ett resultat på cirka 2 400 kr, så ett mål på hela resultatet går inte att nå här. Nytt mål: **inköpets kostnad** ska vara minst 25 % lägre för den kunniga spelaren än för den ignorerande.
   - Inköpets kostnad = blev utan × marginal per gäst + svinn × varukostnad per portion.
   - Resultatet per vecka redovisas fortfarande, men utan mål.
   - Kunskapens fördel i hela spelet mäts i M1–M9.
2. **Den kunniga testspelaren använder valen med omdöme:**
   - *Skicka efter mer* bara när den väntade bristen är 3 portioner eller fler, klockan är före 20.00 och radarn visar inflöde mot vagnen;
   - *Säg till kön* när bristen väntas bli större än 5;
   - *Dela de sista* när bristen väntas bli 5 eller mindre;
   - inget val när lagret väntas räcka.
3. **Den ignorerande testspelaren** använder *Skicka efter mer* först när lagret redan är slut, och inga andra val.
4. **Den kunniga spelaren i vecka 1** saknar historik. Den räknar på gårdagens efterfrågan (inklusive de som blev utan) × veckodagsfaktorn × väderprognosen, + 10 %.
5. **Alltid minst** går med förlust (cirka −700 kr per kväll). Det är rätt, den ska vara den sämsta strategin. Ingen ändring.
6. **Målen i punkt 7 gäller fortfarande:**
   - den kunniga spelaren: *Få kvar* 30–60 % och *Slut* 10–30 %;
   - inget val gott i över 90 % av fallen;
   - *Dela de sista* för den ignorerande låg på 100 %. Kontrollera att *gott* för det valet kräver något, till exempel att gästerna gick nöjda.
7. **Ändra inga parametrar för efterfrågan** (`truckDemandK`, `demandNoise`, `weatherK`, veckodagarna), `servePerCell`, lånen eller multipeln. Når 1–6 inte målen: rapportera och stanna.

### 389F kalibreringsbeslut 4 (16 december, efter 389G punkt 8)

Harnessen kör nu samma väg som spelet. Resultat:
- Den kunniga spelaren tjänar 11,5 % mer per vecka än den ignorerande. Kunskapen lönar sig.
- Den kunniga spelaren har *Få kvar* 35 %, vilket är inom målet, och *Slut* 40 %, vilket är för högt.
- **Alltid max ger högst resultat av alla, 1 611 215 kr mot den kunniga spelarens 1 379 574 kr.** Det strider mot konstitutionen (ingen strategi är bäst). Det ska rättas först.

Beslut, i den här ordningen:

1. **Förklara först varför alltid max vinner, och ändra inget innan dess.** Dela upp resultatet för alltid max och för den kunniga spelaren i intäkt, varukostnad, svinn (dras det från kassan?), antal gäster, ryktets utveckling över de fyra veckorna och hållbarheten. Rapportera orsaken.
   - **Om svinnet inte dras från kassan, eller räknas fel, är det ett fel.** Rätta det.
   - **Om orsaken är att ett lager som aldrig tar slut ger rykte och fler gäster:** föreslå hur svinnet ska kosta, till exempel genom det ekologiska hållbarhetsvärdet och verksamhetens värde (384D). Bygg inget förrän Anders har sagt ja.
   - **Mål:** alltid max ska tjäna mindre än den kunniga spelaren.
1b. **Anders beslut 16 december: så kostar svinnet.** Bygg det här när punkt 1 är förklarad och eventuella fel i den är rättade. Det kräver inget nytt ja.
   - **Miljöavgiften gäller foodtrucken.** ORDER 278 (`WASTE`) beslutade redan att svinnet hämtas mot en miljöavgift som växer med råvarans pris och mängd, men foodtruckens lager (`truckInventory.ts`) går en egen väg. Nytt `TRUCK_WASTE` i `balance.ts`:
     - avgift = svinnets inköpsvärde × `feeShareOfGoods` (startvärde 0,5), plus `pickupFeeSek` (startvärde 100 kr) när något slängs;
     - avgiften dras från kvällens kassa och står på en egen rad i bokslutet: *Miljöavgift för svinn*.
   - **Köksprocenten syns i bokslutet**, i kolumnen Ekonomin: (varukostnad + svinn + miljöavgift) / intäkt, med en kort rad om vad som är rimligt för en foodtruck.
     - Riktvärdet sätts som startvärde `TRUCK_WASTE.kitchenPercentTarget` 0,35.
     - Raden blir orange när köksprocenten ligger över riktvärdet.
     - Historiken (D14c) får köksprocenten per kväll.
   - **Svinnet sänker de ekologiska poängen** (`sustainabilityLevels.ecological`), startvärde −0,1 nivå per 5 slängda portioner. Kvällar utan svinn höjer dem långsamt igen, startvärde +0,05.
     - De ekologiska poängen påverkar redan multipeln i verksamhetens värde (384D) och sjöns gäster (388C).
     - I bokslutet: *Ekologiskt: −0,2 (12 portioner slängda)*.
   - **Varje livsmedel har sin egen hållbarhet.** Lagret delas upp i korv, bröd och tillbehör (senap och ketchup) i stället för en enda sort, portioner.
     - En portion kräver en korv och ett bröd. Tillbehören räcker till ett antal portioner.
     - Hållbarheten (`TRUCK_INVENTORY.shelfEveningsByItem`, startvärden som Anders kan ändra): räknas i kvällar *efter* inköpskvällen (rättelse 16 december, meddelande "brödet i 389"). Bröd 1 (köpt onsdag säljs onsdag OCH torsdag, går ut efter torsdagens service: lastEvening = day + 1); korv 3; tillbehör 7. Kort datum: 0 (går ut samma kväll som det köps).
     - Det som passerar sin hållbarhet blir svinn med miljöavgift. Det som håller får användas nästa kväll, äldst först.
     - Lagret i tidsraden (D14c) visar portioner, alltså det som tar slut först. Förberedelsen (D14b) visar varje livsmedel med dess hållbarhet, som i briefen: *Korv: 46 · Bröd: 52 · Senap: räcker till 80*.
     - Storpack och småpack gäller per livsmedel, med priserna i `balance.ts`.
   - **Målet efter 1b:**
     - alltid max ska tjäna mindre än den kunniga spelaren;
     - den kunniga spelaren ska hålla köksprocenten närmare riktvärdet än både alltid max och den ignorerande;
     - de ekologiska poängen ska skilja sig åt mellan spelartyperna;
     - rapportera allt detta i tabellen.
2. **Dela de sista gäller bara de sista portionerna**, högst 5 (`TENSION.halfPortionMax`), som blir 10 halva. Det kan inte rädda en stor brist.
3. **Säg till kön** räknas som gott när ryktesförlusten för dem som blev utan faktiskt halverades och minst 3 gäster blev utan. 0 % gott tyder på ett fel i villkoret eller i verkan. Kontrollera båda.
4. **Den kunniga testspelaren** skickar efter mer bara enligt regeln i beslut 3 (brist på minst 3, före 20.00, inflöde på radarn). Att den gjorde det varje kväll är ett fel.
5. **Alltid max och alltid minst använder inga val under kvällen.** De är rena strategier för inköpet. Gränsen på 90 % gäller den kunniga och den ignorerande.
6. **Inköpets kostnad räknas också med intäkten som förloras på halva portioner:** blev utan × marginal + svinn × varukostnad + halva portioner × halva priset.
7. **Om den kunniga spelaren efter 2–4 fortfarande har *Slut* över 30 %:** sänk `TENSION.demandNoise` från 0,15 till 0,10 och kör om. Mer än så ändras inte utan beslut.
8. **Rapportera:**
   - samma tabell som förut, med uppdelningen från punkt 1;
   - inköpets kostnad med halva portioner inräknade;
   - resultatet per vecka för alla fyra spelartyperna.
   Ändra inte lånen eller multipeln.

### 389F del 2: flödet i byn och radarn (Anders, 16 december)

Efterfrågan ska inte vara ett tal som bara finns i simuleringen. Byn har hela tiden ett flöde: folk som promenerar, går till en krog, äter och går därifrån. Spelarens verksamhet drar till sig eller stöter bort det flödet, och spelaren ska kunna *se* det och planera efter det, till exempel köpa in mer.

9. **Gästerna är personer i byn.**
   - Varje gäst som kan komma i kväll är en gående person med en gästgrupp (student, medel, hög, enligt `doorMix`), en position och ett mål.
   - Kvällens efterfrågan är de personer som faktiskt kommer fram, inte ett separat tal.
   - Använd de gående som redan finns i byn (`streetProfiles`, byns simulering). Flagga om de saknas.
10. **Samma person, två vyer.** Personen är en prick på radarn och en figur på gatan. Zoomar spelaren ut ser hon samma personer gå mot vagnen eller mot en konkurrent. Inga påhittade prickar.
11. **Personerna väljer.**
    - Varje person väljer krog med spelets gästval: kvalitet, pris och rykte, vägt efter gästgrupp och kvarter, som i `DISTRICTS`.
    - En person kan byta mål på vägen när ryktet eller priset ändras.
    - Konkurrenterna (AI) drar på samma sätt. Sänker Grillvagnen priset glider studenterna dit.
12. **Ryktet tar tid.** Ett gott svar, en god recension eller kvällens prov höjer ryktet. Personerna börjar vända först efter en fördröjning (`TENSION.rumourDelayMin`, startvärde 10 spelminuter). Ett dåligt utfall verkar på samma sätt, åt andra hållet.
13. **Radarn.**
    - En liten rund panel under kvällen, med vagnen i mitten och prickar som rör sig in från gatorna.
    - **Färg per gästgrupp:** studenter, medel och hög. Teckenförklaringen står vid radarn.
    - **Riktningen syns:** prickar på väg mot spelaren är fyllda, och prickar på väg mot en konkurrent är ihåliga och glider åt det hållet.
    - **Räckvidden** är ungefär en kvarts gångväg (`TENSION.radarHorizonMin`, startvärde 15 spelminuter). Bortom den är det dimma.
    - **Inga exakta antal.** Radarn visar rörelse och riktning, och högst en grov rad som *Många på väg hitåt* eller *Flödet går mot Gästgivaregården*. Annars försvinner spänningen.
14. **Inköpet blir en läsning av flödet.** Prognosen på morgonen, vädret, ryktet och radarn under kvällen ska tillsammans räcka för att en kunnig spelare ska hinna skicka efter mer (389C) när en våg kommer. De ska inte räcka för att alltid träffa rätt.
15. **Prestanda.** Om antalet figurer blir för stort får en figur stå för en liten grupp, men då samma grupp både på gatan och på radarn. Flagga det i rapporten.
16. **Harnessen**:
    - mäter hur mycket radarn hjälper: den kunniga testspelaren som läser radarn ska få färre *Slut* än en som inte gör det;
    - testar att radarns prickar är samma personer som figurerna på väg mot vagnen;
    - testar att fördröjningen gäller.
17. **Formen:** bygg radarn enkelt i D14c:s stil, med palett och typsnitt därifrån. Design får en egen brief om radarn senare. Inga lån från tv-program eller andra spel.

## 389G. Rättelser efter skärmbilderna (16 december)

Anders granskade `389f-almost-enough-5x5.png` och `389f-radar-mid-rush.png`. Lagerpanelen fungerar: *De sista · 4 · Slut runt 18.27 · 4 i kön blir utan* går att läsa direkt. Följande ska rättas.

1. **Radarn är tom.** Den visar bara vagnen och *Blandad rörelse*, inga prickar.
   - Varje gående person inom räckvidden (`radarHorizonMin`) ska synas som en prick, minst 6 px i 1024 × 600.
   - Ringen för räckvidden markeras svagt.
   - Är gatorna verkligen tomma står det *Lugnt på gatorna*, inte *Blandad rörelse*.
   - Lägg till ett test som säger att antalet prickar är lika med antalet gående inom räckvidden.
2. **Färgerna i radarn** ska gå att skilja åt och läsa mot den ljusa botten, kontrast minst 3:1, även i teckenförklaringen. Medel (orange) syns knappt i dag.
3. **Inga paneler får ligga ovanpå varandra** under kvällen, varken i 1280 × 720 eller i 1024 × 600.
   - Högerspalten ordnas uppifrån och ned: lagret med kön, sedan valen när de visas, sedan radarn.
   - Får de inte plats krymper radarn till en kompakt variant. Den klipper aldrig text.
   - Bevisa det med skärmbilder i båda storlekarna med alla tre panelerna synliga.
4. **Kön ska synas.** Antalet personer i kön vid vagnen ska vara lika med *I kön: N*. Om en figur står för en liten grupp (del 2, punkt 15), märk det i rapporten.
5. **Målraden** visar *Du kan ta steget* bara när alla krav är uppfyllda, både medaljerna (A1) och kapitalet. Priset rättas i 388F. Fram till dess står det *Vinbar · kräver 2 silvermedaljer* när medaljerna saknas.
6. **Under servicen:**
   - Åsas pratbubbla (*Nu har du visat vad du kan …*) visas aldrig medan kvällen pågår. Den hör till morgonen eller förberedelsen.
   - För foodtrucken heter rubrikerna *Kön vid luckan* och *Stämningen vid vagnen* (som ORDER 384A punkt 3).
   - Klockpanelen får inte skymma *Vägen mot stjärnan*.
8. **Byns flöde ägs av simuleringen (beslut 16 december, efter commit d6407f5d).** Prickarna, figurerna och gästerna är nu samma personer, och det är rätt. Men ankomsten sker i grafiken (`VillageLife` och rAF-loopen via `ADMIT_TRUCK_WALKERS`). Det bryter mot *Vision kvarteren* §5: simuleringen ska kunna köras utan bildskärm, på en server.
   - **Personerna och deras väg ligger i simuleringens tillstånd:** position, mål, grupp och omval enligt del 2 punkt 11–12. De uppdateras per tick i simuleringen, styrda av fröet, oberoende av bildfrekvens och av om fliken syns.
   - **`VillageLife` och radarn ritar bara det tillståndet.** De lägger aldrig till gäster.
   - **Harnessen använder samma väg** som spelet. Det ska inte finnas två sätt att skapa gäster för foodtrucken.
   - **Tester:**
     - samma frö ger samma kväll med och utan grafik;
     - en kväll ger samma utfall i 1×, 2× och 4×;
     - en flik i bakgrunden ändrar inte utfallet.
   - **Efteråt:** kör harnessen igen, eftersom efterfrågan nu kommer från personerna, och rapportera tabellen enligt kalibreringsbeslut 3.
7. **Nya skärmbilder:**
   - radarn mitt i rusningen, mellan 19.30 och 21.00, med prickar i minst två färger och på väg både mot vagnen och mot en konkurrent;
   - *nästan räcker* i båda storlekarna;
   - utzoomad vy (nivån Gatan) där samma personer syns på väg mot vagnen.

## Vänta med
- Hur valen i 389C ska se ut i slutform. Bygg dem i D14c:s stil, med kortets färger och knappar. Design kan få en egen brief senare.
- Kvällens prov och målraden. De får varsin order efter den här, med samma mål: spänning.

## Rapporten
- En skärmbild eller kort inspelning per delorder, och en från en kväll där lagret nästan räcker.
- Harnessens tabell.
- En lista över allt som har flaggats.
