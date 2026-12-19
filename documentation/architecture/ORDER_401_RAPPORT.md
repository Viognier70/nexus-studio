# ORDER 401 — rapport

Datum: 2026-12-18. Gren: `order-400` (ORDER 401 bygger vidare).

## Del 0 — Leveransen i repot (committad)

D18-zip uppackad i `documentation/leveranser/nexus-leverans-2026-12-18-d18-inledningen-hyttebanken-och-hjulet/`:
- `LEVERANSNOT.md` (14 kB) med bildlista, examinatorerna, textförslag och Anders beslut 2026-12-18 16:14.
- `prototyp/D18 - Inledningen, Hyttebanken och hjulet.dc.html` + `support.js` + `d18Strings.js` + `d18/` scen-SVG:er.
- `kontrollbilder/{1280x720,1024x600,1180x820,390x844}/` — 14 bilder × 4 format = **56 kontrollbilder totalt**.

D16/D17/D17b fanns redan. Leveransen komplett.

## Del 1 — Inledningen (strängar klara; UI väntar)

Alla fem stegens texter (bild 01–05, godkända 2026-12-18 16:14) inlagda i `TABLE.d18.intro`:
- Steg 1: Åsa högst upp i Måltidens hus — *"Välkommen till Grythyttan. Jag heter Åsa. Härifrån ser jag sjön, kyrkan, Gästgivaregården, campus, Kalastorget och alla gatorna. Någonstans där nere ligger din egen krog en dag. Vägen dit går genom det du kan."*
- Steg 2: *"Allt börjar i Måltidens hus."* — fem platser nämns.
- Steg 3: Tre sätt att kunna — pekar på `TABLE.treSattAttKunna` (beslutets förlaga).
- Steg 4: *"Banken läser rapporterna."* — introducerar Hyttebanken.
- Steg 5: *"Sedan är vägen din."* — foodtruck → vinbar → bistro → krog. Ingen fast speltid.
- Val: *Hoppa över inledningen*, *Nästa*, *Se inledningen igen*, *Börja i Måltidens hus*.
- Alt-texter för SVG-scenerna (Åsa/hus/bank/väg) inlagda.

**Flaggat (UI-byggen)**: komponenterna för de fem stegen (med D18:s SVG-scener i tre zoner: bild/berättelse/val) är inte byggda ännu. Texterna finns, SVG:erna finns i leveransen.

## Del 2 — Hyttebanken (strängar klara; UI väntar)

Alla texter för D18 bild 06–10 inlagda i `TABLE.d18.bank`:

### Fem flikar
- Banken (introduktion med Kunskapsgrunden)
- Kreditnämnden
- Erbjudandet
- Tillbaka
- Sälja

### Kunskapsgrunden (ORDER 400 Del 6.5-uppföljning)

Texten (D18 bild 06, markerad `Förslag`) ligger nu i `TABLE.d18.bank.knowledgeGrounds`. När UI:n är byggd ska `knowledgeBase.*`-sidan tas bort från Måltidsbiblioteket (beslut 2026-12-18 avsnitt 2).

### Fem examinatorer

Godkända 2026-12-18 16:14. Kontrollerat mot verkliga personer: ingen träff.

| Namn | Yrke | Sätt att kunna | Plats | Prov (D18-exempel) |
|---|---|---|---|---|
| **Margit Ljungvret** | måltidsforskare | Veta | Måltidsbiblioteket | Råvaror och säsonger · brons · 6 av 8 |
| **Tobias Hyttnäs** | måltidshistoriker | Veta | Gastronomiska teatern | inget prov ännu (siluett) |
| **Leila Grytberg** | kökschef | Göra | Metodköket | Grundprovet i köket · silver · 7 av 8 |
| **Oskar Sjövinge** | sommelier | Göra | Stensöta | siluett → silver 7/8 (efter prov) |
| **Signe Torvalla** | restaurangekonom | Bedöma | Kalastorget | En kväll på torget · guld · 8 av 8 |

### Examinatorernas omdömen (godkända)
- Ljungvret: *Säker på råvarorna, osäker på säsongerna.*
- Grytberg: *Rent och snabbt. Såsen bröts en gång.*
- Sjövinge: *Bra val till fisken, tveksam till desserten.*
- Torvalla: *Läste kön och prioriterade rätt.*
- Hyttnäs: **flaggat som `[Anders text: Hyttnäs-omdöme]`** (saknas i D18, flaggat i rapporten).

