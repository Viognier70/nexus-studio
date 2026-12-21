# Leverans 2026-12-21 · D19b – Byggnaderna

**Brief:** `BRIEF_DESIGN_D19_BYN_SOM_LEVER.md`, del 2.

**Underlag:**
- Codes `BYGGNADER_INVENTERING.md` (ORDER 404 del 1);
- referensbilderna i `documentation/references/grythyttan bilder/` på `main`: gatuvybilder från juli 2026, sorterade i `TRIAGE.md`;
- Anders anvisning (21 december): börja med de byggnader som syns mest i spelet, den stora bruna lådan är Swedecote, och gissa inte där foton saknas utan flagga det.

**De nio bilderna som kom med meddelandet** är skärmbilder från spelet, inte foton av husen. De visar hur det ser ut nu och har inte använts som förlaga.

Samma palett, typografi och `.dc.html`-format som D14–D19.

## Grundregel i bilderna
**Det som inte syns på referensbilderna är streckat, inte gissat.** Streckade delar har en ljus fyllning och en streckad kant. Tak som bara syns vid takfoten är också streckade.

## Innehåll
- **Prototypen:** `prototyp/D19b - Byggnaderna.dc.html`, med `support.js`, `d19bStrings.js` (svenska och engelska) och `d19b/bygg.js`.
- **Ritmotorn `bygg.js`:**
  - Varje byggnad är en modell i meter med lådor, sadeltak, valmade tak, pyramidtak, lutande skivor och fönster per vägg. `unknown: true` betyder att delen inte syns på bilderna.
  - Samma modell ritas på tre sätt: snett ovanifrån som i spelet, fasaden rakt framifrån och kvällsljus.
  - Modellerna kan användas som underlag för 3D-modellerna.
- **Kontrollbilder:** `kontrollbilder/1280x720/` och `kontrollbilder/390x844/` med 7 bilder var på svenska. Samma bilder på engelska finns i `kontrollbilder/engelska/`.

## Bildlista (båda formaten)
| Nr | Bild |
|---|---|
| 01 | Översikt: de sex byggnaderna, deras status och listan över det som saknar foto |
| 02 | Måltidens hus |
| 03 | Gästgivaregården |
| 04 | Kyrkan (delvis) |
| 05 | Campus, den låga paviljongen |
| 06 | Husen vid torget |
| 07 | Industribyggnaden vid Lokavägen (foto saknas, bara fotavtrycket) |

Bild 02–07 visar samma tre vyer av byggnaden: snett ovanifrån, fasaden mot gatan och kvällsljus.

## Byggnaderna och vilka bilder som använts
Ordningen följer briefen och hur mycket byggnaden syns i läget Byn. Måtten är uppskattade från bilderna. **Fotavtrycket i spelet ska följa kartdatan (OSM)**, inte mina mått.

| Byggnad | Referensbilder | Ritat | Streckat eller okänt |
|---|---|---|---|
| **Måltidens hus** | 07-26 15.57.24 (5 Kvarnvägen), 15.56.43 (2 Sörälgsvägen), 15.57.12 (Kvarnvägen), 15.56.25 (Lokavägen, på avstånd) | Den vita långa flygeln i två våningar med fönsterband och en ockragul påbyggnad. Paviljongen är mörk och glasad i tre våningar. Det lutande skivtaket vilar på höga vita pelare. Gräsplan med två resta stenar | Den långa flygelns tak. Baksidan och norra sidan. Skivtakets form ovanifrån (ritad som rektangel) |
| **Gästgivaregården** | 07-26 16.00.26 (1 Prästgatan, mot torget), 16.00.16 (3 Prästgatan) | Huset vid torget: rött, två våningar och vind, vita knutar och fönster. Den långa längan: röd, två våningar, vita luckor på bottenvåningen. Det lilla huset mittemot: 1½ plan med vit gavel. Skyltarna är utelämnade | Taken (de syns bara vid takfoten), gårdssidan, längans gavlar |
| **Kyrkan** | 07-26 15.53.31 (slutet av Skolgatan, på långt håll) | Röd vägg, vita rundbågade fönster (ritade raka), vit dörr, högt rött torn | Taket och tornets topp. Tornets plats och höjd är uppskattade. Långsidorna och koret |
| **Campus, den låga paviljongen** | 07-26 15.56.59 (2 Sörälgsvägen, Kvarnvägen) | Ett plan i vinkel, mörka valmade tak med små lanterniner, ljus fasad med mörka stolpar och röda fönsterpartier | Baksidan. Byggnadens namn (se öppen fråga 3) |
| **Husen vid torget** | 07-26 16.10.00 (5 Skolgatan), 16.10.10 (4 Skolgatan), 16.00.38 (4 Torget) | Skolgatan 5: långt rött hus i ett plan med sadeltak, två skorstenar och vita knutar. Skolgatan 4: lanthandel i två plan med låg butiksdel och grön butiksfront, utan skylt. Torget 4: vitt hörnhus i två plan | Hörnhusets tak och baksidor |
| **Industribyggnaden vid Lokavägen** (Swedecote) | Bara kartan: 07-26 15.26.52 och Codes inventering (117,6 × 76,1 m) | Fotavtrycket | **Allt annat.** Höjden 8 m är en platshållare. Fasad och tak är okända |

