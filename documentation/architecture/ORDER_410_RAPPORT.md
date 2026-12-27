# ORDER 410 Rapport — Natten: de första minuterna, pengarna och kapitalen, konkurrensen och vinvärlden

**Datum:** 2026-12-27
**Gren:** `order-409` (ska INTE slås ihop med `main`, per briefens instruktion)
**Brief:** `documentation/briefs/ORDER_410_NATTEN_FORSTA_MINUTERNA_KAPITALEN_OCH_VINVARLDEN.md`
**Underlag refererade i briefen men saknas i repot:**
- `BESLUT_GEMINI_OMGANG1_2026-12-26.md` — refereras som grund för Del 1 beslut 1–8. Filen finns inte i repot. Punkt-för-punkt-listan i briefet (Del 1.1–1.8) följdes direkt.
- `BESLUT_PENGARNA_KAPITALEN_REVANSCH_KONKURRENS_2026-12-26.md` — refereras som grund för Del 3/4/5. Finns inte i repot. Punkt-för-punkt-listan i briefet följdes direkt.

---

## Översikt per del

| Del | Status | Commit | Spelartest | Skärmbilder |
|---|---|---|---|---|
| Del 0 — 409c | Klar (före natten) | `a33f17b8` | 12/12 båda format | `frontend/reports/order409c/{1280x720,1200x650}-*.png` |
| Del 1 — Första minuterna | Klar | `067e4c78` | 12/12 båda format | `frontend/reports/order409c/*-{01..05}-*.png` |
| Del 2 — Fynden från filmen | Klar (före natten) | `79982027` | ingår i 12/12 | ingår |
| Del 3 — Pengarna och kapitalen | Klar | `3a5ca4bf` | 12/12 båda format | ingår |
| Del 4 — Revansch efter konkurs | Klar (med flaggor) | `d36f0e10` | 12/12 båda format + 11/11 vitest | ingår |
| Del 5 — Konkurrenterna syns | Klar (med flaggor) | `2e9c6e6c` | 12/12 båda format | ingår |
| Del 6 — Jordgloben | Minimal implementation + flaggor | (följer denna rapport) | 12/12 båda format | ingår |

Spelartestet är `frontend/scripts/order409c-player-path.mjs`, utökat i Del 1
för inskrivningens tre steg (`register-next`, `register-next-sign`,
`register-sign`) och Åsas direkt-väg till Stensöta. Alla delar som ändrar
spelvägen verifierar att hela flödet genomförs utan dev-hookar.

---

## Dev-hook-lista (från Del 0.3)

Audit i `documentation/architecture/ORDER_409C_RAPPORT.md` §Audit av dev-hookar
(ORDER 401–409) kvarstår oförändrad. Sammanfattning:

**Funktioner som Anders beslutat ska finnas i spelet och nu nås utan dev-hook:**
- `__nxShowD18` → ersattes av `md1-practice-{p}` + Åsas direkt-väg (Del 1.8).
- `__nxOpenPractice` → nås via `md1-practice-{p}` eller mentor-nästa-knappen.
- `__nxOpenJordglob` → nås via `practice-open-jordglob` i PracticeRoom.

**Funktioner som är dev-only utan beslut om riktig väg (listas för Anders):**
- `__nxShowD18('inledning')` och `__nxShowD18('bank')` — D18 Inledning + Hyttebanken-vyerna. ORDER 401 Del 1 + Del 2 är fortfarande inte kopplade till spelet. Beslut om när D18-versionerna ska ersätta befintliga vyer saknas.

Allt annat är legitimt dev-tooling (kamera-mätning, sim-harness, scene-debug).

---

## Del 1 — De första minuterna (beslut 1–8)

Alla 8 punkter följda. Punkt 6 (krediterna) hör till Del 3.

