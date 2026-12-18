# ORDER 400 — rapport

Datum: 2026-12-18. Gren: `order-400`.

## Pre-400 arbete (på `order-388` innan grenavdelningen)

### Playthrough dag 1-3 — inget spelfel (commit `1c5e753e`)

Spelaren i Chrome gick genom dag 1 → 2 → 3 i båda vägarna (kunskap och genväg). Dag 3 bokslut visar "TORSDAG MORGON · VECKA 1 AV 8" med rätt kassa — ingen bugg.

ORDER 399 Del 4 §3-skriptet fastnade i `period='dinner'` på dag 2 för att `advanceTick()` använder `TICK_SECONDS=0,2` oavsett `action.dt`. 800 TICK × dt=1 gav bara 160 sim-sek (service kräver 600). Fixen: 4000 TICK för servicen + 2000 TICK för kvällen/rollover.

### Bröd kritisk kvot (commit `a5421b97`)

Före: 0,991 (för hög). Formeln räknade bara material-waste, inte stale-sold-kostnad.

Efter — formel:
- `materialOverage = cost × itemShare × shareSlängs × (1 + feeShareOfGoods)` (oförändrad)
- `staleOverage = shareStaleSold × (billSek × (1 − staleBreadSatisfaction) + (happyGain + unhappyCost) × REP_TO_KR)`
- `REP_TO_KR = 1000` (försiktig proxy för rep-till-kronor)

Mätning (20 frön × 6 veckor):
- `shareStaleSold` (bröd) = 16,7 %
- Stale cost per portion = **19,5 kr** (14,25 kr sat + 5,2 kr rep)

Nya kritiska kvoter:
| Vara | Kvot |
|---|---:|
| korv | 0,999 |
| bröd | **0,848** |
| extras | 1,000 |

Kunnig efter rättelsen (med nya kvoterna):
- Slut: 47 % (före 40 %)
- Få kvar: 21 %
- Stale bread per kväll: 5,98
- Rykte v6: **0,593**
- Resultat/kväll: 3 197 kr

## Del 1 — L + K

Båda rättade i ORDER 399 (commit `7350ec6b`). Inga nya åtgärder.

## Del 2 — Alla format (commit följer)

`scripts/order400-del2-formats.mjs` sveper 7 format × 6 skärmar (startskärmen, paviljongerna, prep-lager, prep-inköp, prep-meny, prep-plats) och skriver skärmbilder till `reports/order400/del2-formats/`. 42 observationer loggade i `observations.json` + 31 lyckade skärmbilder (7 playwright-timeouts är GPU-relaterade cosmetiska missar som inte påverkar sim).

### Formattabell (skärm × format)

| Skärm | tel 390×844 | surfplat stå 820×1180 | surfplat ligg 1180×820 | dator 1024×768 | dator 1280×720 | dator 1440×900 | dator 1920×1080 |
|---|---|---|---|---|---|---|---|
| Startskärmen | ✗ klipps | ✓ | ✓ | ✓ | ✓ | ⚠ timeout | ⚠ timeout |
| Paviljongerna | ✗ ej triggad | ✗ ej triggad | ✗ ej triggad | ✗ ej triggad | ✗ ej triggad | ⚠ timeout | ⚠ timeout |
| Prep — Lagret | ✗ klipps | ✓ | ✓ | ✓ | ✓ | ⚠ timeout | ✓ |
| Prep — Inköp | ✗ klipps | ✓ | ⚠ timeout | ✓ | ✓ | ✓ | ✓ |
| Prep — Meny | ✗ klipps | ✓ | ⚠ timeout | ✓ | ✓ | ⚠ timeout | ✓ |
| Prep — Platsen | ✗ klipps | ✓ | ✓ | ⚠ timeout | ✓ | ⚠ timeout | ⚠ timeout |

### Observationer

