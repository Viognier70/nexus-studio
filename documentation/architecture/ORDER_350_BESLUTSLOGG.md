# ORDER 350 — beslutslogg

**Läge:** 2026-12-03 · 350A klar · gren `order-350a` (från `order-343` @ `44f75e87`) · senaste commit `c63ee402` · rapport skriven, går nu till 350B

---

## Väntar på Anders

Inga öppna frågor just nu. Lägger upp här om något dyker upp.

---

## Beslut som fattas i ordning

Format per rad: *datum · delorder · beslutet · skäl · källa (regel i avsnitt 1, tidigare order eller dokument) · hur det ändras tillbaka*.

### 2026-12-03 · 350A · Grenkedja börjar i `order-350a` från `order-343`
- **Skäl:** per 350:s avsnitt "Grenar och push" ska 350A ligga på en egen gren som utgår från `order-343`.
- **Källa:** ORDER 350, avsnitt 0 "Grenar och push".
- **Ändras tillbaka:** `git branch -D order-350a` om det skulle behövas.

### 2026-12-03 · 350A · ORDER 343 D bygger på en pool, osedda frågor först
- **Skäl:** Anders beslut 2026-12-03 ("bygg filtret med pavilionPracticeSeenIds som du föreslår. Banken har bara 10 frågor per paviljong, så provet kan inte undvika upprepning ännu. Ta osedda frågor först och fyll på med sedda som reserv.").
- **Källa:** ORDER 350 B6 pekar på ORDER 343 D; direkt bekräftat av Anders för denna order.
- **Ändras tillbaka:** sätt tillbaka `visitPool` + ren shuffle i `pavilionVisit.startVisit`.

### 2026-12-03 · 350A · M6-test filtrerar på nivå = brons
- **Beslut:** `order343Langd.test.ts` räknar bara brons-frågor i M6.
- **Skäl:** silver- och guldutkasten införs i samma `bank.meta.json` (ORDER 350A §5) men är utkast och ska balanseras i en separat innehållsorder. Provspelet 2026-11-04 fynd 1 gäller bronsprovet; det är nivån M6 adresserar.
- **Källa:** ORDER 350 § 3 M6 i kontext av provspelets fynd.
- **Ändras tillbaka:** ta bort `if (q.level !== 'brons') continue;` i `perPavilion()` och i test-loopen för alternativantal.

### 2026-12-03 · 350A · PROVISORISKT: nya frågornas ankare = morgon
- **Beslut:** de 40 nya frågorna (`nya_fragor.sv.json`) får `anchor: { phase: 'morning', rawText: 'morgon' }`.
- **Skäl:** underlaget saknar ankarinfo. Morgonen är en säker default — frågan väljs då av paviljongsbesöket (Öva/Prov) men triggas aldrig av anchorQuestionPicker under service. Så ingen oönskad fyrning.
- **Källa:** ORDER 350 § Innehåll ("nya frågor förs in som utkast"). Vision Owner kan sätta riktiga ankare senare.
- **Ändras tillbaka:** uppdatera `anchor`-fältet per fråga i `bank.meta.json` + motsvarande `ANKARE:`-rad i `PAVILJONGFRAGOR_BRONS.md`. Markerad PROVISORISKT.

### 2026-12-03 · 350A · Brons-utkast (4 Stensöta + 3 Måltid) kvar i drafts
- **Beslut:** flytta inte de sju brons-utkasten (`somm-v1`, `somm-v4`, `somm-sc3`, `somm-h1`, `somm-h3`, `somm-h7`, `somm-hs3`) till `bank.meta.json` i 350A.
- **Skäl:** flera skulle bryta M6 utan omskrivning. Att skriva om dem på samma sätt som ORDER 343 C är ett innehållsjobb som inte ingår i 350A:s huvudsyfte (D-filter + nya 40 frågor + silver/guld).
- **Källa:** ORDER 350A § 4 ("om de håller M6 efter samma omskrivning som i C") — villkoret uppfyllt endast efter omskrivning som ligger utanför scope.
- **Ändras tillbaka:** `node frontend/scripts/order350a-move-drafts.mjs --ids somm-v1,somm-v4,...`.

### 2026-12-03 · 350A · questionsFor kombinerar egna silver/guld med brons-reserv
- **Beslut:** `questionsFor(pavilion, level)` för silver–platina returnerar egna först, sen bronsplaceholders. Tidigare returnerade den bara egna när sådana fanns, annars enbart placeholders.
- **Skäl:** silverdrafts är fem per paviljong, men ett prov drar åtta. ORDER 350 B6 säger att reserven används när egna silverfrågor saknas — mer precist: när de inte räcker. Reserven kompletterar snarare än ersätter.
- **Källa:** ORDER 350 B6 + ORDER 343 D.
- **Ändras tillbaka:** återställ `questionsFor` till ORDER 262-formen.

(Nya rader läggs underst allt eftersom besluten tas.)

---

## Sammanfattning (fylls i vid slutleveransen)

- Byggt: (ingen slutsumma än)
- M1–M7: (mäts i 350B och 350C)
- Väntar på Anders: (sammanställs sista)
