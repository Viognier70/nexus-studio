# Leverans 2026-12-18 · D18 – inledningen, Hyttebanken och lyckohjulet

Brief: `BRIEF_DESIGN_D18_INLEDNINGEN_HYTTEBANKEN_OCH_HJULET.md`. Beslut: `BESLUT_PROVSPEL_2026-12-18.md`.

Samma palett, typografi och format som D14–D17b: Young Serif och Figtree, papper `#f5ead5`, mörkt `#2c1e15` och guld `#efc75e` / `#d7a24c`. Kunskapsformerna har färgerna Veta `#2f4b6e`, Göra `#7a4e1a` och Bedöma `#4f6b45`.

**Grundreglerna är följda:**
- spelet varnar inte och ger inga prognoser;
- inga varumärken och inga verkliga personer eller företag (se öppen fråga 1 om Gästgivaregården);
- inga lån från tv-program eller andra spel;
- det som är låst syns som siluett med sitt krav;
- **inga texter om samtycke** (A7).

## Innehåll
- **Prototypen:** `prototyp/D18 - Inledningen, Hyttebanken och hjulet.dc.html`, med `support.js` och `d18Strings.js`. Bilderna ligger i `prototyp/d18/`: scenerna som SVG, både breda och kvadratiska för telefonen, examinatorernas porträtt och siluetter samt `bg-torget.jpg` från D14a. Prototypen öppnas via en lokal webbserver, som tidigare. Panelen till höger väljer:
  - skärm;
  - inledningens steg;
  - bankens del;
  - hjulets läge (i vila, snurrar, resultat);
  - format (1280 × 720, 1024 × 600, 1180 × 820, 390 × 844) och språk (svenska eller engelska).

  Knapparna i prototypen leder vidare: *Nästa*, bankens flikar, *Snurra hjulet* och de andra.
- **Strängarna:** `d18Strings.js`, med alla nya texter som `{ sv, en }`. Lyckohjulets kök (`cz.*`) är kopierade från D15.
- **Kontrollbilderna:** `kontrollbilder/1280x720/`, `1024x600/`, `1180x820/` och `390x844/`. Varje format har 14 bilder, 56 bilder totalt.

## Bildlista (samma 14 bilder i alla fyra format)

| Nr | Bild |
|---|---|
| 01 | Inledningen 1: Åsa högst upp i Måltidens hus blickar ut över Grythyttan |
| 02 | Inledningen 2: Måltidens hus och de fem platserna |
| 03 | Inledningen 3: Tre sätt att kunna |
| 04 | Inledningen 4: Hyttebanken och kreditnämnden |
| 05 | Inledningen 5: vägen från foodtrucken mot en egen krog |
| 06 | Banken 1: bankens rum och kunskapsgrunden (introduktionen) |
| 07 | Banken 2: kreditnämnden med tre rapporter och två siluetter |
| 08 | Banken 3: erbjudandet, genvägen och kunskapsvägen |
| 09 | Banken 4: tillbaka, där summan har växt sedan sist |
| 10 | Banken 5: sälja verksamheten |
| 11 | Lyckohjulet i vila |
| 12 | Lyckohjulet snurrar |
| 13 | Lyckohjulet med resultatet |
| 14 | Paviljongerna i Måltidens hus, alla fem samtidigt |

## 1. Inledningen
- **Ordningen** är densamma i alla format: först bilden och Åsa, sedan berättelsen och sist valen. De tre delarna ligger i var sin zon och aldrig ovanpå varandra.
  - Liggande format: bilden tar 63 % av höjden, berättelsen ligger på papper under, och valen ligger i en mörk rad längst ned.
  - Telefon: bilden tar 41 %, och scenen beskärs kvadratiskt så att Åsa syns.
- **Bild 1:** Åsa sitter på stenbröstvärnet högst upp i Måltidens hus, sedd snett bakifrån. Hon är stor i bild, med den breda blå hatten (som i D6 och D14a). Hon blickar ut över sjön, den röda kyrkan, den gula gästgivaregården, campus, Kalastorget med ljusslingor och gatorna i kvällsljus.
- **Berättelsen** följer resan: Måltidens hus → Hyttebanken → foodtrucken → växa mot en egen krog. Ingen fast speltid nämns, och *8 veckor* finns inte med.
- ***Tre sätt att kunna*** (bild 03) står med beslutets text ordagrant. De grekiska orden står i liten kursiv text.
- **Valen:** *Hoppa över inledningen* och *Nästa*. Sista steget har *Se inledningen igen* och *Börja i Måltidens hus*. Prickarna visar steg 1–5.

