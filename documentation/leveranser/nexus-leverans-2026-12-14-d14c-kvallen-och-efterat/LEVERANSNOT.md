# Leverans 2026-12-14 · D14c – kvällen och efteråt

**Revision 2 (2026-12-15):** genvägens sida (bild 01) följer `BESLUT_KVARTERENS_KAPITAL_OCH_GENVAGEN_2026-12-15.md` och ORDER 388. Utan medalj står vagnen på Magasinsgatan eller Prästgatan, och Torget kräver bronsmedalj. Lånen är 5 000 kr för genvägen och 10 000–40 000 kr för kunskapsvägen. Åsas repliker är nya. Efter besluten om de öppna frågorna samma dag kräver Gästgivaregården silver, och raden längst ned säger att banken lånar ut mellanskillnaden efter provet. Flaggorna 1 och 2 är därmed lösta.

ORDER D14 avsnitt 5–6 (`BRIEF_DESIGN_D14.md`) och punkt 0, sidan för genvägen. Besluten i del A i `PROVSPEL_2026-12-11_ORDER_384_D15.md` (A1, A3, A5 och A6) gäller som regler. Samma palett, typografi och format som D14a och D15: Young Serif och Figtree, papper `#f5ead5`, mörkt `#2c1e15`, guld `#efc75e`/`#d7a24c`, och Veta, Göra och Bedöma i blått, brunt och grönt.

**Stilreferens:** D14b-zippen kom aldrig fram som bilaga, och den finns inte i repot (main eller order-384–386). D14a och D15 från order-386 användes i stället. De har samma palett och typografi.

## Innehåll
- **Prototypen:** `prototyp/D14c - Kvallen och efterat.dc.html`, med `d14cStrings.js`, `support.js` och bakgrunderna i `prototyp/d14a/` (`bg-vagnen.jpg`, `bg-start.jpg` och Åsas porträtt). Den öppnas via en lokal webbserver, som D15. Panelen till höger väljer:
  - skärm;
  - vad frågan gäller (gästen, personalen eller platsen);
  - kvällens största orsak;
  - område i historiken;
  - storlek och språk.
- **Strängarna:** `d14cStrings.js`, med alla nya strängar som `{ sv, en }`. Platshållarna i `{klamrar}` kommer ur `balance.ts` eller ur tillståndet.
- **Kontrollbilderna:** `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`, 12 bilder per storlek.

| Nr | Bild |
|---|---|
| 01 | Genvägen: start utan medalj |
| 02 | Första kvällen: gäster med tre punkter och tipset |
| 03–05 | Frågekortet och ringen under gästen, personalen och platsen |
| 06 | Slut för i kväll |
| 07 | Bokslutet med *Varorna tog slut* som största orsak |
| 08 | Bokslutet med *Kvällens prov* som största orsak (A3) |
| 09 | Lokaltidningen med en ny recension och de gamla kvar |
| 10–11 | Historiken (ekonomi, svinn och ursprung) med två kvällar jämförda |
| 12 | Veckans bästa och sämsta ögonblick |

## 0. Genvägen
- **Vänster:** Åsa med porträtt och två repliker.
  - Den första beskriver genvägen: litet lån, hjulet avgör köket och inget Torget. Magasinsgatan ger trogna gäster, och studenterna på Prästgatan pratar.
  - Den andra, i fetstil, säger vad bronsprovet ger (större lån, fler val och hela byn) och att hon själv skulle börja i Måltidens hus.
- **Höger:** två kort med samma fyra rader (*Lånet*, *Köket*, *Platserna* och *Byn ser*), så att de går att jämföra rad för rad.
  - **Genvägen** är dämpad: gråbeige papper, streckad ram och den prickade vägen längs sjön (samma bild som kartan i D15 C2). Knappen *Ta genvägen ändå* har bara en kantlinje.
  - **Kunskapsvägen** är lyft och har guldram, märket *★ Bättre start* och den gyllene vägen över kullen. Knappen *Gå till Måltidens hus* är fylld, och vagnen lyser.
