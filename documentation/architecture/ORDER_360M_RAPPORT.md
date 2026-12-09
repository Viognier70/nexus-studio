# ORDER 360M — Måltidens hus

**Datum:** 2026-12-08
**Gren:** `order-360m`
**Status:** Klart. Dra-släpp i förloppen, förloppens steg som handling (crêpe Suzette + hollandaise rättade), ämnesval i övningen, summering per axel efter provet.

---

## Vad som gjordes

### §1 Dra och släpp (klart)

`OrdningCard` byggd om:
- HTML5 draggable + onDragStart/onDragOver/onDrop.
- Tangentbords-fallback: Tab för att växla fokus, Enter/Mellanslag väljer en rad, nästa Enter släpper på hovrad position. ArrowUp/ArrowDown flyttar en vald rad.
- Visuell markering: vald rad streckad med guldkant, hovrad bakgrund dim.
- Pilarna tas bort. En drag-handle (⋮⋮) syns till höger.
- `data-testid="ordning-step-N"` följer visningsposition; `data-original-index` behåller källan.

### §2 Förloppen med riktiga steg (klart)

Två förlopp uppdaterade (ORDER 360M §2):
- **Crêpe Suzette:** "Häll aldrig direkt från flaskan nära en öppen låga" → "Ta pannan från lågan" (kritiskt). Nästa steg: "Häll likören i en slev vid sidan av lågan".
- **Hollandaise:** "Håll värmen låg så att gulorna inte koagulerar" → "Sätt skålen över kokande vatten och sänk värmen till medel" (kritiskt). Sista steget: "Ställ skålen över varmt (inte kokande) vatten tills den serveras".

Övriga tre förlopp (dekantera, ostvagnen, mousserande) hade redan steg i handlingen och lämnades.

### §3 Ämnesval i övningen (klart)

Ny skärm `practice-start` i `MaltidensHusDialog` visas en gång per Öva-besök innan första frågan:
- Paviljongens namn och "Öva och läs bakgrunden".
- Introduktionstext.
- **De tre områdena** med varsin kort rad:
  - *episteme* — att veta — fakta, referenser, kunskapen bakom.
  - *techne* — att kunna — handgreppen, verktygen, hur man gör.
  - *phronesis* — att välja rätt när det gäller — omdömet i stunden.
- "Börja öva"-knapp går vidare till frågorna.

Provet (exam) har ingen ämnesvalsskärm — det är strikt och börjar direkt.

### §4 Summering efter provet (klart)

I O2 (resultatskärmen efter prov) under rutorna och rubriken läggs **"Så gick det per område"** med en lista per axel som räknar rätt/total ur `visit.answers` × frågans `axis`. Testid: `axis-summary`, `axis-episteme`/`axis-techne`/`axis-phronesis`.

---

## Filer

- `src/strategic/ui/service/OrdningCard.tsx` — drag-släpp + tangentbord
- `src/content/forlopp/forlopp.sv.json` — crêpe Suzette + hollandaise rättade
- `src/strategic/knowledge/ui/MaltidensHusDialog.tsx` — practice-start-skärm + AxisSummary i O2
- `src/content/nexusStrings.ts` — `ordning.dragHint`, `screens.house.practiceStart.*`, `screens.house.axisSummary.heading`
- `scripts/order360m-snap.mjs`

## Bilder

- `reports/order360m/01-amnesval-ova.png` — Öva och läs bakgrunden
- `reports/order360m/02-forsta-fraga.png` — första frågan efter Börja öva

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (262 passed).
