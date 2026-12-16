# ORDER 391 till Code – satsningar: marknadsföring, aktiviteter, gästspel och menyer

Från: Anders (Vision Owner), 16 december 2026.

**Underlag:**
- konstitutionen ("investeringen görs innan man vet; förberedelsen avgör motståndskraften"; "ingen optimal strategi, bara avvägningar");
- A1 (det låsta syns som siluett med krav), A3 (kvällens prov) och A4 (möjligheter efter kvällen) i `PROVSPEL_2026-12-11_ORDER_384_D15.md`;
- ORDER 389 (radarn, lagret och kapaciteten), ORDER 390 (kylen och korta datum) och ORDER 388 (kvarterens kapital);
- brief D17 till Design (formen; Code bygger i D14c:s stil tills D17 kommer).

**Gren:** `order-391` från `order-390`.
- Börja när ORDER 390 är klar och rapporterad.
- Varje delorder bekräftas med en skärmbild från synlig Chrome i 1280 × 720 och 1024 × 600.
- Slå inte ihop med main utan mitt ja.
- Alla nya tal läggs i `balance.ts` under `CAMPAIGNS`, `EVENTS_PLAYER` och `GUEST_CHEF` med en kommentar ("ORDER 391 … Anders 2026-12-16"). De är startvärden som kalibreras i harnessen.
- Om något kräver regler eller data som inte finns, flagga det i rapporten i stället för att hitta på.

---

## Tanken

Spelaren kan före kvällen satsa pengar på att dra fler eller andra gäster. Satsningarna finns på tre nivåer:
- **små och dagliga:** marknadsföring och provsmakning;
- **medelstora:** temakvällar, pop-up och menyer;
- **stora och planerade:** gästspel.

Ju större satsningen är, desto mer måste allt annat stämma: inköpet, personalen och marknadsföringen. Effekten syns på radarn som prickar i gästgruppens färg, och kunskapen avgör hur väl satsningen träffar.

**Spelet varnar inte** (Anders, 16 december). Korten visar fakta: kostnad, gästgrupp och tid. Ingenting pekar ut vad spelaren borde göra. Avtagande effekt, nyhetsvärde, förväntan och följderna av ett oförberett gästspel lär sig spelaren genom utfallet i bokslutet och historiken, som i den hårda världen.

## Beslut efter D17 (Anders, 16 december)

Designs LEVERANSNOT för D17 har 16 flaggor. Besluten:

1. **Tidningens namn är *Grythyttans Dagblad*** på svenska och ***Grythyttan Daily*** på engelska.
   - Det ersätter *Lokaltidningen i Grythyttan* och *The Grythyttan Local* överallt: i `nexusStrings.ts`, D14c, D16, D17, kanalen i marknadsföringen och knappen i bokslutet.
   - Knappen kan heta kort *Dagbladet* och *The Daily*.
   - Gör bytet i den gren du arbetar i nu. *(D17 flagga 2)*
2. **Raden *Väntade gäster i kväll 55–70*** i förberedelsens sidopanel (D14b) tas bort. Den är en prognos som spelet gör åt spelaren och strider mot `BESLUT_SPELET_VARNAR_INTE_2026-12-16.md`. Att uppskatta efterfrågan är kunskapen som skiljer den kunniga spelaren från den ignorerande.
   - I stället visas fakta: *Samma dag förra veckan: 58 ville äta · 6 blev utan* och väderprognosen för kvällen.
   - Gör det i den gren du arbetar i nu.
   - Kör harnessen för 389 och 390 igen om testspelarna läste prognosen.
3. **Stamgästkortet** är ett beslut som gäller tills det sägs upp. Det är ingen kvällsaktivitet och tar inte kvällens aktivitetsplats. *(flagga 3)*
4. **D14b:s lås för *En DJ i kväll* och *Gästkock i kväll* stryks.**
   - Musik vid vagnen och gästkock från Måltidens hus eller Campus går att välja vid foodtrucken.
   - Stjärnkocken öppnas i vinbaren.
   - DJ:n i krogen behåller sina regler.

   *(flagga 5)*
5. **Gästspelskvällen räknas som kvällens aktivitet.** Gästspel och temakväll går inte samma kväll, men marknadsföring går bra.
   - En bokning kan avbokas fram till 2 kvällar före kvällen, mot halva arvodet (`GUEST_CHEF.cancelFeeShare` 0,5). Därefter kan den inte avbokas.
   - *Tidigast om 3 kvällar* räknas som i D17.

   *(flagga 8)*
6. **Räkna:**
   - snittnotan och varor per gäst kommer ur kvällarna förra veckan (`eveningResults`). Första veckan används de kvällar som finns;
   - break-even räknas för hela perioden satsningen verkar;
   - för marknadsföring med flera kanaler räknas summan av dagens valda belopp.

   *(flagga 6)*
