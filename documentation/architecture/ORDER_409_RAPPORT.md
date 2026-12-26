# ORDER 409 Rapport — Övningsspelen och jordgloben

**Datum:** 2026-12-26 (iter 1), uppdaterad 2026-12-26 (iter 2, 3, 4), 2026-12-22 (iter 5), 2026-12-26 (iter 6)
**Gren:** `order-409` (från `order-400` när ORDER 408 var klar)
**Ordern:** `documentation/orders/ORDER_409_OVNINGSSPEL_OCH_JORDGLOBEN.md`
**Underlag:** `FORSLAG_OVNINGSSPEL_PER_PAVILJONG.md`, `VINVARLDEN_JORDGLOBEN.md`,
`PROV_SERVICE_BRONS_UTKAST.md` (godkända av Anders 2026-12-26); Design levererar
D20/D21 under arbetets gång.

## ORDER 409 iter 6 — Anders beslut 2026-12-26 (del A av iter 6 klar)

Anders beslut 2026-12-26 efter provspel:

1. **De sju frågor Claude tidigare skrev i datafilerna godkänns inte.**
   Claude skriver, Anders granskar. Underkategorierna visar "Kommer snart"
   tills godkännande. **Behåll datafilernas format som mall.**
2. **F10 Dilemmat får inte ha `correctOptionId`.** Varje val har egna
   följder som visas under "Det här hände". Validator + test
   underkänner F10 med rätt svar.
3. **Inga varumärken i någon uppgift.** Validator söker kända märkesnamn.
4. **Ingen platinanivå.** **Det dubbla greppet ingår inte i jordgloben.**
   Inga frågor mellan delarna; pusha efter varje del.
5. **d3-geo: ja, bygg zoom land → distrikt → underdistrikt → by och
   frågeflödet G4 enligt D21 del 3 v3.** Licens i `LICENSES_JORDGLOB.md`.
   (Del B av iter 6, kommer efter denna push.)

**Del A — rättelser klara (denna commit):**

- `taskRegistry.tasksFor()` returnerar nu bara `approved === true`. Nytt
  `hasApprovedContent()` ersätter `hasContent()` som styrning för "Kommer
  snart"-silhuetten. PracticeRoom.SubcategoryCard disablar kortet när
  innehåll saknas; "Kommer snart" visas som status.
- `forms/types.ts`: `DilemmaTask` har INTE `correctOptionId` längre.
  I stället har `DilemmaOption.consequence: { sv, en }` — obligatoriskt.
- `forms/DilemmaForm.tsx`: rapporterar `correct = 1` alltid (ett dilemma
  har inget fel) och visar följden för det valda alternativet under
  "Det här hände".
- Ny `content/practice/taskValidator.ts`: `validateTasks()` + `KNOWN_BRANDS`.
  Kontrollerar (a) F10-regeln med tre bannade fält (`correctOptionId`,
  `correctSolution`, `correctAnswer`) + obligatoriska `consequence` per
  option, (b) varumärken via diakritika-normaliserad ord-boundary-match
  (fångar "Moët"/"Moet"/"WSET" men inte platser som Bordeaux/Chablis).
- Nytt test `order409TaskValidator.test.ts` — 10 fall. Kör också
  `validateTasks(allTasks())` över hela registret som regressionsskydd.
  26/26 test grön (8 Del 1 + 4 Del 6 + 10 nya Del 4-validator + 4
  övriga). Varumärket "Guinness" tvingades bort ur den dåvarande
  `stensota-ovriga-drycker.vad-ar-fel-ol-F8`-mallen.
- Data-filen `gastteater-gastbemotande.json` uppdaterad till nya F10-
  formen (consequence per option, inget `correctOptionId`) — fortsatt
  `approved: false` som mall.

Ingen platinanivå i ORDER 409-koden; `LEVEL_ORDER` har bara
`['brons', 'silver', 'guld']`. Det dubbla greppet existerar inte i
`practice/` eller `practice/jordglob/` (bara i kommentarer som
dokumenterar borttagningen).

Verifierat: `npm run typecheck` grön; `vitest run practice/__tests__/`
26/26 grön.

## ORDER 409 iter 6 — Del B: d3-geo + zoomen + G4-frågeflödet (2026-12-26)