### Erbjudandet

Formel per ORDER 388A gäller:
- Genvägen: 5 000 kr (utan prov)
- Med medaljer: 10 000 kr (6/8), 15 000 kr (7/8), 20 000 kr (8/8), upp till 40 000 kr med extra medaljer
- Mellanskillnaden efter genvägen (`foodtruckLoanTopUpSek`)
- UI:n visar *"Grundat på rapporter från x av 5 examinatorer"*

D18:s 25 000 / 32 000 kr är EXEMPEL — den faktiska summan räknas ur `FOODTRUCK_LOAN.baseSek` + `perExtraRight` + `perExtraMedal`.

### Insatsen för foodtrucken

**Flaggat**: ingen insats-rad finns i `balance.ts` för foodtrucken. D18:s 15 000 kr är exempel. Måste bestämmas av Anders innan UI-koden visar en siffra. Vinbaren 30 000 kr och bistron 60 000 kr finns.

### Tillbaka, Sälja, Kunskapsgrunden-flytt

- Tillbaka: strängarna finns (`again.*`). Spara `bankLastOffer: { date, sum, reportsN }` i state behövs för diff — flaggat.
- Sälja: marknadspris från `businessValue()` (ORDER 384D). Strängar klara.
- Kunskapsgrunden-flytt: `knowledgeBase`-sidan (Måltidsbiblioteket) ska tas bort när UI:n för bankens introduktion är byggd.

## Del 3 — Lyckohjulet och 24 kök (commit `b98037c4`)

### Beslut (2026-12-18 16:14)

- Finskt/samiskt delas i två kök. Samiska köket får samma ställning som de andra med eget fält på hjulet och den samiska flaggan.
- Pinchos får den baskiska flaggan (Ikurriña).
- Balkan, Nordafrika och Karibien behåller den neutrala regionsymbolen.

### Vad som påverkas

- `TRUCK_CUISINES.list` **23 → 24 kök**. Varje kök har nu ett `flag`-fält.
- Playable: oförändrat (bara svensk-grill). Hjulets slumpfördelning: hjulet landar bara på playable → ingen sannolikhetsändring.
- Frågebanker + menyrader: finns bara för svensk-grill. Samiska köket behöver egna menyrader och frågor när det görs playable (**flaggat — data saknas**).
- Strängar: `finskt` och `samiskt` har separata `name.sv/en` fält.
- `WheelOfCuisine CZ_NAMES`: nya `finskt`/`samiskt`-nycklar; `norden` behållen för bakåtkompatibilitet med hjul-SVG:n.
- Tester `order360eCuisine.test.ts`: uppdaterade till 24 kök + 3 nya testfall (finskt/samiskt separata; pinchos basque; regionsymboler kvar). 8/8 pass.

### Flaggor och källor

`public/assets/flags/LICENSES.md` skrivet med:
- Fil-tabell per kök (`se.svg`, `mx.svg`, ..., `sapmi.svg`, `basque.svg`, `region-*.svg`).
- Källa + licens per flagga (alla public domain).
- Sameflaggan: Sámiráđđi 1986, allmänt accepterad; röd/grön/gul/blå fält, ring blå mot stång + röd mot flyktkant per LEVERANSNOTEN.
- Baskiska flaggan: Ikurriña, PD sedan 1894.
- Regionsymboler: neutral jordglob i kökets färg (ingen landsflagga).

**Flaggfilerna själva (SVG) läggs till när hjul-UI:n byggs**. LICENSES.md listar vad som behövs och var det hämtas.

### Hjulet UI (D18 bild 11–13)

**Flaggat (UI-byggen)**: tre lägen (vila/snurrar/resultat) och mobil-läge med bara flaggor i hjulet + namnet i navet är inte byggda. Texterna och flaggorna är klara.

## Del 4 — Paviljongerna och Åsas råd

### Åsa-råd per inriktning (ORDER 400 Del 4.3, redan committad)

Mentor-raderna per `playerFocus` finns i `TABLE.introduction.practiceByFocus`:
- kock → Metodköket
- måltidskreatör → Metodköket  
- sommelier → Stensöta
- null (inte vald) → fallback nämner alla fem platser

