# ORDER 406 Rapport — D19b profilering + Herrgård/kvarn/station-rättelser

**Datum:** 2026-12-22
**Gren:** `order-400`
**Ordern:** `documentation/orders/ORDER_406_D19B_PROFILERING_OCH_RATTELSER.md`

---

## Del 1 — Bildhastigheten (profilera + optimera)

### Mätning före och efter

| Vy | Upplösning | FPS före (dev) | FPS efter (prod preview) | Draw calls (prod) | Triangles (prod) | Mål ≥30 |
|---|---|---|---|---|---|---|
| Byn (900 m) | 1280×720 | 14.7 | **38.0** | 317 | 1,88 M | ✓ |
| Byn (900 m) | 390×844 (mobil-viewport) | 15.0 | **34.9** | 269 | 1,88 M | ✓ |
| Gatan (95 m) | 1280×720 | 15.8 | 34.4 | 317 | 1,88 M | ✓ |

**Alla tre vyer passerar 30-tröskeln i produktionsbygget.** Dev-serverns FPS (~15) var missvisande: Vite HMR + source-maps + ominimerad React tränger runtime-prestandan. Mätning gjord mot `npm run preview` (http://localhost:4173).

### Vad kostar — ablation i dev

System-för-system-test (`__nexusProfile.setVisible(name, false)`) visar att inget enskilt scene-sub-system flyttar FPS mer än 2-3 enheter i dev. Flaskhalsen i dev är global JS-overhead, inte en specifik renderer. Draw-call-heavy system: OsmBuildings (~800), ProceduralFacades (~400), CraftedLandmarks (~400), D19bBuildings (~150).

### Optimeringar

1. **Delat lit-material** (`translate.ts` `D19B_LIT_WINDOW_MAT` + `D19B_DARK_WINDOW_MAT`). Alla fönster i öppna hus delar ETT MeshBasicMaterial. Släckta hus (kyrkan, kvarnen, kaféhuset, stationen, torgets kafé) delar ett eget mörkt material som aldrig uppdateras. 175 separata material → 2 delade.
2. **Fönsterljuset uppdateras per speltimme**, inte per bildruta (`D19bBuildings.tsx` `lastHourRef`). Om `Math.floor(clockMinutes/60) === lastHour`, returnerar `useFrame` direkt. När timmen ändras sätts EN materialfärg som når alla öppna hus på en gång.
3. **LOD per hus** (`translate.ts` `buildLodProxy()` + `D19bBuildings.tsx` `THREE.LOD`). Nära (≤280 m) → full D19b-modell. Långt (>280 m) → enkel box + pyramidtak i modell-färger. På byns 900 m-vy är D19b-fönstren sub-pixel. Verifierat via `document.body.dataset.d19bLodLevel`.
4. **Geometri-sammanslagning** — inte eget steg. `makeBox` slog redan ihop fyra väggar + topp till en BufferGeometry (ORDER 404 Del 3). Vidareförsök att merge över färger kräver vertex-colors; inte nödvändigt då prod-FPS ligger över 30.

### Caveat mobil-mätning

Playwright `viewport: 390×844` använder fortfarande desktop-GPU. 34.9 fps är rätt *för desktop med mobil-viewport*; verklig mobil-FPS kan vara 15-25 och behöver testas på enhet. Rekommenderar att Vision Owner laddar `http://<lokal-ip>:4173` från sin telefon på samma nätverk.

### Filer

- `frontend/src/strategic/scene/d19b/translate.ts` — `D19B_LIT_WINDOW_MAT`, `D19B_DARK_WINDOW_MAT`, `winGlassMat()` singleton, `translateModel(model, lit)`, `buildLodProxy(...)`, `modelHeightBounds(...)`.
- `frontend/src/strategic/scene/d19b/D19bBuildings.tsx` — LOD-wrapping + `useFrame` per-timme-guard + manuell `lod.update(camera)`.
- `frontend/src/strategic/scene/OsmBuildings.tsx` — `lightingOsmBuildings()` filtrerar nu även `D19B_HANDCRAFTED_IDS`.
- `frontend/scripts/order406-profile.mjs`, `order406-profile-preview.mjs` — mätskript.

Commit: `dc70f86b`.

---

## Del 2 — Herrgården

**Rättat:**
- Tak `#6d655d` (varmbrun) → `#4a4844` (neutralt mörkgrått) — matchar D19b kontrollbildens skiffer/grafit.
- Lit fönster-pane skala 1.4× → 1.8× så glöden syns mot vita fasaden utan grannöverlapp (step 3.4 m, scaled width 2.52 m).
- Kamerapose: pitch 0.22 → 0.50, focus offset norrut (fz 108 → 120) så granen i mittfoten hamnar under frame-kanten.
- `lightingOsmBuildings()` filtrerar `D19B_HANDCRAFTED_IDS` så VillageWindows inte lägger OSM-polygon-fönster på hus där D19b äger fasaden.

**Svar till Anders — "är det ljussättningen eller materialet som gör huset grönt":**
- **Material:** fasadens `col: '#f1eee6'` är vit (inte grön). D19b-ritningen anger `frame: '#4d6157'` (teal-grön) runt fönstren men `translate.ts` renderar INTE `frame` på box-fönster (bara på cyl-rader). Så min rendering saknar grön ram helt — fasaden är ren vit.
- **Ljussättning:** `SUMMER_SKY.hemiGround: '#5f6c44'` (olivbrun) ger subtila gröna reflexer på vertikala ytor från marken. Men effekten är lätt.

Efter uppdatering ser fasaden vit ut. Se `frontend/reports/order406/jamforelser/herrgarden.png`.

**Fortfarande flaggat:** 2 ljusa patch-features på Herrgårdens tak kvarstår efter att `D19bBuildings`, `VillageWindows`, `VillageVenues` och `VillageLife` döljts (ablation-test). Källan oidentifierad — eventuellt `StreetLamps` eller `CraftedLandmarksD2`. Kräver djupare utredning.

Commit: `8ef5d9fe`.

---

## Del 3 — Kvarnen + älven

**Kartkontroll:** OSM-data (`frontend/src/strategic/data/grythyttan-world.json`) saknar helt `waterway=river` eller `stream` som linje nära kvarnen (eller någon annanstans i byn). `data.water` innehåller bara polygon-tjärnar: Jordantjärnen, Miljongruvan, Abborrtjärnen samt relationerna `r67579-r0` (Sör-Älgen) och `r1297105-r0` (Torrvarpen). Inga älv- eller bäcklinjer alls.

Per ordern ("Hittar du ingen sådan linje, flagga det och rita inget") har **ingen vattenyta eller gångbro ritats**. Kvarnens dammlucka och kaféhusets gångbro står kvar som geometri i D19b-modellerna men möter ingen renderad älv.

**FLAGGAT för Anders:** OSM-datat behöver kompletteras med älvlinjen (eventuellt Sverkestaån / Grythytteån). Alternativt kan vi lägga en manuell `vw-`-waterway i world-datan för Grythyttans älv om sträckningen är känd.

Ingen ny commit (ritade inget).

---

## Del 4 — Stationen

**Kartkontroll:** OSM-data saknar `railway=rail/disused/abandoned` vid stationen. Det finns bara gator (`Järnvägsgatan` `w191323431` + `w870510843`, `Stationsgatan` som cykelväg). D19b-modellens 2 spår ritas lokalt (följer inget OSM-objekt).

**Byggnadsrättelse:** Kryssfris mellan våningarna tillagd som 12 smala rutor på z=3.4-4.2 m (v5 `xtrim`-kind, renderas som vanliga mörka rutor eftersom stationen är `litAtEvening: false`).

**Kameravinkel matchar kontrollbild 08:**
- `snett-dag/kvall` (3/4 från spåren, pitch 0.42) ≈ *Snett ovanfrån, som i spelet* i kontrollbilden.
- `fasad-dag/kvall` (rakt framifrån, pitch 0.18) ≈ *Fasaden mot gatan*.
- Kvällsvarianten med mörka fönster ≈ *Kvällsljus: ingen verksamhet känd; fönstren är mörka*.

Mittgavel + urtavla + plattform + 2 spår syns från spelets vinkel (se `frontend/reports/order406/jamforelser/stationen.png`).

**FLAGGAT:** OSM-datat behöver den gamla järnvägslinjen (abandoned/disused) så spåren kan följa den verkliga sträckningen.

Commit: `af9323ae`.

---

## Del 5 — Jämförelsebilder

Side-by-side-bilder (D19b kontrollbild | spelbild dag | spelbild kväll):

- `frontend/reports/order406/jamforelser/herrgarden.png`
- `frontend/reports/order406/jamforelser/kvarnen.png`
- `frontend/reports/order406/jamforelser/stationen.png`

Inga träd framför kameran på fasad-vyerna (några står till sidorna men blockerar inte husets centrumlinje). Herrgårdens granar flyttades ut ur frame genom focus-offset + högre pitch (se Del 2).

Commit: *denna commit*.

---

## Flaggade frågor samlade

1. **Älven saknas i OSM-data** (Del 3): ingen `waterway=river/stream` linje vid Grythyttan. Vattenyta + bro inte ritade. Behöver kartdata eller manuell `vw-`-sträckning.
2. **Järnvägen saknas i OSM-data** (Del 4): ingen `railway=rail/disused/abandoned` vid stationen. D19b-modellens 2 spår ritas lokalt utan OSM-referens.
3. **Herrgårdens tak-"dormers"** (Del 2): 2 ljusa patch-features på taket kvarstår även efter ablation av D19bBuildings, VillageWindows, VillageVenues, VillageLife. Kräver djupare utredning (eventuellt StreetLamps / CraftedLandmarksD2).
4. **Riktig mobil-FPS-mätning** (Del 1): Playwright mobil-viewport använder desktop-GPU. Vision Owner behöver testa `http://<lokal-ip>:4173` från faktisk telefon.
5. **Låga byggnaden vid Kvarnvägen** (ORDER 405 Del 5): mitt tidigare förslag `w611766157` / `w611766158` passar inte — Anders säger huset i D19b är mycket längre än 17 m. Nytt förslag krävs eller OSM-datan behöver kompletteras.
6. **Kaféhusets identitet** (ORDER 405 Del 3): `w611766156` som kaféhuset mittemot kvarnen är fortfarande obekräftat.
7. **Stationens färg** (ORDER 405 Del 4 + ORDER 406 Del 4): röd är antagen (D19b LEVERANSNOT öppen fråga). Står stationen kvar idag?

---

## Nästa steg

- Vänta på Anders svar för frågorna ovan.
- När älv-sträckning + järnvägs-sträckning kommer in i OSM-datan: rita vattenyta + bro + spår som följer linjerna.
- Utred Herrgårdens tak-"dormers"-källa.
- Efter Del 5-svar (låga byggnaden): bygg den i D19b.
