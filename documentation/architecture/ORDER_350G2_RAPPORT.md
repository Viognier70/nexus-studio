# ORDER 350G2 — Ordning-formatet i spelet

**Gren:** `order-350g2` från `order-350f2` (`e44d0bb8`).

**Status:** Format + scoring + UI-widget + förloppsladdare klara. Paviljong-integration (visa i Öva/Prov) flaggad som följdorder.

---

## Ändringarna

### `frontend/src/strategic/knowledge/questionFormats.ts`

- `QuestionFormat` utvidgad med `'ordning'`.
- `OrdningQuestion` interface: `prompt`, `steps` (i rätt ordning), `criticalIndex?`, `explanation`.
- `Answer` utvidgad med `{ format: 'ordning'; ordering: number[] }`.
- `validateQuestion` checkar ordning: minst 2 steg, criticalIndex i range.
- `scoreOrdning`: 0 om kritiskt steg fel (hela uppgiften underkänd), annars delpoäng per par (i, i+1) som ligger rätt efter varandra.

### `frontend/src/strategic/knowledge/questionCoverage.ts`

`emptyFormatRecord` utvidgad med `ordning: 0`.

### `frontend/src/strategic/knowledge/forloppLoader.ts` (ny)

- `forloppToQuestion(entry)`: konverterar en förloppspost från `src/content/forlopp/forlopp.sv.json` (ORDER 350G) till en `OrdningQuestion`.
- `forloppFileToQuestions(file)`: hela filen.

### `frontend/src/strategic/ui/service/OrdningCard.tsx` (ny)

Minimal UI-widget: steg i omvänd ordning initialt; spelaren flyttar upp/ner med pilar; Lämna in räknar poäng med `scoreQuestion`. Visar kritiskt-steg-varning när score = 0. **Drag-drop följdorder** — pilar räcker för att testa mekaniken.

---

## Scoring-detaljer

```ts
function scoreOrdning(q, a) {
  if (a.ordering.length !== q.steps.length) return 0;
  if (!isPermutation(a.ordering, n)) return 0;
  // Kritiskt steg: om det inte ligger på sitt avsedda index, hela uppgiften 0.
  if (q.criticalIndex !== undefined && a.ordering[q.criticalIndex] !== q.criticalIndex) return 0;
  // Delpoäng per par (i, i+1) som ligger rätt efter varandra.
  let correctPairs = 0;
  for (let i = 0; i < n - 1; i++) {
    if (a.ordering[i] + 1 === a.ordering[i + 1]) correctPairs++;
  }
  return correctPairs / (n - 1);
}
```

### Varför par-räkning?

Ordern säger "delpoäng för steg som ligger rätt efter varandra". Par är de minsta "ligger-rätt-efter"-enheterna. Full poäng kräver att **alla** par stämmer, vilket är ekvivalent med perfekt ordning. En felplacerad steg bryter två par (ett före och ett efter), så kostnaden är proportionell.

### Varför kritiskt-steg = 0?

Ordern säger "hamnar ett sådant fel blir hela uppgiften underkänd". 0 % matchar "underkänd". Spelaren får förklaringen ändå via `question.explanation`.

---

## Vad är inte gjort (följdorder)

- **Paviljong-integration:** `pavilionVisit.ts` drar bara flerval ur banken i dag. OrdningQuestion är ett nytt format som behöver läsas av `visitPool()`, och UI:t i `QuestionCard.tsx` måste dispatcha till `OrdningCard` när format är ordning. Följdorder.
- **Drag-drop UI:** pilar är minimalt spelbart. Drag-drop från t.ex. `@dnd-kit/sortable` följdorder.
- **Förloppen i banken:** forloppLoader.ts kan konvertera, men ingen fil importerar den ännu. Följdorder: lägg till i `bank.meta.json`/`bank.text.sv.json` (eller i en parallell "ordning"-bank).
- **Innehåll på engelska:** förloppen finns bara på svenska (`forlopp.sv.json`). Engelsk översättning följdorder.

---

## Typecheck och svit

- Typecheck: grön.

---

## Nästa steg

- **ORDER 350 H Dagens vin + Kunskapsstegen** på gren `order-350h2`.

---

## Commit-verifiering

```
# Fylls i efter commit
```