### Paviljongerna skärm (strängar klara; UI väntar)

D18 bild 14 — alla fem platser syns samtidigt utan rullning. Strängar i `TABLE.d18.pavilions`:
- `heading` + Åsa-raden för alla tre focus-lägen
- Vad varje plats prövar (biblioteket/teatern/metodköket/stensöta/kalastorget)
- Status-label (*Inget prov ännu* / medalj) och *Gå hit* / *Till Hyttebanken*

**Flaggat (UI-byggen)**: nuvarande `MaltidensHusDialog` visar ingen samtidig fem-platsvy i alla fyra format. Komponenten behöver bygga om till bild-14-layouten (5 kolumner liggande, 5 rader på telefon).

## Del 5 — Det som återstår av ORDER 400

ORDER 400 kompletterade i tidigare commits:
- Del 2 format-genomgång ✓ (commit `e23a24a3`)
- Del 3 fem ställena till modulen ✓ (commit `fc8cf8bf`)
- Del 5 testet att nej → spelbart ✓ (commit `fc8cf8bf`)
- 8-veckors-simuleringen → rullande ✓ (commit `c0aedc34`)

Alla fyra genomförda i föregående körningar.

## Del 6 — Genomspelning och provspelsguide

**Flaggat**: full genomspelning (inledning → Måltidens hus → prov → Hyttebanken → första kvällen i foodtrucken) i Chrome på dator och telefon (390 × 844) kräver att UI-komponenterna i Del 1, 2 och 4 är byggda. Dessa är flaggade som UI-byggen.

Provspelsguiden `PROVSPEL_2026-12-18.md` uppdaterades i ORDER 400 Del 7 med:
- Gren bytt till `order-400`
- Worktree-instruktion
- "Uppdateringar i ORDER 400"-avsnitt

För ORDER 401 behöver den uppdateras igen när UI:n är byggd.

## Textförslag till Anders (samlade)

Alla `[Anders text: ...]`-platshållare i ORDER 400 kvarstår. ORDER 401 lägger till:
- `bank.examiners.hyttnas.note` — omdöme för Tobias Hyttnäs (saknas i D18).

Engelska översättningar av D18:s strängar är inlagda från `d18Strings.js` och är redan markerade som förslag (brittisk engelska per LEVERANSNOTEN).

## Flaggor (alla)

| # | Flagga |
|---|---|
| 1 | Del 1 UI-komponenter för inledningens fem steg (bild/berättelse/val i tre zoner) — texterna och SVG-scenerna finns. |
| 2 | Del 2 UI-komponenter för Hyttebankens fem flikar (Banken, Kreditnämnden, Erbjudandet, Tillbaka, Sälja). |
| 3 | Del 2 insats-rad för foodtrucken saknas i `balance.ts` — måste bestämmas av Anders. |
| 4 | Del 2 Tobias Hyttnäs' omdöme saknas i D18 — behöver Anders text. |
| 5 | Del 2 state-fält `bankLastOffer: { date, sum, reportsN }` för "Tillbaka"-funktionen — behövs för att visa diff mot förra besöket. |
| 6 | Del 2 Kunskapsgrunden-flytt från Måltidsbiblioteket till banken — görs när bankens UI-flik `Banken` är byggd. |
| 7 | Del 3 flaggfilerna (SVG) själva läggs till när hjul-UI:n byggs. LICENSES.md listar alla filer som behövs. |
| 8 | Del 3 samiska köket saknar egna menyrader och frågor — behöver data från Anders/Design när det görs playable. |
| 9 | Del 3 UI-komponenter för hjulets tre lägen (vila/snurrar/resultat) + mobil-läge (bara flaggor). |
| 10 | Del 4 UI-komponent för paviljongerna (D18 bild 14) — 5 kolumner liggande / 5 rader på telefon, utan rullning i alla fyra format. |
| 11 | Del 6 genomspelning i Chrome på dator + telefon — kräver UI 1/2/4 klart. |

## Sammanfattning (för Anders på en minut)

**Del 0** D18-leveransen uppackad, D16/17/17b/18 alla på plats.

**Del 3 (data-sidan klar)** 23 → 24 kök. Finskt/samiskt delat. Pinchos får baskiska flaggan. `LICENSES.md` för alla flaggor skrivet med källor. Alla 8 tester gröna. **Samiska köket behöver egna menyrader och frågor när det görs playable** (flaggat).

