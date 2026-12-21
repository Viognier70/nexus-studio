# ORDER 404 Del 3 — D19b husen in i 3D (fyra godkända)

**Datum:** 2026-12-21. **Gren:** `order-400`. **Status:** Klar för de fyra husen Måltidens hus (campus), Gästgivaregården, Kyrkan och torgets långhus. Herrgården, kvarnen, stationen och den låga byggnaden vid Kvarnvägen tas i ORDER 405.

## Vad som byggdes

| Hus | OSM-id | D19b-modell | Dag | Kväll |
|---|---|---|---|---|
| Måltidens hus, campus (med Sevillapaviljongen) | `w193810975` | `MALTID` | Glastak med fotonas färger, ljus flygel, ockragul påbyggnad, utspärrade pelare | Varma fönster i vita flygeln + fyra fönsterrader runt tornet (3 varma + 1 silverpanel) |
| Gästgivaregården | `w869907964` | `GAST` | Röd gavel, gårdslänga med brutet tak + tre takkupor + tre skorstenar | Varma fönster i gavelhuset och långdelen; parasollerna på innergården glöder |
| Kyrkan | `w869907961` | `KYRKAN` | Röd träkyrka med korsarm, takkupor, torn med spira, stenmuren | Mörk — ingen verksamhet |
| Torgets långhus (Guldkringlan + Cornelis + Antikvariat) | `w869907962` | `TORGET_LONGHOUSE` | 50,9 × 16,8 m röd fasad i tre plan med vita lister; sadeltak streckat | Mörk — kafé/butik stängt enligt D19b v3 LEVERANSNOT |

## Kod som skrevs

- `src/strategic/scene/d19b/models.ts` — TypeScript-port av `bygg.js`-modellerna (MALTID, GAST, KYRKAN, TORGET_LONGHOUSE).
- `src/strategic/scene/d19b/translate.ts` — Three.js-översättare: `box`, `gable`, `hip`, `pyr`, `cyl`, `cone`, `slab`, `mansard`, `tiles`, `beam` samt fönster-typer (round/arch/door/shop/panel/silver). Boxar renderas som en sammanslagen BufferGeometry per låda. Lit-fönster (vanliga + `shop` + `round`/`arch` + cyl-fönsterrader) markeras med `userData.d19bLitWindow = true`.
- `src/strategic/scene/d19b/D19bBuildings.tsx` — React-komponent som monteras i `StrategicScene`. Placerar varje modell på OSM-polygonens centroid, roterar så fasaden `y=0` vänds mot närmaste gata (`directionToNearestRoad()`). `useFrame` interpolerar lit-fönsters `MeshBasicMaterial.color` mellan `WINDOW_DARK` och `WINDOW_GLOW` (varm gul × 6) efter `eveningProgress(sim)`.
- `src/strategic/scene/OsmBuildings.tsx` — `D19B_HANDCRAFTED_IDS` (fyra id) hoppas över i `drawnOsmBuildings()`. Ny export `lightingOsmBuildings()` tar med dem så `VillageWindows` kan tända fönster på OSM-polygonerna också.
- `src/strategic/scene/village/VillageWindows.tsx` — `D19B_DARK_IDS` innehåller stängda verksamheter (lanthandeln, torgets långhus, Guldkringlans del). `LIT_GAIN = {home: 4.5, venue: 5.5}` (höjt från 2.2/2.8) så bostadshus och krogar syns tydligt som punkter från byns vinkel.
- `src/strategic/village/summer.ts` — `SUMMER_SKY`-kurvan mörkare: hemi 1.8 (var 5.6) vid kl ~20, 0.8 (var 4.9) vid kl ~22; exposure 1.0/0.9 (var 1.28/1.32); hemiGround mot mörkblått (var brun). Den gyllene skymningen kl 20-21 övergår i blått månljus. Anders godkände 2026-12-21.
- `src/strategic/scene/StrategicScene.tsx` — `CANVAS_SHADOWS` `PCFShadowMap` (var `PCFSoftShadowMap`) + `D19bBuildings` monterad.
- `src/strategic/simulation/SimulationProvider.tsx` — DEV-globalerna `__nxClockMinutes` + `__nxEveningProgress` så screenshot-skriptet kan läsa aktuell tid.