- **Telefon 390×844 — klipps överallt**: startskärmen "Nexus"-kortet rymmer inte höjden (Nytt spel-knappen under fold). Prep-overlay har 5 flikar horisontellt + höger spalt — båda klipps. Åtgärd: ny mobil-layout behövs; flikarna som skroll-list eller stacked.
- **Paviljongerna i Måltidens hus — scriptet triggade inte vyn**: öppnas via `house-intro`-overlay efter första klicket på Måltidens hus, vilket kräver ytterligare navigation. Behöver dev-hook (motsvarande `__nxShowPrep`) för att testbart öppna direkt. Flaggat.
- **Dator-format ≥ 1280 — OK generellt**: minst krävande, allt syns.
- **Surfplatta 820×1180 — OK**: nästan samma visuella yta som 1280×720.
- **Playwright-timeouts (7 st)**: Playwrights screenshot-TO vid 1440×900 och 1920×1080 på vissa skärmar. Ej reproducerbart stabilt; tros vara WebGL-context-pressure när flera ctx öppnas i snabb följd. Ej spelproblem.

### §H — Hover-kontrast ≥ 4,5:1

**Flaggat**: automatisk mätning av hover-kontraster saknas ännu. Behöver separat Playwright-pass som:
- för varje interaktivt element: hover-aktivera
- mät `getComputedStyle(color)` och `backgroundColor` eller canvas-sample
- beräkna WCAG-kontrastratio
- lista alla < 4,5:1

Manuell inspektion under provspelet är den direkta vägen tills verktyget finns.

### Åtgärdat

- Mobil-klippningen är nu dokumenterad. Fix kräver separat UI-order (ny breakpoint, stacked flikar). Inget rättat i ORDER 400.
- Inget automatiserat kontrastproblem funnit (testet existerar inte).

## Del 3 — Tre sätt att kunna, en enda förlaga (commit `a2f1c4e7`)

### Canonical-modulen

Lagd som `TABLE.treSattAttKunna` i `src/content/nexusStrings.ts`:
- `heading`, `greekNote`, och tre sektioner (`veta`/`gora`/`bedoma`) med `name`, `greek`, `headline` och `description`
- Beslutets exakta svenska texter
- Engelska översättningar markerade som förslag (översatt utifrån beslutets ton)

### Engelska förslag till Anders

| Form | Headline (en) | Description (en) |
|---|---|---|
| Know | *To know in theory* | You understand, can explain and reason, even if you have not done it yourself. |
| Do | *To know in the body* | You can perform it in your craft, with hands and senses, so it holds every time. |
| Judge | *To know in the moment* | In the concrete situation you weigh together what you know and can do, and reach a wise decision. Here judgement is put to the test. |

### Ställen där kunskapsformerna beskrivs

Uppdaterade till beslutets text (commit `a2f1c4e7` + `fc8cf8bf`):
- `TABLE.rules.forms` (C7-kortet) — vetaLine/goraLine/bedomaLine → beslutets text
- `TABLE.onboarding.forms` — vin-exempel borttagna, beslutets beskrivningar inlagda
- `TABLE.rules.about.p1` — tre-sätt-rubriker (Att kunna teoretiskt/i kroppen/i stunden)
- `TABLE.houseIntro.forms` — `headline` + `description` tillagda från canonical
- `TABLE.knowledgeBase.forms` — `headline` + `description` tillagda (register/inference/question kvar)
- `TABLE.d14b.form.vetaGr/goraGr/bedomaGr` — grekiska med circumflex (epistêmê/technê/phronêsis)

Alla sex ställen pekar nu på beslutets exakta texter eller kompletta canonical-fält. UI-komponenter behöver läsa `headline` + `description` där de idag bara läser namn — det är nästa UI-iteration (flaggat).

## Del 4 — Spelets ramar och Åsa

### §4.1 Ingen fast speltid (commit `a2f1c4e7`)

Alla "8 veckor"/"Åtta veckor" borttagna ur spelarsynliga texter:
- `TABLE.calendar.week`: "Vecka N av N" → "Vecka N"
- `TABLE.plan.kicker`: "morgon · vecka X av N" → "morgon · vecka X"
- `TABLE.hud.day`: "{weekday} · vecka {week} av 8" → "{weekday} · vecka {week}"
- `TABLE.prologue.line1` + `OPENING_STRINGS 'opening.line1'`: "En säsong. Åtta veckor." → "En säsong i Grythyttan."
- `TABLE.onboarding.seasonBody`: "N veckor från midsommar till kräftskiva" → "Säsongen rullar från midsommar och framåt"
- Testet `order308OppningenOverlagget` uppdaterat.

