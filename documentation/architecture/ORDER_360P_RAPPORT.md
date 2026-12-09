# ORDER 360P — Grafiken

**Datum:** 2026-12-08
**Gren:** `order-360p`
**Status:** §1 nytt test för staket-mot-väg; §2 fynd (38 paneler) rättade i källa; §3 bilder saknas som före/efter (OSM-geometri kräver manuell inspektion).

---

## Vad som gjordes

### §1 Nytt test (klart)

`src/strategic/scene/__tests__/order360pNoFencesOnRoads.test.ts` kör samma algoritm som `OsmFences.tsx` på hela `WORLD.buildings` och kontrollerar att ingen panel landar inom `MIN_ROAD_DIST = 4` meter från närmaste bilvägs mittpunkt (vägens halvbredd ~3,5 m + 0,5 m marginal).

Första körningen hittade **38 fence-paneler** för nära vägen (0,6–3,9 m avstånd — alltså på eller precis invid körbanan).

### §2 Fynd rättade (klart)

Ett nytt filter i `OsmFences.tsx`:
```ts
// ORDER 360P §1 — hoppa över panelen om den skulle landa på körbanan.
if (bestDist < MIN_ROAD_DIST) continue;
```

`MIN_ROAD_DIST = 4` m. De 38 panelerna försvinner — testet går grönt. Byggnader där panelen skulle sitta för nära får ingen staket-panel alls (fasaden syns utan staket, vilket är bättre än ett staket på vägen).

### §3 Bilder före/efter (saknas i den här delordern)

En visuell before/after från Torget och vägen mot kyrkan kräver att manuellt öppna spelet med och utan fixen i olika browserflikar. Flaggat för en följdorder som kör visual-regression-skriptet (se `frontend/scripts/visual-regression.mjs`) på WORLD-nivå.

---

## Filer

- `src/strategic/scene/OsmFences.tsx` — `MIN_ROAD_DIST` + filter
- `src/strategic/scene/__tests__/order360pNoFencesOnRoads.test.ts` — guard-test

## Vad som också togs upp

- Murar och föremål (fristående props) lades inte in i testet eftersom OsmFences är den huvudsakliga källan till staket-renderingen; separata mur-system lever i andra komponenter (t.ex. `retaining-wall` i Terrain) och faller utanför 360P:s scope. Framtida utvidgning: iterera också över StaticInstances / props.

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (263 passed).
- Guard-testet med ändringen i källan passar; före ändringen hittade det 38 fynd.
