# Leverans 2026-12-14 · D15 – resan uppåt

## 0. Godkänd 2026-12-14 (Anders), med tre rättelser
1. **`{mult}` och `{loan}`** är märkta i `d15Strings.js` som värden ur `balance.ts` (ORDER 384D). Prototypen visar exempeltalen 3,2 och 40 000 kr.
2. **Målraden** räknar nu det som återstår: 60 000 − 41 300 − 18 000 ger *Kvar: 700 kr*.
3. **Referenserna** på *Om spelets kunskapsgrund* är nu:
   - Aristoteles;
   - Herdenstam 2004 (licentiatavhandling, KTH);
   - Herdenstam 2011 (*Den arbetande gommen*, doktorsavhandling, KTH);
   - Crichton-Fock & Spence 2024 (*Journal of Wine Research* 35(2), 139–159);
   - en rad om att avhandlingarna publicerades under namnet Herdenstam, med ORCID och gusto.science/foundation.

   Gustafsson (FAMM) och Flyvbjerg är borttagna. De svenska titlarna står med engelsk översättning inom hakparentes, och ORCID är 0000-0003-3762-483X. Kontrollbilderna 03 och 08 är tagna om.

Spelbara kök och konkurrenter är godkända som exempel, och Code hämtar dem ur spelets data.


Provspelet 2026-12-11 (`PROVSPEL_2026-12-11_ORDER_384_D15.md`): del C (D15 till Design) ritad, med besluten i del A som regler, och A4 och A7 ritade eftersom ORDER 384 väntar på D15 för dem. Kärnan: spelet ska kännas som en resa uppåt, där spelaren ser vart den är på väg och vad nästa steg kostar.

**Namnet:** D15 användes redan för *Lokalerna och platserna* (2026-10-12). Mappen heter därför `d15-resan-uppat`.

## Innehåll
- `prototyp/D15 - Resan uppat.dc.html` med `d15Strings.js` och bakgrunderna i `prototyp/d14a/`. Panelen väljer skärm, panel i menyraden, storlek och språk.
- `d15Strings.js`: alla nya strängar `{ sv, en }`. Kökens namn har en kort form för hjulet och en hel form för listan.
- `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`: 12 bilder per storlek.

## C1 Menyernas struktur
- **En fast rad** med *Kartan*, *Måltidens hus*, *Din verksamhet*, *Byn* och *Portfolion*. Varje knapp har en ikon och ett namn, och den öppna panelen lyser i guld.
- **En panel i taget.** Ett nytt val ersätter den öppna panelen. Varje panel har *Stäng* uppe till höger, och Stäng tar spelaren tillbaka till kvällen (ORDER 384A punkt 7).
- **Anpassningen:** i 1280 × 720 står raden lodrätt längs vänsterkanten och panelen öppnas bredvid. I 1024 × 600 lägger raden sig vågrätt längs nederkanten och panelen öppnas ovanför. Kamerans knappar står alltid vid högerkanten och krockar aldrig med raden eller panelen.
- **Panelernas innehåll** i prototypen är rubrikerna, för att visa strukturen. Innehållet finns redan i D13b och D14a.

## C2 Kartan över vägen
- **En tecknad översiktskarta** med sjö, skog, berg och en ram. Vägen slingrar från Måltidens hus via foodtrucken och vinbaren till stjärnkrogen bakom bergen.
- **Två vägar till foodtrucken (A1):** *Kunskapsvägen* går över kullen och är heldragen i guld. *Genvägen* går rakt längs sjön och är prickad. Båda har en rad om vad de ger.
- **Foodtrucken** är spelarens och lyser. **Vinbaren** står som en mörk siluett med sitt krav. Bistron, restaurangen och det som kommer efter ligger i dimma och står som *?*. Stjärnan glöder svagt bakom bergen för att väcka längtan.

## C3 Målraden och verksamhetskorten
- **Målraden (A2):** *Mot Vinbar · 60 000 kr · du har 41 300 kr · värdet 18 000 kr*, med en stapel där kassan är heldragen och värdet randigt. Under stapeln står hur mycket som återstår.
- **Korten liknar Monopols fastighetskort:** ett färgat band med namnet och raderna Pris, Fasta kostnader per vecka, Platser, Möjlig intäkt per kväll och Kräver.
  - **Foodtrucken** är märkt *Din*.
  - **Vinbaren** är nästa steg och lyfts upp en aning.
  - **Kortet efter vinbaren** ligger med baksidan upp, med *?*, enligt A1.
- **Banken efter veckan** har tre val: *Sälj och ta steget*, *Låna* och *Vänta en vecka*. Där står också regeln för värdet med multipeln.

## C4 Lyckohjulet
- **23 fält** med symbolen ytterst och det korta namnet längs radien. Texten vänds så att den alltid kan läsas och aldrig står upp och ned.
- **Det valda fältet** står under pilen överst, förstorat 10 % med skugga, och upprepas i rutan *Hjulet stannade på* med stor symbol och hela namnet.
- **Bredvid hjulet:**
  - en lista med alla 23 kök, där det valda är markerat (som i ORDER 384A punkt 10, men nu tillsammans med det läsbara hjulet);
  - fält som inte är spelbara: gråbeige på hjulet och *kommer* i listan;
  - de tre lägena för valfrihet ovanför listan.
