# LEVERANSNOT – D21 del 3: jordgloben i Stensöta (version 3)

Datum: 2026-12-26
Underlag:
- briefen D21, del 3;
- `VINVARLDEN_JORDGLOBEN.md`;
- Anders svar 2026-12-26: panelerna är 175 och 90 px, del 1–3 är godkända, och ändringarna nedan.

## Ändrat i version 3

**Norden är med där det produceras vin** (Anders beslut 2026-12-26).
- **Sverige, Norge och Finland** är tillagda och syns som vinländer. Danmark fanns redan med i OIV-listan.
- **Island** är inte med, eftersom jag inte hittade någon vinproduktion där.
- **Antalet** är nu 78 vinländer.
- **Texten på skärm 1** säger "även Oceanien och Norden" i stället för "enligt OIV".

| Land | Källa |
|---|---|
| Sverige | ett 40-tal kommersiella vingårdar (Företagarna 2020). OIV redovisar 0 för 2023, avrundat |
| Norge | 18 kommersiella druvodlare enligt odlarnas förening (inlaga till regeringen, regjeringen.no). Norge finns inte i OIV-listan |
| Finland | mycket småskaligt. En odlare säljer druvvin via Alko, och ingen region är godkänd för kommersiell vinproduktion i EU (Wine Business International). Finland finns inte i OIV-listan |

## Ändrat i version 2

- **Det dubbla greppet är borttaget** ur jordgloben:
  - fråga 3 i greppets form, skärmarna för helt och halvt grepp och platsen för den analogiska provningen finns inte längre;
  - andelen dubbla grepp är borta ur vinkartan i portföljen;
  - de tre frågorna på platsen är vanliga frågor.
- **Vinländerna kommer från OIV:s statistik.** Alla 75 länder som har en vinproduktion över 0 år 2023 är med, se "Vinländerna" nedan. Malta och Mauritius har ingen yta i kartans skala och får en markering, en prick med en ring.
- **Nivåerna:**
  - silver öppnas när bronsprovet i Stensöta är klarat;
  - guld öppnas när silverprovet är klarat;
  - silhuetterna säger "Kräver: klarat bronsprov i Stensöta" och "Kräver: klarat silverprov i Stensöta".
- **Statusarna på vinkartan** följer de nya reglerna:
  - ej prövad;
  - övad efter en runda;
  - säker när de två senaste rundorna har 4 av 5 eller bättre;
  - svag när den senaste rundan har färre än 3 av 5.

  Övad är en ny färg på kartan.

## Innehåll

| Mapp | Innehåll |
|---|---|
| prototyp | Hela D21-prototypen, del 1–3. Jordgloben snurrar på riktigt på skärm 1 |
| prototyp/d21 | `globen.js`, `globdata.js` och `vendor/` (d3-geo och d3-array, ISC-licens, licenserna medföljer) |
| kontrollbilder | 15 skärmar i 1200×650, 1280×720 och 390×844, på svenska och engelska: 90 bilder |
| kalla | `globdata.py` (bygger kartdata från Natural Earth och OIV-listan) och `shoot21.py` |

## Skärmarna

| Nr | Skärm | Vad den visar |
|---|---|---|
| G01 | Jordgloben i vila | Alla 75 vinländer enligt OIV, i alla världsdelar, även Australien och Nya Zeeland. Länderna är färgade efter spelarens vinkarta. Där finns knappen "Tryck på jordgloben för att snurra" och valet mellan Snurra och Välj plats själv |
| G02a–c | Snurret, tre bilder ur rörelsen | Full fart, saktar in, nästan stilla |
| G02d | Vilobilden efter snurret | Stannat på Frankrike. Landet tänds, men namnet visas inte än |
| G03a | Zoomen: landet | Suddigt och utan namn |
| G03b | Distriktet tänds (brons) | Frankrike och Bourgogne, med namn |
| G03c | Underdistrikt (silver) | Bourgogne och Côte de Nuits |
| G03d | By eller läge (guld) | Côte de Nuits och Gevrey-Chambertin |
| G04a | Fråga 1 (platsen) | Under spel |
| G04b | Fråga 2 (ursprung och regler) | Besvarad rätt, med fakta |
| G04c | Fråga 3 (servering och provning) | Besvarad fel. Det rätta svaret och fakta visas, och knappen fyller i platsen på vinkartan |
| G05 | Övningsläget | Spelaren har valt Italien (svag) och dess distrikt |
| G06 | Nivåerna | Brons är öppen. Silver och guld är silhuetter med sitt krav |
| G07 | Vinkartan i portföljen | En liten världskarta och en rad evidens per land |

## Vinländerna (OIV)

**Källa:** OIV:s statistikdatabas (Data Discovery), med urvalet Wine, Production, 2023, hämtad 2026-12-26. Med är alla länder med en volym över 0, i 1000 hl, avrundat. Det är 75 länder. Till dem kommer Sverige, Norge och Finland (se version 3), så totalt är det 78.

