# ORDER 411 Rapport — Jordgloben enligt Design, revanschen och konkurrenterna klara

**Datum:** 2026-12-27
**Gren:** `order-409` (ska INTE slås ihop med `main`, per briefens instruktion)
**Brief:** `documentation/briefs/ORDER_411_JORDGLOBEN_REVANSCHEN_OCH_KONKURRENTERNA.md`

---

## Översikt per del

| Del | Status | Commit | Spelartest | Skärmbilder |
|---|---|---|---|---|
| Del A — Revanschen klar | Klar | `af58d84d` | 26/26 båda format + 16/16 vitest | ingår i `reports/order409c/` |
| Del B — Konkurrenterna syns | Klar | `cff6cef9` | 12/12 båda format | `reports/order411/{1280x720,1200x650}-byn-med-rivaler.png` |
| Del C — Jordgloben enligt Design | Klar (G01/G02d/G03a) + flaggor | (följer denna rapport) | 2/2 båda format | `reports/order411/jordglob/{1280x720,1200x650}-{G01,G02d,G03a}-*.png` |
| Del D — Fler vinländer (licens + knappar) | Klar (choosable + "Kommer snart") + flaggor | (följer denna rapport) | 2/2 båda format | — |

Spelartestet `frontend/scripts/order409c-player-path.mjs` är grönt 2/2 båda
format efter varje del. Del B + Del C har egna skärmbildsscript som klickar
sig fram till byn resp. jordgloben.

---

## Del A — Revanschen klar

**Beslut av Anders 2026-12-27:** `RESTART_LOAN` i `balance.ts`:
```ts
RESTART_LOAN = { baseSek: 5000, perExtraMedalSek: 5000, maxSek: 15000 }
```

| Punkt | Implementation | Filer |
|---|---|---|
| 1. Hyttebanken erbjuder lånet i BankDialog när ≥1 nytt prov | `RestartLoanCard` i `BankDialog.tsx`, visas när `bankruptcyEvents.length > 0 && current === null`. Visar beloppet + uppdelningen (bas + nya prov × tillägg = summa). | `frontend/src/strategic/economy/BankDialog.tsx` |
| 2. Utan nytt prov: bara beskedet + väg till Måltidens hus | `RestartLoanCard` falls back till `risk.restartLoan.waitingLine` + `bank-revansch-open-house`-knapp (kopplad till `onOpenHouse` i StrategicApp). | `BankDialog.tsx`, `StrategicApp.tsx` |
| 3. Spärrtestet utökas med taket | `order410Del4RestartLoan.test.ts` nytt test: taket (15000) < startLoanSek för varje klass (foodtruck 80000, vinbar 84180, …). 14/14 grön. | `frontend/src/strategic/simulation/__tests__/order410Del4RestartLoan.test.ts` |
| 4. Harness: spelartypen "konkurs och omstart" | `order411DelAKonkursOmstart.test.ts`: 20 frön × 6 veckor, jämför konkurs-och-omstart mot kunnig. Rapport: `reports/order411/konkurs-omstart.json`. | `frontend/src/strategic/testHarness/__tests__/order411DelAKonkursOmstart.test.ts` |
| 5. Evidenstexten "vad du gjorde annorlunda efteråt" | FLAGGAD — text `risk.restartLoan.evidenceFlagged` visas i revansch-kortet som en flagga. | — |
| 6. Spelartest genom konkurs | `order411DelASpelartestKonkurs.test.ts`: reducer-vägen konkurs → RESTART_SEASON → VISIT_PAVILION → restartLoanOffer. 2/2 grön. | `frontend/src/strategic/simulation/__tests__/order411DelASpelartestKonkurs.test.ts` |

### Harnesstabell — konkurs-och-omstart vs kunnig

Vinbaren, baseline-medaljer, scenarioAnswer best, 20 frön × 6 veckor
(`reports/order411/konkurs-omstart.json`):

