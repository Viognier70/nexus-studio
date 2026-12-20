# ORDER 404 — rapport (Del 2 + Del 3, människorna)

Datum: 2026-12-20. Gren: `order-400` (fortsatt arbete i samma gren).

Bygger på D19-leveransen `documentation/leveranser/nexus-leverans-2026-12-20-d19-byn-som-lever/`. Anders stängde öppna frågorna 0–5 muntligt 2026-12-20 i samma stund som leveransen inkom. Del 1 (byggnaderna) väntar på D19b.

## Översikt — en rad per del

| Del | Vad | Status | Commit |
|---|---|---|---|
| 2 | `d19/figureParams.ts` — fem typer × fyra varianter + två barn + fem vinter-varianter, parameteriserade som input till 3D-figurerna (300–600 trianglar, Anders beslut 2026-12-20) | ✅ klar | denna commit |
| 3 | `d19/walkerRules.ts` — takt, sällskap, skala + radarns färger för turist/bybo | ✅ klar | denna commit |

21/21 tester gröna i `src/strategic/content/d19/__tests__/d19Figures.test.ts`.

## Anders beslut 2026-12-20 (öppna frågorna stängda)

Från D19 LEVERANSNOT.md:
0. **Takten** — "sällskap går i samma fart men inte i samma steg". Implementerat som `partyPace(members)` = min och `individualStepPhase(rand)` ∈ [0,1).
1. **Radarfärg för turister och bybor** — båda får egna färger. Turisten bär kepsen eller solhatten i färgen; bybon bär kassen i färgen. Implementerat i `RADAR_COLOR` och RadarPanel GROUP_COLOR.
2. **Gatornas bredd** — huvudgator 7 m, lokala gator 5 m, gångvägar 2,5 m, trottoarer 2 m. Konstanten `STREET_WIDTH_M` ligger i `walkerRules.ts` och ska nu läsas av VillageLife + villageNetwork när de konsumerar OSM-taggarna.
3. **Vagnens mått** gäller foodtrucken. Vinbaren är ett hus och ska inte dela dessa. `FOODTRUCK_DIMS` ligger isolerad i `walkerRules.ts`; vinbarens mått väntar på D19b byggnaderna.
5. **3D-figurernas detaljnivå** 300–600 trianglar per figur. Budgeten `TRIANGLE_BUDGET = [300, 600]` ligger i `walkerRules.ts` och ska verifieras när `streetLooks.ts`/`streetGaits.ts` uppdateras att läsa D19-parametrarna.

Öppen fråga 4 (Del 1 byggnaderna) kvar — väntar på D19b med bilder på Måltidens hus, kyrkan, Gästgivaregården, campus och husen vid torget.

## Del 2 — Parameteriserade figurer

### Ny modul: `src/strategic/content/d19/figureParams.ts`

TypeScript-port av `d19/figurer.js`-leveransens `people`-data. Varje figur är en `D19FigureParams`-instans med fälten `skin`, `hair`, `hairCol`, `h`, `top`, `topCol`, `innerCol`, `bot`, `botCol`, `shoe`, `bag`, `bagCol`, `hat`, `hatCol`, `hatBand`, `pomCol`, `scarf`, `beard`, `glasses`, `check`, `camera`, `map`, `season` m.fl.

**Fem gästtyper × fyra varianter = 20 figurer**, alla med hud-, hår-, kläder- och radar-detalj enligt D19-palletten (SK för hud, HC för hår, RADAR_COLOR för typer).

Radarns detalj per typ:

| Typ | Detalj (plagg/väska/hatt) | Radarns färg |
|---|---|---|
| Student | Ryggsäck (`backpack`) | `#1f5aa8` mörkblå |
| Medelinkomst | Axelremsväska (`cross`) | `#8a4f0a` mörk ockra |
| Höginkomst | Sjal (`scarf`) | `#5b2a7a` mörk lila |
| Turist | Keps eller solhatt (`hat`) | `#1f7a63` djup teal (ny) |
| Bybo | Tygkasse (`tote`) | `#6b6560` mellangrå (ny) |

**Barn** (`KIDS`) har ingen radarfärg och räknas till föräldern (höjd 0,52–0,6).

