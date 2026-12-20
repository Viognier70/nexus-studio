# Leverans 2026-12-20 · D19 – Byn som lever (del 1: människorna)

Brief: `BRIEF_DESIGN_D19_BYN_SOM_LEVER.md`.

**Del 1, människorna, är klar.** Den innehåller också en skalskärm för vagnen, gatan och människorna, som Anders bad om under arbetet.

**Del 2, byggnaderna, väntar på underlag:**
- Anders bilder på husen följde inte med briefen.
- Bilderna finns inte heller i Hämtade filer.
- ORDER 404 finns varken där eller i repot.

Briefen säger att det som inte syns inte ska gissas, så skärm 09 visar byggnaderna som siluetter med sitt krav. Del 2 levereras som D19b när bilderna kommer.

Samma palett, typografi och `.dc.html`-format som D14–D18. Inga varumärken och inga verkliga personer. Spelet varnar inte.

## Innehåll
- `prototyp/D19 - Byn som lever.dc.html` med `support.js`, `d19Strings.js` (svenska och engelska) och `d19/figurer.js`. Panelen till höger väljer skärm, format och språk.
- **`d19/figurer.js` är ritmotorn.** Varje figur är en uppsättning värden: hud, hår, längd, plagg, färger, väska och huvudbonad. Samma värden ritar figuren framifrån (`front`), från sidan (`side`, sju lägen) och ovanifrån (`top`). Code kan använda värdena direkt som parametrar för 3D-figurerna i låg detalj.
- `kontrollbilder/1280x720/` och `kontrollbilder/390x844/` med 9 bilder var på svenska. Samma bilder på engelska finns i `kontrollbilder/engelska/`.

## Bildlista (båda formaten)
| Nr | Bild |
|---|---|
| 01 | Gästtyperna: fem typer, fyra varianter var, framifrån och ovanifrån |
| 02 | Folkmassan: tjugo olika människor framifrån och torget ovanifrån |
| 03 | Kroppsspråk: lugn gång, stressad gång, flanerar, står i kö, äter stående och sitter vid bord, var och en från sidan och ovanifrån |
| 04 | Sällskap: ensam, par, familj med barn och grupp om fyra, från sidan och ovanifrån |
| 05 | Takten: samma takt blir soldater, egen takt blir en gata, och farten ovanifrån |
| 06 | Sommar och vinter: två studenter och två bybor |
| 07 | Tre avstånd: Byn, Kvarteret och Krogen, med radarns prickar |
| 08 | Skalan: vagnen, gatan och människorna i meter, från sidan och ovanifrån |
| 09 | Byggnaderna: siluetter som väntar på bilder |

## Figurerna per gästtyp
Alla figurer har rund skalle med synligt hår, hals, axlar, armar och ben. Ingen har hjälm. En huvudbonad har alltid hår synligt under, tofs eller skärm, och en egen färg som inte är grön eller brun. En vuxen är 1,55–1,90 m och ett barn 1,0–1,3 m.

| Typ | Kännetecken | Radarns detalj | Varianter |
|---|---|---|---|
| **Student** | Ung. Huvtröja, t-tröja eller tröja. Jeans eller kjol, ljusa skor | **Ryggsäck** i `#1f5aa8`. Syns tydligt ovanifrån | 4 (hudton, lockigt, hästsvans, knut, glasögon) |
| **Medelinkomst** | Vuxen. Jacka, kofta eller rutig skjorta. Ofta med familj | **Axelremsväska** i `#8a4f0a`. Remmen går diagonalt över bröstet och syns ovanifrån | 4 (skägg, page, kortklippt, långt hår) |
| **Höginkomst** | Kappa med skärp eller kavaj, mörka byxor, handväska | **Sjal** i `#5b2a7a`, i alla årstider. Ringen runt halsen syns ovanifrån. En variant har också näsduk i samma färg | 4 (grått hår och glasögon, knut, långt blont, flint och skägg) |
| **Turist** | Keps eller solhatt, karta eller kamera, shorts eller kjol, starka färger | Ingen ännu (öppen fråga 1) | 4 |
| **Bybo** | Vardagskläder: rutig skjorta, kofta, t-tröja eller tröja. Tygkasse | Ingen ännu (öppen fråga 1) | 4 (äldre och yngre) |

- **Barn** finns i familjerna. De har ingen radarfärg och räknas till föräldern.
- **Vinter:** täckjacka eller kappa, mössa med tofs, kängor och halsduk. Radarns detalj stannar kvar: ryggsäcken och axelväskan över jackan, sjalen ovanpå kappan.
- **Kroppsspråk från sidan:**
  - lugn gång: 2° lutning;
  - stressad gång: 11° lutning, långa steg, telefon i handen;
  - flanerar: korta steg, händerna på ryggen;
  - står i kö: telefon i handen;
  - äter stående: låda och gaffel;
  - sitter: armarna på bordet.
- **Ovanifrån** syns de i benens steg, armarnas sving och var händerna är.
- **Sällskap:** paret går 0,5 m isär, familjen 0,4–1,5 m och gruppen i två par där en vänder sig mot de andra. Ingen formation. Varje figur har sin egen riktning, några grader olika.