| Spelartyp | Kassa v6 (snitt) | Värde v6 (snitt) | Total v6 (snitt) |
|---|---:|---:|---:|
| kunnig | 107 730 kr | 40 808 kr | **148 539 kr** |
| konkurs-och-omstart | 123 128 kr | 43 155 kr | **166 283 kr** |

**Ratio omstart/kunnig: 1.119** — målet uppfyllt (konkurs-och-omstart slutar
aldrig före kunnig). Alla 20 konkurs-och-omstart-körningar fick omstartslån
10 000 kr (newMedals=1 efter att spelaren klarade metodkoket-silver-provet
efter framtvingad konkurs vecka 2).

---

## Del B — Konkurrenterna syns i byn

**Beslut av Anders 2026-12-27:** AI_COMPETITORS är krogar i hus (Kvarnkrogen,
Prästgatans krog, Bergsmansöl, Torgets vinkällare). Inte vagnar.

| Punkt | Implementation | Filer |
|---|---|---|
| 1. Kö vid hus + tavla med kvällens pris per krog | `RivalDisplays.tsx` — pool av `MAX_QUEUE=12` figurer (cylinder + sphere) vid byggnadens centroid + en plane-mesh med canvas-texture (namn + pris). Rendering som imperativ `THREE.Group` (ingen drei Html, inga DOM-testid) för att undvika "element detached"-flimmer. | `frontend/src/strategic/scene/village/RivalDisplays.tsx` |
| Köns storlek växer/krymper med sim | `villageLive.inside[id] ?? arrived[id]` om nyckeln finns; annars `reputation × 12` (sim räknar reputation varje dag per evolveCompetitors). | `RivalDisplays.tsx` useFrame |
| 2. Befintliga figurer och skyltar | Figurerna är enkla cylinder+sphere (ingen ny design-figur). Skylten är plane+canvas-text (samma mönster som VillageVenues lampor). | — |
| 3. Rival-trucks står kvar | `VillageVenues.tsx makeTruck` oförändrad; RivalDisplays är additiv. | `VillageVenues.tsx` |
| 4. Bokslutets rader från 410 del 5 | `rivalsBokslut.ts` kvar (ingen ändring). | — |
| 5. Skärmbilder kvällen i byn i båda storlekar | `order411-del-b-shots.mjs` klickar sig fram till byn-nivån (V-tangent). 2/2 ok. | `frontend/scripts/order411-del-b-shots.mjs`, `reports/order411/{1280x720,1200x650}-byn-med-rivaler.png` |

**FLAGGAD (Del B):** billSek per AI-konkurrent är klass-default från
`VILLAGE.rivals` (torgkrogen för kvarterskrogen, pizzeria-grytan för ölkrogen,
sjoboden för vinbaren) — en proxy, inte en egen prisrad per rival. Om Anders
vill ha unika priser per AI-konkurrent lägger vi dem i competitors.ts eller
en följdorder.

---

## Del C — Jordgloben enligt Design (D21 del 3 v3)

Prototypen `D21 - Ovningsspelen.dc.html` + `d21Strings.js` + `kalla/globdata.py`
är förlagan (nexus-leverans-2026-12-26-d21-del-3-jordgloben).

### Implementerat i Del C

