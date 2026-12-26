# LEVERANSNOT – D21 del 3: jordgloben i Stensöta

Datum: 2026-12-26
Underlag:
- briefen D21, del 3;
- `VINVARLDEN_JORDGLOBEN.md`, med Anders beslut 1–4;
- Anders svar 2026-12-26: panelerna är 175 och 90 px.

## Innehåll

| Mapp | Innehåll |
|---|---|
| prototyp | Hela D21-prototypen, del 1–3. Jordgloben ligger under "Del 3 · Jordgloben" i menyn. På skärm 1 snurrar jordgloben på riktigt när man trycker på "Tryck på jordgloben för att snurra" |
| prototyp/d21 | `globen.js` (jordglobens skärmar), `globdata.js` (kartdata) och `vendor/` (d3-geo och d3-array, ISC-licens, licenserna medföljer) |
| kontrollbilder | 17 skärmar i 1200×650, 1280×720 och 390×844, på svenska och engelska: 102 bilder |
| kalla | `globdata.py` (bygger kartdata från Natural Earth) och `shoot21.py` |

## Skärmarna

| Nr | Skärm | Vad den visar |
|---|---|---|
| G01 | Jordgloben i vila | Alla 49 vinländer (se flagga 2) i alla världsdelar, även Australien och Nya Zeeland. Länderna är färgade efter spelarens vinkarta: ej prövad, svag och säker. Andra länder är dämpade. Där finns knappen "Tryck på jordgloben för att snurra", valet mellan Snurra och Välj plats själv, och texten "I provet snurrar jordgloben alltid" |
| G02a–c | Snurret, tre bilder ur rörelsen | Full fart, saktar in, nästan stilla |
| G02d | Vilobilden efter snurret | Jordgloben har stannat på Frankrike, och landet tänds med två ringar. Namnet visas inte än |
| G03a | Zoomen: landet | Kameran går in på Frankrike. Bilden är suddig och utan namn |
| G03b | Distriktet tänds (brons) | Bourgogne lyser och de andra huvuddistrikten är streckade. Namnen syns, eftersom zoomen är klar |
| G03c | Underdistrikt (silver) | Bourgogne med fem underdistrikt. Côte de Nuits lyser |
| G03d | By eller läge (guld) | Côte de Nuits indelat i byar. Gevrey-Chambertin lyser |
| G04a–b | Fråga 1 och 2 på platsen | Distriktet ligger kvar i bakgrunden. Fråga 1 är under spel och fråga 2 är besvarad, med fakta om varför |
| G04c | Det dubbla greppet | En analytisk ledtråd, en analogisk ledtråd, en tom streckad plats för den analogiska provningen, och handlingen (tre val) |
| G04d | Helt grepp | Valet håller för båda ledtrådarna. Ger full effekt |
| G04e | Halvt grepp | Valet håller för den analytiska ledtråden men inte för den analogiska. Återkopplingen visar vad som saknades. Ger mindre effekt |
| G05 | Övningsläget | Välj plats själv: spelaren har tryckt på Italien (svag), som visar sina distrikt och knappen "Öva i Piemonte" |
| G06 | Nivåerna | Brons är öppen. Silver och guld är silhuetter med sitt krav |
| G07 | Vinkartan i portföljen | Samma färger på en liten världskarta, en rad evidens per land, och andelen svar som höll för båda registren |

## Mått

**Ytan** är densamma som i del 1 och 2. Vid 1200 × 650 är den övre panelen 175 px och sidomenyn 90 px, så ytan för D21 är 1110 × 475 px. Vid 1280 × 720 är skalan 1,072. På telefon är panelen 52 px och menyn längst ned 60 px, vilket är mitt antagande.

**Dator (1200 × 650):**
- Kartytan är cirka 740 × 400 px och textpanelen 330 px bred.
- I det dubbla greppet är textpanelen 420 px bred.
- Jordgloben fyller kartytans höjd och har en diameter på cirka 400 px.

**Telefon:**
- Kartytan är 330 px hög, och på frågeskärmarna 150 px.
- Textpanelen ligger under kartytan.

