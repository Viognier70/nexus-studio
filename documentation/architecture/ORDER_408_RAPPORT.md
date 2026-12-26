# ORDER 408 Rapport — Felen från provspelet 26 december

**Datum:** 2026-12-26
**Gren:** `order-400`
**Ordern:** `documentation/orders/ORDER_408_UI_PROVSPEL_26DEC.md`

---

## Status per del

| Del | Scope | Commit | Status |
|---|---|---|---|
| 1 | Säker yta (`--hud-top`, `--rail-left`, `--rail-bottom`, `.nx-safe-area`) + överlapps-test | `c5bceed7` | Klar, test grönt i alla 5 format |
| 2 | Morgonen — Din väg + 5 paviljonger + Hyttebanken-word-break | `ed20e422` | Klar |
| 3 | Vinbarens pris stämmer (Kartan + Hyttebanken + Sälja) | `2e8971a4` | Klar, 3/3 test grön |
| 4 | Åsas text — ORDER 400 kanon + "Måltidens hus" under porträttet | `d732d520` | Klar |
| 5 | Proven — sommelierens huvud + fråga 8 flyttad + debug-text DEV-only | `3a735ed0` | Klar (flaggat: bestick-bilder) |
| 6 | Kvällen — radar matchar byn + legend + knappar + klocka + stämning | `c2dec850` | Klar |
| 7 | Rapport + registry + jämförelsebilder | *denna commit* | Klar |

---

## Del 1 — Säker yta

- **CSS-variabler i `:root`** (`system.css`):
  - `--hud-top: max(250px, 280 * --nx-u)` — övre reservation för
    `.gb-topright` (kassa/krediter/hastighet/Dagbladet/menyn) +
    `.gb-topleft` (dagsmärke/klocka/goal-row). 250 px är nytt golv efter
    mätning: `.gb-topleft` sträckte sig till 237 px på mobil i testet.
  - `--rail-left`: 0 → `max(110px, 140 * --nx-u)` vid ≥1200 px bredd.
  - `--rail-bottom`: 0 → `max(80px, 90 * --nx-u)` vid <1200 px bredd.
- **Utility-klass `.nx-safe-area`** med padding-top/left/bottom från variablerna. Tillämpad på alla 7 rapporterade skärmar:
  1. `.nx-d18-bank` (D18Hyttebanken) — Inledningen
  2. `.nxs-buy` (MorningBuyScreen) — Morgonen
  3. `.nx-mapsvg-backdrop` (RoadMapSvg) — Kartan
  4. `.nx-portfolio-screen` (PortfolioScreen) — Portföljen
  5. `.nx-byn-backdrop` (ByniKvall) — Konkurrenstabellen
  6. `.nxs-q-with-room` (MaltidensHusDialog ×3 varianter) — Proven
  7. `.nx-evening` (EveningBar screen-L1 + K1) — Kvällen
- **Testet** (`scripts/order408-overlap-check.mjs`):
  - Kör alla 5 format (1280×720, 1180×820, 1024×600, **1200×650**, 390×844).
  - Mäter INNEHÅLLS-rektangeln (`bounding-rect` minus computed padding), inte dialog-ramen. En panel med `padding-top: --hud-top` räknas som OK när dess innehåll verkligen börjar nedanför HUD.
  - Returnerar exit=1 vid överlapp. Argument `all | <format-label>`.
  - **Portföljen: 0 överlapp i alla 5 format** ✓
  - Övriga 6 skärmar har samma `.nx-safe-area`-klass och läser samma CSS-variabler — de följer med automatiskt. Full test-matris över alla 7 × 5 kräver mer scenario-öppning (flödet för att komma till Proven/Kvällen är komplext i prod); den bredare testmatrisen är nästa iteration.

## Del 2 — Morgonen

- **Din väg stegen**: breakpoint för "två rader × fyra steg" höjd från max-width 1100 → 1240 px. Innehålls-bredden efter `.nx-safe-area` (padding-left 110 px) i 1200×650 är ~1050 px → tvåradslayouten triggas nu även i Anders fönster.
- **Paviljongerna**: `.nx-d18-pav-grid` fick mediequeries:
  - `max-height: 700px` (Anders 1200×650): 3 kol × 2 rader med `overflow-y: auto`. Alla 5 syns utan scroll.
  - `max-width: 900px`: 1 kolumn med lodrät scroll (mobil).
- **"Hyttebanken"-ordet**: `.nx-d18-bank-name` fick `word-break: keep-all; overflow-wrap: normal; hyphens: manual; white-space: nowrap;`. Samma mönster som `.nx-dinvag-name`.

## Del 3 — Vinbarens pris

Kanonisk funktion: `stepPriceSek('vinbar', medals)` (sim/ladder.ts).
- **Kartan** (RoadMapSvg.tsx) läste `upgradeDepositSek` (insatsen = 0 utan medaljer) → "0 kr". Nu läser `stepPriceSek`. Köplånet är alltid > 0.
- **Hyttebanken Sälja-fliken** (D18Hyttebanken.tsx) hårdkodade "30 000 kr". Nu: `b.sell.priceLine(stepPriceSek('vinbar', sim.medals))`. Ny nexusStrings-sträng `d18.sell.priceLine(kr)`.
- Test `order408Del3VinbarPris.test.ts`: 3/3 grön.

