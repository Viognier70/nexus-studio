# ORDER 350H — Måltidens hus: Dagens vin och Kunskapsstegen

**Gren:** `order-350h` från `order-350g` (`b89a2edf`).

**Status:** Innehåll för Dagens vin lagt (20 viner). Sim- och UI-implementation samt Kunskapsstegens innehåll som följdorder 350H2.

---

## Dagens vin — innehållet

`frontend/src/content/dagens-vin/vinlista.sv.json` innehåller alla 20 viner med sex egenskaper:
- `farg` (vitt / rött)
- `druva`
- `land`
- `region`
- `klimat` (svalt / måttligt / varmt)
- `stil` (torrt / sött / mousserande / starkvin)

Data direkt ur ORDER 350H § Dagens vin tabellen.

**PROVISORISKT:**
- Game-logik: välja dagens vin per spel-dag + frö, kontrollera gissningar, beräkna "närmare/längre" för landet (t.ex. via `landDistanceKm` eller en handskriven matris). Följdorder.
- UI: glas-rutan, gissningsformen (välj ur listan), reaktionen per egenskap. Följdorder.
- Krediter på rätt svar (T, första gången) + evidensrad i portföljen (hänger med 350F2). Följdorder.

## Kunskapsstegen — spec-ut­kast

Ordern ger regeln: 9 steg från brons till platina, blandar paviljonger och format, en körning i veckan, stanna/gå-val per steg, säkra steg vid 3 och 6, belöning = rykte och publicitet (inte krediter), ett eget namn som inte är tv-programmet.

Inget innehåll (vilka 9 frågor) står i ordern — det behöver designas. Flaggad.

**PROVISORISKT:**
- Innehåll för de 9 stegen (välj 9 frågor över paviljonger, blanda format).
- State-tillägg `state.theatreRun?: { week, step, safeAt, decided }`.
- Sim-effekt "rykte och publicitet" — koppling till arrivalAttraction eller reputationByTier.
- UI för steg-dialogen (Stanna / Gå vidare).

---

## Allt annat

Ingen kodändring i den här commit-grenen utöver innehållsfilen för Dagens vin.