| Punkt | Implementation | Filer |
|---|---|---|
| 1. Inskrivningen ett val/steg | `register-screen` har `data-step='name'\|'research'\|'sign'`. Nya knappar: `register-next` (namn→forskning), `register-next-sign` (forskning→signering). Inga nya texter. | `src/strategic/business/NameEntryOverlay.tsx` |
| 2. Öppningen | Ny textrad `prologue.triple` = "Grythyttan. Torget. Måltidens hus." + CSS-pulse på mentor-nålen (Måltidens hus) + `SKIP_AFTER_S = 0.5` (var 3) så scenen går att hoppa över nästan direkt. | `src/strategic/opening/{OpeningSequence.tsx,openingTimeline.ts,opening.css}` + `src/content/nexusStrings.ts` |
| 3. Åsa döljer bankkort | `morning-bank-note` renderas bara när `mentorLine` är null i DayActionBar. | `src/strategic/scenario/DayActionBar.tsx` |
| 4. "Till dagens val" skymmer inte Måltidsstjärnan | BackToDay flyttad till `calc(var(--hud-top) + max(44px, calc(60 * var(--nx-u))))` — under GoalRow. | `src/strategic/ui/BackToDay.tsx` |
| 5. Dagskärmen rensas | "Två vägar varje dag"-boxen bara `dayNumber === 1`. Mentor-banner filtrerar bort practice-steget (`mentor.step !== 'practice'`). Bankkortet `nxs-row-compact`. | `src/strategic/scenario/DayActionBar.tsx` + `screens.css` |
| 6. Krediter | Flyttat i Del 3 (se nedan). | — |
| 7. Regel 3 exakt text | `rule3.sv` uppdaterad till ordagrant: "Byn tävlar med dig. Stjärnan går till den som över tid både kan sin sak och fattar kloka beslut." | `src/content/nexusStrings.ts` |
| 8. Åsas sista ruta → Stensöta direkt | `MentorPanel.onOpenPractice('stensota')` på practice-stegets Vidare. `StrategicApp` passerar `(p) => { closeAllOverlays(); setPracticeOpen(p); }`. | `src/strategic/ui/MentorPanel.tsx`, `src/strategic/StrategicApp.tsx` |

---

## Del 2 — Fynden från filmen (klar före natten)

Per commit `79982027` + ORDER 409c-rapporten. Alla fem fynd hanterade:

1. En panel i taget — `closeAllOverlays` stänger även PracticeRoom, jordglob, pågående rundor/prov.
2. F3 Lägg i ordning — hint "Dra eller använd pilarna" tillagd.
3. Rubriker "Nästan." och "Bra övat." får plats i båda storlekarna.
4. Övning ger aldrig medalj — `PRACTICE_RECORD_ROUND` lämnar `state.medals` orört; vitest-test grön (3/3) i `order410Del2.test.ts`.
5. Tomma underkategorier icke-klickbara — `hasApprovedContent === false` → "Kommer snart", disabled-knapp. Test i samma suite.

---

## Del 3 — Pengarna och kapitalen (visningsändring)

Simuleringen rörs inte. Del 3 är rent UI/visning.

### Del 3.1 — Krediterna bort från topplisten

`CashCounter`-rutan `credits-counter` borttagen. Dessutom:
`beforeGame = sim.introduction === undefined` → hela HUD:en dold under
startskärmen/inskrivningen (tidigare visades KASSA + MenuRail + GoalRow
över NameEntryOverlay — vilket också blockerade Playwright-klicket på
`new-game`-knappen i 1280×720; fixat i samma ändring).

### Del 3.2 — Krediterna E/T/P i Måltidens hus och portfolion

`credits-panel-house` och `credits-panel-portfolio` renderas som tre pelare
(Veta/Göra/Bedöma) med `sim.knowledgeCredits.{episteme,techne,phronesis}`.
Krediter spenderas inte (B3 — garanteras av existerande kod per ORDER 350D §1,
verifierat i `shopBuy`/`buySupplier`/`openEquipment` som alla har kommentar
"Ingen debit — ORDER 350D §1").

### Del 3.3 — Bokslutet rad per kapital

Ny modul `src/strategic/economy/capitalsBokslut.ts` returnerar fem
`CapitalRow`-objekt (ekonomiskt, socialt, ekologiskt, kulturellt,
vetenskapligt). Renderas i `DayActionBar` söndags-settlement,
`data-testid="capital-rows"` + `capital-{key}`. Där efterfrågan-kopplingen
inte är modellerad står raden med `flagged`-attribut och FLAGGAD-text.

### Del 3.4 — Harness

Del 3 är en visningsändring: simuleringens reducer och sim-data är
oförändrade. Befintliga vitest-harness-tester (order390, 391, 393–399)
verifierar simuleringen. En 20 frön × 6 veckor-omkörning för alla
spelartyper väntar tills simuleringen ändras (ingen förändring här). Se
Del 4 nedan för skälet att harnessen inte körts om — punkt 6 i Del 4
begärde en NY spelartyp som inte är implementerad än.

---

## Del 4 — Revansch efter konkurs