- **Norden, utanför OIV-listan:** Sverige, Norge och Finland.
- **Europa:** Albanien, Belarus, Belgien, Bosnien och Hercegovina, Bulgarien, Cypern, Danmark, Estland, Frankrike, Grekland, Italien, Kroatien, Lettland, Litauen, Luxemburg, Malta, Moldavien, Montenegro, Nederländerna, Nordmakedonien, Polen, Portugal, Rumänien, Ryssland, Schweiz, Serbien, Slovakien, Slovenien, Spanien, Storbritannien, Tjeckien, Tyskland, Ukraina, Ungern och Österrike.
- **Asien:** Armenien, Azerbajdzjan, Georgien, Indien, Israel, Japan, Kazakstan, Kina, Kirgizistan, Libanon, Mongoliet, Tadzjikistan, Thailand, Turkiet, Turkmenistan och Uzbekistan.
- **Amerika:** Argentina, Bolivia, Brasilien, Chile, Colombia, Kanada, Kuba, Mexiko, Panama, Paraguay, Peru, Uruguay och USA.
- **Afrika:** Algeriet, Egypten, Etiopien, Madagaskar, Marocko, Mauritius, Sydafrika, Tunisien och Zimbabwe.
- **Oceanien:** Australien och Nya Zeeland.

Världsdelarna följer OIV:s indelning, till exempel ligger Georgien och Turkiet i Asien. Volymerna finns i `globdata.py`, om spelet vill använda dem.

## Mått

**Ytan:**
- Vid 1200 × 650 är den övre panelen 175 px och sidomenyn 90 px, så ytan för D21 är 1110 × 475 px.
- Vid 1280 × 720 är skalan 1,072.
- På telefon är den övre panelen 52 px och menyn längst ned 60 px, vilket är mitt antagande.

**Kartytan och panelerna:**
- På dator är kartytan cirka 740 × 400 px och textpanelen 330 px bred.
- På telefon är kartytan 330 px hög, och 150 px på frågeskärmarna.

**Jordgloben:**
- Diametern är cirka 400 px på dator.
- Projektionen är ortografisk (d3-geo). Vinkartan i portföljen använder Equal Earth.

**Markeringen för små länder** är en prick på 4,5 px med en ring på 8 px, i statusens färg.

## Färger

| Användning | Färg |
|---|---|
| Hav | `#1f3a4a` |
| Inget vinland | `#3e5868` |
| Ej prövad | `#ead9b4` / `#b8862f` |
| Övad | `#e0b45c` / `#9a7224` |
| Svag | `#d4715a` / `#93402c` |
| Säker | `#7ea86c` / `#4f6b45` |
| Det land eller distrikt som lyser | `#f0cd82` / `#fff4d6`, glöd 6 px |
| Låst (silhuett) | gråskala, streckad kant |
| Fel svar | `#f4dcd3` / `#a33b28` |
| Rätt svar | `#e3ead8` / `#4f6b45` |

## Rörelser

Rörelserna är oförändrade sedan version 1.
- **Snurret** tar 3,2 s med easeOutCubic: två varv plus vägen till landet. Det har rörelseoskärpa och fartlinjer och finns i prototypen.
- **Stoppet:** två pulserande ringar.
- **Zoomen** tar cirka 1,2 s per steg. Namnen tonas in först när zoomen är klar.
- Rörelserna stängs av för spelare som har valt minskad rörelse.

## Kartans källor, område för område

| Område | Källa | Status |
|---|---|---|
| Landsgränser | Natural Earth 1:110 m, allmän egendom | Fria data |
| Frankrikes kust | Natural Earth 1:50 m | Fria data |
| Franska huvuddistrikt | Platshållare: sammansatta av hela departement ur Natural Earth admin-1 1:10 m. Bourgogne är till exempel Yonne, Côte-d'Or och Saône-et-Loire | Ungefärlig. Ersätts av EU-databasen över ursprungsbeteckningar (Candiago m.fl. 2022) när Code har den |
| Bourgognes underdistrikt | Förenklade band och ovaler efter kommunernas läge | Ungefärlig, efter textbeskrivning |
| Byarna i Côte de Nuits | Band av Côte de Nuits, skurna efter breddgraden för varje by | Ungefärlig, efter textbeskrivning |

Ingen vinatlas är spårad. Alla vyer med ungefärliga gränser är märkta "Gränserna är ungefärliga".

## Frågorna i exemplet (Frankrike, Bourgogne, brons)

1. **Platsen:** Côte d'Or ligger på kalksten och märgel från juratiden.
2. **Ursprung och regler:** Bourgogne har fyra nivåer: regional, by, premier cru och grand cru.
3. **Servering och provning:** röd bourgogne av pinot noir serveras ofta vid 14–16 °C. I exemplet väljer spelaren 18–20 °C, så skärmen visar ett fel svar.

## Flaggor (FLAGGAD: bestäms av Anders)

1. **Distrikten, underdistrikten och byarna** i Frankrike är ungefärliga platshållare tills Code levererar EU-data.
2. **Finland** är med fast produktionen är mycket liten och inte erkänd i EU. Säg till om Finland ska bort tills landet är godkänt som vinland.
3. **Spelarens vinkarta** i exemplet är påhittad:
   - säker: Frankrike, Spanien och Nya Zeeland;
   - övad: Tyskland, Portugal och Australien;
   - svag: Italien och Sydafrika.
4. **Frågornas innehåll** är exempel som Anders granskar.
5. **Rörelsernas tider**, utom snurret, är förslag.
6. **Om jordgloben ska finnas i provet** står öppet i underlaget. Förslaget i skärm 1 och 5 är att den alltid snurrar i provet.
