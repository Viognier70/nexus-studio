# ORDER 387 — D14b bredvid Designs kontrollbilder

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-387`
**Datum:** 2026-12-16

D14b (`nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse`) kopplat in enligt Designs prototyp direkt. Tre nya vyer: medaljsidan (3 varianter), namnsidan, Förbered kvällen med fem flikar. Hjulet (D15 §C4) är det ni redan godkänt i ORDER 386 forts — återvisas här i de tre lägena.

Varje rad är en bild. Vänster kolumn = Designs kontrollbild (från `documentation/leveranser/.../kontrollbilder/1280x720/`). Höger kolumn = min bild (från `frontend/reports/order387/`). 1024×600-varianten finns bredvid i katalogerna om ni vill jämföra också den.

## 1. Medaljsidan — 6 av 8 rätt

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/01-medalj-6-ratt.png) | ![](../../frontend/reports/order387/01-medalj-6-ratt-1280x720.png) |

**Hur min bild tar in Designs arbete:** `src/strategic/business/MedaljOverlay.tsx` och `medalj.css` följer Designs prototyp `D14b - Medalj och forberedelse.dc.html` (isMedal-grenen, rad 29–75) — samma tre korten (vänster med bronsmedaljen och områdena, höger topp "Det här ger resultatet", höger botten Åsa + nästa steg), samma färger (#f5ead5, #d7a24c, #efc75e), samma cqh-mått.

**Data från spelet:**
- Lån: `foodtruckLoanSek(state)` ur `src/sim/ladder.ts` — läser `FOODTRUCK_LOAN` i `src/sim/balance.ts` (6/8 ger grundlån 10 000 kr).
- Hjulets läge: 6 → "Hjulet avgör" från `strings.d15.wheel.modeDecide`.
- Vinbarens krav: `depositSek('vinbar', medals)` med 2 silvermedals synteriserad (silver i stensota — vinbarens huvudpaviljong — och silver i maltidbiblioteket) enligt string-löftet "kräver 2 silvermedaljer och N kr".

**Flaggat:**
- Områdena och miss-mönstret är exempel per Designs prototyp (LEVERANSNOT §Flaggat). Spelet spårar bara `bestExamCorrect` (6/7/8), inte per-område-breakdown.
- Vinbarens insats i min bild är ca 2 200 kr, inte 60 000 kr som Designs prototyp visar. 2 200 är vad `depositSek` räknar fram ur `ECONOMY.normalWeeklyRevenueSek.vinbar = 42 090` × `floorPercent` × `LADDER.depositShareOfWeekFloor = 0.25`. LEVERANSNOT flaggar att "60 000" är exempel. Antingen är det raden om insatsen som behöver kalibreras i balance.ts, eller så är depositSek-formeln den som gäller — det är en Vision Owner-fråga, inte en Code-fråga.

## 2. Medaljsidan — 7 av 8 rätt

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/02-medalj-7-ratt.png) | ![](../../frontend/reports/order387/02-medalj-7-ratt-1280x720.png) |

7/8: ett fel i Temperatur, Vinkunskap pilar fylls hela, hjulets läge blir "Snurra igen eller välj mellan två".

## 3. Medaljsidan — 8 av 8 rätt

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/03-medalj-8-ratt.png) | ![](../../frontend/reports/order387/03-medalj-8-ratt-1280x720.png) |

8/8: alla punkter fyllda, hjulets läge blir "Välj fritt".

## 4. Hjulet — Hjulet avgör (6 rätt)

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/04-hjulet-avgor.png) | ![](../../frontend/reports/order387/04-hjulet-avgor-1280x720.png) |

Hjulet är `src/strategic/ui/wheelSvg.ts` + `src/strategic/business/WheelOfCuisine.tsx` från ORDER 386 forts — ordagrant kopierat från D15 prototyp. Panelen till höger följer `choices=1`: bara "Ta köket".

## 5. Hjulet — Snurra igen eller välj mellan två (7 rätt)

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/05-hjulet-valj-mellan-tva.png) | ![](../../frontend/reports/order387/05-hjulet-tva-1280x720.png) |

`choices=2`: två knappar ("Ta köket" + "Snurra igen").

## 6. Hjulet — Välj fritt (8 rätt)

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/06-hjulet-valj-fritt.png) | ![](../../frontend/reports/order387/06-hjulet-fritt-1280x720.png) |

`choices=3`: knappen "Välj: Italienskt" + listan vänster med klickbara kant på de fyra spelbara köken.

## 7. Namnsidan

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/07-namnsidan.png) | ![](../../frontend/reports/order387/07-namnsidan-1280x720.png) |

**Hur min bild tar in Designs arbete:** `NamnOverlay.tsx` och `namn.css` följer isName-grenen (rad 118–144): vänster kort med köket (`TRUCK_CUISINES.list[cuisineId].name[lang]`), fyra förslag, "Det blir namnet". Höger skylt i dalablått med namnet som krymper per teckenantal (samma `Math.min(5.6, 92 / len)` som prototypen).

**Data från spelet:** köket kommer ur `sim.economy.foodtruckCuisine` eller `TRUCK_CUISINES.defaultCuisineId`. Namnet skrivs tillbaka via `setName` i `BusinessContext`.

## 8. Förbered kvällen — Lagret

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/08-forbered-lagret.png) | ![](../../frontend/reports/order387/08-forbered-lagret-1280x720.png) |

**Hur min bild tar in Designs arbete:** `ForberedKvallen.tsx` och `forbered.css` följer isPrep-grenen (rad 148–273): rubrikens flikar, vänster spalt med kassan/kostnad/portioner/väntade gäster, Öppna för kvällen, höger spalt med flikens innehåll.

**Data från spelet:**
- Kassan: `sim.cash`.
- Väntade gäster i kväll: `dailyGuestCap(sim) ± 20 %` — läser `MARKET.basePoolPerDay`, `FOODTRUCK.guestCapFactor`, districten, väder m.m. (`src/sim/economy.ts`). Visas som "N–M".
- Tillståndsavgift i Lagret-flikens underrubrik: `FOODTRUCK.pitchFeeWeeklySek` (1 500 kr).

**Flaggat:** råvarulistan (grillkorv/bröd/senap/räkmos …), förpackningarna i Inköp, konkurrenternas priser och menyraderna är exempel ur Designs prototyp. Spelet har inte den konkreta råvarumodellen (`TRUCK_INVENTORY.shelfEvenings = 2` är bara tak; vilka varor som finns per kök står ännu inte i balance). Det behöver en egen order om spelet ska gå över till denna form.

## 9. Förbered kvällen — Inköp

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/09-forbered-inkop.png) | ![](../../frontend/reports/order387/09-forbered-inkop-1280x720.png) |

Storpack/småpack per råvara med − / + och kvantitet, summa av dagens inköp, svinn-raden längst ned.

## 10. Förbered kvällen — Priset

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/10-forbered-priset.png) | ![](../../frontend/reports/order387/10-forbered-priset-1280x720.png) |

Reglage per rätt med spann (från `PRICE_BAND` i balance.ts), konkurrenternas priser som streck på samma skala. Grillvagnen är spelets stående foodtruck-konkurrent; Stuga 7 är en platshållare för en andra konkurrent (LEVERANSNOT flaggar att konkurrenterna kommer ur spelets data).

## 11. Förbered kvällen — Meny och satsningar

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/11-forbered-meny-och-satsningar.png) | ![](../../frontend/reports/order387/11-forbered-meny-och-satsningar-1280x720.png) |

Menyraderna med "lockar {grupp}" och "öppnad av {medalj}". De låsta (Älgkorv, En DJ i kväll, Gästkock i kväll) som mörka silhuetter med "Kräver …" — satsningarnas kostnad (600 och 900 kr) är exempel per Designs prototyp.

## 12. Förbered kvällen — Platsen

| Designs | Min |
|---|---|
| ![](../leveranser/nexus-leverans-2026-12-14-d14b-medalj-och-forberedelse/kontrollbilder/1280x720/12-forbered-platsen.png) | ![](../../frontend/reports/order387/12-forbered-platsen-1280x720.png) |

Fyra platser: Torget ingår i tillståndet, Vid sjön och Campus med kvällsavgift (400 och 250 kr i prototypen), Måltidens hus som låst siluett. Rubrikens undertext: `pitchPermit(FOODTRUCK.pitchFeeWeeklySek)` — tillståndet 1 500 kr i veckan.

## Vad som används direkt från Designs prototyp

| Fil | Källa i prototypen |
|---|---|
| `src/strategic/business/MedaljOverlay.tsx` | `D14b - Medalj och forberedelse.dc.html` → isMedal-grenen (rad 29–75) |
| `src/strategic/business/medalj.css` | samma som ovan — cqh-mått, färger, bronsmedaljen, formgrupperna |
| `src/strategic/business/NamnOverlay.tsx` | isName-grenen (rad 118–144) — skylt-preview, krymp-logik, fyra förslag |
| `src/strategic/business/namn.css` | samma — dalablå skylten med dubbelram, ikonen i cirkel |
| `src/strategic/business/ForberedKvallen.tsx` | isPrep-grenen (rad 148–273) — rubrikraden, vänster spalt, de fem flikarna |
| `src/strategic/business/forbered.css` | samma — grid-templaterna, storpack/småpack-korten, prisreglagets slider |
| `public/intro/asa-portratt-256.png` | `d14a/asa-portratt-256.png` från D14b-leveransen |

## Flödet i spelet

Overlay-triggern är fortfarande dev-driven (`__nxShowMedal`, `__nxShowNamn`, `__nxShowPrep`) så att formen kan granskas utan att det krävs ett helt skede i spelet. Att **ersätta** dagens flöde — `LadderOfferCard` → `WheelGate` → `NameEntryOverlay` → `DayActionBar/TruckInventoryPrep` — med D14b-formen är nästa steg. Det kräver:

- en gren av `LadderOfferCard` för foodtruck-erbjudandet som renderar `MedaljOverlay` i stället för Åsa-kortet,
- en gren av `NameEntryOverlay` för klassen `foodtruck` som renderar `NamnOverlay`,
- en gate ovanpå morgonens DayActionBar (för foodtruck-klassen, första gången på dagen) som renderar `ForberedKvallen` som ett över-läge med `Öppna för kvällen` som enda vägen vidare.

Formen är nu byggd — flödesbytet är orderns andra steg.