7. **Bokslutets rad *Satsningen*:**
   - *gäster den gav* = kvällens gäster minus snittet för samma veckodag de tre senaste veckorna utan satsning. Innan det finns sådana kvällar används de som finns, och raden märks *ungefär*;
   - *merintäkt* = täckning (intäkt minus varor) över jämförelsen;
   - *lönade sig* = merintäkt minus kostnad.

   *(flagga 10)*
8. **Nyhetsvärdet och förväntan** följer 391A punkt 4 och 391B punkt 3. Bokslutet visar dem som D17 har ritat dem, efteråt. *(flagga 11)*
9. **Helgmenyn** tar en av vagnens tre menyplatser. Avsmakningsmenyn kräver bistron. Serveringstillståndet är en regel: foodtrucken säljer bara alkoholfritt. *(flagga 14)*
10. **Kalastorget** är en plats för vagnen bara vid pop-up när något händer där. Flagga om det saknar stöd i `DISTRICTS`. *(flagga 15)*
11. **Det påhittade** godkänns: gästkocken Saga Lindvret, Rökeriet Granlunda och rödingen från Granlunda. *(flagga 15)*
12. **Kostnader, tider och steg i D17** är exempel. Talen tas ur `balance.ts` enligt 391A–E. *(flaggorna 1, 7 och 16)*

## 391A. Satsningar som ett ställe

1. **Panelen** *Satsningar* i förberedelsen (D14b) samlar allt. Bygg vidare på det som finns: DJ (`EVENING_ECONOMY.dj*`), Provsmakning på torget (`TASTING`), AW (`AFTER_WORK`), springaren och gästkocken (`trainingActivities['guest-chef']`). Ingen ny parallell mekanik.
2. **Regler:**
   - högst **en aktivitet per kväll**, plus marknadsföring;
   - gästspel bokas i förväg (391D);
   - det som är låst syns som siluett med sitt krav (A1).
3. **Kalkylen är ett verktyg, inte ett råd.** Kortet visar bara kostnaden. Den som vill räkna öppnar *Räkna* på kortet och får fram break-even: *ungefär N gäster till för att gå jämnt*. Precis som kylen behöver den aldrig öppnas. Det är Göra.
4. **Nyhetsvärdet** (`EVENTS_PLAYER.noveltyDecay`, startvärde 0,7): samma aktivitet flera kvällar i rad drar 70 % av förra gången, och effekten återhämtar sig efter en vecka. Det står inte på kortet. Det syns i bokslutet: *Provsmakningen gav 9 gäster (förra gången 13)*.
5. **Bokslutet (D14c)** får raden *Satsningen*: kostnad, gäster den gav och merintäkt, alltså om den lönade sig.

## 391B. Marknadsföringen

1. **Fyra kanaler** med allmänna eller påhittade namn, aldrig varumärken. Varje kanal når en gästgrupp och verkar en viss tid.

   | Kanal | Når | Verkar | Kostnad (start) |
   |---|---|---|---|
   | **Affischer i byn** | alla, lite | 3–5 kvällar, långsamt | 200 kr |
   | **Korta videor** | studenter | i kväll och i morgon | 300 kr |
   | **Bildflödet** | medel | 2–3 kvällar | 400 kr |
   | **Grythyttans Dagblad** (annons) | hög och de inflytelserika | från morgonen efter, 3–5 kvällar | 900 kr |

2. **Avtagande effekt:** ett större belopp per kanal och kväll ger allt mindre. Använd formen `effekt = maxLyft × (1 − e^(−belopp/skala))` per kanal i `CAMPAIGNS`.
3. **Förväntan** (syns inte i förväg, bara i följderna). Marknadsföring höjer förväntan hos dem den når:
   - en gäst som kom på grund av en annons blir mer besviken om servicen brister (`CAMPAIGNS.expectationK`, startvärde 1,3 på missnöjet);
   - ett dåligt rykte sprids längre ju fler som har nåtts.
4. **Effekten syns på radarn (389F):** fler personer i kanalens gästgrupp väljer vagnen. Inga påhittade gäster, bara fler som väljer.
5. **Synlighet ger fler inflytelserika gäster.** Recensenter och krögare på besök (A3) blir vanligare med annonser i Grythyttans Dagblad och med de större satsningarna.
6. **Kunskapen:** frågor om målgrupper och marknadsföring läggs i Måltidens hus (Veta). Utfallet ger evidens i portfolion när spelaren har valt rätt kanal för kvarteret och kvällen (Bedöma).

## 391C. Aktiviteterna vid foodtrucken

