# ORDER 404 Del 3 — FPS före/efter D19b-renderingen

Mätt med `document.body.dataset.fps` (fpsMeter.ts, 500 ms rullande snitt),
headless Chromium via Playwright, M-platform laptop. Fyra format × tre hus
× två ljus = 24 mätningar per fas.

| Fas    | Medel | Min | Max |
|---|---|---|---|
| Före   | 17 fps | 16  | 20  |
| Efter  | 16 fps | 15  | 17  |

Före-fas = OSM-låda + gammal `MaltidensHusPass2`/`GastgivaregardPass2`/
`ChurchLandmark`-rendering. Efter-fas = Three.js-översatta D19b-modeller
(`D19bBuildings.tsx`) utan de gamla handritningarna. Kostnaden är ~1 fps
på 1280×720 desktop och liknande på 390×844 telefon-viewport — modellerna
tillför extra meshes men är fortfarande inom byns FPS-budget.

Fullständig data: `before/fps.json` och `after/fps.json`.