- **Längst ned:** *Genvägen går inte att ångra. Bronsprovet kan du göra när du vill, och då lånar banken ut mellanskillnaden.*

## 1. Kvällen vid vagnen
- **Tidsraden överst** har tio halvtimmesrutor 18.00–23.00 (`CLOCK`). Rusningen 19.30–21.00 är markerad med en kopparlinje.
- **Lagret** är en liten ruta i tidsraden med stapel och *31 av 60 portioner*. Det har tre lägen:
  - normalt: grönt;
  - *Få kvar*: orange, från `SAUSAGE.lowAt`;
  - *Slut*: rött med märket *Slut*.
- **Byn just nu** behålls till vänster, med gäster och en pil för utvecklingen (▲ ▼ ▬). Spelarens rad är markerad, och klockan visar att panelen uppdateras.
- **Frågekortet** är mindre och ligger nere till höger, så att vagnen, kön och luckan syns. Kortet har:
  - kunskapsformen (Veta, Göra eller Bedöma, med det grekiska ordet litet bredvid);
  - *Rätt svar ger krediter*;
  - tidsbågen;
  - raden *Gäller: …* med samma ringsymbol som i scenen;
  - situationen, frågan och tre svar.
- **Ringen** ligger under den som frågan gäller och pulserar så länge kortet visas. Den finns i tre varianter:
  - **gästen:** en guldring vid fötterna (Veta: mjölkallergin);
  - **personalen:** en ring under Jonas vid grillen (Göra: grillen håller inte värmen);
  - **platsen:** en stor streckad ring runt hela platsen (Bedöma: blåsten och servetterna).
- **Gäster med frågor** har en vit bubbla med tre punkter över huvudet, som guppar svagt och går att klicka på.
- **Första kvällen** visar Åsas tips: *Klicka på gäster med tre punkter – hjälper du dem tjänar du krediter och fler gäster*. En prickad pil pekar på gästen, och under står *Visas bara första kvällen*. Tipset stängs med *Jag förstår*. Det byts aldrig bort av sig självt.
- **Teckenförklaringen** står nere till vänster: tre punkter, ringen och, vid Slut, *Gästen vänder*.
- **Slut för i kväll:**
  - luckan är neddragen, med en jalusi och skylten *SLUT FÖR I KVÄLL*;
  - scenen mörknar en aning;
  - gäster i kön och de som kommer får ett rött ↩;
  - rutan *Varorna tog slut 21.40* visar *18 Har vänt* och *Luckan är stängd. Gäster som kommer nu vänder.*, med valen *Till kvällens bokslut* och *Titta på byn*.

## 2. Efter kvällen
- **Bokslutet** står kvar tills spelaren trycker på *Gå vidare till fredagen*. Det står också på skärmen.
  - **Överst** står kvällens största orsak, i rött när något gick fel och i grönt när kvällens prov avgjorde, med märket *Bedöma phronesis* (A3). Under orsaken står följden och vad som hade räckt.
  - **Fyra kolumner:**
    - *Ekonomin*, med intäkt, dricks, varor, tillståndet för en kväll, extra personal på egen rad (ORDER 384A punkt 1), lön och resultat;
    - *Gästerna*;
    - *Hållbarheten*, med ekonomisk, social (laget) och ekologisk (svinn och ursprung);
    - *Situationerna*, per kunskapsform och med kvällens krediter.
  - **Kvällen i tid:** en tidslinje med rusningen, situationerna, *få kvar* och *slut*.
  - **Uppe till höger:** knappen *Lokaltidningen* lyser med *Ny recension* tills den öppnas, och *Historiken* står bredvid.
- **Lokaltidningen** öppnas av spelaren.
  - **Till vänster** står recensionerna, med den nya överst och märkt *Ny*. De gamla finns kvar.
  - **Till höger** står tidningssidan: titeln, verksamheten och typen (*foodtruck*), betyg i prickar, *Ryktet +2* och två spalter.
  - **Texten** handlar om kö, disk och att gästerna äter stående vid vagnen (ORDER 384A punkt 3), aldrig om bord.
  - **Längst ned** står vad recensenten tittade på, med ✓ eller ✕.
