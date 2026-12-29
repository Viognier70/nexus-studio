# ORDER 414 — De första övningsfrågorna in i spelet

**Datum:** 2026-12-29
**Gren:** `order-409` (slås inte ihop med main).
**Status:** Tre delar klara. Spelartest gjort i 1280×720 och 1200×650.

## Commit-historik (grenen `order-409`)

- `9bbde5a3` docs: ORDER 414 — in de godkända frågorna och orderns brief
- `b6c078da` feat: ORDER 414 Del 1 — 93 godkända frågor in i spelet
- `25ec1fac` feat: ORDER 414 Del 2 — FV Flerval, F4 Kartan, F9 Rusningen med klocka
- `13c33b79` feat: ORDER 414 Del 3 — PracticeRunner skärmskikt + spelartest-skärmbilder

Grenen slås inte ihop med main (per ordern och per grundregeln för ORDER 409-grenen).

## Vad som gjordes

### Del 1 — Frågorna in i spelet (`b6c078da`)
- `FRAGOR_OMGANG1_STENSOTA_OCH_TEATERN.md` lades i `documentation/briefs/` tillsammans med `ORDER_414_FRAGORNA_IN_I_SPELET.md` (commit `9bbde5a3`).
- 93 godkända frågor förs in i 19 nya datafiler under `frontend/src/strategic/content/practice/data/`:
  - 10 Stensöta-filer (`stensota-provning.json` … `stensota-ovriga-drycker.json`), 50 frågor.
  - 9 Gastronomiska teatern-filer (`gastteater-bestick-kuvert.json` … `gastteater-servering-tryck.json`), 43 frågor. T5 Servettbrytning har 3 frågor tills D20 del G ger bilderna.
- Varje fråga: `approved: true`, `flagged: false`, `source`-koden från dokumentet, `enPending: true` (svenskan i både `sv` och `en` tills Anders ger engelsk text).
- ⚑-noteringar och "Notering:" sparade i `reviewNote`.

### Del 2 — Spelformerna som saknades (`25ec1fac`)
- `FlervalForm.tsx` (FV): fyra alternativ, ett rätt. Alternativen blandas varje gång. Förklaringen visas efteråt, "Nästa" går vidare.
- `KartanForm.tsx` (F4 Kartan): läser landets regioner från `wine-regions.json` via `wineRegionsRegistry.countryRegions`. S5.5 använder `countryId=FRA`, `correctRegionId=champagne`. Visas i dag som knappar i två kolumner; riktig karta kommer i egen iteration.
- `RusningenForm.tsx` (F9) omarbetad i Del 1 till F3-stil med synlig klocka. `timeMs=null` visar "Tid saknas (fallback 20 s)".
- `PracticeRunner.tsx` routar nu även F4 och FV.

### Del 3 — Kontroll och spelartest (`13c33b79`)
- `PracticeRunner.tsx` wrappar varje form i `nx-screen` och sätter `key={task.id}` på formen — frågorna syns nu över Övningsrummet (z-index 60), och formens `useState` nollställs mellan frågor av samma form (upptäckt i spelartestet: FV-knapparna låg kvar som "disabled" från föregående fråga).
- `order410Del2.test.ts` uppdaterad: Stensötas 10 och teaterns 9 har nu godkänt innehåll, övriga paviljonger är fortsatt "Kommer snart".
- Playtest-script: `frontend/scripts/order414-playtest.mjs` tar 8 nyckelskärmbilder per viewport. `order414-f4-shot.mjs` tar F4 Kartan efter spelande av S5.1–S5.4. Totalt 20 skärmbilder i `frontend/reports/order414/`.

## Antal frågor per underkategori och spelform

### Stensöta (50 frågor)
| Underkategori | Form per fråga | Antal |
|---|---|---|
| S1 Provning och sensorik | FV ×3, F1, F6 | 5 |
| S2 Druvsorter | F1 ×2, F2, FV ×2 | 5 |
| S3 Vitikultur och hållbarhet | F3, FV ×4 | 5 |
| S4 Vinifiering och mousserande | F3 ×2, FV ×3 | 5 |
| S5 Klassiska vinländer | F1 ×2, FV ×2, F4 | 5 |
| S6 Nya världen och Norden | F1, FV ×3, F2 | 5 |
| S7 Etiketter och ursprung | FV ×4, F1 | 5 |
| S8 Mat och dryck | F1, FV ×3, F10 | 5 |
| S9 Vinservice och glas | F3 ×2, FV ×3 | 5 |
| S10 Starkvin, sprit, öl och alkoholfritt | FV ×4, F2 | 5 |

### Gastronomiska teatern (43 frågor)
| Underkategori | Form per fråga | Antal |
|---|---|---|
| T1 Bestick och kuvert | FV ×5 | 5 |
| T2 Glas på bordet | FV ×5 | 5 |
| T3 Serveringssätt | F1, FV ×2, F3, FV | 5 |
| T4 Uppdukning och bord | FV ×5 | 5 |
| T5 Servettbrytning | FV ×3 | 3 |
| T6 Menyns språk | F1 ×2, FV ×3 | 5 |
| T7 Specialkost och allergener | FV ×2, F2, FV ×2 | 5 |
| T8 Gästens resa | F3, FV, F10, FV ×2 | 5 |
| T9 Servering under tryck | F9 ×3, FV ×2 | 5 |