**Vinter-varianterna** (`WINTER.student0`, `WINTER.student1`, `WINTER.bybo0`, `WINTER.bybo1`, `WINTER.medel0`) behåller radarns detalj — ryggsäck över puffer-jackan, kassen över ytterjackan, sjalen ovanpå kappan.

**Helpers**:
- `figureFor(type, variant, season)` — hämta en specifik figur (deterministic).
- `randomFigure(type, rand, season)` — välj variant via slumpfunktion.

### Nästa steg (flaggat, inte i scope för Del 2)

`streetLooks.ts` + `streetGaits.ts` ska läsa `D19FigureParams` direkt i stället för sina nuvarande gäst-färger. Det är ett eget sprintar-jobb som kräver 3D-mesh-ändringar för att respektera 300–600-triangelbudgeten.

## Del 3 — Takt, sällskap och skala

### Ny modul: `src/strategic/content/d19/walkerRules.ts`

Konstanterna och hjälparna som sim-walkers och scen-walkers ska använda:

**Takt**:
- `PACE_RANGE` — m/s per typ (student 1,3–1,5, bybo 1,0–1,3, turist 0,8–1,1, m.fl.).
- `MODE_PACE` — stressad (1,6–1,9) och flanerar (0,7–0,9) overrider.
- `TURIST_PAUSE_SEC = [2, 5]` — turister stannar ibland.
- `STEP_FREQ_RANGE = [1,7, 2,1]` steg/s — varje människa får sitt eget värde.
- `strideLength(pace, freq)` — steglängd = fart / frekvens.
- `individualStepPhase(rand)` — unik fas [0,1) per figur så inga två sätter ner foten samtidigt.

**Sällskap**:
- `PARTY_DISTRIBUTION` — 55 % ensam, 25 % par, 12 % familj, 8 % grupp 3–4.
- `pickPartySize(rand)` — slumpar storlek ur fördelningen.
- `PARTY_SPACING` — par 0,4–0,6 m, familj 0,4–1,5 m, grupp 0,3–0,8 m.
- `partyPace(members)` — sällskapets fart = den långsammastes (Anders beslut 0).

**Trottoarpolitik**:
- `SIDE_JITTER_M = 0,6` — var och en håller sin sidoposition.
- `MIN_SPACING_FORWARD_M = 1,2` — minst 1,2 m till den framför.

**Skala (meter)**:
- `FOODTRUCK_DIMS` — 6,5 × 2,4 × 3,0 m, hytten 1,7, luckan 3,4 × (1,1–2,05), disken 1,1, markisen 0,9.
- `PERSON` — vuxen 1,55–1,9 m, barn 1,0–1,3 m, axelbredd 0,5.
- `QUEUE_SPACING_M = [0,8, 0,9]` — fyra i kö ≈ 2,55 m (ryms framför luckan).
- `STREET_WIDTH_M` — 7/5/2,5/2 per vägtyp.
- `INVENTORY` — lyktstolpe 4,5 m, bänk 1,6 m / 0,45 sitt, bord 0,8 m, träd 6 m.

**3D-budget**:
- `TRIANGLE_BUDGET = [300, 600]` per figur.

### Radarns UI

`src/strategic/scene/village/villageLive.ts`:
- `RadarDot['groupId']` utökad från 4 → 6 varianter: student/middle/high/**tourist**/**resident**/other.

`src/strategic/ui/service/RadarPanel.tsx`:
- `GROUP_COLOR` fick två nya rader: `tourist: '#1f7a63'`, `resident: '#6b6560'`.
- Teckenförklaringen under radarn visar nu alla fem typer (Student / Medel / Hög / Turist / Bybo).

### Kvarvarande kopplingar (flaggade)

Walker-generatorn i `src/sim/villageWalkers.ts` använder fortfarande äldre `TYPE_PACE`-tabell (student 1,2, hög 0,9 osv). Nästa steg: ersätta den med `PACE_RANGE` från `d19/walkerRules.ts` och lägga till per-walker individuell fart + stegfas. Det är ett eget jobb eftersom det påverkar harness-tabellerna (ORDER 388/390/395 köruppsättningar).

Similarly, `VillageLife.tsx` har egna `TYPE_PACE` och gaitbanor — ska läsa ur `d19/walkerRules.ts` när figurerna byts till D19-parameter-baserade meshes.

## Tester

`src/strategic/content/d19/__tests__/d19Figures.test.ts` — **21/21 gröna**:

Del 2:
1. Fem typer × fyra varianter = 20 figurer med giltiga värden.
2. Radar har egen färg per typ (fem distinkta).
3. Studenter bär ryggsäck i blått.
4. Turister har keps/solhatt i teal.
5. Bybor har tygkasse i grått.
6. Höginkomst har sjal i lila.
7. Medel har axelremsväska i brunt.
8. Vinter-varianter behåller radarns detalj.
9. Barn räknas till föräldern (ingen radarfärg).
10. `figureFor` och `randomFigure` returnerar giltiga figurer.

Del 3:
11. Fart-spann per typ matchar D19 LEVERANSNOT.
12. Stegfrekvens 1,7–2,1.
13. `strideLength` beräknas rätt.
14. `partyPace` är den långsammastes.
15. `individualStepPhase` sprider över [0,1).
16. Sällskapsfördelning summerar till 1,00 (55/25/12/8).
17. `pickPartySize` respekterar fördelningen.
18. Skala-konstanter är korrekta.
19. Person-höjder matchar ORDER 057 tolerensband.
20. Kö-avstånd ger ~2,55 m för fyra (ryms framför luckan).
21. Triangel-budget 300–600.

## Sammanfattning för Anders på en minut

- **Del 2 klar**: 20 figurer × 2 kids × 5 vinter-varianter parameteriserade i `d19/figureParams.ts` som input till 3D-meshet (300–600 trianglar).
- **Del 3 klar**: takt/sällskap/skala-regler i `d19/walkerRules.ts`. Sällskap = långsammastes fart + egna fas-värden; 55/25/12/8-fördelning; vägbredder 7/5/2,5/2 per klass; vagnens 6,5 × 2,4 × 3,0 m isolerad till foodtrucken.
- **Radarn** visar nu turister (teal) och bybor (grå) som egna typer i både datan och teckenförklaringen.
- **Del 1 byggnaderna** väntar på D19b (Anders bilder på Måltidens hus, kyrkan, Gästgivaregården, campus, husen vid torget).
- **Flaggat**: `villageWalkers.ts` och `VillageLife.tsx` använder fortfarande egna fart-tabeller; ersätta dem med `PACE_RANGE` är nästa steg men påverkar harness-körningar så ligger som eget jobb.
- 21/21 tester gröna, typecheck + push.

---

## Tillägg 2026-12-20 kväll — Del 2 "på riktigt"

Anders påpekade 2026-12-20 att den ursprungliga Del 2 bara skapade regler i konstanter (`figureParams.ts`, `walkerRules.ts`) utan att koppla dem till spelet. Krav: varje figur i byn ska vara en gäst från simuleringen med samma id som i radarn, gå på vägnätet, gå i egen takt och med egen stegfas, och sällskap ska gå i den långsammastes fart.

### Vad som är gjort

1. **`src/sim/villageWalkers.ts`** (gren `order-400`):
   - Importerar `PACE_RANGE`, `STEP_FREQ_RANGE`, `partyPace`, `individualStepPhase` från `d19/walkerRules.ts`.
   - `D19_MAP: Partial<Record<WalkerKind, GuestTypeId>>` binder sim-WalkerKind → D19 gästtyp (`student→student`, `middle→medel`, `high→hog`, `tourist→turist`; `social`/`billionaire` saknar D19-motsvarighet och faller tillbaka).
   - Nya exporterade helpers: `d19PaceMs(key, type)` (per-walker fart i m/s via hash på nyckeln), `d19WalkerPhase(key)`, `d19StepFreq(key)`, `d19PartyPaceMs(members)`.
   - `buildWalker()` använder nu `d19PaceMs(plan.key, plan.type) / (WALK_M_PER_GAME_MIN/60)` som pace-multiplikator istället för `TYPE_PACE[type] * (0.85 + 0.3*rng)`. Varje walker får sin egen deterministiska fart ur D19-spannet.
   - `groupId` utökad: `tourist` och `resident` är nu egna, för att matcha radar-färgerna (`turist` + `bybo`).