## Orienteringsregel (fasaden mot närmaste gata)

För varje D19b-hus hittas det närmaste segmentet i `WORLD.roads` (avstånd + punkt).
Modellens `+z`-axel (fasadens normal efter D19b → Three.js-konvertering) roteras så
den pekar mot vägen. Formeln: `outer.rotation.y = Math.PI / 2 - dir` där `dir` är
atan2 från centroid till väg-punkt. Ingen per-hus-justering kvar.

## Kvällsljuset

- `SUMMER_SKY` (sim-säsong = sommar per ORDER 333 C) är den kurvan som gäller.
  Autumn `SKY` i `villageEvening.ts` användes inte — tidigare iter 3 ändrade fel fil.
- `D19bBuildings` tänder fönstren via `MeshBasicMaterial.color`-interpolering mellan
  `WINDOW_DARK` (#2a3a4f) och `WINDOW_GLOW` (#ffd68a × 6). MeshBasicMaterial ignorerar
  scenens ljus, så fönstren syns i sin varmt gula färg oberoende av hemi-styrkan.
- Rampar: dag → ingen glöd; e ≥ 0.05 → ramp upp; e ≥ 0.25 → full glöd; e ≥ 0.8 → ramp
  ner; e ≥ 0.95 → släckt (hemmen har gått och lagt sig).
- Kyrkan + torgets långhus står utan `litAtEvening`-flagga och stannar dark.
- Måltid + Gast har `litAtEvening: true` — tornets fönsterrader + vita flygelns
  fönster + Gästgivaregårdens alla fönster glöder kl 20-21.

## FPS

Byn-nivå (kamera 500 m, hela byn i bild):

| Format | Baseline | Shadows off | Dpr=1 |
|---|---|---|---|
| 1280×720 (dator) | 36 fps | +3 (39) | −2 (34) |
| 390×844 (telefon) | 39 fps | +3 (42) | −2 (37) |

Båda formaten passerar 30-fps-tröskeln med marginal. D19b-husens egen kostnad gick
från +5 fps-delta (iter 1) till ≈0 fps (iter 2, efter box-geometri-merge), draw calls
1073 → 203 per scen. Fullständig data i `frontend/reports/order404-fps-profile/profile.json`
och sammanfattning i `FPS_V2_RESULTAT.md`.

## Kontrollbilder

- Byn-vinkel (snett ovanifrån, 130 m): `frontend/reports/order404-d19b-overhead/compare-v7/*.png`.
  Dag kl 18:55-57 bredvid kväll kl 20:47-49 bredvid D19b-kontrollbilden. Klockslag
  under varje bild.
- Måltid-fasad närbild: `frontend/reports/order404-d19b-overhead/maltid-fonster/*.png` —
  visar vita flygelns gula fönster + tornets silver- och gulglödande fönsterrader.
- FPS-profilering: `frontend/reports/order404-fps-profile/`.
- Överlappsdiagnos (inga gamla lådor): `frontend/reports/order404-overlap-diag/`.
- OSM-id-förslag (för kommande hus): `frontend/reports/order404-osm-id-proposal/`.

## Inga företagsnamn i spelartexten

Verifierat att `OSM`-namnen (Swedecote, Icopal, Tempo, Ingo, Pizzans Hus m.fl.) finns
i `grythyttan-world.json` som rådata men renderas inte som labels. `nexusStrings.ts`
använder generiska beteckningar (Industribyggnaden vid Lokavägen, Lanthandeln,
Bensinmacken, Pizzerian) och `house.name = 'Måltidens hus, campus'` enligt D19b v4.

## Återstår (för ORDER 405)

- Sevillapaviljongens pelare — raka stammar med gula strävor (D19b v5 beslut 1).
- Herrgården — vit 1800-talsbyggnad, åtta fönsteraxlar.
- Kvarnen och huset mittemot (vid älven).
- Gamla stationen.
- Den låga byggnaden vid Kvarnvägen (OSM-id okänd — Anders bekräftar).

D19b v5-leveransen ligger i `/tmp/d19b-v5/`. ORDER 405 börjar med att ersätta v4
med v5 i `documentation/leveranser/` och köra delarna i den ordning Anders angav.
