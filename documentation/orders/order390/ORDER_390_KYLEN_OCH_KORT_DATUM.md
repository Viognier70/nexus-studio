# ORDER 390 till Code – kylen, torrförrådet och korta datum

Från: Anders (Vision Owner), 16 december 2026.

**Underlag:**
- `BRIEF_DESIGN_D16_KYLEN_OCH_KORT_DATUM.md` (formen; Code bygger i D14c:s stil tills D16 kommer);
- ORDER 389 punkt 1b (varje livsmedel har sin hållbarhet, svinnet kostar miljöavgift, köksprocent och ekologiska poäng);
- D14b (förberedelsen).

**Gren:** `order-390` från `order-389`.
- Bygg först när punkt 1b i 389 är klar, eftersom ordern kräver partier med datum.
- Varje delorder bekräftas med en skärmbild från synlig Chrome.
- Slå inte ihop med main utan mitt ja.
- Alla nya tal läggs i `balance.ts` under `SHORT_DATE` med en kommentar ("ORDER 390 … Anders 2026-12-16"). De är startvärden.
- Om något kräver regler eller data som inte finns, flagga det i rapporten i stället för att hitta på.

---

## 390A. Partier med datum

1. **Lagret består av partier:** vara, antal, inköpskväll, kvällar kvar och om partiet är köpt med kort datum.
2. **Spelet använder alltid äldst först** (först in, först ut). Det är aldrig spelarens uppgift att plocka rätt.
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
