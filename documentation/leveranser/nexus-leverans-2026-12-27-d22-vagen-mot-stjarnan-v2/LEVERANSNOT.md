# LEVERANSNOT – D22 Vägen mot stjärnan, version 2

Datum: 2026-12-27
Underlag: `BRIEF_DESIGN_D22_VAGEN_MOT_STJARNAN_V2.md`
Ersätter: C2 i D15 (`02-c2-kartan.png`)

## Innehåll

| Fil eller mapp | Innehåll |
|---|---|
| `prototyp/D22 - Vagen mot stjarnan.dc.html` | Prototypen med `support.js`, `d22Strings.js` och `d22/karta.js`. Menyn till höger väljer läge, format och språk |
| `d22Strings.js` | Alla texter som `{ sv, en }`. Kraven har `{amount}`, som spelet fyller i |
| `kontrollbilder/1280x720/` och `kontrollbilder/1200x650/` | De fyra lägena på svenska och engelska, 16 bilder |
| `kalla/shoot22.py` | Tar kontrollbilderna |

Kartan är en enda SVG i `viewBox 0 0 1100 430`, ritad i kod i `karta.js`. Den har ingen inbakad text, så språket byts genom strängarna.

## Vad som är ändrat mot D15 C2

| D15 C2 | D22 |
|---|---|
| Måltidens hus mitt i sjön, "Du är här" på vattnet | Huset står på sjöns östra strand, ungefär 17 px från vattnet. "Du är här" sitter vid huset |
| Bara foodtrucken och vinbaren syns, resten är tre frågetecken | Alla fem stegen har en egen plats på vägen och ett eget tecknat hus eller fordon: foodtruck, vinbar, bistro, restaurang och stjärnkrog. Inga frågetecken finns kvar |
| Kunskapsvägen är en båge utan riktning | Kunskapsvägen går från huset upp över kullen och ned till foodtrucken (heldragen, guld). Genvägen går längs sjöns strand till foodtrucken (prickad). Båda börjar vid huset och slutar vid foodtrucken |
| Etiketterna svävar långt från vägarna | Kunskapsvägens rad står strax över kullens topp. Genvägens rad står på land intill stigens sista del. Ingen etikett ligger över vatten eller över något annat föremål |
| Ingen sammanhängande väg uppåt | En väg slingrar sig från foodtrucken uppåt mot bergen, genom vinbaren, bistron och restaurangen till stjärnkrogen |
| Stjärnan sitter på en bergstopp | Stjärnkrogen står i ett pass mellan två berg, på vägens slut. Stjärnan glöder svagt ovanför den |
| Lösa bågar, överlappande berg | Fyra fristående berg som möts vid foten utan att överlappa. Inga lösa streck. Varje föremål har ett syfte: sjön, kullen, vägarna, stegen, några trädgrupper, tre fåglar och kompassrosen |
| Dagens valrad syns bakom kartan | Panelen täcker hela ytan bredvid menyraden. Ingenting från dagens skärm syns, och knappen "Till dagens val" är borttagen. Panelen har en egen *Stäng* uppe till höger |

## Lägena

| Läge | Vad som visas |
|---|---|
| 1 · Före provet | "Du är här" vid Måltidens hus. Båda stigarna är öppna och tydliga. Foodtrucken är *Nästa steg*, med raden "Via kunskapsvägen eller genvägen". Längre fram dämpade silhuetter med namn och krav: vinbar, bistro och restaurang. Stjärnkrogen glöder i dimman |
| 2 · Med foodtruck | Foodtrucken är upplyst och märkt *Din*. Vinbaren är *Nästa steg*, med raden "Kräver bronsmedalj i Stensöta och {amount}". Stigarna är dämpade |
| 3 · Med vinbar | Vinbaren är *Din* och bistron *Nästa steg*. Foodtrucken är kvar i färg men utan märkning |
| 4 · Med bistro | Bistron är *Din* och restaurangen *Nästa steg*. Stjärnkrogen syns tydligare i dimman men långt bort |

## Mått och färger