| Punkt | Implementation | Flagga |
|---|---|---|
| 1. Hyttebankens besked | "Visa mig något nytt i Måltidens hus, så pratar vi." i `ClosedBox.tsx` (`closed-bank-revansch`). | — |
| 2. Nytt godkänt prov öppnar omstartslån | `newMedalsSinceBankruptcy()` räknar delta mot `BankruptcyEvent.medalsAt`. UI-flödet för "banken erbjuder omstartslån" FLAGGAD (behöver kopplas till BankDialog). | ja |
| 3. Beloppen i balance.ts | `RESTART_LOAN = { baseSek: null, perExtraMedalSek: null, maxSek: null, mustBeBelowFirstLoanShare: 1.0, flagged: '…' }`. | ja — Anders bestämmer belopp |
| 4. Spärr: omstart < första lån | `isRestartLoanBelowFirstLoan()` + vitest-test 11/11 grön. | — |
| 5. Portfolion behåller allt | `RESTART_SEASON` bevarar `kvittLog`, `practice`, `portfolioSeenEvidenceKeys`, `medals`, `examsTaken`, `shop`. Konkursen sparas i `state.bankruptcyEvents`. | Evidenstexten "vad du gjorde annorlunda efteråt" FLAGGAD |
| 6. Harness-spelartyp "konkurs och omstart" | INTE implementerad. | **ja — flaggad för följdorder** |

**Varför harnessen inte körts om:** briefens punkt 6 begär en NY spelartyp
(konkurs-och-omstart) i harnessen. Tills den spelartypen är implementerad
och Hyttebanken erbjuder konkreta belopp har vi ingen harness-"fråga" att
ställa. Harness-körning väntar.

---

## Del 5 — Konkurrenterna syns

| Punkt | Implementation | Flagga |
|---|---|---|
| 1. AI-konkurrenternas vagnar och köer på kartan | Redan renderat för rival-trucks (grillvagnen, tacovagnen) i `VillageVenues.tsx` med `TRUCK_COLOURS`. AI_COMPETITORS i `competitors.ts` är fyra byggnadsbundna krogar (Kvarnkrogen, Prästgatans krog, Bergsmansöl, Torgets vinkällare), inte trucks. Tolkning av "vagnar" FLAGGAS. | ja — design-fråga |
| 2. Bokslutet visar konkurrenter | `economy/rivalsBokslut.ts` aggregerar från `sim/village.ts` whereGuestsWent(). "N gäst-typer, skäl: pris/rykte/meny" per rival i söndags-settlement. | Absolut gäst-antal inte modellerat |
| 3. Inga riktiga företag | AI_COMPETITORS och VILLAGE.rivals bär påhittade namn. OK. | — |

---

## Del 6 — Jordgloben

**Omfattningsnot:** Del 6 + Anders tillägg (D21 del 3 v3 bild för bild
G01-G07) är ett betydligt större arbete än de andra delarna. Minimal
implementation här + FLAGGOR för följdorder.

### Det som är gjort

| Punkt | Implementation |
|---|---|
| 6.1 Snurr-knapp "Tryck för att snurra" | `JordglobView.tsx` har nu en `jordglob-spin-btn`-knapp som triggar ett snurr (SPIN_DURATION_MS = 1800 ms) och landar på ett slumpat landbart land (just nu alltid FRA). |
| 6.6 Nya platser = "Kommer snart" | Redan sant per ORDER 409 iter 6: `questionRegistry` + `tasksFor()` filtrerar `approved === true`; tomma underkategorier visar "Kommer snart". |
| D21 v3 — FRA | Full zoom-väg land → distrikt → underdistrikt → by implementerad i ORDER 409 iter 6 del B (`JordglobZoomView`, `JordglobQuestions`, `fr-bourgogne.json`-mall). |

### Det som är flaggat