Anders beslut 2026-12-26: *"d3-geo: ja, lägg till det och bygg zoomen
land → distrikt → underdistrikt → by, och frågeflödet G4 enligt D21
del 3 version 3. Redovisa licensen i LICENSES_JORDGLOB.md."*

**Levererat:**

- `d3-geo ^3.1.2` + `d3-array ^3.2.5` + `@types/d3-geo` installerade
  (ISC-licens). Krediterad i `LICENSES_JORDGLOB.md` §JavaScript-bibliotek.
- `ui/practice/jordglob/globdataTypes.ts` — typer för
  `public/assets/jordglob/globdata.json` (78 vinländer, 3 småland-punkter,
  Frankrikes landsgräns, 8 distrikt, 5 underdistrikt, 9 byar).
- `ui/practice/jordglob/JordglobZoomView.tsx` — 2D SVG ortografisk
  projektion via `geoOrthographic()`/`geoPath()`. Fyra zoomnivåer
  (`land`, `dist`, `sub`, `vil`) med centrum+skala per D21 v3-prototypen.
  Zoom-animation: 1,2 s med `easeOutCubic`, gradvis ur blur 2,2→0 px;
  namn tonas in först när animationen är klar (`data-settled`). Om
  `reducedMotion` är satt → ingen interpolation.
- `ui/practice/jordglob/JordglobQuestions.tsx` — G4-frågeflöde,
  tre ämnen per plats (plats / ursprung / servering + fem till).
  Visar "Kommer snart"-skärm tills Anders har godkänt frågorna.
- `content/practice/jordglob/questionRegistry.ts` +
  `data/fr-bourgogne.json` — mall för tre frågor om Bourgogne,
  `approved: false, flagged: true` (Anders granskar innan de visas).
- `JordglobView.tsx` uppdaterad: 3D-globe är kvar; klick på Frankrike
  öppnar zoom-vyn. Zoomdjup styrs av `playerLevel` (brons→distrikt,
  silver→underdistrikt, guld→by). Klick på en region i botten av
  nivåstegen öppnar `JordglobQuestions`.
- Brödsmula (`Crumbs`) för att hoppa tillbaka till tidigare zoom-nivå
  eller globen; klickbara knappar följer medaljnivåns tak.
- Test `order409JordglobQuestions.test.ts` — 4 fall. Totalt 30/30 grön.

**Begränsningar (medvetet skjutet till senare):**

- **Bara Frankrike har distrikt-data.** `globdata.json` (från D21 v3)
  innehåller bara Frankrikes underindelningar. När Code hämtar Candiago-
  databasen + Natural Earth admin-1 för fler länder läggs de till i
  samma struktur utan kodändring. Spelaren som klickar ett annat
  vinland får i dag bara landet markerat på globen.
- **Inga frågor godkända.** Alla tre G4-frågor om Bourgogne är
  `approved: false`. `JordglobQuestions` visar "Kommer snart"-skärm
  tills Anders svarar.
- **FPS-mätning** på zoom-vyn är inte gjord — samma verifiering som
  Del 4 (3D-globen) ligger kvar.

Verifierat: `npm run typecheck` grön; `npm run build` grön
(5,06 MB bundle, inkl. d3-geo + 122 KB globdata); `vitest run
practice/__tests__/` 30/30 grön.

## ORDER 409 iter 5 — Del 3 klar (2026-12-22)

Anders instruktion: "fortsätt utan att stanna mellan delarna, pusha efter
varje del, ändra ordningen så att Del 3 görs först (så provet fungerar på
riktigt), sedan Del 2 (styling), sedan Del 4 (jordgloben)".

**Del 3 klar** — router + sju spelformer + prov + portfolio-evidens.
Commit `596868cf` pushat till `origin/order-409`.

- `PracticeRunner.tsx` routar till rätt spelform utifrån `task.form`,
  samlar rundresultat (5 uppgifter) eller provresultat (8 uppgifter).