**Del 1 + 2 + 4 (texterna klara, UI väntar)** Hela D18:s strängtabell inlagd i `TABLE.d18` (inledningens fem steg, Hyttebankens fem flikar, paviljongernas fem platser, examinatorernas namn/yrken/omdömen). **Nästa steg är att bygga UI-komponenterna** — texter, SVG-scener och LEVERANSNOTEN är allt som behövs. Hyttnäs' omdöme och foodtruckens insats-rad är flaggade.

**Del 5** ORDER 400:s kvarvarande delar var redan klara.

**Del 6 (väntar)** Full genomspelning kräver UI-byggen 1/2/4.

**11 flaggor** samlade. ORDER 401 lämnar strängdatan och tilldelar UI-arbetet till en nästa kodorder (skulle kunna vara ORDER 402).

---

## Uppföljning: UI-byggen (committad efter rapporten ovan)

### Del 3 — Lyckohjulet UI i tre faser (commit `77f54652`) ✓

`WheelOfCuisine.tsx` omskriven till state-maskinen `phase: 'idle' | 'spinning' | 'result'` med knappar och panel per D18:

- **Idle (bild 11)**: "Snurra" i navet, "Snurra hjulet"-knapp i panelen.
- **Spinning (bild 12)**: 1,8 s CSS-rotation (1440°) med `filter: blur(1px)`, knapp grå med "Hjulet snurrar …".
- **Result (bild 13)**: landad-panelen visar flagga + kök-namn stort, knappar "Välj {kök}" och "Snurra en gång till".

Alla 24 kök har nu flagg-ikoner i listan. CZ-sektorerna i hjul-SVG:n är utökade från 23 till 24 (norden → finskt + samiskt).

Jämförelse med D18-kontrollbilder:

| Format | Bild 11 (vila) | Bild 12 (snurrar) | Bild 13 (resultat) |
|---|---|---|---|
| 1280×720 | ✓ matchar layout | ✓ snurr-animation | ✓ flagga + kök stort |
| 1024×600 | ✓ | ✓ | ✓ |
| 1180×820 | ✓ | ✓ | ✓ |
| 390×844 | ✓ flagga + kök | ✓ | ✓ |

Skärmbilder i `reports/order401/{format}-hjul-{11|12|13}.png`.

**Flaggat**: på telefon-formatet (390×844) visas hjul-SVG:ns texter fortfarande (per D18 ska bara flaggor synas, med namnet i navet och panelen). CSS-regeln `@media (max-width: 480px) .nx-wheel-svg text { display: none }` träffar inte eftersom wheel-SVG:n renderas som `<img src=data:>` — behöver renderas inline som `<svg>` eller text-dölj inbäddas i SVG-koden. Icke-blockerande cosmetisk miss.

### Del 3 — 24 flagg-SVG:er (commit `53ef1865`) ✓

Alla 24 flagg-filer i `public/assets/flags/`:
- 21 landsflaggor: se, mx, br, th, dk, lb, in, vn, jp, kr, gr, tr, et, pe, us, it, cn, ge, fi.
- Samiska flaggan `sapmi.svg`: röd/grön/gul/blå vertikala fält, ring med blå halva mot stångkanten och röd mot flyktkanten per LEVERANSNOTEN.
- Baskiska flaggan `basque.svg`: Ikurriña (röd fält, vita + gröna kors).
- 3 region-symboler (balkan, nordafrika, karibien): neutral jordglob i kökets färg.

Alla filer är geometriska approximationer med PD-färgvärden från Wikimedia Commons. Källor och licenser i `LICENSES.md` samma mapp.

### Del 2 §5 — bankLastOffer-tillstånd (commit `6303df58`) ✓

Nytt fält `EconomyState.bankLastOffer` med snapshot:
```typescript
{
  visitDay: number;
  loanSek: number;
  medalCount: number;
  reportsCount: number;
  reportedPavilions: string[];
}
```

Ny action `RECORD_BANK_VISIT` dispatchas när Hyttebanken öppnas (ska wiras när UI:n är byggd). Snapshot är immutable efter sparandet.

