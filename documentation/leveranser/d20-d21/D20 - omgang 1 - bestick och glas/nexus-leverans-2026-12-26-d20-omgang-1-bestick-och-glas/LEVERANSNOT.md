# Leverans 2026-12-26 · D20 Bordet och serveringen · omgång 1: del A (bestick) och del D (glas)

Brief: *D20 Bordet och serveringen (bildbank för serviceproven)*, 26 december. Briefen ersätter Anders tidigare meddelande om besticken.

**Samma stil som resten av spelet:**
- Platta färger och mjuka skuggor.
- Porslinet är varmvitt.
- Stålet är ljusgrått med en reflex.
- Glaset är svagt blågrått och genomskinligt.
- Bakgrunden är en neutral duk, `#efe9df`.

**Grundregler som följs:**
- **Ingen text i föremålsbilderna.** Bara kontrollbilderna har nummer.
- **Inga mönster eller märken** från verkliga tillverkare. Besticken har en enkel, generisk form.
- **Design bestämmer inte rätt svar.** Alla mått och placeringar som briefen inte anger är de vanligaste och märkta `FLAGGAD: bestäms av Anders`.

## Innehåll
- **`del-A-bestick/svg/` och `del-A-bestick/png/`:** 10 bilder.
  - PNG i 2× storlek, 1824 × 1032 px.
  - SVG i 1×, 912 × 516 px, i skala 12 px per cm.
- **`del-D-glas/svg/` och `del-D-glas/png/`:** 11 bilder.
  - PNG i 2×, 768 × 864 px.
  - SVG i 1×, 384 × 432 px, i skala 12 px per cm.
- **`kontrollbilder/`:** en kontrollbild per del, sida vid sida, i 1200 × 650 och 390 × 844, som PNG och SVG.
- **`kalla/`:** källkoden. `d20.py` ritar alla bilder i centimeter och `render.py` gör PNG-filerna. Mått ändras i tabellerna `CUT` och `GL` överst i `d20.py`, och sedan körs skripten igen.

## Skala
- **Del A:** alla bilder har samma duk, 76 × 43 cm, i samma skala, 12 px per cm. Middagstallriken (27 cm) ligger på samma plats i varje bild, och bordskanten är nederst.
- **Del D:** alla bilder har samma duk, 32 × 36 cm, i samma skala, 12 px per cm. Flaskan (30 cm) står till höger i varje bild som måttstock.
- **Kontrollbilderna** har en egen skala för hela bilden, men den är densamma för alla föremål i bilden.

## Del A · Bestick (rakt ovanifrån, där besticket ligger vid ett kuvert)
Varje bild visar middagstallriken, bordskanten och **ett** bestick på sin plats. De andra platserna är tomma. Därför ligger till exempel fiskgaffeln en plats ut från tallriken.

| Nr | Fil | Bestick | Längd | Bredast | Plats |
|---|---|---|---|---|---|
| A1 | A01-fiskgaffel | Fiskgaffel | 19 cm (briefen) | 2,9 cm | Vänster, plats 2 (utanför middagsgaffeln) |
| A2 | A02-fiskkniv | Fiskkniv | 21 cm (briefen) | 2,6 cm | Höger, plats 2 (utanför middagskniven), eggen mot tallriken |
| A3 | A03-middagsgaffel | Middagsgaffel | 20 cm (briefen) | 2,6 cm | Vänster, plats 1 (innerst) |
| A4 | A04-middagskniv | Middagskniv | 23 cm (briefen) | 2,8 cm | Höger, plats 1 (innerst), eggen mot tallriken |
| A5 | A05-dessertgaffel | Dessertgaffel | 17 cm (briefen) | 2,2 cm | Ovanför tallriken, vågrätt, handtaget åt vänster |
| A6 | A06-dessertsked | Dessertsked | 17,5 cm `FLAGGAD: bestäms av Anders` | 3,4 cm | Ovanför dessertgaffeln, vågrätt, handtaget åt höger |
| A7 | A07-tandad-kniv | Kniv med tandad egg | 23 cm (briefen) | 2,9 cm | Höger, plats 1 (i stället för middagskniven), spetsig, tänderna mot tallriken |
| A8 | A08-smorkniv | Smörkniv | 16 cm (briefen) | 2,3 cm | På brödtallriken (assiett, 16 cm) uppe till vänster, lodrätt på högra delen av tallriken, eggen åt vänster |
| A9 | A09-soppsked | Soppsked, rund skål | 18,5 cm `FLAGGAD: bestäms av Anders` | 4,8 cm | Höger, plats 3 (ytterst) |
| A10 | A10-kaffesked | Kaffesked | 11,5 cm `FLAGGAD: bestäms av Anders` | 2,4 cm | På ett kaffefat (14 cm) uppe till höger `FLAGGAD: bestäms av Anders` |

**Kuvertets mått** (rakt ovanifrån, samma i alla bilder):
| Mått | Värde |
|---|---|
| Middagstallriken | Ø 27 cm, 2 cm från bordskanten `FLAGGAD: bestäms av Anders` |
| Bestickens nedre ände | 1,5 cm från bordskanten `FLAGGAD: bestäms av Anders` |
| Avstånd | 1 cm mellan tallrik och bestick och mellan besticken, 3,6 cm mellan bestickens mitt `FLAGGAD: bestäms av Anders` |
| Bestickens mitt, sett från tallrikens mitt | vänster plats 1: 15,8 cm, plats 2: 19,4 cm. Höger plats 1: 15,8 cm, plats 2: 19,4 cm, plats 3: 23,0 cm |
| Dessertbesticken | gaffeln 2 cm ovanför tallrikens kant, skeden 3,4 cm ovanför gaffeln |
| Brödtallriken | Ø 16 cm, mitt 19,3 cm till vänster och 2,5 cm över tallrikens överkant |