## Foto saknas (flaggat, inte ritat)
- **Kyrkan på nära håll:** behövs från alla sidor, med tak och torn.
- **Industribyggnaden vid Lokavägen (Swedecote):** behöver foto från Lokavägen och från sjön.
- **Grythyttans reningsverk.**
- **Pizzans hus:** bara kartan.
- **Herrgården:** på 8 Skolgatan (16.01.34) syns en vit herrgårdsliknande villa, men ingen bild bekräftar att det är Herrgården.
- **Grythytte Qvarn:** inventeringen hänvisar till 07-24 17.06.51, men den är en skärmbild från vårt eget spel (TRIAGE kategori B).
- **Gamla järnvägsstationen:** bara spåret och röda hus på avstånd (16.02.33, 16.11.23).
- **Länsmansgården.**
- **Badvägens hus** har bilder (16.12.06 och 16.29.01–16.31.11) men kommer efter de sex prioriterade.

## Avvikelser i inventeringen (för Code)
1. **Kyrkan:** inventeringen hänvisar till 07-26 15.56.\*. Enligt TRIAGE och bilderna visar de Lokavägen, campus och Måltidens hus. Den enda bilden av kyrkan är 15.53.31, på långt håll.
2. **Gästgivaregården:** inventeringen hänvisar till 07-23 13.00.06. Den är en skärmbild från ett annat verktyg (TRIAGE kategori C). Rätt bilder är 16.00.26 och 16.00.16 (och 15.59.26, 15.59.53).
3. **Kärnhuset:** ingen bild identifierar Kärnhuset.
4. **Måltidens hus:** inventeringen hänvisar till D13. Gatubilderna (15.57.24 m.fl.) visar den riktiga byggnaden.

## Öppna frågor
1. **Gästgivaregårdens huvudbyggnad:** vilket hus är det? Jag har ritat huset vid torget (1 Prästgatan) och längan på 3 Prästgatan. Det långa vita huset med takkupor på 8 Prästgatan (16.00.08) är inte ritat, eftersom bilderna inte säger om det hör till gården.
2. **Verkliga namn i spelet:** Swedecote, Pizzans hus, Tempo och Ingo är verkliga företag. I texterna heter de *industribyggnaden vid Lokavägen*, *pizzerian* och *lanthandeln*, och skyltarna är utelämnade. Ska Ingo-macken med? Den har inte ritats.
3. **Campus:** är den låga paviljongen vid Kvarnvägen Kärnhuset, eller en annan byggnad i OSM?
4. **Kyrkan:** tills nya foton finns visas den i spelet som i bild 04, med streckat tak och torn. Eller ska den stå kvar som den är i dag?
5. **Kvällsljus:** alla fönster lyser i bilderna. Ska bara de byggnader som är öppna på kvällen ha tända fönster, och övriga släckta?