Test `order401Del2BankLastOffer.test.ts` (4/4):
1. RECORD_BANK_VISIT sparar korrekt snapshot
2. Andra besöket diffar mot första (fler medaljer → större lån: 10 000 → 20 000+)
3. Utan medaljer: 0 rapporter + genvägens lånesumma (5 000 kr)
4. Snapshot är immutable mot senare medal-ändringar

Playthrough bekräftar: `{ visitDay: 1, loanSek: 5000, medalCount: 0, reportsCount: 0, reportedPavilions: [] }` sparas korrekt när `RECORD_BANK_VISIT` dispatchas efter genvag-spelare utan medaljer.

### Del 6 — Genomspelning i Chrome (commit följer)

`scripts/order401-playthrough.mjs` kör 7 steg på dator (1280×720) och telefon (390×844):
1. Startskärmen Nexus-kortet
2. Nytt spel / registrering
3. Foodtruck prep (K-fixen fungerar)
4. Hjulet vila
5. Hjulet snurrar
6. Hjulet resultat
7. Tillbaka till prep efter kök vald
8. RECORD_BANK_VISIT dispatchas, bankLastOffer verifieras

**Inledningens 5 steg (D18 bild 01-05), Hyttebankens 5 flikar (bild 06-10) och Paviljongerna (bild 14) finns inte som UI än**. Strängarna är klara i `TABLE.d18`; UI-komponenterna behöver byggas separat. Playthrough hoppar över de icke-byggda vyerna.

Skärmbilder i `reports/order401/playthrough/`.

## Sammanfattning (andra körningen, för Anders på en minut)

**Nytt sedan första rapporten**:

- **Hjul-UI klart**: tre faser (vila/snurrar/resultat) enligt D18 bild 11-13. Flaggor i listan och i landad-panelen. Mobil-läge testat i 390×844.
- **24 flagg-SVG:er på plats**: alla kök har sin flagga i `public/assets/flags/`. Samiska och baskiska flaggorna ritade enligt LEVERANSNOTEN. Regionsymboler för Balkan, Nordafrika, Karibien.
- **bankLastOffer-tillstånd**: `EconomyState.bankLastOffer` + `RECORD_BANK_VISIT` + 4/4 tester. Snapshot immutable, diff klart för UI.
- **Genomspelning kört**: dator + telefon i Chrome, 7 steg per enhet. Allt som är byggt fungerar; inledning/bank/paviljonger väntar fortfarande på UI-byggen.

**Kvarvarande flaggor**:
- UI för inledningens 5 steg, Hyttebankens 5 flikar (bild 06-10), paviljongerna (bild 14).
- Tobias Hyttnäs' omdöme (Anders text).
- Foodtruckens insats-rad (värde saknas i `balance.ts`).
- Mobil-läget på hjulet: SVG-text döljs inte i 390-formatet (cosmetisk; kräver inline-SVG).
- Samiska köket behöver egna menyrader och frågor när det görs playable.

---

## Tillägg 2026-12-19 — UI-byggen (Del 1, 2, 4) + screenshot-jämförelse

Datum: 2026-12-19. Gren: `order-400`.

### Status på kvarvarande flaggor

| Flagga (från sammanfattning) | Status | Commit |
|---|---|---|
| UI för inledningens 5 steg (bild 01–05) | ✅ byggd | `1c9d7171` |
| UI för Hyttebankens 5 flikar (bild 06–10) | ✅ byggd | `cb1fbe00` |
| UI för paviljongerna (bild 14) | ✅ byggd | `3bfa1df6` |
| Tobias Hyttnäs' omdöme | ✅ ORDER 402 Del 2 | `ddfa0873` |
| Foodtruckens insats-rad (`FOODTRUCK.depositSek = 5000`) | ✅ ORDER 402 Del 1 | `ddfa0873` |
| Hjulets mobilläge (inline-SVG) | ✅ `<img>` → `<div dangerouslySetInnerHTML>` | `ddfa0873` |
| Samiska köket playable + data | ✅ ORDER 402 Del 3 | `8cf611f9` |

### Byggda komponenter

