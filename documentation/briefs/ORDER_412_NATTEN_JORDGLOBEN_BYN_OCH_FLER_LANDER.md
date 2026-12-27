# ORDER 412 — Natten: jordglobens spänning, provspelsfelen, byn och fler vinländer

**Datum:** 2026-12-27
**Från:** Anders Crichton-Fock (Vision Owner), skriven av Claude (design)
**Till:** Claude Code
**Gren:** `order-409`. Slå inte ihop med main.

Den här ordern ska räcka hela natten. **Avsluta inte din tur förrän alla delar är klara eller stoppade enligt "När du ska stanna".** När en del är klar går du direkt vidare till nästa, utan att sammanfatta och utan att vänta på svar. Committa och pusha efter varje del. Långa körningar läggs i bakgrunden medan du arbetar vidare.

Gemensamma regler från ORDER 410 gäller i sin helhet:
- klicka som en spelare, i 1280×720 och 1200×650;
- inga frågor och inga texter (A7);
- alla tal i balance.ts;
- inga varumärken.

## Två nya regler

1. **En punkt är inte klar förrän du har tittat på skärmbilden.** Skriv i varje commit vilka skärmbilder du har tittat på och vad de visar. En skärmbild som inte har uppdaterats eller som visar något annat än namnet säger räknas som ett fel.
2. **Flagga bara det som är Anders beslut**, alltså belopp, vikter, texter och innehåll. Det som Design redan har ritat, animationer, färger, data och licenser som går att läsa är arbete, inte flaggor.

## När du ska stanna

- Allt som rör `main`, `web/`, grythyttan.online, Cloudflare, Brevo och utskick.
- Att ta bort data eller filer som ordern inte nämner.
- Om testsviten inte blir grön efter tre försök på samma problem: skriv felet i rapporten och pusha. Gå sedan vidare till nästa del om den inte bygger på felet.

---

## Del 1 — Felen från Anders provspel (ORDER 411e)

1. **Klicket på ett distrikt leder fel.** Klick på Alsace öppnar Bourgogne → Mâconnais. Varje distrikt ska öppna **sig självt**, och på bronsnivå visas distriktet (G03b), inte en plats inuti det. Lägg till ett spelartest som klickar på varje distrikt i Frankrike och kontrollerar att rätt namn visas. Gör samma sak för Italien, Spanien, Portugal och USA.
2. **Panelen till höger:**
   - "Tryck för att snurra" och "Stannade på / Zooma in" ligger under varandra i full bredd, som i G02d;
   - listan "Välj plats själv" rullar och klipps inte av;
   - kontrollera i båda storlekarna.
3. **Inga interna texter för spelaren.**
   - Byt "Frågor till den här platsen kommer snart. Claude skriver dem och Anders granskar innan de visas här." mot "Frågor till den här platsen kommer snart."
   - Sök igenom alla strängar som kan visas för spelaren efter "Claude", "Anders", "FLAGGAD" och "flagga". Byt dem mot neutral text eller dölj dem, och lista dem i rapporten.
4. **Platsnamnet** i frågekortet (till exempel "Mâconnais") har för låg kontrast. Använd samma rubrikfärg som i övriga kort.

## Del 2 — Snurrets spänning (Anders 2026-12-27)

Snurret ska vara spännande, i fyra steg:

1. **Snurret.** Spelaren trycker, och globen snurrar fort. Det land som just nu passerar under en fast markör överst på globen lyser kort, ett i taget, så att man ser länderna flimra förbi.
2. **Inbromsningen.** Globen saktar gradvis in under ungefär 3–4 sekunder. Länderna passerar allt långsammare, och de sista två eller tre glider förbi så långsamt att man hinner tro att globen ska stanna på dem.
3. **Världsdelen.** När globen stannar lyser landet, och globen vrids så att landet hamnar mitt på. Kameran zoomar sedan lugnt in på världsdelen, och namnet på världsdelen visas en stund.
4. **Landet.** Därefter zoomar kameran vidare in på landet, med en mjuk övergång till landets karta (G03a). Landets namn visas först när zoomen är klar.

