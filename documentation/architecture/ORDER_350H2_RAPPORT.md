# ORDER 350H2 — Dagens vin + Kunskapsstegen (logik + stubbar)

**Gren:** `order-350h2` från `order-350g2` (`2d45ae1a`).

**Status:** Dagens vin spelbart med minimal UI. Kunskapsstegen data-lager + state-fält. Reducer-integration och UI-routing flaggade som följdorder.

---

## Dagens vin

### `frontend/src/strategic/stensota/dagensVin.ts` (ny)

- `VINLISTA`: läses från `src/content/dagens-vin/vinlista.sv.json` (ORDER 350H). 20 viner.
- `dagensVinFor(seed, dayNumber)`: samma vin för alla med samma frö + dag (hashKey-baserad).
- `guessFeedback(target, guess, prevGuess?)`: för varje egenskap `'match' | 'miss'`. För land också `landDistance: 'same' | 'closer' | 'farther' | 'unknown'` (grov geografisk index-approximation i `LAND_INDEX`).
- `isWin(target, guess)`: id-match.
- `DAGENS_VIN_GUESSES = 6`: sex gissningar per spelare.

### `frontend/src/strategic/ui/stensota/DagensVinScreen.tsx` (ny)

Minimal UI: select-element med alla 20 viner, Gissa-knapp räknar ner (6 → 0), feedback-badges per egenskap. Vinst = grön ruta med "Du löste Dagens vin på N gissningar!". Förlust = röd ruta med rätt svar.

**Krediter + evidensrad:** inte dispatchad i den här versionen (reducer-koppling följdorder). Spelmekaniken fungerar; belöning följdorder.

---

## Kunskapsstegen

### `frontend/src/strategic/types.ts` SimulationState

Nytt fält:

```ts
kunskapsstegen?: {
  weekStarted: number;
  step: number;
  safeStep: number;
  completed: boolean;
};
```

### `frontend/src/strategic/stensota/kunskapsstegen.ts` (ny)

- `NUM_STEPS = 9` (brons → platina).
- `SAFE_STEPS = [0, 3, 6, 9]`.
- `STEG_REWARD`: `reputationPerStep 0.015` × 9 = ~13,5 % rykte-boost; `guestBuzzPerStep 0.03` × 9 = ~27 % fler gäster, i `guestBuzzDays 3` dagar.
- `canStartKunskapsstegen(state)`: silver i 2+ paviljonger; en körning i veckan.
- `nextSafeStep(step)`: ger närmaste safeStep ≤ step.

### Inte gjort — följdorder

- **Reducer-actions:** `START_KUNSKAPSSTEGEN`, `ANSWER_STEG` (hantera rätt/fel + stanna/gå vidare), `FINISH_KUNSKAPSSTEGEN`.
- **UI:** själva skärmen med fråga per steg, "Stanna och säkra" / "Gå vidare"-knappar.
- **Frågorna:** nio steg som blandar paviljonger och format (brons → platina). Behöver en specifik fråga-pool (dras ur banken + ORDER 350G ordning-formatet).
- **Rykte-+publicitet-effekt:** `dailyGuestCap` behöver läsa `kunskapsstegen` och addera `STEG_REWARD.reputationPerStep × step` till rykte, och `guestBuzzPerStep × step` till `state.guestBuzz` (ORDER 287a buzz-mekanik) i `guestBuzzDays` dagar.
- **Kvällens resultat:** raden "N gäster kom efter din kväll på Teatern."
- **Namn och formspråk:** ett eget namn, inget från tv-programmet.

---

## Typecheck och svit

- Typecheck: grön.

---

## Nästa steg

**Slutleverans.** En sammanfattning överst i `ORDER_350_BESLUTSLOGG.md`: vad som är byggt, målen M1–M7 med resultat, vad som väntar på Anders.

---

## Commit-verifiering

```
# Fylls i efter commit
```