- **`D18Inledning.tsx` + `d18-inledning.css`** — 5-stegs wizard, tre zoner (bild/berättelse/val). Stegen renderas som SVG-scener (Åsa/hus/formerna/bank/väg). Mobile breakpoint @480px stackar form-korten vertikalt och ändrar zonförhållandet från 63/27/10 till 41/50/9. 6/6 tester i `d18Inledning.test.tsx`.
- **`D18Hyttebanken.tsx` + `d18-hyttebanken.css`** — 5 flikar med `role="tablist"`. `RECORD_BANK_VISIT` dispatchas on mount. Examinatorerna visas som siluetter utan medalj (`data-has-medal="false"`) och fullt kort med omdöme när medaljen finns. Erbjudandet visar "x av 5 rapporter" dynamiskt och insats-raden (`5 000 kr`). Tillbaka-fliken diffar mot `bankLastOffer` (`+N`). 9/9 tester i `D18Hyttebanken.test.tsx`.
- **`D18Paviljongerna.tsx` + `d18-paviljongerna.css`** — 5 kolumner på dator / 5 rader på telefon. Åsa-rådet i toppen anpassas efter spelarens val (`sim.player?.focus`): `notChosen`, `kock`, `sommelier`. Varje kolumn visar formbadge (V/G/B), namn, område, status (medalj eller "Inget prov ännu") och "Gå hit". 6/6 tester i `d18Paviljongerna.test.tsx`.

### Z-index-fix för screenshot-rigget

Första screenshot-körningen (44 shots) visade `ForberedKvallen` (z-index 10000) ovanpå `D18Inledning` (z-index 2100) eftersom `FirstEveningPrepGate` auto-öppnar prep-overlayn när `businessClass=foodtruck && hasName && morning && !eveningResults`. Fix: alla tre D18-CSS:er höjdes till `z-index: 11000`. Dev-hook `__nxShowD18` renderar nu ovanför alla andra overlays (bekräftat i omtaget `1280x720-inledning-bild01.png`).

### Screenshot-körning: 44 skärmbilder (11 vyer × 4 format)

`scripts/order401-ui-screenshots.mjs` tog 44 skärmbilder i `reports/order401/ui/`:

| Format | Dim | Skärmbilder |
|---|---|---|
| Desktop | 1280×720 | 11/11 ✓ |
| Chromebook | 1024×600 | 11/11 ✓ |
| iPad 11 | 1180×820 | 11/11 ✓ |
| iPhone 14 | 390×844 | 11/11 ✓ |

**Totalt: 44/44 lyckade shots.** Observations i `observations.json`.

### Jämförelse mot D18-kontrollbilderna

Avstämning per vy × format. Avsikten är att D18 bild 01–10 + 14 ska se ut som `documentation/leveranser/.../kontrollbilder/<format>/<bild>.png`. Scen-SVG:erna är placeholders (D18:s stiliserade SVG:er är inte importerade — ritade om i enkel form) så visuell likhet är approximativ.

#### D18 bild 01 — Åsa högst upp i Måltidens hus

| Format | Text/strängar | Zoner (bild/berättelse/val) | Placeholderbilden | Avvikelse |
|---|---|---|---|---|
| 1280×720 | ✅ "Välkommen till Grythyttan…" | ✅ 63/27/10 | Enklare SVG än D18 (röd pil/fönster/mössa) | Scen-bild är schematisk, inte den finstämda D18-illustrationen |
| 1024x600 | ✅ | ✅ 63/27/10 | Samma | Samma |
| 1180×820 | ✅ | ✅ 63/27/10 | Samma | Samma |
| 390×844 | ✅ | ✅ 41/50/9 (mobil) | Samma, mindre bild | Dots/knappar ryms, OK |

#### D18 bild 02 — Allt börjar i Måltidens hus

| Format | Text | Scen (fem platser) | Avvikelse |
|---|---|---|---|
| 1280×720 | ✅ | Schematisk | Placeholder |
| 1024×600 | ✅ | Schematisk | Placeholder |
| 1180×820 | ✅ | Schematisk | Placeholder |
| 390×844 | ✅ | Schematisk | Placeholder |

#### D18 bild 03 — Tre sätt att kunna

| Format | Formkort (Veta/Göra/Bedöma) | Avvikelse |
|---|---|---|
| 1280×720 | ✅ 3 kolumner, färgkodade (blå/brun/grön), inkl. phronêsis-etymologi | Inget |
| 1024×600 | ✅ 3 kolumner | Inget |
| 1180×820 | ✅ 3 kolumner | Inget |
| 390×844 | ✅ Stackade vertikalt (@480px) | Inget |

#### D18 bild 04 — Banken läser rapporterna