## 2. Hyttebanken och kreditnämnden
- **Bankens rum:** en påhittad banksal i spelets stil, med panel, höga fönster mot byn, klocka och bankens namn målat på väggen. Kreditnämnden sitter vid ett långbord och spelaren står framför. I liggande format finns flikarna *1 Banken · 2 Kreditnämnden · 3 Erbjudandet · 4 Tillbaka · 5 Sälja*. På telefonen står i stället aktuell del och *2 / 5* i huvudet.
- **Kunskapsgrunden** (bild 06) är bankens introduktion, utan namn och märkt *Förslag*. Under texten står de tre sätten att kunna och var de prövas.
- **Kreditnämnden** (bild 07):
  - fem examinatorer, en per plats, minst en per sätt att kunna;
  - varje rapport visar provet, resultatet (medalj och *x av 8 rätt*), datum och ett kort omdöme;
  - utan prov syns examinatorn som siluett, med yrke, sätt att kunna, plats och *Prövar: … i …*. Namnet visas först efter provet (se öppen fråga 5).
- **Erbjudandet** (bild 08):
  - summan (*25 000 kr*), *Grundat på rapporter från 3 av 5 examinatorer* och de tre medaljerna;
  - kassan, kassan med lånet och insatsen för foodtrucken;
  - genvägen *5 000 kr. Det enda lånet utan prov.*;
  - kunskapsvägen *Med medaljer lånar banken ut 10 000–40 000 kr*;
  - *Öva mer och kom tillbaka*.
- **Tillbaka** (bild 09): två staplar, *Förra besöket · 11 juni 25 000 kr* och *I dag · 18 juni 32 000 kr*, med *+7 000 kr*, *4 av 5 examinatorer har rapporterat* och den nya rapporten från Stensöta.
- **Sälja** (bild 10):
  - marknadspriset, uppdelat i vagnen och utrustningen, kundkretsen och ryktet samt vad som är kvar på lånet (verksamhetens värde, 384D);
  - vad pengarna kan användas till: spara kapitalet, eller köpa en större verksamhet, med vinbaren öppen och bistron som siluett med sitt krav;
  - *Sälj för 46 000 kr* och *Behåll vagnen*.

## 3. Lyckohjulet
- **Flaggor och namn:** varje kök har sin flagga ytterst i fältet. Det samiska köket har den samiska flaggan:
  - fälten röd, grön, gul och blå;
  - ringen blå mot stången och röd mot flyktkanten;
  - kontrollerat mot Flags of the World och finland.fi.
- **Större text:** namnen på hjulet är 28 i hjulets enheter (D14b hade 21) och syns i dator- och surfplatteformaten. På telefonen visar hjulet bara flaggorna, och namnet står stort i navet och i panelen.
- **Tre lägen:**
  - i vila: *Snurra* i navet, de fyra spelbara köken med flaggor och *Snurra hjulet*;
  - snurrar: rörelseoskärpa och båglinjer, och knappen är grå med *Hjulet snurrar …*;
  - resultat: det valda fältet förstorat under pilen, samt flaggan och *Libanon · Libanesiskt* i panelen med *Välj Libanesiskt* och *Snurra en gång till*.

## 4. Paviljongerna i Måltidens hus
- **Alla fem platserna syns samtidigt i alla fyra formaten, utan rullning:** fem kolumner i liggande format och fem rader på telefonen.
- **Varje plats visar** ikon, namn, sätt att kunna, vad den prövar, status (medalj eller *Inget prov ännu*) och *Gå hit*.
- **Överst** står Åsas råd för spelare som inte har valt inriktning (beslutet, avsnitt 5). Längst ned står *Till Hyttebanken*.

## Examinatorerna (påhittade, kontrollera mot verkliga personer)