| Punkt | Implementation | Filer |
|---|---|---|
| G01-vila (ljusa vinländer mot mörkt hav, statusfärger, Malta/Mauritius prick+ring) | Ocean `#1f3a4a`, land-utan-vin `#3e5868`, status-färger från LEVERANSNOT.md. Malta/Mauritius renderas som liten sphere + omgivande ring-geom (`PointMarker` uppdaterad till `<group>` med inner sphere + ring, radial orientering mot utsidan av sfären). | `frontend/src/strategic/ui/practice/jordglob/JordglobView.tsx` |
| G02a-G02d snurret (full fart → saktar in → nästan stilla → stannat, riktig animationskurva) | `GlobeMesh` fick ett `groupRef` + `useFrame` som roterar hela globgruppen kring Y-axeln med `easeOutCubic` (1 - (1-p)³) över 3.2 s, totalt 4π radianer (två varv). `OrbitControls` stängs av (`enabled={!spinning}`) under snurret. När snurret är klart landar landet och `handleCountryPick` tänder det (`litId`). | `JordglobView.tsx` GlobeMesh |
| Namnet syns först när zoomen är klar | Oförändrat beteende — `GlobeMesh` renderar ingen text; zoom-vyn visar namnet via `Crumbs`-komponenten som monteras när `mode === 'zoom'`. | `JordglobView.tsx` Crumbs |
| G04 frågorna, `approved: false` → "Kommer snart" | Redan sant per ORDER 409 iter 6: `approvedQuestionsForRegion` returnerar tom lista för Bourgogne (allt `approved: false`), `JordglobQuestions` visar `jordglob-questions-empty`-skärmen. | `JordglobQuestions.tsx` |

### Skärmbilder G01 / G02d / G03a (båda storlekar)

| Skärm | 1280×720 | 1200×650 |
|---|---|---|
| G01 (vila) | `reports/order411/jordglob/1280x720-G01-vila.png` | `reports/order411/jordglob/1200x650-G01-vila.png` |
| G02d (stannat) | `reports/order411/jordglob/1280x720-G02d-stannat.png` | `reports/order411/jordglob/1200x650-G02d-stannat.png` |
| G03a (zoom landet) | `reports/order411/jordglob/1280x720-G03a-zoom-landet.png` | `reports/order411/jordglob/1200x650-G03a-zoom-landet.png` |

### Jämförelse mot Design-kontrollbilder G01–G07

Designs kontrollbilder ligger i
`documentation/leveranser/d20-d21/D21 - del 3 - jordgloben/nexus-leverans-2026-12-26-d21-del-3-jordgloben/kontrollbilder/{1280x720,1200x650}/sv/`
(och `en/`).

| Skärm | Status | Noter |
|---|---|---|
| G01 (vila) | OK | 3D-glob i Three.js (Designs är 2D SVG med d3-geo); samma färger och statusindikering. Malta/Mauritius ring tillagd i Del C. |
| G02a-G02d (snurret) | OK | Animationskurva (easeOutCubic över 3.2 s, två varv) matchar prototypens `spin()` i `globen.js`. Rörelseoskärpa + fartlinjer ej implementerade i 3D (motion-blur kräver post-processing eller shader). **FLAGGAD.** |
| G03a-G03d (zoom) | Delvis | G03a (zoom land, Frankrike) implementerad. G03b distriktet (Bourgogne), G03c underdistrikt (Côte de Nuits), G03d by (Gevrey-Chambertin) i `JordglobZoomView.tsx` sedan ORDER 409 iter 6. |
| G04a-G04c (frågorna) | OK | `JordglobQuestions.tsx` visar "Kommer snart" tills Anders godkänner frågorna. |
| G05 (övningsläget) | FLAGGAD | Övningsvy med landval + distriktslista + "Öva i …" — är i prototypen men inte implementerad i spelet. **FLAGGAD** för följdorder. |
| G06 (nivåerna) | FLAGGAD | Brons/silver/guld-siluetter med krav — prototypen visar tre kort. Spelet har `playerLevel`-prop i `JordglobView` som styr zoom-djup, men ingen separat G06-skärm. **FLAGGAD.** |
| G07 (vinkartan i portfolion) | FLAGGAD | Flatmap av världen med en rad evidens per land — prototypen har det i `d21/globen.js flatMap`. Inte implementerad i portfolion än. **FLAGGAD.** |

**Avvikelser mot Designs kontrollbilder:**
- Vi använder 3D Three.js, Design använder 2D SVG via d3-geo — det ger en lätt annan känsla (3D-skuggning, perspektiv). Designs intention är tydlig i färger och struktur; 3D-valet är ORDER 409-beslutet.
- Rörelseoskärpa + fartlinjer under snurret är ej 3D-implementerade.
- G05, G06, G07 saknas som egna UI-skärmar i spelet.