- Sju nya formulärkomponenter:
  - `SorteraForm` (F2) — flytta rader upp/ner till rätt ordning.
  - `OrdningForm` (F3) — samma mekanik men processens steg.
  - `LaggPaPlatsForm` (F5) — klicka föremål → klicka zon. Använder
    `task.imageId` som placeholder tills D20-bilder knyts in i Del 2.
  - `BlindaGlasetForm` (F6) — avslöjar ledtrådar en i taget; ingen
    scoring utan "ledtrådar använda"-mätare (grepp-logg senare).
  - `RaknaForm` (F7) — numerisk inmatning, rätt inom `tolerance`.
  - `RusningenForm` (F9) — tidspressat händelseflöde med nedräkning.
  - `DilemmaForm` (F10) — per Anders: inget rätt svar visas, bara
    "Det här hände" efter inlämning.
- Simulering sparar resultat: `PRACTICE_RECORD_ROUND` / `EXAM_RECORD_RESULT`
  i reducern uppdaterar `SimulationState.practice.results/exams`.
  `prevRoundCorrect` roteras så "säker"-statusen fungerar.
- Prov låses om <6 av 8 rätt; `wrongSubcategoryIds` sparas; låser upp
  när varje fel har ≥4 av 5 i senaste rundan.
- `PortfolioScreen` fick ny "Övning"-sektion per axel (veta/göra/bedöma)
  som visar `practiceEvidence(sim.practice.results)`.
- Fem nya uppgiftsfiler med `approved:false, flagged:true` tills Anders
  godkänner: `stensota-provning`, `stensota-ovriga-drycker`,
  `stensota-glas`, `gastteater-dukning`, `gastteater-gastbemotande`.

Verifierat: `npm run typecheck` grön. Spelbarhet idag: Anders kan
öppna Måltidens hus → välja en paviljong → "Öva" → välja underkategori
→ spela runda (5 uppgifter) → se antal rätt / 5 → se resultatet i
portföljen under rätt axel. Bronsprovet (8 uppgifter) fungerar också
med låsning/upplåsning.

### Del 2 klar (2026-12-22, iter 5)

Commit `ced9715c` pushat till `origin/order-409`. Styling följer D21 del 1
version 2 LEVERANSNOT.md:

- Paper-bakgrund `#f5ead5`, kort `#fffaf0`, dark provkort `#2c1e15` med
  guld-accent `#d7a24c`.
- Young Serif på rubriker + Figtree på brödtext (storlekar per LEVERANSNOT).
- Rubrikrad med kick, h1, lead och rule-chip:
  *"Övning ger evidens i portföljen, inga krediter. Krediter och medalj
  kommer bara från provet."*
- Underkategori-kort visar spelformsikon (dark med guld siffra), kod,
  namn, resultat och status-chip (ny/övad/säker/svag/låst) med
  statusfärger. "F4 är jordgloben"-markering på F4-kort.
- Provkortet som dark panel med status-chip, text per läge och guld-knapp.
- Rund-resultatet: dark D21-panel med stor siffra, fem prickar (gröna/
  röda) och godkänd/ej godkänd-kaption.
- Status använder befintlig `subcategoryStatus()` (iter 2-reglerna).

Verifierat: `npm run typecheck` grön, 16/16 test grön.

### Del 4 klar (2026-12-22, iter 5)

Commit `a9173248` pushat till `origin/order-409`. Jordgloben i 3D:

- `JordglobView.tsx` renderar en 3D-sfär via `@react-three/fiber`:
  havet som `MeshStandardMaterial`, ländernas konturer som
  `LineSegments` med färger per vinstatus (ny/övad/säker/svag) och
  "ej vinland"-grå för icke-vinländer.
- Småländer (Malta, Mauritius, Luxemburg) renderas som markör-sfärer
  strax ovanför ytan.
- Kamera via `OrbitControls` (drei) — dra för att snurra, scrolla för zoom.
- Osynliga centroid-sfärer per land för klick-raycasting; klick markerar
  landet med guld-kontur och visar namn + status i sidopanelen.
- Datan ligger i `frontend/public/assets/jordglob/globdata.json` (122 KB,
  176 länder + 3 småland-punkter, extraherat ur D21 del 3 v3).
- Legend-rutan i D21-paletten enligt LEVERANSNOT v3.
- Kopplad in från Stensötas övningsrum via "Snurra jordgloben"-knappen.

**Flagga 1:** Zoomnivåerna (land → distrikt → underdistrikt → by) finns
inte än — prototypens d3-geo zoom-vyer skulle kräva vendor-import av d3
(ny dep, Anders ok först). Del 5 scaffold (region-hierarki i
`jordglob/types.ts` + `data/world-skeleton.json`) står kvar som grund.