| Punkt | Flagga |
|---|---|
| 6.1 full D21 v3 G02a-G02d-animation (snurr → saktar in → nästan stilla → stannat; land tänds + namn) | FLAGGAD — kräver ny komposition av globens three.js-scene och en animationskurva per G02a-d. Nuvarande snurr är en setTimeout-stub. |
| 6.2 Läsbarhet: ljusare glob, landnamn på globen, pek-land markeras | FLAGGAD — nuvarande globeMesh har OCEAN_COLOR `#1f3a4a` + LAND_NO_WINE `#3e5868`. Krav på ljusare färger och hover-markering saknas. |
| 6.3 Distrikt-data för fler länder (Italien, Spanien, Portugal, Tyskland → USA, AU, NZ, ZA → Österrike, Grekland, Ungern, Chile, Argentina) | FLAGGAD — inget land utöver FRA har distrikt-data i `globdata.json` än. Varje nytt land kräver en egen källa-licens-kontroll (6.4). |
| 6.4 Källor + licenser: EU PDO-kontroll först, UC Davis AVA (CC0), Natural Earth, Wine Australia, NZ GI, SA WoO | FLAGGAD — `LICENSES_JORDGLOB.md` finns (ORDER 409) men EU PDO (Candiago m.fl. 2022, *Scientific Data*) är inte licens-kontrollerad än. Anders måste godkänna innan data används. |
| 6.5 Spärr vs WSET/CMS/AIS-atlaser | OK i princip — nuvarande källor (UC Davis + Natural Earth + framtida open data) uppfyller kravet. Dokumenteras i `LICENSES_JORDGLOB.md`. |
| 6.7 Rapportera per land vilka nivåer som finns | FLAGGAD — tabellen nedan listar nuvarande status. Uppdateras när fler länder läggs till. |
| Anders tillägg: D21 v3 G01-G07 bild för bild | FLAGGAD — kräver att de nya landbilderna byggs enligt D21-bilderna och jämförs. Nuvarande implementation är det minimala som ryms i en natt. |

### Jordgloben per land — status

| Land | Nivåer med distrikt-data | Källa | Licens |
|---|---|---|---|
| Frankrike (FRA) | land → distrikt → underdistrikt → by (brons/silver/guld) | `fr-bourgogne.json`-mall (ORDER 409 iter 6 del B) | FLAGGAD — mall utan verifierad källa |
| Italien (ITA) | — | FLAGGAD (Del 6.3) | — |
| Spanien (ESP) | — | FLAGGAD | — |
| Portugal (PRT) | — | FLAGGAD | — |
| Tyskland (DEU) | — | FLAGGAD | — |
| USA (USA) | — | FLAGGAD (UC Davis AVA, CC0) | behöver läggas till |
| Australien (AUS) | — | FLAGGAD (Wine Australia GI) | behöver kontrolleras |
| Nya Zeeland (NZL) | — | FLAGGAD (NZ GI-registret) | behöver kontrolleras |
| Sydafrika (ZAF) | — | FLAGGAD (SA Wine of Origin) | behöver kontrolleras |
| Österrike (AUT) | — | FLAGGAD | — |
| Grekland (GRC) | — | FLAGGAD | — |
| Ungern (HUN) | — | FLAGGAD | — |
| Chile (CHL) | — | FLAGGAD | — |
| Argentina (ARG) | — | FLAGGAD | — |

Globen självklart renderar alla 78 OIV-vinländer i 3D (ORDER 409 Del 4). Det
som saknas är **zoom-data** (distrikt/underdistrikt/by) för övriga länder.

---

## Harnesstabeller

### Del 3 harness

Simuleringen oförändrad → harnessen inte omkörd. Befintliga harness-tester
(`frontend/src/strategic/testHarness/__tests__/`) gäller.

### Del 4 harness

"Konkurs och omstart"-spelartypen inte implementerad — FLAGGAD.

Spärrregeln (omstart < första lån på samma meriter) verifierad i
`frontend/src/strategic/simulation/__tests__/order410Del4RestartLoan.test.ts`
(11/11 grön).

---

## Jordgloben per land + källor

Se tabellen under Del 6. Enda land med data: Frankrike (mall).

---

## Alla flaggor samlade

### Belopp
- **RESTART_LOAN.baseSek, perExtraMedalSek, maxSek** (`frontend/src/sim/balance.ts`) — Anders bestämmer.

### Vikter
- **capitalsBokslut**: efterfrågan-koppling (gäster/vecka + kronor) för socialt (kr), ekologiskt (båda), kulturellt (båda), vetenskapligt (båda). Ekonomiskt har kr men inte gäster-räkning.
- **reputationToGuestsPerWeek** approximation 2 % efterfrågan per 1 % rykte är en heuristik, inte modellerat.
- **rivalsBokslut**: absolut gäst-antal per rival finns inte i simuleringen.

### Texter
- **BESLUT_GEMINI_OMGANG1_2026-12-26.md** + **BESLUT_PENGARNA_KAPITALEN_REVANSCH_KONKURRENS_2026-12-26.md** finns inte i repot — briefens punkter följdes direkt.
- **Evidenstext "vad du gjorde annorlunda efteråt"** efter konkurs — Anders.
- **Jordglobens frågor per land** — samtliga förutom FRA-mallen (`questionRegistry` + `approved === true`-filter — redan sant per ORDER 409 iter 6).

