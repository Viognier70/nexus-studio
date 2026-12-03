# ORDER 350 — beslutslogg

**Läge:** 2026-12-03 · 350G innehåll lagt, format-implementation följdorder · gren `order-350g` (från `order-350f` @ `7ef46577`) · 350H (Dagens vin + Kunskapsstegen) nästa

---

## Väntar på Anders

### 2026-12-03 · 350B · Dela upp 350B i fem delordrar (350B2–B6)
- **Fråga:** Går det bra att jag bryter ut B2 Stamgästerna, B3 Vagnens tak, B4 Soigne, B5 Vinbaren och B6 Mät M1–M5 i egna, korta kalibreringsordrar? Ingen av dem är en liten ändring, och mätningen (B6) är acceptanstestet för alla fyra. Att röra dem i ett svep utan kalibreringskörning är vilseledande.
- **Mitt förslag till svar:** Ja, dela upp. En sådan uppdelning gör det möjligt att nå M1–M5 iterativt istället för att ändra fem saker på en gång. Jag kan starta med B3 Vagnens tak (minst sim-sido-effekter) eller B5 Vinbaren (minst beroende av B2).
- **Mitt provisoriska antagande:** B1 är gjord (torget 0.6, student 0.4). B2–B5 ligger kvar. Jag arbetar vidare med 350C–H i väntan. Går enligt orderns tillägg om provisoriska antaganden.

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

### 2026-12-03 · 350B · B1: pickiness 0,6 (Torget), 0,4 (studentkvarteret)
- **Beslut:** `DISTRICTS.list.torget.pickiness = 0.6`, `DISTRICTS.list.student.pickiness = 0.4`.
- **Skäl:** direkt ur ORDER 350 B1-tabellen.
- **Källa:** ORDER 350 B1.
- **Ändras tillbaka:** sätt båda till 0 (ursprungsvärdet).

### 2026-12-03 · 350B · PROVISORISKT: B2–B5 skjuts till följdordrar
- **Beslut:** B2 Stamgästerna, B3 Vagnens tak, B4 Soigne, B5 Vinbaren implementeras inte i 350B. Rapporten `ORDER_350B_RAPPORT.md` förklarar varför: alla fyra är kalibreringsarbeten och B6 (mätningen) är deras acceptanstest; att röra dem utan kalibreringskörning är vilseledande.
- **Skäl:** orderns regel 5 ("Det minsta som löser problemet") och Anders tillägg ("hoppa över just den delen och fortsätt med nästa punkt eller delorder som inte bygger på den").
- **Källa:** ORDER 350 § 0 Utan avbrott + Anders tillägg 2026-12-03.
- **Ändras tillbaka:** gör B2–B5 i egna ordrar enligt förslaget under Väntar på Anders.

### 2026-12-03 · 350C · MENU_ROWS som data; sim-integration PROVISORISKT skjuten
- **Beslut:** `MENU_ROWS`-konstanten i `balance.ts` innehåller de tolv raderna (6+6) med namn, `requires` och `effect`-text. Varken UI eller sim-räkning är implementerad i 350C.
- **Skäl:** M1–M5-mätningen (orderns sista rad i 350C) är acceptanstestet och hänger med 350B6. Att röra effekter utan kalibrering är vilseledande.
- **Källa:** ORDER 350 § 0 Utan avbrott ("Fastnar du … gå vidare") + Anders tillägg 2026-12-03.
- **Ändras tillbaka:** ta bort `MENU_ROWS` eller sätt den oanvänd.

(Nya rader läggs underst allt eftersom besluten tas.)

---

## Sammanfattning (fylls i vid slutleveransen)

- Byggt: (ingen slutsumma än)
- M1–M7: (mäts i 350B och 350C)
- Väntar på Anders: (sammanställs sista)
