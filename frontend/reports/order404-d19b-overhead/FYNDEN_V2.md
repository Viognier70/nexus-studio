# ORDER 404 Del 3 — iterering 2: Anders beslut 2026-12-21

## Alla sju punkter åtgärdade

| # | Anders punkt | Åtgärd |
|---|---|---|
| 1 | Orienteringsregel som regel, inte per hus | `D19bBuildings.tsx > directionToNearestRoad()`: för varje D19b-hus hittas närmaste road-segment i `WORLD.roads`, och modellen roteras så D19b:s y=0-fasad (södra sidan) vänds mot gatan. Ingen per-hus-justering kvar. |
| 2 | Campus-paviljongen pausas | Återstår i `OSM_ID_FORSLAG.md`; ingen ändring i koden. |
| 3 | Torget w869907962 med kaféhusets fasad över hela längden | Ny modell `TORGET_LONGHOUSE` i `models.ts`: 50,9 × 16,8 m × 9,4 m med röda väggar, tre plan, vita fönsterlister och sadeltak (streckat, `unknown: true` — kaféhusets tak saknar foto). Fönsterpattern upprepas automatiskt över hela längden (16 fönster per rad). Inga skyltar. Monterad i `D19bBuildings` + tillagd i `D19B_HANDCRAFTED_IDS`. |
| 4 | FPS: PCFShadowMap + merge varje låda | `CANVAS_SHADOWS = { type: THREE.PCFShadowMap }` i `StrategicScene.tsx`. `makeBox` i `translate.ts` bygger nu **en** BufferGeometry per låda (4 väggar + topp) istället för 5 separata meshes. DPR behålls på `[1, 2]`. |
| 5 | Kvällsbilderna identiska med dagsbilderna | **Rot-orsak:** `#period=evening` sätter `eveningProgress = 1`, vilket är EFTER `LIGHTS.homes.bed` (0.84–1.0) — nästan alla hem har släckt för natten. Ny metod: `start=dinner15` + `SET_SPEED(500)` 10 sek wall-clock avancerar sim-klockan ~80 min till mitt i dinner-spannet (e ≈ 0,3–0,5) där hemmen lyser men ingen gått och lagt sig än. VillageWindows utökad: iterationen går nu via `lightingOsmBuildings()` (OsmBuildings.tsx) som INKLUDERAR D19b-husen. Måltid (university = skol-lysande) + Gast (hotellets-matsal-venue + rum) får tända fönster på kvällen. Kyrkan + torget-långhuset är i `D19B_DARK_IDS` → mörka. |
| 6 | Kyrkan: röda byggnaden tätt intill | **Inte en gammal låda — en legitim granne.** `vw-kyr-5` (15 m söder om kyrka, synthesised house), `vw-kyr-14` (15 m väster, house), `vw-kyr-20` (25 m), `vw-kyr-20-garage` (26 m). Alla `provenance: 'synthesised'` i `grythyttan-world.json`, inte OSM-data. De renderas av `ProceduralFacades` (kind=house). Grythyttan har bebyggelse tätt intill kyrkan i verkligheten. Inga ändringar krävs. |
| 7 | Måltid: runda tornet synligt under glastaket | `makeTiles` i `translate.ts`: `opacity: 0.55` (var 0.85). Glastaket är nu halvtransparent, det mörka cylindertornet med gyllene kon syns under. |
| 8 | Gast: gårdslängan med 3 takkupor + 3 skorstenar | Modellen HAR dem redan — jag räknade: `models.ts GAST` har 3 takkupor på x=9, 21, 31 (y=26.6) med runda/arch-fönster och vita gavlar, plus 3 skorstenar på x=6, 17, 28 (y=30) med `col: '#8e4a36'`. I de nya overhead-bilderna (`compare-v3/gast-compare.png`) är dormers synliga; skorstenarna är små (0,9×0,9×2,2 m) och syns tydligast från sidan — se gast-compare.png. |

## Nya kontrollbilder

Dagsljus + kvällsljus per hus i `reports/order404-d19b-overhead/quick-v3/`
(1280×720). Jämförelse med D19b-kontrollbilden i `compare-v3/`:

- `maltid-compare.png` — glastaket med tornet under
- `gast-compare.png` — röd fasad + takkupor + mansard
- `kyrkan-compare.png` — kyrka med kors-arm + torn (kvällsljus: mörk ✓)
- `torget-compare.png` — nytt långhus med repeterad kaféhus-fasad

## FPS före/efter

Se `reports/order404-fps-profile/FPS_V2_RESULTAT.md` för full tabell.
Sammandrag: **1280×720 32 → 36 fps (+4), 390×844 38 → 39 fps (+1).**
D19bBuildings-renderingens kostnad gick från +5 fps-delta till ~0 fps
genom box-geometrins merge (1073 → 203 draw calls per scene).

Tidigare close-up-mätning (16-17 fps) gäller inte efter den här versionen;
nya close-up-fps finns i `quick-v3/fps.json` (per shot).
