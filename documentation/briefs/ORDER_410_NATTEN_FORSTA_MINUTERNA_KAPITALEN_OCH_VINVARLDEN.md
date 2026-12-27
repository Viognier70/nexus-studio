# ORDER 410 — Natten: de första minuterna, pengarna och kapitalen, konkurrensen och vinvärlden

**Datum:** 2026-12-26
**Från:** Anders Crichton-Fock (Vision Owner), skriven av Claude (design)
**Till:** Claude Code
**Gren:** `order-409`. Slå inte ihop med main.

Den här ordern ska gå över natten utan att Anders svarar. Arbeta igenom delarna i ordning. Committa och pusha efter varje del, och vänta inte på svar mellan delarna. Långa körningar läggs i bakgrunden medan du arbetar vidare.

Underlag:
- `BESLUT_GEMINI_OMGANG1_2026-12-26.md` (beslut 1–8; samma innehåll som ORDER 409b);
- `BESLUT_PENGARNA_KAPITALEN_REVANSCH_KONKURRENS_2026-12-26.md`;
- Geminis genomgång med filmen (fynden i del 2 nedan);
- `VINVARLDEN_JORDGLOBEN.md` och ORDER 409.

---

## Gemensamma regler

1. **Klicka som en spelare.**
   - Alla nya klicktester börjar med nytt spel och klickar sig fram med `locator.click()`.
   - Inga `__nx*`-hookar, ingen `force` och inga musklick på koordinater.
   - Fångas ett klick upp av ett annat element ska testet bli rött.
   - Kör mot `npm run build && npm run preview`, i **1280×720 och 1200×650**.
2. **Inget innehåll.** Du skriver inga frågor, dilemman, följdtexter eller förklaringar. Mallar får finnas och ska ha `approved: false`. Saknas en text: `null` med `// FLAGGAD: bestäms av Anders`.
3. **Samtycke, juridik och forskning (A7):** inga texter. Platshållarna "[Anders text: …]" står kvar.
4. **Spelet varnar inte.** Det visar fakta och ger inga råd eller prognoser.
5. **Alla tal ligger i `balance.ts`** med en kommentar om källan. Saknas ett tal: `null` och flagga. Hitta aldrig på vikter.
6. **Inga varumärken** och inga riktiga företag som AI-konkurrenter. Riktiga vinproducenter får bara nämnas som fakta i text, utan logotyp eller omdöme.
7. **ORDER_REGISTRY** får en rad per del.

## När du ska stanna

- Allt som rör `main`, `web/`, grythyttan.online, Cloudflare, Brevo och utskick.
- Att ta bort data eller filer som ordern inte nämner.
- Om testsviten inte blir grön efter tre försök på samma problem: skriv felet i rapporten och pusha. Gå sedan vidare till nästa del om den inte bygger på felet. Annars stannar du.

Allt annat avgör du själv. Välj det som spelaren förstår lättast, skriv ned valet och arbeta vidare.

---

## Del 0 — Gör klart 409c (förutsättning för allt annat)

1. Öva finns i den riktiga spelvägen för alla fem paviljongerna.
2. **Vänstermenyn får aldrig ligga över innehåll.** Det gäller alla paneler och rum, bland annat:
   - Byn minns dig;
   - Kunskapsgrunden;
   - övningsrummet och rutan "Bra övat";
   - provet;
   - jordgloben;
   - bokslutet;
   - portfolion.

   Använd `.nx-safe-area` och `--rail-left`.
3. Granska testerna för ORDER 401–409 och lista varje funktion som bara går att nå via en dev-hook. Koppla in de funktioner som Anders redan har beslutat ska finnas i spelet. Övriga listas i rapporten.
4. **Testet för spelarvägen:** nytt spel → inskrivning → Måltidens hus → Stensöta → Öva → en runda → Snurra jordgloben → Frankrike → stäng → prov. Ta skärmbilder i båda storlekarna.

## Del 1 — De första minuterna (beslut 1–8)

Genomför beslut 1–8 i `BESLUT_GEMINI_OMGANG1_2026-12-26.md`:

1. **Inskrivningen:** ett val per steg, utan nya texter.
2. **Öppningen:** textraden "Grythyttan. Torget. Måltidens hus.", Måltidens hus pulserar på kartan och scenen blir kortare.
3. **Åsa:** bankkortet döljs medan hon talar.
4. **"← Till dagens val"** skymmer inte "Måltidsstjärnan".
5. **Dagskärmen:**
   - inget upprepat välkomstcitat;
   - "Två vägar varje dag" bara första dagen;
   - bankkortet blir en rad.
6. **"Krediter":** se del 3, där krediterna flyttas.
7. **Regel 3**, exakt så här: *"Byn tävlar med dig. Stjärnan går till den som över tid både kan sin sak och fattar kloka beslut."*
8. **Åsas sista ruta** leder direkt in i en första övningsrunda i Stensöta.

## Del 2 — Fynden från filmen

1. **Två "Stäng" syns samtidigt** när en panel öppnas ovanpå en annan. En panel i taget (`closeAllOverlays`). Gå igenom alla vägar in.
2. **F3 Lägg i ordning:** visa "Dra eller använd pilarna". Båda sätten ska fungera.
3. **"Nästan." och "Bra övat."** får inte se avhuggna ut. Rubrikerna ska ha plats i båda storlekarna.
4. **Övning ger aldrig medalj.** Kontrollera fallet "Brons · Stensöta" efter en övning (video_3, 00:14). Om det är ett fel rättar du det och lägger till ett test. Medaljer och krediter kommer bara från prov.
5. **Tomma underkategorier** visas som en silhuett med "Kommer snart" och **går inte att klicka på**. Rutan "Inga uppgifter finns än" ska aldrig nås.

