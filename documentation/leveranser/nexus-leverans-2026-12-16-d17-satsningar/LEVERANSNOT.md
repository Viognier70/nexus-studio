# Leverans 2026-12-16 · D17 – satsningar: marknadsföring, aktiviteter, gästspel och menyer

ORDER D17 (`BRIEF_DESIGN_D17_SATSNINGAR.md`). Den bygger på:
- D14b, förberedelsen: ramen med flikar och sammanfattning;
- D14c, kvällen, bokslutet och historiken;
- D16, kylen och korta datum;
- radarn i ORDER 389F (`RadarPanel.tsx`).

Code bygger funktionerna i ORDER 391. Samma palett, typografi och format som D14a–D14c, D15 och D16.

**Spelet varnar inte** (Anders, 16 december). Korten visar kostnad, gästgrupp, tid och kunskapsform. Ingenting pekar ut vad spelaren borde göra. Följderna kommer efteråt, i bokslutet.

**Underlag ur repot (gren `order-390`):**
- D14b: `nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse`;
- ORDER 389: `ORDER_389_SPANNINGEN_VID_VAGNEN.md`, med 389 1b om hållbarheten och 389F om flödet och radarn;
- radarns färger från `RadarPanel.tsx`: student `#1f5aa8`, medel `#8a4f0a` och hög `#5b2a7a`. Alla har kontrast minst 5:1 mot papperet.

**ORDER 391 finns inte i repot än.** Aktiviteterna följer därför listan i briefen (391C), och alla siffror är exempel (se Flaggat).

## Innehåll
- **Prototypen:** `prototyp/D17 - Satsningar.dc.html`, med `d17Strings.js`, `support.js` och bakgrunden `prototyp/d14a/bg-vagnen.jpg`. Den öppnas via en lokal webbserver, som D14c–D16. Panelen till höger väljer:
  - skärm;
  - om *Räkna* är öppet;
  - om gästspelet gick bra eller dåligt;
  - storlek och språk.

  Beloppsstegen i marknadsföringen och kvällen i bokningen går att klicka på.
- **Strängarna:** `d17Strings.js`, med alla nya strängar som `{ sv, en }`.
- **Kontrollbilderna:** `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`, 10 bilder per storlek.

| Nr | Bild |
|---|---|
| 01 | Satsningar i förberedelsen, med temakvällen vald och de andra aktiviteterna gråa |
| 02 | Marknadsföringen med beloppsstegen |
| 03 | Kortet med *Räkna* öppnat |
| 04 | Bokningskortet för gästspelet |
| 05 | Morgonen två kvällar före: *Gästspel om 2 kvällar* |
| 06 | Kvällen med gästkock och radarn |
| 07 | Bokslutet efter ett lyckat gästspel |
| 08 | Bokslutet efter ett misslyckat gästspel |
| 09 | Menyerna, med raden om serveringstillstånd |
| 10 | Den låsta siluetten: stjärnkocken (utsnitt i 3× upplösning) |

## 1. Satsningar i förberedelsen
- **Egen flik:** *Satsningar* är en egen flik i D14b:s ram, mellan *Menyn* och *Platsen*. D14b:s *Meny och satsningar* är delad i två flikar (se flagga 4).
- **Tre kolumner**, en per nivå:
  - *Små* (marknadsföring och provsmakning): marknadsföring, provsmakning på torget, stamgästkort och musik vid vagnen;
  - *Medelstora* (temakvällar, pop-up och menyer): temakväll, studentkväll, samarbete med producent, pop-up på Kalastorget och vinprovning som siluett, samt en rad till fliken *Menyn*;
  - *Stora* (gästspel): gästspel och stjärnkocken som siluett.
- **Varje kort visar:**
  - namn, en rad om vad det är och kostnaden;
  - gästgruppen som prickar i radarns färger, med namnet utskrivet;
  - hur länge satsningen verkar, med klocka;
  - kunskapsformen i D14c:s färger;
  - knapparna *Räkna* och *Välj*. Marknadsföringen har *Välj kanaler ›* och gästspelet *Boka ›*.
- **En aktivitet per kväll:** den valda aktiviteten har guldram och *✓ Vald*. De andra aktiviteterna är gråa och har raden *En aktivitet per kväll* i stället för knappar. Marknadsföringen och gästspelet räknas inte som aktiviteter och förblir valbara (se flagga 3).
- **Det som är låst** är mörka siluetter i D14b:s stil, med lås och krav: *Vinprovning · Kräver silver i Stensöta* och *Stjärnkock · Öppnas i vinbaren*.

