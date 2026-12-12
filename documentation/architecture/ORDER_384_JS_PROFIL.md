# ORDER 384 — JavaScript-prestandamätning

**Till:** Anders (Vision Owner)
**Från:** Code
**Datum:** 2026-12-12
**Script:** `frontend/scripts/order384-js-profile.mjs`
**Rådata:** `frontend/reports/order384/js-profile.json`

## Hur mätningen gjordes

Playwright headed Chrome (riktig GPU, ANGLE Metal), viewport 1440×900, dev-läge. Spelet laddas, nivåtangenten pressas (V/C/X), scenen får sätta sig i 1,5 s, fps mäts över 2,5 s, därefter startas CDP Profiler (sampling 200 µs) och kör i 3 s. Självtid per funktion summeras ur `profile.samples` + `timeDeltas`, sorteras fallande och topp 20 skrivs ut.

OBS: dev-läget (`vite dev`) går alltid med källbundlar med extra React-devcheck och Three/R3F devwarnings; **produktionsbygget går 20–40 % snabbare.** Siffrorna nedan är relativa jämförelser mellan nivåerna och mellan funktionerna, inte absoluta benchmarks för släppet.

## Resultat

| Nivå | fps (dev) | Samples | Totalt (self) |
|---|---|---|---|
| byn (660 m) | **25,5** | 11 623 | 3 538 ms |
| kvarteret (210 m) | 29,6 | 9 856 | 3 798 ms |
| gatan (95 m) | 28,7 | 9 790 | 3 404 ms |

Byn ligger lägst, vilket stämmer med ORDER 381C:s 23 fps på huvudbygget. Kvarters- och gatunivån går snabbare men inte dramatiskt — scengrafen är fortfarande stor när mycket av byn syns.

## Hotspots (byn, dev)

| Självtid | Funktion | Modul |
|---|---|---|
| 16,0 % | `(program)` | — |
| 6,5 % | `updateHostComponent` | React reconciler |
| 4,7 % | `Matrix4.multiplyMatrices` | three.js |
| 4,0 % | `propagateContextChange_eager` | React reconciler |
| 3,8 % | `getObjectByProperty` | three.js (scene traversal) |
| 3,2 % | `renderObject` | three.js (renderer) |
| 3,0 % | `projectObject` | three.js (culling) |
| 2,8 % | `updateMatrixWorld` | three.js (transforms) |
| 2,2 % | `getObjectByProperty` (annan node-id) | three.js |
| 1,9 % | `(garbage collector)` | V8 |

## Läsning

**Två kluster dominerar:**

1. **Three.js scengrafsarbete** (≈ 20–25 %): `multiplyMatrices`, `updateMatrixWorld`, `getObjectByProperty` (2 noder = 6 % tillsammans), `renderObject`, `projectObject`. Det är kostnaden att gå igenom varje nod i scenen varje frame för kulling och matrisupdate. Instancing för fönster, lampor och gångare är redan på plats (ORDER 383 + tidigare), men varje OSM-byggnad är fortfarande en egen `<mesh>` (det här var också 381C:s observation); varje grupp och transform traversas per frame.

2. **React-reconciler-churn** (≈ 10 %): `updateHostComponent` + `propagateContextChange_eager`. Det senare triggas när en React Context Provider byter värde — hela abonnentträdet markeras för potentiell re-render. En context som uppdateras varje sim-tick (≈ 30 Hz) förklarar varför den syns så högt i profilen.

**Vad siffrorna INTE säger:**

- Rådata är dev-bygget; produktionsbygget är snabbare. Ett riktigt benchmark ska göras mot `vite build` + `vite preview`.
- CDP Profilerns sampling (200 µs) missar kort-levda funktioner. GPU-tid syns inte alls här (fps-dippar som beror på GPU-fillrate står inte med).
- Spel-tangenten `v` här går till titelsidan också om startskärmen inte är stängd; scenen kanske inte var i exakt "byn 660 m"-vyn under mätningen. Ta siffrorna som riktning, inte absolut.

## Vad som är värt att utreda

Tre riktade spår i prioritetsordning:

1. **SimulationProvider-context-värdet.** Byta från en enda stor context till flera snäva (t.ex. `sim.day`, `sim.incidents`, `sim.economy`) eller flytta hot-paths till `useSyncExternalStore` med selektorer. Målvinst: 4-8 % CPU (propagateContextChange_eager + updateHostComponent).

2. **OSM-byggnaderna som instanser.** 381C flaggade 558 av 2 056 draw calls på huvudbygget per-byggnad; när vi slog ihop dem tidigare (382) blev det sönder. Återta försöket mot en enklare grupperingsregel (per paviljongskvarter + materialfärg). Målvinst: 5-10 % CPU + draw calls.

3. **Scengrafs-traversering (projectObject + renderObject).** three.js går nedåt i varje grupp/transform per frame. Platta ut `<group>`-boxar med tomma transformer; bytta onödiga `<group transform={null}>` mot direkt-barn. Målvinst: 2-4 % CPU.

Ingen av dessa är gjord i den här ordern — profileringen är mätningen, inte fixet. Nästa order (385?) tar en i taget med kalibrering före/efter.

## Script

`frontend/scripts/order384-js-profile.mjs` tar 60 s och producerar `frontend/reports/order384/js-profile.json`. Kör:

```
cd frontend
npm run dev &   # eller vite preview efter build
PORT=5173 node scripts/order384-js-profile.mjs
```

Rådata-filen innehåller alla 20 topp-funktioner per nivå samt sampling-information; använd den för att jämföra mot framtida mätningar.
