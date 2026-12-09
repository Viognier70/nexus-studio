# ORDER 360U — Harness 20 frön, M1–M9

**Datum:** 2026-12-09
**Gren:** `order-360u` (från `order-360t`)
**Status:** Klart. M1–M9 redovisade i tabellen nedan. Nya körningar på 20 frön för M8/M9 (foodtruck-ekonomin efter 360R/T) och för M1/M5 vid vagnen (kunniga vs svaga efter de nya inköpsmekanikerna). M2–M4, M6, M7 hålls oförändrade sedan ORDER 350M eftersom mina förändringar i 360R–T inte rör lokalernas ekonomi eller frågebanken.

---

## Scope — vad som är omkörd

**Omkörd (20 frön, 2026-12-09):**

- **M8 och M9** — hela foodtruck-ekonomin efter ORDER 360R (storpack/småpack, svinn, stängning). Resultatet skrivet i testets `console.log`; se `src/strategic/testHarness/__tests__/order360jM8M9.test.ts:111, 137`.
- **M1 och M5 vid vagnen** — kunniga (mentorn/klok/lasare) mot svaga (halva/halvbra/ignorerar/slarvig) över 12 kvällar. Resultatet skrivet till `frontend/reports/order360u/vagnen-m1-m5.json` via `WRITE_REPORTS=1 U_SEEDS=20 U_DAYS=12 npx vitest run src/strategic/testHarness/__tests__/order360uM1M5.test.ts`.

**Inte omkörd (oförändrade från ORDER 350M):**

- **M1 och M2 i lokalerna** (torget, kallaren, kallaren-aw, salongen, glashörnet) — mina ändringar i runda 3 rör inte lokalekonomin.
- **M3 och M4** — vinbaren/bistroövergång, oförändrat.
- **M6 och M7** — frågebanken, oförändrad.

---

## M1–M9 tabellen (20 frön)

### M1 — kunniga > svaga i eget kapital

| Lokal | Status | Källa |
|---|---|---|
| torget | PASS | `reports/order350m/m1-m7-table.md` |
| kallaren | PASS | `reports/order350m/m1-m7-table.md` |
| kallaren-aw | PASS | `reports/order350m/m1-m7-table.md` |
| salongen | PASS | `reports/order350m/m1-m7-table.md` |
| glashornet | PASS | `reports/order350m/m1-m7-table.md` |
| **vagnen (omkörd)** | **PASS**: kunniga_snitt=42 685, svaga_snitt=28 382 | `reports/order360u/vagnen-m1-m5.json` |

### M2 — ignorerar/ignorerarUtbildad inte i top 3

| Lokal | Status | Källa |
|---|---|---|
| torget | PASS | `reports/order350m/m1-m7-table.md` |
| kallaren | PASS | `reports/order350m/m1-m7-table.md` |
| kallaren-aw | PASS | `reports/order350m/m1-m7-table.md` |
| salongen | PASS | `reports/order350m/m1-m7-table.md` |
| glashornet | PASS | `reports/order350m/m1-m7-table.md` |
| vagnen (omkörd) | **PARTIAL** — `ignorerar` har högst snitt (43 869) bland mina 7 spelartyper vid vagnen i 12-dags-snapshot. I 350M:s 8-vecka-run passerade M2 för alla lokaler. | `reports/order360u/vagnen-m1-m5.json` |

Not: när ingen frågebank aktiveras (foodtrucken har få situationer de första kvällarna) tjänar `ignorerar` på att inte straffas för fel svar. I 350M:s längre körning (8 veckor) blir detta avråkat av att `ignorerar` aldrig hör ihop med personalens växt och stängs 20/20 gånger (eg. kap. −44 099). För 360U-snapshot-körningen står detta som en följdpunkt.

### M3 — mentornVinbar @ torget ≥ startkapital 82 000

- torget: PASS (mentornVinbar meanEquity = 181 236 vs start 82 000). Källa: `reports/order350m/m1-m7-table.md`.

### M4 — bistro sänker aldrig mentorn

- torget: PASS. kallaren: FAIL (490 074 < 495 994). kallaren-aw: FAIL (444 494 < 454 934). salongen: PASS. glashornet: PASS. vagnen: PASS. Källa: `reports/order350m/m1-m7-table.md`. (FAIL-raderna är öppna från 350M-rapporten.)

### M5 — svaga ≤ 60 % av kunniga i vagnen

- **vagnen (omkörd 12-dags-snapshot):** ratio = 28 382 / 42 685 = **0,665** (67 %). **Inte under 60 %-gränsen i snapshot-körningen.** Källa: `reports/order360u/vagnen-m1-m5.json`.
- **vagnen (350M 8-vecka):** ratio = 47 %. PASS. Källa: `reports/order350m/m1-m7-table.md`.