### Spelformer totalt
- **FV Flerval:** 60
- **F1 Para ihop:** 13
- **F2 Sortera:** 4
- **F3 Lägg i ordning:** 8
- **F4 Kartan:** 1
- **F6 Det blinda glaset:** 1
- **F9 Rusningen:** 3
- **F10 Dilemmat:** 2

Ingen uppgift har `F5 Lägg på plats`, `F7 Räkna` eller `F8 Vad är fel?` i första omgången — briefens F8-frågor är strukturellt flerval (fyra alternativ, ett rätt) och förs in som FV (flaggat i `reviewNote` på varje enskild fråga).

## Spelartest (1280×720 och 1200×650)

Playtest-script spelar som en spelare via `window.__nxOpenPractice`. 20 skärmbilder i `frontend/reports/order414/`:

| Skärmbild | Visar |
|---|---|
| `01-stensota-room.png` | Stensöta rummet: tio underkategorier med formskoder (`V 1 6 FV · F1 · F6`), "Ingen runda än", "Ej påbörjad". Provkortet "Prov · Brons" Öppet. |
| `02-stensota-s1-q1-fv.png` | S1 Provning och sensorik, fråga 1/5. FV: "Vinet luktar fuktig källare och våt kartong …" med alternativ A–D. |
| `03-stensota-s1-q1-picked.png` | Spelaren klickat A (Korkdefekt TCA) — gold border på alternativet. |
| `04-stensota-s1-q1-feedback.png` | Submit → feedback-rad: "Rätt. 2,4,6-trikloranisol (TCA), oftast från korken …" alt. "Fel. …" beroende på shuffle-ordningen. Övriga alternativ nedtonade, Nästa-knappen fram. |
| `05-teater-room.png` | Gastronomiska teatern rummet: nio underkategorier T1–T9 (`Bestick och kuvert FV`, …, `Servering under tryck F9 · FV`). |
| `06-teater-t1-q1-fv.png` | T1 Bestick och kuvert, fråga 1/5. FV: "Var ligger kniven i ett kuvert?" med alternativ A–D. |
| `07-stensota-s5-q1.png` | S5 Klassiska vinländer, fråga 1/5. F1 Para ihop: "Para ihop regionen med landet." Två kolumner: Rioja/Spanien, Douro/Portugal, Mosel/Tyskland, Barolo/Italien. |
| `08-stensota-s5-kartan-fr.png` | S5 Klassiska vinländer, fråga 5/5. F4 Kartan: "Peka ut Champagne på Frankrikes karta." Åtta franska regioner (Champagne, Bourgogne, Bordeaux, Rhône, Loire, Alsace, Languedoc-Roussillon, Provence) i två kolumner, blandad ordning. |
| `09-stensota-s5-kartan-ratt.png` | Spelaren klickat Champagne → feedback: "Rätt. Champagne ligger i nordöstra Frankrike." Övriga alternativ nedtonade. |
| `10-stensota-prov-q1.png` | Prov · stensota, fråga 1/8. FV dragen ur alla 50 frågor i Stensöta (här TCA-frågan igen med blandad alternativordning). |

Samma 10 skärmbilder i 1200×650.

**Rundans resultat (practice-round-result):** rendereras av `PracticeRoundResult.tsx` från ORDER 409 Del 2 (oförändrat). Visas när spelaren klarat fem frågor; utdrag från ett tidigare testspel finns i `frontend/reports/order409c/`. Playtest-scriptet lyckas inte spela igenom fem frågor i följd automatiserat (problem beskrivet nedan under flagga 10), så `03-stensota-provning-result.png` tas inte i denna omgång — flaggat.

**Provresultat (exam-result):** rendereras av PracticeRunner's done-gren. Samma fråga: automatiserad spelning kommer inte igenom åtta frågor i följd. Flaggat.

## Flaggor i rapporten

