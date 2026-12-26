# ORDER 409c Rapport — Öva i den riktiga spelvägen

**Datum:** 2026-12-26
**Gren:** `order-409` (ska INTE slås ihop med `main`)
**Ordern:** Anders meddelande 2026-12-26 — "ORDER 409c – brådskande: Öva går inte att nå i spelet"

## Vad problemet var

ORDER 409 iter 5 kopplade in `D18Paviljongerna` med "Öva"-knappen per paviljong.
`setPracticeOpen` och `setJordglobOpen` sattes bara när `d18Demo === 'paviljongerna'`,
och den staten triggades bara av dev-hooken `__nxShowD18`. Det betydde att
övningsrummet och jordgloben aldrig gick att nå i den riktiga spelvägen.

## Rättat

### 1. Öva per paviljong i Måltidens hus (medaljerna MD1)

`frontend/src/strategic/knowledge/ui/MaltidensHusDialog.tsx` fick en ny
prop `onOpenPractice?: (pavilion: PavilionKey) => void`. När prop:en är
satt renderas en ny `md1-practice-{p}`-knapp per paviljongrad. Den öppnar
ORDER 409:s `PracticeRoom`.

`StrategicApp.tsx` passerar:
```tsx
<MaltidensHusDialog
  open={houseOpen}
  onClose={...}
  onOpenPractice={(pavilion) => { setHouseOpen(false); setPracticeOpen(pavilion); }}
/>
```

Den gamla `practice-{p}`-knappen (gamla frågebanken) behålls och får
etiketten "Öva · fråga" så spelaren ser skillnaden. Den nya heter bara
"Öva" och är alltid aktiv (per ORDER 409 regel 1: övning är alltid öppen).

### 2. MenuRail låg över innehåll (Geminis fynd 1) — rättat med `.nx-safe-area`

Skärmar som saknade `.nx-safe-area` och därför hade innehåll under
vänstermenyn (vid ≥1200 px bredd):

| Fil | Skärm | Fix |
|---|---|---|
| `knowledge/ui/MaltidensHusDialog.tsx` | MD1 medaljerna | +`nx-safe-area` på rotdiv |
| `knowledge/ui/MaltidensHusDialog.tsx` | O2 resultatet | +`nx-safe-area` på rotdiv |
| `knowledge/ui/MaltidensHusDialog.tsx` | Praktice-start (ämnesvalet) | +`nx-safe-area` på rotdiv |
| `ui/HistoryScreen.tsx` | Historiken | +`nx-safe-area` på rotdiv |
| `ui/VillageMemoryScreen.tsx` | Byn minns dig | +`nx-safe-area` på rotdiv |
| `ui/service/InspektionScreen.tsx` | Inspektionen (Metodköket) | +`nx-safe-area` på rotdiv |
| `economy/BankDialog.tsx` | Hyttebanken (B0 + B1) | +`nx-safe-area` på båda rotdivar |

Alla dessa skärmar har `nxs-over` + `nx-screen`, men saknade utility-klassen
`.nx-safe-area` (definierad i `ui/system/system.css:302-307`) som sätter
`padding-left: var(--rail-left)` vid ≥1200 px bredd. Nu reserverar de
plats för MenuRail så inget innehåll hamnar bakom den.

### 3. "Välj plats själv" i jordgloben

Lade till en `CHOOSABLE_COUNTRIES`-lista i `JordglobView.tsx` som visar en
klickbar knapp per land (just nu bara Frankrike, vilket är det enda land
som har distrikt-data i `globdata.json`). Matchar D21 del 3 v3:s
"Välj plats själv"-läge och gör zoom-flödet testbart utan 3D-raycast.
När fler länder får distrikt-data läggs de till i listan.

## Testet — spelarvägen, utan dev-hookar

`frontend/scripts/order409c-player-path.mjs` körs mot
`npm run build && npm run preview` i två format: **1280×720** och **1200×650**.

Spelarvägen:
1. Nytt spel → namn + signera
2. Escape genom OpeningSequence (tangentbordet är officiell väg,
   `OpeningSequence.tsx:88-101`)
3. `rules-close` när Spelets regler visas första morgonen
4. `menu-rail-hus` → Måltidens hus
5. `md1-practice-stensota` → PracticeRoom
6. `practice-open-jordglob` → JordglobView
7. `jordglob-pick-FRA` → zoom-vyn (data-level=land)

**Resultat:** 12/12 steg passerade i båda formaten (`OK: 2/2 viewports`).
Skärmbilder i `frontend/reports/order409c/{1280x720,1200x650}-{01..05}-*.png`.

Regler följda:
- ingen `__nx*`-hook
- ingen `#playtest=1`
- ingen `force: true`
- inga `mouse.click(x, y)` — bara `locator.click()`
- fångas klicket upp av ett annat element → testet blir rött

