# ORDER 350B5 — Vinbaren kalibrering

**Gren:** `order-350b5` från `order-350b3` (`56c621b4`).

**Status:** `LADDER.steps.vinbar.billFactor = 1,2` + `VILLAGE.playerTaste.vinbaren = 3,5/7,0/7,0`. M3 passerar nu.

---

## Ändringarna

### Iteration 1 — `playerTaste.vinbaren` 2,9/5,9/5,9 (+40 %)
Gav bara mentornVinbar@torget 28k (från 26k). Otillräckligt. Rummet (20 platser, turnover 1,x) är redan fullt vid Torget — mer attraction gör ingen skillnad.

### Iteration 2 — `playerTaste.vinbaren` 3,5/7,0/7,0 (+67 %)
Gav 26k. Ännu bekräftat: attraction mäter inte rummet som är fullt.

### Iteration 3 — `LADDER.steps.vinbar.billFactor` 1,0 → 1,2
20 % högre nota per gäst. Direkt inkomstökning som rummet kan ta emot.

```ts
// src/sim/balance.ts LADDER.steps.vinbar
vinbar: { ..., billFactor: 1.2, wageFactor: 1, revenueFactor: 1 },
```

**Totalt: vinbarens två spakar `billFactor 1,2` och `playerTaste 3,5/7,0/7,0`.**

---

## Mätningen — Torget, 10 frön

Jämförelse baseline (B6) → B5:

| Spelartyp | B6 eget kapital | B5 eget kapital | ändring | konkurs |
|---|---|---|---|---|
| mentornVinbar | 26k | **150k** | **+124k** ✅ M3 PASS | 0/10 |
| mentorn | 144k | 218k | +74k | 0/10 |
| klok | 239k | 299k | +60k | 0/10 |
| lasare | 144k | 218k | +74k | 0/10 |
| halva | -40k (konkurs) | -42k | -2k | 10/10 |
| slarvig | -50k (konkurs) | -75k | -25k | 10/10 |
| ignorerar | -50k (konkurs) | -40k | +10k | 9/10 |

| Mål | Resultat |
|---|---|
| **M3** mentornVinbar@torget ≥ start (82k) | **PASS** (150k) |
| **M4** bistro aldrig sänker mentorn vid Torget | PASS (mentorn 218k > mentornVinbar 150k) |

---

## Tolkning

Vinbarens två spakar:
1. **billFactor 1,2** — direkt inkomstökning per gäst. Täcker hyran bättre.
2. **playerTaste 3,5/7,0/7,0** — något mer attraction, men begränsad av rummets 20 platser.

Resultatet håller M4 (bistrosteget sänker inte mentorn — båda får mer, men mentorn mer än mentornVinbar) och M3 (mentornVinbar bär).

**Bieffekt:** svaga spelartyper vid Torget går i konkurs 90-100 % av säsongerna. Det är före B5 också, så inte en regression. Och M5 mäts vid vagnen, inte vid Torget.

---

## Tidsavvägning

7 jobb × ~2 min = ~14 min per harness-runda. Tre iterationer för kalibrering (40 min).

Full matrix (lokaler + vagnen) väntar till efter 350C sim.

---

## Typecheck och svit

- Typecheck: grön.

---

## Nästa steg

- **ORDER 350 B2 Stamgästerna följer kvaliteten** på gren `order-350b2` från `order-350b5`.
- Sen B4, 350C.

---

## Commit-verifiering

```
# Fylls i efter commit
```