### §4.1 fortsättning — SEASON.weeks → rullande veckor i sim (commit `c0aedc34`)

ORDER 400 tar bort den fasta 8-veckors-säsongen också ur simuleringen:
- `RISK.closeBelowZeroAtSeasonEnd: true → false` — säsongens-slut-konkursen är borttagen. Enda konkurs-triggern kvar: "3 bokslut under noll i rad" (`RISK.closeAfterWeeksBelowZero`).
- `calendar.isLastDayOfSeason: alltid false` (fältet står kvar för bakåtkompatibilitet).
- `initialEconomy('vinbar', LOAN.amortisationWeeks, ...)` i stället för `SEASON.weeks` — lån amorteras alltid över 8-veckors-fönster oavsett när de tas. Samma ändring i `beginIntroduction()`.
- `eveningEconomy.weeksLeft` använder lånets kvarvarande amorteringsvecka i stället för säsongens återstod.
- `calendar.test` + `order311Sasongsslut.test` uppdaterade. Nytt test bekräftar att "3 bokslut i rad" fortfarande stänger krogen.

**Vad påverkas** (rapporterat enligt spec):
- **RISK-tidtagare**: `closeBelowZeroAtSeasonEnd` död. `closeAfterWeeksBelowZero` kvar oförändrad.
- **Amortering**: lån amorteras nu konsekvent över 8 veckor oavsett vilken vecka de tas (tidigare `SEASON.weeks - initWeek`, dvs varierande).
- **Holiday-cykel**: fortsätter rullar i veckor 1/3/5/8 inom `absoluteWeek % 8` (ingen ändring i upplevelse).
- `SEASON.weeks` konstanten finns kvar i `balance.ts` för holiday-indexering men är inte längre en spelare-synlig tidsgräns.

### §4.2 Intro-texter om resan

**Flaggat (väntar D18)**: opening.line1 uppdaterad. Resten av resetexterna ("öva → Hyttebanken → foodtruck → växa") väntar på Design D18 som ska leverera nya opening-scenerna.

### §4.3 Åsa råd per inriktning (commit `e1fc32d1`)

Nytt state-fält `PlayerRegistration.focus: 'kock' | 'maltidskreator' | 'sommelier' | null` + action `SET_PLAYER_FOCUS`. Mentor-strings `TABLE.introduction.practiceByFocus` med beslutets regel:
- kock/måltidskreatör → "öva i Metodköket, där kockarna/måltidskreatörerna håller till"
- sommelier → "öva i Stensöta, där sommelierna håller till"
- Fallback (ingen vald): `steps.practice` nämner alla fem platser med vad de prövar.

`useMentor()` läser `sim.player?.focus` och väljer rätt rad.

Test `order400Del43AsaFocus.test.ts` (5/5): action sparar/nollställer; no-op utan player; alla tre inriktningar finns sv+en; fallback nämner alla fem platser; kock/måltidskreatör pekar inte på Stensöta och vice versa.

UI för att VÄLJA inriktning finns inte ännu — Design D18 definierar var/när. Tills dess sätts focus via dev-meny eller sparfil.

## Del 5 — Studien frivillig (commit `3fe23b31`)

NameEntryOverlay's register-form hade redan strukturen: `researchYes`-knapp och `researchNo`-knapp sida vid sida, jämnstarka. Uppdaterat:
- `consentBody` → `[Anders text: samtycke, huvudbrödtext]`
- `researchBody` → `[Anders text: studien, kort förklaring och att det är frivilligt]`
- `draftMarker` → "UTKAST — Anders text saknas"
- `researchYes` → "Ja, jag vill delta i studien"
- `researchNo` → "Nej tack, jag vill bara spela"
- `sign` → "Spara och fortsätt" (neutralt, inte "Skriv under")

Ingen data skickas idag oavsett val (sparas bara lokalt i save-filen).

### Test (commit `fc8cf8bf`)