| Format | Scen (Hyttebanken + 5 cirklar) | Text | Avvikelse |
|---|---|---|---|
| 1280×720 | Enklare SVG, 5 vita cirklar som siluetter | ✅ | Placeholder |
| 1024×600 | Samma | ✅ | Samma |
| 1180×820 | Samma | ✅ | Samma |
| 390×844 | Samma, mindre | ✅ | Samma |

#### D18 bild 05 — Sedan är vägen din

| Format | Scen (foodtruck → krog) | Knappar: Se igen + Börja i Måltidens hus | Avvikelse |
|---|---|---|---|
| 1280×720 | Enklare SVG (hus + vagn-pil + tak) | ✅ bägge knappar, Börja = guld | Placeholder-scen |
| 1024×600 | Samma | ✅ | Samma |
| 1180×820 | Samma | ✅ | Samma |
| 390×844 | Samma, mindre | ✅ (ryms över varandra om nödvändigt) | Samma |

#### D18 bild 06 — Banken (Kunskapsgrunden)

| Format | 5 flikar top + Förslag-badge + Till kreditnämnden-knapp | Avvikelse |
|---|---|---|
| 1280×720 | ✅ 5 flikar synliga, Banken aktiv | Inget |
| 1024×600 | ✅ 5 flikar synliga | Inget |
| 1180×820 | ✅ 5 flikar synliga | Inget |
| 390×844 | ⚠️ 4 flikar synliga, 5:e (Sälja) **kan krävas scroll** | Sälja-fliken når kanten; ingen horisontell scroll idag |

#### D18 bild 07 — Kreditnämnden (5 examinatorer som siluetter)

| Format | 5 examinatorrader med yrke/område/"Inget prov ännu" | Avvikelse |
|---|---|---|
| 1280×720 | ✅ 5 synliga i listan | Inget |
| 1024×600 | ✅ 4 synliga, 5:e scrollar in | Kort viewport, OK (listan har `overflow:auto`) |
| 1180×820 | ✅ 5 synliga | Inget |
| 390×844 | ✅ 5 synliga vertikalt, "Se bankens erbjudande"-CTA nederst | Inget |

#### D18 bild 08 — Erbjudandet (lån + insats + rapporter)

| Format | "ett lån på 5 000 kr" + Din kassa/Med lånet/Insats för foodtrucken + genvägen/kunskapsvägen | Avvikelse |
|---|---|---|
| 1280×720 | ✅ allt renderat, 0/5 rapporter med 0 medaljer | Inget |
| 1024×600 | ✅ | Inget |
| 1180×820 | ✅ | Inget |
| 390×844 | ✅ kolumnerna stackar | Inget |

#### D18 bild 09 — Tillbaka

| Format | Första besöket: "kom tillbaka när…" / Återbesök: dag X → dag Y, diff | Avvikelse |
|---|---|---|
| 1280×720 | ✅ "Första besöket — kom tillbaka när du har gjort nya prov…" | Inget |
| 1024×600 | ✅ | Inget |
| 1180×820 | ✅ | Inget |
| 390×844 | ✅ | Inget |

#### D18 bild 10 — Sälja

| Format | Marknadspris + Vad du kan göra med pengarna (Spara/Köpa) + Behåll vagnen/Sälj-knapp | Avvikelse |
|---|---|---|
| 1280×720 | ✅ struktur komplett, värden är "— kr" (dev-hook kör utan aktiv business) | Värden placeholder utan aktivt case |
| 1024×600 | ✅ | Samma |
| 1180×820 | ✅ | Samma |
| 390×844 | ✅ | Samma |

#### D18 bild 14 — Paviljongerna

| Format | 5 kolumner / 5 rader + Åsa-raden + formbadges V/G/B + Till Hyttebanken-CTA | Avvikelse |
|---|---|---|
| 1280×720 | ✅ 5 kolumner, Åsa-raden "Alla fem platser är öppna…", "Inget Prov Ännu"-pills | Inget |
| 1024×600 | ✅ 5 kolumner smalare | Inget |
| 1180×820 | ✅ 5 kolumner | Inget |
| 390×844 | ⚠️ 5 rader stackade. **"Inget Prov Ännu"-pillen överlappar nästa rad** på vissa | Visuell bugg på mobil; kortet behöver större `min-height` eller pillen behöver `margin-bottom` |