| Aktivitet | Drar | Kostar och risk | Kunskap | Status |
|---|---|---|---|---|
| **Provsmakning vid luckan** | förbipasserande, direkt | varor som delas ut, svinn om ingen köper | Göra | finns (`TASTING`); anpassa till vagnen |
| **Temakväll om kökets ursprung** (köket från hjulet) | kulturintresserade, hög | menyn måste hålla, annars större besvikelse | Veta | ny |
| **Samarbete med en lokal producent** | medel och hög, en berättelse i tidningen | dyrare inköp; ekologiskt och socialt plus | Bedöma | ny; producenten får ett påhittat namn |
| **Stamgästkort** | trofasta över tid | lägre marginal per gäst; passar Magasinsgatan (388) | Bedöma | ny |
| **Studentkväll** | många studenter, ryktet sprids | låg marginal, stort tryck på lagret; passar Prästgatan (388) | Bedöma | ny |
| **Pop-up på Kalastorget** | stort flöde en kväll | avgift; varorna kan ta slut | Göra och Bedöma | ny; bara när något händer på Kalastorget |
| **Musik vid vagnen** | stämning sent på kvällen | kostnad; lönar sig bara när det är fullt | Bedöma | DJ finns; anpassa till vagnen (en högtalare eller en trubadur) |

**Senare (siluett vid foodtrucken):**
- vinprovning (kräver silver i Stensöta, enligt A4);
- middag med producenten;
- levande musik och DJ i vinbaren;
- matlagningskurs;
- AW i källaren (finns).

## 391D. Gästspel

1. **Gästkock från Måltidens hus eller Campus** (öppen vid foodtrucken):
   - bokas 3 kvällar i förväg mot ett arvode (`GUEST_CHEF.campusFeeSek`, startvärde 3 000 kr);
   - ger en egen rätt till högre pris;
   - drar fler gäster, mer i gruppen hög;
   - gör de inflytelserika gästerna tre gånger vanligare.
2. **Stjärnkock** (siluett med krav, öppen från vinbaren):
   - arvode `GUEST_CHEF.starFeeSek`, startvärde 15 000 kr;
   - kraven är ett visst rykte och en silvermedalj i Metodköket. Föreslå tröskeln för ryktet;
   - kockarna är påhittade personer, aldrig riktiga.
3. **Ingen checklista.** Bokningen syns som fakta: kvällen, kocken, rätten och arvodet, och på morgnarna före *Gästspel om 2 kvällar*. Vad som behöver förberedas får spelaren själv lista ut. Det är Bedöma.
4. **Utfallet slår starkt åt båda håll:**
   - en lyckad kväll ger rykte, en artikel i Grythyttans Dagblad och kanske en recensent;
   - en misslyckad kväll kostar arvodet, och ryktet skadas extra (förväntan enligt 391B punkt 3).
5. **Mål i harnessen:**
   - ett gästspel utan förberedelse, alltså utan marknadsföring eller med för lite varor eller personal, ska gå med förlust i minst 80 % av fröna;
   - med förberedelse ska det löna sig i minst 60 %.

## 391E. Menyerna

1. **Helgmeny:** en menyrad (`MENU_ROWS`) som bara gäller fredag och lördag, till högre pris. Kravet är brons i Metodköket. Föreslå om något annat passar bättre.
2. **Paket med mat och dryck vid foodtrucken:** bara alkoholfritt, till exempel korv och en lokal must.
   - Foodtrucken har inget serveringstillstånd. Det ska stå i spelet: *Alkohol kräver serveringstillstånd*. Det är Veta.
   - Paket med vin öppnas i vinbaren, där tillståndet ingår.
3. **Avsmakningsmeny:** siluett vid foodtrucken, öppnas i bistron med kravet silver i Metodköket. Den är en egen meny med fast pris och färre men dyrare gäster.
4. **Specialen vid vagnen** finns redan. Koppla den till temakvällen (391C) i stället för att göra en ny.

## 391F. Harness och kalibrering

Med 20 frön och 4 veckor, och spelartyperna från 389 plus två nya:
- **alltid max marknadsföring;**
- **aldrig marknadsföring.**

Målen:
- **Ingen strategi vinner alltid.** Alltid max marknadsföring ska tjäna mindre än den kunniga spelaren, eftersom effekten avtar och förväntan stiger.
- **Den kunniga spelaren** väljer kanal efter kvarter och kväll och tjänar mer än både den som alltid och den som aldrig marknadsför.
- **Gästspelen** når målen i 391D punkt 5.
- **Nyhetsvärdet:** samma aktivitet varje kväll ska ge sämre resultat än att variera.
- **Kör M1–M9 och harnessen för 389 igen.** Lagrets spänning ska inte försvinna. Den kunniga spelaren ska fortfarande hamna i målen för *Få kvar* och *Slut*.

## Vänta med

- Fler än fyra kanaler.
- Kampanjer över flera veckor och lojalitetsprogram utöver stamgästkortet.
- Samarbeten mellan spelare (Vision kvarteren 4b).

## Rapporten

- Skärmbilder per delorder.
- Harnessens tabell.
- Förslagen som ordern ber om: ryktets tröskel för stjärnkocken, kravet för helgmenyn och namnen på producent och gästkockar.
- En lista över allt som har flaggats.