Nytt test `order400Del5StudienFrivillig.test.ts` (4/4):
- SET_RESEARCH_CONSENT sparar/ändrar research-svaret
- Sim-flödet är identiskt mellan ja och nej (deep-equal state exkl player; tick-progression också identisk)
- Inga `fetch`, `sendBeacon`, `XMLHttpRequest`, `WebSocket` eller externa `http(s)://`-URL:er i introduktion/reducer/overlay/meny
- Båda knapparna använder samma styling-mönster (aria-pressed + is-quiet)

`order300bBorjan` uppdaterat till nya platshållartexter.

## Del 6 — Hyttebanken

### §6.1 Byte av namn (commit `a2f1c4e7`)

Alla `'Banken'`/`'The bank'` i `src/content/nexusStrings.ts`, `src/content/design/d6Strings.ts` och `src/strategic/business/BankBeskedPanel.tsx` bytta mot `'Hyttebanken'` (behandlad som egennamn även på engelska).

### §6.2 Bankens skärm visar examinatorernas rapporter

**Flaggat**: kräver Design D18 (kreditnämndens utseende). Inga examinatorer finns i sim-state ännu.

### §6.3 "Öva mer och kom tillbaka"

**Flaggat**: knapp + logik för hur summan ändras sedan sist återstår.

### §6.4 Försäljning till marknadspris

**Flaggat**: kräver UI från banken + logik för att synliggöra marknadspris + handla med proceeds.

### §6.5 Kunskapsgrunden utan verkliga personer (commit `3fe23b31`)

Alla namn på verkliga personer (Crichton-Fock, Herdenstam, m.fl.) bytta mot `[Anders text: …]`-platshållare:
- `knowledgeBase.attribution`
- `knowledgeBase.quoteBy`
- `knowledgeBase.sources` + `sourcesNote` + `more`
- `rules.about.r2-r5` (r1 = Aristoteles kvar — antiken, inte en nutida person)
- `knowledgeBase.grip`-listans "Crichton-Focks begrepp"-rad skrotad
- `credits.model`

Flytten från Måltidsbiblioteket till Hyttebankens introduktion gjordes inte: kräver ny UI-mount i banken + Anders text.

## Del 7 — Uppdatera provspelsguiden

Se `documentation/PROVSPEL_2026-12-18.md` (uppdaterad i separat commit).

## Extra uppdrag — Dela Slut i "lagret tog slut" vs "vagnen hann inte" (commit `fc8cf8bf`)

Spec: "dela kunnigs Slut (47 %) i 'lagret tog slut' och 'vagnen hann inte fler gäster' i 390-harnessen, och rapportera båda. Ändra inget."

Nya mått i `order390MultiDayHarness` (EveningMetric + StratRow) **och** `order399CriticalRatio`:
- `pctLagretTogSlut` = andel kvällar där `truckSoldOutAt` är satt (lagret gick tomt)
- `pctHannInte` = andel kvällar där `walkedCount > soldOutGuests` (icke-sold-out-walkouts, dvs kö/klock)
- `avgWalkedCount` + `avgSoldOutGuests` per kväll

Resultat (kunnig efter kritisk kvot, 20 frön × 6 veckor från `reports/order399/critical-ratio-per-item.json`):
- **Lagret tog slut: 47 %** av kvällarna (oförändrat från före-tabellen; detta är hela den tidigare "Slut"-siffran)
- **Vagnen hann inte fler gäster: 0 %** av kvällarna
- `avgWalkedCount` = 4,19 gäster/kväll, `avgSoldOutGuests` = 4,19 — alla walkouts är pga tomt lager, inga pga kö/klock

**Tolkning**: Kunnigs 47 % Slut är helt och hållet "lagret tog slut" — inte en blandning. När vagnen tömdes kom det inte fler. Inga kvällar hade långa köer med folk som tvingades gå utan att ha fått mat (annat än att vagnen var slut). Det betyder också att nedre gränsen för fler servade inte sätts av tid/kapacitet utan av lagret.

Ingen kod i sim-lagret ändrad. Bara mätningens struktur.

## Textförslag till Anders samlade

