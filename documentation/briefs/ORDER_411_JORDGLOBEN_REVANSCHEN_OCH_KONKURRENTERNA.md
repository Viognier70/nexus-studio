# ORDER 411 — Jordgloben enligt Design, revanschen och konkurrenterna klara

**Datum:** 2026-12-27
**Från:** Anders Crichton-Fock (Vision Owner), skriven av Claude (design)
**Till:** Claude Code
**Gren:** `order-409`. Slå inte ihop med main.

Den här ordern gör klart det som ORDER 410 lämnade halvfärdigt: del 4, 5 och 6. Arbeta igenom delarna i ordning. Committa och pusha efter varje del, och vänta inte på svar mellan delarna.

Gemensamma regler och "När du ska stanna" från ORDER 410 gäller i sin helhet, bland annat:
- spelartestet klickar som en spelare, i 1280×720 och 1200×650;
- inga frågor och inga texter (A7);
- alla tal ligger i balance.ts.

---

## Om flaggor

Flagga **bara** det som verkligen kräver ett beslut av Anders: ett belopp, en vikt, en text eller en fråga om innehåll.

Att bygga det som Design redan har ritat är inget beslut, och inte heller en animation, en färg eller en licens som går att läsa. Är något stort delar du upp det i commits och fortsätter. "För stort för en natt" är ingen flagga.

---

## Del A — Revanschen klar (från 410 del 4)

**Beslut av Anders 2026-12-27:** `RESTART_LOAN` i `balance.ts`:

```ts
// Beslut 2026-12-27 (Anders, ORDER 411). Alltid under första lånet (10 000–40 000 kr).
RESTART_LOAN = { baseSek: 5000, perExtraMedalSek: 5000, maxSek: 15000 }
```

Med "extra medalj" menas varje nytt godkänt prov sedan konkursen.

1. **Hyttebanken erbjuder lånet** i BankDialog när `newMedalsSinceBankruptcy() ≥ 1`. Visa beloppet och uppdelningen: grunden plus antal nya prov gånger 5 000 kr, med taket 15 000 kr. Det är fakta och inget råd.
2. **Utan nytt prov** visar banken bara beskedet *"Visa mig något nytt i Måltidens hus, så pratar vi."* och en väg till Måltidens hus.
3. **Spärrtestet** utökas: omstartslånet är alltid mindre än det första lånet med samma meriter, även vid taket.
4. **Harness:** lägg till spelartypen *konkurs och omstart*. Den spelar som *alltid max* tills den går i konkurs, och tar sedan ett nytt prov och ett omstartslån. Kör 20 frön × 6 veckor tillsammans med alla andra spelartyper. **Mål:** *konkurs och omstart* slutar aldrig före *kunnig* i kassa plus värde vecka 6. Missas målet: ändra inga värden, och skriv vilka och högst tre vägar att kalibrera.
5. Evidenstexten "vad du gjorde annorlunda efteråt" förblir flaggad. Det är en text, och den skriver Anders eller Claude.
6. Spelartestet utökas med en väg genom konkursen, antingen via ett sparläge eller via harnessens tillstånd i testläget. Från konkursen klickar spelaren som vanligt: Hyttebanken → Måltidens hus → prov → Hyttebanken → lånet.

## Del B — Konkurrenterna syns i byn (från 410 del 5)

**Beslut av Anders 2026-12-27:** AI-konkurrenterna är krogar i hus och syns vid sina hus. De ritas inte som vagnar.

1. Under kvällen har varje krog i `AI_COMPETITORS` (Kvarnkrogen, Prästgatans krog, Bergsmansöl och Torgets vinkällare):
   - **en kö** vid sitt hus, som växer och krymper med det antal gäster som simuleringen redan räknar för krogen;
   - **en tavla** med kvällens pris, ur den data simuleringen redan har.
