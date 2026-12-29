# ORDER 414 — De första övningsfrågorna in i spelet

**Datum:** 2026-12-28
**Från:** Anders Crichton-Fock (Vision Owner), skriven av Claude
**Gren:** `order-409`. Slå inte ihop med main.

## Beslut
Anders godkände den 28 december 2026 alla 93 frågor i `FRAGOR_OMGANG1_STENSOTA_OCH_TEATERN.md`, som de står. De kan justeras senare när spelet är klart.

Frågorna är skrivna av Claude och godkända av Anders. Code för in dem **exakt som de står**, men ändrar inga fakta, svar eller formuleringar. Ser något fel ut flaggar du det i rapporten.

## Del 1 — För in frågorna
1. Lägg filen `FRAGOR_OMGANG1_STENSOTA_OCH_TEATERN.md` i `documentation/briefs/` och committa den.
2. För in varje fråga i rätt JSON-fil under `frontend/src/strategic/content/practice/data/`, i samma format som i dag. Mappningen är:
   - **S1–S10:** Stensötas tio underkategorier i ordning;
   - **T1–T9:** Gastronomiska teaterns nio underkategorier i ordning.
3. Varje fråga får `approved: true`, `flagged: false` och fältet `source` med källkoden från dokumentet (till exempel `"[OC] cork taint"`). Förklaringen läggs i `explanation`.
4. **Ersätt de gamla mallfrågorna** (`approved: false`) i de filer som berörs.
5. **Engelska:** dokumentet har bara svensk text. Sätt `en` till samma text som `sv` och lägg till `"enPending": true` på frågan. Spelet visar svenska tills den engelska texten finns. Skriv ingen engelsk text själv.
6. **⚑-noteringarna och "Notering:"** i dokumentet är till för granskningen och visas inte för spelaren. Spara dem i fältet `reviewNote`.

## Del 2 — Spelformerna som saknas
1. **FV (flerval):** fyra alternativ, ett rätt, och förklaringen visas efteråt. Finns ingen spelform för detta, bygg den som en enkel variant av F8 eller med den gamla `QuestionCard`-komponenten. Alternativen blandas varje gång.
2. **F9 Rusningen:** T9.1–T9.3 är ordningsuppgifter med tidspress. Finns F9 inte färdig, använd F3 Lägg i ordning med en synlig klocka (tiden ligger i `balance.ts`, `null` med flagga om den saknas).
3. **F4 Kartan (S5.5):** rätt svar är Champagnes id i jordglobens data för Frankrike.
4. **F10 Dilemmat (S8.5, T8.3):** inget rätt svar. Varje val visar sin följd under "Det här hände".

## Del 3 — Kontrollera
1. Övningsrummen i Stensöta och Gastronomiska teatern visar frågor i stället för "Kommer snart".
2. Provet i Stensöta och i teatern drar 8 frågor ur de godkända frågorna, blandat över underkategorierna.
3. Valideringen av uppgifter (`taskValidator.ts`) ska gå igenom för alla 93 frågor, utan varumärken och utan rätt svar på F10.
4. **Spelartest, klickat som en spelare:**
   - Stensöta → Öva → Provning och sensorik → en hel runda på 5 frågor → resultatet;
   - samma sak i teatern;
   - därefter ett prov.

   Ta skärmbilder i 1280×720 och 1200×650, och titta på dem innan du committar.
5. Rapportera antalet frågor per underkategori och spelform.

## Arbetssätt
- Committa och pusha efter varje del.
- Skriv `ORDER_414_RAPPORT.md`.
- Avsluta inte turen förrän alla tre delar är klara.