**Projektioner:**
- Jordgloben och zoomen ritas med ortografisk projektion (d3-geo).
- Vinkartan i portföljen ritas med Equal Earth.
- Zoomen har fyra steg: Frankrike (mitt 2,4° Ö 46,6° N), Bourgogne (4,35° Ö 47,15° N), underdistrikten och byarna (4,96° Ö 47,19° N). Skalan är ungefär 1 : 4 för varje steg.

## Färger

| Användning | Färg |
|---|---|
| Hav | `#1f3a4a`, med en ljusare glans uppe till vänster |
| Rutnät | ljus, 8 % |
| Inget vinland | `#3e5868` |
| Ej prövad | `#ead9b4`, kant `#b8862f` |
| Svag | `#d98c5f`, kant `#9a5a32` |
| Säker | `#7ea86c`, kant `#4f6b45` |
| Det land eller distrikt som lyser | `#f0cd82`, kant `#fff4d6`, glöd 6 px |
| Låst (silhuett) | ljus beige med 22 % täckning och 55 % kant, och kortet blir gråskala |
| Analytisk ledtråd | `#f3ead9` |
| Analogisk ledtråd | `#eadff0` (svagt lila, så att de två registren skiljs åt) |
| Helt grepp | `#e3ead8` / `#2f4628` |
| Halvt grepp | `#f3e2cf` / `#6b3f14` |
| Nivåmärken: brons | `#e9c8a0` |
| Nivåmärken: silver | `#dfe2e6` |
| Nivåmärken: guld | `#f0cd82` |

Typsnitten är som i del 1 och 2. Ortnamnen på kartan är Figtree 800, 20 px för det som lyser och 13 px för övriga, med en kontur i havets färg.

## Rörelser

**Snurret** är 3,2 sekunder och finns i prototypen.
- Jordgloben vrids runt sin lodräta axel, två hela varv plus vägen till landet, och lutar samtidigt från 25° till landets breddgrad.
- Farten följer easeOutCubic, så den är högst i början och saktar in mot slutet.
- Bilderna i kontrollbilderna motsvarar ungefär 0,4 s (G02a), 1,4 s (G02b), 2,5 s (G02c) och 3,2 s (G02d).
- Rörelseoskärpa: vågrät suddighet, 9 px i full fart och 0 vid stopp.
- Fartlinjer: fem guldbågar längs kanten, som kortas och tonas ut med farten.

**Stoppet:**
- Landet tänds direkt.
- Två ringar pulserar runt landet (förslag: 0,8 s per puls, två pulser).

**Zoomen:**
- Den börjar 0,4 s efter stoppet och tar cirka 1,2 s per steg (förslag), med easeInOutCubic.
- Under zoomen är bilden lätt suddig och inga namn syns.
- När zoomen är klar tänds distriktet med en glöd, som tonas in under 0,3 s. Därefter tonas namnen in under 0,3 s.
- På silver och guld kommer ett eller två steg till, med samma rytm.

**Frågorna:** panelen glider in från höger (0,25 s). Kartan ligger kvar i bakgrunden under en mörk toning.

Allt utom snurret är förslag, eftersom prototypen visar stillbilder av zoomen. Rörelserna stängs av för spelare som har valt minskad rörelse i sina inställningar.

## Kartans källor, område för område

| Område | Källa | Status |
|---|---|---|
| Landsgränser, hela världen | Natural Earth 1:110 m, allmän egendom. Förenklade till 0,15° | Fria data |
| Frankrikes kust och gräns | Natural Earth 1:50 m, allmän egendom | Fria data |
| Franska huvuddistrikt (Bourgogne, Bordeaux, Champagne, Alsace, Loire, Rhône, Languedoc-Roussillon, Provence) | **Platshållare.** Sammansatta av hela departement ur Natural Earth admin-1 1:10 m. Till exempel är Bourgogne Yonne, Côte-d'Or och Saône-et-Loire, och Bordeaux är Gironde. Den riktiga AOC-ytan är mycket mindre än departementen | **Ungefärlig.** Ersätts av EU-databasen över skyddade ursprungsbeteckningar (Candiago m.fl. 2022, byggd på eAmbrosia) när Code har den. Den gick inte att hämta härifrån |
| Bourgognes underdistrikt (Chablis, Côte de Nuits, Côte de Beaune, Côte Chalonnaise, Mâconnais) | Ritade som förenklade band och ovaler efter var kommunerna ligger, till exempel Côte de Nuits från Marsannay-la-Côte till Corgoloin längs sluttningen | **Ungefärlig**, efter textbeskrivning |
| Byarna i Côte de Nuits (Marsannay, Fixin, Gevrey-Chambertin, Morey-Saint-Denis, Chambolle-Musigny, Vougeot, Vosne-Romanée, Nuits-Saint-Georges, Comblanchien och Corgoloin) | Band av Côte de Nuits, skurna efter breddgraden för varje by | **Ungefärlig**, efter textbeskrivning |