- **Historiken** har flikarna *Ekonomi*, *Laget*, *Svinn och ursprung* och *Situationerna*, med en stapel per kväll.
  - **Jämförelsen:** spelaren klickar på två staplar, A och B, och de jämförs i en tabell. Det bättre värdet är grönt, det sämre rött, och raderna för fliken är markerade.
  - **Under tabellen** står *Gick bra* och *Gick sämre* för varje kväll.
  - **Förlust** visas under nollinjen.
- **Veckans bästa och sämsta ögonblick** är två kort.
  - **Varje kort** har tid, situation, en berättelse i två meningar och följden (rykte och stamgäster).
  - **Kunskapsformen** står som ett stort märke med det grekiska ordet. Rutan *Därför Bedöma* eller *Därför Göra* förklarar valet med spelarens situation (A6).
  - **Längst ned:** veckan i de tre kunskapsformerna och den svagaste formen med var den övas (*Öva i Metodköket*), plus *Söndagstidningen* och *Till banken* (A2: banken öppnas efter veckan).
  - **Etiketterna** följer A6 och skriver Veta, Göra och Bedöma i stället för briefens E, T och P.

## Flaggat (kräver regler eller data som inte finns)
1. **Genvägens lån** är löst i beslutet 2026-12-15 och ORDER 388A: `shortcutSek` 5 000 kr, och `baseSek` 0 → 10 000 kr.
2. **Genvägens platser** är lösta i samma beslut och ORDER 388B: Magasinsgatan eller Prästgatan, och Torget kräver bronsmedalj.
3. **Lagret** räknas i portioner i `truckInventory.ts` (60 portioner = `SAUSAGE.perEvening`). Briefens exempel *Korv · Bröd · Senap* finns inte som separata varor, så raden visar portioner.
4. **Kvällens prov som största orsak:** `biggestCause` i `nexusStrings.ts` har ingen nyckel för kvällens prov (A3). Strängarna `bs.cause.prov*` finns här. Code behöver lägga provet överst när det har avgjort kvällen. I bild 08 står övriga tal kvar som i bild 07, för att visa prioriteringen.
5. **"Titta på byn" efter Slut:** att spelaren kan gå direkt till bokslutet när luckan har stängts, eller titta på byn till 23.00, är mitt förslag.
6. **Lönen till medhjälparen** (520 kr) och extra personal (150 kr för cykel, ur D15 C5) är exempel. Lönerna för foodtrucken finns inte i `FOODTRUCK`.
7. **Exempelvärden:** alla belopp, gäster, trivsel, svinn, andelen lokalt ursprung, betyg, krediter och historikens sex kvällar är exempel. Konkurrenterna i *Byn just nu* följer D15 (Grillvagnen, Gästgivaregården och Pizzerian), men listan kommer ur spelets krogar.
8. **Recensenten tittade på** (kön, svaret, maten, lagret) är ett förslag. Tidningen räknar inte så i dag.
9. **Situationerna i frågekortet** (mjölkallergi, grillen och blåsten) är exempel för att visa de tre ringarna. De riktiga kommer ur situationsbanken (306/320).
10. **Ringen under personalen:** i bakgrundsbilden står Jonas bakom markisen, så ringen syns på markisen. I 3D ligger den på vagnens golv under honom. Den bör ritas utan djuptest, så att den syns genom markisen.
11. **Datumen:** bokslutet, tidningen och slut-läget gäller torsdag 4 juni i vecka 1. Historiken och veckans ögonblick visas efter lördagen (söndag 7 juni), så att en hel vecka finns att jämföra.
12. **Formatet:** prototypen följer D15 (`.dc.html` med `support.js`). Ikonerna och scenens markeringar är inline-SVG, och scenlagret använder samma beskärning som bakgrunden (cover, 16:9).