Krav:
- Ingen text säger åt spelaren vad den ska känna. Spänningen kommer bara från rörelsen och tempot.
- Ljud är frivilligt. Om det används ska det vara diskret, till exempel ett mjukt tickande som glesnar när globen bromsar in, med en knapp för att stänga av det.
- Alla tider ligger i `balance.ts` under `JORDGLOB_SPIN`, så att de går att justera.
- Det land globen stannar på väljs bland de vinländer spelaren har tillgång till på sin nivå.
- Skärmbilder av varje steg (snurr, inbromsning, världsdel och land) läggs bredvid Designs G02a–G02d.

## Del 3 — Byn med konkurrenterna (ORDER 411d punkt 2)

1. Ta bilden **mitt i kvällen**, när gästerna har kommit. **Kvarnkrogen, Prästgatans krog, Bergsmansöl och Torgets vinkällare** ska synas med köer och pristavlor.
2. Bilden från 411c visar Pizzeria Grytan, Hotellets matsal och Torgkrogen med 0 gäster klockan 18.22. Ta reda på varför de fyra konkurrenterna inte syns och rätta det. Det är ett fel i spelet, inte i testet.
3. Spelartestet klickar fram till kvällen som en spelare: "Öppna för kvällen", vänta tills gästerna kommer, sedan Byn (V).

## Del 4 — Fler vinländer i zoomen

Använd samma metod som för Italien, Spanien, Portugal och USA (EU PDO och UC Davis AVA, förenklade polygoner, namn och indelning ur källan).

1. **Tyskland, Österrike, Grekland och Ungern** kommer ur EU PDO (CC BY 4.0).
2. **Australien, Nya Zeeland och Sydafrika:**
   - läs licensen för Wine Australia, IPONZ och SA Wine of Origin och skriv in den i `LICENSES_JORDGLOB.md`;
   - tillåter licensen användning med källhänvisning: lägg in länderna;
   - annars: skriv det i rapporten och gå vidare.
3. **Chile och Argentina:** sök efter officiella geodata hos myndigheterna (SAG respektive INV) och gör samma licenskontroll.
4. Varje land testas med spelartestet från del 1 (klicket på ett distrikt öppnar rätt distrikt).
5. **Spärr:** rita aldrig av kommersiella atlaser eller kartor från WSET, CMS eller AIS.

## Del 5 — Övningsrummen i de andra paviljongerna

Stensöta har nu sina tio underkategorier. Gör samma sak för de övriga, enligt `FORSLAG_OVNINGSSPEL_PER_PAVILJONG.md` (finns i projektet; finns den inte i repot, lista vilka underkategorier du hittar i koden och flagga):

1. **Gastronomiska teatern:** nio underkategorier. Bestick och dukning hör hit.
2. **Måltidsbiblioteket, Metodköket och Kalastorget:** enligt förslaget.

Behåll befintlig data och flytta den till rätt underkategori. Tomma underkategorier visas som silhuett med "Kommer snart". **Inga nya frågor.**

## Del 6 — Prestanda och städning

1. **Bildfrekvensen i byn:** mät i produktionsbygget i 1280×720 (byn, kvällen med gäster och jordgloben). Rapportera fps och de tre största kostnaderna. Gör de förbättringar som inte ändrar utseendet, och mät igen.
2. **Dev-hookar:** `__nxShowD18('inledning')` och `__nxShowD18('bank')` är fortfarande inte kopplade till spelet (ORDER 409c). Ta inte bort dem. Lista vad som skiljer D18-vyerna från de vyer som används i dag, med skärmbilder sida vid sida, så att Anders kan besluta.
3. **Testsviten:** kör alla tester och rapportera röda och hoppade tester.

---

## Rapporten

Skriv den i `documentation/architecture/ORDER_412_RAPPORT.md`:

1. En rad per del med commit, test och de skärmbilder du har tittat på.
2. Skärmbilder av snurrets fyra steg bredvid G02a–G02d.
3. Tabellen över vinländer: land, nivåer, källa, licens och antal distrikt.
4. Fps före och efter.
5. Flaggor, bara sådana som kräver ett beslut av Anders.

Avsluta med en sammanfattning som Anders kan läsa på en minut, och med kommandot för att spela den nya versionen.
