# ORDER 343 — Frågebanken: kunskap ska krävas för att klara provet

Rapporten växer i tre steg (A → B → C/D). Den här filen är A-rapporten och väntar på Anders godkännande innan B påbörjas.

**Gren:** `order-343` från `main` (`a35d8ab0`).

---

## A — Kartläggning av frågebankerna och urvalet

### 1. Var frågorna ligger

#### Paviljongsfrågorna (bronsbanken, 40 st)

Sedan ORDER 262 är frågorna data, inte kod. Innehållet ligger i två filer per språk:

- `frontend/src/strategic/content/questions/bank.meta.json` — metadata per fråga (paviljong, nivå, frågeställare, axel, spår, rätt svar, ankare, referens).
- `frontend/src/strategic/content/questions/bank.text.en.json` — spelartext på engelska (källtext).
- `frontend/src/strategic/content/questions/bank.text.sv.draft.json` — svensk översättning, status `draft` tills Vision Owner granskar. Spelet läser utkastet eftersom aktivt språk är svenska (CLAUDE.md §7 + `activeBankLanguage()`, `questionBank.ts:188`).

Allt övrigt läser frågorna genom `frontend/src/strategic/knowledge/questionBank.ts`:

- `BANK_META` (rad 164), `BANK_TEXT_FILES` (rad 165) — konstanterna som exponerar banken.
- `questionsFor(pavilion, level)` (rad 205) — paviljongens frågor på en nivå; saknas egna läggs bronsfrågorna in med `@silver`/`@guld`/`@platina`-suffix och `placeholder: true`.
- `bankQuestionById(id)` (rad 219) — slå upp en fråga på id, inklusive placeholder-id:n.
- `toFlerval(q)` (rad 233) — konvertering till `FlervalQuestion` som provet och övningen vill ha.

De fyra paviljongsmodulerna är idag tunna skal som bara ropar `questionsFor(...).map(toFlerval)`:

| Fil | Plats | Antal |
|---|---|---|
| `frontend/src/strategic/knowledge/stensotaBrons.ts` | Stensöta | 10 |
| `frontend/src/strategic/knowledge/metodkoketBrons.ts` | Metodköket | 10 |
| `frontend/src/strategic/knowledge/kalastorgetBrons.ts` | Kalastorget | 10 |
| `frontend/src/strategic/knowledge/maltidbiblioteketBrons.ts` | Måltidsbiblioteket | 10 |

Totalt **40 bronsfrågor**, alla på nivån `brons`. Silver, guld och platina saknar egna frågor; nivåerna fylls med bronsbanken som placeholders (ORDER 262, `questionBank.ts:211-214`).

Utkast som inte är i spelet än:
- `frontend/src/strategic/content/questions/drafts.meta.json` + `drafts.text.*` — ORDER 283:s utkast ur Sommelier Championship, status `utkast`, ligger i `DRAFT_META` (`questionBank.ts:173`) och är inte en del av `BANK_META`.

#### Foodtruckens bank (nyfikna gäster, ORDER 319)

- `frontend/src/content/curious/nyfikna.meta.json` + `nyfikna.text.sv.json` + `nyfikna.text.en.json` — läses av `frontend/src/sim/curiousBank.ts` (`CURIOUS_FILES`).
- Fem utlösare (`sign`, `smell`, `cold`, `price`, `child`), tre svarsalternativ per fråga med `quality` `right` / `ok` / `wrong`. **Helt skild** från paviljongsbanken; matar bara foodtrucken.

#### Två gamla frågebanker som fortfarande importeras

- `frontend/src/strategic/knowledge/questionTemplates.ts` — fyra `ALL_TEMPLATE_EXAMPLES` (`FLERVAL_EXAMPLE`, `SITUATION_EXAMPLE`, `PARNING_EXAMPLE`, `GESTALTNING_EXAMPLE`) + två `R2_SEED_QUESTIONS` (Måltidsbiblioteket, Teatern). Templaten skrevs som mall för Vision Owner (ORDER 107); seed-frågorna för att få `coverageErrors` grön (ORDER 104).
- Dessa 6 frågor sammansätts till `EXAM_QUESTION_BANK` i `frontend/src/strategic/simulation/reducer.ts:81-84` och används av `START_EXAM`/`selectQuestionsForExam` — **den gamla aktivitet-slot-mekaniken (ORDER 104)**.

### 2. Hur frågorna väljs — övning och prov

**Det nuvarande spelflödet går via `pavilionVisit.ts` (ORDER 264), inte `examMechanic.ts` (ORDER 104).** Båda finns, båda lever i koden, men bara det ena används i praktiken.