- Ingen vinatlas och inget utbildningsföretags karta är spårad. Indelningen (vilka distrikt som finns och hur de hänger ihop) är fakta. Gränserna är antingen fria data eller mina förenklingar.
- Alla kartvyer med ungefärliga gränser är märkta "Gränserna är ungefärliga".

## Innehållet i exemplet (Frankrike, Bourgogne, brons)

- **Fråga 1, Platsen:** Côte d'Or ligger på kalksten och märgel från juratiden.
- **Fråga 2, Ursprung och regler:** Bourgogne har fyra nivåer: regional, by, premier cru och grand cru.
- **Fråga 3, Det dubbla greppet** (servering och provning): en gäst med anka och körsbärssås vill ha ett vin från platsen.
  - Analytisk ledtråd: "hög syra, röda bär, lätt kropp, mjuka tanniner".
  - Analogisk ledtråd: "som en sval höstmorgon i skogen", från underlaget.
  - Helt grepp: en röd Gevrey-Chambertin med några års lagring.
  - Halvt grepp: en ung röd Beaujolais.
  - Varken eller: en vit Chablis.

## Flaggor (FLAGGAD: bestäms av Anders)

1. **Distrikten i Frankrike är platshållare**, sammansatta av departement, och underdistrikten och byarna är ritade efter textbeskrivningar. Alla märks ungefärliga tills Code levererar EU-data.
2. **Vinländerna** är 49 (mitt förslag) och följer inte OIV:s lista ännu:
   - **Europa:** Frankrike, Italien, Spanien, Portugal, Tyskland, Österrike, Schweiz, Ungern, Grekland, Slovenien, Kroatien, Rumänien, Bulgarien, Tjeckien, Slovakien, Serbien, Nordmakedonien, Moldavien, Ukraina, Georgien, Cypern, Luxemburg, Storbritannien, Sverige, Danmark, Norge och Polen.
   - **Asien:** Armenien, Turkiet, Libanon, Israel, Kina, Japan och Indien.
   - **Amerika:** USA, Kanada, Mexiko, Chile, Argentina, Uruguay, Brasilien, Peru och Bolivia.
   - **Afrika:** Sydafrika, Marocko, Tunisien och Algeriet.
   - **Oceanien:** Australien och Nya Zeeland.
   - Malta och andra små länder saknas i 1:110 m och får en markering när kartan byggs i större skala.
3. **Spelarens vinkarta** i exemplet är påhittad: Frankrike, Spanien och Nya Zeeland är säkra, och Italien, Tyskland, Portugal, Australien och Sydafrika är svaga.
4. **Kraven för silver och guld** är inte bestämda. Där står "Kräver: krav bestäms senare".
5. **Den analogiska provningen** är inte ritad, bara en tom streckad plats med texten "Plats för den analogiska provningen · beskrivs av Anders".
6. **Frågornas innehåll** är exempel som Anders granskar. Det gäller särskilt vad som räknas som helt och halvt grepp i fråga 3.
7. **Effekten av helt och halvt grepp** visas bara i ord ("full effekt" och "mindre effekt i portföljen"), utan siffror och utan krediter.
8. **Andelen dubbla grepp** i portföljen (6 av 9, 67 %) är påhittad.
9. **Statusen svag och säker** på vinkartan har samma regel som i del 1, flagga 3.
10. **Rörelsernas tider**, utom snurret, är förslag.
11. **Om jordgloben också ska finnas i provet** står öppet i underlaget (punkt 4 att granska). Skärm 1 och 5 visar förslaget: i provet snurrar jordgloben alltid.