| Namn | Yrke | Sätt att kunna | Plats | Prov i prototypen |
|---|---|---|---|---|
| **Margit Ljungvret** | måltidsforskare | Veta | Måltidsbiblioteket | Råvaror och säsonger · brons · 6 av 8 |
| **Tobias Hyttnäs** | måltidshistoriker | Veta | Gastronomiska teatern | inget prov ännu (siluett) |
| **Leila Grytberg** | kökschef | Göra | Metodköket | Grundprovet i köket · silver · 7 av 8 |
| **Oskar Sjövinge** | sommelier | Göra | Stensöta | siluett i bild 07, silver · 7 av 8 i bild 09 |
| **Signe Torvalla** | restaurangekonom | Bedöma | Kalastorget | En kväll på torget · guld · 8 av 8 |

Efternamnen är valda för att vara ovanliga. Ingen sökning har gjorts. Kontrollera dem innan de används. Porträtten är tecknade i D14a:s figurstil och liknar ingen verklig person.

## Textförslag till Anders (samlade)
Alla står i `d18Strings.js` på svenska och engelska. *Tre sätt att kunna* är beslutets text och inget förslag.

**Inledningen**
1. *Åsa · högst upp i Måltidens hus* · **Välkommen till Grythyttan.** Jag heter Åsa. Härifrån ser jag sjön, kyrkan, Gästgivaregården, campus, Kalastorget och alla gatorna. Någonstans där nere ligger din egen krog en dag. Vägen dit går genom det du kan.
2. *Öva och pröva* · **Allt börjar i Måltidens hus.** Fem platser: Måltidsbiblioteket, Gastronomiska teatern, Metodköket, Stensöta och Kalastorget. Här övar du så mycket du vill. När du är redo gör du prov, och examinatorn skriver en rapport.
3. *Det som prövas* · **Tre sätt att kunna** (beslutets text).
4. *Hyttebanken* · **Banken läser rapporterna.** Hyttebankens kreditnämnd har examinatorer för alla tre sätt att kunna. Nämnden väger samman dina prov och erbjuder ett lån. Du kan alltid öva mer och komma tillbaka.
5. *Din väg* · **Sedan är vägen din.** Din första verksamhet är en foodtruck på Torget. Därifrån kan du växa, mot en vinbar, en bistro och till sist en egen krog i Grythyttan. Det finns ingen klocka. Du bygger så länge du vill.

**Kunskapsgrunden (bankens introduktion, förslag)**
> **Därför kräver banken tre sätt att kunna.** En krog bärs av mer än ett recept. Den som bara vet kan förklara men inte laga. Den som bara kan laga står handfallen när kvällen tar en oväntad vändning. Och omdöme behöver något att stå på. Så har hantverket alltid lärts: genom kunskap, genom övning och genom erfarenhet av verkliga situationer. Därför vill Hyttebanken se alla tre innan den lånar ut: att du vet, att du kan göra och att du kan bedöma.

**Kreditnämnden och banken**
- *Varje examinator rapporterar hur ditt prov gick. Medaljerna är deras rapporter.*
- **Examinatorernas omdömen:**
  - Ljungvret: *Säker på råvarorna, osäker på säsongerna.*
  - Grytberg: *Rent och snabbt. Såsen bröts en gång.*
  - Sjövinge: *Bra val till fisken, tveksam till desserten.*
  - Torvalla: *Läste kön och prioriterade rätt.*
- **Erbjudandet:**
  - *Hyttebanken erbjuder ett lån på … Grundat på rapporter från 3 av 5 examinatorer.*
  - *Genvägen: 5 000 kr. Det enda lånet utan prov.*
  - *Kunskapsvägen: Med medaljer lånar banken ut 10 000–40 000 kr, efter vad rapporterna visar.*
- **Tillbaka:** *Välkommen tillbaka · Summan har växt sedan sist · Ny rapport sedan sist*.
- **Sälja:**
  - *Marknadspris · Verksamhetens värde, som i bokslutet*;
  - *Spara kapitalet: Pengarna står kvar på kontot medan du övar och prövar mer.*;
  - *Köpa en större verksamhet*.