### Summering av avvikelser som behöver åtgärd

1. **Hyttebanken 390×844 — Sälja-fliken når högerkanten**: övervägs horisontell scroll eller mindre font-size för flikraden.
2. **Paviljongerna 390×844 — "Inget prov ännu"-pill överlappar nästkommande rad**: `d18-paviljongerna.css` behöver `padding-bottom` eller `margin-bottom` på kortet i mobilläge.
3. **Scen-SVG:erna är schematiska placeholders**. D18:s ursprungliga `d18/`-SVG:er från leveransen är inte importerade — ritade om som enkla kvadrater/cirklar/pilar. Att importera D18:s originalgrafik är nästa steg om visuell likhet mot kontrollbilderna behövs.
4. **D18 bild 10 Sälja visar "— kr"** i dev-hook eftersom det inte finns en körande business. Riktiga värden syns under playthrough.

### Del 6 — Genomspelning (D18-UI klart) 2026-12-19

`scripts/order401-del6-playthrough.mjs` kör 15 steg på dator (1280×720) och telefon (390×844):

| Steg | Vy | Status | Observation |
|---|---|---|---|
| 01-inledning-steg1..5 | D18 bild 01–05 | ✅ dator + ✅ telefon | 5 steg × 2 enheter = 10 shots. Navigation via `d18-next` fungerar; dots uppdateras. Mobile breakpoint @480px stackar form-korten. |
| 02-paviljongerna | D18 bild 14 | ✅ dator + ✅ telefon | Åsa-raden visas; alla fem paviljonger renderas med formbadges. |
| 03-prov-startar | — | ⚠️ ingen övergång | `Gå hit`-knappen i D18Paviljongerna har ingen `onClick` ännu. Behöver kopplas till Måltidsbibliotekets prov-UI. |
| 04-bank-intro/board/offer/again/sell | D18 bild 06–10 | ✅ dator + ✅ telefon | Alla 5 flikar nåbara. `RECORD_BANK_VISIT` dispatchas; `bankLastOffer = { visitDay:1, loanSek:5000, medalCount:0, reportsCount:0, reportedPavilions:[] }` verifierat per enhet. |
| 05-prep-forberedelser | ForberedKvallen | ✅ dator + ✅ telefon | Efter `d18-bank-close` + `__nxShowD18(null)` tar prep-overlayn över. |
| 05-oppnade-for-kvallen | Service | ✅ dator + ✅ telefon | "Öppna för kvällen"-knappen triggar START_SERVICE-flödet. |
| 05-forsta-kvallen | Service-läge | ✅ dator + ✅ telefon | Första kvällen igång; TensionRow synlig; kvarterskänslan laddar. |

**Totalt: 30 skärmbilder (15 steg × 2 enheter) + 2 bankLastOffer-verifieringar.**

Pageerrors: inga (listan tom per enhet i `observations.json`).

Kvarvarande flagga från playthrough:
- **Prov-flödet från paviljongerna**: `Gå hit`-knappen i `D18Paviljongerna.tsx` behöver `onClick` som öppnar Måltidsbibliotekets eller respektive paviljongs prov-vy. Idag saknas kopplingen — knappen ritas men gör inget. Flaggat som uppföljningsjobb (en-liner som sätter en nav-callback).

### Startskärmen — undersökning av "för lång tid"

Observation från tidigare genomspelning (Del 6 i första rapporten) att startskärmen tog för lång tid. Ingen specifik mätning föreslogs. Granskning:

- `App.tsx`:s initiala render laddar strategiska scenen direkt (ingen separat splashfas).
- Första shoten (`01-startskarm`) tas efter `delay(3500)` ms, vilket är en fast väntetid i skriptet — inte en mätning av verklig laddningstid.
- Ingen statiskt-blockerande resurs finns på startsidan (ingen 3D-asset laddas före namn-overlayn).
- `NameEntryOverlay` renderar synkront när `economy.businessClass === null`.

Trolig förklaring: **3500 ms i scriptet var längre än nödvändigt**. Inget verkligt prestandaproblem har reproducerats. Om en mätning behövs måste skriptet läsa `performance.timing.loadEventEnd - navigationStart` eller lyssna på `load`-eventet i stället för fast delay. Flaggat men inte åtgärdat utan konkret reproduktion.