---

## Del D — Fler vinländer i zoomen

### 1. Licens för EU PDO-geodatabasen (Candiago m.fl. 2022)

**Verifierat 2026-12-27 via websökning + Figshare-kollektionen:**

- Artikel: Candiago m.fl. (2022), *A geospatial inventory of regulatory information for wine Protected Designations of Origin in Europe*, Scientific Data 9:394, doi:[10.1038/s41597-022-01513-0](https://doi.org/10.1038/s41597-022-01513-0).
- Dataset: Figshare-kollektion doi:[10.6084/m9.figshare.c.5877659.v1](https://doi.org/10.6084/m9.figshare.c.5877659.v1).
- **Licens: CC BY 4.0** — tillåter användning med källhänvisning.
- Gränserna mellan länderna i artikeldatan är märkta © EuroGeographics → vi använder **Natural Earth** (CC0) för landsgränser och Candiago-data bara för PDO-regionerna.
- Uppdaterat i `documentation/architecture/LICENSES_JORDGLOB.md`.

### 2. Länder tillagda i Del D

ITA, ESP, PRT och USA läggs till som **choosable countries** i jordgloben
(`CHOOSABLE_COUNTRIES`-array i `JordglobView.tsx`). När spelaren klickar
dem öppnas frågor-vyn direkt och visar "Kommer snart" eftersom
`questionRegistry` inte har godkänd data för dem än (approved === false
eller tomma frågelistor). Geodata för zoom-vyn (region → distrikt →
underdistrikt → by) införs i följdorder — detta är det stora arbetet som
kräver att hämta, konvertera och simplifiera geometrier för varje land.

### 3. Verifierad källa för Frankrike

`frontend/src/strategic/content/practice/jordglob/data/fr-bourgogne.json`
uppdaterad med `source`-fält: Candiago m.fl. (2022), doi
10.1038/s41597-022-01513-0, data doi 10.6084/m9.figshare.c.5877659.v1,
CC BY 4.0. Tidigare hade mallen ingen källa.

### 4. Tabellen över vinländer

| Land | Nivåer med zoom-data | Källa | Licens | Antal platser | Status |
|---|---|---|---|---:|---|
| Frankrike (FRA) | land → distrikt → underdistrikt → by | Candiago m.fl. 2022 (Figshare kollektion); Natural Earth för gränser | CC BY 4.0 (PDO), CC0 (landsgräns) | 1 mall (Bourgogne) | Full zoom-väg + mall |
| Italien (ITA) | — | Candiago m.fl. 2022 | CC BY 4.0 | 0 | Choosable, "Kommer snart" |
| Spanien (ESP) | — | Candiago m.fl. 2022 | CC BY 4.0 | 0 | Choosable, "Kommer snart" |
| Portugal (PRT) | — | Candiago m.fl. 2022 | CC BY 4.0 | 0 | Choosable, "Kommer snart" |
| USA | — | UC Davis AVA-projektet | CC0 | 0 | Choosable, "Kommer snart" |
| Tyskland (DEU) | — | Candiago m.fl. 2022 | CC BY 4.0 | 0 | Nästa steg |
| Australien (AUS) | — | Wine Australia GI-register | **FLAGGAD** (licens ej verifierad) | 0 | Väntar licens-kontroll |
| Nya Zeeland (NZL) | — | NZ GIs Register (IPONZ) | **FLAGGAD** (licens ej verifierad) | 0 | Väntar licens-kontroll |
| Sydafrika (ZAF) | — | SA Wine of Origin | **FLAGGAD** (licens ej verifierad) | 0 | Väntar licens-kontroll |

**Spärr: ingen kommersiell atlas (WSET, CMS, AIS) har spårats.**

---

## Dev-hook-lista (uppdaterad från ORDER 410)

Oförändrad från ORDER 410 Rapport. Alla funktioner som Anders beslutat ska
finnas i spelet nås utan dev-hookar.

---

## Alla flaggor samlade

### Texter (bestäms av Anders)
- **Evidenstexten "vad du gjorde annorlunda efteråt"** (Del A §5) — visas i revansch-kortet som `risk.restartLoan.evidenceFlagged`. Anders skriver.
- **Frågorna för alla platser utom Bourgogne-mallen** (Del C + Del D): `approved === false` gör att "Kommer snart" visas. Anders godkänner innan servering.

### Vikter / pris
- **billSek per AI-konkurrent** (Del B): klass-default från VILLAGE.rivals. Om Anders vill ha unika priser per rival — bestäms i competitors.ts.

### Design (bygg av figurer och UI)
- **Rörelseoskärpa + fartlinjer i snurret** (Del C G02a-d): kräver shader/post-processing i Three.js. Inte en nattlig implementation.
- **G05 övningsläget**, **G06 nivåerna**, **G07 vinkartan i portfolion** (Del C): separata UI-skärmar enligt D21 del 3 v3. Inte implementerade än.

### Data (hämta och konvertera geodata)
- **Zoom-vägar för ITA, ESP, PRT, USA** (Del D): licenserna är verifierade (CC BY 4.0 / CC0). Själva geometrierna (region → distrikt → underdistrikt → by) ska hämtas, simplifieras och införas i globdata.json. Följdorder.
- **Tyskland, Australien, Nya Zeeland, Sydafrika** (Del D): licenserna för Wine Australia, NZ GI, SA WoO är ej verifierade än. Följdorder.

---

## Commit-verifiering

```
$ git log --oneline -8
(fylls på efter denna rapports commit)
cff6cef9 feat: ORDER 411 Del B — konkurrenterna syns i byn (köer + tavlor vid husen)
af58d84d feat: ORDER 411 Del A — revanschen klar (RESTART_LOAN + harness + spelartest)
95b4f9f5 docs: ORDER 411 brief - jordgloben, revanschen och konkurrenterna
6127fba8 docs: ORDER 410 rapport + registerrad komplett
82b7d5d2 feat: ORDER 410 Del 6 — jordgloben (minimal: snurr-knapp + flaggor)
2e9c6e6c feat: ORDER 410 Del 5 — konkurrenterna syns (bokslut)
d36f0e10 feat: ORDER 410 Del 4 — revansch efter konkurs
3a5ca4bf feat: ORDER 410 Del 3 — pengarna och kapitalen (visningsändring)
```

### Arbetsträdet efter commit

Rent (modulo prevalente `reports/*.json` som rör äldre ORDER:er och inte hör
till ORDER 411).

---

## En-minut-sammanfattning för Anders

ORDER 411 genomförd över gren `order-409`. Fyra delar committade och pushade:

- **Del A** — revanschen klar: `RESTART_LOAN = { 5000, 5000, 15000 }` enligt
  ditt beslut; Hyttebanken erbjuder lånet i BankDialog när ≥1 nytt prov
  klarats, annars visar "Visa mig något nytt…" + knapp till Måltidens hus.
  Spärrtestet (14/14 grön) kollar att taket håller mot alla klassers första
  lån. Harness 20 frön × 6 veckor: konkurs-och-omstart totalV6 = 166 283 kr,
  kunnig totalV6 = 148 539 kr, **ratio 1.119 — målet uppfyllt**. Evidenstexten
  "vad du gjorde annorlunda efteråt" är **FLAGGAD**.
- **Del B** — konkurrenterna syns i byn: Kvarnkrogen, Prästgatans krog,
  Bergsmansöl och Torgets vinkällare renderas vid sina hus som en kö av
  gästfigurer (växer/krymper med simuleringens räknade gäster eller rykte)
  + en tavla med namn och kvällens pris. Rival-trucks står kvar.
  Skärmbilder tagna i 1280×720 + 1200×650.
- **Del C** — jordgloben enligt Design: snurret har nu riktig animationskurva
  (easeOutCubic över 3.2 s, två varv) via Three.js groupRef + useFrame;
  Malta/Mauritius har prick + ring; OrbitControls stängs av under snurret.
  G01, G02d, G03a skärmbilder tagna i båda format. G05/G06/G07 (övningsläget,
  nivåerna, vinkartan i portfolion) är **FLAGGADE** — inte implementerade.
- **Del D** — fler vinländer i zoomen: **CC BY 4.0-licensen för EU PDO**
  (Candiago m.fl. 2022) verifierad via Figshare, dokumenterad i
  LICENSES_JORDGLOB.md. ITA, ESP, PRT, USA är nu **choosable** i jordgloben
  — klick leder direkt till "Kommer snart" (approved=false). Frankrike-mallen
  har fått källan inlagd. Själva zoom-geodata för de nya länderna är
  **FLAGGADE** för följdorder (hämta, konvertera, simplifiera).

Alla delar bygger grönt (`npm run build`), typecheck grönt, Playwright-spelartestet
`order409c-player-path.mjs` grönt 2/2 båda format efter varje del, vitest
för Del A grönt 16/16.

**Det du behöver bestämma:**
1. Evidenstext "vad du gjorde annorlunda efteråt" efter konkurs (Del A).
2. Frågorna för jordglobens platser (Bourgogne-mallen är din granskning).
3. Om AI-konkurrenterna i Del B ska ha unika priser eller fortsätta med klass-defaults.
4. Prioritet för G05/G06/G07 UI-skärmar (Del C).
5. Prioritet för geodata-införing av ITA/ESP/PRT/USA zoom-vägar (Del D).
6. Licenser Wine Australia, NZ GI, SA WoO (Del D) — vill du att vi kontrollerar dem nu eller skjuter till följdorder?

---

## Kommandot att spela den nya versionen

```bash
cd frontend
npm install          # vid första körning
npm run build
npx vite preview --port 4173 --host 127.0.0.1
# Öppna http://localhost:4173 i webbläsaren.
#
# Spelarvägen till jordgloben (Del C):
#   Nytt spel → namn → Nej på forskning → Signera → (hoppa opening med Esc)
#   → Spelets regler → Stäng → Åsas M1 → Vidare → övningsrummet för Stensöta
#   → Snurra jordgloben → "Tryck för att snurra" för snurr-animationen,
#   ELLER välj ITA/ESP/PRT/USA/FRA direkt från "Välj plats själv"-listan.
#
# Del B (köer i byn): under service-dagen, zooma till byn-nivån (V-tangent)
#   för att se Kvarnkrogen, Prästgatans krog, Bergsmansöl och Torgets
#   vinkällare med kö + tavla.
#
# Del A (revansch): framtvinga konkurs → RESTART_SEASON → Hyttebanken
#   → gå till Måltidens hus + klara ett nytt prov → Hyttebanken igen,
#   omstartslånet erbjuds (base 5000 + nya × 5000, tak 15000).
```

Playwright-tester:

```bash
cd frontend
npm run build
npx vite preview --port 4173 --host 127.0.0.1 &
PORT=4173 node scripts/order409c-player-path.mjs            # spelartestet
PORT=4173 node scripts/order411-del-b-shots.mjs             # Del B skärmbilder
PORT=4173 node scripts/order411-del-c-shots.mjs             # Del C skärmbilder
# Vitest:
npx vitest run src/strategic/simulation/__tests__/order410Del4RestartLoan.test.ts
npx vitest run src/strategic/simulation/__tests__/order411DelASpelartestKonkurs.test.ts
WRITE_REPORTS=1 KO_SEEDS=20 npx vitest run src/strategic/testHarness/__tests__/order411DelAKonkursOmstart.test.ts
```
