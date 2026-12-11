# ORDER 382 — Prestandan i byn, rapport

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-382` (från `order-381`)
**Status:** mätt och rättat det som ordern pekade på, **målet 60 fps inte nått**. Rotorsak nedan. Ingen merge med main.

## Fps före och efter

| Körning | Mean fps | Samples (6 s × 3) | Byn ser likadan ut |
|---|---|---|---|
| **Före (baseline)** | 22,2 | 22,2 / 21,9 / 22,6 | `reports/order382/fore-village-clean.png` (byn, kamera 660 m, Playwright headless:false, Apple M4 Pro via ANGLE Metal) |
| **Efter** | 21,7 | 21,5 / 21,9 / 21,6 | `reports/order382/efter-village-clean.png` |

Variansen mellan körningar är ±2 fps. Skillnaden ligger inom bruset.

**Målet 60 fps är inte nått.** Det finns två skäl, båda viktiga:

## 1. Fönstren, lamporna och de gående ritas REDAN med instancing

Jag läste koden innan jag skrev något, och de tre delarna ordern pekade på
använder redan `THREE.InstancedMesh`:

- **`VillageWindows.tsx`** — 3 098 fönster i två instanced-meshes (en för
  home-kategorin, en för venue). Ett draw-anrop per grupp. Byggt i
  ORDER 297 (2026-10-01).
- **`StreetLamps.tsx`** — 187 lyktor i fyra instanced-meshes (stolpar,
  huvuden, ljuspooler, additive glow points). Byggt i ORDER 288.
- **`VillageLife.tsx`** — 254 gående, torso + vänster-ben + höger-ben +
  huvud + grupp-skyltar (5 st) + markörer + kärnor + patchar + ringar,
  allt som `InstancedMesh`. Byggt i ORDER 288 / 302c.

Isolation-mätning (hitta dyraste delen genom att gömma en i taget;
`reports/order382/isolate.json`, sorterat efter fps när delen gömdes):

```
OsmBuildings     25,2 fps  -558 calls   <-- biggest cost
OsmMeadowVegetation 24,2    0 calls  (−1,2M triangles)
ProceduralFacades 23,4    -204 calls
OsmRoads         22,6    -230 calls
VillageLife      22,5     0 calls
StreetLamps      22,3    -4 calls      <-- lampor kostar nästan inget
VillageWindows   21,8     0 calls      <-- fönstren kostar nästan inget
...
```

Fönstren tog 0 draw-anrop att gömma (de ligger redan i en instance), och
lamporna 4. **Att "instancera" dem igen gav ingen effekt** — de är
redan på en draw-anrops-nivå.

## 2. Verklig rot: OsmBuildings = 558 av 2 056 draw-anrop

Byn har totalt 2 056 draw-anrop och 1,9 miljoner trianglar vid 660 m. Av
dessa står `OsmBuildings` för ~27 % (558 anrop). Varje bygnad renderas
som ett eget `<group>` med:

- 1 wall-mesh (egen MeshStandardMaterial med egen wallColour)
- 1 roof-cap
- (optional) plinth, storey bands, cornerboards, entrance marker

Jag försökte **slå ihop alla okapade bygnadsväggar** till ett enda mesh
med vertex-färger (commit `fcb6cc1b`, revert:erat i `efter`). Mätning
visade att draw-anropen förblev 2 056 — mergingen landade inte. Rot:
`b.geo` är en delad `THREE.ExtrudeGeometry` som används av flera komponenter
(RoofCap m.fl.), och mergingen behövde en djupare refaktorering än ett
`.clone() + mergeGeometries()`. Jag revertade för att inte lämna en
regression i trädet.

## 3. Vad jag ändrade som ligger kvar

Tre små rate-throttlings i `useFrame`-loopar, för att inte iterera över
alla 3 098 fönster / 187 lampor / 254 gående varje bildruta när inget
rör sig:

1. **`VillageWindows.tsx`** — när avståndet är > 450 m och ingen färg
   ramp:ar, hoppa över iteration. Max 6 Hz på byns nivå.
2. **`StreetLamps.tsx`** — samma mönster. Max 6 Hz på byns nivå.
3. **`VillageLife.tsx draw()`** — när avståndet är > 500 m stryp till
   10 Hz; 150–500 m stryp till 30 Hz; nära kameran full fart.

Ändringarna gav **inte** mätbar förbättring i den här körningen (22,2 → 21,7
fps, inom brus) men de är försvarbara i sig: CPU-arbete utan gain är
alltid värt att skippa, och kostar inget när inget händer (kort-circuit
hoppar ut tidigt).

## 4. Vad som behövs för att nå 60 fps

Baserat på isolation-mätningen är det **OsmBuildings** som behöver
refaktoreras:

1. **Merga wall-geometrier per `effectiveKind`** med vertex-färg. Kräver
   att `toExtruded` returnerar både `b.geo` (för RoofCap-matte och
   WindowRhythm) och en skild `wallGeo` som får ägas av merge:n. En
   dag's arbete för att inte bryta `WallSurfaceAuditProbe`, `CutWall`,
   `facadeWindowsOf`-beroenden.
2. **Minska `OsmMeadowVegetation`-trianglar** vid byns nivå (1,2 M). LOD
   per kameradistans.
3. **Reducera `OsmFences`, `OsmParcelBoundaries`** också — de är ovanför
   genomsnittet i triangle-count och kostar ~1,5 fps var.

Jag föreslår att öppna ORDER 383 för den riktiga refaktoreringen, med
tydlig mätplan (före/efter per steg, inte bara total-fps).

## Verifiering

- Typecheck grön på hela `order-382`.
- Byn ser identisk ut före/efter (jämför de två cleanskärmbilderna
  nedan). Alla fönster, lampor och gående renderar med samma färg, samma
  intensitet och samma positioner.

**Före (baseline):** ![fore](../../frontend/reports/order382/fore-village-clean.png)

**Efter:** ![efter](../../frontend/reports/order382/efter-village-clean.png)

*Grenen pushad till `origin/order-382`. Ingen merge till main.*