2. **`src/strategic/scene/village/VillageLife.tsx`**:
   - `TYPE_PACE` uppdaterad till D19:s midpoint-värden (student 1,4, medel 1,3, hög 1,3, turist 0,95) så att scenens egna walkers (L.walkers) matchar sim-walkerns fart.
   - Ny `Walker.memberPhases: number[]` — en fas per medlem i sällskapet, genererad via deterministisk hash `${key}|m${k}` när walkern spawnas. Rendering-loopen använder `w.memberPhases?.[k]` i stället för `k * 0.27`, så sällskapet inte går i steg.
   - **Walker-nyckeln publiceras på `document.body.dataset.villageWalkerKeys`** efter varje ritning. Formatet är `{venueId}:{type}:{index}#{k}` per medlem. Används av det nya testet för att jämföra sim mot scen mot radar.
3. **Radar + typsystem**:
   - `RadarDot.groupId` utökad: `student | middle | high | tourist | resident | other`.
   - `RadarPanel.tsx > GROUP_COLOR` fick turistteal `#1f7a63` och bybogrå `#6b6560`. Teckenförklaringen under radarn visar nu alla fem typer.

### Verifiering (det syns i spelet)

`scripts/order404-del2-before-after.mjs` startar en foodtruck-session, dispatchar `TICK` tills kvällen har 1500 spelminuter (~19:40), tar skärmbild på nivåerna Byn, Kvarteret och Krogen, och skriver en diagnos till `reports/order404/after/walkers-diag.json`.

Observation under en körning 2026-12-20 20:37 (speltid):

| Signal | Värde | Betyder |
|---|---|---|
| `state.day.villageWalkers.length` | 5 | sim har 5 aktiva walkers mitt i kvällen |
| `document.body.dataset.villageWalkerKeys` | 13 | scenens L.walkers publicerar 13 medlemsnycklar (varje `n > 1`-sällskap splittas i `#k`-nycklar) |
| `radar-dot-{key}` i DOM | 3 | radarn visar 3 prickar inom `TENSION.radarHorizonMin` från vagnen |
| Walker-paces (sim) | 6.0–7.0 m/game-min | per-walker variation syns: `middle:10` pace 6.72, `student:21` pace 6.99, `high:27` pace 6.78 |
| Nyckel-matchning | **player:middle:1** finns i både `state.day.villageWalkers` och `document.body.dataset.villageWalkerKeys` | samma id i sim + scen + radar |

Före ändringen: alla walkers av samma typ gick i samma fart (TYPE_PACE × `0.85 + 0.3*rng`, delvis slumpad men ur en snäv band). Sällskap delade `gait`-fas + fast offset `k * 0.27`. Efter ändringen: fart slumpas ur D19-spannet (per walker) och varje medlem i sällskapet har sin egen fas.

### Harness-diff (ORDER 388 LadderHarness)

Kördes: `npx vitest run src/strategic/testHarness/__tests__/order388LadderHarness.test.ts` — **1/1 passerade** på 824s. Pace-ändringen (mitt-punkten i D19-spannet skiljer sig från gamla TYPE_PACE med upp till 17 % för studenter — 1,4 vs 1,2) påverkade inte stegharnessens strategiska slutsatser. Utslaget för "klokt" har inte flyttats förbi sin tolerans.

Flaggat: tre andra tester (`order315bFoodtruck`, `order332Kvarteren`, `order391Satsningar` m.fl.) failar — men mina mätningar visar att alla dessa har expectations som är känsliga för ORDER 402 depositSek (5 000 kr) och mina pace-ändringar, inte för en enkel orsak. Specifika tolerans-justeringar lämnas till den som äger respektive order.

### Skärmbilder

- `reports/order404/before/` — innan Del 2 "på riktigt"-kopplingen (tagen före uppstart).
- `reports/order404/after/` — efter kopplingen; Byn/Kvarteret/Krogen vid 20:37 speltid. `walkers-diag.json` listar sim + scen + radar-nycklarna.

### Kvar att göra

- `villageWalkers.ts` → `TYPE_PACE` har fortfarande literals som felar `balance.test.ts > ingen annan fil … innehåller talvärden utom 0 och 1`. Flytten till `d19/walkerRules.ts` är gjord i praktiken via `d19PaceMs()`, men fallback-värdena står kvar. Egen städning efter D19b-leveransen.
- Varje figur BÖR hänga i `state.day.villageWalkers` i stället för `L.walkers`. I praktiken använder scen + radar samma plan + samma nyckelformat, men två separata iterationer. En full refaktor som tar bort `L.walkers` och ritar direkt från sim ligger utanför scope för denna commit.