#### Spelarens flöde: `pavilionVisit.startVisit(state, pavilion, mode)` (`pavilionVisit.ts:116`)

Både övning och prov tar samma väg:

```ts
const level = mode === 'exam' ? nextExamLevel(held)! : practiceLevel(held);
const count = mode === 'exam' ? EXAM.questionsDrawn : PRACTICE.questions;
const { out, rngState } = shuffle(visitPool(pavilion, level), state);
const visit: PavilionVisitState = {
  pavilion, mode, level,
  questionIds: out.slice(0, count).map((q) => q.id),
  ...
};
```

- `visitPool(pavilion, level)` (rad 79) = `questionsFor(pavilion, level)` — **samma pool för övning och prov**.
- `shuffle(items, state)` (rad 94) blandar med spelets gemensamma `state.rngState` (inte en seed-parameter per besök).
- `PRACTICE.questions = 5`, `EXAM.questionsDrawn = 8`, `EXAM.correctToPass = 6` (`frontend/src/sim/balance.ts:147-162`).

**Övning och prov delar alltså samma 10-frågor-pool per paviljong. Ingenting förhindrar att provets åtta frågor överlappar helt eller delvis med övningens fem.** Det bekräftar provspel 2026-11-04 fynd 1: i en pool på tio frågor där övning drar fem och prov drar åtta blir överlappen ≥ 3 frågor i alla utfall, och alla fem övningsfrågor kan komma igen i provet.

Shuffle-källan är `state.rngState`: när spelaren öppnar övning, besvarar fem frågor och sen startar provet har rng avancerat, men båda dragningarna sker över samma `visitPool`. Endast slumpen avgör om en fråga som visades i övningen kommer i provet — ingen filtrering.

Ett godkänt prov går via `nextVisitQuestion` (rad 170) som räknar rätta svar; ≥ 6 av 8 (= `EXAM.correctToPass`) ger medaljen genom `awardMedal` (rad 177, 53).

#### Den gamla mekaniken: `examMechanic.selectQuestionsForExam` (`examMechanic.ts:90`)

- Används från `reducer.ts:574` (`START_EXAM`-action) med `EXAM_QUESTION_BANK` = de fyra `ALL_TEMPLATE_EXAMPLES` + två `R2_SEED_QUESTIONS` (totalt 6 frågor).
- `QUESTIONS_PER_EXAM = 5`, deterministisk via `hashSeed(pavilionId, seed)` + Fisher–Yates.
- `questionMatchesPavilion` (rad 67) filtrerar på axel + spår, så för t.ex. Kalastorget (phronesis, spårlöst) finns bara 2 av de 6 frågorna som kandidater.
- Det här flödet är fortfarande kallbart i strategic-reducern men driver inte spelarens paviljongsbesök. Det **bör noteras som ett separat ryggben vi lämnar orört i den här ordern** — ordern gäller `pavilionVisit`-flödet som är det spelaren möter.

#### Övning i service (ankrad fråga)

- `frontend/src/strategic/knowledge/anchorQuestionPicker.ts` kombinerar alla fyra paviljongsmoduler till `LIVE_ANCHOR_QUESTIONS` (rad 135) — bronsfrågor vars `anchor.anchorId` är `greet`, `order` eller `requestCheck` (setDown är dead tills ORDER 227 §5a).
- `pickAnchorQuestion(state, activeAnchors, rng)` (rad 190) drar en fråga när ett ankare är aktivt och rate-limits är öppna. Dedup inom samma dag via `state.day.firedAnchorQuestionIdsToday` (rad 217).
- Pool: samma bronsbank. **Övningen inne i service** och övningen i paviljongen (ORDER 264) läser alltså båda från de 40 bronsfrågorna.

### 3. Antal frågor per plats och kunskapsform

Mätning via `bank.meta.json` + `node`-script:

| Plats | Totalt | Episteme | Techne | Phronesis | Spår |
|---|---:|---:|---:|---:|---|
| Stensöta | 10 | 0 | 10 | 0 | sommellerie |
| Metodköket | 10 | 0 | 10 | 0 | kök |
| Måltidsbiblioteket | 10 | 10 | 0 | 0 | — (spårlös) |
| Kalastorget | 10 | 0 | 0 | 10 | — (spårlös) |
| **Summa** | **40** | **10** | **20** | **10** | 2 spår |

Alla 40 frågor är på nivån `brons`. Kunskapsformerna heter `episteme`, `techne`, `phronesis` i koden (inte E/T/P-förkortningar). Fördelning per ankare och fas:

| Plats | service-greet | service-order | service-requestCheck | service-setDown | service-(utan ankare) | morning | evening |
|---|---:|---:|---:|---:|---:|---:|---:|
| Stensöta | 0 | 4 | 0 | 5 | 0 | 1 | 0 |
| Metodköket | 0 | 0 | 0 | 0 | 5 | 5 | 0 |
| Måltidsbiblioteket | 0 | 5 | 0 | 0 | 0 | 4 | 1 |
| Kalastorget | 1 | 4 | 2 | 0 | 1 | 1 | 1 |

(Metodköket har 10 frågor utan satta ankare, 5 service + 5 morning. Det är formens TBD från ORDER 262 Fas 2 och förklarar att **Metodkökets prov inte har techne i verkligheten i dag** — ankarbäring lämnas till Anders som designbeslut per orderns "Inte i den här ordern".)

### 4. Befintliga test för alternativens längd eller form

**Längdregler existerar för situations-banker, men inte för paviljongsbanken.**

- `frontend/src/strategic/testHarness/longestAnswer.ts` — generellt verktyg (ORDER 306b.4): `LENGTH_PARTS` + `longestWrong(steps, lang, unit)`, i ord eller tecken, på sv eller en.
- `frontend/src/sim/__tests__/order306b4.test.ts` kräver att längsta svaret är fel ungefär så ofta som slumpen (± 0,1) **för vinbarens situationer, menysituationerna, foodtrucken steg 1–2 och de nyfikna gästerna** — inte för paviljongsbanken.
- Paviljongstesten (`stensotaBrons.test.ts:164`, `metodkoketBrons.test.ts:166`, `kalastorgetBrons.test.ts:170`, `maltidbiblioteketBrons.test.ts`) kontrollerar bara att varje fråga har **fyra** alternativ — ingen längdregel.
- `frontend/src/strategic/knowledge/__tests__/questionFormats.test.ts` kontrollerar poängberäkning och täckning per paviljong/axel/spår, ingen alternativ-längd.
- `frontend/src/strategic/testHarness/__tests__/order306bSpelartyper.test.ts` använder `longestWrong` för spelartyp-simuleringar, men inte för paviljongerna.

**Slutsats:** det finns ett färdigt mått (`longestAnswer.ts`), men det tillämpas inte på bank.meta/bank.text. Steg B bör återanvända den delen som redan finns och utöka `LENGTH_PARTS` (eller spegla mönstret) så att paviljongsbanken täcks.

---

## Noteringar inför B–E

1. **Två parallella provmekaniker finns kvar i koden.** Spelarens flöde går via `pavilionVisit.ts` (ORDER 264). `examMechanic.ts` (ORDER 104) och `EXAM_QUESTION_BANK` i `reducer.ts:81-84` driver en separat `START_EXAM`-action som inte används i spelarflödet. Jag föreslår att B–D håller sig till `pavilionVisit`-flödet. Rensa den gamla mekaniken är en separat order.
2. **Övning och prov delar pool.** Ordet "två skilda pooler" i steg D blir att välja mellan (a) två pooler i banken (märka varje fråga som `pool: 'practice' | 'exam'`) eller (b) en pool där `startVisit('exam')` filtrerar bort frågor som spelaren redan sett i övningen samma paviljong. (b) är enklare och kräver bara en ny liten `state.pavilionPracticeSeenIds`-del. **Mitt förslag är (b) med reserv**, men jag väntar in Anders beslut per orderns "Redovisa valet och varför".
3. **Metodkökets ankare är tomma.** De 10 frågorna ligger utan `anchorId`. Det är designbeslutet som ordern uttryckligen håller utanför ("Techne i Metodköket" / fynd 3) — inte min att styra.
4. **Språket.** Både sv (utkast) och en (källa) måste skrivas om i C; `longestWrong` mäter båda redan. Där den svenska översättningen är `draft` kan omskrivning i engelskan följas av ny `draft` på svenska.
5. **Rapport PROVSPEL_2026-11-04.md hittas inte i `documentation/`.** Orderns grund säger "provspelet 2026-11-04 (`PROVSPEL_2026-11-04.md`), fynd 1–3". Jag hittar inte filen i repot. Det förändrar inget för arbetet, men nämnas bör det: om Anders har rapporten lokalt och den ska committas kan den gå in i samma order.

---

## Status

- Steg A klar. Grenen `order-343` är skapad och ren.
- Väntar på godkännande från Anders innan jag börjar steg B (mätskriptet och `reports/order343/fore.json`).

**Commit för denna A-rapport** följer nedan så att rapporten syns i historiken (per CLAUDE.md "Commit-verifiering").