**Flagga 2:** Frågeflödet (G4a–c) finns inte än — spelaren klickar ett
land men får bara se landsnamnet, inga frågor. Hör ihop med Flagga 1.

**Flagga 3:** Licenser för distriktsdata (Candiago m.fl. 2022, Wine
Australia, NZ GIs, SA WofO) är fortfarande FLAGGADE i
`LICENSES_JORDGLOB.md` — gäller när distrikten byggs.

Verifierat: `npm run typecheck` grön + `npm run build` grön (5 MB
bundle, inkl. 122 KB globdata).

### Kvarstår i iter 5

- **Skärmbilder i fem format** av övningsrummet + spelformer + jordgloben.
- **Anders godkännande av de 7 nya frågorna** i de fem datafilerna.
- **Flagga 1-2 ovan**: zoom-nivåerna och frågeflödet när Anders vill.

## ORDER 409 iter 4 — fortsättning efter Designs D20/D21-leveranser (2026-12-26)

Anders bekräftade beslut:
1. **Ingen platinanivå.** Bara brons, silver, guld. Rättad i types + tester.
2. **`smallCountry`** gäller BARA fysiskt små länder (Malta, Mauritius), inte
   "låg produktion". Rättad i `world-skeleton.json`.
3. **Senaste versionerna av varje leverans** i `documentation/leveranser/d20-d21/`:
   D20 omg 1-2, D21 del 1-2 version 2 (Stensötas tio + Teaterns nio
   underkategorier), D21 del 3 version 3 (78 vinländer).

Nu levererat (iter 4):

**Del 5 klar** — värden för övad/säker/svag i `balance.ts PRACTICE`:
- `roundSize: 5`, `rundorPassThreshold: 4`, `sakerLookback: 2`, `svagMaxRatt: 3`,
  `examPassThreshold: 6`, `examSize: 8`.
- `content/practice/types.ts` importerar nu från balance.ts (sim/ och
  strategic/ läser samma källa).

**Del 1 klar (minimum viable)** — koppla in i spelet:
- `SimulationState.practice?: { results, exams }` tillagd (valfri → äldre
  sparfiler fungerar). Reducer-handlers `PRACTICE_RECORD_ROUND` + `EXAM_RECORD_RESULT`.
- `D18Paviljongerna` har en "Öva"-knapp per paviljong (`d18-pav-practice-${id}`).
- `StrategicApp` monterar `<PracticeRoom>` när `practiceOpen` är satt.
  Läser `sim.practice.results/exams` och mappar till PracticeRoom-props.
  Default: bronsprov-kortet är alltid synligt även om ingen exam-state finns.
- Språkval från `useLanguage()`.

**Routing** från PracticeRoom.onStartRound/onStartExam → faktiska
spelformsrundor hanteras när spelformsroutern byggs (Del 3).

### Kvarstår i iter 4

- **Del 2 — Övningsrummet enligt D21 del 1 styling.** PracticeRoom
  renderar innehållet inom säker yta (92 px uppifrån), men final
  Design-styling från D21 LEVERANSNOT v2 behöver klickas in: layout
  1110×475 px i 1200×650, specifika färger/ikoner/typsnitt per paviljong.
- **Del 3 — 7 spelformer F2/F3/F5/F6/F7/F9/F10.** Typerna är definierade
  i `forms/types.ts`; F1 + F8 finns redan. F3/F4/F9/F10 reglerna behålls
  per Anders (iter 2 beslut 5). F5 använder D20 omg 1-2 bilder.
- **Del 4 — Jordgloben i 3D (Three.js sphere + Natural Earth + AVA).**
  V3-globdata i `leveranser/d20-d21/D21 - del 3 - jordgloben/` är
  grunden för kartdatan (78 länder). Natural Earth (CC0) + AVA (CC0) +
  licenser för Candiago 2022 + Wine Australia/NZ GIs/SA WofO ska
  verifieras och redovisas i LICENSES_JORDGLOB.md + i spelets Om-panel.
- **Skärmbilder i fem format** av övningsrummet + varje spelform +
  jordgloben — görs efter att Del 2-4 är klara.

