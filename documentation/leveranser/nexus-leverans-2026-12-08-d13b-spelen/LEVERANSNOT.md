# Leverans 2026-12-08 · D13b

## 0. Beslut 2026-12-09 (Anders)
- **Stanna:** den som stannar behåller belöningen för det högsta nådda steget, och ett fel svar faller till det senaste säkra steget. Valet erbjuds efter varje rätt svar. Knappen säger nu *Du behåller belöningen för steg {n}* (`steg.staySub`). `nextSafeStep(step + 1)` i `KUNSKAPSSTEGEN_STAY` byts mot det nådda steget.
- **Stegen slutar på guld** i version 1. Platina läggs till när det finns platinafrågor.
- **Lika långt** i Dagens vin är godkänt.
- **Det som saknas i koden** (bildval, inspektion, evidensraden för förlopp och resultatet per menyrad) tar Code hand om vid inkopplingen.

---
# D13b – spelen, menyvalet och portföljen i Måltidens hus

Andra delen av ORDER D13 (avsnitt 2 och 3). D13a (rummen och talarna) är godkänd. D13c (bildsamlingen) kommer härnäst.

**Byggt på ORDER 350 på main.** Jag har läst `ORDER_350_SLUTLEVERANS.md` och rapporterna 350G–350L, `forlopp.sv.json`, `vinlista.sv.json`, `dagensVin.ts`, `kunskapsstegen.ts`, `menuRows.ts`, `MENU_ROWS` i `balance.ts`, `portfolio.ts`, `PortfolioScreen.tsx`, `MenuPickerScreen.tsx`, `OrdningCard.tsx`, `DagensVinScreen.tsx`, `KunskapsstegenScreen.tsx` och strängarna i `nexusStrings.ts`. Data och texter kommer därifrån. Det som är nytt är markerat nedan.

## Mappen (samma struktur som D13c)
- `svg/` och `png/`: bildvalets illustrationer (tio glas och sex bestick och knivar) och inspektionskökets första version. PNG i dubbel storlek med transparent bakgrund.
- `d13b.json`: manifestet med bilderna, inspektionens klickzoner, bakgrunderna och en sammanfattning av spelens data.
- `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`: 18 bilder per storlek.
- `prototyp/`: prototypen med data, strängar, illustrationer och bakgrunder.
- `d13bStrings.js`: alla strängar `{ sv, en }`.

Bildsamlingen i sin helhet finns i D13c, och inspektionen som lagrad SVG i D14d. De ersätter motsvarande bilder här.

## Innehåll
- `prototyp/D13b - Spelen och portfoljen.dc.html`: alla sju skärmarna med lägen, interaktiva. Du kan dra förloppet, gissa vin, välja Stanna eller Gå vidare, välja bilder, hitta fel och välja menyrader.
- `prototyp/d13bData.js`: de fem förloppen, de 20 vinerna, `LAND_INDEX`, menyraderna och stegens nivåer, ordagrant ur repot.
- `prototyp/d13Bild.js`: de egna illustrationerna som SVG (tio glas, sex bestick och knivar, och inspektionens kök). Biblioteket är början på D13c.
- `prototyp/d13b/`: rummen ur D13a som bakgrund (Prov för förloppet och stegen, Öva för Dagens vin, bildvalet och inspektionen) och vagnen ur D13.
- `d13bStrings.js`: alla strängar som `{ sv, en }`. Nycklar som redan finns i `nexusStrings.ts` har samma text, och övriga är nya.
- `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`: 18 bilder per storlek.

## 1. Ordna förloppet (Metodköket och Stensöta)
- **Före:** stegen i omvänd ordning, som i `OrdningCard` i dag. Varje kort har ett grepp med sex prickar, och siffran till vänster är platsen.
- **Under dragningen:** kortet lyfts (mässingskant, skugga och 1,2° lutning), och en streckad plats öppnar sig där det landar. Pekare och finger fungerar likadant (pointer events). Dra och släpp ersätter pilarna.
- **Efter svaret:** platsens siffra blir en grön bock eller ett rött kryss, och kortet får grön eller röd kant. Ett steg på fel plats får en lapp med *Plats {n}* där det hör hemma.
- **Det kritiska steget** syns först när svaret visas, med en sköld och en egen lapp. Är det rätt är lappen mörk med mässing och kortet har en guldglöd. Är det fel är lappen djupröd, *Kritiskt steg · hör hemma på plats {n}*, och kanten tre pixlar.
- **Förklaringen** står på ett eget papper till höger: *Underkänd* (rött), *Rätt ordning* (grönt) eller *{right} av {n} steg på rätt plats* (papper). Under den kommer `criticalWrong` och sedan förlopptets `explanation`.
- **Poängen:** Code räknar delpoäng per par (`scoreOrdning`). Bilden visar steg på rätt plats eftersom det är lättare att läsa. Talet i lappen kan bytas mot parpoängen om Anders vill.

