# Sammanslagning efter runda 3 — 2026-12-09

**Status:** inget mergat till `main`. Alla grenar pushade. Väntar på Anders godkännande.

---

## Grenar i föreslagen hopslagnings-ordning

Listan går innersta först (minst beroenden). Varje gren är topografiskt oberoende av följande; ordningen är den som ger minst konflikter när de slås in i `main` en i taget.

### 1. `order-370a` — Rummen i Måltidens hus (D13a)
- D13a:s fem rum som scen bakom dialogen i `MaltidensHusDialog`.
- Nya filer: `frontend/src/strategic/scene/d13Rum.ts` (@ts-nocheck-port av Designs 45 KB), `frontend/src/strategic/knowledge/ui/MaltidensHusRoom.tsx`.
- Ändringar: `frontend/src/strategic/knowledge/ui/MaltidensHusDialog.tsx`, `frontend/src/strategic/ui/screens/screens.css` (+4 regler för `.nxs-q-with-room`).
- Innehåller också 360R, 360S, 360T, 360U, och CI-fix för 360S/T (ovan `main`).
- Rapport: `ORDER_370A_RAPPORT.md`.

### 2. `order-370c` — Evidensrad för förloppen i portföljen
- Bygger på 370a.
- §3 i ORDER 370C — evidensrad "Klarade N av M förlopp i {paviljong}" i portföljen.
- §1, §2, §4 i 370C flaggade som väntande på D13b (saknas).
- Rapport: `ORDER_370C_RAPPORT.md`.

### 3. `order-375` — Visual regression-rapport (376) + M1-M9 harness
- Bygger på 370c.
- Innehåller **ORDER 376**-rapporten (före/efter-HTML) och **ORDER 375**-rapporten (M1-M9 tabellen med 20 frön över full säsong).
- Nya filer: `documentation/architecture/order376-visual-regression/REPORT.html` + 6 CI-screenshots, `documentation/architecture/ORDER_375_RAPPORT.md`, `frontend/reports/order375/*.json` (rådata).
- Rapport: `ORDER_375_RAPPORT.md`, `ORDER_376_RAPPORT.md`.

### 4. `order-370b1` — Dagens vin: "lika långt"
- Bygger på 375.
- `strings.dagensVin.distance.same` byts från "samma" till "lika långt" (beslut 3 i ORDER 370).
- 1 fil ändrad: `frontend/src/content/nexusStrings.ts`.

### 5. `order-370b2` — Kunskapsstegen: stanna=behåll, guld-tak v1
- Bygger på 370b1.
- Besluten 1 och 2 i ORDER 370 — belöningen räknas direkt mot nådda steg. safeStep uppdateras automatiskt vid SAFE_STEPS-checkpoints.
- 2 filer ändrade: `frontend/src/strategic/simulation/reducer.ts`, nytt test `order370bKunskapsstegen.test.ts`.

### 6. `order-370b3` — Förloppet: kritiska steget färgas efter svaret
- Bygger på 370b2.
- `OrdningCard` döljer det kritiska stegets utseende tills insändning. Efter: mässingsram + "Kritiskt"-bricka.
- 3 filer: strings, `OrdningCard.tsx`, nytt test.

### 7. `order-370b4` — Menyvalet: resultatrad per menyrad
- Bygger på 370b3.
- `menuRowBreakdown(state, kind)` räknar antal och extra kr per menyrad. Rendering i `EveningAccountPanel` under "Menyraderna".
- 5 filer: strings, `menuRows.ts`, `EveningAccountPanel.tsx`, nytt test, 370b3-test-fixering.

### 8. `order-370b5` — Portföljen: "Ny"-rad som glider in
- Bygger på 370b4.
- Nya evidensrader markeras med "Ny"-bricka + 480 ms slide-in. `MARK_PORTFOLIO_SEEN` vid stängning.
- 5 filer: strings, `types.ts`, `reducer.ts`, `PortfolioScreen.tsx`, nytt test.

### 9. `order-376a` — Visual regression godkännanden + lit-window-fix
- Bygger på 375 (siblinggren till 370b-kedjan).
- Godkända baslinjer: roof-tegel-lunch, roof-tegel-morning, village-strategic-dinner.
- Fix: `eveningProgress` läser `harnessParams.period` i DEV så att `VillageWindows` renderar även när visual regression tvingar `period=dinner`.
- Nytt tal i balance.ts: `VILLAGE_EVENING.forcedDinnerMidpoint = 0.5`.
- 3 filer: `sim/clock.ts`, `sim/balance.ts`, `visualPoses.ts` + `scripts/visual-regression.mjs` (synkad kopia).

---

## Sammanslagnings-strategi (föreslag)

Två kedjor som båda går tillbaka till `order-375`:

**Kedja A (370B-spel):**
```
main ← order-370a ← order-370c ← order-375 ← order-370b1 ← order-370b2 ← order-370b3 ← order-370b4 ← order-370b5
```

**Kedja B (visual regression-fix):**
```
main ← order-370a ← order-370c ← order-375 ← order-376a
```

### Alternativ 1 — linjärt
Slå in i ordning: 370a → 370c → 375 → 370b1 → 370b2 → 370b3 → 370b4 → 370b5 → 376a.
Resultat: en linjär huvudgren. Sista git-tabellen blir ren.

### Alternativ 2 — behålla förgreningen
Gör en `--no-ff` merge av varje gren, vilket bevarar topografin. Historiken visar att 376a och 370b-kedjan var oberoende från 375.

### Rekommendation
Alternativ 1 (linjärt) är CLAUDE.md-kompatibelt — ordern säger "en gren per order, mergas tillbaka utan squash". Nio commits läggs över main i föreslagen ordning.

---

## Öppna följdfrågor för Anders innan merge

1. **Visual regression lit-window-dinner**: mäter R=235 vs godkänt R=245 efter min fix. Fönstret lyser nu bärnstensfärgat (var R=49 innan), men 7 punkter under den historiska baslinjen. Kan vara en Linux-Chromium vs macOS-Metal-platformsskillnad. Beslut: (a) lämna rött tills gap stängs, (b) vidga tolerans till ±10, (c) sätta till mätt värde R=235.
2. **Visual regression village-strategic-evening**: samma fix brightade också denna pose (R=63 vs godkänt R[3,15]). Tidigare mätning R=6 var baserad på buggen att `VillageWindows` gömdes. Beslut: (a) uppdatera intervall till R[60,66], (b) behålla den gamla.
3. **M4 i källaren och källaren-aw**: mentorn < mentornVinbar — pre-existerande sedan 350M. Egen följdorder för ladder-steg-kalibrering. Berör inte sammanslagningen men bör noteras.
4. **D13b-leveransen**: saknas i `documentation/leveranser/`. 370B-grenarna (b1–b5) följer besluten i ORDER 370 utan Designs underlag. När D13b landar kan ett uppföljningspass göras för utseendet (dra-släpp-kort, griffeltavla vid vagnen, menykort i vinbaren).

---

## Verifiering före merge

Varje gren bör köra:
- `npm run typecheck` grön.
- `npx vitest run` grön (modulo den visual regression-knutna variationen som alltid är "rapporterande, inte asserting").
- Visual regression-körningen för 376a förväntas lämna lit-window och evening röda tills besluten ovan fattas.

CI för 370b-grenarna och 376a bör också vara läst före merge.