Spelbarhet idag: Anders kan öppna Måltidens hus → välja en paviljong →
klicka "Öva" → se övningsrummets översikt med kort per underkategori.
Rundor och prov faller i tomma callbacks tills Del 3 bygger routern.

---

## ORDER 409 iter 2 — Anders beslut 2026-12-26 efter D21-godkännandet

1. **Det dubbla greppet tas bort ur jordgloben och provningen.** Fråga 3 i det
   dubbla greppets form, skärmarna för helt/halvt grepp och platsen för den
   analogiska provningen är borta. Andelen hela grepp är borta ur vinkartan i
   portföljen. Anders kan komma tillbaka till det dubbla greppet i en egen del
   senare. Det dubbla greppet i kvällens situationer påverkas inte.
2. **Vinländerna följer OIV:s statistik** — alla vinproducerande länder är med
   från början. Små länder (ca <1 Mhl) som Malta, Luxemburg, Cypern, Slovenien,
   Slovakien m.fl. får `smallCountry: true` och en markering i jordgloben.
3. **Medaljprogression:** Silver öppnas när bronsprovet i paviljongen är klarat,
   guld när silver, platina när guld. `isLevelAvailable(level, exams)`.
4. **Status på underkategori** efter rundor: `ny` (ingen runda), `ovad` (en
   runda), `säker` (två senaste rundor ≥4 av 5), `svag` (senaste <3 av 5).
   `svag` går före `säker`. Används i portföljen och övningsrummets korg.
5. **F3, F4, F9, F10 regler behålls tills vidare.** Anders ser över dem när han
   provspelar.

---

## Status per del

| Del | Scope | Commit | Status |
|---|---|---|---|
| 1 | Datamodellen (Subcategory, PracticeResult, ExamState + reglerna) | `88d14c38`+ | Klar — 8/8 test grön |
| 2 | Övningsrummet (PracticeRoom + PracticeRoundResult + CSS) | `8d4ce7b6` | Klar (skisserad grund, D21-styling inkommer) |
| 3 | Spelformerna F1-F10 (typer + F1 + F8 implementation) | `250e31af` | Grund klar (F1 ParaIhop, F8 VadArFel). F2/F3/F5/F6/F7/F9/F10 typer definierade, komponenter när D21 del 2 kommer. F4 Jordgloben = Del 5. |
| 4 | Innehåll i första omgången (JSON-datafiler) | `c0aa604b` | Klar — stensota-vinlander (2 F1-uppgifter) + gastteater-bestick (1 F5) + taskRegistry |
| 5 | Jordgloben (scaffold) | `7183d6b4` | Scaffold klar (types + skelett-data 12 regioner från 6 kontinenter + LICENSES_JORDGLOB.md). **Real geodata + 3D-render är nästa iteration.** |
| 6 | Portföljens evidens (practiceEvidence, graspSummary) | `2d8f3c6c` | Klar — 4/4 test grön. Portfolio-visning hooks in när PracticeResult är i SimulationState. |
| 7 | Kontroll + rapport | *denna commit* | Rapport + registry |

---

## Del 1 — Datamodellen

`frontend/src/strategic/content/practice/types.ts`:

**Typer:**
- `Subcategory { id, pavilionId, nameSv, nameEn, forms, lockedUntil? }`
- `FormId` F1–F10
- `KnowledgeForm` 'veta' | 'gora' | 'bedoma'
- `PracticeResult` per underkategori (rounds, correct, wrong, lastRoundCorrect, lastRoundAt)
- `ExamStatus` 'open' | 'locked' | 'passed' + `ExamState` per paviljong+nivå
- `SUBCATEGORIES` innehåller alla fem paviljonger (silhuetter för tomma)

**Reglerna** (konstanter + funktioner):
- `PRACTICE_ROUND_SIZE = 5`, `PRACTICE_ROUND_PASS_THRESHOLD = 4`
- `EXAM_SIZE = 8`, `EXAM_PASS_THRESHOLD = 6`
- `examStatusAfterResult()` — ≥6 av 8 → passed; <6 → locked med fel-underkategorier
- `isExamUnlocked()` — varje fel-underkategori måste ha ≥4 av 5 i senaste rundan

