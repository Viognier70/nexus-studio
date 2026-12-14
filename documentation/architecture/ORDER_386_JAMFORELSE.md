# ORDER 386 forts. — min bild bredvid Designs kontrollbild

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-386`
**Datum:** 2026-12-14

Varje rad är ett delavsnitt. Vänster kolumn = Designs kontrollbild (från `documentation/leveranser/.../kontrollbilder/1280x720/`). Höger kolumn = min bild (från `frontend/reports/order386/`).

## C2 Kartan

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d15-resan-uppat/kontrollbilder/1280x720/02-c2-kartan.png) | ![](../../frontend/reports/order386/v3-c2-kartan-1280x720.png) |

**Hur min bild tar in Designs arbete:** `src/strategic/ui/mapSvg.ts` är ordagrant kopierad från Designs prototyp `D15 - Resan uppat.dc.html` (`mapSvg()`). Etikett-overlay följer `renderVals.mapLabels` (Måltidens hus med "Du är här", Kunskapsvägen, Genvägen, Foodtruck med "Din", Vinbar som mörk siluett med "Nästa steg" + krav, tre "?", Stjärnkrogen). Vinbarens krav (`2 silvermedaljer och {cost} kr`) hämtas från `upgradeDepositSek('vinbar', medals)`.

Jag ritar inte om Designs karta — jag använder dess SVG direkt. "Vägen mot stjärnan" rubriken finns en gång (i Designs SVG längst upp vänster). Inga texter över träden eftersom labels positioneras enligt Designs koordinater.

## C3 Målraden och verksamhetskorten

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d15-resan-uppat/kontrollbilder/1280x720/03-c3-malraden-och-korten.png) | ![](../../frontend/reports/order386/v3-c3-verk-value-tab.png) |

**Fixerat:**
- "kr kr"-buggen är borta. `n()` returnerar bara siffran; strängen `goal.row` lägger till " kr".
- Värdet är nu aldrig lägre än tillgångarna: `businessValue(state).totalSek = Math.max(Math.max(0, state.cash), assetsSek + goodwillSek)`.
- Nästa steg visas som **mörk siluett** (filter: brightness 0.35, sepia) med krav + pris från `balance.ts` (`upgradeDepositSek`, `classSpec.requirements`).
- Steget **efter nästa** visas som "?" baksida (A1).
- Stäng-knappen är i spelstil (`.nx-btn-ghost-game`).

## C4 Lyckohjulet

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d15-resan-uppat/kontrollbilder/1280x720/04-c4-hjulet-svensk-grill.png) | ![](../../frontend/reports/order386/v3-c4-hjulet-avgor.png) |

**Hur min bild tar in Designs arbete:** `src/strategic/ui/wheelSvg.ts` är ordagrant kopierad från Designs prototyp `wheelSvg(sel)`-funktion. Samma 23 fält (CZ-arrayen), samma färgpalett (CZCOL), samma spelbara kök (PLAYABLE). Texten vänd via samma `rotate(am ± 90)`-trick. Pilen överst, mörk mitt-cirkel med gyllene punkt.

Sidopanelen följer Designs renderVals.wheel: landad-rutan (kicker + namn + primär-knapp), tre lägen staplade, modeNote, och listan med symbol + namn + "kommer" för icke-spelbara. Spelbara har klickbar-kant i Välj fritt-läget.

Rubriken följer läget: "Välj fritt" / "Hjulet avgör" / "Snurra igen eller välj mellan två" ur `strings.d15.wheel`.

Alla knappar är `.nx-btn-primary-game` eller `.nx-btn-ghost-game` — varmt papper med guldkant, inga grå standardknappar.

## Städning av D14a-morgonen

Per samma order:
- **"Din väg" dubblett tagen bort.** DinVagButton från rubrikraden är avmonterad. Bara `<DinVag sim={sim} />` i rummets kolumn står kvar.
- **"Rummet och personalen"-knappen tagen bort** från D14a-morgonens footer. Verksamhetens flikar (Laget/Platsen/Utrustningen) nås nu via menyraden-knappen "Din verksamhet" (D15 §C3).

## Vad som används direkt från Designs prototyp

| Fil | Källa i prototypen |
|---|---|
| `src/strategic/ui/mapSvg.ts` | `D15 - Resan uppat.dc.html` → `mapSvg()` |
| `src/strategic/ui/wheelSvg.ts` | `D15 - Resan uppat.dc.html` → `wheelSvg(sel)`, `CZ`, `CZCOL`, `PLAYABLE` |
| `src/strategic/ui/RoadMapSvg.tsx` labels | `D15 - Resan uppat.dc.html` → `renderVals.mapLabels` (positioner, taggar, färger) |
| `src/strategic/business/WheelOfCuisine.tsx` layout | `D15 - Resan uppat.dc.html` → `renderVals.wheel` (landed-ruta, modes, lista) |
| `src/strategic/ui/BusinessCards.tsx` kort | `D15 - Resan uppat.dc.html` → `renderVals.bizCards` (owned/next/hidden-states) |
| `public/intro/bg-*.jpg` | `d14a/bg-*.jpg` från D15 prototyp (samma som D14a levererade) |
