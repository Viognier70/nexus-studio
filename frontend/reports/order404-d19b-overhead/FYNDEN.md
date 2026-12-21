# ORDER 404 Del 3 — fynd och nästa steg

## Jämförelse snett ovanifrån med D19b-kontrollbilderna

Spelets UI är dolt via `page.evaluate` som gömmer allt i DOM som inte är
canvasen (eller en förälder till den). Samma kameravinkel som D19b:
elevation ≈40°, azimuth ≈-30°-ish per modell. Distance tillräckligt för
att hela huset ska synas.

Sida-vid-sida i `compare/`:
- **Måltidens hus / Sevillapaviljongen** (`maltid-compare.png`) — det färgade
  glastaket, de utspärrade pelarna och den vita flygeln syns tydligt. Stämmer
  väl överens med D19b-kontrollbilden.
- **Kyrkan** (`kyrkan-compare.png`) — röd träkyrka med långhus, korsarm,
  torn med huv och spira, mörkt grågrönt tak. Stämmer väl.
- **Gästgivaregården** (`gast-compare.png`) — ser olik ut mot kontrollbilden.
  Se nedan.

## Ingen gammal OSM-låda ligger kvar inuti nya D19b-husen

Diagnostik i `../order404-overlap-diag/`:
- `all-on.png` — allt syns (basläge).
- `no-d19b.png` — D19bBuildings döljt: de nya husen försvinner, platsen
  står TOM. Alltså finns ingen överlappande OSM-låda eller äldre handcrafted
  landmark vid de tre OSM-id:en (`w193810975`, `w869907961`, `w869907964`).
- `no-player.png` — identisk med `all-on.png`: PlayerBusiness är inte med
  i bilden vid Gästgivaregården-fokus.
- `only-d19b.png` — bara D19bBuildings aktivt. Visar tydligt att det är VÅR
  modell som rendras, inte en gammal låda.

**Slutsats:** inga rester av gamla renderare, boxar är inte överlappande.
Problemet med Gästgivaregården är modellens **orientering**.

## Gästgivaregårdens orienteringsproblem

`D19bBuildings.tsx` roterar varje modell så dess +x-axel följer OSM-polygonens
**längsta kant** (OBB-vinkeln). Men OBB-vinkeln är ambivalent: den säger inget
om vilken sida av polygonen som är "gatans sida".

Resultat för Gästgivaregården (`w869907964`, OBB-angle -95°): modellens södra
fasad (y=0 i bygg.js) hamnar vänd mot **väster i världen** — alltså i fel
riktning. När kameran står söder-sydöst om huset ser vi mestadels de ljusa
takytorna och gavlarna, inte de röda sydväggarna. Därav "WHITE walls med
RED gable roof" i stället för D19b:s "RED walls med GREY mansard".

Måltidens hus och Kyrkan har mindre dramatiska rotationer så effekten är
inte lika synlig där. Men samma rot till fel kan påverka även dem.

**Fix:** per-id `extraRotY`-offset i `D19bBuildings.PLACEMENTS` (fältet finns
redan i typen, bara inte använt). För Gästgivaregården: `extraRotY: Math.PI`
troligen rätt. Behöver testas och trimmas.

Alternativ: byt till en orienteringsregel baserad på närmaste vägens riktning
(så fasaden alltid vänds mot gatan). Mer arbete men mer robust.

## OSM-id-förslag för campus-paviljongen + torgets hus

Se `../order404-osm-id-proposal/OSM_ID_FORSLAG.md`. Tabell med id + adress +
små kartbilder per kandidat. **Guldkringlan-huset** (`w869907962`) är säker;
övriga torget-hus och campus-paviljongen kräver ditt godkännande innan jag
bygger dem.

## FPS-profilering

Se `../order404-fps-profile/FPS_PROFILE_RESULT.md`. Sammandrag:

- **Byn-nivå baseline är 32 fps på 1280×720 och 38 fps på 390×844** — vi är
  alltså redan över 30 fps-målet i den vyn, tvärtemot vad close-up-mätningen
  tidigare visade.
- **Close-up (16-17 fps)** är där problemet ligger: ProceduralFacades LOD 0
  och D19b:s många draw calls per hus kickar in.
- **Största enskilda kostnad:** OsmBuildings (+8 fps när avstängd), sedan
  ProceduralFacades (+7 fps). Shadows PCFSoft kostar 5 fps.
- **Lättaste fixarna:** Shadows → PCFShadowMap (+5 fps), DPR till `[1, 1.5]`
  (+4 fps), merge D19b-box-geometrin till en BufferGeometry per box (+5 fps,
  minskar draw calls dramatiskt).

Om du godkänner 1-2 av dessa startar jag där.