**Ordningen** är fyrrätterskuvertets ordning (soppa, fisk, huvudrätt, dessert), utifrån och in i serveringsordning. Till höger: soppsked, fiskkniv, middagskniv. Till vänster: fiskgaffel, middagsgaffel. Dessertbesticken ligger ovanför tallriken. Det är den vanligaste uppdukningen, men om den stämmer med Grythyttans undervisning bekräftar Anders.

**Former som skiljer besticken åt:**
- **Fiskgaffeln** har kortare, bredare huvud med ett hack i den vänstra ytterpinnen.
- **Fiskkniven** har ett brett, asymmetriskt blad med en skåra i ryggen nära spetsen.
- **Smörkniven** har ett kort, brett och rundat blad.
- **Kniven med tandad egg** har en spetsig klinga med tänder längs eggen.
- **Soppskeden** har rund skål. Dessertskeden och kaffeskeden har oval skål.

## Del D · Glas (från sidan, tomma, med flaskan 30 cm som måttstock)
Inget glas är märkt med namn i bilden. Briefen anger bara flaskans höjd, så **alla glasmått nedan är de vanligaste och FLAGGADE**.

| Nr | Fil | Glas | Höjd | Bredast | Kupans botten (stam) | Fotens Ø | Form |
|---|---|---|---|---|---|---|---|
| D1 | D01-vattenglas | Vattenglas | 10 cm | 8 cm (överkant), 6,8 cm (botten) | | | Rakt, avsmalnande glas utan fot `FLAGGAD: bestäms av Anders` (vattenglas på fot är också vanligt) |
| D2 | D02-vitt-vin | Glas för vitt vin | 20 cm | 7,8 cm | 8,5 cm | 7,5 cm | Tulpan |
| D3 | D03-rott-bordeaux | Glas för rött vin, bordeauxform | 23 cm | 9,2 cm | 9 cm | 8 cm | Hög kupa med raka sidor |
| D4 | D04-rott-bourgogne | Glas för rött vin, bourgogneform | 21 cm | 11,5 cm | 7,5 cm | 8,5 cm | Bred, rund kupa som smalnar av mot kanten |
| D5 | D05-mousserande-flojt | Mousserande, flöjt | 23 cm | 5,6 cm | 10 cm | 7 cm | Smal och hög |
| D6 | D06-mousserande-kupa | Mousserande, kupa | 15 cm | 11 cm | 11 cm | 8 cm | Grund och bred |
| D7 | D07-dessertvin | Dessertvinsglas | 15 cm | 6 cm | 7 cm | 6,5 cm | Liten tulpan |
| D8 | D08-starkvin | Starkvinsglas | 13 cm | 5 cm | 6 cm | 6 cm | Liten kupa som smalnar av uppåt |
| D9 | D09-snapsglas | Snapsglas | 10 cm | 4 cm | 4,5 cm | 4,5 cm | Litet strutformat glas på fot `FLAGGAD: bestäms av Anders` (raka snapsglas utan fot är också vanliga) |
| D10 | D10-cognacskupa | Cognacskupa | 13 cm | 10,5 cm | 3,2 cm | 7 cm | Bred kupa på kort stam, smalnar av mot kanten |
| D11 | D11-olglas | Ölglas | 18 cm | 7,6 cm (överkant), 6 cm (botten) | | | Högt, rakt avsmalnande glas utan fot `FLAGGAD: bestäms av Anders` (form för pilsner, lager och andra öltyper skiljer sig) |
| | | Flaska (måttstock) | 30 cm | 7,5 cm | | | Vinflaska utan etikett |

## Flaggor samlade (`FLAGGAD: bestäms av Anders`)
1. **Dessertskedens längd:** 17,5 cm.
2. **Soppskedens längd och form:** 18,5 cm, rund skål.
3. **Kaffeskedens längd:** 11,5 cm. **Placering:** på kaffefatet. Den ligger inte vid kuvertet från början. Ska den ligga ovanför tallriken i stället?
4. **Smörknivens placering:** lodrätt på brödtallrikens högra del, uppe till vänster om kuvertet.
5. **Dessertbestickens riktning:** gaffeln med handtaget åt vänster och skeden ovanför med handtaget åt höger.
6. **Avstånden:** tallriken 2 cm från bordskanten, besticken 1,5 cm från bordskanten och 1 cm mellan besticken.
7. **Ordningen:** fyrrätterskuvert med soppskeden ytterst till höger, och fisk före huvudrätt.
8. **Alla glasmått** i tabellen ovan.
9. **Vattenglasets form:** utan fot.
10. **Snapsglasets form:** på fot.
11. **Ölglasets form:** rakt, avsmalnande.

## Nästa omgång
Enligt briefen kommer del E (kuvert och uppdukning) och del F (serveringssätt) härnäst, och sist B, C och G. Del E bygger på måtten i del A. Om Anders ändrar något av flaggorna 4–7 slår det igenom där.