## 2. Marknadsföringen
- **Fyra kanaler:**
  - affischer i byn;
  - korta videor;
  - bildflödet;
  - lokaltidningen.

  Kanalerna har allmänna namn och inga varumärken.
- **Varje rad** har ikon, en rad om kanalen, gästgrupp och tid.
- **Beloppet** väljs i fyra steg, *Ingen* och tre belopp. Det finns ingen kurva och ingen rad om förväntan.
- **Lokaltidningen** har en mörk etikett med en soluppgång: *börjar verka i morgon bitti*. De andra kanalerna har tiden i vanlig text.
- **Längst ned** står *Marknadsföring i dag* med summan. Kvällens kostnad i sammanfattningen följer med.

## 3. Räkna
- **Rutan öppnas under kortet** och täcker korten under det, aldrig det valda kortet.
- **Uträkningen:**
  - kostnad 900 kr;
  - delat med täckning per gäst ≈ 64 kr (*snittnotan 95 kr minus varorna 31 kr, förra veckan*);
  - *ungefär 14 gäster till för att gå jämnt*.
- **Bara break-even:** rutan visar ingen förväntan och ingen rekommendation. *Stäng* stänger den. Rutan behöver aldrig öppnas.

## 4. Gästspel
- **Bokningskortet** har en lila kant, den höga gruppens färg, och visar:
  - gästkocken *Saga Lindvret* (påhittad);
  - rätten *Rökt röding på tunnbröd med pepparrot*;
  - arvodet 4 000 kr;
  - gästgrupp och kunskapsform;
  - en rad med sex kvällar.

  Fredag och lördag är gråa och streckade med *Tidigast om 3 kvällar*. Söndag är vald. Knapparna är *Räkna*, *Avstå* och *Boka gästspelet · 4 000 kr*. Kortet har ingen checklista och inga varningar.
- **Morgnarna före:** sammanfattningen till vänster får en rad till, *Bokat · Gästspel om 2 kvällar*, i ljuslila. Ingenting annat ändras. Lagret visar korv, bröd, senap och ketchup med hållbarhet enligt ORDER 389 1b.
- **Kvällen med gästkock:**
  - tidsraden från D14c;
  - ett kort uppe till vänster med *Gästspel i kväll*, gästkocken och rätten;
  - en krittavla med *GÄSTSPEL* vid kön;
  - radarn nere till höger med ORDER 389F:s regler: fylld prick mot vagnen, ihålig prick mot en konkurrent och inga antal. Vågen av lila prickar (*hög*) kommer från nordost mot vagnen, och raden under säger *Många på väg hitåt*.
- **Stjärnkocken** är en siluett med *Öppnas i vinbaren* (bild 10).

## 5. Menyerna
- **Fliken *Menyn*:** till vänster står D14b:s lista, *Menyn i vagnen · 3 platser*. Till höger står de nya menyerna:
  - *Helgmeny*, med den mörka etiketten *fredag och lördag*, rätten, 79 kr, gästgrupp och kunskapsform. Den är vald;
  - *Paket mat och dryck*, med grillkorv, bröd och äppelmust för 69 kr och *Alkoholfritt vid foodtrucken*. Under står en streckad, låst rad: *Alkohol kräver serveringstillstånd*;
  - *Avsmakningsmeny* som siluett med *Kräver bistron*.

## 6. Efteråt
- **Bokslutet** har D14c:s form, med två nya delar:
  - raden *Gästspelet, arvode* i Ekonomin, markerad;
  - en ny rad, *Satsningen*, över hela bredden. Den visar kostnad, *gäster den gav*, merintäkt och *lönade sig* (ja +2 300 kr eller nej −2 380 kr). Under står nyhetsvärdet (*24 gäster i kväll · förra gången 13* eller *9 · förra gången 13*) och följden av förväntan.
- **Kvällens största orsak:**
  - lyckat: *Gästspelet drog – lagret räckte hela kvällen*;
  - misslyckat: *Gästspelet – brödet tog slut 20.10*, med *41 gäster blev utan. Lagret var köpt för en vanlig söndag.*

  Konsekvensen syns här, inte på förhand.
- **Lokaltidningen** har knappen *Ny artikel* i bokslutet, som i D14c.

## Flaggat (kräver regler eller data som inte finns)
1. **ORDER 391 och 391C finns inte i repot.** Följande är förslag och exempel:
   - aktiviteterna och deras kostnader (600–2 500 kr);
   - gästgrupperna, hur länge satsningarna verkar och kunskapsformerna;
   - marknadsföringens steg (100–1 200 kr) och arvodet 4 000 kr.

   Provsmakningen (600 kr) kommer från D14b. Inget av detta finns i `balance.ts`.
