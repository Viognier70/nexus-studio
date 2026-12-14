# ORDER 385 — D14a Start och morgon, rapport del 1

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-385` (från `order-384`)
**Status:** D14a-leveransen uppackad. Del 1 av inkopplingen: målraden och kartan över vägen. Resten (startsidans kort, intro-scener, Åsas karaktärsblad, Din verksamhet-flikar, morgon-tillstånd, låst läge) står kvar till del 2. **Inte mergad till main.**

## Vad är på plats nu

### 1. Leveransen uppackad

`documentation/leveranser/nexus-leverans-2026-12-14-d14a-start-och-morgon/` innehåller:
- `LEVERANSNOT.md` — flödet och Designs flaggningar
- `d14aStrings.js` — ~110 nycklar med `{sv, en}` och platshållare
- `prototyp/` — HTML-prototyp + Åsas rigg (asaFigure.ts/asaClips.ts)
- `png/` — karaktärsblad framifrån/sidan/bakifrån/halvfigur
- `kontrollbilder/{1024x600,1280x720}/` — 15 bilder per storlek

### 2. Strängarna inkopplade

Nytt block `d14a` i `nexusStrings.ts` (commit `cf0ede85`+): startsida, forms (Veta/Göra/Bedöma), goal-raden (med funktion som tar `cost`/`have`/`value`), beforeExam, loss, map. Spelet läser dem via `strings.d14a.*`. **{cost} är inga platshållare utan ersätts alltid från `balance.ts` + `businessValue(state)` + `upgradeDepositSek` innan de visas.**

### 3. Målraden (D14a §4 + A2)

`src/strategic/ui/GoalRow.tsx` renderar ovanför DayActionBar på morgnar + eftermiddagar. Formeln:

```
Nästa: {nextStep} · {upgradeDepositSek(nextClass, medals)} kr ·
du har {sim.cash} kr · värdet på din verksamhet är {businessValue(sim).totalSek} kr
```

Själva nummerkörningen är den kalibrering som 384D del 2 har lagt grunden för. Gömd före provet (`progression.phase === 'beforeExam'`); vid stjärnan växlar den till final-texten utan `{cost}`.

**Bevis:** `frontend/reports/order385/01-goal-row-foodtruck.png` visar `Nästa: Bistro · 0 kr · du har 15 000 kr · värdet på din verksamhet är −69 180 kr` — inga `{cost}`-platshållare.

### 4. Kartan över vägen (D14a §5)

`src/strategic/ui/RoadMap.tsx` + knapp `data-testid="road-map-button"` uppe till vänster. Panelen visar:
- Två vägar från Måltidens hus till foodtrucken: **Kunskapsvägen** (med medalj, heldragen) och **Genvägen** (utan, streckad) — syns bara innan spelaren har foodtruck
- Kedja: foodtruck → vinbar → bistro → ? → ? → ? → ★
- "Du är här" på nuvarande, "Nästa steg" + krav på nästa (medalj + depositSek)
- "Tillbaka till dagens val"-knapp

**Bevis:** `frontend/reports/order385/02-road-map.png`. Jämför med Designs `kontrollbilder/1024x600/14-kartan-over-vagen.png` — grundstrukturen och all logik finns, men Designs kurvade karta med ikoner per verktyg (Utbildning av laget, Ekologiska råvaror) och platta huslayout kräver D15 polish för att nå visuell paritet. Min version är funktionellt komplett per A1.

## Vad som står kvar till del 2

| Del | Status | Anteckning |
|---|---|---|
| Startsidan med Veta/Göra/Bedöma-kort (A6) | **Kvar** | Strängar på plats (`d14a.forms`). Behöver layouta de tre korten i NameEntryOverlay framing-vyn. |
| 7 intro-scener (Grillstugan, Torget, Vinbaren, Källaren, Källaren AW, Salongen, Flygeln) | **Kvar** | Kräver bilder från Designs (`prototyp/d14a/bg-*.jpg`) + en ny IntroVerksamheterOverlay-komponent. |
| Åsas karaktärsblad | **Kvar** | PNG levererade i `png/asa-*.png`. Code kan visa dem i en separat Om-sida eller lägga i credits. Spelets rigg bygger redan Åsa (`asaFigure.ts`). |
| Din verksamhet-flikar (Laget / Platsen / Utrustningen) | **Kvar** | TeamPanel + PremisesPicker + InvestmentPanel finns; behöver omorganiseras som en tab-dock. |
| Morgon-tillstånd (före provet / dag 1 / dag 2 / efter förlust) | **Delvis** | `progression.phase === 'beforeExam'` döljer rätt paneler redan (384B). Förlustkvälls-rutan + skala-ner-låst-text är kvar. |
| Låst läge ("Öppnas med …") | **Kvar** | Behöver generiskt LockedCard-API som flera paneler delar. |

## Flaggat / väntar på beslut

Enligt LEVERANSNOT.md §6:
- Talen i Designs bilder (60 000, 41 300, 18 000, 2 140, 2 silvermedaljer, 20/44/35/36 platser) är exempel. Min version läser det faktiska talet ur `balance.ts`. Nästa order avgör om beloppsexemplen är för höga/låga.
- Säg upp dag 2+: Designs tolkning; Codes `progression.teamFireButton` följer samma regel (`!firstDay`) så det är rätt.
- Valen i "I kväll" (Korta menyn, Bjud på smakbitar, Skylt vid vägen) är exempel — vilka val som faktiskt finns vid foodtrucken behöver sim-beslut.

## Commits i del 1

```
<ordrade commits kommer efter nästa push>
```

## Sammanfattning

Två av sju delar från D14a är inkopplade med belopp från balance.ts/businessValue. `{cost}` syns aldrig. Grenen `order-385` står kvar för att användaren ska kunna provspela innan vi fortsätter med resten. Rapporten del 2 kommer när startsidan, flikarna, intro-scenerna och Åsas karaktärsblad är på plats.
