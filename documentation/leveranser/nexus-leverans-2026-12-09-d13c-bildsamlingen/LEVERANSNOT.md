# Leverans 2026-12-09 · D13c – bildsamlingen (omtag samma dag)

Tredje och sista delen av ORDER D13 (avsnitt 4). D13a och D13b är mottagna.

**Omtaget:** knivarna, besticken, utskärningarna och djuret är omritade efter verkliga mått och kännetecken, så att liknande föremål skiljer sig åt. I första versionen stod alla knivar på högkant med nästan samma blad. Nu ligger de ned i millimeter, och varje kniv har sin egen bladform, egg och sitt eget handtag.

## Innehåll
- `svg/`: 45 bilder som SVG med transparent bakgrund och utan text, samt djuret (`djur-utskarningar.svg`) och djuret med en utskärning i taget (`djur-utskarning-*.svg`).
- `png/`: samma bilder som PNG med transparent bakgrund, i 4 px per mm för knivar och bestick, 400 × 600 för glasen och 960 × 720 för utskärningarna. Djuret finns i 2000 × 1200.
- `bildsamlingen.json`: manifestet. Varje bild har `id`, `group`, `sv`, `en`, `svg`, `png`, `viewBox`, `frame` och `pngSize`. Utskärningarna har också `animalColour` och `animalPos`.
- `prototyp/D13c - Bildsamlingen.dc.html`: arket, en vy per grupp (knivar, bestick, glas och utskärningar med djuret) och en bild i taget med kännetecknet i en mening. Utskärningarna lyser i djuret när man håller över dem.
- `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`: arket på svenska och engelska, de fyra grupperna och två enskilda bilder (brödkniv och entrecôte), åtta per storlek.

## Knivarna (liggande, spetsen åt höger, 1 enhet = 1 mm)
| Id | Det som skiljer den från de andra |
|---|---|
| kniv-kock | Bred häl (48 mm), rak rygg som faller mot spetsen, buk som stiger, helt bolster med fingerskydd, svart handtag med tre nitar |
| kniv-tranchering | Lång och smal (28 mm), spetsig, olivgropar längs eggen, valnöt |
| kniv-file | Mycket smal (16 mm) och böjlig, uppsvept spets, tunnformat handtag i björk med mässingshylsor |
| kniv-urbening | Kort, smal och styv, urtag vid hälen, vitt halkfritt handtag med stort fingerskydd |
| kniv-skal | Liten, åtta centimeter blad, spetsen mitt på bladet |
| kniv-brod | Lång och parallell (30 mm), rundad ände, vågtänder längs hela eggen, svart handtag |
| kniv-ost-hard | Kort mandelformat tveeggat blad med rygg i mitten |
| kniv-ost-mjuk | Brett blad med tre stora hål och kluven spets |
| kniv-ost-bla | Smalt genombrutet blad med en lång springa och kluven spets |
| kniv-smor | Hela kniven i björk, trubbigt brett blad utan egg |
| kniv-fisk | Bordskniv i ett stycke silver, brett blad med urtag i ryggen och spetsen uppåt |
| kniv-biff | Spetsigt blad med fin sågtandning, svängt valnötshandtag med bolster i båda ändar |

## Besticken (stående som vid ett kuvert, 1 enhet = 1 mm)
- Samma serie (samma handtag) för alla bordsbestick. Längden visar vilken rätt de hör till: middag 240/205, förrätt 215/180, dessert 180/160 och kaffesked 125.
- **Bordsknivarna** har rundad spets och fin tandning nedtill på eggen. **Fiskgaffeln** har urtaget i vänstra klyftan och en djupare mittspringa. **Dessertgaffeln** har tre klyftor, och den vänstra är bredare för att skära med. **Ostrongaffeln** har tre korta, böjda klyftor. **Snäckgaffeln** har två långa smala klyftor.
- **Snäcktången** har två skålformade käftar som tillsammans bildar en oval. **Hummerkroken** har en liten tvåudd och en skopa. **Hummertången** har gångjärn och tänder innanför käften.

## Utskärningarna och djuret
- **Var för sig:**
  - Högrev: flera muskler med tjocka fettsträngar och mycket marmorering.
  - Entrecôte: skiva med kärnmuskel, fettöga, lock och fettkant.
  - Oxfilé: lång och avsmalnande med sidmuskel och silverhinna.
  - Fransyska: rund, kompakt och mager.
  - Flankstek: platt med grova parallella fibrer.
  - Bringa: platt med tjockt fettlager.
  - Lägg: tvärskuren skiva med märgben.
  - Rostbiff: mager oval stek med tunn fettkant och snören.
- **Djuret:** ett nötkreatur i profil med rygglinje, puckel över manken, dröglapp under halsen och fyra ben, varav de bortre i skugga.
- **Utskärningarna i djuret:**
  - Högreven ligger över bogen och entrecôten i ryggen bakom den.
  - Rostbiffen ligger över höften, med oxfilén under ländryggen.
  - Fransyskan sitter framtill på låret och flankstek på buken framför bakbenet.
  - Bringan sitter nedtill på bröstet, och läggen på både fram- och bakben.
- **Gränserna** följer svensk styckning i stora drag. Ytor som inte ingår (bog, fransyskans grannar och hals) är neutrala. Numren sätts ovanpå i gränssnittet, aldrig i bilden.

## Flaggat
- **Styckningen** är förenklad. Den bör granskas av någon på Campus Grythyttan innan bilden används i en fråga om exakt läge.
- **Valda utöver ordern:** trancherkniven som tolfte kniv. Bland besticken soppsked, dessertgaffel, kaffesked, serveringssked och snäckgaffel.
- **Engelska namn:** *Rump* för rostbiff (den svenska rostbiffen är från ytterlåret och höften, inte *sirloin*), *Thick flank* för fransyska, *Shin* för lägg och *Pastry fork* för dessertgaffeln med tre klyftor.
- **Glasen** är oförändrade sedan D13b (ordern godkände dem).
