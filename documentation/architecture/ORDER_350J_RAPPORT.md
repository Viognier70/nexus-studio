# ORDER 350J — Förloppen spelbara i Öva och Prov

**Status:** Byggt och mergat till `order-350j` (commit `122ffa4b`).

**Beslutslogg:** se `ORDER_350_BESLUTSLOGG.md`, rad 2026-12-04 · 350J.

## Vad som gjordes

Metodköket och Stensöta har förlopp (ordning-formatet) i både Öva och Prov. Spelaren drar stegen; delpoäng per par som ligger rätt efter varandra; ett kritiskt steg som ligger fel gör hela uppgiften underkänd.

- `forloppRegistry.ts`: laddar `content/forlopp/forlopp.sv.json` som `OrdningQuestion`, indexerar efter paviljong och nivå.
- `visitPool` i `pavilionVisit.ts` mixar in förloppen för `stensota` och `metodkoket` (brons). `VisitPoolItem = BankQuestion | OrdningQuestion`.
- `answerVisit` accepterar både `chosenIndex` och `ordering`; förloppet bedöms med `scoreQuestion` (0 om kritiskt steg fel, annars delpoäng per par; `correct = score ≥ 0.5`).
- Ny reducer-action `ANSWER_VISIT_ORDNING`. Krediten per rätt svar ges i proportion till poängen via `creditQuestion(..., r.score)`.
- `MaltidensHusDialog` visar `OrdningCard` när frågan är ett förlopp; `QuestionCard` för flerval. Förklaringen efter svar oavsett format.
- `QuestionAnswerRecord` fick valfria `ordering: number[]` och `score: number`.

## Filer

| Fil | Ändring |
|---|---|
| `frontend/src/strategic/knowledge/forloppRegistry.ts` | **Ny**: `forloppFor`, `forloppQuestionById`, `isForloppId`, `allForlopp` |
| `frontend/src/strategic/knowledge/pavilionVisit.ts` | `VisitPoolItem`-union; `visitPool` mixar in förlopp; `answerVisit` hanterar `ordering` |
| `frontend/src/strategic/simulation/reducer.ts` | `ANSWER_VISIT_ORDNING`-gren; kredit i proportion till poäng |
| `frontend/src/strategic/types.ts` | `QuestionAnswerRecord.ordering/score`; action `ANSWER_VISIT_ORDNING` |
| `frontend/src/strategic/knowledge/ui/MaltidensHusDialog.tsx` | Router mellan `OrdningCard` och `QuestionCard` |
| `frontend/src/content/nexusStrings.ts` | `knowledge.forloppKicker` |
| Tester: `order264Knowledge`, `introduction`, `order271Screens`, `order313AsaBorjan`, `order317TexterOchD6` | `answerAll`-helpers hanterar både flerval och ordning |

## Verifiering

- `npm run typecheck` grön.
- `src/strategic/knowledge/__tests__/order264Knowledge.test.ts` — dynamiska 4 000-slumptest, statisk medal-granskning, retake samma dag.
- `src/sim/__tests__/introduction.test.ts` — introduktionens öva/prov med förlopp som pool-element.

## Bild

![Måltidens hus — Stensöta öppnas (förlopp i poolen)](img/order350j-forlopp.png)

Morgonen med rutan "Vad gör du i dag?" öppen: paviljongsraden visar Stensöta med `brons` (vald), Metodköket, Måltidsbiblioteket, Kalastorget, Gastronomiska Teatern. När spelaren klickar Öva på Stensöta blandas förloppen i poolen tillsammans med flerval-bronsfrågorna; `OrdningCard` visas om den draget är ett förlopp.

## Återstår

- Drag-och-släpp för `OrdningCard` (idag upp/ner-pilar; ORDER 350Q); skulle göra interaktionen snabbare på spelbord.
- Engelska översättningar för förloppen (följdorder enligt 350G-rapporten).
- Fler förlopp: idag fem (tre Stensöta, två Metodköket). Mål: ett tiotal per paviljong på sikt.
