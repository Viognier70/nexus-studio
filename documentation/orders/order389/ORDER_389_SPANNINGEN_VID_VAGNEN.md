# ORDER 389 till Code – spänningen vid vagnen: lagret och kön

**Från:** Anders (Vision Owner), 16 december 2026.
**Bakgrund:** Anders, 16 december: *"det absolut viktigaste i det här läget är att det ska vara spännande."*

Spelet har tre ögonblick som bär spänningen:

- kön som växer medan lagret sjunker;
- kvällens prov (A3);
- målraden, när nästa steg kommer nära (A2).

Den här ordern gäller det första, eftersom det kommer varje kväll. Målet är känslan av att **nästan hinna, men inte riktigt**, och att spelaren själv kan göra något åt det mitt i kvällen.

**Underlag:** D14c, Kvällen vid vagnen: tidsraden, lagret, *Slut för i kväll* och bokslutet med största orsak. Dessutom `truckInventory.ts`, `SAUSAGE` och `CLOCK` i `balance.ts`, D15 C5 (När personal kommer) och grundregeln om synliga val.

**Gren:** `order-389` från `order-388`. Finns den inte än, utgå från `order-387`.

- Varje delorder bekräftas med en skärmbild eller en kort skärminspelning från synlig Chrome. Tester räcker inte som bevis.
- Slå inte ihop med `main` utan mitt ja.
- Alla nya tal läggs i `balance.ts` under `TENSION` med en kommentar (`"ORDER 389 … Anders 2026-12-16"`). De är startvärden som kalibreras i harnessen.
- Om något kräver regler eller data som inte finns, flagga det i rapporten i stället för att hitta på.

## 389A. Kön mot lagret, synligt hela kvällen

- Lagret visas i tidsraden enligt D14c, med portioner kvar, stapeln och lägena **normal**, **Få kvar** (`SAUSAGE.lowAt`) och **Slut**.
- Nytt bredvid lagret: `I kön: 14 · räcker till 11`. Talen kommer ur **kön som den är just nu** och **lagret som det är just nu**.
- När kön är längre än lagret blir raden **orange** och visar `3 i kön blir utan`.
- När lagret räcker till hela kön är raden neutral.
- De gäster i kön som inte kommer att få mat markeras svagt i scenen, med en **tunn orange ring vid fötterna**. Spelaren ser då *vilka* som blir utan, inte bara *hur många*.
- Ingenting döljs eller byts bort automatiskt (grundregeln). Raden uppdateras i takt med klockan, inte snabbare.

## 389B. Nedräkningen

- **De sista portionerna:** från `TENSION.countdownFrom` (startvärde 10) räknas lagret ned portion för portion. Siffran är större, och stapeln pulserar svagt för varje portion som säljs.
- **Klockan:** när lagret når *Få kvar* visar tidsraden en uppskattning, `slut runt 21.40`, räknad på takten de senaste 30 minuterna. Uppskattningen märks *ungefär* och uppdateras.
- **Ljud:** om spelet har ljud, ett kort och lågt ljud vid varje såld portion under nedräkningen och ett tydligare ljud när luckan stängs. Finns inget ljudsystem, flagga det och bygg inget nytt.

## 389C. Spelarens drag mitt i kvällen

Spänning kräver att spelaren kan göra något. När kön är längre än lagret visas en liten rad med tre val. Den visas bara när valen är möjliga, och varje val syns med sitt pris och sin följd.

| Val | Vad som händer | Kostnad och risk (startvärden) | Kunskapsform |
|---|---|---|---|
| **Skicka efter mer** | En springpojke hämtar ett småpack hos leverantören i byn | Småpacket kostar **1,5 × vanligt pris** (`TENSION.rushBuyPriceK`) och kommer efter **2 halvtimmesrutor** (`TENSION.rushBuyDelayCells`). Kön kan hinna ta slut innan dess | Göra |
| **Säg till kön** | Spelaren går ut och säger hur många som får mat | De som blir utan går lugnare. Ryktesförlusten för gäster som blir utan halveras (`TENSION.toldQueueRepK` 0,5). Några går direkt | Bedöma |
| **Dela de sista** | De sista portionerna blir halva portioner till halva priset | Fler gäster får något, men nöjdheten per gäst sjunker (`TENSION.halfPortionSatisfactionK` 0,7) | Bedöma |

- Varje val kan göras **en gång per kväll**.
- Valen ger evidens i portfolion när utfallet är gott, i samma format som situationerna.
- **Flagga:** om springpojken behöver en befintlig leverantör eller butik i byn. Hitta inte på en riktig butik. Använd en påhittad leverantör om ingen finns i spelet.

## 389D. Efteråt: "nästan"

- Bokslutets största orsak (D14c) visar hur nära det var:
  - *Varorna tog slut 21.40 – 18 gäster blev utan. Ett storpack till hade räckt.*
  - När det räckte med liten marginal: *Det räckte – 2 portioner kvar när luckan stängdes 23.00.*
- Historiken (D14c) får en rad per kväll med när lagret tog slut, eller hur mycket som blev kvar. Spelaren ser då sitt eget mönster över veckan.
- Svinnet står kvar som motvikt: den som alltid köper för mycket ser det i *Svinn och ursprung*.

## 389E. Kalibrering, tester och harness

**Målen i harnessen, med 20 frön per spelartyp:**

| Spelartyp | Kvällar med *Få kvar* | Kvällar med *Slut* | Kvällar med svinn över 10 portioner |
|---|---|---|---|
| Kunnig | 30–60 % | 10–30 % | under 15 % |
| Ignorerande | 40–80 % | 30–60 % | 20–50 % |

- Ingen strategi ska vara bäst: "köp alltid max" ska ge mer svinn än den kunniga spelaren, och "köp alltid minst" fler kvällar med *Slut*.
- Rapportera hur ofta de tre valen i 389C används och vad de ger. Inget val ska vara rätt varje gång.

**Tester:**

- raden *räcker till* stämmer mot kön och lagret;
- nedräkningen startar vid `countdownFrom`;
- valen i 389C kan göras en gång och har sina kostnader;
- uppskattningen *slut runt* stämmer inom en halvtimme i 8 av 10 fall i harnessen.
- Kör M1–M9 igen och bekräfta att inget mål bryts.

## Vänta med

- Hur valen i 389C ska se ut i slutform. Bygg dem i D14c:s stil, med kortets färger och knappar. Design kan få en egen brief senare.
- Kvällens prov och målraden. De får varsin order efter den här, med samma mål: spänning.

## Rapporten

- En skärmbild eller kort inspelning per delorder, och en från en kväll där lagret nästan räcker.
- Harnessens tabell.
- En lista över allt som har flaggats.
