# ORDER 360 – Efter provspelet av version 1

Från Anders, 2026-12-07. Skriven av Claude utifrån Anders provspel av version 1 (`main` efter ORDER 350) med röstanteckningar, och idéerna som togs fram under provspelet.

**Arbetssätt, stoppunkter och beslutsregler är desamma som i ORDER 350** (`documentation/orders/order350/ORDER_350_VERSION1_SJALVSTANDIGT.md`, avsnitt 0–1): en gren per delorder i en kedja från `main`, push efter varje delorder, beslutsloggen `ORDER_360_BESLUTSLOGG.md` med raden *Läge* överst, rubriken *Väntar på Anders*, ingen sammanslagning med `main`, och inga frågor mellan delordrarna. Något som är byggt men inte går att använda i spelarens flöde räknas inte som klart. Varje delorder har en rapport med minst en bild från `#playtest=1`.

**Mål M1–M7 från ORDER 350 ska fortfarande hålla** efter varje delorder som rör ekonomin (360F). Kör harnessen med 20 frön efter 360F och redovisa tabellen.

---

## Grundidén som ordern bygger på

> **Priset är ett löfte, och kunskapen är det som gör att man kan hålla det.**

Spelaren planerar, köper in, sätter pris, säljer och tar hand om det som blir över. Den som kan sitt kök svarar rätt, säljer ut och kan ta mer betalt. Den som inte kan tappar gäster och rykte. Den som köper in för lite stänger tidigt och sviker de gäster som hade planerat att komma. Kunskap gånger planering avgör kvällen.

---

## 360A – Spelet låser sig när foodtrucken startar (först, kritiskt)

Vid provspelet låste sig spelet när foodtrucken skulle börja köra efter inträdesprovet. Återskapa felet i `#playtest=1` (ny spelare → brons i Stensöta → foodtrucken → första kvällen), hitta orsaken, rätta den och skriv ett test som går igenom hela flödet.

---

## 360B – Startsidan och inramningen

I dag möter spelaren regelkortet "En säsong, åtta veckor…" och sedan direkt "Välkommen till Grythyttan" och en krog. Syftet med spelet syns inte.

1. **En ny startsida före allt annat** som ramar in spelet utifrån dess syfte:
   - *Vad spelet är:* ett spel om den kunskap som krävs för att bli professionell inom gastronomi och måltid – episteme, techne och phronesis – i en levande digital tvilling av Grythyttan.
   - *Varför det är värt att spela:* vad man lär sig (råvaror, dryck, matsäkerhet, ekonomi, bemötande, hållbarhet, omdöme) och att kunskapen syns i en portfölj.
   - *Hur man spelar:* Måltidens hus för kunskap och prov → verksamheten (foodtruck, vinbar, bistro …) → kvällen → resultatet. En bild av vägen.
   - *Vad man kan vinna:* att växa från foodtruck till krog, rykte i byn och en portfölj som visar vad man har visat.
   - *Bakgrund:* Grythyttan, Måltidens hus (Sevillapaviljongen) och Campus Grythyttan, kort.
   - *Spellägen:* "Spela mot byn" (lokalt mot AI) är öppet. "Kampanj" och "Online" visas som kommande.
2. Texten ska väcka lust, inte vara en manual. Ett första utkast skrivs av Code utifrån konstitutionen och märks utkast; Anders godkänner.
3. **"Spelets regler"** samlar alla regler som spelaren behöver: ett provförsök per nivå och paviljong per dag, att övningen bara ger krediter första gången, vad medaljerna öppnar, tillståndet och platsavgifterna, menyraderna, säsongens längd.

---

## 360C – Orienteringen och morgonen

Morgonskärmen ("Vad vill du göra i dag?" med Plats 1 och Plats 2, Satsa eller Paviljong) upplevs rörig. Spelaren förstår inte vad hon väljer, vart hon går eller varför.

1. **Gör morgonen till en tydlig orientering:** vad dagens två val är, vad Måltidens hus ger och vad verksamheten ger, med en mening var.
2. **En karta över vägen:** vad som är öppet nu, vad som öppnas härnäst och vad som krävs (medaljer, kapital). Exempel: "Vinbaren öppnas med brons i Stensöta och Metodköket och 60 000 kr i kassan." Kunskap ger fler verktyg när spelaren visar att hon kan hantera dem.
3. **Satsningarna flyttas** från morgonens rullflik till förberedelsen före kvällen (360F). Man satsar när man har bestämt sig för att köra en service. Antalet möjliga satsningar växer med medaljerna, och de låsta syns med sitt krav (till exempel ekologiska råvaror, dyrare vin).
4. **Allt som är låst syns som låst:** laget, anställningar, råvaror, satsningar och krogarna (vinbaren och bistron) är grå med en rad om vad som öppnar dem, före första provet och senare (ORDER 313). Vid provet gick allt att välja.
5. **Tiden syns alltid:** vilken service, dag, datum, vecka och hur lång säsongen är ("Vecka 1 av 8 · onsdag 3 juni · kvällsservice").
6. **Vägen tillbaka** från vyn Krogen till dagens val är tydlig och syns alltid. Den låg tidigare under kamerans knapprad.