## 2. Dagens vin (Stensöta)
- **Raden för en gissning:** vinets namn och sex rutor med gissningens värde.
- **Tecknen:** en grön ruta med bock betyder att egenskapen stämmer. Ett papper med ett litet rött kryss betyder att den inte stämmer. Hela rutan blir inte röd, eftersom rött bara betyder fel svar och en egenskap inte är ett svar.
- **Landet:** ligger det närmare än förra gissningen blir rutan mässing med en pil uppåt och *närmare*. Ligger det längre bort blir rutan papper med en pil nedåt och *längre bort*. Är det lika långt pekar pilen åt sidan och texten är *lika långt*.
- **Gissningarna:** sex glas uppe till höger fylls efter hand. Tomma rader är streckade.
- **Inmatningen:** spelaren söker på namn, druva eller region i stället för att välja ur en lista. Träffar på namnets början kommer först.
- **Löst:** ett grönt märke med *Du löste Dagens vin på {n} gissningar!*, svaret (`answer`) och `firstCreditsNote`.
- **Resultatet som går att dela:** ett mörkt kort med rutorna som små kvadrater (grön, mässing, tom) och *{n}/6*, aldrig vinets namn. *Dela resultatet* kopierar samma rutnät som text (● ◐ ○).

## 3. Kunskapsstegen (Gastronomiska teatern)
- **Stegen:** en stege till höger med nio pinnar. De nådda pinnarna har medaljens färg (brons, silver, guld enligt `STEP_LEVELS`). Steg 3 och 6 har en mässingsskylt med lås och *Säkert*. *Du* är en guldlykta som pulserar vid ditt steg.
- **Valet vid steg 4:** strålkastaren drar ihop sig kring scenen och publiken försvinner i mörkret. Kortet visar *Rätt*, förklaringen och frågan *Stanna och säkra på steg 4, eller gå vidare?*. Två lika stora knappar har var sin följd under sig.
- **Fallet till steg 3:** ett *Fel* i rött står bara på kortet. Stegen är aldrig röd. *Du* står på steg 3 och ett streckat spår går upp till steg 5. Under det står *Tillbaka till det säkra steget 3.* och *Det du har säkrat behåller du. Publiken har sett hur långt du kom.* Det ska kännas men inte straffa.
- **Slutet:** strålkastaren öppnar sig. En medalj visar steget, med raderna *Ryktet stiger* och *Fler gäster de närmaste {days} kvällarna*, och den nya raden i portföljen. Inga tal.

## 4. Bildval
- Rutnätet har 4–8 bilder: sex glas i en rad, eller åtta saker i 4 × 2.
- **Före svaret** syns inga namn, så att det inte blir en textfråga. Ett val får mässingskant och en bock i mässing.
- **Efter svaret:** ett rätt val får grön kant och bock. Ett fel val får röd kant och kryss. Det som borde ha valts får en streckad grön kant med *Hörde också dit*, eller *Det rätta glaset* när frågan har ett svar. Namnen visas, och förklaringen står på papper under rutnätet.
- Frågorna (*Vilket glas till Barolo?* och fiskkuvertet) är exempel. Innehållet kommer från frågebanken.

## 5. Inspektionen (Metodköket)
- **Bilden:** ett tecknat kök med de sju felen ur ordern: rått kött ovanför salladen, en sprucken termometer, ett handfat fyllt med kastruller, köttkniven på den gröna brädan, en öppen sopkorg vid bänken, en kartong på golvet, och en ring och ett armband på kockens händer.
- **Hitta ett fel:** ett klick på felet ger en grön ring med felets nummer.
- **Facit:** de fel spelaren inte hittat får en streckad mässingsring, och listan får en mening om varför för vart och ett.
- **Klickytorna** finns i `D13Bild.FAULTS` (koordinater i 1200 × 700).

