# ORDER 390 till Code – kylen, torrförrådet och korta datum

Från: Anders (Vision Owner), 16 december 2026.

**Underlag:**
- Designs leverans `nexus-leverans-2026-12-16-d16-kylen-och-korta-datum` (formen, strängarna och kontrollbilderna). Packa upp den i `documentation/leveranser/`;
- `BRIEF_DESIGN_D16_KYLEN_OCH_KORT_DATUM.md`;
- ORDER 389 punkt 1b (varje livsmedel har sin hållbarhet, svinnet kostar miljöavgift, köksprocent och ekologiska poäng);
- D14b (förberedelsen).

**Gren:** `order-390` från `order-389`.
- Bygg först när punkt 1b i 389 är klar, eftersom ordern kräver partier med datum.
- Varje delorder bekräftas med en skärmbild från synlig Chrome.
- Slå inte ihop med main utan mitt ja.
- Alla nya tal läggs i `balance.ts` under `SHORT_DATE` med en kommentar ("ORDER 390 … Anders 2026-12-16"). De är startvärden.
- Om något kräver regler eller data som inte finns, flagga det i rapporten i stället för att hitta på.

---

## Beslut efter D16 (Anders, 16 december)

Designs LEVERANSNOT har 15 flaggor. Besluten:

1. **Hållbarheten** räknas i kvällar efter inköpskvällen.
   - **Bröd:** inköpskvällen + 1 (köpt onsdag, går ut efter torsdagens service).
   - **Korv:** inköpskvällen + 3.
   - **Tillbehör:** inköpskvällen + 7.
   - **Kort datum:** går ut samma kväll som det köps.

   Samma rättelse står i ORDER 389 punkt 1b. *(D16 flagga 1)*
2. **Det som går ut först säljs först.** Bland partier som går ut samma kväll säljs det äldsta först. Det ersätter "äldst först" i 390A. *(flagga 3)*
3. **Köksprocenten** = (förbrukade varor + svinn + miljöavgift) / intäkt, inte kvällens inköp.
   - Målet är `TRUCK_WASTE.kitchenPercentTarget` 0,35. Det syns som en linje i historiken.
   - Staplar och raden i bokslutet blir orange när köksprocenten ligger över målet.

   *(flagga 8)*
4. **Uppmaningen *Titta i kylen*** tänds bara när minst ett av följande gäller:
   - något går ut i kväll och lagret av den varan är större än det som väntas säljas;
   - ett parti med kort datum har köpts;
   - en händelse har skett.

   *(flagga 5)*
5. **Händelser som rör varorna,** tre stycken. Var och en är en kort situation med ett val, på samma sätt som situationerna i kvällen. Texterna skrivs i rapporten som förslag, och Anders godkänner dem innan de används.
   - **Strömavbrott i kylen:** spelaren mäter temperaturen och väljer mellan att slänga, sälja i kväll eller kontrollera med leverantören. Det är Veta och Bedöma.
   - **Leveransen har fel datum:** spelaren upptäcker det bara om hon tittar i kylen.
   - **Mögel på ett brödparti:** hela partiet slängs.

   *(flagga 5)*
6. **Leverantören** får ett påhittat namn, aldrig ett riktigt företag. Förslaget skrivs i rapporten. *(flagga 14)*
7. **Fyll på** finns både på raderna i sammanfattningen (storpack och småpack direkt) och vid hyllorna i kylen. *(flagga 4)*
8. **Erbjudandet** kommer före förberedelsen, så att *Räcker till* redan räknar med partiet. *(flagga 15)*
9. **Mejeri och kött** visas låsta i kylen med *Öppnas när menyn får en rätt som behöver det* (A1) och öppnas från vinbaren. *(flagga 10)*
10. ***Fyll på som i går*** köper gårdagens inköp och syns från dag 8. *(flagga 11)*
11. **Kvällens största orsak** får två nya nycklar i `biggestCause`: *Inköpet stämde – inget svinn* och *Regnet – N gäster och korv över*. *(flagga 12)*
12. **Siffrorna i D16** (9 och 15 kr per korv, miljöavgiften 140 kr, ekologiskt +0,1 och −0,2, storleken på packen) är exempel.
    - Miljöavgiften räknas enligt ORDER 389 punkt 1b.
    - De ekologiska poängen räknas enligt 389 punkt 1b och 390C.
    - Priserna och packen tas ur `balance.ts`.

    *(flaggorna 6, 7 och 9)*