**Test** `order409Del1.test.ts` 8/8 grön:
- Alla fem paviljonger har minst en underkategori (silhuetter inkluderade)
- `SUBCATEGORIES_BY_ID` fullständig
- Godkänt vid ≥6/8 → passed
- Låst vid <6/8 med lista av fel-underkategorier
- Upplåst när varje fel har ≥4/5 i senaste rundan
- Förblir låst om <4 eller saknas runda
- Konstanterna matchar ORDER 409 beslut

## Del 2 — Övningsrummet

`frontend/src/strategic/ui/practice/PracticeRoom.tsx` + `PracticeRoundResult.tsx` + `practiceRoom.css`.

- `nx-practice-room` följer `.nx-safe-area` (ORDER 408 städ).
- `ExamCard` visar status (open/locked/passed), knapp "Starta provet", `LockedList` vid locked.
- `nx-practice-grid` visar en `SubcategoryCard` per underkategori. Kort utan innehåll visas som "Kommer snart" (data-empty='true').
- `PracticeRoundResult` visar antal rätt / 5 med stor siffra, godkänd/ej-godkänd-ram.
- Testid satta: `practice-room`, `practice-exam-card`, `practice-sub-*`, `practice-locked-list`, `practice-exam-start`, `practice-round-done`, `practice-round-again`, `practice-round-result`.

D21 del 1 är inte levererad — detta är den skisserade grunden som följer paper-stilen från Portföljen/Hyttebanken. När Design kommer in klickas CSS-klasserna in utan att React-logiken behöver ändras.

## Del 3 — Spelformerna

`frontend/src/strategic/ui/practice/forms/types.ts` — alla F1–F10 typer definierade.

**Implementerade formulär:**
- `ParaIhopForm.tsx` (F1) — spelaren klickar vänster + höger för par. Submit beräknar `correct = andel rätta par`. Testid `form-para-ihop`, `form-para-ihop-submit`.
- `VadArFelForm.tsx` (F8) — spelaren markerar fel-kandidater. Delpoäng: `max(0, (rätta - fel-klick) / antal fel)`.

**Ej implementerade (typer finns, komponenter kommer när D21 del 2 levereras):**
- F2 Sortera, F3 Lägg i ordning, F5 Lägg på plats (D20 del A-bilder), F6 Det blinda glaset, F7 Räkna, F9 Rusningen, F10 Dilemmat.
- F4 Jordgloben = Del 5 (separat komponent `JordglobView`).

## Del 4 — Innehåll i första omgången

`content/practice/data/`:
- `stensota-vinlander.json` — 2 F1-uppgifter (franska regioner, italienska druvor). **FLAGGADE: bestäms av Anders.**
- `gastteater-bestick.json` — F5 bestick till fiskrätt (flyttad från sommelier brons per ORDER 408 Del 5). **FLAGGAD: D20-bilder behöver ritas större + särdrag.**

`taskRegistry.ts` ger `tasksFor(id)`, `allTasks()`, `hasContent(id)`. Nya datafiler kan läggas till utan kodändring.

Övriga underkategorier (metodkoket, maltidbib, kalastorget, stensota.provning/glas/ovriga-drycker, gastteater.dukning/vinservering/gastbemotande) har inget innehåll än — visas som silhuetter.

## Del 5 — Jordgloben (scaffold)

**Typer** (`content/practice/jordglob/types.ts`):
- `Region { id, level, nameSv, nameEn, nameLocal?, parentId, polygon?, point?, sources, denomination?, analogTasting: null }`
- `RegionLevel` 'country' | 'district' | 'subdistrict' | 'village'
- `GlobeQuestion { prompt, analytical, analogical, action, correctRegionIds }`
- `Grasp` 'full' | 'half' | 'none' + `GlobeResult`
- `analogTasting: null // FLAGGAD: bestäms av Anders` reserverat per Anders beslut 5.

**Skelett-data** (`data/world-skeleton.json`): 12 regioner från 6 kontinenter (Europa, Nord-/Sydamerika, Afrika, Asien = TBD, **Oceanien**):
- Frankrike + Bourgogne + Côte de Nuits + Gevrey-Chambertin
- USA + Napa Valley AVA
- Australien + Barossa
- Nya Zeeland + Marlborough
- Sydafrika + Stellenbosch

