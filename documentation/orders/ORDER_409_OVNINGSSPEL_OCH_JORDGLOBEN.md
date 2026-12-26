# ORDER 409: Övningsspelen och jordgloben

Datum: 2026-12-26. Gren: ny gren `order-409` från `order-400` när ORDER 408 är klar. Från: Anders (Vision Owner), via Claude.
Underlag (godkänt av Anders 2026-12-26): `FORSLAG_OVNINGSSPEL_PER_PAVILJONG.md`, `VINVARLDEN_JORDGLOBEN.md`, `PROV_SERVICE_BRONS_UTKAST.md`. Design levererar D21 under arbetets gång.
Lägg in en rad i ORDER_REGISTRY innan arbetet börjar. Pusha efter varje del. Ingen merge till main. Värden i balance.ts med källkommentar. Det som inte är bestämt blir `null` med `// FLAGGAD: bestäms av Anders`.

## Regler (beslut av Anders 2026-12-26)
1. **Övning** sker per underkategori, i rundor om fem uppgifter. Den ger evidens i portföljen men **inga krediter**.
2. **Prov** blandar underkategorierna. Godkänt är **6 av 8** (som i dag). Provet ger krediter och medalj som i dag.
3. **Låsning:** med färre än 6 rätt låses provet. Det låses upp när spelaren har klarat en övningsrunda med minst **4 av 5** i varje underkategori där hen svarade fel på provet.
4. **Ett klarat prov kan inte göras om.** Övningen är alltid öppen.
5. **Verkliga producenter** får förekomma som fakta i text. Inga logotyper, etiketter eller värderande omdömen.
6. **Alla vinländer i alla världsdelar** ingår i jordgloben från början: Europa, Nord- och Sydamerika, Afrika, Asien och **Oceanien** (bland annat Australien och Nya Zeeland). Inget land utelämnas för att öppna kartdata saknas.

## Del 1: Datamodellen
- `Subcategory { id, pavilionId, nameSv, nameEn, forms: FormId[], lockedUntil?: Requirement }`
- Varje fråga eller uppgift får `subcategoryId`, `form` (F1–F10) och `knowledgeForm` (Veta, Göra, Bedöma). Befintliga bronsfrågor märks med underkategori. De som inte passar listas i rapporten.
- `PracticeResult` per underkategori: antal rundor, rätt, fel, senaste datum. Används för portföljens evidens och för låsningen.
- `ExamState` per prov: öppet, låst (med lista över underkategorier som återstår), klarat.
- Underkategorierna för alla fem paviljonger läggs in enligt förslaget, även om bara Stensöta och Gastronomiska teatern får innehåll nu. Övriga visas som silhuetter.

## Del 2: Övningsrummet
Bygg paviljongens övningsrum enligt D21 del 1: översikt med kort per underkategori, provkortet, skärmen efter en runda och skärmen för låst prov. Börja med Stensöta och Gastronomiska teatern. Följ den säkra ytan från ORDER 408.

## Del 3: Spelformerna
Bygg spelformerna som återanvändbara komponenter. Ordning: F1 Para ihop, F2 Sortera, F3 Lägg i ordning, F5 Lägg på plats (med D20 del A), F8 Vad är fel?, F6 Det blinda glaset, F7 Räkna, F10 Dilemmat, F9 Rusningen. F4 ersätts av jordgloben för sommelieren (Del 5). Använd Designs ritningar från D21 del 2 när de kommer. Bygg under tiden med enkla platshållare som följer spelets stil.

## Del 4: Innehåll i första omgången
- **Gastronomiska teatern:** serviceprovet på brons från `PROV_SERVICE_BRONS_UTKAST.md` med bilder från D20. Flaggade frågor ligger kvar som flaggade.
- **Stensöta:** befintliga bronsfrågor fördelade på underkategorierna.
- **Övningsuppgifter:** Claude skriver dem i omgångar, och Anders granskar. Bygg så att uppgifterna ligger i datafiler (en per underkategori) som kan fyllas på utan kodändring. Visa en underkategori utan innehåll som "Kommer snart" i stället för att dölja den.

## Del 5: Jordgloben
1. **Kartdata:**
   - Landsgränser från Natural Earth.
   - EU:s ursprungsbeteckningar för vin från den öppna geodatabasen av Candiago m.fl. (2022, *Scientific Data*, doi:10.1038/s41597-022-01513-0). **Kontrollera licensen** innan datan används och redovisa den i rapporten och i LICENSES.md.
   - USA:s vinområden från UC Davis AVA-projektet (licens CC0).
   - För övriga länder: leta upp öppna data land för land och redovisa vad som finns och med vilken licens. Där inga öppna geodata finns ritas områdena in efter **de officiella dokument som definierar dem**: registreringen av ursprungsbeteckningen (gränsbeskrivning, kommuner, orter, vattendrag) och myndighetens egna kartor där sådana finns, till exempel Wine Australias GI-kartor, Nya Zeelands register över geografiska beteckningar och Sydafrikas Wine of Origin-indelning. Kontrollera villkoren för myndighetens kartor och ange källan i LICENSES.md. **Kommersiella vinatlaser och kartor från utbildningsföretag spåras inte av.** Om bara en textbeskrivning finns, rita efter den och märk gränsen som ungefärlig.
   - Förenkla geometrierna så att jordgloben går med minst 30 bilder per sekund på dator och telefon.
2. **Hierarkin:** land → distrikt → underdistrikt → by eller läge. Indelningen följer officiella register och de stora utbildningarnas kursplaner. Ingen text från deras material kopieras.
3. **Snurret och zoomen** enligt D21 del 3: snurra, sakta in, stanna på ett land, zooma in på ett distrikt, och på silver och guld ett steg till. I övningen kan spelaren också välja plats genom att trycka på kartan. I provet snurrar jordgloben alltid.
4. **Spelarens vinkarta:** varje plats färgas efter resultat. Den visas i portföljen.
5. **Det dubbla greppet ingår inte i jordgloben eller i övningsspelen för provning** (beslut av Anders 2026-12-26). Frågorna på platsen är vanliga frågor. Ta bort fråga 3 i det dubbla greppets form och platsen för den analogiska provningen ur D21 del 3. Anders kan senare införa en egen del för det dubbla greppet och den analogiska provningen. Bygg inget för den nu. Det dubbla greppet i kvällens situationer påverkas inte.
6. Frågorna per plats ligger i datafiler och fylls på i omgångar.

## Del 6: Portföljen
- En rad evidens per underkategori, till exempel *"Glas: 14 av 15 rätt i övning"*.
- Vinkartan i liten storlek under Stensöta.

## Del 7: Kontroll
- Tester för reglerna i Del 1: låsning och upplåsning, att ett klarat prov inte kan göras om, att övning inte ger krediter.
- Skärmbilder i fem format av övningsrummet, varje spelform och jordgloben (snurr, zoom, frågor, vinkarta).
- Bildhastighet för jordgloben på dator och telefon.
- Rapport i `documentation/architecture/ORDER_409_RAPPORT.md` med en rad per del och de flaggade frågorna samlade sist.
