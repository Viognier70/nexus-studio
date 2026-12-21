# FPS-profilering — vad kostar vad i scenen

Byn-vy, kamera-focus (50, 0), avstånd 500 m. Mätning via `RenderProfileProbe`
(`localStorage nexus.renderProfile=1`): `scene.getObjectByName('part:<name>')`
döljs en i taget, FPS och draw calls läses efter 1,5 s samplingsfönster.

Rådata i `profile.json`. Observera: vid stora, komplexa delar (OsmBuildings)
blir skuggkartan också mindre vilket förstärker vinsten.

## Sammanfattning

| Delsystem          | FPS-delta när avstängd | Draw-calls | Rekommendation |
|---|---|---|---|
| **OsmBuildings**   | **+8 fps** (32 → 40) | -1137 | Största enskilda kostnad. LOD-trösklar eller merge per kvarter. |
| **ProceduralFacades** | **+7 fps** (32 → 39) | -947 | LOD-steget LOD_NEAR_M = 70 m är redan satt; trimma färre fasadpanelsdetaljer vid LOD 1 eller bygg samman geometrin per kvarter. |
| **OsmMeadowVegetation** | +5 fps | -6 | Få draw calls men dyr fragment shader (många transparenta kvad). Instansa eller halvera tätheten vid kameradistans > 200 m. |
| **StreetTrees**    | +6 fps | -888 | Många små meshes. Instansa träden per kind. |
| **OsmTraffic**     | +6 fps | -884 | Bilarna gör många mesh-anrop. Instansa fordon-geometri. |
| **VillageVenues**  | +6 fps | -887 | Samma mönster. |
| **D19bBuildings**  | +5 fps | -1073 | Tre hus med ~360 draw calls var = ~120 meshes per hus. Varje D19b-hus delar nu upp varje box i 4 väggar + 1 tak + per-fönster-plan — merge dessa till BufferGeometry per box eller per modell. |
| **PublicRealm**    | +5 fps | -886 | Diverse utrustning. Kan sambuntas. |
| **Shadows OFF**    | **+5 fps** (37 vs 32) | – | PCFSoftShadowMap är kostnad. Byt till PCFShadowMap (hårdare kant men billigare) eller sänk `shadowMap.width/height`. |
| **DPR=1**          | +4 fps | – | Begränsa `CANVAS_DPR` till `[1, 1]` för retina-skärmar, eller till `[1, 1.5]`. |
| OsmRoads           | +1 fps | -630 | Många vägsegment men billig per-call. |
| OsmFences          | +6 fps | -892 | Mkt mesh-anrop. |
| CraftedLandmarks   | +4 fps | -1148 | Kärnhuset + skolan + övriga handritade. |

Noll-värden (ingen eller försumbar kostnad): `OsmTerrain`, `OsmDistricts`, `OsmWater`,
`OsmYardSurfaces`, `RetainingWalls`, `OsmParcelBoundaries`, `OsmPropertyDetail`,
`OsmYards`, `OsmOutbuildings`, `RestaurantScene` (inaktiv i foodtruck-läget).

## Vad slår taket till ≥30 fps?

Baselinen på **1280×720 är 32 fps** och på **390×844 är 38 fps** — vi är REDAN
över 30 fps på telefonen och precis på gränsen på datorn. Men nära-zoom (tätt
på ett hus på distance ≤ 70 m) är fps ~16-17 (mätt i föregående closeup-pass).
Där kickar ProceduralFacades in på LOD 0 och D19bBuildings syns i full detalj.

**Förslag i stigande ingrepp-ordning:**

1. **Shadows PCFSoft → PCFShadowMap.** Enkel ändring i `StrategicScene.tsx > CANVAS_SHADOWS`. Vinst: +5 fps, kostnad: skuggkanterna hårdare. Rekommenderas.
2. **CANVAS_DPR från `[1, 2]` till `[1, 1.5]`.** Vinst: +4 fps på retina. Kostnad: något suddigare.
3. **Merge D19b-boxens 4 väggar + 4 vindows + tak till en BufferGeometry per box.** Vinst: ~5 fps + ett par hundra färre draw calls. Kostnad: ca 1 dags arbete. Kräver nya mesh-byggare som tar box-definitionen + fönsterlistan och spottar ut en sammanslagen geometri.
4. **ProceduralFacades LOD_NEAR_M från 70 m till 50 m.** Vinst: ~3-4 fps i nära-zoom. Kostnad: färre husdetaljer syns på 50-70 m. Risk: det är där spelaren brukar titta, så LOD-skift måste maskeras bra.
5. **Instansa träd + lampor i D19b-modellerna.** Vinst: liten (~1 fps) men draw-call-räkningen halveras.
6. **Camera-level LOD för D19b.** Vid distance > 120 m, rita bara boxen + taket (hoppa över fönster, dormers, pelare). Vinst: ~3-5 fps i byn-vy.

**Målet "≥30 fps på dator" nås redan på byn-nivå.** För nära-zoom (distance 30-80 m) krävs förslag 1 + 3 + 4 tillsammans för att komma upp i ~30 fps från dagens 16-17 fps.

**Telefon (390×844):** 38 fps på byn-nivå. Close-up mät förslag separat med 390×844-viewport.

Säg vilka av förslag 1-6 du vill att jag börjar med.
