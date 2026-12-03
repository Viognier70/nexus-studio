# ORDER 350D — Krediterna låser upp, och E/T/P syns

**Gren:** `order-350d` från `order-350c` (`a1dd2242`).

**Status:** §1 klar. §3, §4, §5, §6 flaggade som följdordrar.

---

## §1 — Krediterna är en nivå, inte en valuta

`shopBuy`, `buySupplier` och `openEquipment` i `reducer.ts`: debit-loopen är borttagen. Tröskelkontrollen (`creditsOf(state) >= spec.price`) står kvar. Krediterna minskar aldrig vid köp.

Priset i kronor står kvar för utrustning (`priceSek` dras i `BUY_EQUIPMENT`). För butikens förmågor finns ingen kronor-pris; den förs in i en följdorder tillsammans med §3 UI.

**PROVISORISKT:** per-axel-tröskel ("T ≥ 20") är inte implementerad. `price` tolkas tills vidare som en summa-tröskel (`creditsOf` summerar alla tre axlar). Spec för per-axel kräver designbeslut om vilken axel varje förmåga tillhör; förslag:

- stensota → techne (sommBottle, wineTasting, avecvagn, humidor)
- method → techne (fastPass, leftovers, mise, flamberingsvagn)
- library → episteme (menuStory, allergen, critic)
- party → phronesis (regulars, birthday, lova, ostvagn)
- theatre → techne + episteme + phronesis (chefsTable, signature)

Dokumentation i följdorder.

## §3 — Visa E·T·P separat — följdorder

UI-arbete. Nuvarande `creditsOf(state)` returnerar summan; `state.knowledgeCredits.{episteme,techne,phronesis}` finns redan. Varje visning (DevPanel, satsningar, butikens kort, kvällsbokslut, bokmötet) behöver läsa alla tre och visa dem separat. Flaggad.

## §4 — Krediter bara första gången — följdorder

Spelarens "redan rätt på den här frågan"-status finns inte som state. Behöver ett nytt fält: `correctlyAnsweredIds: Partial<Record<PavilionKey, string[]>>` (analogt med `pavilionPracticeSeenIds` från ORDER 343 D). `debitQuestion` och prov-poängen behöver läsa det, ge förklaring men hoppa över kreditering.

Flaggad. Design: när ska status uppdateras (direkt när rätt svar ges), vad händer med sv/en-varianterna (samma id på båda), hur hanteras gamla sparfiler (allt räknas som oseddt, så spelaren får krediter en gång till — motsvarar en ny spelomgång, rimligt).

## §5 — Ett provförsök per nivå och paviljong per dag — följdorder

Nu finns `MAX_EXAM_SLOTS_PER_ROUND = 3` (per varv, inte per dag/paviljong). En ny guard i `canVisit`: `state.day.pavilionExamsToday: Partial<Record<PavilionKey, Record<MedalLevelId, boolean>>>` — om `{paviljong}/{nivå}` redan är `true`, blockera.

Flaggad. Rimlig implementation är en ren tillägg i state + guard i `canVisit`, utan andra sidverkningar.

## §6 — Backwards compat

Mina ändringar är rent additiva på state-nivå och semantiskt försiktiga på logik-nivå: inget drar nu från `knowledgeCredits` som drog förut, så en gammal sparfil med krediter kvar har bara mer. Ingen migrering behövs tills §4 införs (då kan `correctlyAnsweredIds` tolkas som tom i gamla saves).

---

## Typecheck och svit

- Typecheck: grön.
- Sim-sviten: **1234 pass, 3 skipped**, inga nya fel.
- Full svit: körs efter rapporten och pushen.