- **Symbolerna** är egna och enkla, en per kök: grill, spett, tagine, taco, churrasco, skål och så vidare.

## C5 När personalen kommer
Fyra rutor i spelets bild av Grillstugan, med tider:
1. **Du ringer** *(0:00)*: ett kort med cykel, moped och taxi, där snabbare kostar mer.
2. **Hon kommer** *(0:05–0:40)*: en streckad väg från kanten, nålen och en rad i kanten med *Sara är på väg · cykel · 3 min*.
3. **Förklädet på** *(0:40–0:43)*: cykeln parkeras, förklädet knyts vid dörren och hennes ring tänds.
4. **I arbete** *(0:43 →)*: hon står vid luckan, kön går från 9 till 5 och gästerna visar nöjdare tecken.

## C6 Byn i kväll
- **En panel uppe till höger** över byn i kvällsljus, med klockan och en grön punkt som visar att den uppdateras.
- **En rad per krog:** gäster (tal och stapel), intäkt ≈, dricks och betyg (fem prickar). Spelarens rad ligger överst och är markerad.
- **Konkurrenterna** i exemplet är Grillvagnen, Gästgivaregården, Cornelis och Pizzerian.

## C7 Kunskapsformerna
- **Tre kort:** Veta, Göra och Bedöma i stora bokstäver med det grekiska ordet litet under (A6). Varje kort har en ikon (öga, händer, våg), en mening om spelarens situation och ett exempel ur spelet.
- **Sidan *Om spelets kunskapsgrund*** är ett lugnt dokument med en innehållslista. Avsnitten är *Tre sätt att kunna*, *Det dubbla greppet*, *Hur spelet använder modellen* och *Referenser*. Knappen *Tillbaka till spelet* står överst, och sidan avbryter inte spelet.

## C8 Kvällens prov
- **Ett band överst:** *Kvällens prov · Ryktet har stigit i veckan* och *Recensenten har kommit*. Bandet pulserar svagt tills spelaren har svarat.
- **Strålkastaren:** resten av bilden mörknar, och en guldring ligger under gästen.
- **Kortet nere till vänster:** *Bedöma phronesis* och *Väger tungt för rykte och dricks*, tidsbågen, frågan och tre svar. Det är samma kort som situationskortet, mindre och vid sidan, så att det som händer vid vagnen syns.
- **Orsaken** (*Ryktet har stigit i veckan*) visar att momentet växer ur simuleringen (A3).

## A4 En ny möjlighet efter kvällen
- **Två kort:** *Catering till ett bröllop på Gästgivaregården*, som är öppet (*Kräver silver i Stensöta · Du har det*), och *Vinprovning på Kalastorget*, som är låst (*Kräver guld i Stensöta*). Det låsta kortets knapp är *Öva i Stensöta*, så att spelaren ser var kunskapen finns.

## A7 Samtycket
- **Strukturen enligt A7:**
  - märkningen *UTKAST – ej juridiskt granskad*;
  - *Spela* alltid valt, med *Spelet fungerar fullt ut utan samtycke*;
  - en egen, tom ruta för att bidra med anonymiserade data;
  - platshållare där texten ska stå;
  - raden om att samtycket kan tas tillbaka;
  - *Fortsätt* och *Hoppa över*.
- **Ingen riktig text** är skriven, och ingen ruta är förkryssad.

## Flaggat
- **Exempelvärden:** alla belopp, gäster, betyg, multipeln, transporttider och kostnader (150/300/450 kr) är exempel. Strängarna har platshållare och värdena kommer ur `balance.ts`, kalibrerat i harnessen (ORDER 384D).
- **Spelbara kök:** vilka kök som är spelbara finns inte i spelet. Prototypen visar svensk grill, mexikanskt, libanesiskt och italienskt som exempel, och resten som *kommer*. I v1 finns bara Grillstugan (svensk grill) ritad.
- **Konkurrenterna och deras typ** i Byn i kväll är exempel. Listan kommer ur spelets krogar.
- **Det dubbla greppet** förklaras utifrån D8 (*analysen höll* / *upplevelsen höll*). Anders bör bekräfta formuleringen.
- **Referenserna:** Aristoteles, Gustafsson m.fl. 2006 (Five Aspects Meal Model) och Flyvbjerg 2001 bör stämmas av före publicering. Jag har inte läst gusto.science i det här arbetet, och meningarna om kunskapsformerna är egna utkast.
- **Kvällens prov:** recensenten är exemplet. Fler moment (inspektören, allergigästen, regnet, VIP) använder samma band och kort med sin egen ikon och orsak.
- **C5** är en storyboard med tider, inte en färdig animation. Klippen för cykel och förkläde finns inte i riggen och behöver beställas om de ska synas i 3D.
- **Samtyckets text** skrivs inte av Design (A7). Platshållarna ska ersättas av dataskyddsombudets text.
