# Leverans 2026-12-14 · D14b – från medalj till foodtruck och förberedelsen

ORDER D14, avsnitt 3–4, med besluten i provspelet 2026-12-11 del A: det låsta syns som mörk siluett med sitt krav (A1), Veta/Göra/Bedöma (A6) och nästa steg med pris (A2). Lyckohjulet är D15 C4, utan ändringar.

## Innehåll
- `prototyp/D14b - Medalj och forberedelse.dc.html` med `d14bStrings.js`, `d15Strings.js` (kökens namn och hjulets lägen) och bakgrunderna i `prototyp/d14a/`. Panelen väljer skärm, provresultat (6/7/8), flik, storlek och språk.
- `d14bStrings.js`: alla nya strängar `{ sv, en }`.
- `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`: 12 bilder per storlek:

| Nr | Bild |
|---|---|
| 01–03 | Medaljsidan med 6, 7 och 8 rätt |
| 04–06 | Hjulet i tre lägen |
| 07 | Namnsidan |
| 08–12 | Förberedelsen: lagret, inköpet, priset, meny och satsningar, platsen |

## 1. Medaljsidan
- **Vänster:** bronsmedaljen, *7 av 8 rätt* och resultatet per ämnesområde (servering, vinkunskap, temperatur, hygien, bemötande), som ORDER 384A punkt 10 vill. Varje område har sin kunskapsform (Göra techne, Veta episteme, Bedöma phronesis), en prick per fråga (fylld rätt, tom fel) och *Gick bra* eller *Öva mer*.
- **Uppe till höger:** *Det här ger resultatet*: lånet, hjulets läge och platsen.
- **Nere till höger:** Åsa med *Du har klarat inträdet. En foodtruck står ledig vid Torget.* Knapparna är *Ta foodtrucken* och *Öva mer i Måltidens hus*. Under dem står nästa steg som mörk siluett: *Vinbar · kräver 2 silvermedaljer och 60 000 kr* (A1, A2).
- **6, 7 och 8 rätt** ger lån på 10 000, 15 000 och 20 000 kr (exempel) och hjulets tre lägen.

## 2. Lyckohjulet
- **Samma hjul som D15 C4:** 23 fält med symbol och namn längs radien, och texten vänds så att den kan läsas. Listan står bredvid med det valda markerat, och fält som inte är spelbara är gråbeige med *kommer*.
- **De tre lägena:**
  - **Hjulet avgör (6 rätt):** det valda fältet förstoras under pilen, och det enda valet är *Ta köket*.
  - **Snurra igen eller välj mellan två (7 rätt):** två kök med var sin *Välj*-knapp, plus *Snurra igen*. Båda markeras i listan.
  - **Välj fritt (8 rätt):** inget fält förstoras, och de spelbara köken i listan har en klickbar kant. Det valda (Italienskt i bilden) syns i rutan med *Välj: Italienskt*.
- Raden ovanför listan visar vilket läge som gäller, och meningen under förklarar varför (*7 av 8 rätt: …*).

## 3. Namnsidan
- *Din foodtruck: svensk grill. Den står vid Torget. Vad ska den heta?* Därunder ett textfält (högst 24 tecken), fyra förslag och *Det blir namnet*.
- **Skylten** uppe till höger visar namnet direkt, i dalablått med köket under. Texten krymper med längre namn så att den aldrig bryts.
- I bakgrunden står vagnen, så spelaren ser vad som döps.

## 4. Förbered kvällen
- **Uppe:** fem flikar, *Lagret, Inköp, Priset, Meny och satsningar, Platsen*. En flik åt gången (ORDER 384A punkt 7).
- **Vänster spalt, som alltid syns:** kassan, kvällens kostnad hittills, hur många portioner lagret räcker till och väntade gäster. Längst ned *Öppna för kvällen* med tiden luckan öppnar.
- **Lagret:** kvar, stapel med *räcker till N* och hur länge det håller (rött *i dag* för det som måste säljas i kväll). Det som sätter gränsen är markerat, och rubriken säger det: *Grillkorven sätter gränsen: ≈ 46 portioner*.
- **Inköp:** storpack och småpack sida vid sida med pris per styck och antal (− / +). Inköpet i dag summeras, och raden om svinn står bredvid.
- **Priset:** för varje rätt finns ett reglage inom spannet, med råvara, marginal och priset. Konkurrenternas priser i kväll står som streck på samma skala (Grillvagnen, Stuga 7).
- **Meny och satsningar:**
  - menyraderna från D13 med vad de lockar och vilken medalj som öppnade dem, och *3 platser · 3/3*;
  - satsningarna som flyttats hit från morgonen;
  - det som är låst står som mörk siluett med *Kräver …* (Älgkorv, En DJ i kväll, Gästkock i kväll).
- **Platsen:** Torget med *Ingår* och *I kväll* (tillståndet står i rubriken), Vid sjön och Campus med kvällsavgift och vad platsen ger, och Måltidens hus som låst siluett.

## Flaggat
- **Medaljregler:** att 6, 7 och 8 rätt ger brons och hjulets tre lägen, och lånen 10 000 / 15 000 / 20 000 kr, är exempel. Gränserna finns inte i spelet och hör till `balance.ts` (`{loan}`).
- **Genvägen:** sidan för den som tar genvägen utan medalj (litet lån, hjulet avgör, sämre plats) är inte ritad. Den följer samma form utan medaljen.
- **Ämnesområden:** områdena och antalet frågor per område är exempel. De kommer ur provets frågebank.
- **Spelbara kök:** de fyra köken är exempel (godkänt i D15).
- **Namnförslag:** förslagen till namn är exempel.
- **Varor, priser och platser:** inköpspriser, förpackningar, hållbarhet, prisspann, konkurrenternas priser, avgifterna för platserna (400 och 250 kr), satsningarnas kostnad (600 och 900 kr), kraven på det låsta och tiden 17.00 är exempel ur `balance.ts`. Tillståndet 1 500 kr i veckan kommer från ordern.
- **Stuga 7** är ett påhittat namn på en andra konkurrent. Konkurrenterna kommer ur spelets data.
- **Väntade gäster** (55–70) förutsätter en prognos som inte finns i spelet. Vill Code inte visa någon prognos kan raden tas bort.
