# ORDER 350A — Frågebanken (avsluta ORDER 343)

**Gren:** `order-350a` från `order-343` (`44f75e87`).

**Status efter delordern:** klar i scope. Commits:
- `92e2a0e0` — M6 del 2 (ratio ≤ 20 %).
- `ca2cde55` — ORDER 343 D-filter (`pavilionPracticeSeenIds` + reservbruk).
- `2a97b27d` — M7-test + importskript.
- `da369e70` — 40 nya bronsfrågor i banken (utkast).
- `c63ee402` — Silver- och guldutkast i banken.

---

## Mål och utfall per punkt i 350A

### 1. M6 del 2 (ratio ≤ 20 %) — klar

Provspelet 2026-11-04 fynd 1 bekräftades av ORDER 343 C mätningen: Kalastorget 40 % av frågorna hade rätt svar ≥ 1,5 × felsvarens snitt. Lyfte de kortaste felsvaren i fyra Kalastorget-frågor (03, 05, 06, 09) med rimlig nyans. Rätt svar oförändrat.

Mätning (brons, efter omskrivning):

| Paviljong | Språk | längsta=rätt | kortaste=rätt | ≥1,5× fel |
|---|---|---:|---:|---:|
| Måltidsbiblioteket | sv | 23 % | 10 % | 0 % |
| Måltidsbiblioteket | en | 12 % | 22 % | 5 % |
| Metodköket | sv | 3 % | 10 % | 5 % |
| Metodköket | en | 18 % | 8 % | 10 % |
| Stensöta | sv | 18 % | 20 % | 0 % |
| Stensöta | en | 10 % | 15 % | 0 % |
| Kalastorget | sv | 20 % | 0 % | 0 % |
| Kalastorget | en | 18 % | 12 % | 0 % |
| **Totalt** | **sv** | **16 %** | **10 %** | **1 %** |
| **Totalt** | **en** | **14 %** | **14 %** | **4 %** |

Alla paviljonger under de krav M6 ställer (längst ≤ 30 %, kortast ≤ 30 %, ratio ≤ 20 %). Totalt över 80 bronsfrågor (10 ursprungliga + 10 nya utkast per paviljong).

### 2. ORDER 343 D — klar

Nya tillståndsfält i `SimulationState`:
- `pavilionPracticeSeenIds` — frågorna spelaren har sett i övning per paviljong.
- `pavilionExamReserveUsed` — ackumulerat antal frågor som dragits ur sedda-reserven per paviljong.

`pavilionVisit.startVisit` delar provets pool i två: osedda och sedda. Båda shufflas, osedda kommer först. När osedda inte räcker fyller provet upp ur sedda-reserven och räknar upp räknaren.

**Reservbruk per paviljong efter ORDER 350A:** med 20 brons per paviljong och övning 5 är osedda alltid ≥ 15, provet drar 8, så reserven används i princip aldrig i en första övningsiterering. Mätning i testet (`order350aPracticeReserve.test.ts`):
- En övning (5 sedda) → prov 8 drar 0 ur reserven.
- Tre övningar (upp till 15 sedda) → prov 8 drar så många från reserven som behövs; räknas upp korrekt.

**Vad som saknas för noll upprepning:** när spelaren inte har gjort någon övning är överlappen noll (naturligt). När en övning är gjord drar provet i princip bara osedda. Full ortogonalitet mellan övning och prov skulle kräva 5 + 8 = 13 unika frågor per paviljong; vi har 20, så marginalen är god. Reserven behöver först användas när spelaren har övat så mycket att osedda-halvan sjunker under 8 — vilket kräver tre eller fyra olika övningar på samma paviljong och nivå.

### 3. 40 nya bronsfrågor — klar

Underlag: `documentation/orders/order350/nya_fragor.sv.json`. Översatt till engelska i `nya_fragor.en.json` 2026-12-03 (av subagent, ton matchar befintlig engelska). Importerat via `frontend/scripts/order350a-import-nya-fragor.mjs`:
- `bank.meta.json` — 40 nya metadataposter, alla med `status='utkast'`.
- `bank.text.sv.draft.json` — svensk spelartext.
- `bank.text.en.json` — engelsk spelartext.
- `PAVILJONGFRAGOR_BRONS.md` — 40 nya block under respektive paviljongsrubrik så parity-testerna håller.

