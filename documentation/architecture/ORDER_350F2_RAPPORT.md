# ORDER 350F2 — Portföljen, mognaden och värdet

**Gren:** `order-350f2` från `order-350e2` (`6ea094e5`).

**Status:** Minimal implementation. Data-lagret (portfolio.ts) och en stub-skärm (PortfolioScreen.tsx) klara. UI-routing/menu-ingång och design-finish flaggade som följdorder.

---

## Ändringarna

### `frontend/src/strategic/portfolio/portfolio.ts` (ny)

- `portfolioEvidence(state)`: läser medaljer, `correctlyAnsweredIds`, `kvittLog`, `curiousLog` och returnerar `{ axis, text, value }`-rader.
- `maturityLevel(state)`: härleder Novis → Praktiker → Reflekterande → Professionell → Expert från evidens och spelmätare.
- `portfolioValuation(state)`: verksamhetens värde och eget kapital för söndagstidningen.

Mognadsgränserna:
- Novis: start, inga evidens.
- Praktiker: evidens i minst 2 av 3 axlar.
- Reflekterande praktiker: minst 2 medaljer (approx för "samma förmåga i två verksamheter").
- Professionell: minst 50 happy departures ELLER 2 rena service-rundor i rad.
- Expert: minst 150 happy departures ELLER 4 rena rundor i rad.

**PROVISORISKT:** gränserna är startvärden. Order 350F säger "kontrolleras mot harnessens spelartyper: mentorn och läsaren ska nå minst *Reflekterande praktiker* på en säsong, *ignorerar* ska stanna på *Novis* eller *Praktiker*". Kalibrering görs i följdorder när harnessen körs mot nivåerna.

### `frontend/src/strategic/ui/portfolio/PortfolioScreen.tsx` (ny)

Tre spalter (Episteme / Techne / Phronesis), varje med en lista av evidenser. Mognadsnivån + förklaringsmening överst. Värderingen (värde + eget kapital) på en rad.

CSS och färger på minimal nivå. Design-finish följdorder.

---

## Vad är inte gjort (följdorder)

- **Menu-ingången:** Portfolio nås inte från huvudmenyn än. Följdorder.
- **Söndagstidningen:** Värderingen "Din verksamhet är värd X, eget kapital Y, förändring sedan i måndags Z" visas inte där. Följdorder.
- **Bankens samtal:** Värderingen till bankmötet. Följdorder.
- **Harness-kalibrering av mognadsgränserna:** mentorn/läsaren ska nå Reflekterande; kalibrering följdorder.
- **Fler evidens-källor:** förlopp (ORDER 350G), stamgästerna (ORDER 350B B2 regularsAdj), menyval (ORDER 350C2). Följdorder.
- **Bilder från spelarens flöde i rapporten:** följdorder (när menu-ingången finns).

---

## Typecheck och svit

- Typecheck: grön.

---

## Nästa steg

- **ORDER 350 G ordning-formatet i spelet** på gren `order-350g2`.

---

## Commit-verifiering

```
# Fylls i efter commit
```