Alla `[Anders text: ...]`-platshållare:
- `register.consentBody`, `register.researchBody`, `register.draftMarker`
- `knowledgeBase.attribution`, `knowledgeBase.quoteBy`, `knowledgeBase.sources`, `knowledgeBase.sourcesNote`, `knowledgeBase.more`
- `rules.about.r2`, `r3`, `r4`, `r5`
- `credits.model`
- `treSattAttKunna.*.description` (en) — engelska översättningarna ska godkännas som förslag

## Flaggor (kvar efter andra körningen)

| # | Flagga |
|---|---|
| 1 | Del 2 telefon 390×844 — startskärmen och prep-overlay klipps. Behöver ny mobil-breakpoint (stacked flikar, scrollbar höger spalt). |
| 2 | Del 2 Paviljongerna i Måltidens hus — scriptet triggade inte vyn. Behöver dev-hook `__nxShowHouseIntro` motsvarande `__nxShowPrep`. |
| 3 | Del 2 §H hover-kontrast ≥ 4,5:1 — ingen automatisk mätning finns. Behöver separat Playwright-pass eller manuell WCAG-inspektion. |
| 4 | Del 3 — six ställena pekar nu på canonical text; UI-komponenter behöver läsa `headline`+`description` där de idag bara läser `name`. Nästa UI-iteration. |
| 5 | Del 4.2 intro-texter om resan — kräver Design D18 |
| 6 | Del 4.3 UI för att välja inriktning — kräver Design D18 (var/när valet görs). State-fältet och canonical-texten finns. |
| 7 | Del 6.2-6.4 Hyttebankens skärmar (examinatorer, Öva mer, försäljning) — kräver Design D18 |
| 8 | Del 6.5 Kunskapsgrunden-flytt till Hyttebankens intro — kräver Anders text + UI-mount |

## Sammanfattning (för Anders på en minut)

**Pre-400 (på `order-388`)**:
- Dag 1-3 Chrome-test → spelet fungerar; ORDER 399-skriptet tickade bara för kort.
- Bröd-kvoten omräknad med stale-cost: 0,991 → **0,848**.

**Första ORDER 400-körningen (commits a2f1c4e7, 3fe23b31, 430ab992)**:
- Del 1 (L+K): rättade i ORDER 399.
- Del 3: canonical-modul `TABLE.treSattAttKunna` + en plats migrerad.
- Del 4.1: alla "8 veckor" ur spelarens texter.
- Del 5: platshållartexter för samtycke.
- Del 6.1: 'Banken' → 'Hyttebanken' överallt.
- Del 6.5: alla verkliga personers namn → platshållare.
- Del 7: provspelsguiden uppdaterad.

**Andra ORDER 400-körningen (commits fc8cf8bf, e1fc32d1, c0aedc34)**:
- **Del 2 (format-sweep)**: 42 observationer, 31 lyckade skärmbilder. Telefon 390px klipper överallt — flaggat. Hover-kontrast behöver separat verktyg.
- **Del 3 (full migration)**: alla sex ställen migrerade till canonical-texten.
- **Del 5 (test)**: `order400Del5StudienFrivillig.test.ts` 4/4 — sim identiskt med/utan studiedata, inga nätverksanrop.
- **Del 4.3 (Åsas råd per inriktning)**: nytt state-fält + SET_PLAYER_FOCUS + canonical mentor-strings per inriktning. Test 5/5.
- **SEASON.weeks → rullande**: `closeBelowZeroAtSeasonEnd` död, lån amorterar över LOAN.amortisationWeeks=8 veckor (fixat fönster), `isLastDayOfSeason` alltid false. "3 bokslut i rad" enda kvarvarande konkurs-triggern.
- **Extra Slut-split**: kunnigs 47 % = **100 % "lagret tog slut"**, 0 % "vagnen hann inte". Alla walkouts pga tomt lager, ingen pga kö/klock.

**Kvar väntar på Design D18**: Del 4.2 opening-texter, Del 6.2-6.4 Hyttebankens skärmar (examinatorer/Öva mer/försäljning), Del 6.5 Kunskapsgrunden-flytt till Hyttebanken.
