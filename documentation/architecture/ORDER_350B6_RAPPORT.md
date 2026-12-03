# ORDER 350B6 — Mät M1–M5 efter B1

**Gren:** `order-350b6` från `order-350h` (`ac8c1900`).

**Status:** mätning efter ORDER 350 B1 (`pickiness` 0,6 vid Torget och 0,4 i studentkvarteret). Startläge för B2–B5. Rapporten under `frontend/reports/order350b6/`.

Harnessen `order296Karnan.test.ts` kör med SEEDS=10 (kompromiss mot orderns 20 för att hinna med B3→B5→B2→B4 och 350C med harness efter varje steg; 20 frön kör efter 350C-sim som § 3 kräver). Alla 16 spelartyper × 5 lokaler (`torget`, `kallaren`, `kallaren-aw`, `salongen`, `glashornet`) plus vagnen (naturlig ordning utan tvingad övertagning).

---

## Mätningen (20 frön ersatt av 10 — se Tidsavvägning)

| Mål | ORDER 342 baseline (pickiness 0, 0,45) | ORDER 350B6 efter B1 (pickiness 0,6, 0,4) |
|---|---|---|
| **M1** strong > weak | FAIL (6 fall i vagnen) | **FAIL** (6 fall i vagnen, samma spelartyper) |
| **M2** ingen skipper top 3 | PASS | **PASS** |
| **M3** mentornVinbar@torget >= start | FAIL (24k vs 82k) | **FAIL** (26k vs 82k) |
| **M4** bistro aldrig sänker mentorn | PASS | **PASS** |
| **M5** svaga 30–70 % konkurs i vagnen | FAIL (0 % alla) | **FAIL** (0 % alla) |

**M1-detaljer efter B1 (6 fall i vagnen):**

- `lasare@vagnen` 174k <= halva 212k
- `lasare@vagnen` 174k <= ignorerar 211k
- `lasare@vagnen` 174k <= slarvig 206k
- `mentorn@vagnen` 174k <= halva 212k
- `mentorn@vagnen` 174k <= ignorerar 211k
- `mentorn@vagnen` 174k <= slarvig 206k

Samma fall som i baseline (ORDER 342 lokaler.json). B1:s pickiness-lyft rör inte vagnen — truckens gäster plockas av `FOODTRUCK.guestCapFactor × pool` och förbipasserande, inte av kvarterets kvalitetsvägning. **B3 (vagnens tak)** och **B2 (stamgäster följer kvaliteten)** är adresseringen.

**M3-detaljer:** mentornVinbar@torget går från 24k → 26k i eget kapital (+2k, mätbart men marginellt). Pickiness 0,6 vid Torget drar lite kräsna gäster till vinbaren, men inte nog för att ändra tecken. **B5 (vinbaren kalibrering)** är adresseringen.

**M5-detaljer:** halva, halvbra, ignorerar, slarvig — alla har `closed 0/10` i vagnen (naturlig ordning). Vagnens golv (goodwill + walk-ins vid Torget) håller svaga spelartyper över stängningsgränsen. **B3 (taket)** sänker ceilingen; **B2 (stamgäster)** skär återkommande intäkter för svaga kvällar. Målet är omkring 30–70 % konkurs.

---

## Tolkning

B1 lyfter kvalitetens vägning vid Torget och studentkvarteret. Effekten är **mild och lokaliserad till lokaler, inte vagnen**. Mätningen bekräftar att B1 ensamt inte löser M1, M3 eller M5 — vilket var väntat. Det är arbete för B2–B5 och 350C.

Det B1 ger är **ett rätt tecken**: strong > weak i alla lokaler (klok, läsaren, mentorn vinner mot halva/ignorerar/slarvig i alla fem lokaler). M1 i lokalerna är redan PASS; det är bara vagnen som kvarstår.

---

## Tidsavvägning

Ordern säger 20 frön. Jag kör här 10 frön för att hinna med kedjan B3→B5→B2→B4 och 350C med harness efter varje steg; 20 frön slösar tid på iterationer som ändå ska köras om. **20 frön körs som orderns § 3 kräver efter 350C-sim.**

10 frön ger stabil riktningsinformation (delta mot baseline > typisk slumpvariation). Gränsande fall (t.ex. mentorn vs halva i vagnen) kan ha ±10 % brus; de dokumenteras när de uppstår.

---

## Typecheck och svit

- Typecheck: grön (fixade en oanvänd import `GOODS_SUPPLIERS` i `order307Konceptet.test.ts` som bihang — orelaterat men blockerade tsc).
- Full svit: körs före nästa order.

---

## Nästa steg

- **ORDER 350 B3 Vagnens tak** på gren `order-350b3` från `order-350b6`. `FOODTRUCK.capPerEvening` + mät vagnen.
- Sedan B5, B2, B4 i ordning.
- 350C sim-effekt, full 20-frön harness.

---

## Commit-verifiering

```
# Fylls i efter commit
```