**Panelen:**
- Den ligger bredvid menyraden (90 px) och under spelets övre panel (175 px), samma mått som i D21.
- Ytan är 1110 × 475 px vid 1200 × 650, och 1190 × 545 px vid 1280 × 720.
- Rubriken "Vägen mot stjärnan" är Young Serif, 24 px vid 1200 × 650.
- *Stäng* är en knapp på 36 px med ett kryss.

**Kartan:**
- Den behåller formatet 1100:430 och skalas in i panelen utan att klippas.
- Vid 1280 × 720 blir det en smal tom kant i panelens färg.

**Färger:**

| Användning | Färg |
|---|---|
| Papper | `#f3e6cc` |
| Ram | `#c9b48e` |
| Vatten | `#a9cbd5`, strand `#86afbb` |
| Kulle | `#c3d09f` |
| Berg | `#b8b0a2`, snö `#d8d1c3` |
| Väg | `#b8996a` med en ljus mittlinje `#ead8b4` |
| Kunskapsvägen | guld `#c9922f` |
| Genvägen | prickar i `#6b5442` |
| Silhuetter | `#bfae8d` |
| Steg längre fram | 60 % täckning |
| *Din* | märkning i guld `#c9922f`, med en varm glöd bakom huset |
| *Nästa steg* | mörk märkning `#3a2a1f`, en prickad linje under huset och en mörkare kant på kortet |
| "Du är här" | `#a33b28` |
| Dimma | `#fbf6ec`, tonad från restaurangen och uppåt till höger |

**Typsnitt:** stegens och stigarnas namn är Young Serif 14,5–15 px. Kraven och raderna är Figtree 600, 11,5 px. Märkningarna är Figtree 800, 11 px.

## Byggnaderna

| Byggnad | Hur den är ritad |
|---|---|
| Måltidens hus med Sevillapaviljongen | En glasad paviljong med mörkt tak på raka orange stammar och gula grenar, som i D19b, framför ett ljust lågt hus med mörkt tak och fyra fönster |
| Foodtruck | En lastbil med randig markis |
| Vinbar | Ett litet hus med sadeltak och ett vinglas i gaveln |
| Bistro | Ett hus med randig markis och två bord ute |
| Restaurang | Ett större hus med skorsten och fyra fönster |
| Stjärnkrog | Ett hus med valvfönster i passet, med en stjärna som glöder ovanför |

Upplysta hus har gula fönster. Silhuetter är enfärgade.

## Flaggor (FLAGGAD: bestäms av Anders)

1. **D15 fanns inte här.** Jag hade inte tillgång till D15-leveransen (C1 och C2), varken i arbetsytan eller i Hämtade filer. Panelens placering följer därför briefens beskrivning och D21:s mått (175 och 90 px). Ändras de, så finns måtten på ett ställe (`CHROME` i `karta.js`).
2. **Kraven för stegen** är förslag, utom bistron som följer briefens exempel ("Kräver 2 silvermedaljer och {amount}"):
   - vinbar: "Kräver bronsmedalj i Stensöta och {amount}";
   - restaurang: "Kräver 4 silvermedaljer och {amount}";
   - stjärnkrog: "Kräver guldmedalj och {amount}".

   Enligt en tidigare leverans (D14a) kräver balance.ts för vinbaren också rykte 0,5 och minst 6 situationer på 10 kvällar. De kraven ryms inte på en rad och är inte med.
3. **Beloppen i kontrollbilderna** är exempel: 30 000 kr, 60 000 kr, 120 000 kr och 250 000 kr. Spelet fyller i `{amount}`.
4. **Foodtruckens rad** före provet säger "Via kunskapsvägen eller genvägen", eftersom villkoren står vid stigarna.
5. **Stjärnkrogens krav syns inte i dimman.** Bara namnet syns, eftersom stjärnkrogen ska försvinna i dimman. Kravet finns i strängarna om det ska visas.
6. **Stigarna efter provet:** i läge 2–4 är båda stigarna dämpade, eftersom spelet inte visar vilken spelaren tog. Vill du att den tagna stigen ska synas, behöver spelet skicka med det.
7. **Måltidens hus är förenklat** efter fotona från D19b och är bara en tolkning. Säg till om huset ska likna originalet mer.
8. **Sjön har inget namn** på kartan.