2. **Tidningens namn:** spelet och D14c säger *Lokaltidningen*, och den används här, både som kanal och i bokslutet. Anders har också nämnt *Grythyttans Dagblad*. Ett namn behöver väljas. *Lokaltidningen i Grythyttan* går bra som helt namn om det ska vara utskrivet.
3. **Vad som räknas som en aktivitet:** här är det de sju i 391C. Marknadsföringen och gästspelet kommer till och kan väljas samma kväll. *Stamgästkortet* verkar i 4 veckor och passar dåligt in i regeln en per kväll. Det kan vara ett beslut som gäller tills det sägs upp, inte en kvällsaktivitet.
4. **D14b:s flikar:** *Meny och satsningar* är delad i *Menyn* och *Satsningar*, så att förberedelsen har sex flikar. Det ryms i 1024 × 600.
5. **D14b låste *En DJ i kväll*** (kräver vinbaren) och ***Gästkock i kväll*** (kräver vinbaren och silver i Metodköket). D17 tillåter musik och gästspel vid vagnen enligt briefen och låser bara stjärnkocken. D14b:s krav behöver strykas eller flyttas.
6. **Räkna** behöver statistik som inte finns:
   - snittnotan och varor per gäst *förra veckan*;
   - hur break-even räknas för satsningar som verkar flera kvällar (stamgästkortet och samarbetet), alltså per kväll eller för hela perioden;
   - vilket belopp *Räkna* utgår från när marknadsföringen har flera kanaler.
7. **Marknadsföringen:** att effekten avtar med beloppet och att förväntan stiger ska modelleras i ORDER 391 men visas aldrig. Hur länge kanalerna verkar (*i kväll*, *i kväll och i morgon*, *1–3 dagar*) är förslag. Lokaltidningen börjar verka morgonen efter enligt briefen.
8. **Gästspelet:**
   - *Tidigast om 3 kvällar* är räknat från torsdag, så att fredag är kväll 1 och söndag den första möjliga kvällen;
   - det är inte bestämt om en bokning kan ångras och vad det i så fall kostar;
   - det är inte bestämt om gästspelskvällen också tar kvällens aktivitet.
9. **Morgnarna före:** raden säger *Gästspel om 2 kvällar*, och dagen före *om 1 kväll*. Samma dag föreslås *Gästspel i kväll*. Spelaren får själv lista ut att lagret behöver mer bröd.
10. **Bokslutets rad *Satsningen*** behöver regler:
    - *Gäster den gav* kräver en jämförelse. Förslaget är kvällens gäster minus snittet för samma veckodag de tre senaste veckorna utan satsning;
    - *Merintäkt* föreslås vara täckningen (intäkt minus varor) över jämförelsen;
    - *Lönade sig* är merintäkten minus kostnaden.
11. **Nyhetsvärdet** (*förra gången 13*) är tolkat som de gäster som kom för att satsningen var ny. Det sjunker när samma satsning upprepas. **Förväntan** visas som en rad om följden (nöjda gäster eller rykte −3). Båda behöver regler i ORDER 391.
12. **Inte ritat i den här leveransen:** tidningens annons och artikel efter gästspelet (positiv eller negativ) och historikens markering av kvällar med satsningar. Bokslutet har knapparna dit. Båda bygger på D14c och kan ritas i en tilläggsleverans.
13. **Radarn:** formen följer `RadarPanel.tsx`, och Design har en egen brief om radarn kvar (389F.17). Prickarna i bild 06 är exempel. Vågen av *hög* är ritad som en tät grupp från ett håll.
14. **Menyerna:**
    - helgmenyn (79 kr) och paketet (69 kr) är exempel;
    - det är inte bestämt om helgmenyn tar en av menyns tre platser;
    - *Kräver bistron* för avsmakningsmenyn är ett förslag;
    - serveringstillståndet finns inte som regel för foodtrucken.
15. **Påhittat:** gästkocken *Saga Lindvret*, *Rökeriet Granlunda* och rödingen *från Granlunda*. Inga riktiga personer, producenter eller varumärken förekommer. Det är inte bestämt om *Kalastorget* är en plats där vagnen kan stå (`DISTRICTS`).
16. **Exempelvärden:** alla belopp, gäster, tider och datum (torsdag 11 juni, söndag 14 juni) är exempel.