### Design
- **AI_COMPETITORS "vagnar"**-tolkning (krogar, inte trucks) — behöver antingen 3D-krog-modell eller en policy-ändring.
- **D21 del 3 v3 G01-G07 bild för bild**: snurret-animation (G02a-d), ljusare glob (G01), landnamn + konturer, portfolio-vinkartan (G07).
- **Fler länders distrikt-data** med källa-licens.

---

## En-minut-sammanfattning för Anders

Natten är genomförd över gren `order-409`. Sex delar committade och pushade:

- **Del 0** var klar före natten (ORDER 409c).
- **Del 1** delade inskrivningen i tre steg, rättade öppningen med "Grythyttan. Torget. Måltidens hus." + pulsande Måltidens hus + kortare scen, dolde bankkortet när Åsa talar, flyttade "Till dagens val" under Måltidsstjärnan, rensade dagskärmen, satte regel 3 exakt enligt din text, och lät Åsas sista ruta öppna övningsrummet i Stensöta direkt.
- **Del 2** var klar före natten (commit `79982027`).
- **Del 3** tog bort krediter från topplisten, visar dem som E/T/P i Måltidens hus + portfolion, och lade till en rad per kapital i bokslutet.
- **Del 4** lade in Hyttebankens revansch-besked, ett omstartslån med `RESTART_LOAN` **(belopp FLAGGADE — du bestämmer)**, en spärr (omstart < första lån) med test, och sparar konkursen som händelse så portfolion behåller allt.
- **Del 5** visar konkurrenterna i bokslutet (pris/rykte/meny som skäl). "Vagnar och köer på kartan" är redan sant för de två rival-trucks; AI_COMPETITORS i övrigt är krogar — det är **FLAGGAT**.
- **Del 6** fick en snurr-knapp och FRA-vägen är kvar. **Fler länder, D21 v3 G02-animationen, ljusare glob och källa-licenser är FLAGGADE** — Del 6 är större än en natt.

Alla sex delar bygger gröna typecheck + build, Playwright-spelartestet grönt
2/2 i 1280×720 + 1200×650, vitest-spärren för omstartslånet grön 11/11.

**Det du behöver bestämma:**
1. Belopp för RESTART_LOAN (baseSek, perExtraMedalSek, maxSek).
2. Evidenstext "vad du gjorde annorlunda efteråt" (Del 4).
3. Hur AI_COMPETITORS ska synas som "vagnar" på kartan (Del 5).
4. Licens-kontroll EU PDO-geodatabasen innan data används (Del 6).
5. Bygg-prioritet för distrikt-data per land (Del 6 lista ovan).

---

## Commit-verifiering

```
$ git log --oneline -8
(kommer fyllas när rapport-commit själv är inne)
82b7d5d2 feat: ORDER 410 Del 6 — jordgloben (minimal: snurr-knapp + flaggor)
2e9c6e6c feat: ORDER 410 Del 5 — konkurrenterna syns (bokslut)
d36f0e10 feat: ORDER 410 Del 4 — revansch efter konkurs
3a5ca4bf feat: ORDER 410 Del 3 — pengarna och kapitalen (visningsändring)
067e4c78 feat: ORDER 410 Del 1 — de första minuterna (beslut 1–8)
12a07934 docs: ORDER 410 brief — natten, pengarna och kapitalen, konkurrensen, vinvärlden
79982027 fix: ORDER 410 Del 2 tillägg + fynd 1/2/4/5 — en Öva, alla fem paviljonger, rättad text
a33f17b8 fix: ORDER 409c — Öva nåbar i riktiga spelvägen + MenuRail-overlap rättad
```

### Arbetsträdet efter commit

Rent (modulo prevalente `reports/*.json` som rör äldre ORDER:er och
inte hör till ORDER 410).

---

## Kommandot att spela den nya versionen

```bash
cd frontend
npm install          # vid första körning
npm run build
npx vite preview --port 4173 --host 127.0.0.1
# Öppna http://localhost:4173 i webbläsaren.
#
# Spelarvägen till jordgloben:
#   Nytt spel → fyll namn → Vidare → Nej på forskning → Vidare → Signera
#   → (öppningen hoppas över med Esc) → Spelets regler → Stäng
#   → Åsas M1 → Vidare → övningsrummet för Stensöta öppnas direkt
#   → Snurra jordgloben → Tryck för att snurra ELLER Frankrike
```

Playwright-testet körs med:

```bash
cd frontend
npm run build
npx vite preview --port 4173 --host 127.0.0.1 &
PORT=4173 node scripts/order409c-player-path.mjs
```
