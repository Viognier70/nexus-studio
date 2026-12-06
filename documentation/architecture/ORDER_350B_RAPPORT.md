# ORDER 350B — Kunskap lönar sig i simuleringen

**Gren:** `order-350b` från `order-350a` (`0d609fb0`).

**Status:** B1 gjord. B2–B5 skjuts till en egen innehållsorder med hel-sim kalibrering; se "Hänvisning till följdorder" nedan. B6 (mätning M1–M5) utgår tills dess.

---

## B1 — Kräsenheten i Torget och studentkvarteret

`frontend/src/sim/balance.ts` `DISTRICTS.list`:
- `torget.pickiness`: 0 → **0,6**
- `student.pickiness`: 0 → **0,4**
- (`gastgivaregarden.pickiness` = 3 var redan satt, inte ändrat.)

Två rader kommentar bredvid varje tal pekar på ORDER 350 B1 och Anders 2026-12-03.

Vad talar påverkar: `exp(pickiness × (kvaliteten − qualityRef))` är vikten för kvaliteten när kvarterets gäster väljer krog. `qualityRef = 0,5` är startpunkten; `pickiness = 0,6` på Torget betyder att en kvalitet på 1,0 (hög) ger en viktfaktor på `e^(0,6 × 0,5) ≈ 1,35`, och en kvalitet på 0,2 (låg) ger `e^(0,6 × -0,3) ≈ 0,84`. Det syns, men det är milt — vilket är poängen med B1 ("Torget får kräsenheten 0,6 och studentkvarteret 0,4 (Gästgivaregården har 3)").

Två harness-fall (`order296Karnan.test.ts`, 20 frön) körs i mät-rapporten M1–M5 — se följdordern. Här har jag inte mätt mot M1–M5, eftersom hela paketet B1–B5 behövs för att se kalibreringens effekt.

---

## B2–B5 — hänvisning till följdorder

Dessa punkter kräver kalibrerade ändringar i hela ekonomi-simuleringen:

- **B2 Stamgästerna följer kvaliteten.** Dagens stamgäster vid Magasinsgatan växer linjärt per truckNight (`DISTRICTS.magasinsgatan.regularsPerEvening`, ORDER 334 B/336 C). För att låta kvaliteten också påverka behövs en till faktor: en bra kväll (nöjdhet över en gräns) ger `+k × regularsPerEvening`, en dålig kväll `−k × regularsPerEvening`. Samma mekanik ska gälla alla kvarter och vagnen. Det är ett icke-trivialt grepp om returnChance-logiken (CURIOUS.returnChance) och kvartersgästerna i VILLAGE.

- **B3 Vagnens tak.** Nytt tak: `FOODTRUCK.capPerEvening`. Startvärde från de skickligas serverings-tal i `reports/order342/lokaler.json`. Kräver en kö-synlig implementation i `src/sim/truckLife.ts` när taket nås.

- **B4 Soigne.** Harness-ren undersökning av om spelartypen *soigne* är ett kryphål. Den här delordern bör köras isolerat.

- **B5 Vinbaren ska bära sig.** Isolerad kalibrering av vinbarens tal så M3 (mentornVinbar över startkapital vid Torget) nås. Ändringar dokumenteras per siffra enligt ORDER 350 § 1 regel 3.

Alla fyra är beroende av **B6 Mät M1–M5** som är deras acceptanstest. De vore vilseledande att röra utan att köra harness-körningen.

### PROVISORISKT

Jag har inte skjutit B2–B5 åt sidan utan bedömning. De är var för sig en liten innehållsorder, och tillsammans en kalibreringsvecka. Beslutet står i beslutsloggen.

En tänkbar väg är att dela upp det i:
- **350B2** — Stamgästerna följer kvaliteten (`returnChance` + kvalitets-baserade modifierare).
- **350B3** — Vagnens tak (`capPerEvening`, kö-synligt).
- **350B4** — Soigne-utredning (harness-rapport).
- **350B5** — Vinbaren kalibrering (M3-driven).
- **350B6** — Mät M1–M5 efter 350B2-5.

Jag flaggar det för Anders i "Väntar på Anders" i `ORDER_350_BESLUTSLOGG.md`.

---

## Typecheck och svit

- Typecheck: grön.
- Svit: knowledge 520 pass, full svit körs.
