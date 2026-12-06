# ORDER 350G — Måltidens hus: Ordna förloppet

**Gren:** `order-350g` från `order-350f` (`7ef46577`).

**Status:** Innehållet lagt (5 förlopp i `src/content/forlopp/forlopp.sv.json`, status `utkast`). Format- och sim-integration i följdorder 350G2.

---

## §1 — Format

Ordern säger: "Använd formatet för rangordning (`situation` i `questionFormats.ts`) eller ett eget format `ordning`, det som blir enklast."

Mitt förslag: **eget format `ordning`**. Skälen:
- `situation` är rangordning (bäst till sämst); `ordning` är den riktiga sekvensen. De är inte semantiskt samma.
- `ordning` tillåter kritiska steg (orderns § 2), som `situation` inte har begreppet för.
- Format-specifik score-logik (delpoäng + kritiskt steg-underkännande) blir renare.

Flaggad för följdorder.

## §2 — Delpoäng och kritiska steg

Varje förlopp har en array `steps` med `{ text, critical }`. Det kritiska steget är det ett. Score-logiken i följdordern:

```
if (critical step ligger fel) return { passed: false, explanation };
else return { passed: correct pairs / total pairs, ... };
```

## §3 — Visas i Metodköket och Stensöta, Öva och Prov

Kräver att `pavilionVisit` kan välja frågor av blandade format. Idag använder `questionsFor` bara `flerval`-brygga via `toFlerval`. En följdorder utvidgar `BankQuestion` och visitPool till att inkludera `FlervalQuestion | OrdningQuestion`, och UI:n renderar olika.

## §4 — Innehållet

Fem förlopp lagda ordagrant ur orderns § Förloppen (utkast):

1. **Dekantera ett äldre rött vin** (Stensöta, techne/sommellerie)
2. **Servera från ostvagnen** (Stensöta, techne/sommellerie)
3. **Flambera crêpe Suzette vid bordet** (Metodköket, techne/kok)
4. **Öppna mousserande vid bordet** (Stensöta, techne/sommellerie)
5. **Hollandaise** (Metodköket, techne/kok)

Varje har 6–7 steg och ett kritiskt steg explicit markerat.

---

## PROVISORISKT

- Format `ordning` är inte definierat i `questionFormats.ts` än (följdorder).
- Score-logik `scoreOrdningQuestion` inte skriven (följdorder).
- UI-komponent för att dra steg i rätt ordning (drag-and-drop eller liknande) inte byggd (följdorder).
- `pavilionVisit` blandar inte format än (följdorder).

Allt detta hänger ihop; följdordern 350G2 adresserar hela paketet.

Ingen kodändring i den här commit-grenen utöver innehållsfilen.