---

## 360D – Måltidens hus

1. **Ordna förloppet med dra och släpp.** Pilar för att flytta korten tas bort.
2. **Varje kort är ett naturligt steg i handlingen,** aldrig en allmän regel. Gå igenom alla förlopp. Exempel: i crêpe Suzette ersätts "Häll aldrig direkt från flaskan nära en öppen låga" med ett steg i handlingen, till exempel "Ta pannan från lågan och häll likören i en slev", och det kritiska steget blir det. Säkerheten ligger i stegets ordning, inte i en uppmaning.
3. **Svarsalternativen blandas** varje gång en fråga visas, så att rätt svar inte går att lära sig efter plats. Förklaringen som säger "B lockar …" ska peka på alternativets text och inte på bokstaven.
4. **Öva och Prov känns olika:**
   - *Öva:* spelaren väljer först ämne (till exempel vin, kaffe, livsmedelssäkerhet, bemötande) och kan läsa en kort bakgrund före frågorna. Lugnt läge.
   - *Prov:* strikt, med tid och utan bakgrund. Regeln "ett försök per nivå och dag" står vid knappen.
5. **Summering efter provet:** antal rätt, vilka ämnen som gick bra och sämre, och vad resultatet ger (360E).
6. **Ordval:** "salen" om personalen byts mot "matsalspersonalen" i hela banken och i spelets texter (Kalastorget, frågan om dricksen, med flera).

---

## 360E – Från medalj till foodtruck

1. **Medaljsidan visar nästa steg:** att spelaren har klarat inträdet och att en foodtruck står ledig vid Torget, med en knapp dit. Den som vill öva mer kan stanna i Måltidens hus.
2. **Resultatet ger en kortare väg, men inget steg hoppas över:**
   - 6 av 8: grundvillkor.
   - 7 av 8: större startkapital eller lån hos banken.
   - 8 av 8: det största.
   - **Varje medalj som tas innan foodtrucken startas** ger ett större lån och ett större val på hjulet (punkt 3).
   Talen i `balance.ts`. Vad medaljerna ger står i "Spelets regler" och på morgonens karta.
3. **Lyckohjulet för inriktningen.** När spelaren tar foodtrucken snurrar ett hjul som avgör köket:
   - Fälten (23): svensk grill, Balkan, nordafrikanskt, mexikanskt, brasilianskt, thailändskt, dansk smørrebrød, pinchos och tapas, libanesiskt, indisk gatumat, vietnamesiskt, japanskt, koreanskt, grekiskt, turkiskt, etiopiskt, peruanskt, karibiskt, italienskt, amerikansk barbecue, kinesiska dumplings, georgiskt, finskt och samiskt.
   - **Valfrihet efter kunskap:** en medalj = hjulet avgör; två medaljer eller 7 av 8 = ett nytt snurr eller val mellan två; tre medaljer eller 8 av 8 = fritt val.
   - **Bara spelbara kök kan vinnas.** Ett kök är spelbart när det har en egen frågebank och meny. I version 1 är det svensk grill. Övriga visas på hjulet som "kommer" och hjulet landar inte på dem. Bygg datamodellen (`TRUCK_CUISINES` i `balance.ts`: namn, rätter, råvaror, gästgrupper, frågebankens id) så att ett nytt kök blir spelbart genom att lägga till innehåll. Claude skriver innehållet till Balkan och pinchos och tapas i en innehållsorder.
4. **Namnet på foodtrucken:** vid namngivningen står köket ("Din foodtruck: svensk grill").

---

## 360F – Inköp, lager, pris och kvällen vid vagnen

### Förberedelsen före kvällen
1. **Ett steg mellan morgonen och kvällen:** "Förbered kvällen". Där ser spelaren kassan och lagret, köper in, väljer menyrader, sätter priser och gör satsningar. Därefter "Öppna för kvällen".

### Inköp och lager
2. **Lagret syns alltid** (till exempel "Korv: 46 kvar · Bröd: 52 · Senap: räcker till 80"), också under kvällen.
3. **Storpack och småpack.** Leverantörerna säljer storpack billigare per enhet och småpack dyrare. Storpack köps för flera dagar; tar det slut måste spelaren komplettera med småpack, och råvarukostnaden stiger.
4. **Hållbarhet.** Färskvaror har ett antal dagar innan de måste kastas. Det som kastas är **svinn**, i kronor och som ett ekologiskt mått i bokslutet.
5. **Råvarukostnad per portion** ställd mot priset, så att marginalen syns per rätt och ändras med hur man köper in.

### Pris
6. **Spelaren sätter priset på sina rätter**, inom ett spann kring grundpriset (förslag ±40 %).
7. **Priset är ett löfte.** Gästerna jämför pris och upplevd kvalitet med konkurrenterna samma kväll. Ett högt pris kräver att produkten, servicen och svaren håller. Annars tappar spelaren gäster och rykte. Ett rimligt pris med god kvalitet bygger stamgäster.

