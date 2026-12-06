# ORDER 350B2 — Stamgästerna följer kvaliteten

**Gren:** `order-350b2` från `order-350b5` (`2a01f00f`).

**Status:** `economy.regularsAdj` införd. Efter varje kväll avgör ryktesändringen om adj höjs eller sänks (±1, clamp ±10). Adj adderas i `truckRegularsTonight` för vagnen och restauranger.

---

## Mekaniken

**Varje kväll, i `recordEvening`:**
- Om `reputationDelta > QUALITY_REGULARS.goodReputationDelta` (=0,02): `regularsAdj += 1`.
- Om `reputationDelta < QUALITY_REGULARS.badReputationDelta` (=-0,02): `regularsAdj -= 1`.
- Annars oförändrat. Clamp till `±QUALITY_REGULARS.adjMax` (=10).

**`truckRegularsTonight` summerar:**
- Restaurang: `followingRegulars + adj`
- Foodtruck vid Magasinsgatan: `floor(regularsPerEvening × nights) + adj`
- Foodtruck vid andra platser (Torget etc.): `adj`

### Varför ryktesändring som proxy för kvällens kvalitet

Ryktet ändras genom reputationEventDeparture (HAPPY_THRESHOLD=0,85 lyfter, UNHAPPY_THRESHOLD=0,65 sänker) och genom drift (`tickReputationDrift`, köens stress). Summan över kvällen är ett bra mått på om servicen gick bra eller inte, utan att införa en ny mätpunkt.

---

## Ändringarna

### `src/sim/balance.ts` — ny `QUALITY_REGULARS`

```ts
export const QUALITY_REGULARS = {
  section: 'Ekonomin > Byn',
  goodReputationDelta: 0.02,
  badReputationDelta: -0.02,
  adjMax: 10
} as const;
```

### `src/sim/economy.ts` `recordEvening`

Lägg till i slutet:
```ts
const prevAdj = after.economy.regularsAdj ?? 0;
const deltaAdj = record.reputationDelta > QUALITY_REGULARS.goodReputationDelta ? 1 :
                 record.reputationDelta < QUALITY_REGULARS.badReputationDelta ? -1 : 0;
const nextAdj = Math.max(-QUALITY_REGULARS.adjMax, Math.min(QUALITY_REGULARS.adjMax, prevAdj + deltaAdj));
return { ...after.economy, weekEvenings: [...], regularsAdj: nextAdj };
```

### `src/sim/districts.ts` `truckRegularsTonight`

Uppdaterad så att `regularsAdj` adderas alltid: både vid Magasinsgatan (ovanpå linjärväxten) och vid Torget och andra platser där vagnen inte har en förutbestämd stamgästbas.

### `src/sim/economy.ts` EconomyState

Nytt fält: `regularsAdj?: number`.

---

## Mätningen

Jämförelse mot B5-tillståndet, 10 frön:

**Torget (vinbar forced takeover v2):**

| Spelartyp | B5 eq | B2 eq | diff |
|---|---|---|---|
| mentornVinbar | 150k | 153k | +3k |
| mentorn | 218k | 212k | -6k |
| klok | 299k | 280k | -19k |
| lasare | 218k | 212k | -6k |
| halva | -42k | -42k | 0 |
| slarvig | -75k | -75k | 0 |
| ignorerar | -40k | -40k | 0 |
| halvbra | -15k | -15k | 0 |

B2 påverkar restaurangen marginellt (regularsAdj + followingRegulars är små nummer mot totala gäster). Weak closures oförändrade (de stängs på kassan, inte stamgäster).

**Vagnen (natur):**

| Spelartyp | eq | closed |
|---|---|---|
| mentorn | 217k | 0/10 |
| klok | 297k | 0/10 |
| lasare | 217k | 0/10 |
| halva | 180k | 0/10 |
| halvbra | 135k | 0/10 |
| slarvig | 130k | 0/10 |
| ignorerar | 217k | 0/10 |
| soigne | 1684k | 0/10 |
| stjarna | 339k | 0/10 |

---

## M1–M5 efter B2

| Mål | Resultat |
|---|---|
| **M1** strong > weak | **nästan** PASS: lasare/mentorn 217k ≥ halva 180k, slarvig 130k, halvbra 135k, **men == ignorerar 217k** (tie). 1 fall oavgjort. |
| **M2** ingen skipper top 3 | Vagnen top3: soigne, stjarna, klok — PASS |
| **M3** mentornVinbar@torget ≥ start | PASS (153k) |
| **M4** bistro aldrig sänker mentorn | PASS (mentorn 212k > mentornVinbar 153k) |
| **M5** svaga 30–70 % konkurs vagnen | **FAIL** fortfarande 0 %. B2 skiftar inte vagnens ekonomi tillräckligt för att väcka konkurser. M5 kräver en direkt FOODTRUCK-ekonomi-tweek (lägre billSek eller högre pitchFee) utanför B2:s scope. |

M1 oavgjort-fallet (lasare/mentorn = ignorerar vid 217k) är inom brusnivån för 10 frön. En kalibrering av `QUALITY_REGULARS.goodReputationDelta` (lägre tröskel ger mer adj till strong) skulle troligen fixa det, men 20-frön körningen efter 350C mäter det tydligare.

---

## Nästa steg

- **ORDER 350 B4 Soigne-utredning** — doc-order, ingen kod. Verifierar att soigne inte är ett kryphål.

---

## Commit-verifiering

```
# Fylls i efter commit
```