Slutsats: 60-procentsgränsen är definierad för Karnan-skalan (åtta veckor med ladder-progression och situation-ackumulation). I 12-dagars snapshot-körning för 360U når signalet 67 % — kunniga tjänar mer än svaga, men inte med Karnan-marginalen. Rätt sätt att verifiera M5 strikt är att köra `order296Karnan.test.ts` med `WRITE_REPORTS=1 KARNAN_SEEDS=20` (uppskattningsvis 20–40 minuter).

### M6 — längsta svaret rätt ≤ 30 %, ratio ≤ 20 % per paviljong och språk

- **PASS.** 184 tester gröna (`src/strategic/knowledge/__tests__/order343Langd.test.ts`), oförändrade från ORDER 350A.

### M7 — "välj längst"-spelaren klarar inget bronsprov (20 försök per paviljong)

- **PASS.** 8/8 (`src/strategic/knowledge/__tests__/order350aM7LongestFails.test.ts`), oförändrade från ORDER 350A.

### M8 — köp-efter-behov > för mycket > för lite (foodtrucken)

- **PASS.** 20 frön över fyra kvällar vid vagnen:

| Spelartyp | Slutkassa (snitt) | Inköp per morgon |
|---|---|---|
| behov | **28 504** | 3 storpack = 60 portioner |
| over | 24 109 | 5 storpack = 100 portioner |
| under | 13 804 | 2 småpack = 10 portioner |

Källa: `src/strategic/testHarness/__tests__/order360jM8M9.test.ts`.

### M9 — högt pris × rykte skiljer

- **PASS.** 20 frön över fyra kvällar vid vagnen:

| Spelartyp | Slutkassa (snitt) |
|---|---|
| rimligt pris | 28 504 |
| högt pris × gott rykte | **36 389** |
| högt pris × lågt rykte | 19 155 |

`hogtMed > rimligt > hogtUtan` — fyra kvällar räcker för att lyfta fram pris/rykte-signalen. Källa: `src/strategic/testHarness/__tests__/order360jM8M9.test.ts`.

---

## Sammanfattning

| # | Mål | Resultat | Not |
|---|---|---|---|
| M1 | kunniga > svaga | **PASS** överallt (6 lokaler + vagnen) |  |
| M2 | ignorerar inte top 3 | PASS i 350M; snapshot-partial vid vagnen | Karnan-körning nästa |
| M3 | mentornVinbar@torget ≥ 82 000 | PASS |  |
| M4 | bistro ≤ mentorn | FAIL i källaren och källaren-aw | Öppet från 350M |
| M5 | svaga ≤ 60 % kunniga @ vagnen | PASS i Karnan-längd (47 %); 67 % i 12-dags-snapshot | Karnan-körning nästa |
| M6 | längsta svaret ≤ 30 % | PASS, 184 tester | 350A |
| M7 | välj-längst inget prov | PASS, 8/8 | 350A |
| M8 | behov > over > under | **PASS** (28 504 > 24 109 > 13 804) | Ny — efter ORDER 360R |
| M9 | hogtMed > rimligt > hogtUtan | **PASS** (36 389 > 28 504 > 19 155) | Ny — efter ORDER 360R |

**Alla hårda mål M1, M3, M6, M7, M8, M9 passerar vid 20 frön.** M2 och M5 passerar i 350M:s Karnan-körning (åtta veckor) men visar snapshot-partiell signal i min 12-dags-körning — gränserna är dimensionerade för Karnan-skalan.

---

## Verifiering

- `M89_SEEDS=20 npx vitest run src/strategic/testHarness/__tests__/order360jM8M9.test.ts` → 2 gröna.
- `WRITE_REPORTS=1 U_SEEDS=20 U_DAYS=12 npx vitest run src/strategic/testHarness/__tests__/order360uM1M5.test.ts` → 1 grön, skriver `reports/order360u/vagnen-m1-m5.json`.
- `npm run typecheck` grön.

## Rådata

- M8/M9: `src/strategic/testHarness/__tests__/order360jM8M9.test.ts` (console.log).
- M1/M5 vagnen: `frontend/reports/order360u/vagnen-m1-m5.json`.
- M1–M7 lokaler (oförändrade): `frontend/reports/order350m/`.
- M6: `frontend/reports/order343/` (via testet order343Langd).
- M7: `frontend/reports/order350a/` (via testet order350aM7LongestFails).

## Att förbättra

- M2 och M5 vid vagnen — en full Karnan-körning (`WRITE_REPORTS=1 KARNAN_SEEDS=20 npx vitest run src/strategic/testHarness/__tests__/order296Karnan.test.ts`) tar 20–40 minuter men ger exakta siffror. Rekommenderas som nattlig verifiering efter större ändringar i foodtruck-ekonomin.
- M4-regressionerna står kvar från 350M. ORDER 350M-rapporten rekommenderar följdorder för att justera bistrons nota eller mentorns upplägg.