## Del 3 — Pengarna och kapitalen

Enligt `BESLUT_PENGARNA_KAPITALEN_REVANSCH_KONKURRENS_2026-12-26.md`, avsnitt 1–3:

1. **Topplisten** visar kassan, överst och störst, och medaljerna. **Krediterna tas bort från topplisten.**
2. **Krediterna** visas i Måltidens hus och i portfolion som E, T och P var för sig, med vad de öppnar. De låser upp men spenderas inte (B3). Kontrollera att inget längre drar av krediter.
3. **Bokslutet** får en rad per kapital: ekonomiskt, socialt, ekologiskt, kulturellt och vetenskapligt.
   - Varje rad visar förändringen och vad den gjorde med efterfrågan, både i gäster och i kronor, till exempel "Ryktet: +6 gäster ≈ +1 140 kr".
   - Använd det som redan finns: rykte, ekologiska poäng (392), stamgäster och laget, och kvarterens kapital (388).
   - Ingen sammanvägd poäng.
   - Saknas en koppling till efterfrågan: `null` och flagga. Lista dem i rapporten.
4. **Kör harnessen** (20 frön × 6 veckor, alla spelartyper) och visa att resultaten inte har ändrats av del 3. Del 3 är en visningsändring.

## Del 4 — Revansch efter konkurs

Enligt beslutet, avsnitt 4:

1. När verksamheten stänger säger Hyttebanken: *"Visa mig något nytt i Måltidens hus, så pratar vi."*
2. **Ett nytt godkänt prov** (ny paviljong eller nästa nivå) öppnar ett omstartslån.
3. **Beloppen** läggs i `balance.ts` under `RESTART_LOAN` och är `null` med flagga tills Anders bestämmer dem.
4. **Spärren:** omstartslånet är alltid mindre än det första lånet på samma meriter. Skriv ett test för det.
5. **Portfolion behåller allt.** Konkursen sparas som händelse, så att evidensen "vad du gjorde annorlunda efteråt" kan räknas. Själva evidenstexten flaggas.
6. **Harness:** lägg till spelartypen *konkurs och omstart*. Visa att den aldrig slutar före *kunnig* i kassa plus värde vecka 6.

## Del 5 — Konkurrenterna syns

Enligt beslutet, avsnitt 5:

1. AI-konkurrenternas vagnar och köer syns på kartan under kvällen. Använd `competitors.ts` och de befintliga platserna. Saknas en 3D-modell används spelarens vagnmodell i en annan färg, och ett behov av design flaggas.
2. **Bokslutet** visar hur många gäster som gick till varje konkurrent och det viktigaste skälet (pris, rykte eller meny), enligt det som simuleringen redan räknar. Det är fakta.
3. Inga riktiga företag i byn används (visionen 7.4).

## Del 6 — Jordgloben: snurret och fler länder

1. **Snurret är huvudsaken:**
   - texten "Tryck för att snurra";
   - globen snurrar, saktar in, landar på ett land och zoomar in;
   - därefter kommer platsens frågor (G4).

   Att klicka runt fritt blir ett andra läge.
2. **Läsbarheten:**
   - landnamn och konturer syns när man snurrar och när globen står still;
   - globen är ljusare;
   - det land man pekar på markeras.
3. **Distrikt för fler länder.** Bygg ut data för zoomen land → distrikt → underdistrikt → by i den här ordningen:
   - Italien, Spanien, Portugal och Tyskland;
   - därefter USA, Australien, Nya Zeeland och Sydafrika;
   - därefter Österrike, Grekland, Ungern, Chile och Argentina.
4. **Källor** (från `VINVARLDEN_JORDGLOBEN.md`):
   - EU PDO-geodatabasen (Candiago m.fl. 2022, *Scientific Data*, doi:10.1038/s41597-022-01513-0). **Kontrollera licensen först** och skriv in den i `LICENSES_JORDGLOB.md`. Kan den inte användas: stanna för EU-länderna och skriv det i rapporten.
   - UC Davis AVA (CC0).
   - Natural Earth.
   - Officiella GI-dokument och myndigheternas kartor: Wine Australia, NZ GI-registret och SA Wine of Origin.
5. **Spärr:** rita aldrig av kommersiella atlaser eller kartor från WSET, CMS eller AIS. Det gäller både geometrin och namnen.
6. **Inga frågor.** Varje ny plats får en tom frågelista och visar "Kommer snart".
7. Rapportera per land vilka nivåer som finns, och källan och licensen för varje.

---

## Rapporten

Skriv den i `documentation/architecture/ORDER_410_RAPPORT.md`:

1. En rad per del med commit, test och skärmbilder i 1280×720 och 1200×650.
2. Listan från del 0.3 över funktioner som bara går att nå via en dev-hook.
3. Harnesstabellerna från del 3 och 4.
4. Jordglobens data per land och källa.
5. Alla flaggor i en lista: belopp, vikter, texter och design.

Avsluta med en sammanfattning som Anders kan läsa på en minut, och med kommandot för att spela den nya versionen.