13. **Lagret per vara** finns redan sedan 389 punkt 1b (commit 0a6a4b9c). *(flagga 2)*

## 390A. Partier med datum

1. **Lagret består av partier:** vara, antal, inköpskväll, kvällar kvar och om partiet är köpt med kort datum.
2. **Spelet använder alltid det som går ut först**, och bland partier som går ut samma kväll det äldsta (beslut 2 ovan). Det är aldrig spelarens uppgift att plocka rätt.
3. **Ett parti som passerar sin hållbarhet** blir svinn vid stängning, med miljöavgift och ekologiska poäng enligt 389 punkt 1b.

## 390B. Sammanfattningen och vyn

1. **Förberedelsen** visar en sammanfattning per vara: antal, hur mycket som går ut i kväll och vad som tar slut först (*Räcker till 46 portioner, bröd tar slut först*). Den syns alltid, så spelaren behöver aldrig inventera för att veta vad som finns.
2. **Vyn *Kylen och förrådet*** öppnas med en knapp och krävs aldrig. Där syns varje parti och dess läge, och där finns knapparna för att fylla på.
3. **"Fyll på som i går"** syns efter första veckan.
4. **Markeringen *Titta i kylen*** på knappen tänds bara när simuleringen har ett skäl:
   - ett parti går ut i kväll;
   - ett parti med kort datum finns i lagret;
   - en händelse har rört varorna.

   Den stoppar aldrig spelet.

## 390C. Erbjudandet med kort datum

1. **Leverantören erbjuder** ibland på morgonen ett parti som håller 1 kväll, med rabatt:
   - sannolikheten per morgon är `SHORT_DATE.offerChance` 0,3;
   - rabatten är `SHORT_DATE.discount` 0,4;
   - mängden är ett småpack eller ett storpack.
   Erbjudandet bör komma oftare efter en helg eller en helgdag, när leverantören har överskott. Flagga om det saknar stöd i spelet.
2. **Såld mat med kort datum** ger ekologiska poäng för räddad mat, `SHORT_DATE.rescuedEcoPerPortion` +0,02.
3. **Osåld mat med kort datum** blir svinn som annat, med miljöavgift och ekologiskt minus.
4. **Följderna står i bokslutet** på en egen rad, enligt D16 avsnitt 4.
5. **Ett gott utfall ger evidens i portfolion** under Bedöma: partiet såldes, eller avstods när det fanns skäl. Det handlar om att väga marginalen mot risken.

## 390D. Händelser som rör varorna

Använd situationsbanken (306/320) om det finns lämpliga situationer, till exempel att kylen har stått öppen eller att leveransen har kommit med fel datum. Annars flagga det. Hitta inte på nya situationer utan Anders. Händelsen tänder markeringen *Titta i kylen*. Den som tittar kan rädda partiet eller slänga det i tid, och den som inte tittar får en risk enligt situationen.

## 390E. Harness

Med 20 frön och 4 veckor:
- **Den kunniga testspelaren** köper kort datum när prognosen för kvällen är stark och avstår annars.
- **Den ignorerande** köper alltid, och en tredje variant köper aldrig.

Rapportera per typ:
- hur ofta partiet såldes helt;
- svinnet och miljöavgiften från korta datum;
- de ekologiska poängen;
- resultatet per vecka.

**Mål:** att köpa kort datum klokt ska löna sig. Att alltid köpa ska ge mer svinn än att köpa klokt, och ingen variant ska vinna på alla mått.

Kör M1–M9 och ORDER 389:s harness igen.

## Rapporten

- Skärmbilder per delorder i 1280 × 720 och 1024 × 600.
- Harnessens tabell.
- En lista över allt som har flaggats.
