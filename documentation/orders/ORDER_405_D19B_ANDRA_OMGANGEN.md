# ORDER 405: D19b andra omgången in i 3D

Datum: 2026-12-21. Gren: `order-400`. Från: Anders (Vision Owner), via Claude.
Förutsättning: ORDER 404 Del 3 är klar för Måltidens hus, Gästgivaregården, kyrkan och torgets långhus.
Lägg in en rad i ORDER_REGISTRY innan arbetet börjar. Pusha efter varje del. Ingen merge till main.

## Underlag
- D19b version 5 (zip bifogad). Ersätt version 4 i `documentation/leveranser/nexus-leverans-2026-12-21-d19b-byggnaderna/`.
- Översättaren från ORDER 404 (`frontend/src/strategic/scene/d19b/translate.ts`) och orienteringsregeln (fasaden `y=0` vänds mot närmaste gata).

## Beslut (Anders 2026-12-21)
1. **Sevillapaviljongens pelare** byggs enligt version 5: raka stammar av fyra stolpar på betongfot, med sex gula strävor från stammens topp ut mot glastaket. **Stammarna behåller rött och orange trä**, som på fotona i `documentation/references/district-1/maltidenshus/`.
2. **Kvarnen och huset mittemot:** huset mittemot kvarnen kallas i spelet bara "huset mittemot kvarnen". Om det är kaféhuset är obekräftat: `// FLAGGAD: bestäms av Anders`. Båda är mörka på kvällen.
3. **Gamla stationen:** byggs i rött enligt version 5. Färgen och om huset står kvar är obekräftat: `// FLAGGAD: bestäms av Anders`. Mörk på kvällen. Ingen skylt eller text.
4. **Den låga byggnaden vid Kvarnvägen:** byggs enligt version 5 men kallas i spelet "den låga byggnaden vid Kvarnvägen". Om det är Kärnhuset är obekräftat: `// FLAGGAD: bestäms av Anders`. Kärnhuset `w193810921` lämnas orört tills Anders har svarat. Mörk på kvällen.
5. **Herrgården** lyser på kvällen (rum och möteslokaler).
6. Inga verkliga företagsnamn, organisationsnamn eller skyltar i spelet.

## Del 1: Pelarna på Sevillapaviljongen
Byt ut de utspärrade stolparna från version 3 mot stammar och strävor enligt beslut 1. Strävorna ska nå glastakets underkant, inte gå igenom det. Ta en bild från spelets vinkel och en från gatan.

## Del 2: Herrgården
Bygg den från `bygg.js`: vit, två våningar, åtta fönsteraxlar, mittparti med fronton och urtavla, balkong med vitt räcke, grön dörr och trappa, valmat tak, två skorstenar och häck framför. Det som är markerat `unknown: true` (gavlarna och baksidan) får neutral form utan påhittade detaljer.

## Del 3: Kvarnen och huset mittemot
Bygg kvarnen på södra stranden av älven och huset mittemot på norra. Ta med dammluckan, gångbron med gröna räcken och den lilla röda boden. Kontrollera mot kartdatan att älven och bron ligger där de ska. Om de inte stämmer, flagga det i stället för att flytta vattnet.

## Del 4: Gamla stationen
Bygg den enligt beslut 3 på stationens OSM-fotavtryck, med plattform och två spår. Kontrollera att spåren följer järnvägen i kartdatan.

## Del 5: Den låga byggnaden vid Kvarnvägen
Bygg den enligt beslut 4. Hitta OSM-id genom att jämföra kartläget med gatubilden 07-26 15.56.59. Lägg fram förslaget i rapporten med id, adress och kartbild innan du bygger. Om inget id passar, bygg inte: flagga det.

## Del 6: Kontroll
- Jämförelsebilder dag (cirka 18.55) och kväll (cirka 20.45) bredvid kontrollbilderna för alla nya hus och för Sevillapaviljongen. Spelets rutor dolda. Klockslaget syns under varje bild.
- Ingen gammal OSM-låda får ligga kvar inuti något nytt hus.
- Bildhastigheten mätt på håll och på nära håll, på dator och telefon, före och efter. Den får inte gå under 30 bilder per sekund i byns vy.
- Rapport i `documentation/architecture/ORDER_405_RAPPORT.md` med en rad per del och de flaggade frågorna samlade sist.

Klart betyder: man känner igen husen i spelet från spelets egen vinkel, och kvällsljuset följer listan ovan.
