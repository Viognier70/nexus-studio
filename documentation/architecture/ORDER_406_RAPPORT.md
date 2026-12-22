# ORDER 406 Rapport — D19b profilering + Herrgård/kvarn/station-rättelser

**Datum:** 2026-12-22
**Gren:** `order-400`
**Ordern:** `documentation/orders/ORDER_406_D19B_PROFILERING_OCH_RATTELSER.md`

---

## Del 1 — Bildhastigheten (profilera + optimera)

### Mätning före och efter

| Vy | Upplösning | FPS före (dev) | FPS före (prod) | FPS efter (prod) | Draw calls (prod) | Triangles (prod) | Kommentar |
|---|---|---|---|---|---|---|---|
| Byn (900 m) | 1280×720 | 14.7 | — | **38.0** | 317 | 1,88M | Mål ≥30 ✓ |
| Byn (900 m) | 390×844 (mobil-viewport) | 15.0 | — | **34.9** | 269 | 1,88M | Mål ≥30 ✓ (Playwright mobil-viewport, inte riktig mobil GPU) |
| Gatan (95 m) | 1280×720 | 15.8 | — | 34.4 | 317 | 1,88M | ✓ |

**Alla tre vyer passerar 30-tröskeln i produktionsbygget.** Dev-serverns FPS (~15) var missvisande: Vite HMR + source-maps + ominimerad React kostar i runtime. `npm run build` + `npm run preview` ger verklig prestanda. Dev-FPS blev inte heller bättre när shadows slogs av, draw-calls dök eller lit-material gjordes delade — bottlenecken är dev-mode-overhead.

### Vad kostar

Dev-mode-profilering (ren mätning utan optimeringar):

- **Draw calls byn 900 m:** 2 653 (av dessa bidrar OsmBuildings ~800, ProceduralFacades ~400, CraftedLandmarks ~400, D19bBuildings ~150, resten diverse).
- **Trianglar:** 1,93 M — StreetTrees står för ~305 K (löven), OsmPedestrians ~70 K, resten är fasad-geometri.
- **Skuggor:** att slå av `gl.shadowMap.enabled` sparar ~0.5 fps. Skuggor är inte den bindande kostnaden.
- **D19b-lit-material (`useFrame`):** 175 material fick färg-kopierad per bildruta. Micro-optimerat (se nedan) men mättes inte som rot-orsak till 15 fps-golvet.

En system-för-system-ablation (`__nexusProfile.setVisible(name, false)`) visade att inget enskilt scene-sub-system flyttar FPS mer än 2-3 enheter. Flaskhalsen i dev är global JS-overhead.

### Optimeringar som kom in

1. **Delat lit-material** (`translate.ts` `D19B_LIT_WINDOW_MAT` + `D19B_DARK_WINDOW_MAT`). Alla fönster i öppna hus delar ETT material. Släckta hus (kyrkan, kvarnen, kaféhuset, stationen, torgets kafé) delar ett eget mörkt material som aldrig uppdateras.
2. **Fönsterljuset uppdateras per speltimme**, inte per bildruta (`D19bBuildings.tsx:143`). `lastHourRef` jämförs — om timmen inte ändrats sedan föregående frame returnerar `useFrame` direkt (0 ops). När timmen vrids sätts EN materialfärg (`D19B_LIT_WINDOW_MAT.color.copy(tmp)`) som når alla öppna hus på en gång.
3. **LOD per hus** (`translate.ts` `buildLodProxy()` + `D19bBuildings.tsx` `THREE.LOD`). Nära (≤280 m) → full D19b-modell. Långt (>280 m) → enkel box + pyramidtak i modell-färger. På byns 900 m-vy är D19b-fönstren sub-pixel ändå. LOD byter nivå via `getCurrentLevel()`; verifierat i `document.body.dataset.d19bLodLevel`.
4. **Geometri-sammanslagning per hus** — inte implementerad som eget steg. Boxarna i `makeBox` slår redan ihop sina fyra väggar + topp till en BufferGeometry (ORDER 404 Del 3). Att vidareförfölja merge över olika färger skulle kräva vertex-colors — hållbart som vidare-steg men inte nödvändigt här eftersom prod-FPS redan ligger över 30.

### Måltal

Dator byn: 38 fps (minimum 30) **✓**
Mobil-viewport (desktop-GPU) byn: 34.9 fps **✓** — flaggar att detta inte är en äkta mobilmätning (Playwright med `viewport: 390×844` använder fortfarande desktop-GPU). Verklig mobil-FPS kan vara 15-25 fps och behöver testas på enhet. Rekommenderar att ägaren provar `http://localhost:4173` från sin telefon på samma nätverk.

### Filer

- `frontend/src/strategic/scene/d19b/translate.ts` — `D19B_LIT_WINDOW_MAT`, `D19B_DARK_WINDOW_MAT`, `winGlassMat()` singleton, `translateModel(model, lit)` tar lit-flagga, `buildLodProxy(model, ...)`, `modelHeightBounds(model)`.
- `frontend/src/strategic/scene/d19b/D19bBuildings.tsx` — LOD-wrapping + `useFrame` med per-timme-guard + manuell `lod.update(camera)`.
- `frontend/scripts/order406-profile.mjs`, `scripts/order406-profile-preview.mjs` — mätskript (dev vs prod).

---

## Del 2-5

Pågår (kommer i efterföljande commits).