2. Använd befintliga gästfigurer och skyltar från byn. Behövs en ny figur flaggar du **en** designfråga och använder närmaste befintliga figur så länge.
3. Rivalvagnarna (grillvagnen och tacovagnen) står kvar som i dag.
4. Bokslutets rader från 410 del 5 står kvar.
5. Skärmbilder: kvällen i byn med köerna, i båda storlekarna.

## Del C — Jordgloben enligt Design (från 410 del 6)

Bygg **D21 del 3 version 3**, `nexus-leverans-2026-12-26-d21-del-3-jordgloben`, bild för bild. Prototypen `D21 - Ovningsspelen.dc.html`, `d21Strings.js` och `kalla/globdata.py` är förlagan.

1. **G01, vila:** ljusa vinländer mot mörkt hav, vinländerna i sina statusfärger, Malta och Mauritius som prick med ring. Färgerna hämtas ur prototypen.
2. **G02a–G02d, snurret:**
   - texten "Tryck för att snurra";
   - full fart → saktar in → nästan stilla → stannat, med en verklig animationskurva i stället för setTimeout;
   - landet tänds;
   - namnet syns först när zoomen är klar.

   Att klicka runt fritt är ett andra läge.
3. **Läsbarheten:** landnamn och konturer, och det land man pekar på markeras.
4. **G03a–G03d, zoomen:** land → distrikt (brons) → underdistrikt (silver) → by (guld).
5. **G04, frågorna:** frågeflödet som det är ritat. Alla frågor har fortfarande `approved: false` och visar "Kommer snart".
6. **G05, G06, G07:** övningsläget, nivåerna med silhuetter och krav, och vinkartan i portfolion.
7. **Jämförelsen:** lägg dina skärmbilder bredvid Designs kontrollbilder (G01–G07, 1280×720 och 1200×650). Lista avvikelserna i rapporten och rätta alla du kan.

## Del D — Fler vinländer i zoomen

1. **Licensen för EU PDO-geodatabasen** (Candiago m.fl. 2022, *Scientific Data*, doi:10.1038/s41597-022-01513-0):
   - Artikeln säger att datan är fritt tillgänglig via Figshare men nämner ingen licens.
   - Gränserna mellan länderna är märkta © EuroGeographics.
   - Läs licensen på Figshare-sidan och skriv in den, med länk, i `LICENSES_JORDGLOB.md`.
   - Tillåter den användning med källhänvisning (till exempel CC BY 4.0): använd den. Gränserna mellan länderna tas från Natural Earth i stället för EuroGeographics.
   - Tillåter den inte det: stanna för EU-länderna och skriv det i rapporten.
2. **Länder, i den här ordningen:** Italien, Spanien, Portugal och USA. Därefter Tyskland, Australien, Nya Zeeland och Sydafrika, om du hinner.
   - **EU-länderna** kommer från PDO-databasen.
   - **USA** kommer från UC Davis AVA (CC0).
   - **Australien, Nya Zeeland och Sydafrika** kommer från myndigheternas officiella GI-dokument och kartor.
3. **Nivåerna:** distrikt och underdistrikt där källan har dem. Byar bara där källan har dem. Saknas en nivå visas den inte.
4. **Spärr:** rita aldrig av kommersiella atlaser eller kartor från WSET, CMS eller AIS.
5. **Inga frågor.** Nya platser får en tom frågelista och visar "Kommer snart".
6. Ta också fram en verifierad källa för Frankrike. Bourgogne-mallen har ingen källa i dag.
7. **Tabellen i rapporten:** land, nivåer, källa, licens och antal platser.

---

## Rapporten

Skriv den i `documentation/architecture/ORDER_411_RAPPORT.md`:

1. En rad per del med commit, test och skärmbilder i båda storlekarna.
2. Harnesstabellen med spelartypen *konkurs och omstart*.
3. Jämförelsen mot G01–G07 och avvikelserna.
4. Tabellen över vinländer med källa och licens.
5. Flaggor, bara sådana som kräver ett beslut av Anders.

Avsluta med en sammanfattning som Anders kan läsa på en minut, och med kommandot för att spela den nya versionen.