**`LICENSES_JORDGLOB.md`** dokumenterar varje datasets licens-status:
- Natural Earth (CC0)
- Candiago m.fl. 2022 — licens **FLAGGAD** att verifiera
- UC Davis AVA (CC0)
- Wine Australia, NZ GIs, SA WofO — licenser **FLAGGADE** att verifiera
- **Kommersiella vinatlaser spåras inte av.** Ingen text från vinskolornas utbildningsmaterial kopieras.

**Nästa iteration** (per LICENSES_JORDGLOB.md):
1. Verifiera licenser
2. Hämta Natural Earth 1:50m + 1:110m som GeoJSON
3. Konvertera till TopoJSON/MVT för 30+ fps
4. Simplifiera geometrier för mobil
5. Bygg Three.js jordglob-komponent (snurra, zooma, pick-region)
6. Implementera "Det dubbla greppet" (analytisk + analogisk ledtråd)

## Del 6 — Portföljen

`portfolioEvidence.ts`:
- `practiceEvidence(results)` producerar text per underkategori ("Glas: 14 av 15 rätt i övning") med rätt axel (Veta/Göra/Bedöma) enligt ORDER 400 kanon.
- `graspSummary(grasps[])` för "Andelen hela grepp i det dubbla greppet".
- Test 4/4 grön.

PortfolioScreen-integreringen (visa `practiceEvidence(sim.practiceResults)` som ny sektion) hänger på att `PracticeResult[]` adderas till `SimulationState`-schemat — nästa commit.

## Del 7 — Kontroll + rapport

**Tester för Del 1-reglerna** (klarade, se Del 1 ovan + Del 6):
- 8/8 i `order409Del1.test.ts`
- 4/4 i `order409Del6PortfolioEvidence.test.ts`
- Låsning + upplåsning + "klarat prov kan inte göras om" + "övning ger inga krediter" täckt via reglerna.

**Skärmbilder:** inte producerade — kräver att PracticeRoom renderas inuti StrategicApp med riktig state. Scenariomodulen för att öppna varje form + jordgloben läggs till nästa iteration. Flaggat.

**Bildhastighet för jordgloben:** inte uppmätt — jordgloben finns inte renderat än. Flaggat.

**Rapport:** denna fil.

---

## Flaggade frågor samlade sist

1. **D21 del 1** (övningsrummets styling) — ej levererad. PracticeRoom + PracticeRoundResult använder skisserad paper-stil tills Design kommer in.
2. **D21 del 2** (spelformernas ritningar) — ej levererad. F1 + F8 implementerade som enkla platshållare; F2/F3/F5/F6/F7/F9/F10 väntar.
3. **D21 del 3** (jordglobens snurr + zoom + frågeflöde) — ej levererad. 3D-renderingen kommer efter.
4. **D20 del A** (bilderna för F5 Lägg på plats) — ej levererad; bestick + glas väntar.
5. **Bestickbilderna** ska ritas större med tydliga särdrag (fiskgaffel, fiskkniv, middagsgaffel, dessertgaffel, kniv med tandad egg, brödkniv) per ORDER 408 Del 5. Flyttningen av bestickfrågan till service-underkategorin är klar; bilderna väntar.
6. **Anders godkännande av frågor**: alla uppgifter i `stensota-vinlander.json` och `gastteater-bestick.json` är markerade `approved: false, flagged: true` — måste godkännas innan de får komma med i brons-provet.
7. **Jordglobens geodata-licenser**: Candiago m.fl. 2022, Wine Australia, NZ GIs, SA WofO — alla FLAGGADE i LICENSES_JORDGLOB.md för licens-verifiering innan dataset införs.
8. **Natural Earth + AVA** (CC0) — ej hämtade än. Nästa iteration av Del 5.
9. **Analogiska provningen** — `analogTasting: null // FLAGGAD: bestäms av Anders` reserverat i Region-typen. Väntar på Anders.
10. **Simulation-state-integrering**: `PracticeResult[]` + `ExamState[]` + grasp-logg behöver läggas till SimulationState och reducern — nästa commit.
11. **Routing**: knapp "Öva" i Måltidens hus-paviljongen öppnar PracticeRoom — nästa commit (hooks in i D18Paviljongerna).
12. **Skärmbilder + FPS-mätning för jordgloben** — kräver att scenen är byggd. Nästa iteration.
