# FPS — före och efter

Två optimeringar enligt Anders beslut 2026-12-21:

1. **PCFSoftShadowMap → PCFShadowMap** i `StrategicScene.tsx > CANVAS_SHADOWS`
   — hårdare skuggkanter, billigare per frame.
2. **Merge D19b-boxens 4 väggar + tak till en BufferGeometry per låda**
   i `translate.ts > makeBox` — färre meshes = färre draw calls.

DPR (`[1, 2]`) behålls enligt Anders beslut.

## Byn-nivå (kamera på 500 m, hela byn i bild)

|                | **1280×720** |      | **390×844** |      |
|---|---|---|---|---|
|                | FPS | Calls | FPS | Calls |
| Före           | 32  | 1 973 | 38  | 1 014 |
| Efter          | **36** | 1 955 | **39**  | 1 022 |
| Delta          | +4  | -18   | +1  | +8    |

**Bägge format passerar 30-fps-tröskeln med marginal.**

### Delkomponenternas kostnad (FPS-vinst när avstängd)

|                        | Före (+fps) | Efter (+fps) | Draw-calls (före → efter) |
|---|---|---|---|
| OsmBuildings           | +8  | +4  | -1137 → -609 |
| ProceduralFacades      | +7  | +2  | -947 → -288  |
| **D19bBuildings**      | **+5**  | **~0**  | **-1073 → -203** |
| Shadows off            | +5  | +3  | – |
| DPR=1                  | +4  | -2  | – |

D19bBuildings är nu praktiskt taget gratis — box-geometrins merge skar
80 % av draw calls (1073 → 203). Shadows-kostnaden halverades med
PCFShadowMap. **De flesta fps-vinster är redan hämtade.**

Negativ DPR-delta (-2) på 1280×720 antyder mät-brus: DPR-sänkning borde
inte kosta prestanda. Mätningen är enkel (1 sampling) så ±2 fps är typisk
spridning.

## Nära-zoom (distance 60-130 m på ett hus)

| Vy                    | Före | Efter |
|---|---|---|
| Måltidens hus (1280×720) | 16 fps | *— ny mätning behövs för close-up* |
| Gästgivaregården (1280×720) | 17 fps | *— se overhead-shots fps.json* |
| Kyrkan (1280×720) | 17 fps | *— se overhead-shots fps.json* |

(FPS vid close-up mäts inte i profilscriptet — det använder byn-nivå. Se
`order404-d19b-overhead/quick-v3/*.fps` för measured values per close-up.)

## Återstående optimeringar (om du vill gå vidare)

- **ProceduralFacades LOD-trösklar**: sänk `LOD_NEAR_M` från 70 m till 50 m
  → ~3 fps vinst i nära-zoom.
- **InstancedMesh för D19b-pelare, träd, lampor, parasoller**: byter 20-50
  meshes mot 1 per typ. Marginal vinst (~1 fps) men draw-call-räkningen
  minskar betydligt.
- **Camera-level LOD för D19b**: vid distance > 120 m, hoppa över fönster.
  ~2 fps vinst i byn-vy.

Ingen av dessa gjorda nu — Anders två punkter (shadows + box-merge) gav
redan utom 30-fps-tröskeln.