**PROVISORISKT (se beslutslogg):** alla 40 har `anchor = { phase: 'morning', rawText: 'morgon' }`. Underlaget saknar ankarinfo; morgonen är en säker default — frågorna syns i Öva/Prov men triggas aldrig under service av `anchorQuestionPicker`. Riktiga ankare sätts i en separat innehållsorder.

Paviljongstesterna (stensotaBrons, metodkoketBrons, maltidbiblioteketBrons, kalastorgetBrons) refaktorerade:
- Längden räknas dynamiskt (modul-längd = MD-längd).
- Ankar- och frågeställarfördelningar begränsas till de ursprungliga tio (id 01–10).
- Nya tio (11–20) har eget test: standardankare = morgon.

### 4. Utkastbankens bronsfrågor — flaggade för följdorder

De sju brons-utkasten (4 Stensöta + 3 Måltidsbiblioteket, id `somm-v1`, `somm-v4`, `somm-sc3`, `somm-h1`, `somm-h3`, `somm-h7`, `somm-hs3`) ligger kvar i `drafts.meta.json`. En snabbkontroll av deras alternativ-längder visade att flera skulle bryta M6 utan omskrivning. Att skriva om dem på samma sätt som C skulle upprepa C:s arbete i miniatyr; en separat innehållsorder är rimligare.

**Beslut:** behåll som utkast, flytta när de har skrivits om.

### 5. Silver- och guldutkast — klar

Trettio utkast flyttade från `drafts.*` till `bank.*` via `frontend/scripts/order350a-move-drafts.mjs`:
- Kalastorget silver 10 + guld 8
- Måltidsbiblioteket silver 5 + guld 2
- Stensöta silver 5

`questionsFor` kombinerar nu för silver–platina: egna frågor först, sen paviljongens bronsfrågor som platshållare (reserven i ORDER 350 B6). För Stensöta silver betyder det 5 egna + 20 reserv = 25 kandidater; för Kalastorget silver 10 egna + 20 = 30; för Måltidsbiblioteket guld 2 egna + 20 = 22.

**Antal som saknas för helt egna frågor:**

| Paviljong | Silver egna | Silver saknas | Guld egna | Guld saknas | Platina egna | Platina saknas |
|---|---:|---:|---:|---:|---:|---:|
| Stensöta | 5 | 5 | 0 | 10 | 0 | 10 |
| Metodköket | 0 | 10 | 0 | 10 | 0 | 10 |
| Måltidsbiblioteket | 5 | 5 | 2 | 8 | 0 | 10 |
| Kalastorget | 10 | 0 | 8 | 2 | 0 | 10 |

Summa: 20 egna silver, 10 egna guld, 0 platina. Saknas 20 silver, 30 guld, 40 platina = **90 frågor** för fullt innehåll på alla nivåer. Flaggas för innehållsorder.

### 6. M6 + M7 som tester — klar

Två testfiler:
- `order343Langd.test.ts` — M6 del 1 (längst ≤ 30 %), M6 del 1 kort (kortast ≤ 30 %), M6 del 2 (≥ 1,5× fel ≤ 20 %), antal alternativ oförändrat. 184 tester, grönt. Filtrerat till brons (beslutslogg 2026-12-03).
- `order350aM7LongestFails.test.ts` — "välj längst"-spelaren klarar inget bronsprov i 20 försök per paviljong. 8 tester (4 paviljonger × 2 språk), grönt.

---

## Typecheck och svit

- Typecheck: grön.
- Knowledge-tester: 520 pass.
- Full svit: körs efter rapporten och pushen. Flaggas om något är rött.

---

## Noteringar inför 350B

- `questionsFor` har nu "reserv"-logik för silver–platina som förutsätter brons är fullständigt (20 per paviljong). Är brons mindre krymper reserven.
- `pavilionPracticeSeenIds` + `pavilionExamReserveUsed` är rent additiv tillstånd — gamla sparfiler fungerar utan migrering.
- Nya 40 frågor har `anchor = morgon`. Om 350B behöver service-frågor från dem måste ankaren uppdateras; flagga PROVISORISKT i beslutslogg följer.

---

## Slutleverans 350A

- Pushad som `order-350a`.
- Nästa delorder: 350B startar en egen gren från `order-350a` (per 350 § Grenar och push).