## 6. Menyvalet (vagnen och vinbaren)
- **Vagnen:** en svart tavla i trä med tre platser. Valda rader står med krita, med gästgrupp och medalj under. Lediga platser är streckade.
- **Vinbaren:** ett menykort på papper med fyra platser i serif, med verkan i kursiv under varje rad.
- **Raderna** står i ett rutnät 2 × 3. Varje rad visar namn, verkan, `{price} kr nota`, `{cost} kr råvaror`, gästgruppen och *Öppnad av* med en medaljprick i nivåns färg. Valda rader har mässingskant och knappen *✓ På menyn*.
- **Låsta rader** står kvar, dämpade och streckade, med *Kräver {level} i {pavilion}*. Ostbrickan visar sina två krav.
- **Kvällens resultat:** en rad per menyrad med namn, medalj, gästgrupp, *{n} sålda* och *{sek} kr*.

## 7. Portföljen
- **Ett personligt dokument:** papper i en pärm av läder med tre hål, och spelarens namn överst.
- **Mognaden överst:** en väg med fem steg från Novis till Expert, där det nuvarande steget är större och i guld. Under den står nivåns namn i serif, `maturityWhy`, och nästa nivå med sin mening.
- **Tre spalter**, Episteme (*det du vet*), Techne (*det du kan göra*) och Phronesis (*det du väljer*), med evidensraderna ur `portfolio.ts`. Medaljer har en prick i medaljens färg.
- **En ny rad** glider upp med en ljus guldbakgrund och en *Ny*-lapp.
- **Längst ned** står verksamhetens värde, eget kapital och förändringen som platshållare.

## 8. Flaggat (regler och data som inte finns, eller krockar)
- **Kunskapsstegen till platina:** ordern säger *från brons till platina*, men `STEP_LEVELS` är brons × 3, silver × 3 och guld × 3, och ledtexten säger *till guld*. Ritat efter koden. Säg till om steg 9 ska vara platina.
- **Stanna på steg 4:** `KUNSKAPSSTEGEN_STAY` räknar belöningen med `nextSafeStep(step + 1)`. Den som stannar på steg 4 får alltså belöningen för steg 3, samma som efter ett fel svar. Då lönar det sig aldrig att stanna mellan de säkra stegen, och frågan *Stanna och säkra på steg 4* lovar mer än regeln ger. Knapparna visar regeln som den är (*Belöningen räknas från steg {safe}*). Antingen ändras regeln eller så ska valet bara erbjudas på steg 3 och 6.
- **Lika långt i Dagens vin:** när två gissningar ligger lika långt bort ger koden `same`, som visas som *samma*. Det läses som att landet stämmer. Ny text: *lika långt*.
- **Medaljnamnet i evidensraderna:** `medalMaltid(level)` får nyckeln (`brons`), så raden börjar med liten bokstav. Prototypen visar *Brons i …*.
- **Förlopp i portföljen:** det finns ingen evidensrad för förlopp. Föreslagen: *Förlopp i rätt ordning: {n}* (techne).
- **Kvällens resultat per menyrad:** det finns ingen sträng eller rad i `evening-report`. Föreslagna nycklar finns i `meny.result`, `meny.sold` och `meny.take`.
- **Priset i vinbaren:** `MenuPickerScreen` visar *—* eftersom `basePrice` är 0 där. Kortet visar `{price}` och `{cost}` för båda verksamheterna.
- **Bildval och inspektion** finns inte i koden. Formatet behöver `format: 'bild'` med `items`, `correct` och `multi`. Inspektionen behöver en bild med klickytor (`FAULTS`). Exemplen här är inte granskade av Anders.
- **Dagens dag:** delningskortet visar *dag {day}*. Dagens nummer kommer från spelet.
- **D14:** ordern om spelets flöde fanns inte bland filerna 2026-12-08. Jag börjar på den när den är uppladdad och D13c är klar.

## 9. För Code
- Färgerna är desamma som i D8 och rätt-fel-tokens (`#5cb86a` och `#3f9a52` för rätt, `#e0533f` och `#b8392a` för fel, papper `#f5ead5` och `#eadcbf`, mässing `#b98a3c` och `#d7a24c`). Medaljerna har samma toner som `MEDAL_TINT` i D13a.
- `OrdningCard`: dra och släpp med pointer events. Kortet lyfts och en lucka öppnas på platsen där det landar (`dragStart`, `dragMove` och `dragEnd` i prototypen). Inget bibliotek behövs.
- Talarna och rummen från D13a står kvar bakom spelen. Kunskapsstegen läggs ovanpå teaterns Prov med en extra strålkastare (radiell gradient).