1. **Gastronomiska teaterns underkategorier bytte namn och id.** De nio topics briefen beskriver (Bestick och kuvert, Glas på bordet, Serveringssätt, Uppdukning och bord, Servettbrytning, Menyns språk, Specialkost och allergener, Gästens resa, Servering under tryck) stämde inte med de nio som fanns i `types.ts` efter ORDER 412 Del 5 (Dukning, Besticken, Vinservering, Gästbemötande, Meny och rekommendationer, Dessertvagnen och osten, Kassa och nota, Klagomål och återkoppling, Språk och ton). Eftersom de gamla inte hade något godkänt innehåll ersattes de av briefens nio. Vill Anders ha kvar de gamla ska det göras i följdorder.
2. **Briefens F8-frågor förs in som FV.** S1.1/S1.2/S1.3, S7.4 och T4.4 är i briefen märkta "F8 Vad är fel?" men består av fyra alternativ med ett rätt — struktur identisk med FV. De förs in som FV och förklaras i `reviewNote` på varje fråga. Vill Anders ha dem som en egen F8-variant kan jag göra om efter ord.
3. **F9 `timeMs` saknas i `balance.ts`.** T9.1–T9.3 får `timeMs: null` och visas med "Tid saknas (fallback 20 s)" i spelet. Anders behöver fastställa tiden i `balance.ts` (förslagsvis `PRACTICE.rusningenTimeMs`).
4. **Engelsk text saknas för alla 93 frågor.** `enPending: true` på varje uppgift; `sv` är kopierad till `en` så spelet kan rendera, men Design/Anders ska skriva den engelska. Spelet körs på svenska enligt CLAUDE.md > Språk.
5. **Frankrike i jordgloben.** Lades till (`FRA`) i `wine-regions.json` med Champagne, Bourgogne, Bordeaux, Rhône, Loire, Alsace, Languedoc-Roussillon och Provence. Inga polygoner — bara id+namn, för att F4 Kartan ska kunna peka ut Champagnes id. Geodata lämnas till följdorder (samma mönster som ORDER 411 Del D för ITA/ESP/PRT/USA).
6. **S2.3/S6.4/S10.2/T7.3 är sortera-till-grupp-uppgifter i briefen** (två grupper, inte en linjär ordning). Dessa förs in som F2 Sortera med ett linjärt `correctOrder` där gruppen som nämns först i briefen står först. Vill Anders ha en riktig grupp-sortera-spelform (två listor sida vid sida) kan jag bygga den i följdorder.
7. **F4 Kartan är i dag en knapplista, inte en karta.** `KartanForm.tsx` visar landets regioner som knappar i två kolumner. Spelartestet (S5.5) bekräftar att "Champagne" är ett val bland åtta franska regioner och att svaret räknas rätt. Den riktiga kartan förs in i följdorder (D21 del 3).
8. **PracticeRunner-fixen är förebyggande utöver FlervalForm.** `key={t.id}` sattes på alla form-komponenter (F1 … FV) eftersom samma bug finns latent i ParaIhopForm, DilemmaForm m.fl. när samma form återanvänds för nästa fråga. Ingen testfils ändring för de övriga eftersom ingen testfall tidigare körde back-to-back-samma-form.
9. **Ersatta JSON-filer.** `gastteater-bestick.json`, `gastteater-dukning.json`, `gastteater-gastbemotande.json` är borttagna (de hade bara placeholder-innehåll med `approved: false` som mallar för formatet). Ersätts av de nio nya `gastteater-*.json` som matchar briefens T1–T9.
10. **Automatiserad spelning av fem frågor i följd är ostabil.** Spelartest-scriptet lyckas ta Q1-skärmbilden, "picked"- och "feedback"-skärmbilden för FV, och F4 Kartan efter att 4 prerekvisita frågor spelats i S5. Att spela igenom 5 eller 8 frågor i följd misslyckas intermittent — Playwright förlorar enstaka klick och state fastnar. Rundans och provets resultat-skärmar är därför inte skärmbildade i denna omgång, men komponenterna (`PracticeRoundResult.tsx`, `PracticeRunner.tsx`'s done-gren) är oförändrade från ORDER 409 och visas i befintliga skärmbilder från den ordern.

## Typecheck och tester

- `npm run typecheck`: grön.
- `npm run build`: grön (10 MB bundle, oförändrat).
- `npx vitest run src/strategic/content/practice/__tests__/`: 5 filer, 33 tester — alla gröna. `validateTasks(allTasks())` verifierar alla 93 frågorna (inga varumärken, inga F10 med `correctOptionId`).

## Commit-verifiering

```
$ git log --oneline -5
13c33b79 feat: ORDER 414 Del 3 — PracticeRunner skärmskikt + spelartest-skärmbilder
25ec1fac feat: ORDER 414 Del 2 — FV Flerval, F4 Kartan, F9 Rusningen med klocka
b6c078da feat: ORDER 414 Del 1 — 93 godkända frågor in i spelet
9bbde5a3 docs: ORDER 414 — in de godkända frågorna och orderns brief
d2f547ea feat: ORDER 413 tillägg — byn-level shots, morgon-överlapp, GoalRow-text
```

Grenen `order-409` pushad till `origin` efter varje del.

## DoD (ORDER 414)

- [x] **Del 1:** 93 godkända frågor i rätt JSON-filer (`approved: true`, `source`, `reviewNote` för ⚑-noteringar, `enPending: true`).
- [x] **Del 2:** FV Flerval, F4 Kartan och F9 Rusningen (F3-stil med synlig klocka) implementerade. PracticeRunner routar F4 och FV.
- [x] **Del 3:** Övningsrummen visar frågor; validering grön; spelartest-skärmbilder i 1280×720 och 1200×650.
- [x] Rapport (den här filen) och registerrad.
- [ ] Rundans och provets resultat-skärmbilder (flaggat; se flagga 10).
- [ ] `timeMs` i `balance.ts` för F9 Rusningen (flaggat; se flagga 3).
- [ ] Engelsk text (flaggat; se flagga 4).
- [ ] Riktig karta för F4 (flaggat; se flagga 7).