### När maten tar slut
8. **Tar varorna slut stänger vagnen tidigt.** Gäster som kommer senare – också de som hade planerat att komma – står vid en stängd vagn, och ryktet sjunker. Kvällens resultat säger hur många som blev utan.

### Kvällen vid vagnen
9. **Frågekortet tar mindre plats** och ligger vid sidan, så att det som händer vid vagnen syns.
10. **En ring under den som frågan gäller** – gästen, personalen eller platsen – medan kortet visas. Spelaren ser vem som frågar.
11. **Mer att göra mellan situationerna:** fler gäster har frågor (tre punkter) som spelaren kan välja att hjälpa. Första kvällen förklarar ett tips: "Klicka på gäster med tre punkter – hjälper du dem tjänar du krediter och fler gäster." Det står också i teckenförklaringen.
12. **Platsvalet förklarar avgifterna:** tillståndet (1 500 kr i veckan) betalas alltid och omfattar Torget; övriga platser kostar en avgift per kväll utöver tillståndet. Varje plats visar vad man får för avgiften (fler gäster, andra gästgrupper).

### Mål
- **M8:** en spelartyp som köper in efter behov tjänar mer än en som köper för mycket (svinn) och en som köper för lite (tidig stängning).
- **M9:** ett högt pris utan kunskap ger lägre eget kapital än ett rimligt pris; ett högt pris med kunskap ger högre.
- M1–M7 håller fortfarande.

Lägg till de spelartyper som behövs i harnessen för M8 och M9.

---

## 360G – Efter kvällen: recensioner och historik

1. **Recensionerna dyker inte upp av sig själva.** "Vad byn säger" samlas i en lokaltidning eller inkorg som lyser när något nytt finns. Spelaren öppnar den när hon vill. Gamla recensioner sparas.
2. **Kvällsbokslutet står kvar** tills spelaren går vidare.
3. **Historiken:** varje service sparas och kan jämföras med tidigare: ekonomi, social och ekologisk hållbarhet (laget, svinn, ursprung), situationerna, vad som gick bra och dåligt och inom vilket område, och recensionerna.
4. **Kvällens största orsak:** bokslutet pekar ut det som påverkade resultatet mest, till exempel "Varorna tog slut 21.40 – 18 gäster blev utan" eller "Tre fel svar om kryddningen".
5. **Veckans bästa och sämsta ögonblick** efter veckan, kopplade till kunskapsformen.

---

## 360H – Grafiken, en gång för alla

Vid Torget ser gatorna konstiga ut, och på vägen mot kyrkan står en byggnad eller ett staket på vägen.

1. **Ett test som hittar sådana fel:** inga byggnader, staket, murar eller föremål får ligga på en körbar väg eller gata i kartan, och vägarna ska ha rätt bredd efter sin klass. Kör det på hela byn och redovisa fynden med koordinater och bilder.
2. **Rätta alla fynd** och lägg testet i sviten, så att felen inte kommer tillbaka.
3. Bilder före och efter från Torget och vägen mot kyrkan.

---

## 360I – Byn som minns

1. **Stamgäster som minns:** några stamgäster får namn och minns spelarens kvalitet, pris och om maten tog slut sist. De berättar för andra, åt båda hållen.
2. **Byns kalender:** marknadsdagar, konserter i kyrkan, väder och konferenser syns några dagar i förväg och påverkar hur många som kommer. Den hjälper spelaren att planera inköpen.
3. **Personalen växer:** medhjälparen lär sig av spelarens rätta svar och klarar fler situationer själv.
4. **Inspektören kommer:** livsmedelsinspektionen kommer ibland utan förvarning, oftare om spelaren har slarvat (svinn, fel svar om matsäkerhet, kylan). Det som har hänt under veckan avgör utfallet. En händelse som växer fram ur spelarens val, som konstitutionen vill.
5. **Signaturrätten:** när spelaren har svarat rätt på många frågor i sitt kök öppnas en signaturrätt som bara hon kan sälja och som får ett högre pris.
6. **Åsa berättar säsongen:** vid vändpunkter (första vinsten, första förlusten, ny medalj, ny lokal) kommenterar Åsa kort, så att säsongen blir en berättelse.

---

## Inte i den här ordern

Följande sparas i visionen om spellägena och byggs när servern finns:
- tre spellägen: lokalt mot AI, kampanjer på omkring 30 minuter med ny start var 30:e minut, och online på grythyttan.online;
- lag som fördelar proven mellan sig, så att medaljerna räknas för laget;
- dueller på torget mellan krogar, där byns gäster röstar.

---

## Ordning och leverans

360A först. Därefter 360B–360I i ordning. 360F är störst; dela den gärna i 360F1 (förberedelsen, lager, storpack och svinn), 360F2 (pris) och 360F3 (kvällen vid vagnen), och kör harnessen efter F1 och F2.

Slutleverans: kedjan pushad, rapporter med bilder, beslutsloggen med sammanfattning, M1–M9 i en tabell med 20 frön och en rekommenderad ordning för sammanslagning.