## Takten (Anders 2026-12-20: "människor i klungor, i samma takt")
I provspelet går människorna i klungor och tar samma steg samtidigt. Då ser de ut som soldater. Förslag till regler för Code:

1. **Varje människa har sin egen fart**, slumpad inom typens spann en gång när figuren skapas:

   | Typ | Fart |
   |---|---|
   | Student | 1,3–1,5 m/s |
   | Medelinkomst | 1,2–1,4 m/s |
   | Höginkomst | 1,2–1,4 m/s |
   | Bybo | 1,0–1,3 m/s |
   | Turist | 0,8–1,1 m/s, och stannar ibland 2–5 s |
   | Stressad | 1,6–1,9 m/s |
   | Flanerar | 0,7–0,9 m/s |

2. **Varje människa har sitt eget steg:**
   - stegfrekvensen är 1,7–2,1 steg per sekund, och steglängden blir farten delat med frekvensen;
   - stegets fas slumpas när figuren skapas, så att inga två sätter ner foten samtidigt;
   - gånganimationens hastighet följer den egna farten.
3. **Sällskap** går i den långsammaste medlemmens fart. Familjen går alltså i barnets fart. Medlemmarna har ändå var sitt steg och var sin fas, och avståndet mellan dem varierar med 0,3–0,6 m.
4. **Inga klungor av främlingar:**
   - människor kommer in i byn en och en eller sällskap för sällskap, med slumpade mellanrum, inte i omgångar;
   - var och en håller sin egen sidoposition på trottoaren (±0,6 m) och minst 1,2 m till den framför;
   - den som går fortare går om.
5. **Fördelning av sällskap (förslag):** 55 % ensamma, 25 % par, 12 % familjer och 8 % grupper om tre eller fyra.

## Skalan (vagnen, gatan och människorna)
Anders skärmbilder från provspelet visar tre saker:
- vagnen är en låg låda, kortare än tre personer bredvid varandra;
- gatan är flera gånger bredare än vagnen;
- människorna är smala pinnar med platta "hattar".

Förslag till mått:

| Sak | Mått |
|---|---|
| Vagnen | 6,5 × 2,4 m och 3,0 m hög. Hytten 1,7 m. Luckan 3,4 m bred, från 1,1 till 2,05 m över marken. Disken 1,1 m. Markisen 0,9 m ut |
| Vuxen | 1,55–1,90 m, 0,5 m mellan axlarna |
| Barn | 1,0–1,3 m |
| Kö | 0,8–0,9 m mellan personerna, så att fyra personer i kö är lika långa som vagnen |
| Gata | 6 m (förslag, se öppen fråga 2) |
| Trottoar | 2 m (förslag) |
| Lyktstolpe | 4,5 m |
| Bänk | 1,6 m lång, sitthöjd 0,45 m |
| Bord | 0,8 m i diameter |
| Träd | 6 m |

## Öppna frågor
0. **Takten:** jag har läst "människor i klungor, i samma takt" som ett fel i provspelet. Om du i stället menar att sällskap ska gå i samma takt stämmer det redan för farten: sällskap går i samma fart men inte i samma steg.
1. **Radarfärg för turister och bybor:** radarn har bara tre prickar (student, medel, hög). Ska turister och bybor få egna prickar och färger? Då bär de också en detalj: turisten kepsen eller solhatten, bybon kassen.
2. **Gatornas bredd:** kartdatan har gatornas mittlinjer, men det är oklart vilken bredd spelet ger dem. På skärmbilderna ser gatorna mycket breda ut. Mät helst de riktiga gatorna i Grythyttan, annars sätt dem efter gatans klass. Mina 6 m och 2 m är bara förslag.
3. **Vagnens storlek** hänger ihop med "din foodtruck" i balansen. Ska den större vagnen (vinbaren) ha andra mått?
4. **Del 2:**
   - Anders bilder på Måltidens hus, kyrkan, Gästgivaregården, campus och husen vid torget behövs.
   - Listan i ORDER 404 behövs också, för att veta vilken den stora byggnaden vid Lokavägen och sjön är. I provspelet är den en mörk platt låda nära Torgkrogen.
5. **3D-figurernas detaljnivå:** stilen är tecknad med platta färgfält. Förslaget är 300–600 trianglar per figur, med huvudet ungefär en sjättedel av längden så att det läses som människa på 90 m.

## Textförslag (alla står i `d19Strings.js`)
- **Inledningar:**
  - *Varje typ känns igen på kläderna. En detalj bär radarns färg.*
  - *Hudton, hår, längd och kläder varierar inom varje typ. Inga hjälmar, inga uniformsfärger.*
  - *De går bredvid varandra eller några steg isär, aldrig i formation.*
  - *Samma människor, olika kläder. Radarns detalj följer med året runt.*
  - *Det som syns på varje avstånd. Radarns prick har samma färg som detaljen.*
- **Vad som syns på varje avstånd:**
  - Byn: *Långt. Färgen på axlarna och solhattarna syns.*
  - Kvarteret: *Mellan. Ryggsäckar, sjalar och sällskap syns.*
  - Krogen: *Nära, vid vagnen. Hår, kläder och vad de gör syns.*
- **Lägenas och sällskapens rader:** finns under `pd.*` och `sd.*`.