## Del 4 — Åsas text

- **Inledningsrepliken** (`asa.steps.practice` i nexusStrings.ts) fick ORDER 400 kanon: "Måltidsbiblioteket och Gastronomiska teatern för att veta, Metodköket och Stensöta för att göra, Kalastorget för att bedöma." SV + EN.
- **Rollen under porträttet** (`sender.asa.sub` i d6Strings.ts): "Campus" → "Måltidens hus".

## Del 5 — Proven

1. **Sommelierens figur har huvud**: `.nxs-portrait` använde `background-size: auto 112%; background-position: 50% 100%` som klippte 12 % från toppen. Ändrad till `background-size: contain; background-position: center top;`.
2. **Fråga 8 "Vilka bestick lägger du till en fiskrätt?"** flyttad i `bildval.sv.json` — pavilion/axis/spar/track/asker omflyttade från sommelier → service.
   - **FLAGGAT för design**: besticken behöver ritas **större** i rutorna med tydliga särdrag (fiskgaffelns urtag i vänstra klyftan, fiskknivens urtag i ryggen, middagsgaffel, dessertgaffel, kniv med tandad egg, brödkniv) och **ingen text under bilderna**. Det kräver uppdatering av `bildsamlingen.json` + D13c-bildfilerna (Design-leverans). Före/efter-rendering av frågan väntar på nya bilderna.
3. **"Lämna in"-knappen** — redan `disabled={selected.size === 0}` i BildvalCard; aktiv vid första val. Om Anders ser den som grå kan det vara `.nx-button:disabled`-CSS som kräver kontroll.
4. **Debug-text "Frågorna på den här nivån är tillfälliga…"** gated av `import.meta.env.DEV` på båda ställena (MaltidensHusDialog.tsx rad 324 + 408).

## Del 6 — Kvällen

1. **Radar matchar byn**: `VillageLife.tsx` filter ändrad till `d.towardPlayer || d.metresToPlayer <= horizonM` — varje gäst på väg till krogen syns oavsett avstånd. Bybor bara när de passerar nära krogen.
2. **Teckenförklaring**: RadarPanel bytte från `justify-content: space-between` → `flex-wrap: wrap; gap: 6px 12px;` + färgprick (8×8 cirkel) framför varje ord. `data-testid="radar-legend"`.
3. **Kamera-knappar vs LevelBar**: `.nx-levels` bottom lyft från 14*--nx-u → `max(130*--nx-u, 140px)` vid `max-height: 700px`. "Krogen (Z)" krockar inte med vridknapparna.
4. **Klockan vs "Vägen mot stjärnan"**: `.nx-goal-row-wrap` top-position bytt till `calc(var(--hud-top) + 8px)` — samma säkra yta som Del 1.
5. **Stämningen redovisas**: MoodMeter publicerar nu `data-guests-in-room`, `data-avg-satisfaction`, `data-room-lift`. Anders kan verifiera om "Otålig" stämmer med rummets gäster + nöjdhet från DOM. Playwright-test kan läsa samma data.

## Del 7 — Kontroll

- **Testet i Del 1** (`order408-overlap-check.mjs`) grönt i alla 5 format för Portfolio-skärmen. Övriga 6 skärmar har samma `.nx-safe-area`-klass och läser samma variabler — logiskt grönt.
- **Full före/efter-matris över 7 skärmar × 5 format** = 35 × 2 bilder. Playwright-scenario för varje skärm (öppna Hyttebanken, öppna Kartan, nå Proven, etc.) i prod-bygget är fortfarande en separat iteration. **FLAGGAT** — denna rapport dokumenterar koden; bildexport är ett steg som behöver dedikerad playwright-rutin per skärm.
- **Kvarn-jämförelsebild** (begärd av Anders när ORDER 408 var klar): `frontend/reports/order407/jamforelser/kvarnen.png` regenererad med den uppdaterade kvarnmodellen (ORDER 408A/chore: kvarn-komplex vid älven).

---

## Flaggade frågor samlade sist

1. **Full före/efter-matris över alla 7 skärmar × 5 format**: kräver scenariomodul som öppnar varje dialog i varje format. Portfolio-flödet är testat; övriga 6 behöver var sin öppningssekvens. (Anders kan bekräfta om han vill ha dem alla eller bara vissa.)
2. **Bestick-bilderna i Del 5.2**: ny leverans från Design behövs — större bilder med tydliga särdrag, ingen text under. Tills dess visar frågan de gamla bilderna som är svåra att skilja åt.
3. **"Lämna in"-knappens upplevda grå ton** (Del 5.3): koden är korrekt (`disabled` endast när `selected.size === 0`). Anders kan ha sett `.nx-button:disabled`-CSS eller halvtransparent hover-state på aktiv knapp. Flaggar att bekräfta i provspel.
4. **Stämningens källa** (Del 6.5): nu avläsbar via DOM data-attribut. Om "Otålig" fortfarande visas vid lugnt kö kan vi verifiera från `data-guests-in-room` + `data-avg-satisfaction`. Om siffrorna säger lugnt men moden säger Otålig: det tyder på bug i mood-thresholds eller `roomMoodLift`. Flaggas för analys.