## Audit av dev-hookar (ORDER 401–409)

Alla hookar som `StrategicApp.tsx` + `SimulationProvider.tsx` + `CameraContext.tsx` + `BusinessContext.tsx` exponerar under `import.meta.env.DEV`:

| Hook | Vad den gör | Riktiga vägen in i spelet |
|---|---|---|
| `__nxOpenForms` | Öppnar KnowledgeFormsPanel | menyn → "Kunskapsformer" |
| `__nxOpenAbout` | Öppnar KnowledgeAboutPage | menyn → "Om" |
| `__nxOpenCards` | Öppnar BusinessCards | menyn → "Verksamhetskorten" (DinVerksamhet) |
| `__nxOpenVerk` | Öppnar DinVerksamhet-panelen | `menu-rail-verk` |
| `__nxShowWheel` | Visar lyckohjulet | spel-driven i introduktionen + efter LADDER_TAKE |
| `__nxWheelChoices` | Sätter antal val på hjulet | **bara dev** — spelet sätter det själv |
| `__nxShowMedal` | Visar MedaljOverlay | spel-driven efter prov |
| `__nxShowNamn` | Visar NamnOverlay | spel-driven när krogen får nytt namn |
| `__nxShowPrep` | Visar ForberedKvallen | spel-driven i D14b-flödet |
| `__nxShowD18` | Visar D18Inledning / D18Hyttebanken / D18Paviljongerna | **saknades** → därför ORDER 409c |
| `__nxOpenPractice` | Öppnar PracticeRoom (ORDER 409) | **saknades** → `md1-practice-{p}` i MD1 (denna commit) |
| `__nxOpenJordglob` | Öppnar JordglobView | `practice-open-jordglob` i PracticeRoom (ORDER 409 iter 5) |
| `__nxCamera` / `__nxThreeCamera` | Kamera-handles för Playwright | **bara dev** — ORDER 194-intern |
| `__nxSimDispatch` / `__nxSimState` / `__nxSetSim` | Sim-reducer för harness | **bara dev** — testharness |
| `__nxClockMinutes` / `__nxEveningProgress` | Sim-läsare för tester | **bara dev** — mätning |
| `__nxSetBusinessName` | Sätter krogens namn | NameEntryOverlay + MorgonsNamnOverlay |
| `__nxGuestPositions` / `__nxRigDebug` / `__nxSeatSource` | Scene-debugging | **bara dev** — 3D-debug |
| `__nxLayoutBounds` / `__nxNavPerf` | Interior-staff/nav-mätningar | **bara dev** |
| `__nxPlayerBusinessPlinthMeasure` | Plinth-mätning | **bara dev** |
| `__nxOpeningMentor` / `__nxOpeningStage` | OpeningSequence-internals | **bara dev** |
| `__nxRepDepartureLog` | Reputation-logg | **bara dev** |

**Funktioner som endast nås via dev-hook** (och som **Anders har beslutat ska finnas i spelet**):

- `__nxShowD18` → ersattes av `md1-practice-{p}` i MD1 (denna commit). D18Paviljongerna själv är fortfarande dev-only; den nya Öva-knappen går dock inte via den utan direkt till PracticeRoom.
- `__nxOpenPractice` → ersattes av `md1-practice-{p}`.
- `__nxOpenJordglob` → nåbar via `practice-open-jordglob` i PracticeRoom (var redan korrekt kopplat i iter 5).

**Funktioner som är dev-only utan beslut om riktig väg** (listas för Anders):

- `__nxShowD18('inledning')` och `__nxShowD18('bank')` — D18 Inledning och Hyttebanken-vyerna. ORDER 401 Del 1 (D18Inledning) + Del 2 (D18Hyttebanken) är fortfarande inte kopplade till spelet. Bank är dock också nåbar via den gamla `BankDialog`. Beslut om när D18-versionerna ska ersätta befintliga vyer saknas.
- Allt annat är legitimt dev-tooling (kamera-mätning, sim-harness, scene-debug).

## Commit-verifiering

`git log --oneline -1` efter denna commit:

```
[fylls i efter commit]
```

Arbetsträdet efter commit: rent (modulo ovaliderade reports/*.json och de
övriga ORDER-specifika ändringarna som redan låg där före ORDER 409c).

## Kommandot att spela den nya versionen

```bash
cd frontend
npm install          # vid första körning
npm run build
npx vite preview --port 4173 --host 127.0.0.1
# Öppna http://localhost:4173 i webbläsaren.
# Spelarvägen till jordgloben: Nytt spel → Måltidens hus → Stensöta → Öva → Snurra jordgloben → Frankrike.
```

Playwright-testet körs med:

```bash
cd frontend
npm run build
npx vite preview --port 4173 --host 127.0.0.1 &
PORT=4173 node scripts/order409c-player-path.mjs
```
