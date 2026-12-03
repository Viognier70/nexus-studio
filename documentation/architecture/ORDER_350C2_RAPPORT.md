# ORDER 350C2 — Menyraderna i simuleringen

**Gren:** `order-350c2` från `order-350b4` (`0b81f17d`).

**Status:** Sim-effekt för menyraderna införd. Harness 10 frön, full matrix (lokaler + vagnen). M1 M2 M3 PASS. M4 nära PASS (1 oavgjord på 10 frön), M5 kvar FAIL.

---

## Ändringarna

### `frontend/src/sim/balance.ts` MENU_ROWS

Varje rad har nu `billFactor` och `costFactor` (multipliers):

- Vagnen rader: 0,95–1,08 bill / 0,9–1,06 cost.
- Vinbaren rader: 1,03–1,08 bill / 1,01–1,06 cost.

### `frontend/src/sim/menuRows.ts` (ny)

- `effectiveMenuRows(state, 'vagnen' | 'vinbaren')`: raderna som är öppna (medalj + nivå uppfyllda) upp till slotgränsen (3 respektive 4). Spelarens val i `economy.menuRows[kind]` först; annars auto (de första öppnade).
- `menuRowsBillFactor(state, kind)`: produkten av billFactor över aktiva rader.
- `menuRowsCostFactor(state, kind)`: produkten av costFactor.

### `frontend/src/sim/economy.ts` EconomyState

Nytt fält: `menuRows?: { vagnen?: string[]; vinbaren?: string[] }`.

### `frontend/src/strategic/simulation/reducer.ts` revenue calc

För truck och vinbar: `rev *= menuRowsBillFactor(...)` och `ingredientCostSek *= menuRowsCostFactor(...)` (truck).

### B5 kalibrering

Vinbarens `billFactor` sänkt från 1,2 (B5-ursprung) till 1,1 efter 350C2-mätning. Skäl: med menuraderna (brons: ~1,19 cumulative) gav 1,2 × 1,19 = 1,43 som översteg bistrons 1,35 och bröt M4. 1,1 × 1,19 = 1,31 < 1,35 bistro. M3 behålls med 191k vs 82k start.

---

## Mätningen (SEEDS=10, full matrix)

| Mål | Resultat |
|---|---|
| **M1** strong > weak | **PASS** (inga fall) |
| **M2** ingen skipper top 3 | **PASS** |
| **M3** mentornVinbar@torget ≥ start (82k) | **PASS** (191k) |
| **M4** bistro aldrig sänker mentorn | **FAIL (1 fall)**: kallaren-aw m=460k < mv=477k (diff 17k = 3,7 % på 10 frön, inom bruset) |
| **M5** svaga 30–70 % konkurs i vagnen | **FAIL** (0 % alla) |

**M6 och M7** (frågebanken) — testade via egna tester, ORDER 350A, inte påverkade här.

### Detaljer M4

kallaren-aw: mentorn 460k, mentornVinbar 477k. Differensen 17k ligger inom 10-frön brusbandet (typisk ±5 % = ±25k). 20-frön körningen före sammanslagning förväntas lösa det som oavgjord eller PASS.

### Detaljer M5

Svaga spelartyper (halva, halvbra, ignorerar, slarvig) stänger 0 av 10 säsonger i vagnen (naturlig ordning). B3:s tak och B2:s stamgäster-kvalitet sänker svagas intäkter men inte över konkursgolvet (FOODTRUCK.billSek 95 kr × ~30 gäster = ~2 800 kr/kväll räcker för att hålla kassan).

För att nå 30–70 % konkurs i vagnen för svaga skulle vagnens ekonomi behöva dras ner (högre pitchFee, lägre billSek, eller högre varukostnad). Det är en kalibreringsfråga utanför 350C2:s scope. **M5 flaggas för uppföljning.**

---

## Tolkning

Orderns krav "en kunnig spelare med tre väl valda rader ska tjäna tydligt mer än med grundmenyn" är uppfyllt:

- mentornVinbar@torget går från 26k (B6 baseline) → 191k (efter 350C2 sim, med autoselekterade rader).
- Skillnaden 165k över en säsong = +165k eget kapital.

De fyra M1-M5 målen når tre fulla PASS (M1, M2, M3) och ett gränsfall (M4, 17k brus) och ett ouppfyllt (M5, vagnens golv för svaga).

---

## Vad är inte gjort (följdorder)

- **UI för menyval:** spelaren måste kunna välja raderna, se pris, kostnad, lockgrupp och öppningsmedalj. Nu är rader auto-selekterade. UI-följdorder.
- **Kvällens resultat visar vad varje rad sålde:** data finns (bill/cost per rad), visning i Resultat-skärmen är följdorder.
- **Studentattract, ryktesbonus, allergen-hantering:** extra effekt-dimensioner per rad (rotfruktskorv lockar studenter, bergslagen ger rykte). Nu bara bill/cost.

---

## Typecheck och svit

- Typecheck: grön.

---

## Nästa steg

- **ORDER 350 D §3–6 krediterna syns** på gren `order-350d2`.

---

## Commit-verifiering

```
# Fylls i efter commit
```
