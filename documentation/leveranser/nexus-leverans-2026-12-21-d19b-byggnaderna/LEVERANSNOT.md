# Leverans 2026-12-21 · D19b – Byggnaderna (version 4)

## Rättelse 2026-12-21 18:24 (Anders) – inlagd
- **Campus är Måltidens hus med Sevillapaviljongen.** Någon separat campus-paviljong finns inte. Måltidens hus heter nu *Måltidens hus, campus*.
- **Den låga byggnaden med mörka valmade tak** på gatubilden från Kvarnvägen (07-26 15.56.59) är ett annat hus. Den är struken som egen byggnad och står på listan *Foto saknas* som "den låga byggnaden vid Kvarnvägen". Den ritas när Anders har fotograferat den och sagt vad den är.
- **Modellen `M.campus` är borttagen** ur `bygg.js`, och strängarna för den är borttagna ur `d19bStrings.js`.

## Bildlista, version 4 (båda formaten, svenska och engelska)
| Nr | Bild |
|---|---|
| 01 | Översikt: fem byggnader och listan *Foto saknas* |
| 02 | Måltidens hus, campus (med Sevillapaviljongen) |
| 03 | Gästgivaregården |
| 04 | Kyrkan |
| 05 | Husen vid torget |
| 06 | Industribyggnaden vid Lokavägen (foto saknas, bara fotavtrycket) |

Bildlistan och campusraden längre ned gäller version 2 och är ersatta av den här.

---

## Version 3

## Beslut 2026-12-21 11:02 (Anders) – inlagda
Version 2 är godkänd med en rättelse:
- **Sevillapaviljongens pelare spärrar ut sig uppåt som träd**, så som på fotona.
  - Varje grupp är fyra lutande stolpar i rött och orange trä från en gemensam fot.
  - Stolparna lutar ut till 3,6 m från mitten under glastaket.
  - Ny del i `bygg.js`: `beam` (lutande stolpe mellan två punkter).

Svar på de öppna frågorna:
1. **Kyrkans tak:** mörkt grågrönt `#4f5d53`. Behålls.
2. **Glastakets mönster:** det egna mönstret behålls.
3. **Kaféhusets tak:** förblir streckat tills det finns ett foto.
4. **Gästgivaregården:** behåller tre takkupor.
5. **Kvällsljus:** fönstren lyser bara i hus som är öppna på kvällen eller där någon bor. Kyrkan, industrin och stängda verksamheter är mörka. I bilderna:

   | Byggnad | Kväll |
   |---|---|
   | Måltidens hus | lyser (öppet på kvällen) |
   | Gästgivaregården | lyser (restaurang och hotell) |
   | Kyrkan | mörk |
   | Industribyggnaden | mörk |
   | Torget, bostäderna (det vita huset och det långa röda huset) | lyser |
   | Torget, kaféhuset och lanthandeln | mörka (stängt) |

   I `bygg.js` styrs det av `dark: true`, på en hel modell eller på en enskild del. I spelet bör öppettiderna avgöra det, så att ett kafé som har öppet sent lyser.

**Nästa omgång** väntar på Anders foton av industribyggnaden, reningsverket, pizzerian, herrgården, kvarnen, stationen, Länsmansgården och Kärnhuset.

---

## Version 2, efter Anders foton

Brief: `BRIEF_DESIGN_D19_BYN_SOM_LEVER.md`, del 2.

**Underlag:**
- Anders foton i `documentation/references/district-1/`: Måltidens hus, kyrkan, Gästgivaregården, torget och Guldkringlan. Dessutom `district-2/karnhuset/` (bara text, inga foton).
- Gatubilderna i `documentation/references/grythyttan bilder/`.
- Codes `BYGGNADER_INVENTERING.md`.

**Anders rättelser och beslut 21 december är följda:**
1. Måltidens hus är Sevillapaviljongen: färgat glastak på trädlika pelare i rött och orange trä, och ett runt mörkt torn. Den vita flygeln behålls.
2. Kyrkan ritas helt.
3. Gästgivaregårdens huvudbyggnad är tvåvåningshuset på Prästgatan, utan skylt. Mörkgrått brutet tak med runda fönster i takkuporna, skorstenar och innergård med uteservering.
4. Husen vid torget är jämförda med fotona av torget och Guldkringlan. Inga skyltar eller namn.
5. Campus-paviljongen heter *campus-paviljongen* tills den är bekräftad. Den är inte Kärnhuset.

**Museibilder och vykort** (torget.jpeg, torget 3.jpg och de andra fotona från museer och vykort) är bara förlagor. Inga foton finns i paketet eller i prototypen. Allt är ritat från grunden.

Samma palett, typografi och `.dc.html`-format som D14–D19. **Det som inte syns på någon bild är streckat, inte gissat.**

## Innehåll
- **Prototypen:** `prototyp/D19b - Byggnaderna.dc.html`, med `support.js`, `d19bStrings.js` (svenska och engelska) och `d19b/bygg.js`.
- **Ritmotorn `bygg.js`:**
  - Varje byggnad är en modell i meter.
  - Delarna är lådor, sadeltak, valmade tak, brutna tak, pyramider, cylindrar, koner, lutande skivor och rutmönster för glastaket.
  - Fönster kan vara raka, rundbågade, runda eller silverpaneler.
  - Delar som inte syns på någon bild har `unknown: true`.
  - Samma modell ritas snett ovanifrån, som fasad och i kvällsljus.