**Paviljongerna**
- **Åsas rad:** *Åsa: Alla fem platser är öppna. Biblioteket och teatern prövar Veta, Metodköket och Stensöta Göra, och Kalastorget Bedöma.*
- **Vad platserna prövar:**
  - biblioteket: råvaror, säsonger och näring;
  - teatern: måltidens historia och kultur;
  - Metodköket: teknik och tillagning, för kock och måltidskreatör;
  - Stensöta: vin, dryck och servering, för sommelier;
  - Kalastorget: beslut i stunden, med gäster och kö.

## Öppna frågor
1. **Gästgivaregården** är ett verkligt företag i Grythyttan. Beslutet och briefen vill att den syns. Den är ritad som en allmän gul gård utan skylt och nämns bara i Åsas text. Behåll namnet eller skriv *gästgiveriet*? Samma fråga gäller i mindre grad Måltidens hus och campus, som finns i spelet sedan tidigare.
2. **Lånebeloppen:** ORDER 388A ger bara intervallet (genvägen 5 000 kr, med medaljer 10 000–40 000 kr). Det finns ingen regel för hur rapporterna blir en summa. 25 000 kr (brons, silver och guld) och 32 000 kr (fyra medaljer) är exempel.
3. **Insatsen för foodtrucken (15 000 kr)** och **kassan (3 200 kr)** är exempel. Insatsen finns inte i underlaget. Vinbarens 30 000 kr och bistrons 60 000 kr kommer från `balance.ts` enligt D14a.
4. **Marknadspriset (46 000 kr)** och dess delar är exempel. Uppdelningen i tillgångar, kundkrets och skuld behöver stämma med 384D.
5. **Siluetten döljer examinatorns namn** tills spelaren har gjort provet (*Examinator · sommelier*). Ska namnet synas från början?
6. **Regionerna:** Balkan, Nordafrika och Karibien har ingen egen flagga. De har en neutral jordglob i kökets färg. Ska köken delas upp i länder (till exempel bosniskt, marockanskt och jamaicanskt), eller ska symbolen stå kvar?
7. **Finskt och samiskt** är i dag ett kök och visar därför två små flaggor, Finlands och den samiska. Förslaget är att dela det i två kök, så att det samiska köket får hela fältet och sin egen flagga.
8. **Kökens flaggor:**
   - BBQ har USA:s flagga, Dumplings Kinas, Pinchos Spaniens och Smørrebrød Danmarks. Pinchos kommer från Baskien. Ska den baskiska flaggan användas i stället?
   - Flaggorna är förenklade för att synas i liten storlek: emblemen i Mexikos, Etiopiens och Libanons flaggor, Sydkoreas trigram och USA:s stjärnor. Till spelet föreslås officiella flaggfiler i public domain.
9. **Åsas råd efter inriktning:** bara läget *inte valt* är ritat. Raderna för kock och måltidskreatör (Metodköket) och för sommelier (Stensöta) behöver skrivas. Jag kan lägga till dem.
10. **Hjulets läge** visar D14b:s mittenläge (*7 av 8 rätt*). Lägena för 6 och 8 rätt är oförändrade från D14b.
11. **Bankens namn i scenen** är målat i serif och ritas med Georgia i SVG-filen. I spelet bör texten sättas i Young Serif.
12. **Studien** finns inte med i D18. Texterna om samtycke skriver Anders (A7).

## Beslut 2026-12-18 16:14 (Anders: "jag godkänner allt")
- Examinatorernas namn och yrken godkänns som de står.
- Alla textförslag godkänns: inledningen, kunskapsgrunden, omdömena, bankens texter, paviljongernas rader och Åsas rad.
- Gästgivaregården nämns vid namn, ritad som allmän gul gård utan skylt.
- Balkan, Nordafrika och Karibien behåller den neutrala regionsymbolen.
- Finskt och samiskt delas i två kök, så att det samiska köket får hela fältet och sin egen flagga. Detta kräver en ändring i speldatan (24 kök) och går till Code.
- Pinchos får den baskiska flaggan. Officiella flaggfiler i public domain används i spelet.
- Siluetten döljer examinatorns namn tills provet är gjort.
- Lånesummor, insats och marknadspris står kvar som exempel tills ORDER 388A/391 ger formeln.
- Kvar att skriva: Åsas råd för kock och måltidskreatör samt för sommelier (öppen fråga 9).
