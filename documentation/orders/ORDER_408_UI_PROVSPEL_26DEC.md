# ORDER 408: Felen från provspelet 26 december

Datum: 2026-12-26. Gren: `order-400`. Från: Anders (Vision Owner), via Claude.
Underlag: Anders åtta skärmbilder från provspel i produktionsbygget (`npm run preview`), Chrome på Mac, fönster cirka 1200 × 650 CSS-pixlar.

## Varför
ORDER 403 Del 2, 5 och 7 sades vara klara, men samma överlappningar finns kvar i Anders fönster. Testerna har körts i 1280 × 720, 1180 × 820, 1024 × 600 och 390 × 844. Anders spelar i ett fönster som är lägre än så. **Lägg till 1200 × 650 som femte testformat från och med nu.**

## Del 1: En säker yta för innehållet (grundfelet)
Panelen uppe till höger (kassa, krediter, hastighet, Dagbladet, menyn) och sidomenyn till vänster ligger ovanpå innehållet på nästan varje skärm. Rätta detta en gång, på ett ställe, inte skärm för skärm.
- Inför en säker yta: allt innehåll börjar under den övre panelens höjd och till höger om sidomenyns bredd. Använd CSS-variabler (till exempel `--hud-top`, `--rail-left`) som alla skärmar läser.
- Ingen panel, inget kort och ingen dialog får ligga under den övre panelen eller sidomenyn.
- Kontrollera med ett Playwright-test i alla fem format som jämför rektanglarna för den övre panelen och sidomenyn mot alla synliga paneler, och som misslyckas vid överlapp.

Skärmar där felet syns i provspelet:
1. **Inledningen:** Hyttebankens text ligger under den övre panelen.
2. **Morgonen:** "Vägen mot stjärnan" + knappen "Till dagens val" överlapp.
3. **Kartan:** "Tillbaka till dagens val" under övre panelen.
4. **Portföljen:** sidomenyn över "Episteme", "Stäng" under sidomenyn.
5. **Konkurrenstabellen:** under övre panelen, "Stäng" syns knappt.
6. **Proven:** "Prov: brons · Fråga 5 av 8" under övre panelen.
7. **Kvällen:** panelerna + radarn klipps.

## Del 2: Morgonen
- **"Din väg":** stegens namn överlapp. Två rader eller lodrät lista.
- **Paviljongerna:** bara 2.5 av 5 syns. Alla 5 utan scroll i 1200 × 650.
- **"Hyttebanken"** bryts mitt i ord. `word-break: keep-all`.

## Del 3: Samma siffror överallt (rest från ORDER 403 Del 6)
- **Kartan:** vinbaren "Kräver 2 silvermedaljer och 0 kr" — fel pris. Läs från samma funktion som Hyttebanken + Sälja. Test som jämför.

## Del 4: Åsas text
Åsa säger: "Måltidsbiblioteket för teori, Gastronomiska teatern för hantverk, Kalastorget för omdöme" — Gastronomiska teatern hör till Veta, inte till hantverk. Använd ORDER 400 kanon:
> "Måltidsbiblioteket och Gastronomiska teatern för att veta, Metodköket och Stensöta för att göra, Kalastorget för att bedöma."
Under porträttet: "Måltidens hus" (inte "Campus").

## Del 5: Proven
1. **Sommelierens figur** saknar huvud. Visa hela.
2. **Fråga 8** ("Bestick till fiskrätt") hör till service, inte sommelieren. Flytta eller ta bort. Bilderna går inte att skilja — behövs tydliga särdrag + namn eller FLAGGAD.
3. **Knappen "Lämna in"** aktiv vid första val.
4. **Debug-text** bara i testläget.

## Del 6: Kvällen
1. **Radarn** visar 3 prickar fast 30 figurer i byn. Gäster = radar-prick med rätt färg; bybor (grå) bara om passerar vagnen. Test räknar.
2. **Teckenförklaring** "StudentMedelHögTuristBybo" — mellanrum/färgprick.
3. **Kamera-knappar** överlapp i 1200 × 650.
4. **Klockan** täcker "Vägen mot stjärnan" ("bara Väg").
5. **Stämningen** visar "Otålig" fast få gäster vid vagnen. Redovisa vad stämningen bygger på.

## Del 7: Kontroll
- Skärmbilder före/efter i alla fem format (**inkl. 1200 × 650**).
- Testet i Del 1 grönt i alla fem format.
- Rapport `documentation/architecture/ORDER_408_RAPPORT.md`.

Klart = inget ligger under något annat i 1200 × 650, samma siffra överallt.