- **Kontrollbilder:** `kontrollbilder/1280x720/` och `kontrollbilder/390x844/`, 7 bilder var på svenska. Samma bilder på engelska finns i `kontrollbilder/engelska/`.

## Bildlista (båda formaten)
| Nr | Bild |
|---|---|
| 01 | Översikt: sex byggnader med status och listan över det som saknar foto |
| 02 | Måltidens hus med Sevillapaviljongen |
| 03 | Gästgivaregården |
| 04 | Kyrkan |
| 05 | Campus-paviljongen |
| 06 | Husen vid torget |
| 07 | Industribyggnaden vid Lokavägen (foto saknas, bara fotavtrycket) |

Bild 02–07 visar var och en tre vyer: snett ovanifrån som i spelet, fasaden mot gatan och kvällsljus.

## Byggnaderna och vilka bilder som använts
Måtten är uppskattade från bilderna. Fotavtrycket i spelet ska följa kartdatan (OSM).

| Byggnad | Bilder | Ritat | Streckat, okänt eller eget |
|---|---|---|---|
| **Måltidens hus / Sevillapaviljongen** | maltidens-hus-i-norden 1, 2, 3; gatubilder 07-26 15.57.24, 15.56.43, 15.57.12 | **Det runda tornet:** mörkt, med glas nederst, höga fönster med silverpaneler och kvadratiska fönster överst, räcke, ljus trumma och gyllene kon. **Glastaket:** flackt sadeltak med färgade rutor (rött, blått, grönt, gult, orange, vitt, svart) och gul kant. **Pelarna:** grupper om fyra i rött och orange trä, sex grupper. **Övrigt:** ljusa flyglar på var sin sida om tornet med gul takfot, och den vita flygeln med gul påbyggnad. Fasadvyn ses lite underifrån så att takets färger syns | Den vita flygelns tak. **Glastakets mönster är eget** (slumpade rutor i fotonas färger), inte en kopia av konstverket. Pelarna är raka, inte utspärrade som i verkligheten. De triangulära stålfästena är utelämnade |
| **Gästgivaregården** | gästgiveriet.jpeg, gästgiveriet 4.jpeg, gästgiveriet3.jpeg (gården), gästgibveriet på prästgatan.jpeg (vinter) | **Huvudbyggnaden:** gavelhuset mot Prästgatan med runt fönster i gaveln, och den långa delen i två våningar med vita lister. **Gårdslängan:** mörkgrått brutet tak, tre takkupor (två med runda fönster och en med rundbåge), tre skorstenar. **Innergården:** grus och uteservering med vita parasoller | Huvudbyggnadens gårdssida. Tegelskorstenarnas exakta platser |
| **Kyrkan** | kyrkan.jpg, kyrkan.jpeg, kyrkan2.jpeg; gatubild 07-26 15.53.31 | **Kroppen:** röd träkyrka med långhus och korsarm, valmade tak, takkupor med vit gavel och vita rundbågade fönster. **Tornet:** rött i väster med spetsig huv, runda urtavlor och förgylld kula med spira. **Runt om:** stenmur kring kyrkogården | Koret i öster. Takets färg, se öppen fråga 1 |
| **Campus-paviljongen** | gatubild 07-26 15.56.59 | Oförändrad från version 1. Bara namnet är ändrat | Baksidan |
| **Husen vid torget** | torget.jpeg, torget2.jpeg, torget 3.jpg (museum och vykort), guldkringlan2.jpg, guldkringlan vid torget.jpg; gatubilder 07-26 16.10.00, 16.10.10, 16.00.38 | **Torget:** grustorg med allé i två rader stora lövträd. **Det vita huset:** två plan, grått sadeltak, skorsten. **Kaféhuset (Guldkringlan):** rött, tre plan med vita lister, ingång mitt på med betongramp och räcke, ingen skylt. **Övriga hus:** lanthandeln utan skylt och det långa röda huset | Kaféhusets tak (streckat). Husens ordning runt torget följer kartdatan, inte bilden. Baksidorna. Det mörka trähuset med valmat tak på de gamla vykorten är inte ritat: det är oklart om det står kvar |
| **Industribyggnaden vid Lokavägen** (Swedecote) | Bara kartan | Fotavtrycket, 117,6 × 76,1 m | Allt annat. Höjden 8 m är en platshållare |

## Foto saknas (flaggat, inte ritat)
- Industribyggnaden vid Lokavägen (Swedecote)
- Reningsverket
- Pizzerian (Pizzans hus)
- Herrgården
- Kvarnen
- Gamla järnvägsstationen
- Länsmansgården
- **Kärnhuset:** `district-2/karnhuset/` har text men inga foton. Fasad, färg och tak saknas. Jag följer anteckningarna och gissar inte, så Kärnhuset är inte ritat.

## Öppna frågor i version 2 (besvarade ovan)
1. **Kyrkans tak:** du skrev grönt. På alla tre fotona ser taket mörkt grått ut, med en svag dragning åt grönt i solen. Jag har valt mörkt grågrönt `#4f5d53`. Ska det vara tydligt grönt?
2. **Glastakets mönster:** jag har gjort ett eget mönster i fotonas färger, eftersom glastaket är ett konstverk. Är det rätt nivå, eller ska mönstret vara ännu enklare?
3. **Kaféhuset vid torget:** taket syns inte på fotona och är streckat. Har du ett foto av taket?
4. **Gästgivaregården:** har gårdslängan fler takkupor än de tre som syns på gården-fotot?
5. **Kvällsljus:** ska bara byggnader som är öppna på kvällen ha tända fönster?
